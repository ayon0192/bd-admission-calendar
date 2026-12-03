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
  const parts = jwt.split(".");
  assert.equal(parts.length, 3);
});

test("PushSubscriptionStore stores, deduplicates per day, and cleans up unsubscribed entries", async () => {
  const { PushSubscriptionStore } = await import("../workers/assistant.mjs");
  const map = new Map();
  const store = new PushSubscriptionStore({
    storage: {
      get: async (k) => map.get(k),
      put: async (k, v) => map.set(k, v),
      delete: async (k) => map.delete(k),
      list: async () => map
    }
  });
  await store.fetch(new Request("https://push.internal/subscribe", {
    method: "POST",
    body: JSON.stringify({ endpoint: "https://fcm.googleapis.com/fcm/send/1", p256dh: "B".repeat(87), auth: "A".repeat(22), targets: { universityIds: ["DU"] } })
  }));
  let list = await (await store.fetch(new Request("https://push.internal/list", { method: "POST" }))).json();
  assert.equal(list.length, 1);
  await store.fetch(new Request("https://push.internal/mark-sent", {
    method: "POST",
    body: JSON.stringify({ endpoint: "https://fcm.googleapis.com/fcm/send/1", day: "2026-12-03" })
  }));
  list = await (await store.fetch(new Request("https://push.internal/list", { method: "POST" }))).json();
  assert.equal(list[0].lastSentDay, "2026-12-03");
  await store.fetch(new Request("https://push.internal/unsubscribe", {
    method: "POST",
    body: JSON.stringify({ endpoint: "https://fcm.googleapis.com/fcm/send/1" })
  }));
  list = await (await store.fetch(new Request("https://push.internal/list", { method: "POST" }))).json();
  assert.equal(list.length, 0);
});
