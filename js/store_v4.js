/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v5.1 — Unified Store & Canonical IDs
   IIFE Classic Script -> window.APTIS.id & window.APTIS.store
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};
  APTIS.modules = APTIS.modules || {};
  APTIS.legacy = APTIS.legacy || {};

  var STORE_KEY = "aptis_esol_5skills_v3_state";
  var IFRAME_KEYS = ["aptis-speaking-b2c1-timed-v1", "aptis_writing_studio_b2c1_v1"];
  var VALID_NS_RE = /^(ipa|gram|voc|frame|trap|hack|key|ckey|form):(.*)$/i;
  var FORBIDDEN_TOPOLOGY_KEYS = ["prereqs", "encompasses", "topology", "edges", "children"];
  var V5_CAPS = {
    MAX_CK_DECKS: 20,
    MAX_CK_ITEMS_PER_DECK: 60,
    MAX_CK_TOTAL_ITEMS: 500,
    MAX_CK_STR_LEN: 280,
    CUSTOM_KEYS_CAP: 204800,
    MAX_SAVED_FORMS: 30,
    MAX_SAVED_FORM_TEXT: 2000,
    SAVED_FORMS_CAP: 76800,
    MAX_BOOKMARK_PINS: 80,
    BOOKMARKS_CAP: 8192
  };
  var BLOCKED_DATA_URI_RE = /data:(?:image|audio)\//i;
  var CTRL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

  function todayDay() {
    return Math.floor(Date.now() / 86400000);
  }

  function todayIsoDate() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function isPlainObject(val) {
    return !!val && typeof val === "object" && !Array.isArray(val);
  }

  function isFileProtocol() {
    try {
      return typeof global.location !== "undefined" && global.location.protocol === "file:";
    } catch (e) {
      return false;
    }
  }

  function detectSafariInfo() {
    var ua = "";
    try {
      ua = (global.navigator && global.navigator.userAgent) || "";
    } catch (e) {}
    var isSafari = /^((?!chrome|android|crios|fxios|edgios|opr|opera).)*safari/i.test(ua);
    var isIOS = /iPad|iPhone|iPod/i.test(ua) || (ua.indexOf("Mac") !== -1 && typeof global.ontouchend !== "undefined");
    var isStandalone = false;
    try {
      isStandalone = !!(
        (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
        (global.navigator && global.navigator.standalone === true)
      );
    } catch (e) {}
    return {
      isSafari: isSafari,
      isIOSSafari: isSafari && isIOS,
      isStandalonePWA: isStandalone,
      iosTip: isSafari
        ? "Trên Safari / iOS: hãy chọn Chia sẻ (Share) → 'Thêm vào Màn hình chính (Add to Home Screen)' hoặc Xuất JSON định kỳ để tránh ITP xóa dữ liệu sau 7 ngày."
        : ""
    };
  }

  // --- Canonical ID Helper (APTIS.id) ---
  var idHelper = {
    canon: function (ns, raw) {
      var s = String(raw == null ? "" : raw).trim();
      if (!s) return "";
      var m = s.match(VALID_NS_RE);
      if (m) return m[1].toLowerCase() + ":" + m[2];
      var prefix = String(ns || "voc").trim().toLowerCase();
      return prefix + ":" + s;
    },
    raw: function (canonId) {
      var s = String(canonId == null ? "" : canonId).trim();
      if (!s) return "";
      var m = s.match(VALID_NS_RE);
      return m ? m[2] : s;
    },
    ns: function (canonId) {
      var s = String(canonId == null ? "" : canonId).trim();
      var m = s.match(VALID_NS_RE);
      return m ? m[1].toLowerCase() : null;
    }
  };
  APTIS.id = idHelper;

  // --- Strip Forbidden Static Topology Keys ---
  function stripTopologyKeys(obj) {
    if (!isPlainObject(obj)) return obj;
    for (var i = 0; i < FORBIDDEN_TOPOLOGY_KEYS.length; i++) {
      var fk = FORBIDDEN_TOPOLOGY_KEYS[i];
      if (Object.prototype.hasOwnProperty.call(obj, fk)) {
        delete obj[fk];
      }
    }
    return obj;
  }

  function hasBlockedDataUri(val) {
    return typeof val === "string" && BLOCKED_DATA_URI_RE.test(val);
  }

  function cleanV5String(val, maxLen) {
    if (val === null || val === undefined) return "";
    var s = String(val).replace(CTRL_CHARS_RE, "");
    if (BLOCKED_DATA_URI_RE.test(s)) return "";
    if (typeof maxLen === "number" && maxLen > 0 && s.length > maxLen) {
      s = s.slice(0, maxLen);
    }
    return s;
  }

  function parseEpochMs(val, fallback) {
    if (typeof val === "number") {
      return isFinite(val) && val >= 0 ? Math.floor(val) : fallback;
    }
    if (typeof val === "string") {
      var s = val.trim();
      if (!s) return fallback;
      if (/^\d+$/.test(s)) {
        var num = Number(s);
        return isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
      }
      var ms = Date.parse(s);
      if (isFinite(ms) && ms >= 0) return ms;
    }
    return fallback;
  }

  function cloneJson(val, fallback) {
    if (val === undefined) return fallback;
    try {
      return JSON.parse(JSON.stringify(val));
    } catch (e) {
      return fallback;
    }
  }

  function sanitizeV5Node(node, maxStrLen) {
    if (typeof node === "string") {
      return cleanV5String(node, maxStrLen);
    }
    if (typeof node === "number") {
      return isFinite(node) ? node : 0;
    }
    if (typeof node === "boolean") {
      return node;
    }
    if (Array.isArray(node)) {
      var arr = [];
      for (var i = 0; i < node.length; i++) {
        var el = node[i];
        if (typeof el === "string" && hasBlockedDataUri(el)) continue;
        if (el === undefined || typeof el === "function" || typeof el === "symbol") continue;
        arr.push(sanitizeV5Node(el, maxStrLen));
      }
      return arr;
    }
    if (isPlainObject(node)) {
      var out = {};
      var keys = Object.keys(node);
      for (var ki = 0; ki < keys.length; ki++) {
        var k = keys[ki];
        if (FORBIDDEN_TOPOLOGY_KEYS.indexOf(k) !== -1 || hasBlockedDataUri(k)) continue;
        var v = node[k];
        if (v === undefined || typeof v === "function" || typeof v === "symbol") continue;
        var cleanKey = cleanV5String(k, maxStrLen);
        if (!cleanKey) continue;
        out[cleanKey] = sanitizeV5Node(v, maxStrLen);
      }
      return out;
    }
    return null;
  }

  function findOldestSavedFormIndex(list) {
    var oldestIdx = 0;
    var oldestTs = Infinity;
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var ts = Infinity;
      if (it && typeof it.updatedAt === "number" && isFinite(it.updatedAt)) {
        ts = it.updatedAt;
      } else if (it && typeof it.updatedAt === "string") {
        var p = Date.parse(it.updatedAt);
        if (isFinite(p)) ts = p;
      }
      if (ts < oldestTs) {
        oldestTs = ts;
        oldestIdx = i;
      }
    }
    return oldestIdx;
  }

  function sanitizeSavedFormEntry(entry) {
    var obj = sanitizeV5Node(entry, V5_CAPS.MAX_SAVED_FORM_TEXT);
    if (!isPlainObject(obj)) return null;
    if (typeof obj.savedId === "string") obj.savedId = cleanV5String(obj.savedId, V5_CAPS.MAX_CK_STR_LEN);
    if (typeof obj.formId === "string") obj.formId = cleanV5String(obj.formId, V5_CAPS.MAX_CK_STR_LEN);
    if (typeof obj.tier === "string") obj.tier = cleanV5String(obj.tier, 32);
    if (typeof obj.title === "string") obj.title = cleanV5String(obj.title, V5_CAPS.MAX_CK_STR_LEN);
    if (typeof obj.renderedText === "string") {
      obj.renderedText = cleanV5String(obj.renderedText, V5_CAPS.MAX_SAVED_FORM_TEXT);
    }
    return obj;
  }

  function sanitizeSimpleMap(obj, maxStrLen) {
    if (!isPlainObject(obj)) return {};
    var out = {};
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (FORBIDDEN_TOPOLOGY_KEYS.indexOf(k) !== -1 || hasBlockedDataUri(k)) continue;
      var cleanKey = cleanV5String(k, maxStrLen);
      if (!cleanKey) continue;
      var v = obj[k];
      if (typeof v === "boolean") {
        out[cleanKey] = v;
      } else if (typeof v === "number") {
        out[cleanKey] = isFinite(v) ? v : 0;
      } else if (typeof v === "string") {
        if (!hasBlockedDataUri(v)) {
          out[cleanKey] = cleanV5String(v, maxStrLen);
        }
      }
    }
    return out;
  }

  function enforceV5Caps(st) {
    if (!isPlainObject(st)) return st;

    // 1) customKeys: <= 20 decks, <= 60 items/deck, <= 500 items total,
    //    createdAt -> epoch ms, all strings <= 280 chars, block data:image/ & data:audio/, <= 204800 bytes
    var rawCk = st.customKeys;
    if (Array.isArray(rawCk)) {
      rawCk = { updatedAt: Date.now(), decks: rawCk };
    } else if (!isPlainObject(rawCk)) {
      rawCk = { updatedAt: 0, decks: [] };
    }
    var rawDecks = Array.isArray(rawCk.decks) ? rawCk.decks : [];
    var cleanDecks = [];
    var totalItems = 0;
    for (var di = 0; di < rawDecks.length && cleanDecks.length < V5_CAPS.MAX_CK_DECKS; di++) {
      var rawDeck = rawDecks[di];
      if (!isPlainObject(rawDeck)) continue;
      var rawItems = Array.isArray(rawDeck.items) ? rawDeck.items : [];
      var remainingTotal = V5_CAPS.MAX_CK_TOTAL_ITEMS - totalItems;
      if (remainingTotal <= 0 && rawItems.length > 0) break;

      var deck = {};
      var dkKeys = Object.keys(rawDeck);
      for (var dki = 0; dki < dkKeys.length; dki++) {
        var dk = dkKeys[dki];
        if (dk === "items" || dk === "createdAt") continue;
        if (FORBIDDEN_TOPOLOGY_KEYS.indexOf(dk) !== -1 || hasBlockedDataUri(dk)) continue;
        var cleanDk = cleanV5String(dk, V5_CAPS.MAX_CK_STR_LEN);
        if (!cleanDk) continue;
        var dv = rawDeck[dk];
        if (dv === undefined || typeof dv === "function" || typeof dv === "symbol") continue;
        deck[cleanDk] = sanitizeV5Node(dv, V5_CAPS.MAX_CK_STR_LEN);
      }
      deck.createdAt = parseEpochMs(rawDeck.createdAt, Date.now());

      var cleanItems = [];
      var itemLimit = Math.min(V5_CAPS.MAX_CK_ITEMS_PER_DECK, Math.max(0, remainingTotal));
      for (var ii = 0; ii < rawItems.length && cleanItems.length < itemLimit; ii++) {
        if (!isPlainObject(rawItems[ii])) continue;
        var cleanItem = sanitizeV5Node(rawItems[ii], V5_CAPS.MAX_CK_STR_LEN);
        if (isPlainObject(cleanItem)) {
          cleanItems.push(cleanItem);
        }
      }
      deck.items = cleanItems;
      totalItems += cleanItems.length;
      cleanDecks.push(deck);
    }
    st.customKeys = {
      updatedAt: parseEpochMs(rawCk.updatedAt, 0),
      decks: cleanDecks
    };
    while (JSON.stringify(st.customKeys).length > V5_CAPS.CUSTOM_KEYS_CAP && st.customKeys.decks.length > 0) {
      var lastDeck = st.customKeys.decks[st.customKeys.decks.length - 1];
      if (lastDeck && Array.isArray(lastDeck.items) && lastDeck.items.length > 0) {
        lastDeck.items.pop();
        if (lastDeck.items.length === 0) {
          st.customKeys.decks.pop();
        }
      } else {
        st.customKeys.decks.pop();
      }
    }

    // 2) savedForms: <= 30 items, renderedText <= 2000 chars, block data:image/ & data:audio/, trim oldest if > 76800 bytes
    var rawForms = Array.isArray(st.savedForms) ? st.savedForms : [];
    var cleanForms = [];
    for (var fi = 0; fi < rawForms.length; fi++) {
      if (!isPlainObject(rawForms[fi])) continue;
      var sf = sanitizeSavedFormEntry(rawForms[fi]);
      if (sf) cleanForms.push(sf);
    }
    while (
      cleanForms.length > 0 &&
      (cleanForms.length > V5_CAPS.MAX_SAVED_FORMS || JSON.stringify(cleanForms).length > V5_CAPS.SAVED_FORMS_CAP)
    ) {
      var oldestIdx = findOldestSavedFormIndex(cleanForms);
      cleanForms.splice(oldestIdx, 1);
    }
    st.savedForms = cleanForms;

    // 3) bookmarks: { pins: <= 80 unique strings, cram72h: {}, examDayChecks: {}, reverseDone: {} }, <= 8192 bytes
    var rawBm = st.bookmarks;
    if (Array.isArray(rawBm)) {
      rawBm = makeDefaultBookmarks(rawBm);
    } else if (!isPlainObject(rawBm)) {
      rawBm = makeDefaultBookmarks();
    }
    var rawPins = Array.isArray(rawBm.pins) ? rawBm.pins : [];
    var cleanPins = [];
    var seenPins = {};
    for (var pi = 0; pi < rawPins.length && cleanPins.length < V5_CAPS.MAX_BOOKMARK_PINS; pi++) {
      if (typeof rawPins[pi] !== "string" || hasBlockedDataUri(rawPins[pi])) continue;
      var pinId = cleanV5String(rawPins[pi], V5_CAPS.MAX_CK_STR_LEN).trim();
      if (!pinId || Object.prototype.hasOwnProperty.call(seenPins, pinId)) continue;
      seenPins[pinId] = true;
      cleanPins.push(pinId);
    }
    st.bookmarks = {
      pins: cleanPins,
      cram72h: sanitizeSimpleMap(rawBm.cram72h, V5_CAPS.MAX_CK_STR_LEN),
      examDayChecks: sanitizeSimpleMap(rawBm.examDayChecks, V5_CAPS.MAX_CK_STR_LEN),
      reverseDone: sanitizeSimpleMap(rawBm.reverseDone, V5_CAPS.MAX_CK_STR_LEN)
    };
    while (JSON.stringify(st.bookmarks).length > V5_CAPS.BOOKMARKS_CAP) {
      if (st.bookmarks.pins.length > 0) {
        st.bookmarks.pins.pop();
      } else {
        var edKeys = Object.keys(st.bookmarks.examDayChecks);
        if (edKeys.length > 0) {
          delete st.bookmarks.examDayChecks[edKeys[edKeys.length - 1]];
        } else {
          var crKeys = Object.keys(st.bookmarks.cram72h);
          if (crKeys.length > 0) {
            delete st.bookmarks.cram72h[crKeys[crKeys.length - 1]];
          } else {
            var rvKeys = Object.keys(st.bookmarks.reverseDone);
            if (rvKeys.length > 0) {
              delete st.bookmarks.reverseDone[rvKeys[rvKeys.length - 1]];
            } else {
              break;
            }
          }
        }
      }
    }

    return st;
  }

  function sanitizeV4State(st) {
    stripTopologyKeys(st);
    if (isPlainObject(st.userProfile)) stripTopologyKeys(st.userProfile);
    if (isPlainObject(st.dailyAutopilot)) stripTopologyKeys(st.dailyAutopilot);
    if (isPlainObject(st.srsCards)) {
      stripTopologyKeys(st.srsCards);
      Object.keys(st.srsCards).forEach(function (k) {
        if (!Array.isArray(st.srsCards[k])) delete st.srsCards[k];
      });
    }
    if (isPlainObject(st.errorGraph)) {
      stripTopologyKeys(st.errorGraph);
      Object.keys(st.errorGraph).forEach(function (k) {
        if (isPlainObject(st.errorGraph[k])) stripTopologyKeys(st.errorGraph[k]);
      });
    }
    enforceV5Caps(st);
    return st;
  }

  function detectLegacyProgress(st) {
    if (!isPlainObject(st)) return false;
    if (st.latestCore != null || st.latestReading != null || st.latestListening != null) return true;
    if (isPlainObject(st.drills) && Object.keys(st.drills).length > 0) return true;
    if (isPlainObject(st.vocabMastered)) {
      var vmKeys = Object.keys(st.vocabMastered);
      for (var i = 0; i < vmKeys.length; i++) {
        if (st.vocabMastered[vmKeys[i]] === true) return true;
      }
    }
    if (isPlainObject(st.mockStates)) {
      var skills = ["core", "reading", "listening"];
      var answeredCount = 0;
      for (var si = 0; si < skills.length; si++) {
        var arr = st.mockStates[skills[si]];
        if (!Array.isArray(arr)) continue;
        for (var mi = 0; mi < arr.length; mi++) {
          var m = arr[mi];
          if (!isPlainObject(m)) continue;
          if (m.graded) return true;
          if (isPlainObject(m.answers)) answeredCount += Object.keys(m.answers).length;
          if (isPlainObject(m.r1Ans)) answeredCount += Object.keys(m.r1Ans).length;
          if (isPlainObject(m.r3Ans)) answeredCount += Object.keys(m.r3Ans).length;
          if (isPlainObject(m.r4Ans)) answeredCount += Object.keys(m.r4Ans).length;
          if (isPlainObject(m.lAns)) answeredCount += Object.keys(m.lAns).length;
        }
      }
      if (answeredCount > 10) return true;
    }
    return false;
  }

  function makeDefaultProfile(hasLegacy) {
    return {
      mode: hasLegacy ? "exam" : "foundation",
      cefrLevel: hasLegacy ? "B1" : "A0",
      trackType: hasLegacy ? "false_beginner" : "true_zero",
      regionalBranch: "none",
      dailyBudgetMin: 20,
      rhythm: "floor20",
      examTarget: "overall_b2",
      diagnostic: null,
      lastBackupAt: new Date().toISOString(),
      reviewsSinceBackup: 0,
      roadmap21d: {},
      lflTracker: { day: todayIsoDate(), lflMin: 0, skillMin: 0 }
    };
  }

  function makeDefaultAutopilot() {
    return {
      day: todayIsoDate(),
      blocks: { ipa: 0, gram: 0, vocab: 0, output: 0 },
      streak: 0,
      hist: {}
    };
  }

  function makeDefaultBookmarks(pins) {
    return {
      pins: Array.isArray(pins) ? pins : [],
      cram72h: {},
      examDayChecks: {},
      reverseDone: {}
    };
  }

  // --- Internal State Initialization ---
  var state = {};
  var lastQuotaError = null;

  function loadRawFromLocal() {
    var parsed = {};
    try {
      if (global.localStorage) {
        var raw = global.localStorage.getItem(STORE_KEY);
        if (raw) {
          var p = JSON.parse(raw);
          if (isPlainObject(p)) parsed = p;
        }
      }
    } catch (e) {}
    if (isPlainObject(global.MEMORY_STORE)) {
      parsed = Object.assign({}, global.MEMORY_STORE, parsed);
    }
    return parsed;
  }

  function gatherLiveIframeData(fallbackObj) {
    var out = {};
    if (isPlainObject(fallbackObj)) {
      IFRAME_KEYS.forEach(function (k) {
        if (typeof fallbackObj[k] === "string" && fallbackObj[k].length > 0) {
          out[k] = fallbackObj[k];
        }
      });
    }
    try {
      if (global.localStorage) {
        IFRAME_KEYS.forEach(function (k) {
          var v = global.localStorage.getItem(k);
          if (typeof v === "string" && v.length > 0) out[k] = v;
        });
      }
    } catch (e) {}
    return out;
  }

  function triggerQuotaAlert(err) {
    lastQuotaError = err || new Error("QuotaExceededError");
    try {
      if (typeof APTIS.store.onQuotaExceeded === "function") {
        APTIS.store.onQuotaExceeded(lastQuotaError);
      }
    } catch (e) {}
    try {
      if (typeof global.dispatchEvent === "function" && typeof global.CustomEvent === "function") {
        global.dispatchEvent(new global.CustomEvent("aptis:quota-exceeded", { detail: { error: lastQuotaError } }));
      }
    } catch (e) {}
    renderBackupNudge(true);
  }

  function buildDownloadBackup() {
    try {
      var btn = global.document && global.document.getElementById("btn-export-json");
      if (btn && typeof btn.click === "function") {
        btn.click();
        return;
      }
    } catch (e) {}
    try {
      if (!global.document || typeof Blob === "undefined") return;
      var payload = exportV5Payload();
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = global.document.createElement("a");
      a.href = url;
      a.download = "aptis_esol_v50_backup_" + todayIsoDate() + ".json";
      global.document.body.appendChild(a);
      a.click();
      global.document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 15000);
    } catch (e) {}
  }

  function renderBackupNudge(forceUrgent) {
    var doc = global.document;
    if (!doc) return;
    var bar = doc.getElementById("backup-nudge-bar");
    var urgent = !!forceUrgent || !!lastQuotaError;
    var status = getBackupStatus();

    if (!bar && urgent && doc.body) {
      bar = doc.createElement("div");
      bar.id = "backup-nudge-bar";
      bar.className = "backup-nudge-bar";
      var topbar = doc.querySelector(".topbar");
      if (topbar && topbar.parentNode) {
        topbar.parentNode.insertBefore(bar, topbar.nextSibling);
      } else {
        doc.body.insertBefore(bar, doc.body.firstChild);
      }
    }
    if (!bar) return;

    if (!urgent && !status.shouldNudge) {
      bar.classList.remove("is-visible", "show", "is-urgent", "is-danger");
      return;
    }

    bar.classList.add("is-visible");
    bar.classList.toggle("is-urgent", urgent);
    bar.classList.toggle("is-danger", urgent);

    var msgText = urgent
      ? "⚠️ Bộ nhớ trình duyệt đã đầy (QuotaExceededError)! Tiến độ mới chưa thể ghi xuống localStorage — hãy Xuất JSON ngay để tránh mất dữ liệu."
      : "💾 Bạn đã ôn " + status.reviewsSinceBackup + " thẻ (" + Math.floor(status.daysSinceBackup) + " ngày chưa sao lưu). Hãy Xuất JSON để bảo vệ chuỗi học tập!";

    var safTip = status.isSafari && !status.isStandalonePWA
      ? '<span class="ios-pwa-tip">🍎 Safari: Thêm vào Màn hình chính để tránh mất dữ liệu sau 7 ngày</span>'
      : "";

    bar.innerHTML =
      '<div class="backup-nudge-msg">' +
      "<span>" + msgText + "</span>" +
      safTip +
      "</div>" +
      '<div class="backup-nudge-actions">' +
      '<button type="button" class="btn btn-primary btn-xs" data-nudge-export>💾 Xuất JSON ngay</button>' +
      (urgent ? "" : '<button type="button" class="btn btn-xs" data-nudge-dismiss>Để sau</button>') +
      "</div>";

    var expBtn = bar.querySelector("[data-nudge-export]");
    if (expBtn) {
      expBtn.addEventListener("click", buildDownloadBackup);
    }
    var disBtn = bar.querySelector("[data-nudge-dismiss]");
    if (disBtn) {
      disBtn.addEventListener("click", function () {
        bar.classList.remove("is-visible", "show");
      });
    }
  }

  function writeToStorage() {
    sanitizeV4State(state);
    state.schemaVersion = 5;

    // On http:/https:, do not duplicate iframeData inside STORE_KEY
    var toPersist = Object.assign({}, state);
    if (!isFileProtocol()) {
      delete toPersist.iframeData;
    }

    try {
      global.MEMORY_STORE = Object.assign({}, state);
    } catch (e) {}

    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORE_KEY, JSON.stringify(toPersist));
      }
      lastQuotaError = null;
      return { ok: true };
    } catch (err) {
      var isQuota = !!(
        err &&
        (err.name === "QuotaExceededError" ||
          err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
          err.code === 22 ||
          err.code === 1014)
      );
      triggerQuotaAlert(err);
      return { ok: false, error: err, quotaExceeded: isQuota };
    }
  }

  function migrateFromV36() {
    var base = Object.assign({}, loadRawFromLocal(), state);
    var hasLegacy = detectLegacyProgress(base);

    // Keep legacy fields intact
    if (!isPlainObject(base.scores)) {
      base.scores = { core: 34, reading: 40, listening: 36, writing: 40, speaking: 41 };
    }
    if (!isPlainObject(base.activeMock)) {
      base.activeMock = { core: 0, reading: 0, listening: 0 };
    }
    if (!isPlainObject(base.mockStates)) {
      base.mockStates = { core: [], reading: [], listening: [] };
    }
    if (!isPlainObject(base.drills)) {
      base.drills = {};
    }
    if (!isPlainObject(base.vocabMastered)) {
      base.vocabMastered = {};
    }

    // Handle iframeData safely according to protocol
    if (isFileProtocol()) {
      base.iframeData = gatherLiveIframeData(base.iframeData);
    } else if (isPlainObject(base.iframeData)) {
      // Seed same-origin localStorage keys once if missing, then avoid duplication in STORE_KEY
      try {
        if (global.localStorage) {
          IFRAME_KEYS.forEach(function (k) {
            if (typeof base.iframeData[k] === "string" && base.iframeData[k].length > 0 && !global.localStorage.getItem(k)) {
              try {
                global.localStorage.setItem(k, base.iframeData[k]);
              } catch (e) {}
            }
          });
        }
      } catch (e) {}
      delete base.iframeData;
    }

    // Initialize v4 branches
    var defProf = makeDefaultProfile(hasLegacy);
    base.userProfile = isPlainObject(base.userProfile)
      ? Object.assign({}, defProf, base.userProfile)
      : defProf;
    if (!base.userProfile.lastBackupAt) {
      base.userProfile.lastBackupAt = new Date().toISOString();
    }
    if (typeof base.userProfile.reviewsSinceBackup !== "number" || !isFinite(base.userProfile.reviewsSinceBackup)) {
      base.userProfile.reviewsSinceBackup = 0;
    }
    if (!isPlainObject(base.userProfile.roadmap21d)) base.userProfile.roadmap21d = {};
    if (!isPlainObject(base.userProfile.lflTracker)) {
      base.userProfile.lflTracker = { day: todayIsoDate(), lflMin: 0, skillMin: 0 };
    }

    if (!isPlainObject(base.srsCards)) {
      base.srsCards = {};
    }
    if (!isPlainObject(base.errorGraph)) {
      base.errorGraph = {};
    }
    var defAuto = makeDefaultAutopilot();
    base.dailyAutopilot = isPlainObject(base.dailyAutopilot)
      ? Object.assign({}, defAuto, base.dailyAutopilot)
      : defAuto;
    if (!isPlainObject(base.dailyAutopilot.blocks)) {
      base.dailyAutopilot.blocks = { ipa: 0, gram: 0, vocab: 0, output: 0 };
    }
    if (!isPlainObject(base.dailyAutopilot.hist)) {
      base.dailyAutopilot.hist = {};
    }

    // Roll day over cleanly if needed
    var todayStr = todayIsoDate();
    if (base.dailyAutopilot.day !== todayStr) {
      base.dailyAutopilot.day = todayStr;
      base.dailyAutopilot.blocks = { ipa: 0, gram: 0, vocab: 0, output: 0 };
    }
    if (base.userProfile.lflTracker.day !== todayStr) {
      base.userProfile.lflTracker = { day: todayStr, lflMin: 0, skillMin: 0 };
    }

    // Idempotent promotion: vocabMastered[id] === true -> srsCards["voc:" + id]
    var due14 = todayDay() + 14;
    Object.keys(base.vocabMastered).forEach(function (rawId) {
      if (base.vocabMastered[rawId] === true) {
        var cid = idHelper.canon("voc", rawId);
        if (!Array.isArray(base.srsCards[cid])) {
          base.srsCards[cid] = [14, 4.5, due14, 2, 0, 2];
        }
      }
    });

    // Initialize v5 branches safely (wrap legacy arrays if present)
    if (Array.isArray(base.customKeys)) {
      base.customKeys = { updatedAt: Date.now(), decks: base.customKeys };
    } else if (!isPlainObject(base.customKeys)) {
      base.customKeys = { updatedAt: 0, decks: [] };
    } else if (!Array.isArray(base.customKeys.decks)) {
      base.customKeys = Object.assign({ updatedAt: 0 }, base.customKeys, { decks: [] });
    }

    if (!Array.isArray(base.savedForms)) {
      base.savedForms = [];
    }

    if (Array.isArray(base.bookmarks)) {
      base.bookmarks = makeDefaultBookmarks(base.bookmarks);
    } else if (!isPlainObject(base.bookmarks)) {
      base.bookmarks = makeDefaultBookmarks();
    } else {
      if (!Array.isArray(base.bookmarks.pins)) base.bookmarks.pins = [];
      if (!isPlainObject(base.bookmarks.cram72h)) base.bookmarks.cram72h = {};
      if (!isPlainObject(base.bookmarks.examDayChecks)) base.bookmarks.examDayChecks = {};
      if (!isPlainObject(base.bookmarks.reverseDone)) base.bookmarks.reverseDone = {};
    }

    base.schemaVersion = 5;
    state = sanitizeV4State(base);
    writeToStorage();
    return state;
  }

  function get() {
    if (!state || !state.schemaVersion) {
      migrateFromV36();
    }
    return state;
  }

  function getBranch(branch) {
    var st = get();
    return st[branch];
  }

  function save(patch) {
    get();
    if (isPlainObject(patch)) {
      Object.keys(patch).forEach(function (k) {
        if (k === "iframeData" && !isFileProtocol()) return;
        state[k] = patch[k];
      });
    }
    return writeToStorage();
  }

  function patchBranch(branch, value, opts) {
    get();
    if (!branch) return { ok: false };
    var replace = !!(opts && opts.replace);
    if (branch === "iframeData" && !isFileProtocol()) {
      return { ok: true };
    }

    if (replace || !isPlainObject(value) || !isPlainObject(state[branch])) {
      state[branch] = value;
    } else {
      var target = Object.assign({}, state[branch]);
      Object.keys(value).forEach(function (k) {
        if (value[k] === null || value[k] === undefined) {
          delete target[k];
        } else {
          target[k] = value[k];
        }
      });
      state[branch] = target;
    }
    return writeToStorage();
  }

  function replaceBranch(branch, value) {
    return patchBranch(branch, value, { replace: true });
  }

  function recordReviewCounter(delta) {
    get();
    var inc = typeof delta === "number" && isFinite(delta) ? delta : 1;
    state.userProfile.reviewsSinceBackup = Math.max(0, (state.userProfile.reviewsSinceBackup || 0) + inc);
    var res = writeToStorage();
    if (shouldNudgeBackup()) {
      renderBackupNudge(false);
    }
    return res;
  }

  function getBackupStatus() {
    get();
    var prof = state.userProfile || {};
    var lastMs = Date.parse(prof.lastBackupAt || "");
    var daysSince = isFinite(lastMs) ? Math.max(0, (Date.now() - lastMs) / 86400000) : 0;
    var reviews = Number(prof.reviewsSinceBackup) || 0;
    var shouldNudge = (daysSince >= 5 && reviews >= 20) || reviews >= 40;
    var safari = detectSafariInfo();
    return {
      shouldNudge: shouldNudge,
      quotaExceeded: !!lastQuotaError,
      daysSinceBackup: daysSince,
      reviewsSinceBackup: reviews,
      isSafari: safari.isSafari,
      isIOSSafari: safari.isIOSSafari,
      isStandalonePWA: safari.isStandalonePWA,
      iosTip: safari.iosTip
    };
  }

  function shouldNudgeBackup() {
    return getBackupStatus().shouldNudge;
  }

  function purgeOrphanCkeyCards(deckId) {
    get();
    var did = String(deckId == null ? "" : deckId).trim();
    if (!did) {
      return { ok: false, removedCards: 0, removedPins: 0 };
    }
    var prefix = "ckey:" + did + "_";
    var removedCards = 0;
    var removedPins = 0;

    if (isPlainObject(state.srsCards)) {
      Object.keys(state.srsCards).forEach(function (k) {
        if (k.indexOf(prefix) === 0) {
          delete state.srsCards[k];
          removedCards += 1;
        }
      });
    }

    if (isPlainObject(state.bookmarks) && Array.isArray(state.bookmarks.pins)) {
      var prevLen = state.bookmarks.pins.length;
      state.bookmarks.pins = state.bookmarks.pins.filter(function (pin) {
        return typeof pin === "string" && pin.indexOf(prefix) !== 0;
      });
      removedPins = prevLen - state.bookmarks.pins.length;
    }

    var writeRes = writeToStorage();
    return Object.assign({}, writeRes, {
      removedCards: removedCards,
      removedPins: removedPins
    });
  }

  function getStorageMeter() {
    get();
    var toPersist = Object.assign({}, state);
    if (!isFileProtocol()) {
      delete toPersist.iframeData;
    }
    var storeJson = JSON.stringify(toPersist);
    var storeBytes = storeJson ? storeJson.length : 0;
    var customKeysBytes = JSON.stringify(state.customKeys || { updatedAt: 0, decks: [] }).length;
    var savedFormsBytes = JSON.stringify(state.savedForms || []).length;
    var bookmarksBytes = JSON.stringify(state.bookmarks || makeDefaultBookmarks()).length;
    var v5TotalBytes = customKeysBytes + savedFormsBytes + bookmarksBytes;

    var iframeBytes = 0;
    if (!isFileProtocol()) {
      try {
        if (global.localStorage) {
          IFRAME_KEYS.forEach(function (k) {
            var v = global.localStorage.getItem(k);
            if (typeof v === "string") iframeBytes += v.length;
          });
        }
      } catch (e) {}
    }

    return {
      storeBytes: storeBytes,
      customKeysBytes: customKeysBytes,
      savedFormsBytes: savedFormsBytes,
      bookmarksBytes: bookmarksBytes,
      v5TotalBytes: v5TotalBytes,
      customKeysCap: V5_CAPS.CUSTOM_KEYS_CAP,
      savedFormsCap: V5_CAPS.SAVED_FORMS_CAP,
      bookmarksCap: V5_CAPS.BOOKMARKS_CAP,
      originApproxBytes: storeBytes + iframeBytes
    };
  }

  function exportV5Payload(legacyBase) {
    get();
    enforceV5Caps(state);
    var base = isPlainObject(legacyBase) ? legacyBase : {};
    var dynamicIframe = gatherLiveIframeData(
      Object.assign({}, state.iframeData || {}, isPlainObject(base.iframeData) ? base.iframeData : {})
    );

    var payload = Object.assign({}, base, {
      app: "Aptis_ESOL_5_Skills_Studio",
      version: "5.0",
      schemaVersion: 5,
      exported_at: new Date().toISOString(),
      scores: Object.assign({}, state.scores || {}, base.scores || {}),
      activeMock: Object.assign({}, state.activeMock || {}, base.activeMock || {}),
      mockStates: base.mockStates || state.mockStates || { core: [], reading: [], listening: [] },
      drills: Object.assign({}, state.drills || {}, base.drills || {}),
      vocabMastered: Object.assign({}, state.vocabMastered || {}, base.vocabMastered || {}),
      iframeData: dynamicIframe,
      userProfile: cloneJson(state.userProfile, {}),
      srsCards: cloneJson(state.srsCards, {}),
      errorGraph: cloneJson(state.errorGraph, {}),
      dailyAutopilot: cloneJson(state.dailyAutopilot, makeDefaultAutopilot()),
      customKeys: cloneJson(state.customKeys, { updatedAt: 0, decks: [] }),
      savedForms: cloneJson(state.savedForms, []),
      bookmarks: cloneJson(state.bookmarks, makeDefaultBookmarks())
    });

    state.userProfile.lastBackupAt = payload.exported_at;
    state.userProfile.reviewsSinceBackup = 0;
    writeToStorage();
    renderBackupNudge(false);
    return payload;
  }

  function importV5Payload(data) {
    if (!isPlainObject(data)) {
      throw new Error("Dữ liệu JSON không hợp lệ.");
    }
    get();

    if (isPlainObject(data.scores)) {
      var nextScores = Object.assign({}, state.scores);
      ["core", "listening", "reading", "writing", "speaking"].forEach(function (k) {
        if (data.scores[k] !== undefined && data.scores[k] !== null && !isNaN(Number(data.scores[k]))) {
          nextScores[k] = Math.max(0, Math.min(50, Math.round(Number(data.scores[k]))));
        }
      });
      state.scores = nextScores;
    }

    if (isPlainObject(data.activeMock)) {
      state.activeMock = Object.assign({}, state.activeMock, data.activeMock);
    }
    if (isPlainObject(data.mockStates)) {
      state.mockStates = Object.assign({}, state.mockStates, data.mockStates);
    }
    if (isPlainObject(data.drills)) {
      state.drills = Object.assign({}, data.drills);
    }
    if (isPlainObject(data.vocabMastered)) {
      state.vocabMastered = Object.assign({}, data.vocabMastered);
    }

    if (isPlainObject(data.iframeData)) {
      var cleanIf = {};
      IFRAME_KEYS.forEach(function (k) {
        if (typeof data.iframeData[k] === "string" && data.iframeData[k].length <= 2 * 1024 * 1024) {
          cleanIf[k] = data.iframeData[k];
          try {
            if (global.localStorage) global.localStorage.setItem(k, cleanIf[k]);
          } catch (e) {}
        }
      });
      if (isFileProtocol()) {
        state.iframeData = cleanIf;
      }
    }

    var hasCustomKeysInData = Object.prototype.hasOwnProperty.call(data, "customKeys") && data.customKeys != null;
    var hasSavedFormsInData = Object.prototype.hasOwnProperty.call(data, "savedForms") && data.savedForms != null;
    var hasBookmarksInData = Object.prototype.hasOwnProperty.call(data, "bookmarks") && data.bookmarks != null;

    if (
      data.schemaVersion === 4 ||
      data.schemaVersion === 5 ||
      isPlainObject(data.userProfile) ||
      isPlainObject(data.srsCards) ||
      isPlainObject(data.errorGraph) ||
      isPlainObject(data.dailyAutopilot) ||
      hasCustomKeysInData ||
      hasSavedFormsInData ||
      hasBookmarksInData
    ) {
      if (isPlainObject(data.userProfile)) {
        state.userProfile = Object.assign({}, state.userProfile, stripTopologyKeys(Object.assign({}, data.userProfile)));
      }
      if (isPlainObject(data.srsCards)) {
        var nextCards = {};
        if (!hasCustomKeysInData && data.schemaVersion !== 5 && isPlainObject(state.srsCards)) {
          Object.keys(state.srsCards).forEach(function (existingKey) {
            if (existingKey.indexOf("ckey:") === 0 && Array.isArray(state.srsCards[existingKey]) && state.srsCards[existingKey].length >= 6) {
              nextCards[existingKey] = state.srsCards[existingKey].slice(0, 7);
            }
          });
        }
        Object.keys(data.srsCards).forEach(function (k) {
          if (Array.isArray(data.srsCards[k]) && data.srsCards[k].length >= 6) {
            nextCards[idHelper.canon("voc", k)] = data.srsCards[k].slice(0, 7);
          }
        });
        state.srsCards = nextCards;
      }
      if (isPlainObject(data.errorGraph)) {
        state.errorGraph = stripTopologyKeys(Object.assign({}, data.errorGraph));
      }
      if (isPlainObject(data.dailyAutopilot)) {
        state.dailyAutopilot = Object.assign({}, state.dailyAutopilot, stripTopologyKeys(Object.assign({}, data.dailyAutopilot)));
      }
    } else {
      // v3.1/v3.6 JSON import: rebuild srsCards cleanly from imported vocabMastered
      state.srsCards = state.srsCards || {};
    }

    // Preserve local v5 branches when importing v3.6/v4.0/v4.5 JSON backups lacking those branches
    if (hasCustomKeysInData) {
      state.customKeys = cloneJson(data.customKeys, state.customKeys);
    }
    if (hasSavedFormsInData) {
      state.savedForms = cloneJson(data.savedForms, state.savedForms);
    }
    if (hasBookmarksInData) {
      state.bookmarks = cloneJson(data.bookmarks, state.bookmarks);
    }

    enforceV5Caps(state);

    state.userProfile.lastBackupAt = new Date().toISOString();
    state.userProfile.reviewsSinceBackup = 0;

    migrateFromV36();
    renderBackupNudge(false);
    return { ok: true, state: state };
  }

  APTIS.store = {
    STORE_KEY: STORE_KEY,
    IFRAME_KEYS: IFRAME_KEYS,
    todayDay: todayDay,
    todayIsoDate: todayIsoDate,
    isFileProtocol: isFileProtocol,
    detectSafariInfo: detectSafariInfo,
    migrateFromV36: migrateFromV36,
    get: get,
    getBranch: getBranch,
    save: save,
    patchBranch: patchBranch,
    replaceBranch: replaceBranch,
    recordReviewCounter: recordReviewCounter,
    shouldNudgeBackup: shouldNudgeBackup,
    getBackupStatus: getBackupStatus,
    renderBackupNudge: renderBackupNudge,
    enforceV5Caps: enforceV5Caps,
    purgeOrphanCkeyCards: purgeOrphanCkeyCards,
    getStorageMeter: getStorageMeter,
    exportV5Payload: exportV5Payload,
    exportV4Payload: exportV5Payload,
    importV5Payload: importV5Payload,
    importV4Payload: importV5Payload,
    onQuotaExceeded: null
  };

  // Run idempotent migration immediately on load
  migrateFromV36();
})(typeof window !== "undefined" ? window : globalThis);
