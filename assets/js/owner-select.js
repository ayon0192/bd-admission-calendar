(function () {
  "use strict";

  const ASSISTANT_API_URL = "https://bdac.ayon0192.workers.dev/api/chat";
  const ACTIVATION_TAPS = 7;
  const ACTIVATION_WINDOW_MS = 2500;
  const HIGHLIGHT_CLASS = "bdac-owner-select-highlight";
  const PRIVATE_TEXT_SELECTOR = "input, textarea, select, option, [contenteditable], [data-private], [data-owner-select-ignore], .note, .notes, .user-note, script, style, noscript";
  const TAG_EXPLANATIONS = {
    a: "এটি একটি লিংক। সাধারণত অন্য পৃষ্ঠা, ঠিকানা বা কোনো নির্দিষ্ট অংশে নিয়ে যায়।",
    button: "এটি একটি বোতাম। সাধারণত ক্লিক বা ট্যাপ করলে কোনো কাজ চালায়।",
    input: "এটি তথ্য লেখার ইনপুট ঘর। এর ভেতরের লেখা এই টুল সংগ্রহ করে না।",
    textarea: "এটি একাধিক লাইনের লেখা দেওয়ার ঘর। এর ভেতরের লেখা এই টুল সংগ্রহ করে না।",
    select: "এটি তালিকা থেকে একটি বিকল্প বেছে নেওয়ার নিয়ন্ত্রণ।",
    img: "এটি একটি ছবি দেখায়।",
    svg: "এটি ভেক্টর গ্রাফিক বা আইকনের অংশ।",
    nav: "এটি নেভিগেশন অংশ; সাধারণত পৃষ্ঠার বিভিন্ন স্থানে যাওয়ার লিংক থাকে।",
    header: "এটি কোনো পৃষ্ঠা বা অংশের শিরোনাম/উপরের অংশ।",
    footer: "এটি পৃষ্ঠা বা অংশের নিচের তথ্য দেখায়।",
    section: "এটি পৃষ্ঠার একটি স্বতন্ত্র কনটেন্ট সেকশন।",
    article: "এটি স্বতন্ত্র কনটেন্ট বা তথ্যের একটি অংশ।",
    form: "এটি এক বা একাধিক ইনপুট নিয়ে তথ্য জমা দেওয়ার ফর্ম।",
    div: "এটি সাধারণ কনটেইনার; এর ভেতরের উপাদানগুলো একসঙ্গে সাজাতে ব্যবহৃত হয়।",
    span: "এটি লেখা বা ছোট ইনলাইন উপাদানের একটি কনটেইনার।"
  };

  if (document.getElementById("bdacOwnerSelect")) return;

  const root = document.createElement("div");
  root.id = "bdacOwnerSelect";
  root.dataset.ownerSelectUi = "true";
  root.hidden = true;
  root.innerHTML = `
    <section class="bdac-owner-select__toolbar" data-owner-select-ui role="toolbar" aria-label="মালিকের নির্বাচন টুল">
      <div class="bdac-owner-select__heading">
        <strong>নির্বাচন মোড</strong>
        <small>পৃষ্ঠার কোনো উপাদানে ট্যাপ করো</small>
      </div>
      <div class="bdac-owner-select__actions">
        <button type="button" data-action="previous" aria-label="আগের পাশের উপাদান" title="আগের পাশের উপাদান (←)" aria-keyshortcuts="ArrowLeft" disabled>←</button>
        <button type="button" data-action="outer" aria-label="বাইরের স্তরে যাও" title="বাইরের স্তরে যাও (↑)" aria-keyshortcuts="ArrowUp" disabled>↑ বাইরের স্তরে যাও</button>
        <button type="button" data-action="inner" aria-label="ভেতরের স্তরে যাও" title="ভেতরের স্তরে যাও (↓)" aria-keyshortcuts="ArrowDown" disabled>↓ ভেতরের স্তরে যাও</button>
        <button type="button" data-action="next" aria-label="পরের পাশের উপাদান" title="পরের পাশের উপাদান (→)" aria-keyshortcuts="ArrowRight" disabled>→</button>
        <button type="button" data-action="explain">এটা কী?</button>
        <button type="button" data-action="ai">AI দিয়ে ব্যাখ্যা</button>
        <button type="button" data-action="change">বদলাতে চাই</button>
        <button type="button" data-action="close" class="bdac-owner-select__close">বন্ধ</button>
      </div>
      <p class="bdac-owner-select__status" data-role="status" aria-live="polite">এখনো কোনো উপাদান নির্বাচন করা হয়নি।</p>
      <div class="bdac-owner-select__output" data-role="output" hidden></div>
      <section class="bdac-owner-select__prompt" data-role="prompt" hidden>
        <label for="bdacOwnerIntent">কী পরিবর্তন করতে চাও?</label>
        <textarea id="bdacOwnerIntent" data-role="intent" rows="3" placeholder="বাংলায় পরিবর্তনের কথা লিখো…"></textarea>
        <div class="bdac-owner-select__prompt-actions">
          <button type="button" data-action="make-prompt">ChatGPT নির্দেশ তৈরি</button>
          <button type="button" data-action="copy" disabled>কপি</button>
        </div>
        <textarea data-role="prompt-output" rows="8" readonly aria-label="তৈরি করা ChatGPT নির্দেশ" hidden></textarea>
      </section>
    </section>`;
  document.body.appendChild(root);

  const toolbar = root.querySelector(".bdac-owner-select__toolbar");
  const status = root.querySelector('[data-role="status"]');
  const output = root.querySelector('[data-role="output"]');
  const promptPanel = root.querySelector('[data-role="prompt"]');
  const intentInput = root.querySelector('[data-role="intent"]');
  const promptOutput = root.querySelector('[data-role="prompt-output"]');
  const copyButton = root.querySelector('[data-action="copy"]');
  const previousButton = root.querySelector('[data-action="previous"]');
  const outerButton = root.querySelector('[data-action="outer"]');
  const innerButton = root.querySelector('[data-action="inner"]');
  const nextButton = root.querySelector('[data-action="next"]');
  const triggers = document.querySelectorAll("[data-owner-select-trigger]");

  let enabled = false;
  let activationCount = 0;
  let activationStartedAt = 0;
  let selectedElement = null;
  let selectedInfo = null;
  let aiPending = false;

  function isOwnerUiTarget(element) {
    return Boolean(element && (element === root || (typeof element.closest === "function" && element.closest("[data-owner-select-ui]"))));
  }

  function escapeCss(value) {
    const string = String(value);
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(string);
    return string.replace(/([^a-zA-Z0-9_-])/g, "\\$1");
  }

  const OWNER_SELECT_CLASS_PREFIX = "bdac-owner-select";
  const OWNER_SELECT_CLASSES = new Set(["owner-select-trigger"]);

  function isOwnerSelectClass(name) {
    return name === "bdac-owner-select-active" ||
      name.startsWith(OWNER_SELECT_CLASS_PREFIX) ||
      OWNER_SELECT_CLASSES.has(name);
  }

  function publicElementClasses(element) {
    return Array.from(element.classList || []).filter((name) =>
      name !== HIGHLIGHT_CLASS && !isOwnerSelectClass(name)
    );
  }

  function selectorPath(element) {
    const parts = [];
    let current = element;
    while (current && current.nodeType === 1 && current !== document) {
      if (isOwnerUiTarget(current)) break;
      const tag = current.tagName.toLowerCase();
      let part = tag;
      if (current.id) part += "#" + escapeCss(current.id);
      const classes = publicElementClasses(current);
      if (classes.length) part += "." + classes.map(escapeCss).join(".");
      const parent = current.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter((node) =>
          node.tagName === current.tagName && !isOwnerUiTarget(node)
        );
        if (siblings.length > 1) part += ":nth-of-type(" + (siblings.indexOf(current) + 1) + ")";
      }
      parts.unshift(part);
      current = parent;
    }
    return parts.join(" > ");
  }

  function visibleTextWithoutPrivateFields(element) {
    if (element.matches(PRIVATE_TEXT_SELECTOR)) return "";
    const clone = element.cloneNode(true);
    if (clone.querySelectorAll) {
      clone.querySelectorAll(PRIVATE_TEXT_SELECTOR + ', [data-owner-select-ui]').forEach((node) => node.remove());
    }
    return String(clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 320);
  }

  function sourceHint(element) {
    const marked = element.closest("[data-source]");
    if (marked) return marked.getAttribute("data-source") || "";
    if (element.closest("#bdacAiAssistant")) return "assets/js/ai-assistant.js; assets/css/ai-assistant.css";
    if (element.closest(".brand, .sidebar, .topbar, .mobile-nav")) return "index.html; assets/css/main-shell.css";
    if (element.closest(".page, .app-shell, #mainContent")) return "assets/js/main-shell.js; assets/css/main-shell.css";
    return "assets/js/main-shell.js; assets/css/main-shell.css";
  }

  function collectElementInfo(element) {
    const rect = element.getBoundingClientRect();
    const computed = window.getComputedStyle(element);
    const screenWidth = window.screen ? window.screen.width : window.innerWidth;
    const screenHeight = window.screen ? window.screen.height : window.innerHeight;
    return {
      tag: element.tagName.toLowerCase(),
      id: element.id || "",
      classes: publicElementClasses(element),
      selector: selectorPath(element),
      text: visibleTextWithoutPrivateFields(element),
      dimensions: {
        width: Math.round(rect.width * 100) / 100,
        height: Math.round(rect.height * 100) / 100
      },
      position: {
        x: Math.round(rect.x * 100) / 100,
        y: Math.round(rect.y * 100) / 100,
        top: Math.round(rect.top * 100) / 100,
        right: Math.round(rect.right * 100) / 100,
        bottom: Math.round(rect.bottom * 100) / 100,
        left: Math.round(rect.left * 100) / 100
      },
      styles: {
        color: computed.color,
        background: computed.backgroundColor,
        fontSize: computed.fontSize,
        fontWeight: computed.fontWeight,
        lineHeight: computed.lineHeight,
        display: computed.display,
        position: computed.position,
        width: computed.width,
        height: computed.height,
        padding: computed.padding,
        margin: computed.margin,
        border: computed.border,
        borderRadius: computed.borderRadius,
        gap: computed.gap,
        opacity: computed.opacity,
        zIndex: computed.zIndex,
        overflow: computed.overflow
      },
      environment: {
        screenWidth,
        screenHeight,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light"
      },
      source: sourceHint(element)
    };
  }

  function setOutput(message) {
    output.hidden = false;
    output.textContent = String(message);
  }

  function clearSelection() {
    if (selectedElement) selectedElement.classList.remove(HIGHLIGHT_CLASS);
    selectedElement = null;
    selectedInfo = null;
    previousButton.disabled = true;
    outerButton.disabled = true;
    innerButton.disabled = true;
    nextButton.disabled = true;
    status.textContent = "এখনো কোনো উপাদান নির্বাচন করা হয়নি।";
  }

  function isVisibleElement(element) {
    if (!element || element.nodeType !== 1 || element.hidden || isOwnerUiTarget(element) || element.closest("[hidden], [inert]")) return false;
    const computed = window.getComputedStyle(element);
    if (computed.display === "none" || computed.visibility === "hidden" || computed.visibility === "collapse" || Number(computed.opacity) === 0) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function visibleSiblingElements(element) {
    if (!element || !element.parentElement) return element ? [element] : [];
    return Array.from(element.parentElement.children).filter((sibling) =>
      sibling === element || isVisibleElement(sibling)
    );
  }

  function selectElement(element) {
    if (!element || element.nodeType !== 1 || element === document.body || element === document.documentElement || isOwnerUiTarget(element)) return;
    if (selectedElement) selectedElement.classList.remove(HIGHLIGHT_CLASS);
    selectedElement = element;
    selectedElement.classList.add(HIGHLIGHT_CLASS);
    selectedInfo = collectElementInfo(element);
    status.textContent = "<" + selectedInfo.tag + "> " + (selectedInfo.id ? "#" + selectedInfo.id : selectedInfo.classes.slice(0, 2).join(" ")) + " · " + selectedInfo.dimensions.width + " × " + selectedInfo.dimensions.height;
    const siblings = visibleSiblingElements(element);
    const siblingIndex = siblings.indexOf(element);
    previousButton.disabled = siblingIndex <= 0;
    outerButton.disabled = !element.parentElement || element.parentElement === document.body || element.parentElement === document.documentElement;
    innerButton.disabled = !Array.from(element.children).some(isVisibleElement);
    nextButton.disabled = siblingIndex < 0 || siblingIndex >= siblings.length - 1;
    output.hidden = true;
    promptPanel.hidden = true;
  }

  function normaliseTarget(target) {
    if (!(target instanceof Element)) return null;
    const control = target.closest("button, a");
    return control || target;
  }

  function captureSelectionClick(event) {
    if (!enabled || isOwnerUiTarget(event.target)) return;
    const target = normaliseTarget(event.target);
    if (!target || isOwnerUiTarget(target)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    selectElement(target);
  }

  function captureSelectionSubmit(event) {
    if (!enabled || isOwnerUiTarget(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    selectElement(event.target);
  }

  function explainLocally(info) {
    const description = TAG_EXPLANATIONS[info.tag] || "এটি একটি HTML " + info.tag + " উপাদান। এর ভূমিকা নির্ধারণে selector, text ও আশপাশের উপাদানও দেখতে হয়।";
    const lines = [
      description,
      "Tag: <" + info.tag + ">",
      info.id ? "ID: " + info.id : "",
      info.classes.length ? "Class: " + info.classes.join(" ") : "",
      info.text ? "দেখানো লেখা: " + info.text : "দেখানো লেখা: নেই বা ব্যক্তিগত ফর্ম/নোটের তথ্য বাদ দেওয়া হয়েছে।",
      "আকার: " + info.dimensions.width + " × " + info.dimensions.height + " px",
      "Selector: " + info.selector,
      "সম্ভাব্য কোড: " + info.source
    ].filter(Boolean);
    return lines.join("\n");
  }

  function probableFiles(info) {
    const files = String(info.source || "").split(";").map((value) => value.trim()).filter(Boolean);
    if (selectedElement && selectedElement.closest("#bdacAiAssistant")) {
      files.push("assets/js/ai-assistant.js", "assets/css/ai-assistant.css");
    } else if (selectedElement && selectedElement.closest(".brand, .sidebar, .topbar, .mobile-nav")) {
      files.push("index.html", "assets/css/main-shell.css");
    } else {
      files.push("assets/js/main-shell.js", "assets/css/main-shell.css");
    }
    return Array.from(new Set(files));
  }

  function buildChatGptPrompt(info, intent) {
    const files = probableFiles(info);
    const environment = info.environment || {};
    const themeLabel = environment.theme === "dark" ? "গাঢ়" : "হালকা";
    return [
      "BDAC UI পরিবর্তনের কাজের নির্দেশ",
      "",
      "১) প্রকল্পের প্রসঙ্গ",
      "রিপোজিটরি: ayon0192/bd-admission-calendar",
      "বেস শাখা: main",
      "কাজের আগে main-এর সর্বশেষ অবস্থা নিয়ে সেখান থেকে নতুন আলাদা feature branch তৈরি করবে।",
      "",
      "২) মালিকের ইচ্ছা",
      intent,
      "",
      "৩) নির্বাচিত উপাদান",
      "ট্যাগ: " + info.tag,
      "আইডি: " + (info.id || "(নেই)"),
      "ক্লাস: " + (info.classes.join(" ") || "(নেই)"),
      "CSS selector path: " + info.selector,
      "দৃশ্যমান লেখা: " + (info.text || "(নেই; private field ও notes বাদ)"),
      "",
      "৪) বর্তমান স্টাইল",
      "কম্পিউটেড স্টাইল: " + JSON.stringify(info.styles),
      "মাপ: " + JSON.stringify(info.dimensions),
      "অবস্থান: " + JSON.stringify(info.position || {}),
      "নির্বাচনের সময় স্ক্রিন: " + (environment.screenWidth || 0) + " × " + (environment.screenHeight || 0) +
        " px; viewport: " + (environment.viewportWidth || 0) + " × " + (environment.viewportHeight || 0) +
        " px; থিম: " + themeLabel,
      "",
      "৫) সম্ভাব্য ফাইল",
      files.join(", ") || "(নির্ধারণ করা যায়নি)",
      "",
      "৬) সেকশন চিহ্ন",
      "ফাইলের data-source / কোড মার্কার: " + (info.source || "(চিহ্ন নেই)"),
      "",
      "৭) পরিবর্তনের নিয়ম",
      "- data/admission-records.json বা কোনো ভর্তি-সংক্রান্ত ডেটা, তারিখ, উৎস, যাচাই-অবস্থা বা রেকর্ড বদলাবে না।",
      "- শুধু প্রয়োজনীয় পরিবর্তন করবে; অপ্রয়োজনীয় redesign বা refactor নয়।",
      "- বিদ্যমান ডিজাইন ও কার্যকারিতা অক্ষত রাখবে।",
      "- main-এ সরাসরি commit করবে না; আলাদা feature branch-এ কাজ করবে।",
      "- কাজ শেষে Pull Request তৈরি করবে। মালিকের অনুমতি ছাড়া merge বা production deploy করবে না।",
      "- node --test, node scripts/validate-admission-data.cjs এবং node scripts/build.cjs চালিয়ে ফল যাচাই করবে।",
      "- কোনো পরীক্ষা বা build ব্যর্থ হলে সফল বলবে না।",
      "",
      "৮) বাস্তবায়নের নির্দেশ",
      "সম্ভাব্য ফাইলগুলো বর্তমান কোডে যাচাই করে বাস্তব পরিবর্তন করবে; শুধু পরামর্শ দেবে না। নির্বাচিত উপাদানের তথ্য কেবল নির্বাচনের সময়কার পর্যবেক্ষণ—DOM বদলে থাকতে পারে, তাই বর্তমান DOM ও কোড পুনরায় যাচাই করে তারপর কাজ করবে।"
    ].join("\n");
  }

  function goOuter() {
    if (!selectedElement || !selectedElement.parentElement) return;
    selectElement(selectedElement.parentElement);
  }

  function goInner() {
    if (!selectedElement) return;
    const child = Array.from(selectedElement.children).find(isVisibleElement);
    if (child) selectElement(child);
  }

  function goPreviousSibling() {
    if (!selectedElement) return;
    const siblings = visibleSiblingElements(selectedElement);
    const index = siblings.indexOf(selectedElement);
    if (index > 0) selectElement(siblings[index - 1]);
  }

  function goNextSibling() {
    if (!selectedElement) return;
    const siblings = visibleSiblingElements(selectedElement);
    const index = siblings.indexOf(selectedElement);
    if (index >= 0 && index < siblings.length - 1) selectElement(siblings[index + 1]);
  }

  function handleSelectionArrowKeys(event) {
    if (!enabled || (event.target instanceof Element && event.target.closest("#bdacOwnerSelect")) || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
    const actions = {
      ArrowLeft: goPreviousSibling,
      ArrowUp: goOuter,
      ArrowDown: goInner,
      ArrowRight: goNextSibling
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    if (!selectedElement) {
      status.textContent = "আগে পৃষ্ঠার কোনো উপাদানে ট্যাপ করে নির্বাচন করো; তারপর তীরচিহ্ন ব্যবহার করো।";
      return;
    }
    action();
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    root.hidden = false;
    document.body.classList.add("bdac-owner-select-active");
    clearSelection();
    setOutput("নির্বাচন মোড চালু। উপাদান বেছে নাও; ←/→ পাশের উপাদান, ↑ বাইরের স্তর, ↓ ভেতরের স্তর।");
  }

  function disable() {
    enabled = false;
    document.body.classList.remove("bdac-owner-select-active");
    clearSelection();
    root.hidden = true;
    promptPanel.hidden = true;
    output.hidden = true;
    promptOutput.hidden = true;
    promptOutput.value = "";
    intentInput.value = "";
    copyButton.disabled = true;
  }

  function handleLogoActivation() {
    const now = Date.now();
    if (now - activationStartedAt > ACTIVATION_WINDOW_MS) activationCount = 0;
    if (!activationCount) activationStartedAt = now;
    activationCount++;
    if (activationCount >= ACTIVATION_TAPS) {
      activationCount = 0;
      enable();
    }
  }

  async function explainWithAI() {
    if (!selectedElement || !selectedInfo || aiPending) return;
    aiPending = true;
    setOutput("Cloudflare AI দিয়ে উপাদানটির ব্যাখ্যা তৈরি হচ্ছে…");
    const controller = new AbortController();
    const timeoutTimer = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(ASSISTANT_API_URL, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "owner-explain",
          question: "এই নির্বাচিত উপাদানটি কী কাজ করে?",
          element: selectedInfo
        }),
        signal: controller.signal
      });
      let payload = null;
      try { payload = await response.json(); } catch (_) {}
      if (payload && typeof payload.answer === "string") setOutput(payload.answer);
      else if (payload && typeof payload.message === "string") setOutput(payload.message);
      else if (response.status === 429) setOutput("Cloudflare-এর এআই বরাদ্দ আপাতত শেষ হয়েছে। পরে আবার চেষ্টা করো। ক্যালেন্ডারের প্রকাশিত তারিখগুলো এআই ছাড়াই জানা যাবে।");
      else setOutput("এই মুহূর্তে এআই উত্তর দিতে পারছে না। একটু পরে আবার চেষ্টা করো।");
    } catch (error) {
      setOutput(error && error.name === "AbortError"
        ? "৩০ সেকেন্ডেও উত্তর আসেনি। পরে আবার চেষ্টা করো।"
        : "এআই সেবায় সংযোগ করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করো।");
    } finally {
      window.clearTimeout(timeoutTimer);
      aiPending = false;
    }
  }

  async function copyPrompt() {
    if (!promptOutput.value) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(promptOutput.value);
      } else {
        promptOutput.hidden = false;
        promptOutput.focus();
        promptOutput.select();
        document.execCommand("copy");
      }
      status.textContent = "ChatGPT নির্দেশ কপি করা হয়েছে।";
    } catch (_) {
      promptOutput.hidden = false;
      promptOutput.focus();
      promptOutput.select();
      status.textContent = "স্বয়ংক্রিয় কপি হয়নি। নির্বাচিত লেখা কপি করো।";
    }
  }

  toolbar.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "previous") goPreviousSibling();
    else if (action === "outer") goOuter();
    else if (action === "inner") goInner();
    else if (action === "next") goNextSibling();
    else if (action === "explain" && selectedInfo) setOutput(explainLocally(selectedInfo));
    else if (action === "ai") setOutput("নিরাপত্তার জন্য সার্ভার AI ব্যাখ্যা বন্ধ আছে; এটার বদলে \"এটা কী?\" বা \"বদলাতে চাই\" ব্যবহার করুন।");
    else if (action === "change" && selectedInfo) {
      promptPanel.hidden = false;
      output.hidden = true;
      intentInput.focus();
    } else if (action === "make-prompt" && selectedInfo) {
      const intent = intentInput.value;
      if (!intent.trim()) {
        status.textContent = "আগে কী পরিবর্তন করতে চাও, সেটি লিখো।";
        intentInput.focus();
        return;
      }
      promptOutput.value = buildChatGptPrompt(selectedInfo, intent);
      promptOutput.hidden = false;
      copyButton.disabled = false;
      status.textContent = "নির্দেশটি এই ব্রাউজারেই তৈরি হয়েছে; AI ব্যবহার করা হয়নি।";
    } else if (action === "copy") copyPrompt();
    else if (action === "close") disable();
  });

  document.addEventListener("bdac-owner-enable", enable);
  triggers.forEach((trigger) => {
    trigger.addEventListener("click", handleLogoActivation);
    trigger.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      handleLogoActivation();
    });
  });

  document.addEventListener("keydown", handleSelectionArrowKeys, true);
  document.addEventListener("click", captureSelectionClick, true);
  document.addEventListener("submit", captureSelectionSubmit, true);
})();
