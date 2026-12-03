"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");

test("web-push endpoint allowlist blocks SSRF and non-HTTPS URLs", async () => {
  const { isAllowedPushEndpoint } = await import("../workers/web-push.mjs");
  assert.equal(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/abc"), true);
  assert.equal(isAllowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/xyz"), true);
  assert.equal(isAllowedPushEndpoint("https://web.push.apple.com/Q123"), true);
  assert.equal(isAllowedPushEndpoint("http://fcm.googleapis.com/fcm/send/abc"), false);
  assert.equal(isAllowedPushEndpoint("https://127.0.0.1/admin"), false);
  assert.equal(isAllowedPushEndpoint("https://evil.example.com/hook"), false);
});

test("web-push encrypts aes128gcm payload and signs valid ES256 VAPID JWT", async () => {
  const { encryptWebPushPayload, buildVapidJwt, bytesToB64url } = await import("../workers/web-push.mjs");
  const vapid = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const vJwk = await crypto.subtle.exportKey("jwk", vapid.privateKey);
  const vPub = new Uint8Array(await crypto.subtle.exportKey("raw", vapid.publicKey));
  const ua = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const uaPub = new Uint8Array(await crypto.subtle.exportKey("raw", ua.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));

  const body = await encryptWebPushPayload({ type: "admission-reminder", title: "টেস্ট", body: "আজ শেষ" }, bytesToB64url(uaPub), bytesToB64url(auth));
  assert.ok(body.length > 86);
  assert.equal(body[20], 65);

  const jwt = await buildVapidJwt("https://fcm.googleapis.com/fcm/send/abc", bytesToB64url(vPub), vJwk.d);
  assert.equal(jwt.split(".").length, 3);
});

test("PushSubscriptionStore stores offsets, deduplicates event:offset keys, snapshots & cleans up", async () => {
  const { PushSubscriptionStore } = await import("../workers/assistant.mjs");
  const map = new Map();
  const store = new PushSubscriptionStore({
    storage: {
      get: async (k) => map.get(k),
      put: async (k, v) => map.set(k, v),
      delete: async (k) => map.delete(k),
      list: async ({ prefix } = {}) => new Map(Array.from(map.entries()).filter(([k]) => !prefix || k.startsWith(prefix)))
    }
  });
  await store.fetch(new Request("https://push.internal/subscribe", {
    method: "POST",
    body: JSON.stringify({
      endpoint: "https://fcm.googleapis.com/fcm/send/1",
      p256dh: "B".repeat(87),
      auth: "A".repeat(22),
      targets: { universityIds: ["DU"] },
      offsetsMinutes: [10080, 180]
    })
  }));
  let list = await (await store.fetch(new Request("https://push.internal/list", { method: "POST" }))).json();
  assert.equal(list.length, 1);
  assert.deepEqual(list[0].offsetsMinutes, [10080, 180]);

  await store.fetch(new Request("https://push.internal/mark-keys", {
    method: "POST",
    body: JSON.stringify({ endpoint: "https://fcm.googleapis.com/fcm/send/1", keys: ["DU-EXAM:10080"], now: Date.now() })
  }));
  list = await (await store.fetch(new Request("https://push.internal/list", { method: "POST" }))).json();
  assert.ok(list[0].sentLog["DU-EXAM:10080"]);

  await store.fetch(new Request("https://push.internal/set-snapshot", {
    method: "POST",
    body: JSON.stringify({ releaseId: "r1", eventSig: { E1: "2026-12-10" }, noticeIds: ["N1"] })
  }));
  const snap = await (await store.fetch(new Request("https://push.internal/get-snapshot", { method: "POST" }))).json();
  assert.equal(snap.releaseId, "r1");

  await store.fetch(new Request("https://push.internal/unsubscribe", {
    method: "POST",
    body: JSON.stringify({ endpoint: "https://fcm.googleapis.com/fcm/send/1" })
  }));
  list = await (await store.fetch(new Request("https://push.internal/list", { method: "POST" }))).json();
  assert.equal(list.length, 0);
});
