/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — Unified Store & Canonical IDs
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
  var VALID_NS_RE = /^(ipa|gram|voc|frame|trap):(.*)$/i;
  var FORBIDDEN_TOPOLOGY_KEYS = ["prereqs", "encompasses", "topology", "edges", "children"];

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
      var payload = exportV4Payload();
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = global.document.createElement("a");
      a.href = url;
      a.download = "aptis_esol_v40_backup_" + todayIsoDate() + ".json";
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
    state.schemaVersion = 4;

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

    base.schemaVersion = 4;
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

  function exportV4Payload(legacyBase) {
    get();
    var base = isPlainObject(legacyBase) ? legacyBase : {};
    var dynamicIframe = gatherLiveIframeData(
      Object.assign({}, state.iframeData || {}, isPlainObject(base.iframeData) ? base.iframeData : {})
    );

    var payload = Object.assign({}, base, {
      app: "Aptis_ESOL_5_Skills_Studio",
      version: "4.0",
      schemaVersion: 4,
      exported_at: new Date().toISOString(),
      scores: Object.assign({}, state.scores || {}, base.scores || {}),
      activeMock: Object.assign({}, state.activeMock || {}, base.activeMock || {}),
      mockStates: base.mockStates || state.mockStates || { core: [], reading: [], listening: [] },
      drills: Object.assign({}, state.drills || {}, base.drills || {}),
      vocabMastered: Object.assign({}, state.vocabMastered || {}, base.vocabMastered || {}),
      iframeData: dynamicIframe,
      userProfile: Object.assign({}, state.userProfile),
      srsCards: Object.assign({}, state.srsCards),
      errorGraph: Object.assign({}, state.errorGraph),
      dailyAutopilot: Object.assign({}, state.dailyAutopilot)
    });

    state.userProfile.lastBackupAt = payload.exported_at;
    state.userProfile.reviewsSinceBackup = 0;
    writeToStorage();
    renderBackupNudge(false);
    return payload;
  }

  function importV4Payload(data) {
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

    if (data.schemaVersion === 4 || isPlainObject(data.userProfile) || isPlainObject(data.srsCards) || isPlainObject(data.errorGraph)) {
      if (isPlainObject(data.userProfile)) {
        state.userProfile = Object.assign({}, state.userProfile, stripTopologyKeys(Object.assign({}, data.userProfile)));
      }
      if (isPlainObject(data.srsCards)) {
        var nextCards = {};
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
    exportV4Payload: exportV4Payload,
    importV4Payload: importV4Payload,
    onQuotaExceeded: null
  };

  // Run idempotent migration immediately on load
  migrateFromV36();
})(window);
