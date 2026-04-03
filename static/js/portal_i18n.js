(function () {
  const STORAGE_KEY = "portal_language";
  const SUPPORTED = { en: "English", ta: "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD" };
  let currentLanguage = localStorage.getItem(STORAGE_KEY) || "en";
  const originalTextMap = new WeakMap();
  const observerConfig = { childList: true, subtree: true };
  let isApplying = false;

  const REPLACEMENTS = [
    [/Today's Schedule:\s*Rooms\s*(.+?)\s*are eligible for collection/gi, "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8: \u0B85\u0BB1\u0BC8\u0B95\u0BB3\u0BCD $1 \u0B9A\u0BC7\u0B95\u0BB0\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BA4\u0B95\u0BC1\u0BA4\u0BBF\u0BAF\u0BBE\u0BA9\u0BB5\u0BC8"],
    [/Today's schedule:\s*Rooms\s*(.+)/gi, "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8: \u0B85\u0BB1\u0BC8\u0B95\u0BB3\u0BCD $1"],
    [/Schedule for\s+([A-Za-z]+\s+\d{4})/gi, "$1 \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8"],
    [/No rooms scheduled for collection today\.?/gi, "\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0B9A\u0BC7\u0B95\u0BB0\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BB1\u0BC8\u0B95\u0BB3\u0BCD \u0B8E\u0BA4\u0BC1\u0BB5\u0BC1\u0BAE\u0BCD \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8."],
    [/No schedules set up yet\. Add a schedule to get started\./gi, "\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 \u0B85\u0BAE\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8. \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95 \u0B92\u0BB0\u0BC1 \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8\u0BAF\u0BC8 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."],
    [/Drag and drop an image or PDF, or click to select/gi, "\u0BAA\u0B9F\u0BAE\u0BCD \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 PDF-\u0B90 \u0B87\u0BB4\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1 \u0BB5\u0BBF\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD, \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BA4\u0BC7\u0BB0\u0BCD\u0BB5\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF \u0B95\u0BBF\u0BB3\u0BBF\u0B95\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD"],
    [/Supported:\s*JPG,\s*PNG,\s*PDF/gi, "\u0B86\u0BA4\u0BB0\u0BB5\u0BC1: JPG, PNG, PDF"],
    [/Schedule Extracted Successfully!/gi, "\u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 \u0BB5\u0BC6\u0BB1\u0BCD\u0BB1\u0BBF\u0B95\u0BB0\u0BAE\u0BBE\u0B95 \u0B8E\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1!"],
    [/Month:/gi, "\u0BAE\u0BBE\u0BA4\u0BAE\u0BCD:"],
    [/Create Schedules/gi, "\u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8\u0BAF\u0BC8 \u0B89\u0BB0\u0BC1\u0BB5\u0BBE\u0B95\u0BCD\u0B95\u0BC1"],
    [/Capture from Camera/gi, "\u0B95\u0BC7\u0BAE\u0BB0\u0BBE\u0BB5\u0BBF\u0BB2\u0BCD \u0B87\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BAA\u0BBF\u0B9F\u0BBF"],
    [/Or Enter Manually/gi, "\u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0B95\u0BC8\u0BAE\u0BC1\u0BB1\u0BC8\u0BAF\u0BBE\u0B95 \u0B89\u0BB3\u0BCD\u0BB3\u0BBF\u0B9F\u0BC1"],
    [/Error Processing File/gi, "\u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC8 \u0B9A\u0BC6\u0BAF\u0BB2\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD\u0BAA\u0BCB\u0BA4\u0BC1 \u0BAA\u0BBF\u0BB4\u0BC8"],
    [/Processing schedule\.\.\./gi, "\u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 \u0B9A\u0BC6\u0BAF\u0BB2\u0BBE\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0B95\u0BBF\u0BB1\u0BA4\u0BC1..."],

    [/\bLaundry Staff\b/g, "\u0BB2\u0BBE\u0BA3\u0BCD\u0B9F\u0BCD\u0BB0\u0BBF \u0BAA\u0BA3\u0BBF\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD"],
    [/\bStudent Portal\b/g, "\u0BAE\u0BBE\u0BA3\u0BB5\u0BB0\u0BCD \u0BAA\u0BCB\u0BB0\u0BCD\u0B9F\u0BB2\u0BCD"],
    [/\bDashboard\b/g, "\u0B9F\u0BBE\u0BB7\u0BCD\u0BAA\u0BCB\u0BB0\u0BCD\u0B9F\u0BC1"],
    [/\bScan QR\b/g, "QR \u0BB8\u0BCD\u0B95\u0BC7\u0BA9\u0BCD"],
    [/\bStatus Update\b/gi, "\u0BA8\u0BBF\u0BB2\u0BC8 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1"],
    [/\bStudents\b/g, "\u0BAE\u0BBE\u0BA3\u0BB5\u0BB0\u0BCD\u0B95\u0BB3\u0BCD"],
    [/\bSchedules\b/g, "\u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8\u0B95\u0BB3\u0BCD"],
    [/\bAnnouncements\b/gi, "\u0B85\u0BB1\u0BBF\u0BB5\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD"],
    [/\bSettings\b/g, "\u0B85\u0BAE\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD"],
    [/\bExit Portal\b/g, "\u0BAA\u0BCB\u0BB0\u0BCD\u0B9F\u0BB2\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BB5\u0BC6\u0BB3\u0BBF\u0BAF\u0BC7\u0BB1\u0BC1"],
    [/\bHome\b/g, "\u0BAE\u0BC1\u0B95\u0BAA\u0BCD\u0BAA\u0BC1"],
    [/\bProfile\b/g, "\u0B9A\u0BC1\u0BAF\u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD"],
    [/\bLanguage\b/g, "\u0BAE\u0BCA\u0BB4\u0BBF"],

    [/\bRoom Schedules\b/g, "\u0B85\u0BB1\u0BC8 \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8\u0B95\u0BB3\u0BCD"],
    [/Assign room ranges to collection dates/gi, "\u0B9A\u0BC7\u0B95\u0BB0\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0BC7\u0BA4\u0BBF\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BB1\u0BC8 \u0BB5\u0BB0\u0BAE\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BC8 \u0B92\u0BA4\u0BC1\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD"],
    [/\bUpload Schedule\b/g, "\u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 \u0BAA\u0BA4\u0BBF\u0BB5\u0BC7\u0BB1\u0BCD\u0BB1\u0BC1"],
    [/\bAdd Schedule\b/g, "\u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95"],
    [/Extract Schedule from Image or PDF/gi, "\u0BAA\u0B9F\u0BAE\u0BCD \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 PDF-\u0B87\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8 \u0B8E\u0B9F\u0BC1"],
    [/\bClose\b/g, "\u0BAE\u0BC2\u0B9F\u0BC1"],
    [/\bCancel\b/g, "\u0BB0\u0BA4\u0BCD\u0BA4\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD"],
    [/\bDismiss\b/g, "\u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BC1"],
    [/\bNew Schedule\b/g, "\u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0B85\u0B9F\u0BCD\u0B9F\u0BB5\u0BA3\u0BC8"],
    [/\bDate\b/g, "\u0BA4\u0BC7\u0BA4\u0BBF"],
    [/\bRoom Start\b/g, "\u0B85\u0BB1\u0BC8 \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95\u0BAE\u0BCD"],
    [/\bRoom End\b/g, "\u0B85\u0BB1\u0BC8 \u0BAE\u0BC1\u0B9F\u0BBF\u0BB5\u0BC1"],
    [/\bSave\b/g, "\u0B9A\u0BC7\u0BAE\u0BBF"],
    [/\bDATE\b/g, "\u0BA4\u0BC7\u0BA4\u0BBF"],
    [/\bROOM NO\b/g, "\u0B85\u0BB1\u0BC8 \u0B8E\u0BA3\u0BCD"],
    [/\bHOLIDAY\b/g, "\u0BB5\u0BBF\u0B9F\u0BC1\u0BAE\u0BC1\u0BB1\u0BC8"],

    [/Recent Active Batches/gi, "\u0B9A\u0BAE\u0BC0\u0BAA\u0BA4\u0BCD\u0BA4\u0BBF\u0BAF \u0B9A\u0BC6\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3 \u0BA4\u0BCA\u0B95\u0BC1\u0BA4\u0BBF\u0B95\u0BB3\u0BCD"],
    [/No active batches/gi, "\u0B9A\u0BC6\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3 \u0BA4\u0BCA\u0B95\u0BC1\u0BA4\u0BBF\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8"],
    [/Today's Activity/gi, "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1"],
    [/No activity recorded today/gi, "\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0B8E\u0BA8\u0BCD\u0BA4 \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0BAA\u0BBE\u0B9F\u0BC1\u0BAE\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BBE\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8"],
    [/\bACTIVE\b/gi, "\u0B9A\u0BC6\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD"],
    [/\bPENDING\b/gi, "\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD"],
    [/\bREADY\b/gi, "\u0BA4\u0BAF\u0BBE\u0BB0\u0BCD"],
    [/\bDONE\s+TODAY\b/gi, "\u0B87\u0BA9\u0BCD\u0BB1\u0BC1 \u0BAE\u0BC1\u0B9F\u0BBF\u0BA8\u0BCD\u0BA4\u0BA4\u0BC1"],

    [/Update Laundry Status/gi, "\u0BB2\u0BBE\u0BA3\u0BCD\u0B9F\u0BCD\u0BB0\u0BBF \u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BC8 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD"],
    [/Find by Token/gi, "\u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BCD \u0BAE\u0BC2\u0BB2\u0BAE\u0BCD \u0BA4\u0BC7\u0B9F\u0BC1"],
    [/Token Number/gi, "\u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BCD \u0B8E\u0BA3\u0BCD"],
    [/Fetch Status/gi, "\u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BC8 \u0BAA\u0BC6\u0BB1\u0BC1"],
    [/No token selected/gi, "\u0B8E\u0BA8\u0BCD\u0BA4 \u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BC1\u0BAE\u0BCD \u0BA4\u0BC7\u0BB0\u0BCD\u0BB5\u0BBE\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8"],
    [/Loading record\.\.\./gi, "\u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0B8F\u0BB1\u0BCD\u0BB1\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0B95\u0BBF\u0BB1\u0BA4\u0BC1..."],
    [/Update Status/gi, "\u0BA8\u0BBF\u0BB2\u0BC8\u0BAF\u0BC8 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF"],
    [/No pending batches\./gi, "\u0BA8\u0BBF\u0BB2\u0BC1\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B95\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8."],
    [/Nothing in processing\./gi, "\u0B9A\u0BC6\u0BAF\u0BB2\u0BBE\u0B95\u0BCD\u0B95\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0B8E\u0BA4\u0BC1\u0BB5\u0BC1\u0BAE\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8."],
    [/No completed laundry yet\./gi, "\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0BAE\u0BC1\u0B9F\u0BBF\u0BA8\u0BCD\u0BA4 \u0BB2\u0BBE\u0BA3\u0BCD\u0B9F\u0BCD\u0BB0\u0BBF \u0B87\u0BB2\u0BCD\u0BB2\u0BC8."],
    [/No notifications yet\./gi, "\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0B85\u0BB1\u0BBF\u0BB5\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8."],
  ];

  function setLanguage(lang) {
    if (!SUPPORTED[lang]) return;
    currentLanguage = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyLanguage();
    syncToggles();
    window.dispatchEvent(new CustomEvent("portal-language-changed", { detail: { lang: currentLanguage } }));
  }

  function translateText(text) {
    let out = text;
    for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
    return out;
  }

  function processTextNode(node) {
    if (!node || !node.nodeValue) return;
    const raw = node.nodeValue;
    if (!raw.trim()) return;
    if (!originalTextMap.has(node)) originalTextMap.set(node, raw);
    const original = originalTextMap.get(node) || raw;
    const nextValue = currentLanguage === "ta" ? translateText(original) : original;
    if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
  }

  function processElementAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    ["placeholder", "title", "aria-label"].forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      const key = `data-i18n-original-${attr}`;
      if (!el.hasAttribute(key)) el.setAttribute(key, el.getAttribute(attr));
      const original = el.getAttribute(key) || "";
      const nextValue = currentLanguage === "ta" ? translateText(original) : original;
      if (el.getAttribute(attr) !== nextValue) el.setAttribute(attr, nextValue);
    });
  }

  function walkAndProcess(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      processTextNode(root);
      return;
    }
    if (root.nodeType !== 1) return;
    const tag = root.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return;

    processElementAttributes(root);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parentTag = node.parentElement ? node.parentElement.tagName : "";
      if (parentTag === "SCRIPT" || parentTag === "STYLE" || parentTag === "NOSCRIPT") continue;
      processTextNode(node);
    }

    root.querySelectorAll("*").forEach(processElementAttributes);
  }

  function syncToggles() {
    document.querySelectorAll(".portal-lang-toggle").forEach((el) => {
      el.value = currentLanguage;
    });
  }

  function applyLanguage() {
    if (isApplying) return;
    isApplying = true;
    try {
      document.documentElement.lang = currentLanguage === "ta" ? "ta" : "en";
      walkAndProcess(document.body);
    } finally {
      isApplying = false;
    }
  }

  function initToggleHandlers() {
    document.querySelectorAll(".portal-lang-toggle").forEach((el) => {
      el.addEventListener("change", (e) => setLanguage(e.target.value));
    });
  }

  function startObserver() {
    const observer = new MutationObserver((mutations) => {
      if (isApplying || currentLanguage !== "ta") return;
      isApplying = true;
      try {
        for (const m of mutations) m.addedNodes.forEach((n) => walkAndProcess(n));
      } finally {
        isApplying = false;
      }
    });
    observer.observe(document.body, observerConfig);
  }

  function init() {
    if (!document.body) return;
    initToggleHandlers();
    syncToggles();
    applyLanguage();
    startObserver();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.portalI18n = { setLanguage, getLanguage: () => currentLanguage };
})();
