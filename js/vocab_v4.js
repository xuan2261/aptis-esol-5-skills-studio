/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — Vocabulary Foundation & Living Graph
   IIFE Classic Script -> window.APTIS.modules.vocab
   Upgrades Tab 8 (#tab-vocab) non-destructively with 5 Lenses:
     1. 🕸️ Cụm B2–C1 + Living Decay (APTIS.graph radial, BrE IPA, Blindfold, Pan/Zoom, FSRS)
     2. 🪜 Thang Từ Mỏ Neo (30 Band Ladders A1->C1 + 352 Anchor Words + Active Recall Quiz)
     3. 🔗 7+6 Hub Collocations (APTIS.graph radial <=10 nodes + anti_collocation ✕ + Snap 30s)
     4. 🌳 25 Affixes & Họ Từ (4-Quadrant POS + Word-Sum + ⚡ Stress Shift + Radial View)
     5. ⚡ 24 Cặp Dễ Nhầm (Contrast Cards + Mini-Check 3s)
   Upgrades Flashcard mode with Due filter, BrE IPA, Voice Quality Badge, 4-Grade FSRS.
   Exposes APTIS.modules.vocab = { init, setLens, openNode, refreshDecay }
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};
  APTIS.modules = APTIS.modules || {};
  APTIS.legacy = APTIS.legacy || {};

  var LENS_LIST = [
    { id: "graph",       label: "🕸️ Cụm B2–C1 + Living Decay" },
    { id: "ladder",      label: "🪜 Thang Từ Mỏ Neo (A1 → C1)" },
    { id: "collocations", label: "🔗 7+6 Hub Collocations (Tránh ✕)" },
    { id: "families",    label: "🌳 25 Affixes & Họ Từ" },
    { id: "confusables", label: "⚡ 24 Cặp Dễ Nhầm" }
  ];

  var LENS_ALIASES = {
    graph: "graph",
    topic_radial: "graph",
    b2_c1: "graph",
    ladder: "ladder",
    ladders: "ladder",
    band_ladder: "ladder",
    anchors: "ladder",
    collocation: "collocations",
    collocations: "collocations",
    collocation_net: "collocations",
    hubs: "collocations",
    families: "families",
    word_family: "families",
    word_families: "families",
    affixes: "families",
    confusables: "confusables",
    confusable: "confusables"
  };

  var state = {
    initialized: false,
    activeLens: "graph",
    blindfold: false,
    revealedMeaning: {},
    fcDueOnly: false,
    lastVoiceTier: "system_gb",

    // Lens 1 SVG radial graph & overview pan/zoom
    radialCanvas: null,
    overviewPanBound: false,
    overviewViewBox: { x: 0, y: 0, w: 960, h: 640 },
    overviewBaseBox: { x: 0, y: 0, w: 960, h: 640 },
    overviewDidDrag: false,

    // Lens 2: Band Ladders + Anchor Words + Quick Quiz
    ladderSubMode: "ladders", // 'ladders' | 'anchors'
    ladderTopic: "all",
    ladderSearch: "",
    highlightedLadderId: null,
    ladderSelectedStep: {}, // { [ladderId]: 0..4 }
    anchorBand: "all",
    anchorTopic: "all",
    anchorDueOnly: false,
    anchorSearch: "",
    anchorPage: 0,
    highlightedAnchorId: null,
    quizActive: false,
    quizItems: [],
    quizAnswers: {},
    quizGraded: false,

    // Lens 3: Collocation Hubs + Snap 30s
    activeHubId: "hub_make",
    selectedCollocNodeId: null,
    collocCanvas: null,
    snapActive: false,
    snapItems: [],
    snapIdx: 0,
    snapScore: 0,
    snapDone: false,
    snapLastChoice: null,
    snapTimerSec: 30,
    snapTimerHandle: null,

    // Lens 4: Word Families & 25 Affixes
    activeFamilyId: "fam_decide",
    familyViewMode: "quadrants", // 'quadrants' | 'graph'
    familyCanvas: null,
    selectedFamilyWord: null,
    affixFilter: "all", // 'all' | 'prefix' | 'suffix' | 'stress'
    affixSearch: "",

    // Lens 5: 24 Confusables
    confCategory: "all",
    confSearch: "",
    confAnswers: {},
    highlightedConfId: null,

    // Legacy wrappers
    orig: {}
  };

  // ---------------- HELPERS ----------------
  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getVocabData() {
    return APTIS.data && APTIS.data.vocab ? APTIS.data.vocab : {
      topics: [],
      ipaMap150: {},
      bandLadders: [],
      anchorWords: [],
      collocationHubs: [],
      wordFamilies: { affixes: [], families: [] },
      confusables: []
    };
  }

  function getHostGraph() {
    var g = null;
    try {
      if (typeof VOCAB_GRAPH !== "undefined" && VOCAB_GRAPH && Array.isArray(VOCAB_GRAPH.nodes)) {
        g = VOCAB_GRAPH;
      }
    } catch (e) {}
    if (!g && global.VOCAB_GRAPH && Array.isArray(global.VOCAB_GRAPH.nodes)) {
      g = global.VOCAB_GRAPH;
    }
    if (!g) {
      g = { clusters: [], clusterMap: {}, nodes: [], nodeMap: {}, edges: [] };
    }
    // Enrich nodes with BrE IPA from ipaMap150
    var ipaMap = getVocabData().ipaMap150 || {};
    if (Array.isArray(g.nodes)) {
      for (var i = 0; i < g.nodes.length; i++) {
        var n = g.nodes[i];
        if (!n.ipa && ipaMap[n.id]) {
          n.ipa = ipaMap[n.id];
        }
      }
    }
    return g;
  }

  function getHostEdgeMeta() {
    try {
      if (typeof EDGE_TYPE_META !== "undefined" && EDGE_TYPE_META) return EDGE_TYPE_META;
    } catch (e) {}
    return {
      collocation: { color: "#2563eb", label: "Collocation" },
      upgrade:     { color: "#059669", label: "Upgrade" },
      antonym:     { color: "#dc2626", label: "Antonym" },
      related:     { color: "#64748b", label: "Related" },
      synonym:     { color: "#0284c7", label: "Synonym" }
    };
  }

  function canonId(rawId) {
    if (APTIS.id && typeof APTIS.id.canon === "function") {
      return APTIS.id.canon("voc", rawId);
    }
    var s = String(rawId == null ? "" : rawId).trim();
    return s.indexOf("voc:") === 0 ? s : "voc:" + s;
  }

  function rawId(id) {
    if (APTIS.id && typeof APTIS.id.raw === "function") {
      return APTIS.id.raw(id);
    }
    return String(id == null ? "" : id).replace(/^voc:/i, "").trim();
  }

  function getMasteredMap() {
    var st = APTIS.store && typeof APTIS.store.get === "function" ? APTIS.store.get() : null;
    var map = st && st.vocabMastered ? Object.assign({}, st.vocabMastered) : {};
    try {
      if (typeof vocabMastered !== "undefined" && vocabMastered && typeof vocabMastered === "object") {
        Object.keys(vocabMastered).forEach(function (k) {
          if (vocabMastered[k]) map[k] = true;
        });
      }
    } catch (e) {}
    return map;
  }

  function syncMasteredBidirectional() {
    var store = APTIS.store;
    if (!store || typeof store.get !== "function") return;
    var st = store.get();
    var srs = st.srsCards || {};
    var vm = Object.assign({}, st.vocabMastered || {});
    var today = typeof store.todayDay === "function" ? store.todayDay() : Math.floor(Date.now() / 86400000);
    var changedStore = false;

    // 1. Legacy vocabMastered -> srsCards
    try {
      if (typeof vocabMastered !== "undefined" && vocabMastered && typeof vocabMastered === "object") {
        Object.keys(vocabMastered).forEach(function (k) {
          if (vocabMastered[k] && !vm[k]) {
            vm[k] = true;
            changedStore = true;
          }
        });
      }
    } catch (e) {}

    Object.keys(vm).forEach(function (rawKey) {
      if (vm[rawKey] === true) {
        var cid = canonId(rawKey);
        if (!Array.isArray(srs[cid])) {
          var patch = {};
          patch[cid] = [14, 4.5, today, today + 14, 2, 0, 2];
          store.patchBranch("srsCards", patch);
        }
      }
    });

    // 2. srsCards -> vocabMastered (S >= 7 & not bleeding)
    var updatedVm = {};
    Object.keys(srs).forEach(function (cid) {
      if (cid.indexOf("voc:") !== 0) return;
      var rid = rawId(cid);
      var fState = APTIS.fsrs ? APTIS.fsrs.getState(cid) : null;
      var isSolid = fState ? (fState.S >= 7 && fState.status !== "bleeding" && fState.lapses === 0 ? true : fState.S >= 7 && fState.status !== "bleeding") : false;
      if (!!vm[rid] !== isSolid) {
        updatedVm[rid] = isSolid;
        changedStore = true;
      }
      try {
        if (typeof vocabMastered !== "undefined" && vocabMastered) {
          if (isSolid) vocabMastered[rid] = true;
          else delete vocabMastered[rid];
        }
      } catch (e) {}
    });

    if (changedStore && Object.keys(updatedVm).length) {
      store.patchBranch("vocabMastered", updatedVm);
    }
  }

  function getFsrsState(nodeId) {
    var cid = canonId(nodeId);
    if (APTIS.fsrs && typeof APTIS.fsrs.getState === "function") {
      return APTIS.fsrs.getState(cid);
    }
    var m = getMasteredMap();
    var rid = rawId(cid);
    return {
      canonId: cid,
      status: m[rid] ? "mastered" : "new",
      R: m[rid] ? 0.95 : 0,
      S: m[rid] ? 14 : 0,
      D: 5,
      daysLeft: m[rid] ? 14 : 0,
      reps: m[rid] ? 2 : 0,
      lapses: 0,
      isSolid: !!m[rid]
    };
  }

  function formatDecayBadge(fState) {
    if (!fState || fState.status === "new") {
      return { cls: "badge-slate", icon: "🆕", text: "Chưa học", short: "Mới", color: "#64748b" };
    }
    var rPct = Math.round((fState.R || 0) * 100);
    if (fState.status === "bleeding") {
      return { cls: "badge-red", icon: "🔴!", text: "Nguy cơ quên (R=" + rPct + "%)", short: "!", color: "#dc2626" };
    }
    if (fState.status === "decaying") {
      return { cls: "badge-amber", icon: "🌿", text: "Đang mờ (R=" + rPct + "%)", short: "🌿", color: "#65a30d" };
    }
    if (fState.status === "due") {
      return { cls: "badge-amber", icon: "⏰", text: "Đến hạn ôn (R=" + rPct + "%)", short: "⏰", color: "#d97706" };
    }
    return { cls: "badge-green", icon: "🟢✓", text: "Vững (R=" + rPct + "% · S=" + Math.round(fState.S || 0) + "d)", short: "✓", color: "#059669" };
  }

  function getPreviewLabels(nodeId) {
    var cid = canonId(nodeId);
    if (APTIS.fsrs && typeof APTIS.fsrs.previewIntervals === "function") {
      var prev = APTIS.fsrs.previewIntervals(cid);
      if (prev && prev.labels) return prev.labels;
    }
    return { 1: "<1 ngày", 2: "1 ngày", 3: "3 ngày", 4: "8 ngày" };
  }

  function bumpVocabAutopilot(isLfl, minutes) {
    if (!APTIS.store || typeof APTIS.store.get !== "function") return;
    var st = APTIS.store.get();
    var today = APTIS.store.todayIsoDate ? APTIS.store.todayIsoDate() : new Date().toISOString().slice(0, 10);
    var auto = Object.assign({ day: today, blocks: { ipa: 0, gram: 0, vocab: 0, output: 0 }, streak: 0, hist: {} }, st.dailyAutopilot || {});
    if (auto.day !== today) {
      auto.day = today;
      auto.blocks = { ipa: 0, gram: 0, vocab: 0, output: 0 };
    }
    auto.blocks = Object.assign({ ipa: 0, gram: 0, vocab: 0, output: 0 }, auto.blocks);
    auto.blocks.vocab = (Number(auto.blocks.vocab) || 0) + 1;
    auto.hist = Object.assign({}, auto.hist);
    auto.hist[today] = Object.assign({}, auto.blocks);
    APTIS.store.patchBranch("dailyAutopilot", auto);

    var prof = st.userProfile || {};
    var lfl = Object.assign({ day: today, lflMin: 0, skillMin: 0 }, prof.lflTracker || {});
    if (lfl.day !== today) lfl = { day: today, lflMin: 0, skillMin: 0 };
    if (isLfl !== false) lfl.lflMin += minutes || 1;
    else lfl.skillMin += minutes || 1;
    APTIS.store.patchBranch("userProfile", { lflTracker: lfl });
  }

  function reviewVocabNode(nodeId, grade) {
    var cid = canonId(nodeId);
    var rid = rawId(cid);
    var res = null;
    if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
      res = APTIS.fsrs.review(cid, grade);
    } else {
      // Fallback if fsrs_engine absent
      var mastered = grade >= 3;
      try {
        if (typeof vocabMastered !== "undefined") {
          if (mastered) vocabMastered[rid] = true;
          else delete vocabMastered[rid];
        }
      } catch (e) {}
      if (APTIS.store) {
        var patch = {};
        patch[rid] = mastered;
        APTIS.store.patchBranch("vocabMastered", patch);
      }
    }
    try {
      if (typeof vocabMastered !== "undefined" && res && res.state) {
        if (res.state.S >= 7 && grade >= 2) vocabMastered[rid] = true;
        else if (grade === 1 || res.state.S < 7) delete vocabMastered[rid];
      }
    } catch (e) {}
    bumpVocabAutopilot(true, 1);

    var lbl = grade === 1 ? "Quên (<1 ngày)" : grade === 2 ? "Khó" : grade === 3 ? "Tốt" : "Dễ";
    var daysMsg = res && res.intervalDays !== undefined ? (res.intervalDays <= 0 ? "<1 ngày" : res.intervalDays + " ngày") : "";
    showToast("FSRS: Đã chấm [" + lbl + "]" + (daysMsg ? " · Hẹn ôn sau " + daysMsg : ""));
    refreshDecay();
    return res;
  }

  function renderFsrsBarHtml(nodeId, compact) {
    var labels = getPreviewLabels(nodeId);
    var cls = compact ? "fsrs-grade-bar vocab-v4-fsrs-compact" : "fsrs-grade-bar";
    return (
      '<div class="' + cls + '" data-fsrs-node="' + escHtml(rawId(nodeId)) + '">' +
      '<button type="button" class="fsrs-grade-btn" data-grade="1"><span>1. Quên</span><span class="fsrs-interval-hint">' + escHtml(labels[1]) + "</span></button>" +
      '<button type="button" class="fsrs-grade-btn" data-grade="2"><span>2. Khó</span><span class="fsrs-interval-hint">' + escHtml(labels[2]) + "</span></button>" +
      '<button type="button" class="fsrs-grade-btn" data-grade="3"><span>3. Tốt</span><span class="fsrs-interval-hint">' + escHtml(labels[3]) + "</span></button>" +
      '<button type="button" class="fsrs-grade-btn" data-grade="4"><span>4. Dễ</span><span class="fsrs-interval-hint">' + escHtml(labels[4]) + "</span></button>" +
      "</div>"
    );
  }

  function bindFsrsBars(container) {
    if (!container) return;
    container.querySelectorAll("[data-fsrs-node] .fsrs-grade-btn").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var wrap = btn.closest("[data-fsrs-node]");
        if (!wrap) return;
        var nid = wrap.getAttribute("data-fsrs-node");
        var g = parseInt(btn.getAttribute("data-grade"), 10) || 3;
        reviewVocabNode(nid, g);
      });
    });
  }

  function speakBrE(text, rate, badgeEl) {
    var clean = String(text || "").trim();
    if (!clean) return;
    if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
      APTIS.audio.speakBrE(clean, {
        rate: rate || 0.92,
        badgeEl: badgeEl || global.document.getElementById("vocab-v4-voice-badge"),
        onQuality: function (tier) {
          state.lastVoiceTier = tier;
          refreshVoiceBadges(tier);
        }
      });
    } else if (typeof global.speakEnglishWord === "function") {
      global.speakEnglishWord(clean);
    }
  }

  function refreshVoiceBadges(tier) {
    var t = tier || state.lastVoiceTier || (APTIS.audio && APTIS.audio.getBestBrEVoice ? APTIS.audio.getBestBrEVoice().tier : "system_gb");
    state.lastVoiceTier = t;
    if (!global.document) return;
    global.document.querySelectorAll(".vocab-v4-voice-badge").forEach(function (el) {
      if (APTIS.audio && typeof APTIS.audio.updateVoiceBadge === "function") {
        APTIS.audio.updateVoiceBadge(el, t);
      } else {
        el.textContent = t === "system_gb" ? "🔊 System en-GB" : "⚠️ Fallback TTS";
      }
    });
  }

  function voiceBadgeHtml(extraId) {
    var t = state.lastVoiceTier;
    if (APTIS.audio && typeof APTIS.audio.getBestBrEVoice === "function") {
      t = APTIS.audio.getBestBrEVoice().tier;
      state.lastVoiceTier = t;
    }
    var cls = t === "mp3" ? "is-mp3" : t === "system_gb" ? "is-system-gb" : "is-fallback";
    var txt = t === "mp3" ? "🎧 Studio BrE MP3" : t === "system_gb" ? "🔊 System en-GB" : "⚠️ Giọng máy không phải BrE — bật Edge/Chrome hoặc kết nối BrE";
    return '<span ' + (extraId ? 'id="' + escHtml(extraId) + '" ' : "") + 'class="voice-badge vocab-v4-voice-badge ' + cls + '">' + escHtml(txt) + "</span>";
  }

  function showToast(msg) {
    if (typeof global.showToast === "function") {
      global.showToast(msg);
    }
  }

  // ---------------- HOST FILTER/STATE BRIDGES ----------------
  function getFilterState() {
    var cluster = "all", band = "all", status = "all", search = "", mode = "graph", selectedId = null;
    try { if (typeof vocabClusterFilter !== "undefined") cluster = vocabClusterFilter; } catch (e) {}
    try { if (typeof vocabBandFilter !== "undefined") band = vocabBandFilter; } catch (e) {}
    try { if (typeof vocabStatusFilter !== "undefined") status = vocabStatusFilter; } catch (e) {}
    try { if (typeof vocabSearchQuery !== "undefined") search = vocabSearchQuery; } catch (e) {}
    try { if (typeof vocabMode !== "undefined") mode = vocabMode; } catch (e) {}
    try { if (typeof vocabSelectedId !== "undefined") selectedId = vocabSelectedId; } catch (e) {}

    // Fallback read from DOM if host variables weren't defined
    var doc = global.document;
    if (doc) {
      var actBand = doc.querySelector("#vocab-band-filters .pill.active");
      if (actBand && actBand.dataset.vband) band = actBand.dataset.vband;
      var actStatus = doc.querySelector("#vocab-status-filters .pill.active");
      if (actStatus && actStatus.dataset.vstatus) status = actStatus.dataset.vstatus;
      var searchInp = doc.getElementById("vocab-search");
      if (searchInp) search = searchInp.value || "";
      var actMode = doc.querySelector("[data-vocab-mode].active");
      if (actMode && actMode.dataset.vocabMode) mode = actMode.dataset.vocabMode;
    }
    return {
      cluster: cluster || "all",
      band: band || "all",
      status: status || "all",
      search: String(search || ""),
      mode: mode || "graph",
      selectedId: selectedId
    };
  }

  function setHostSelectedId(nid) {
    try {
      if (typeof vocabSelectedId !== "undefined") vocabSelectedId = nid;
    } catch (e) {}
  }

  function setHostClusterFilter(cid) {
    try {
      if (typeof vocabClusterFilter !== "undefined") vocabClusterFilter = cid;
    } catch (e) {}
  }

  function setHostMode(mode) {
    try {
      if (typeof vocabMode !== "undefined") vocabMode = mode;
    } catch (e) {}
    if (global.document) {
      global.document.querySelectorAll("[data-vocab-mode]").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.vocabMode === mode);
      });
      var gp = global.document.getElementById("vocab-graph-panel");
      var fp = global.document.getElementById("vocab-flashcard-panel");
      if (gp) gp.style.display = mode === "graph" ? "block" : "none";
      if (fp) fp.style.display = mode === "flashcard" ? "block" : "none";
    }
  }

  function getFilteredNodesV4(ignoreCluster) {
    var g = getHostGraph();
    var fs = getFilterState();
    var q = fs.search.trim().toLowerCase();
    var masteredMap = getMasteredMap();

    return g.nodes.filter(function (n) {
      if (!ignoreCluster && fs.cluster !== "all" && n.cluster !== fs.cluster) return false;
      if (fs.band !== "all" && n.band !== fs.band) return false;
      var fSt = getFsrsState(n.id);
      var isMastered = !!masteredMap[n.id] || fSt.status === "mastered";
      if (fs.status === "mastered" && !isMastered) return false;
      if (fs.status === "unmastered" && isMastered) return false;
      if (fs.status === "due" && fSt.status !== "due" && fSt.status !== "decaying" && fSt.status !== "bleeding") return false;
      if (q) {
        var hay = (n.word + " " + (n.ipa || "") + " " + n.meaning_vi + " " + n.upgrade_from + " " + n.example + " " + (n.exam_tags || []).join(" ") + " " + n.ref).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function getDueVocabCount150() {
    var g = getHostGraph();
    var count = 0;
    for (var i = 0; i < g.nodes.length; i++) {
      var s = getFsrsState(g.nodes[i].id).status;
      if (s === "due" || s === "decaying" || s === "bleeding") count++;
    }
    return count;
  }

  function findMatchingLadderForNode(nodeId) {
    var lads = getVocabData().bandLadders || [];
    for (var i = 0; i < lads.length; i++) {
      if (lads[i].targetId === nodeId) return lads[i];
      if (Array.isArray(lads[i].relatedTargetIds) && lads[i].relatedTargetIds.indexOf(nodeId) !== -1) return lads[i];
    }
    var g = getHostGraph();
    var node = g.nodeMap[nodeId];
    if (node) {
      for (var j = 0; j < lads.length; j++) {
        if (lads[j].topic === node.cluster) return lads[j];
      }
    }
    return lads[0] || null;
  }

  // ---------------- CSS INJECTION (MINIMAL SUPPLEMENT) ----------------
  function ensureExtraStyles() {
    var doc = global.document;
    if (!doc || doc.getElementById("vocab-v4-extra-css")) return;
    var style = doc.createElement("style");
    style.id = "vocab-v4-extra-css";
    style.textContent = [
      ".vocab-v4-ipa{font-family:var(--mono);font-size:13px;color:var(--primary);font-weight:700;background:var(--primary-soft);padding:2px 8px;border-radius:6px;display:inline-block;}",
      ".vocab-v4-blindfold-cover{background:#e2e8f0;color:transparent;border-radius:6px;user-select:none;cursor:pointer;display:inline-block;padding:2px 8px;}",
      ".vocab-v4-fsrs-compact{margin-top:8px;max-width:100%;}",
      ".vocab-v4-fsrs-compact .fsrs-grade-btn{padding:6px 4px;font-size:11.5px;}",
      ".vocab-v4-wordsum-bar{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;margin:10px 0;}",
      ".vocab-v4-morpheme{padding:3px 9px;border-radius:7px;font-weight:800;font-size:13px;background:#ffffff;border:1px solid #93c5fd;color:#1e3a8a;}",
      ".vocab-v4-morpheme.is-prefix{background:#fef3c7;border-color:#fcd34d;color:#92400e;}",
      ".vocab-v4-morpheme.is-suffix{background:#f5f3ff;border-color:#c4b5fd;color:#5b21b6;}",
      ".vocab-v4-highlight-ring{outline:3px solid #2563eb;box-shadow:0 0 0 4px rgba(37,99,235,.15);}",
      ".vocab-v4-pager{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap;}",
      ".vocab-v4-snap-box{border:1.5px solid #93c5fd;border-radius:12px;background:linear-gradient(135deg,#ffffff 0%,#eff6ff 100%);padding:16px;margin-top:14px;}",
      ".vocab-v4-quiz-box{border:1.5px solid #a7f3d0;border-radius:12px;background:linear-gradient(135deg,#ffffff 0%,#ecfdf5 100%);padding:16px;margin-bottom:14px;}"
    ].join("\n");
    (doc.head || doc.body).appendChild(style);
  }

  // ---------------- DOM SCAFFOLDING ----------------
  function ensureDomContainers() {
    var doc = global.document;
    if (!doc) return false;
    var tabVocab = doc.getElementById("tab-vocab");
    if (!tabVocab) return false;
    var container = tabVocab.querySelector(".container") || tabVocab;

    // 1. #vocab-v4-lens-bar
    var lensBar = doc.getElementById("vocab-v4-lens-bar");
    if (!lensBar) {
      lensBar = doc.createElement("div");
      lensBar.id = "vocab-v4-lens-bar";
      lensBar.className = "card vocab-lens-bar";
      lensBar.style.marginBottom = "14px";
      lensBar.style.padding = "12px 14px";
      container.insertBefore(lensBar, container.firstChild);
    }

    // 2. #vocab-v4-subview (hosts Lenses 2, 3, 4, 5)
    var subview = doc.getElementById("vocab-v4-subview");
    if (!subview) {
      subview = doc.createElement("div");
      subview.id = "vocab-v4-subview";
      subview.style.display = "none";
      container.appendChild(subview);
    }

    // 3. Add Due filter pill into #vocab-status-filters
    var statusFilters = doc.getElementById("vocab-status-filters");
    if (statusFilters && !statusFilters.querySelector('[data-vstatus="due"]')) {
      var duePill = doc.createElement("button");
      duePill.className = "pill";
      duePill.setAttribute("data-vstatus", "due");
      duePill.textContent = "⏰ Đến hạn / Cần cứu";
      statusFilters.appendChild(duePill);
    }

    // 4. Add Blindfold & Refresh Decay controls to Lens 1 #vocab-graph-panel .svg-toolbar
    var graphPanel = doc.getElementById("vocab-graph-panel");
    if (graphPanel) {
      var toolbar = graphPanel.querySelector(".svg-toolbar");
      if (toolbar && !doc.getElementById("vocab-v4-blindfold-btn")) {
        var rightWrap = doc.createElement("div");
        rightWrap.id = "vocab-v4-toolbar-extras";
        rightWrap.style.display = "flex";
        rightWrap.style.alignItems = "center";
        rightWrap.style.gap = "6px";
        rightWrap.style.flexWrap = "wrap";
        rightWrap.innerHTML =
          '<button type="button" id="vocab-v4-blindfold-btn" class="btn-blindfold" aria-pressed="false" title="Che nghĩa/nhãn để tự nhớ trước khi bấm">👁️ Che nhãn</button>' +
          '<button type="button" id="vocab-v4-decay-btn" class="btn btn-xs" title="Làm mới độ phai trí nhớ FSRS">🔄 Decay</button>';
        var zoomGrp = toolbar.querySelector(".zoom-group");
        if (zoomGrp) {
          toolbar.insertBefore(rightWrap, zoomGrp);
        } else {
          toolbar.appendChild(rightWrap);
        }
        doc.getElementById("vocab-v4-blindfold-btn").addEventListener("click", function () {
          state.blindfold = !state.blindfold;
          state.revealedMeaning = {};
          if (state.radialCanvas) state.radialCanvas.setBlindfold(state.blindfold);
          syncBlindfoldBtnUI();
          renderVocabSvgV4();
          renderVocabInspectorV4();
        });
        doc.getElementById("vocab-v4-decay-btn").addEventListener("click", function () {
          refreshDecay();
          showToast("Đã đồng bộ độ phai trí nhớ FSRS (Living Decay).");
        });
      }

      // 5. #vocab-v4-radial-host (APTIS.graph canvas for cluster drill-down)
      if (!doc.getElementById("vocab-v4-radial-host")) {
        var radialHost = doc.createElement("div");
        radialHost.id = "vocab-v4-radial-host";
        radialHost.style.display = "none";
        var svgVp = doc.getElementById("vocab-svg-viewport");
        if (svgVp && svgVp.parentNode) {
          svgVp.parentNode.insertBefore(radialHost, svgVp.nextSibling);
        } else {
          graphPanel.appendChild(radialHost);
        }
      }

      // Update legend row in graph panel with Living Decay indicators
      var legendRow = graphPanel.querySelector(".legend-row");
      if (legendRow && !legendRow.querySelector("[data-decay-legend]")) {
        legendRow.innerHTML +=
          '<span class="legend-item" data-decay-legend="1"><span class="cluster-dot" style="background:#059669;"></span>🟢 Vững (✓)</span>' +
          '<span class="legend-item"><span class="cluster-dot" style="background:#d97706;"></span>🟠 Đến hạn (⏰)</span>' +
          '<span class="legend-item"><span class="cluster-dot" style="background:#65a30d;"></span>🌿 Đang mờ</span>' +
          '<span class="legend-item"><span class="cluster-dot" style="background:#dc2626;"></span>🔴 Nguy cơ (!)</span>';
      }
    }

    // 6. Upgrade #vocab-flashcard-panel with Due toggle & FSRS bar container
    var fcPanel = doc.getElementById("vocab-flashcard-panel");
    if (fcPanel && !doc.getElementById("vocab-v4-fc-due-bar")) {
      var fcToolbar = fcPanel.querySelector(".svg-toolbar");
      if (fcToolbar) {
        var dueBar = doc.createElement("div");
        dueBar.id = "vocab-v4-fc-due-bar";
        dueBar.style.display = "flex";
        dueBar.style.alignItems = "center";
        dueBar.style.flexWrap = "wrap";
        dueBar.style.gap = "6px";
        dueBar.style.marginBottom = "10px";
        dueBar.innerHTML =
          '<button type="button" class="pill active" data-fc-filter="all">Tất cả thẻ lọc</button>' +
          '<button type="button" class="pill" data-fc-filter="due">⏰ Thẻ đến hạn FSRS hôm nay (<span id="vocab-v4-fc-due-count">0</span>)</button>' +
          voiceBadgeHtml("vocab-v4-fc-voice-badge");
        fcToolbar.parentNode.insertBefore(dueBar, fcToolbar.nextSibling);

        dueBar.querySelectorAll("[data-fc-filter]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            state.fcDueOnly = btn.getAttribute("data-fc-filter") === "due";
            dueBar.querySelectorAll("[data-fc-filter]").forEach(function (b) {
              b.classList.toggle("active", b === btn);
            });
            syncVocabFlashcardDeckV4();
            renderVocabFlashcardV4();
          });
        });
      }

      var fcActions = fcPanel.querySelector(".fc-actions");
      var oldMasterBtn = doc.getElementById("vocab-fc-master");
      if (oldMasterBtn) oldMasterBtn.style.display = "none";
      if (fcActions && !doc.getElementById("vocab-v4-fc-fsrs-slot")) {
        var fsrsSlot = doc.createElement("div");
        fsrsSlot.id = "vocab-v4-fc-fsrs-slot";
        fsrsSlot.style.width = "100%";
        fsrsSlot.style.display = "flex";
        fsrsSlot.style.justifyContent = "center";
        fcActions.parentNode.insertBefore(fsrsSlot, fcActions);
      }
    }

    return true;
  }

  function syncBlindfoldBtnUI() {
    var doc = global.document;
    if (!doc) return;
    var btn = doc.getElementById("vocab-v4-blindfold-btn");
    if (!btn) return;
    btn.classList.toggle("is-active", state.blindfold);
    btn.setAttribute("aria-pressed", state.blindfold ? "true" : "false");
    btn.textContent = state.blindfold ? "🙈 Đang che nhãn" : "👁️ Che nhãn";
  }

  // ---------------- LENS BAR & SWITCHER ----------------
  function renderLensBar() {
    var doc = global.document;
    if (!doc) return;
    var bar = doc.getElementById("vocab-v4-lens-bar");
    if (!bar) return;

    var dueCnt = getDueVocabCount150();
    var btnsHtml = LENS_LIST.map(function (l) {
      var act = state.activeLens === l.id;
      return '<button type="button" class="vocab-lens-btn' + (act ? " is-active" : "") + '" data-vocab-lens="' + escHtml(l.id) + '">' + escHtml(l.label) + "</button>";
    }).join("");

    bar.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;width:100%;">' +
      '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">' + btnsHtml + "</div>" +
      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
      '<span class="badge ' + (dueCnt > 0 ? "badge-amber" : "badge-green") + '" id="vocab-v4-due-pill">⏰ ' + dueCnt + " thẻ B2–C1 đến hạn</span>" +
      voiceBadgeHtml("vocab-v4-voice-badge") +
      "</div>" +
      "</div>";

    bar.querySelectorAll("[data-vocab-lens]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLens(btn.getAttribute("data-vocab-lens"));
      });
    });
  }

  function setLens(lensName) {
    var key = LENS_ALIASES[String(lensName || "graph").toLowerCase()] || "graph";
    state.activeLens = key;
    if (!state.initialized) init();
    ensureDomContainers();
    renderLensBar();

    var doc = global.document;
    if (!doc) return;
    var tabVocab = doc.getElementById("tab-vocab");
    if (!tabVocab) return;

    var ctrlRow = tabVocab.querySelector(".vocab-controls-row");
    var clusterPills = doc.getElementById("vocab-cluster-pills");
    var visualSplit = tabVocab.querySelector(".visual-split");
    var subview = doc.getElementById("vocab-v4-subview");

    var isGraph = key === "graph";
    if (ctrlRow) ctrlRow.style.display = isGraph ? "" : "none";
    if (clusterPills) clusterPills.style.display = isGraph ? "" : "none";
    if (visualSplit) visualSplit.style.display = isGraph ? "" : "none";
    if (subview) subview.style.display = isGraph ? "none" : "block";

    if (isGraph) {
      renderVocabTabV4();
    } else if (key === "ladder") {
      renderLadderLens(subview);
    } else if (key === "collocations") {
      renderCollocationLens(subview);
    } else if (key === "families") {
      renderFamiliesLens(subview);
    } else if (key === "confusables") {
      renderConfusablesLens(subview);
    }
  }

  // ---------------- LENS 1: OVERVIEW PAN/ZOOM + APTIS.GRAPH RADIAL + INSPECTOR + FLASHCARD ----------------
  function applyOverviewViewBox() {
    var doc = global.document;
    if (!doc) return;
    var svg = doc.getElementById("vocab-svg");
    var resetBtn = doc.getElementById("vocab-zoom-reset");
    if (!svg) return;
    var b = state.overviewViewBox;
    svg.style.width = "100%";
    svg.setAttribute("viewBox", b.x.toFixed(1) + " " + b.y.toFixed(1) + " " + b.w.toFixed(1) + " " + b.h.toFixed(1));
    if (resetBtn) {
      var pct = Math.round((state.overviewBaseBox.w / Math.max(1, b.w)) * 100);
      resetBtn.textContent = pct + "%";
    }
  }

  function zoomOverview(factor, rx, ry) {
    var b = state.overviewViewBox;
    var base = state.overviewBaseBox;
    var curZ = base.w / Math.max(1, b.w);
    var nextZ = Math.max(0.5, Math.min(2.6, curZ * factor));
    var arx = typeof rx === "number" ? rx : 0.5;
    var ary = typeof ry === "number" ? ry : 0.5;
    var px = b.x + arx * b.w;
    var py = b.y + ary * b.h;
    b.w = base.w / nextZ;
    b.h = base.h / nextZ;
    b.x = px - arx * b.w;
    b.y = py - ary * b.h;
    applyOverviewViewBox();
  }

  function bindOverviewPanZoom() {
    if (state.overviewPanBound || !global.document) return;
    var vp = global.document.getElementById("vocab-svg-viewport");
    var svg = global.document.getElementById("vocab-svg");
    if (!vp || !svg) return;
    state.overviewPanBound = true;
    vp.style.cursor = "grab";
    vp.style.touchAction = "none";

    var drag = null;
    vp.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      state.overviewDidDrag = false;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: state.overviewViewBox.x, by: state.overviewViewBox.y, moved: false };
    });
    vp.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx;
      var dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        state.overviewDidDrag = true;
        vp.style.cursor = "grabbing";
        try { if (vp.setPointerCapture) vp.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (!drag.moved) return;
      var rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.overviewViewBox.x = drag.bx - dx * (state.overviewViewBox.w / rect.width);
      state.overviewViewBox.y = drag.by - dy * (state.overviewViewBox.h / rect.height);
      applyOverviewViewBox();
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        try { if (vp.releasePointerCapture) vp.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      vp.style.cursor = "grab";
      drag = null;
      if (state.overviewDidDrag) setTimeout(function () { state.overviewDidDrag = false; }, 0);
    }
    vp.addEventListener("pointerup", endDrag);
    vp.addEventListener("pointercancel", endDrag);
    vp.addEventListener("wheel", function (e) {
      e.preventDefault();
      var rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      var ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      zoomOverview(e.deltaY < 0 ? 1.14 : 1 / 1.14, rx, ry);
    }, { passive: false });

    // Override zoom buttons cleanly via capture phase
    var zOut = global.document.getElementById("vocab-zoom-out");
    var zReset = global.document.getElementById("vocab-zoom-reset");
    var zIn = global.document.getElementById("vocab-zoom-in");
    if (zOut) zOut.addEventListener("click", function (ev) { ev.stopImmediatePropagation(); zoomOverview(1 / 1.2); }, true);
    if (zIn) zIn.addEventListener("click", function (ev) { ev.stopImmediatePropagation(); zoomOverview(1.2); }, true);
    if (zReset) zReset.addEventListener("click", function (ev) {
      ev.stopImmediatePropagation();
      state.overviewViewBox = { x: 0, y: 0, w: 960, h: 640 };
      applyOverviewViewBox();
    }, true);
  }

  function renderVocabSvgV4() {
    var doc = global.document;
    if (!doc) return;
    var g = getHostGraph();
    var fs = getFilterState();
    var svg = doc.getElementById("vocab-svg");
    var svgVp = doc.getElementById("vocab-svg-viewport");
    var mainToolbar = doc.querySelector("#vocab-graph-panel > .svg-toolbar");
    var radialHost = doc.getElementById("vocab-v4-radial-host");
    var titleEl = doc.getElementById("vocab-stage-title");
    var backBtn = doc.getElementById("vocab-back-overview");
    var matchesBox = doc.getElementById("vocab-search-matches");
    if (!svg || !svgVp) return;

    if (!g.clusters.length || !g.nodes.length) {
      svgVp.style.display = "block";
      if (mainToolbar) mainToolbar.style.display = "flex";
      if (radialHost) radialHost.style.display = "none";
      svg.innerHTML = '<text x="480" y="320" text-anchor="middle" fill="#64748b" font-size="15" font-weight="600">Chưa có dữ liệu từ vựng.</text>';
      return;
    }

    // === MODE A: OVERVIEW OF 10 CLUSTERS ===
    if (fs.cluster === "all") {
      svgVp.style.display = "block";
      if (mainToolbar) mainToolbar.style.display = "flex";
      if (radialHost) radialHost.style.display = "none";
      if (titleEl) titleEl.textContent = "Toàn cảnh " + g.clusters.length + " cụm chủ đề · Living Decay FSRS (Kéo để di chuyển, cuộn để zoom)";
      if (backBtn) backBtn.style.display = "none";

      bindOverviewPanZoom();

      var filteredAll = getFilteredNodesV4(true);
      var filteredByCluster = {};
      filteredAll.forEach(function (n) {
        filteredByCluster[n.cluster] = (filteredByCluster[n.cluster] || 0) + 1;
      });

      var W = 960, H = 640, CX = 480, CY = 320;
      var pos = {};
      g.clusters.forEach(function (c, idx) {
        var ang = (Math.PI * 2 * idx) / Math.max(1, g.clusters.length) - Math.PI / 2;
        pos[c.id] = { x: CX + Math.cos(ang) * 335, y: CY + Math.sin(ang) * 232 };
      });

      var pairCounts = {};
      g.edges.forEach(function (e) {
        var ca = g.nodeMap[e.source] && g.nodeMap[e.source].cluster;
        var cb = g.nodeMap[e.target] && g.nodeMap[e.target].cluster;
        if (ca && cb && ca !== cb && pos[ca] && pos[cb]) {
          var key = ca < cb ? ca + "|" + cb : cb + "|" + ca;
          pairCounts[key] = (pairCounts[key] || 0) + 1;
        }
      });

      var totalSolid = 0, totalDue = 0, totalCrit = 0;
      g.nodes.forEach(function (n) {
        var st = getFsrsState(n.id).status;
        if (st === "mastered") totalSolid++;
        else if (st === "due") totalDue++;
        else if (st === "decaying" || st === "bleeding") totalCrit++;
      });

      var out = '<defs><filter id="v4-shadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.10"/></filter></defs>';
      Object.keys(pairCounts).forEach(function (key) {
        var parts = key.split("|");
        var p1 = pos[parts[0]], p2 = pos[parts[1]];
        var cnt = pairCounts[key];
        var mx = (p1.x + p2.x) / 2 * 0.72 + CX * 0.28;
        var my = (p1.y + p2.y) / 2 * 0.72 + CY * 0.28;
        var sw = Math.min(4.5, 1.2 + cnt * 0.45);
        out += '<path d="M ' + p1.x.toFixed(1) + " " + p1.y.toFixed(1) + " Q " + mx.toFixed(1) + " " + my.toFixed(1) + " " + p2.x.toFixed(1) + " " + p2.y.toFixed(1) + '" fill="none" stroke="#94a3b8" stroke-opacity="0.45" stroke-width="' + sw.toFixed(1) + '"/>';
      });

      out += '<g>' +
        '<circle cx="' + CX + '" cy="' + CY + '" r="68" fill="#0f172a" filter="url(#v4-shadow)"/>' +
        '<text x="' + CX + '" y="' + (CY - 16) + '" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">APTIS VOCAB</text>' +
        '<text x="' + CX + '" y="' + (CY + 3) + '" text-anchor="middle" fill="#bfdbfe" font-size="11" font-weight="600">' + g.nodes.length + " nút · " + g.edges.length + " nối</text>" +
        '<text x="' + CX + '" y="' + (CY + 20) + '" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">✓' + totalSolid + " · ⏰" + totalDue + " · 🌿!" + totalCrit + "</text>" +
        "</g>";

      g.clusters.forEach(function (c) {
        var p = pos[c.id];
        var cNodes = g.nodes.filter(function (n) { return n.cluster === c.id; });
        var cSolid = 0, cDue = 0, cBad = 0;
        cNodes.forEach(function (n) {
          var s = getFsrsState(n.id).status;
          if (s === "mastered") cSolid++;
          else if (s === "due") cDue++;
          else if (s === "decaying" || s === "bleeding") cBad++;
        });
        var matchC = filteredByCluster[c.id] || 0;
        var dimmed = (fs.search.trim() || fs.band !== "all" || fs.status !== "all") && matchC === 0;
        var bw = 160, bh = 62;
        var wrapLines = (APTIS.graph && APTIS.graph.wrapText) ? APTIS.graph.wrapText(c.name, 19, 2) : [c.name.slice(0, 19)];
        var borderCol = cBad > 0 ? "#dc2626" : cDue > 0 ? "#d97706" : c.color;
        out += '<g class="v-cluster-node" data-cluster-id="' + escHtml(c.id) + '" opacity="' + (dimmed ? "0.38" : "1") + '">' +
          '<rect x="' + (p.x - bw / 2).toFixed(1) + '" y="' + (p.y - bh / 2).toFixed(1) + '" width="' + bw + '" height="' + bh + '" rx="12" fill="#ffffff" stroke="' + escHtml(borderCol) + '" stroke-width="2.4" filter="url(#v4-shadow)"/>' +
          '<rect x="' + (p.x - bw / 2).toFixed(1) + '" y="' + (p.y - bh / 2).toFixed(1) + '" width="8" height="' + bh + '" rx="4" fill="' + escHtml(c.color) + '"/>' +
          '<text x="' + (p.x + 3).toFixed(1) + '" y="' + (p.y - (wrapLines.length > 1 ? 10 : 3)).toFixed(1) + '" text-anchor="middle" fill="#0f172a" font-size="11.5" font-weight="700">' +
          wrapLines.map(function (ln, li) {
            return '<tspan x="' + (p.x + 3).toFixed(1) + '" dy="' + (li === 0 ? 0 : 14) + '">' + escHtml(state.blindfold ? "Cụm •••" : ln) + "</tspan>";
          }).join("") +
          "</text>" +
          '<text x="' + (p.x + 3).toFixed(1) + '" y="' + (p.y + 22).toFixed(1) + '" text-anchor="middle" fill="' + escHtml(c.color) + '" font-size="10.2" font-weight="700">' +
          (matchC !== cNodes.length ? "Khớp " + matchC + "/" + cNodes.length : "✓" + cSolid + "/" + cNodes.length + (cDue ? " · ⏰" + cDue : "") + (cBad ? " · !" + cBad : "")) +
          "</text></g>";
      });

      svg.innerHTML = out;
      applyOverviewViewBox();

      svg.querySelectorAll(".v-cluster-node").forEach(function (el) {
        el.addEventListener("click", function () {
          if (state.overviewDidDrag) return;
          setHostClusterFilter(el.getAttribute("data-cluster-id"));
          try {
            if (typeof vocabFcIdx !== "undefined") vocabFcIdx = 0;
            if (typeof vocabFcFlipped !== "undefined") vocabFcFlipped = false;
          } catch (e) {}
          syncVocabFlashcardDeckV4();
          renderVocabTabV4();
        });
      });

      if (matchesBox) {
        if (fs.search.trim() || fs.band !== "all" || fs.status !== "all") {
          matchesBox.style.display = "block";
          var preview = filteredAll.slice(0, 24);
          matchesBox.innerHTML =
            '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:6px;">Kết quả lọc nhanh (' + filteredAll.length + " từ" + (filteredAll.length > 24 ? ", hiện 24 đầu" : "") + "):</div>" +
            (preview.length
              ? '<div class="linked-list">' + preview.map(function (n) {
                  var db = formatDecayBadge(getFsrsState(n.id));
                  return '<button type="button" class="linked-chip" data-quick-word="' + escHtml(n.id) + '">' +
                    '<span class="cluster-dot" style="background:' + db.color + ';"></span>' +
                    "<span>" + escHtml(n.word) + "</span>" +
                    (n.ipa ? '<span style="font-size:10.5px;color:var(--primary);font-family:var(--mono);">' + escHtml(n.ipa) + "</span>" : "") +
                    "</button>";
                }).join("") + "</div>"
              : '<div style="font-size:12.5px;color:var(--text-subtle);">Không tìm thấy từ phù hợp bộ lọc.</div>');
          matchesBox.querySelectorAll("[data-quick-word]").forEach(function (btn) {
            btn.addEventListener("click", function () {
              jumpToVocabNodeV4(btn.getAttribute("data-quick-word"));
            });
          });
        } else {
          matchesBox.style.display = "none";
        }
      }
      return;
    }

    // === MODE B: SPECIFIC CLUSTER -> APTIS.GRAPH RADIAL ===
    if (matchesBox) matchesBox.style.display = "none";
    var cluster = g.clusterMap[fs.cluster];
    var nodes = getFilteredNodesV4(false);

    if (APTIS.graph && typeof APTIS.graph.createCanvas === "function" && radialHost) {
      svgVp.style.display = "none";
      if (mainToolbar) mainToolbar.style.display = "none";
      radialHost.style.display = "block";

      if (!state.radialCanvas) {
        state.radialCanvas = APTIS.graph.createCanvas(radialHost, {
          width: 960,
          height: 640,
          maxVisibleNodes: 20,
          blindfold: state.blindfold,
          title: "Radial Mindmap",
          showLegend: false,
          onBlindfoldChange: function (bf) {
            state.blindfold = bf;
            syncBlindfoldBtnUI();
            renderVocabInspectorV4();
          }
        });
        // Add Back to Overview button in APTIS.graph toolbar
        var tgLeft = radialHost.querySelector(".aptis-graph-toolbar-left");
        if (tgLeft && !doc.getElementById("vocab-v4-radial-back")) {
          var backBtn2 = doc.createElement("button");
          backBtn2.type = "button";
          backBtn2.id = "vocab-v4-radial-back";
          backBtn2.className = "btn btn-xs";
          backBtn2.textContent = "← Toàn cảnh 10 cụm";
          backBtn2.addEventListener("click", function () {
            setHostClusterFilter("all");
            syncVocabFlashcardDeckV4();
            renderVocabTabV4();
          });
          tgLeft.appendChild(backBtn2);
        }
      }

      var visibleSet = {};
      var solidCount = 0;
      var graphNodes = nodes.map(function (n) {
        visibleSet[n.id] = true;
        var st = getFsrsState(n.id);
        if (st.status === "mastered") solidCount++;
        return {
          id: n.id,
          label: n.word,
          sublabel: n.ipa || n.band,
          band: n.band,
          ipa: n.ipa || "",
          rawNode: n
        };
      });

      var graphEdges = g.edges.filter(function (e) {
        return visibleSet[e.source] && visibleSet[e.target];
      }).map(function (e) {
        return {
          source: e.source,
          target: e.target,
          type: e.type,
          label: e.label || "",
          style: e.type === "antonym" ? "dashed" : "solid"
        };
      });

      state.radialCanvas.render({
        layout: "radial",
        title: "Radial · " + (cluster ? cluster.name : fs.cluster),
        nodes: graphNodes,
        edges: graphEdges,
        selectedId: fs.selectedId,
        blindfold: state.blindfold,
        maxVisible: 20,
        emptyText: "Không có từ nào trong cụm này khớp bộ lọc hiện tại.",
        hub: {
          id: "__hub_" + fs.cluster,
          label: cluster ? cluster.name : fs.cluster,
          sublabel: "✓ " + solidCount + "/" + nodes.length + " vững",
          color: cluster ? cluster.color : "#2563eb"
        },
        getNodeState: function (gn) {
          var st = getFsrsState(gn.id).status;
          return st === "new" ? "frontier" : st;
        },
        onSelectNode: function (gn) {
          setHostSelectedId(gn.id);
          renderVocabSvgV4();
          renderVocabInspectorV4();
        }
      });
    }
  }

  function renderVocabInspectorV4() {
    var doc = global.document;
    if (!doc) return;
    var box = doc.getElementById("vocab-inspector");
    if (!box) return;
    var g = getHostGraph();
    var fs = getFilterState();
    var node = fs.selectedId ? g.nodeMap[fs.selectedId] : null;

    if (!node) {
      var sampleNodes = getFilteredNodesV4(false).slice(0, 6);
      box.innerHTML =
        '<div class="badge badge-blue">Chi tiết từ vựng &amp; FSRS</div>' +
        '<h3 style="margin:8px 0 6px;font-size:16px;">Chọn một nút từ vựng để học sâu</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin:0 0 12px;">Bấm vào bất kỳ cụm nào trên sơ đồ để mở Radial Mindmap, nghe <strong>BrE IPA</strong>, nhảy ngược về <strong>thang A1→C1</strong> và chấm FSRS 4 mức.</p>' +
        (sampleNodes.length
          ? '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:6px;">Gợi ý mở nhanh:</div>' +
            '<div class="linked-list">' +
            sampleNodes.map(function (n) {
              var db = formatDecayBadge(getFsrsState(n.id));
              return '<button type="button" class="linked-chip" data-insp-pick="' + escHtml(n.id) + '">' +
                '<span class="cluster-dot" style="background:' + db.color + ';"></span>' +
                escHtml(n.word) +
                "</button>";
            }).join("") +
            "</div>"
          : "");
      box.querySelectorAll("[data-insp-pick]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          jumpToVocabNodeV4(btn.getAttribute("data-insp-pick"));
        });
      });
      return;
    }

    var cluster = g.clusterMap[node.cluster];
    var fSt = getFsrsState(node.id);
    var dBadge = formatDecayBadge(fSt);
    var ipa = node.ipa || (getVocabData().ipaMap150 || {})[node.id] || "";
    var isHidden = state.blindfold && !state.revealedMeaning[node.id];
    var ladder = findMatchingLadderForNode(node.id);
    var edgeMeta = getHostEdgeMeta();
    var linked = [];
    g.edges.forEach(function (e) {
      if (e.source === node.id && g.nodeMap[e.target]) {
        linked.push({ other: g.nodeMap[e.target], type: e.type, label: e.label });
      } else if (e.target === node.id && g.nodeMap[e.source]) {
        linked.push({ other: g.nodeMap[e.source], type: e.type, label: e.label });
      }
    });

    box.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
      '<span class="badge ' + (node.band === "C1" ? "badge-purple" : "badge-blue") + '">Band ' + escHtml(node.band) + "</span>" +
      '<span class="badge ' + dBadge.cls + '">' + escHtml(dBadge.icon + " " + dBadge.text) + "</span>" +
      (cluster ? '<span class="badge badge-slate" style="border-left:3px solid ' + escHtml(cluster.color) + ';">' + escHtml(cluster.name) + "</span>" : "") +
      "</div>" +
      (node.ref ? '<span class="badge badge-slate">' + escHtml(node.ref) + "</span>" : "") +
      "</div>" +
      '<div class="inspector-word">' + escHtml(node.word) + "</div>" +
      (ipa ? '<div style="margin-bottom:6px;"><span class="vocab-v4-ipa">' + escHtml(ipa) + "</span></div>" : "") +
      (isHidden
        ? '<div class="inspector-meaning"><button type="button" class="btn btn-xs" id="vocab-v4-reveal-btn">👁️ Bấm để hiện nghĩa tiếng Việt</button></div>'
        : '<div class="inspector-meaning">' + escHtml(node.meaning_vi || "(Chưa có nghĩa tiếng Việt)") + "</div>") +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center;">' +
      '<button type="button" class="btn btn-sm" id="vocab-speak-btn">🔊 Nghe BrE</button>' +
      '<button type="button" class="btn btn-sm" id="vocab-speak-slow-btn">🐢 0.75x</button>' +
      (ladder ? '<button type="button" class="btn btn-sm btn-primary" id="vocab-open-ladder-btn">🪜 Mở thang A1 → ' + escHtml(node.band) + "</button>" : "") +
      "</div>" +
      '<div style="margin-bottom:10px;">' + voiceBadgeHtml("vocab-v4-insp-voice") + "</div>" +
      (node.upgrade_from ? '<div class="inspector-box inspector-upgrade"><strong>🚀 Nâng band (upgrade_from):</strong> ' + escHtml(node.upgrade_from) + "</div>" : "") +
      (node.example
        ? '<div class="inspector-box"><strong>💬 Ví dụ:</strong> <em>' + escHtml(node.example) + '</em> <button type="button" class="btn btn-xs" id="vocab-v4-speak-ex" style="margin-left:6px;">🔊</button></div>'
        : "") +
      '<div style="margin:10px 0 6px;font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Chấm trí nhớ FSRS (tự hẹn ôn lại):</div>' +
      renderFsrsBarHtml(node.id, true) +
      ((node.exam_tags && node.exam_tags.length) ? '<div style="display:flex;flex-wrap:wrap;gap:5px;margin:10px 0;">' + node.exam_tags.map(function (t) { return '<span class="badge badge-amber">' + escHtml(t) + "</span>"; }).join("") + "</div>" : "") +
      '<div style="border-top:1px solid var(--border);padding-top:10px;margin-top:8px;">' +
      '<div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.3px;">Từ liên kết (' + linked.length + ")</div>" +
      (linked.length
        ? '<div class="linked-list">' + linked.map(function (item) {
            var meta = edgeMeta[item.type] || { color: "#64748b", label: item.type };
            return '<button type="button" class="linked-chip" data-jump-vocab="' + escHtml(item.other.id) + '" title="' + escHtml(meta.label + (item.label ? ": " + item.label : "")) + '">' +
              '<span class="cluster-dot" style="background:' + meta.color + ';"></span>' +
              "<span>" + escHtml(item.other.word) + "</span>" +
              '<span style="font-size:10.5px;color:var(--text-subtle);">(' + escHtml(meta.label) + ")</span></button>";
          }).join("") + "</div>"
        : '<div style="font-size:12.5px;color:var(--text-subtle);margin-top:4px;">Chưa có liên kết trực tiếp.</div>') +
      "</div>";

    var revBtn = doc.getElementById("vocab-v4-reveal-btn");
    if (revBtn) {
      revBtn.addEventListener("click", function () {
        state.revealedMeaning[node.id] = true;
        renderVocabInspectorV4();
      });
    }
    var spk = doc.getElementById("vocab-speak-btn");
    if (spk) spk.addEventListener("click", function () { speakBrE(node.word, 0.92, doc.getElementById("vocab-v4-insp-voice")); });
    var spkSlow = doc.getElementById("vocab-speak-slow-btn");
    if (spkSlow) spkSlow.addEventListener("click", function () { speakBrE(node.word, 0.72, doc.getElementById("vocab-v4-insp-voice")); });
    var spkEx = doc.getElementById("vocab-v4-speak-ex");
    if (spkEx) spkEx.addEventListener("click", function () { speakBrE(node.example, 0.92, doc.getElementById("vocab-v4-insp-voice")); });
    var ladBtn = doc.getElementById("vocab-open-ladder-btn");
    if (ladBtn && ladder) {
      ladBtn.addEventListener("click", function () {
        state.ladderSubMode = "ladders";
        state.highlightedLadderId = ladder.id;
        state.ladderTopic = "all";
        state.ladderSearch = "";
        setLens("ladder");
      });
    }
    bindFsrsBars(box);
    box.querySelectorAll("[data-jump-vocab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        jumpToVocabNodeV4(btn.getAttribute("data-jump-vocab"));
      });
    });
  }

  function syncVocabFlashcardDeckV4(preferSelected) {
    var nodes = getFilteredNodesV4(false);
    var dueNodes = nodes.filter(function (n) {
      var s = getFsrsState(n.id).status;
      return s === "due" || s === "decaying" || s === "bleeding";
    });
    var dueCntEl = global.document && global.document.getElementById("vocab-v4-fc-due-count");
    if (dueCntEl) dueCntEl.textContent = String(dueNodes.length);

    var order = (state.fcDueOnly ? dueNodes : nodes).map(function (n) { return n.id; });
    var fs = getFilterState();
    var targetIdx = -1;
    if (preferSelected && fs.selectedId) {
      targetIdx = order.indexOf(fs.selectedId);
    }
    try {
      if (typeof vocabFcOrder !== "undefined") {
        vocabFcOrder = order;
        if (typeof vocabFcIdx !== "undefined") {
          if (targetIdx >= 0) vocabFcIdx = targetIdx;
          else if (vocabFcIdx >= vocabFcOrder.length) vocabFcIdx = 0;
        }
      }
    } catch (e) {}
    state.fcFallbackOrder = order;
    if (targetIdx >= 0) state.fcFallbackIdx = targetIdx;
    else if (state.fcFallbackIdx === undefined || state.fcFallbackIdx >= order.length) state.fcFallbackIdx = 0;
  }

  function getFcState() {
    var order = state.fcFallbackOrder || [];
    var idx = state.fcFallbackIdx || 0;
    var flipped = !!state.fcFallbackFlipped;
    try { if (typeof vocabFcOrder !== "undefined") order = vocabFcOrder; } catch (e) {}
    try { if (typeof vocabFcIdx !== "undefined") idx = vocabFcIdx; } catch (e) {}
    try { if (typeof vocabFcFlipped !== "undefined") flipped = vocabFcFlipped; } catch (e) {}
    return { order: order, idx: idx, flipped: flipped };
  }

  function renderVocabFlashcardV4() {
    var doc = global.document;
    if (!doc) return;
    var card = doc.getElementById("vocab-fc-card");
    var counter = doc.getElementById("vocab-fc-counter");
    var fsrsSlot = doc.getElementById("vocab-v4-fc-fsrs-slot");
    if (!card) return;

    var g = getHostGraph();
    var fc = getFcState();
    var validOrder = fc.order.filter(function (id) { return !!g.nodeMap[id]; });

    if (!validOrder.length) {
      if (counter) counter.textContent = "0 / 0";
      card.classList.remove("flipped");
      card.innerHTML = '<div style="color:var(--text-muted);font-size:14px;">' +
        (state.fcDueOnly ? "🎉 Tuyệt vời! Không có thẻ nào đến hạn FSRS hôm nay trong bộ lọc này." : "Không có thẻ từ vựng nào khớp bộ lọc hiện tại.") +
        "</div>";
      if (fsrsSlot) fsrsSlot.innerHTML = "";
      return;
    }

    var idx = fc.idx >= validOrder.length ? 0 : fc.idx;
    var node = g.nodeMap[validOrder[idx]];
    var cluster = g.clusterMap[node.cluster];
    var fSt = getFsrsState(node.id);
    var dBadge = formatDecayBadge(fSt);
    var ipa = node.ipa || (getVocabData().ipaMap150 || {})[node.id] || "";
    var ladder = findMatchingLadderForNode(node.id);

    if (counter) counter.textContent = (idx + 1) + " / " + validOrder.length;
    card.classList.toggle("flipped", fc.flipped);

    if (!fc.flipped) {
      card.innerHTML =
        '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;">' +
        '<span class="badge ' + (node.band === "C1" ? "badge-purple" : "badge-blue") + '">Band ' + escHtml(node.band) + "</span>" +
        (cluster ? '<span class="badge badge-slate">' + escHtml(cluster.name) + "</span>" : "") +
        '<span class="badge ' + dBadge.cls + '">' + escHtml(dBadge.icon + " " + dBadge.text) + "</span>" +
        "</div>" +
        '<div style="font-size:26px;font-weight:800;color:var(--text);margin:6px 0 6px;">' + escHtml(node.word) + "</div>" +
        (ipa ? '<div style="margin-bottom:10px;"><span class="vocab-v4-ipa">' + escHtml(ipa) + "</span></div>" : "") +
        (node.context ? '<div style="font-size:13.5px;color:var(--text-muted);margin-bottom:12px;">' + escHtml(node.context) + "</div>" : '<div style="font-size:12.5px;color:var(--text-subtle);margin-bottom:12px;">Tự nhớ lại nghĩa &amp; cách dùng trước khi bấm lật thẻ</div>') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;">' +
        '<button class="btn btn-sm" id="vocab-fc-speak" type="button">🔊 Nghe BrE</button>' +
        '<button class="btn btn-sm" id="vocab-fc-speak-slow" type="button">🐢 0.75x</button>' +
        "</div>";
      var sp = doc.getElementById("vocab-fc-speak");
      if (sp) sp.addEventListener("click", function (ev) { ev.stopPropagation(); speakBrE(node.word, 0.92, doc.getElementById("vocab-v4-fc-voice-badge")); });
      var sps = doc.getElementById("vocab-fc-speak-slow");
      if (sps) sps.addEventListener("click", function (ev) { ev.stopPropagation(); speakBrE(node.word, 0.72, doc.getElementById("vocab-v4-fc-voice-badge")); });
    } else {
      var a1AnchorHtml = "";
      if (ladder && ladder.steps && ladder.steps.length) {
        var sA1 = ladder.steps[0];
        a1AnchorHtml = '<div style="margin-top:4px;font-size:12.5px;">Mỏ neo A1: <strong>' + escHtml(sA1.word) + "</strong> " + escHtml(sA1.ipa) + " (" + escHtml(sA1.vi) + ")</div>";
      }
      card.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
        '<strong style="font-size:18px;color:var(--text);">' + escHtml(node.word) + "</strong>" +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<span class="badge ' + (node.band === "C1" ? "badge-purple" : "badge-blue") + '">Band ' + escHtml(node.band) + "</span>" +
        '<span class="badge ' + dBadge.cls + '">' + escHtml(dBadge.icon + " " + dBadge.text) + "</span>" +
        "</div>" +
        "</div>" +
        (ipa ? '<div style="margin-bottom:8px;"><span class="vocab-v4-ipa">' + escHtml(ipa) + '</span> <button type="button" class="btn btn-xs" id="vocab-fc-speak-back">🔊</button></div>' : "") +
        '<div class="inspector-meaning" style="margin-bottom:10px;">' + escHtml(node.meaning_vi || "") + "</div>" +
        ((node.upgrade_from || a1AnchorHtml) ? '<div class="inspector-box inspector-upgrade"><strong>🚀 Thang A1 → B2:</strong> ' + escHtml(node.upgrade_from || "") + a1AnchorHtml + "</div>" : "") +
        (node.example ? '<div class="inspector-box"><strong>💬 Ví dụ:</strong> <em>' + escHtml(node.example) + '</em> <button type="button" class="btn btn-xs" id="vocab-fc-speak-ex">🔊</button></div>' : "") +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' +
        (node.exam_tags || []).map(function (t) { return '<span class="badge badge-amber">' + escHtml(t) + "</span>"; }).join("") +
        (node.ref ? '<span class="badge badge-slate">' + escHtml(node.ref) + "</span>" : "") +
        "</div>";
      var sb = doc.getElementById("vocab-fc-speak-back");
      if (sb) sb.addEventListener("click", function (ev) { ev.stopPropagation(); speakBrE(node.word, 0.92, doc.getElementById("vocab-v4-fc-voice-badge")); });
      var se = doc.getElementById("vocab-fc-speak-ex");
      if (se) se.addEventListener("click", function (ev) { ev.stopPropagation(); speakBrE(node.example, 0.92, doc.getElementById("vocab-v4-fc-voice-badge")); });
    }

    if (fsrsSlot) {
      fsrsSlot.innerHTML = renderFsrsBarHtml(node.id, false);
      fsrsSlot.querySelectorAll(".fsrs-grade-btn").forEach(function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var gNum = parseInt(btn.getAttribute("data-grade"), 10) || 3;
          reviewVocabNode(node.id, gNum);
          // Advance to next card
          try {
            if (typeof vocabFcOrder !== "undefined" && vocabFcOrder.length > 0) {
              vocabFcIdx = (idx + 1) % vocabFcOrder.length;
              vocabFcFlipped = false;
              vocabSelectedId = vocabFcOrder[vocabFcIdx];
            }
          } catch (e) {}
          syncVocabFlashcardDeckV4();
          renderVocabFlashcardV4();
          renderVocabInspectorV4();
        });
      });
    }
  }

  function updateVocabProgressUIV4() {
    var g = getHostGraph();
    var m = getMasteredMap();
    var total = g.nodes.length;
    var done = g.nodes.filter(function (n) {
      return !!m[n.id] || getFsrsState(n.id).status === "mastered";
    }).length;
    var doc = global.document;
    if (!doc) return;
    var badge = doc.getElementById("vocab-progress-badge");
    var bar = doc.getElementById("vocab-progress-bar");
    if (badge) badge.textContent = "Đã thuộc " + done + "/" + total + " từ";
    if (bar) bar.style.width = (total ? Math.round((done / total) * 100) : 0) + "%";
  }

  function renderVocabTabV4() {
    ensureDomContainers();
    updateVocabProgressUIV4();
    renderLensBar();
    if (typeof state.orig.renderVocabClusterPills === "function") {
      state.orig.renderVocabClusterPills();
    }
    if (typeof state.orig.syncVocabModeUI === "function") {
      state.orig.syncVocabModeUI();
    }
    renderVocabSvgV4();
    renderVocabInspectorV4();
    renderVocabFlashcardV4();
  }

  function jumpToVocabNodeV4(nodeId) {
    var rid = rawId(nodeId);
    var g = getHostGraph();
    var node = g.nodeMap[rid];
    if (!node) return;
    try {
      if (typeof vocabBandFilter !== "undefined" && vocabBandFilter !== "all" && node.band !== vocabBandFilter) {
        vocabBandFilter = "all";
        global.document.querySelectorAll("#vocab-band-filters .pill").forEach(function (p) {
          p.classList.toggle("active", p.dataset.vband === "all");
        });
      }
      if (typeof vocabStatusFilter !== "undefined" && vocabStatusFilter !== "all") {
        vocabStatusFilter = "all";
        global.document.querySelectorAll("#vocab-status-filters .pill").forEach(function (p) {
          p.classList.toggle("active", p.dataset.vstatus === "all");
        });
      }
      var sInp = global.document.getElementById("vocab-search");
      if (typeof vocabSearchQuery !== "undefined" && vocabSearchQuery.trim()) {
        var hay = (node.word + " " + node.meaning_vi + " " + node.upgrade_from).toLowerCase();
        if (hay.indexOf(vocabSearchQuery.trim().toLowerCase()) === -1) {
          vocabSearchQuery = "";
          if (sInp) sInp.value = "";
        }
      }
    } catch (e) {}

    setHostClusterFilter(node.cluster || "all");
    setHostSelectedId(node.id);
    setHostMode("graph");
    if (state.activeLens !== "graph") {
      syncVocabFlashcardDeckV4(true);
      setLens("graph");
    } else {
      syncVocabFlashcardDeckV4(true);
      renderVocabTabV4();
    }
  }

  // ---------------- LENS 2: 30 BAND LADDERS + 352 ANCHOR WORDS + ACTIVE RECALL QUIZ ----------------
  function buildQuickQuizItems() {
    var data = getVocabData();
    var anchors = (data.anchorWords || []).filter(function (a) {
      if (state.anchorBand !== "all" && a.band !== state.anchorBand) return false;
      if (state.anchorTopic !== "all" && a.topic !== state.anchorTopic) return false;
      return true;
    });
    if (anchors.length < 8) anchors = (data.anchorWords || []).slice();
    var pool = anchors.slice().sort(function () { return Math.random() - 0.5; });
    var picks = pool.slice(0, 5);
    return picks.map(function (item, idx) {
      var distractors = anchors.filter(function (x) { return x.id !== item.id; })
        .sort(function () { return Math.random() - 0.5; })
        .slice(0, 3);
      var isCloze = idx % 2 === 1 && item.example && item.example.toLowerCase().indexOf(item.word.toLowerCase()) !== -1;
      var opts, correctIdx, prompt;
      if (isCloze) {
        var masked = item.example.replace(new RegExp("\\b" + item.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), "______");
        prompt = "[Điền ngữ cảnh " + item.band + "] " + masked;
        opts = [item].concat(distractors).sort(function () { return Math.random() - 0.5; });
        correctIdx = opts.indexOf(item);
        return {
          id: item.id,
          word: item.word,
          ipa: item.ipa,
          prompt: prompt,
          options: opts.map(function (o) { return o.word + " (" + o.pos + ")"; }),
          answer: correctIdx,
          explain_vi: item.word + " " + item.ipa + " = " + item.vi + ". " + item.core_note
        };
      } else {
        prompt = "[Nhớ nghĩa " + item.band + "] Từ \"" + item.word + "\" " + item.ipa + " có nghĩa đúng nhất là gì?";
        opts = [item].concat(distractors).sort(function () { return Math.random() - 0.5; });
        correctIdx = opts.indexOf(item);
        return {
          id: item.id,
          word: item.word,
          ipa: item.ipa,
          prompt: prompt,
          options: opts.map(function (o) { return o.vi; }),
          answer: correctIdx,
          explain_vi: item.word + " " + item.ipa + ": \"" + item.example + "\" — " + item.core_note
        };
      }
    });
  }

  function renderLadderLens(container) {
    if (!container) return;
    var data = getVocabData();
    var ladders = data.bandLadders || [];
    var anchors = data.anchorWords || [];
    var topics = data.topics || [];
    var g = getHostGraph();

    var html = '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">🪜 Thang Từ Mỏ Neo (A1 → C1) &amp; ' + anchors.length + " Từ Lõi NGSL/Aptis</h3>" +
      '<p class="card-subtitle">Nối trực tiếp từ gốc A1–B1 lên 150 nút B2–C1 Tab 8 · Bấm 🔊 nghe BrE và luyện Active Recall</p>' +
      "</div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
      '<div class="mode-switch">' +
      '<button type="button" class="mode-btn' + (state.ladderSubMode === "ladders" ? " active" : "") + '" data-lad-sub="ladders">🪜 ' + ladders.length + " Thang Nâng Band</button>" +
      '<button type="button" class="mode-btn' + (state.ladderSubMode === "anchors" ? " active" : "") + '" data-lad-sub="anchors">⚓ ' + anchors.length + " Từ Mỏ Neo A1–B1</button>" +
      "</div>" +
      '<button type="button" class="btn btn-sm btn-success" id="vocab-v4-start-quiz">⚡ Active Recall Quiz 5 câu</button>' +
      "</div>" +
      "</div>";

    // Quiz Box if active
    if (state.quizActive) {
      html += '<div class="vocab-v4-quiz-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<strong>⚡ Active Recall Quiz 5 câu nhanh (tự cập nhật FSRS)</strong>' +
        '<button type="button" class="btn btn-xs" id="vocab-v4-close-quiz">✕ Đóng Quiz</button>' +
        "</div>";
      state.quizItems.forEach(function (q, qi) {
        var userChoice = state.quizAnswers[qi];
        var isCorrect = state.quizGraded && userChoice === q.answer;
        var isWrong = state.quizGraded && userChoice !== q.answer;
        html += '<div class="q-card' + (isCorrect ? " correct" : isWrong ? " wrong" : "") + '" style="margin-bottom:10px;">' +
          '<div class="q-head"><span class="q-id">Câu ' + (qi + 1) + '/5</span>' +
          '<button type="button" class="btn btn-xs" data-quiz-speak="' + escHtml(q.word) + '">🔊 Nghe từ</button></div>' +
          '<p class="q-stem">' + escHtml(q.prompt) + "</p>" +
          '<div class="opt-list">' +
          q.options.map(function (opt, oi) {
            var cls = "opt-btn";
            if (!state.quizGraded && userChoice === oi) cls += " selected";
            if (state.quizGraded) {
              if (oi === q.answer) cls += " opt-correct";
              else if (userChoice === oi) cls += " opt-wrong";
            }
            return '<button type="button" class="' + cls + '" data-q-idx="' + qi + '" data-opt-idx="' + oi + '" ' + (state.quizGraded ? "disabled" : "") + '>' +
              '<span class="opt-letter">' + String.fromCharCode(65 + oi) + ".</span><span>" + escHtml(opt) + "</span></button>";
          }).join("") +
          "</div>" +
          (state.quizGraded ? '<div class="explain-box">' + escHtml(q.explain_vi) + "</div>" : "") +
          "</div>";
      });
      html += '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">';
      if (!state.quizGraded) {
        html += '<button type="button" class="btn btn-primary btn-sm" id="vocab-v4-submit-quiz">✓ Chấm &amp; Lưu FSRS</button>';
      } else {
        var score = state.quizItems.filter(function (q, qi) { return state.quizAnswers[qi] === q.answer; }).length;
        html += '<span class="badge ' + (score >= 4 ? "badge-green" : "badge-amber") + '">Kết quả: ' + score + "/5 câu đúng</span>" +
          '<button type="button" class="btn btn-primary btn-sm" id="vocab-v4-retry-quiz">🔀 Bộ 5 câu mới</button>';
      }
      html += "</div></div>";
    }

    if (state.ladderSubMode === "ladders") {
      var lq = state.ladderSearch.trim().toLowerCase();
      var filtLadders = ladders.filter(function (lad) {
        if (state.ladderTopic !== "all" && lad.topic !== state.ladderTopic) return false;
        if (lq) {
          var hay = (lad.title_vi + " " + lad.targetId + " " + lad.steps.map(function (s) { return s.word + " " + s.vi; }).join(" ")).toLowerCase();
          if (hay.indexOf(lq) === -1) return false;
        }
        return true;
      });

      html += '<div class="vocab-controls-row">' +
        '<input type="search" id="vocab-v4-lad-search" class="vocab-search-input" value="' + escHtml(state.ladderSearch) + '" placeholder="Tìm thang từ (vd: detrimental, bad, deadline, health...)">' +
        '<div class="pill-row" style="margin-bottom:0;">' +
        '<button type="button" class="pill' + (state.ladderTopic === "all" ? " active" : "") + '" data-lad-topic="all">Tất cả (' + ladders.length + ")</button>" +
        g.clusters.map(function (c) {
          var cnt = ladders.filter(function (l) { return l.topic === c.id; }).length;
          if (!cnt) return "";
          return '<button type="button" class="pill' + (state.ladderTopic === c.id ? " active" : "") + '" data-lad-topic="' + escHtml(c.id) + '">' + escHtml(c.name_en || c.name) + " (" + cnt + ")</button>";
        }).join("") +
        "</div></div></div>";

      if (!filtLadders.length) {
        html += '<div class="card"><p style="color:var(--text-muted);margin:0;">Không có thang từ nào khớp bộ lọc.</p></div>';
      } else {
        filtLadders.forEach(function (lad) {
          var isHi = state.highlightedLadderId === lad.id;
          var selStep = typeof state.ladderSelectedStep[lad.id] === "number" ? state.ladderSelectedStep[lad.id] : (lad.steps.length - 1);
          var curStep = lad.steps[selStep] || lad.steps[0];
          var dBadge = formatDecayBadge(getFsrsState(lad.targetId));
          var targetNode = g.nodeMap[lad.targetId];

          html += '<div class="band-ladder-card' + (isHi ? " vocab-v4-highlight-ring" : "") + '" id="lad-card-' + escHtml(lad.id) + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<strong style="font-size:15px;">' + escHtml(lad.title_vi) + "</strong>" +
            '<span class="badge ' + dBadge.cls + '">' + escHtml(dBadge.icon + " " + dBadge.text) + "</span>" +
            "</div>" +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            (targetNode ? '<button type="button" class="btn btn-xs" data-jump-target="' + escHtml(lad.targetId) + '">🕸️ Mở nút ' + escHtml(targetNode.word) + "</button>" : "") +
            "</div></div>" +
            '<div class="band-swimlanes">' +
            lad.steps.map(function (st, si) {
              var bCls = "is-" + st.band.toLowerCase();
              var isAct = si === selStep;
              return '<div class="band-step-box" data-lad-step="' + escHtml(lad.id) + '" data-step-idx="' + si + '" style="cursor:pointer;' + (isAct ? "border-color:#2563eb;background:#eff6ff;" : "") + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
                '<span class="band-pill ' + bCls + '">' + escHtml(st.band) + "</span>" +
                '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(st.word) + '" style="padding:1px 6px;">🔊</button>' +
                "</div>" +
                '<strong style="font-size:13.5px;color:var(--text);">' + escHtml(st.word) + "</strong>" +
                '<span style="font-family:var(--mono);font-size:11px;color:var(--primary);">' + escHtml(st.ipa) + "</span>" +
                '<span style="font-size:12px;color:var(--text-muted);">' + escHtml(st.vi) + "</span>" +
                "</div>";
            }).join("") +
            "</div>" +
            '<div class="inspector-box" style="margin-top:10px;margin-bottom:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<span><span class="band-pill is-' + escHtml(curStep.band.toLowerCase()) + '">' + escHtml(curStep.band) + "</span> <strong>" + escHtml(curStep.ex_en) + "</strong></span>" +
            '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(curStep.ex_en) + '">🔊 Nghe câu mẫu</button>' +
            "</div>" +
            '<div style="font-size:12.5px;color:var(--text-muted);margin-top:4px;">' + escHtml(curStep.ex_vi) + "</div>" +
            "</div>" +
            renderFsrsBarHtml(lad.targetId, true) +
            "</div>";
        });
      }
    } else {
      // === 352 ANCHOR WORDS A1-B1 ===
      var aq = state.anchorSearch.trim().toLowerCase();
      var filtAnchors = anchors.filter(function (a) {
        if (state.anchorBand !== "all" && a.band !== state.anchorBand) return false;
        if (state.anchorTopic !== "all" && a.topic !== state.anchorTopic) return false;
        if (state.anchorDueOnly) {
          var st = getFsrsState(a.id).status;
          if (st !== "due" && st !== "decaying" && st !== "bleeding") return false;
        }
        if (aq) {
          var hay = (a.word + " " + a.ipa + " " + a.vi + " " + a.example + " " + a.core_note).toLowerCase();
          if (hay.indexOf(aq) === -1) return false;
        }
        return true;
      });

      var PAGE_SIZE = 24;
      var totalPages = Math.max(1, Math.ceil(filtAnchors.length / PAGE_SIZE));
      if (state.anchorPage >= totalPages) state.anchorPage = 0;
      var pageSlice = filtAnchors.slice(state.anchorPage * PAGE_SIZE, (state.anchorPage + 1) * PAGE_SIZE);

      html += '<div class="vocab-controls-row">' +
        '<input type="search" id="vocab-v4-anc-search" class="vocab-search-input" value="' + escHtml(state.anchorSearch) + '" placeholder="Tìm từ mỏ neo A1–B1, IPA, nghĩa hoặc bẫy Core...">' +
        '<div class="pill-row" style="margin-bottom:0;">' +
        ["all", "A1", "A2", "B1"].map(function (b) {
          return '<button type="button" class="pill' + (state.anchorBand === b ? " active" : "") + '" data-anc-band="' + b + '">' + (b === "all" ? "Tất cả (" + anchors.length + ")" : b) + "</button>";
        }).join("") +
        '<button type="button" class="pill' + (state.anchorDueOnly ? " active" : "") + '" id="vocab-v4-anc-due">⏰ Đến hạn ôn</button>' +
        "</div>" +
        "</div>" +
        '<div class="pill-row" style="margin-bottom:0;">' +
        '<button type="button" class="pill' + (state.anchorTopic === "all" ? " active" : "") + '" data-anc-topic="all">8 Chủ đề (' + filtAnchors.length + ")</button>" +
        topics.map(function (t) {
          return '<button type="button" class="pill' + (state.anchorTopic === t.id ? " active" : "") + '" data-anc-topic="' + escHtml(t.id) + '">' + escHtml(t.name) + "</button>";
        }).join("") +
        "</div></div>";

      if (!pageSlice.length) {
        html += '<div class="card"><p style="color:var(--text-muted);margin:0;">Không có từ mỏ neo nào khớp bộ lọc.</p></div>';
      } else {
        html += '<div class="anchor-words-grid">' +
          pageSlice.map(function (a) {
            var dBadge = formatDecayBadge(getFsrsState(a.id));
            var isHi = state.highlightedAnchorId === a.id;
            return '<div class="anchor-word-card' + (isHi ? " vocab-v4-highlight-ring" : "") + '" id="anc-' + escHtml(a.id) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
              '<div style="display:flex;gap:4px;align-items:center;">' +
              '<span class="band-pill is-' + escHtml(a.band.toLowerCase()) + '">' + escHtml(a.band) + "</span>" +
              '<span class="badge badge-slate">' + escHtml(a.pos) + "</span>" +
              "</div>" +
              '<span class="badge ' + dBadge.cls + '">' + escHtml(dBadge.short) + "</span>" +
              "</div>" +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<strong style="font-size:16px;color:var(--text);">' + escHtml(a.word) + "</strong>" +
              '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(a.word) + '">🔊</button>' +
              "</div>" +
              '<div style="margin:3px 0 6px;"><span class="vocab-v4-ipa" style="font-size:12px;">' + escHtml(a.ipa) + "</span></div>" +
              '<div style="font-size:13.5px;font-weight:700;color:var(--primary-dark);margin-bottom:5px;">' + escHtml(a.vi) + "</div>" +
              '<div style="font-size:12.5px;color:var(--text);margin-bottom:6px;"><em>"' + escHtml(a.example) + '"</em> <button type="button" class="btn btn-xs" data-speak-text="' + escHtml(a.example) + '" style="padding:1px 5px;">🔊</button></div>' +
              '<div style="font-size:11.5px;color:var(--text-muted);background:var(--surface-alt);padding:5px 8px;border-radius:6px;border-left:3px solid var(--primary);margin-bottom:6px;">💡 ' + escHtml(a.core_note) + "</div>" +
              renderFsrsBarHtml(a.id, true) +
              "</div>";
          }).join("") +
          "</div>";

        if (totalPages > 1) {
          html += '<div class="vocab-v4-pager">' +
            '<button type="button" class="btn btn-sm" id="vocab-v4-anc-prev" ' + (state.anchorPage === 0 ? "disabled" : "") + ">← Trang trước</button>" +
            '<span class="badge badge-slate">Trang ' + (state.anchorPage + 1) + " / " + totalPages + " (" + filtAnchors.length + " từ)</span>" +
            '<button type="button" class="btn btn-sm" id="vocab-v4-anc-next" ' + (state.anchorPage >= totalPages - 1 ? "disabled" : "") + ">Trang sau →</button>" +
            "</div>";
        }
      }
    }

    container.innerHTML = html;

    // Bind events
    container.querySelectorAll("[data-lad-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.ladderSubMode = btn.getAttribute("data-lad-sub");
        renderLadderLens(container);
      });
    });
    var qStart = container.querySelector("#vocab-v4-start-quiz");
    if (qStart) qStart.addEventListener("click", function () {
      state.quizActive = true;
      state.quizItems = buildQuickQuizItems();
      state.quizAnswers = {};
      state.quizGraded = false;
      renderLadderLens(container);
    });
    var qClose = container.querySelector("#vocab-v4-close-quiz");
    if (qClose) qClose.addEventListener("click", function () { state.quizActive = false; renderLadderLens(container); });
    var qRetry = container.querySelector("#vocab-v4-retry-quiz");
    if (qRetry) qRetry.addEventListener("click", function () {
      state.quizItems = buildQuickQuizItems();
      state.quizAnswers = {};
      state.quizGraded = false;
      renderLadderLens(container);
    });
    var qSubmit = container.querySelector("#vocab-v4-submit-quiz");
    if (qSubmit) qSubmit.addEventListener("click", function () {
      state.quizGraded = true;
      state.quizItems.forEach(function (q, qi) {
        var ok = state.quizAnswers[qi] === q.answer;
        if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
          APTIS.fsrs.review(canonId(q.id), ok ? 3 : 1);
        }
      });
      bumpVocabAutopilot(true, 2);
      refreshDecay();
      renderLadderLens(container);
    });
    container.querySelectorAll("[data-q-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qi = parseInt(btn.getAttribute("data-q-idx"), 10);
        var oi = parseInt(btn.getAttribute("data-opt-idx"), 10);
        state.quizAnswers[qi] = oi;
        renderLadderLens(container);
      });
    });
    container.querySelectorAll("[data-quiz-speak]").forEach(function (btn) {
      btn.addEventListener("click", function () { speakBrE(btn.getAttribute("data-quiz-speak"), 0.9); });
    });

    var lSearch = container.querySelector("#vocab-v4-lad-search");
    if (lSearch) lSearch.addEventListener("input", function () {
      state.ladderSearch = lSearch.value || "";
      renderLadderLens(container);
      var el = container.querySelector("#vocab-v4-lad-search");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    container.querySelectorAll("[data-lad-topic]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.ladderTopic = btn.getAttribute("data-lad-topic");
        renderLadderLens(container);
      });
    });
    container.querySelectorAll("[data-lad-step]").forEach(function (box) {
      box.addEventListener("click", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest("button")) return;
        var lid = box.getAttribute("data-lad-step");
        var sidx = parseInt(box.getAttribute("data-step-idx"), 10);
        state.ladderSelectedStep[lid] = sidx;
        renderLadderLens(container);
      });
    });
    container.querySelectorAll("[data-jump-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        jumpToVocabNodeV4(btn.getAttribute("data-jump-target"));
      });
    });

    var aSearch = container.querySelector("#vocab-v4-anc-search");
    if (aSearch) aSearch.addEventListener("input", function () {
      state.anchorSearch = aSearch.value || "";
      state.anchorPage = 0;
      renderLadderLens(container);
      var el = container.querySelector("#vocab-v4-anc-search");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    container.querySelectorAll("[data-anc-band]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.anchorBand = btn.getAttribute("data-anc-band");
        state.anchorPage = 0;
        renderLadderLens(container);
      });
    });
    container.querySelectorAll("[data-anc-topic]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.anchorTopic = btn.getAttribute("data-anc-topic");
        state.anchorPage = 0;
        renderLadderLens(container);
      });
    });
    var aDue = container.querySelector("#vocab-v4-anc-due");
    if (aDue) aDue.addEventListener("click", function () {
      state.anchorDueOnly = !state.anchorDueOnly;
      state.anchorPage = 0;
      renderLadderLens(container);
    });
    var pBtn = container.querySelector("#vocab-v4-anc-prev");
    if (pBtn) pBtn.addEventListener("click", function () { state.anchorPage = Math.max(0, state.anchorPage - 1); renderLadderLens(container); });
    var nBtn = container.querySelector("#vocab-v4-anc-next");
    if (nBtn) nBtn.addEventListener("click", function () { state.anchorPage++; renderLadderLens(container); });

    container.querySelectorAll("[data-speak-text]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        speakBrE(btn.getAttribute("data-speak-text"), 0.92);
      });
    });
    bindFsrsBars(container);
  }

  // ---------------- LENS 3: 7+6 COLLOCATION HUBS + RADIAL GRAPH + SNAP 30s ----------------
  function stopSnapTimer() {
    if (state.snapTimerHandle) {
      clearInterval(state.snapTimerHandle);
      state.snapTimerHandle = null;
    }
  }

  function buildSnapQuestions() {
    var hubs = getVocabData().collocationHubs || [];
    var items = [];
    var allVerbs = hubs.map(function (h) { return h.verb; });
    hubs.forEach(function (h) {
      if (!h.good || !h.good.length) return;
      var pick = h.good[Math.floor(Math.random() * h.good.length)];
      var vEsc = h.verb.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var stem = pick.phrase.replace(new RegExp("^" + vEsc + "\\b", "i"), "___");
      if (stem === pick.phrase) stem = "___ + " + pick.phrase;
      var dists = allVerbs.filter(function (v) { return v !== h.verb; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      var opts = [h.verb].concat(dists).sort(function () { return Math.random() - 0.5; });
      items.push({
        hubId: h.id,
        verb: h.verb,
        phrase: pick.phrase,
        ipa: pick.ipa,
        vi: pick.vi,
        ex: pick.ex,
        stem: stem,
        options: opts,
        answer: opts.indexOf(h.verb)
      });
    });
    return items.sort(function () { return Math.random() - 0.5; }).slice(0, 8);
  }

  function renderCollocationLens(container) {
    if (!container) return;
    var hubs = getVocabData().collocationHubs || [];
    var pillarHubs = hubs.filter(function (h) { return h.tier === "pillar"; });
    var coreHubs = hubs.filter(function (h) { return h.tier !== "pillar"; });
    var activeHub = hubs.find(function (h) { return h.id === state.activeHubId; }) || hubs[0];
    if (!activeHub) {
      container.innerHTML = '<div class="card">Chưa có dữ liệu Collocation Hubs.</div>';
      return;
    }
    state.activeHubId = activeHub.id;

    // Build radial graph nodes (<= 10 nodes per hub, zero hairball!)
    var graphNodes = [];
    var graphEdges = [];
    var nodeDataMap = {};

    activeHub.good.forEach(function (gItem, idx) {
      var nid = activeHub.id + "_g_" + idx;
      nodeDataMap[nid] = { kind: "good", data: gItem };
      graphNodes.push({ id: nid, label: gItem.phrase, sublabel: gItem.ipa, band: gItem.band, kind: "good" });
      graphEdges.push({ source: activeHub.id, target: nid, type: "collocation", label: gItem.band });
    });
    activeHub.anti.forEach(function (aItem, idx) {
      var nid = activeHub.id + "_a_" + idx;
      nodeDataMap[nid] = { kind: "anti", data: aItem };
      graphNodes.push({ id: nid, label: "✕ " + aItem.wrong, sublabel: "→ " + aItem.right, kind: "anti" });
      graphEdges.push({ source: activeHub.id, target: nid, type: "anti_collocation", style: "dashed", label: "TRÁNH ✕" });
    });

    var selKey = state.selectedCollocNodeId && nodeDataMap[state.selectedCollocNodeId] ? state.selectedCollocNodeId : (activeHub.id + "_g_0");
    state.selectedCollocNodeId = selKey;
    var selMeta = nodeDataMap[selKey];

    var html = '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">🔗 7 Động từ Trụ cột + 6 Động từ Core B2 (Collocations &amp; Bẫy ✕)</h3>' +
      '<p class="card-subtitle">Đánh thẳng vào 40% câu Word Combinations của Aptis Core · Mỗi hub hiển thị tối đa ' + graphNodes.length + " nhánh gọn sạch</p>" +
      "</div>" +
      '<button type="button" class="btn btn-sm btn-primary" id="vocab-v4-snap-toggle">' + (state.snapActive ? "✕ Đóng Collocation Snap" : "⚡ Chơi Collocation Snap 30s") + "</button>" +
      "</div>";

    if (state.snapActive) {
      html += '<div class="vocab-v4-snap-box">';
      if (state.snapDone) {
        html += '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<div><strong style="font-size:17px;">🏁 Kết quả Collocation Snap 30s: ' + state.snapScore + "/" + state.snapItems.length + " điểm</strong>" +
          '<div style="font-size:13px;color:var(--text-muted);margin-top:4px;">Phản xạ nhanh động từ trụ cột quyết định tới 40% điểm Core Vocabulary!</div></div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="vocab-v4-snap-restart">↻ Chơi lại 30s</button>' +
          "</div>";
      } else {
        var curQ = state.snapItems[state.snapIdx];
        html += '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<span class="badge badge-blue">Câu ' + (state.snapIdx + 1) + "/" + state.snapItems.length + " · Điểm: " + state.snapScore + "</span>" +
          '<span class="timer-box' + (state.snapTimerSec <= 8 ? " danger" : "") + '" id="vocab-v4-snap-timer">⏱️ ' + state.snapTimerSec + "s</span>" +
          "</div>" +
          '<div style="font-size:17px;font-weight:800;margin-bottom:10px;color:var(--text);">Chọn động từ đúng: <span style="color:var(--primary);">' + escHtml(curQ.stem) + "</span></div>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          curQ.options.map(function (opt, oi) {
            return '<button type="button" class="btn btn-sm" data-snap-opt="' + oi + '" style="font-size:14px;padding:8px 16px;">' + escHtml(opt) + "</button>";
          }).join("") +
          "</div>" +
          (state.snapLastChoice ? '<div class="explain-box" style="margin-top:10px;">' + escHtml(state.snapLastChoice) + "</div>" : "");
      }
      html += "</div>";
    }

    html += '<div style="margin-bottom:8px;font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">7 Động từ Trụ cột (A1–B2):</div>' +
      '<div class="pill-row" style="margin-bottom:10px;">' +
      pillarHubs.map(function (h) {
        return '<button type="button" class="pill' + (h.id === activeHub.id ? " active" : "") + '" data-hub-id="' + escHtml(h.id) + '">' + escHtml(h.verb.toUpperCase()) + " (" + h.good.length + ")</button>";
      }).join("") +
      "</div>" +
      '<div style="margin-bottom:8px;font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">6 Động từ Core B2 Sát thủ:</div>' +
      '<div class="pill-row" style="margin-bottom:0;">' +
      coreHubs.map(function (h) {
        return '<button type="button" class="pill' + (h.id === activeHub.id ? " active" : "") + '" data-hub-id="' + escHtml(h.id) + '">' + escHtml(h.verb.toUpperCase()) + " (" + h.good.length + ")</button>";
      }).join("") +
      "</div>" +
      "</div>";

    html += '<div class="colloc-hub-layout">' +
      '<div class="card" style="margin-bottom:0;" id="vocab-v4-colloc-graph-host"></div>' +
      '<aside class="card" style="margin-bottom:0;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
      '<h4 style="margin:0;font-size:17px;">Hub: ' + escHtml(activeHub.verb.toUpperCase()) + ' <span class="vocab-v4-ipa" style="font-size:12.5px;">' + escHtml(activeHub.ipa) + "</span></h4>" +
      '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(activeHub.verb) + '">🔊</button>' +
      "</div>" +
      '<p style="font-size:13px;color:var(--text-muted);margin:6px 0 12px;">' + escHtml(activeHub.vi) + "</p>";

    if (selMeta && selMeta.kind === "good") {
      var gd = selMeta.data;
      var dB = formatDecayBadge(getFsrsState(selKey));
      html += '<div class="inspector-box" style="background:#eff6ff;border-color:#bfdbfe;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">' +
        '<span class="badge badge-blue">' + escHtml(gd.band) + "</span>" +
        '<span class="badge ' + dB.cls + '">' + escHtml(dB.icon + " " + dB.text) + "</span>" +
        "</div>" +
        '<div style="font-size:16px;font-weight:800;color:var(--text);">' + escHtml(gd.phrase) + "</div>" +
        '<div style="margin:4px 0;"><span class="vocab-v4-ipa" style="font-size:12px;">' + escHtml(gd.ipa) + '</span> <button type="button" class="btn btn-xs" data-speak-text="' + escHtml(gd.phrase) + '">🔊 Nghe BrE</button></div>' +
        '<div style="font-weight:700;color:var(--primary-dark);margin:6px 0 4px;">' + escHtml(gd.vi) + "</div>" +
        '<div style="font-size:12.5px;"><em>"' + escHtml(gd.ex) + '"</em> <button type="button" class="btn btn-xs" data-speak-text="' + escHtml(gd.ex) + '">🔊</button></div>' +
        renderFsrsBarHtml(selKey, true) +
        "</div>";
    } else if (selMeta && selMeta.kind === "anti") {
      var ad = selMeta.data;
      html += '<div class="colloc-anti-box" style="margin-top:0;margin-bottom:10px;">' +
        '<strong style="color:#991b1b;">⚠️ BẪY DỊCH TIẾNG VIỆT (CẤM GHÉP):</strong>' +
        '<div class="colloc-anti-item"><span class="colloc-anti-wrong">✕ ' + escHtml(ad.wrong) + '</span> → <strong style="color:#065f46;">✓ ' + escHtml(ad.right) + "</strong></div>" +
        '<div style="font-size:12.5px;color:#7f1d1d;margin-top:4px;">' + escHtml(ad.why_vi) + "</div>" +
        "</div>";
    }

    // List all anti-collocations clearly in red
    html += '<div class="colloc-anti-box">' +
      '<div style="font-size:12px;font-weight:800;color:#991b1b;text-transform:uppercase;margin-bottom:6px;">🚫 Bẫy anti_collocation ✕ cần né (' + activeHub.anti.length + "):</div>" +
      activeHub.anti.map(function (a) {
        return '<div class="colloc-anti-item" style="border-top:1px dashed #fecaca;padding-top:5px;">' +
          '<div><span class="colloc-anti-wrong">✕ ' + escHtml(a.wrong) + '</span> → <strong style="color:#065f46;">✓ ' + escHtml(a.right) + "</strong></div>" +
          '<div style="font-size:12px;color:#7f1d1d;width:100%;">' + escHtml(a.why_vi) + "</div>" +
          "</div>";
      }).join("") +
      "</div>" +
      '<div style="margin-top:10px;">' +
      '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:6px;">Cụm chuẩn hay thi (' + activeHub.good.length + "):</div>" +
      '<div class="linked-list">' +
      activeHub.good.map(function (gItem, idx) {
        var gid = activeHub.id + "_g_" + idx;
        return '<button type="button" class="linked-chip" data-pick-colloc="' + escHtml(gid) + '" style="' + (gid === selKey ? "border-color:#2563eb;background:#eff6ff;" : "") + '">' + escHtml(gItem.phrase) + "</button>";
      }).join("") +
      "</div></div></aside></div>";

    container.innerHTML = html;

    // Render radial graph via APTIS.graph
    var gHost = container.querySelector("#vocab-v4-colloc-graph-host");
    if (gHost && APTIS.graph && typeof APTIS.graph.createCanvas === "function") {
      state.collocCanvas = APTIS.graph.createCanvas(gHost, {
        width: 880,
        height: 580,
        maxVisibleNodes: 14,
        title: "Hub " + activeHub.verb.toUpperCase() + " (" + activeHub.good.length + " ✓ · " + activeHub.anti.length + " ✕)",
        showLegend: true
      });
      state.collocCanvas.render({
        layout: "radial",
        nodes: graphNodes,
        edges: graphEdges,
        selectedId: selKey,
        maxVisible: 14,
        hub: {
          id: activeHub.id,
          label: activeHub.verb.toUpperCase(),
          sublabel: activeHub.ipa,
          color: activeHub.tier === "pillar" ? "#2563eb" : "#7c3aed"
        },
        getNodeState: function (n) {
          if (n.kind === "anti") return "bleeding";
          var s = getFsrsState(n.id).status;
          return s === "new" ? "frontier" : s;
        },
        onSelectNode: function (n) {
          state.selectedCollocNodeId = n.id;
          renderCollocationLens(container);
        }
      });
    }

    // Bind events
    container.querySelectorAll("[data-hub-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeHubId = btn.getAttribute("data-hub-id");
        state.selectedCollocNodeId = state.activeHubId + "_g_0";
        renderCollocationLens(container);
      });
    });
    container.querySelectorAll("[data-pick-colloc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selectedCollocNodeId = btn.getAttribute("data-pick-colloc");
        renderCollocationLens(container);
      });
    });
    container.querySelectorAll("[data-speak-text]").forEach(function (btn) {
      btn.addEventListener("click", function () { speakBrE(btn.getAttribute("data-speak-text"), 0.92); });
    });
    bindFsrsBars(container);

    var snapToggle = container.querySelector("#vocab-v4-snap-toggle");
    if (snapToggle) {
      snapToggle.addEventListener("click", function () {
        state.snapActive = !state.snapActive;
        stopSnapTimer();
        if (state.snapActive) {
          startCollocSnap(container);
        } else {
          renderCollocationLens(container);
        }
      });
    }
    var snapRestart = container.querySelector("#vocab-v4-snap-restart");
    if (snapRestart) {
      snapRestart.addEventListener("click", function () {
        startCollocSnap(container);
      });
    }
    container.querySelectorAll("[data-snap-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.snapDone) return;
        var oi = parseInt(btn.getAttribute("data-snap-opt"), 10);
        var curQ = state.snapItems[state.snapIdx];
        if (!curQ) return;
        var ok = oi === curQ.answer;
        if (ok) {
          state.snapScore++;
          state.snapLastChoice = "✓ Chuẩn! \"" + curQ.phrase + "\" " + curQ.ipa + " (" + curQ.vi + ")";
          if (APTIS.fsrs) APTIS.fsrs.review(canonId(curQ.hubId), 3);
        } else {
          state.snapLastChoice = "✕ Sai rồi! Cụm chuẩn là \"" + curQ.phrase + "\" (" + curQ.ex + ")";
          if (APTIS.fsrs) APTIS.fsrs.review(canonId(curQ.hubId), 1);
        }
        state.snapIdx++;
        if (state.snapIdx >= state.snapItems.length) {
          state.snapDone = true;
          stopSnapTimer();
          bumpVocabAutopilot(true, 2);
          refreshDecay();
        }
        renderCollocationLens(container);
      });
    });
  }

  function startCollocSnap(container) {
    stopSnapTimer();
    state.snapItems = buildSnapQuestions();
    state.snapIdx = 0;
    state.snapScore = 0;
    state.snapDone = false;
    state.snapLastChoice = null;
    state.snapTimerSec = 30;
    renderCollocationLens(container);

    state.snapTimerHandle = setInterval(function () {
      state.snapTimerSec--;
      var el = global.document && global.document.getElementById("vocab-v4-snap-timer");
      if (el) {
        el.textContent = "⏱️ " + Math.max(0, state.snapTimerSec) + "s";
        if (state.snapTimerSec <= 8) el.classList.add("danger");
      }
      if (state.snapTimerSec <= 0) {
        stopSnapTimer();
        state.snapDone = true;
        bumpVocabAutopilot(true, 2);
        renderCollocationLens(container);
      }
    }, 1000);
  }

  // ---------------- LENS 4: 25 GOLDEN AFFIXES & 12 WORD FAMILIES ----------------
  function renderWordSumChips(wordSum) {
    var parts = String(wordSum || "").split(/\s*\+\s*/);
    return '<div class="vocab-v4-wordsum-bar">' +
      '<strong style="font-size:12px;color:#1e3a8a;">🧩 Word-Sum:</strong>' +
      parts.map(function (p, i) {
        var cls = "vocab-v4-morpheme";
        if (p.endsWith("-")) cls += " is-prefix";
        else if (p.startsWith("-")) cls += " is-suffix";
        return (i > 0 ? '<span style="font-weight:800;color:#64748b;">+</span>' : "") +
          '<span class="' + cls + '">' + escHtml(p) + "</span>";
      }).join("") +
      "</div>";
  }

  function renderFamiliesLens(container) {
    if (!container) return;
    var wfData = getVocabData().wordFamilies || { affixes: [], families: [] };
    var families = wfData.families || [];
    var affixes = wfData.affixes || [];
    var activeFam = families.find(function (f) { return f.id === state.activeFamilyId; }) || families[0];
    if (!activeFam) {
      container.innerHTML = '<div class="card">Chưa có dữ liệu Word Families.</div>';
      return;
    }
    state.activeFamilyId = activeFam.id;

    // Collect all words in active family
    var allFamItems = [];
    [["V", "Verb"], ["N", "Noun"], ["Adj", "Adjective"], ["Adv", "Adverb"], ["Neg", "Phủ định"]].forEach(function (pair) {
      (activeFam[pair[0]] || []).forEach(function (item) {
        allFamItems.push(Object.assign({}, item, { posGroup: pair[0], posLabel: pair[1] }));
      });
    });
    var selFamItem = allFamItems.find(function (x) { return x.word === state.selectedFamilyWord; }) || allFamItems[0];
    if (selFamItem) state.selectedFamilyWord = selFamItem.word;

    var html = '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">🌳 12 Gốc từ Đòn bẩy &amp; 25 Tiền tố / Hậu tố Vàng (Nhân 4x–5x Vốn từ)</h3>' +
      '<p class="card-subtitle">Phân rõ 4 góc POS (Verb · Noun · Adj · Adv + Phủ định), công thức Word-Sum và cảnh báo ⚡ Dịch trọng âm</p>' +
      "</div>" +
      '<div class="mode-switch">' +
      '<button type="button" class="mode-btn' + (state.familyViewMode === "quadrants" ? " active" : "") + '" data-wf-view="quadrants">⊞ 4 Góc POS</button>' +
      '<button type="button" class="mode-btn' + (state.familyViewMode === "graph" ? " active" : "") + '" data-wf-view="graph">🕸️ Sơ đồ Radial</button>' +
      "</div>" +
      "</div>" +
      '<div class="pill-row" style="margin-bottom:10px;">' +
      families.map(function (f) {
        return '<button type="button" class="pill' + (f.id === activeFam.id ? " active" : "") + '" data-fam-id="' + escHtml(f.id) + '">' +
          escHtml(f.root) + (f.stress_shift ? " ⚡" : "") + "</button>";
      }).join("") +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<strong style="font-size:17px;">Gốc: ' + escHtml(activeFam.root) + "</strong>" +
      '<span class="vocab-v4-ipa">' + escHtml(activeFam.ipa) + "</span>" +
      '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(activeFam.root) + '">🔊 Nghe gốc</button>' +
      '<span style="font-size:13.5px;font-weight:700;color:var(--primary-dark);">— ' + escHtml(activeFam.vi) + "</span>" +
      (activeFam.stress_shift ? '<span class="wf-stress-badge">⚡ Stress/Sound Shift</span>' : '<span class="badge badge-green">✓ Trọng âm ổn định</span>') +
      "</div>" +
      '<div style="font-size:12.5px;color:var(--text-muted);margin-top:6px;">' + escHtml(activeFam.stress_note_vi) + "</div>" +
      (selFamItem ? renderWordSumChips(selFamItem.word_sum + " → " + selFamItem.word) : "") +
      "</div>";

    if (state.familyViewMode === "graph") {
      html += '<div class="colloc-hub-layout">' +
        '<div class="card" style="margin-bottom:0;" id="vocab-v4-family-graph-host"></div>' +
        '<aside class="card" style="margin-bottom:0;">' +
        (selFamItem
          ? '<span class="badge badge-blue">' + escHtml(selFamItem.posLabel) + "</span>" +
            (selFamItem.stress_shift ? ' <span class="wf-stress-badge">⚡ Stress Shift</span>' : "") +
            '<div class="inspector-word">' + escHtml(selFamItem.word) + "</div>" +
            '<div style="margin-bottom:8px;"><span class="vocab-v4-ipa">' + escHtml(selFamItem.ipa) + '</span> <button type="button" class="btn btn-xs" data-speak-text="' + escHtml(selFamItem.word) + '">🔊</button></div>' +
            '<div class="inspector-meaning">' + escHtml(selFamItem.vi) + "</div>" +
            '<div class="inspector-box"><em>"' + escHtml(selFamItem.ex) + '"</em> <button type="button" class="btn btn-xs" data-speak-text="' + escHtml(selFamItem.ex) + '">🔊</button></div>' +
            renderFsrsBarHtml(activeFam.id + "_" + selFamItem.word, true)
          : "") +
        "</aside></div>";
    } else {
      // 4 Quadrants + Negative
      var quadDefs = [
        { key: "V", title: "🟦 Verb (Động từ)", bg: "#eff6ff", border: "#bfdbfe" },
        { key: "N", title: "🟩 Noun (Danh từ)", bg: "#ecfdf5", border: "#a7f3d0" },
        { key: "Adj", title: "🟪 Adjective (Tính từ)", bg: "#f5f3ff", border: "#ddd6fe" },
        { key: "Adv", title: "🟧 Adverb (Trạng từ)", bg: "#fffbeb", border: "#fde68a" }
      ];
      html += '<div class="wf-quadrants">' +
        quadDefs.map(function (qd) {
          var arr = activeFam[qd.key] || [];
          return '<div class="wf-quadrant-card" style="background:' + qd.bg + ";border-color:" + qd.border + ';">' +
            '<div style="font-size:13px;font-weight:800;margin-bottom:8px;">' + escHtml(qd.title) + " (" + arr.length + ")</div>" +
            (arr.length
              ? arr.map(function (item) {
                  var isSel = state.selectedFamilyWord === item.word;
                  return '<div class="card" data-wf-pick="' + escHtml(item.word) + '" style="padding:10px 12px;margin-bottom:8px;cursor:pointer;' + (isSel ? "border:2px solid #2563eb;" : "") + '">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                    '<strong>' + escHtml(item.word) + (item.stress_shift ? ' <span class="wf-stress-badge">⚡ Shift</span>' : "") + "</strong>" +
                    '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(item.word) + '">🔊</button>' +
                    "</div>" +
                    '<div style="margin:3px 0;"><span class="vocab-v4-ipa" style="font-size:11.5px;">' + escHtml(item.ipa) + '</span> <span style="font-size:11px;color:var(--text-subtle);">[' + escHtml(item.word_sum) + "]</span></div>" +
                    '<div style="font-size:12.5px;font-weight:600;color:var(--primary-dark);">' + escHtml(item.vi) + "</div>" +
                    '<div style="font-size:12px;color:var(--text-muted);margin-top:2px;"><em>' + escHtml(item.ex) + "</em></div>" +
                    "</div>";
                }).join("")
              : '<div style="font-size:12.5px;color:var(--text-subtle);">Gốc này không dùng từ loại ' + escHtml(qd.key) + " phổ biến ở A1–B2.</div>") +
            "</div>";
        }).join("") +
        "</div>";

      if (activeFam.Neg && activeFam.Neg.length) {
        html += '<div class="wf-quadrant-card" style="background:#fef2f2;border-color:#fecaca;margin-top:10px;">' +
          '<div style="font-size:13px;font-weight:800;color:#991b1b;margin-bottom:8px;">🟥 Phủ định / Trái nghĩa (un- / in- / dis- / mis- / -less)</div>' +
          '<div class="grid-2">' +
          activeFam.Neg.map(function (item) {
            return '<div class="card" data-wf-pick="' + escHtml(item.word) + '" style="padding:10px 12px;margin-bottom:0;cursor:pointer;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<strong style="color:#991b1b;">' + escHtml(item.word) + (item.stress_shift ? ' <span class="wf-stress-badge">⚡ Shift</span>' : "") + "</strong>" +
              '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(item.word) + '">🔊</button>' +
              "</div>" +
              '<div style="margin:3px 0;"><span class="vocab-v4-ipa" style="font-size:11.5px;">' + escHtml(item.ipa) + '</span> <span style="font-size:11px;color:var(--text-subtle);">[' + escHtml(item.word_sum) + "]</span></div>" +
              '<div style="font-size:12.5px;font-weight:600;">' + escHtml(item.vi) + "</div>" +
              '<div style="font-size:12px;color:var(--text-muted);"><em>' + escHtml(item.ex) + "</em></div>" +
              "</div>";
          }).join("") +
          "</div></div>";
      }

      if (selFamItem) {
        html += '<div class="card" style="margin-top:12px;">' +
          '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Ôn nhanh từ đang chọn: <strong>' + escHtml(selFamItem.word) + "</strong></div>" +
          renderFsrsBarHtml(activeFam.id + "_" + selFamItem.word, true) +
          "</div>";
      }
    }

    // Section B: 25 Golden Affixes Reference Table
    var aq = state.affixSearch.trim().toLowerCase();
    var filtAffixes = affixes.filter(function (a) {
      if (state.affixFilter === "prefix" && a.kind !== "prefix") return false;
      if (state.affixFilter === "suffix" && a.kind !== "suffix") return false;
      if (state.affixFilter === "stress" && !a.stress_shift) return false;
      if (aq) {
        var hay = (a.form + " " + a.meaning_vi + " " + a.target_pos + " " + a.examples.map(function (e) { return e.derived + " " + e.vi; }).join(" ")).toLowerCase();
        if (hay.indexOf(aq) === -1) return false;
      }
      return true;
    });

    html += '<div class="card" style="margin-top:16px;">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">🧬 Bảng tra 25 Tiền tố &amp; Hậu tố Vàng (10 Prefix + 15 Suffix · Bauer &amp; Nation)</h3>' +
      '<p class="card-subtitle">Khóa chặt từ loại (POS) để ăn trọn Core Word Definition &amp; Word Usage</p>' +
      "</div>" +
      '<span class="badge badge-purple">' + filtAffixes.length + " / 25 phụ tố</span>" +
      "</div>" +
      '<div class="vocab-controls-row">' +
      '<input type="search" id="vocab-v4-afx-search" class="vocab-search-input" value="' + escHtml(state.affixSearch) + '" placeholder="Tìm phụ tố (-tion, un-, -ity, -able...) hoặc nghĩa...">' +
      '<div class="pill-row" style="margin-bottom:0;">' +
      '<button type="button" class="pill' + (state.affixFilter === "all" ? " active" : "") + '" data-afx-flt="all">Tất cả (25)</button>' +
      '<button type="button" class="pill' + (state.affixFilter === "prefix" ? " active" : "") + '" data-afx-flt="prefix">10 Tiền tố</button>' +
      '<button type="button" class="pill' + (state.affixFilter === "suffix" ? " active" : "") + '" data-afx-flt="suffix">15 Hậu tố</button>' +
      '<button type="button" class="pill' + (state.affixFilter === "stress" ? " active" : "") + '" data-afx-flt="stress">⚡ Có dịch trọng âm</button>' +
      "</div></div>" +
      '<div class="anchor-words-grid">' +
      filtAffixes.map(function (a) {
        return '<div class="anchor-word-card" id="afx-' + escHtml(a.id) + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
          '<strong style="font-size:17px;color:' + (a.kind === "prefix" ? "#b45309" : "#6d28d9") + ';">' + escHtml(a.form) + "</strong>" +
          '<div style="display:flex;gap:4px;">' +
          '<span class="badge ' + (a.kind === "prefix" ? "badge-amber" : "badge-purple") + '">' + (a.kind === "prefix" ? "Prefix" : "Suffix → " + a.target_pos) + "</span>" +
          (a.stress_shift ? '<span class="wf-stress-badge">⚡</span>' : "") +
          "</div></div>" +
          '<div style="font-size:13px;font-weight:700;margin-bottom:4px;">' + escHtml(a.meaning_vi) + "</div>" +
          '<div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">' + escHtml(a.stress_rule_vi) + "</div>" +
          a.examples.map(function (ex) {
            return '<div style="font-size:12px;padding:4px 0;border-top:1px dashed var(--border);display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
              '<span><strong>' + escHtml(ex.derived) + '</strong> <span style="font-family:var(--mono);color:var(--primary);">' + escHtml(ex.ipa) + "</span> · " + escHtml(ex.vi) + "</span>" +
              '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(ex.derived) + '" style="padding:1px 5px;">🔊</button>' +
              "</div>";
          }).join("") +
          "</div>";
      }).join("") +
      "</div></div>";

    container.innerHTML = html;

    // Render radial graph if in graph mode
    if (state.familyViewMode === "graph") {
      var fHost = container.querySelector("#vocab-v4-family-graph-host");
      if (fHost && APTIS.graph && typeof APTIS.graph.createCanvas === "function") {
        state.familyCanvas = APTIS.graph.createCanvas(fHost, {
          width: 880,
          height: 540,
          maxVisibleNodes: 12,
          title: "Word-Family Tree: " + activeFam.root,
          showLegend: false
        });
        var gNodes = allFamItems.map(function (it) {
          return { id: it.word, label: it.word + (it.stress_shift ? " ⚡" : ""), sublabel: it.posLabel + " " + it.ipa, kind: it.posGroup };
        });
        var gEdges = allFamItems.map(function (it) {
          return {
            source: activeFam.id,
            target: it.word,
            type: it.posGroup === "Neg" ? "antonym" : "family",
            style: it.posGroup === "Neg" ? "dashed" : "solid",
            label: it.posLabel
          };
        });
        state.familyCanvas.render({
          layout: "radial",
          nodes: gNodes,
          edges: gEdges,
          selectedId: state.selectedFamilyWord,
          maxVisible: 12,
          hub: { id: activeFam.id, label: activeFam.root.toUpperCase(), sublabel: activeFam.ipa, color: "#0f766e" },
          getNodeState: function (gn) {
            if (gn.kind === "Neg") return "bleeding";
            var s = getFsrsState(activeFam.id + "_" + gn.id).status;
            return s === "new" ? "frontier" : s;
          },
          onSelectNode: function (gn) {
            state.selectedFamilyWord = gn.id;
            renderFamiliesLens(container);
          }
        });
      }
    }

    container.querySelectorAll("[data-fam-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeFamilyId = btn.getAttribute("data-fam-id");
        state.selectedFamilyWord = null;
        renderFamiliesLens(container);
      });
    });
    container.querySelectorAll("[data-wf-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.familyViewMode = btn.getAttribute("data-wf-view");
        renderFamiliesLens(container);
      });
    });
    container.querySelectorAll("[data-wf-pick]").forEach(function (card) {
      card.addEventListener("click", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest("button")) return;
        state.selectedFamilyWord = card.getAttribute("data-wf-pick");
        renderFamiliesLens(container);
      });
    });
    container.querySelectorAll("[data-afx-flt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.affixFilter = btn.getAttribute("data-afx-flt");
        renderFamiliesLens(container);
      });
    });
    var afxInp = container.querySelector("#vocab-v4-afx-search");
    if (afxInp) afxInp.addEventListener("input", function () {
      state.affixSearch = afxInp.value || "";
      renderFamiliesLens(container);
      var el = container.querySelector("#vocab-v4-afx-search");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    container.querySelectorAll("[data-speak-text]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) { ev.stopPropagation(); speakBrE(btn.getAttribute("data-speak-text"), 0.92); });
    });
    bindFsrsBars(container);
  }

  // ---------------- LENS 5: 24 CONFUSABLES + MINI-CHECK 3s ----------------
  function renderConfusablesLens(container) {
    if (!container) return;
    var confs = getVocabData().confusables || [];
    var cq = state.confSearch.trim().toLowerCase();
    var passedCount = confs.filter(function (c) {
      var chosen = state.confAnswers[c.id];
      return chosen === c.check.answer || getFsrsState(c.id).status === "mastered";
    }).length;

    var filt = confs.filter(function (c) {
      if (state.confCategory !== "all" && c.category !== state.confCategory) return false;
      if (cq) {
        var hay = (c.title_vi + " " + c.trap_vi + " " + c.items.map(function (i) { return i.word + " " + i.vi; }).join(" ")).toLowerCase();
        if (hay.indexOf(cq) === -1) return false;
      }
      return true;
    });

    var cats = [
      { id: "all", label: "Tất cả (" + confs.length + ")" },
      { id: "l1_split", label: "L1 Chia nghĩa (VN→EN)" },
      { id: "paronym", label: "Đồng âm / Gần chữ" },
      { id: "pos_participle", label: "Từ loại / -ed vs -ing" },
      { id: "false_friend", label: "False Friends" },
      { id: "quantifier_prep", label: "Lượng từ & Giới từ" }
    ];

    var html = '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">⚡ 24 Bộ Từ Dễ Nhầm Kinh Điển (Việt–Anh)</h3>' +
      '<p class="card-subtitle">Phân biệt tức thì bằng công thức 3 giây + Mini-Check kiểm tra tại chỗ</p>' +
      "</div>" +
      '<span class="badge badge-green">✓ Đã vượt qua: ' + passedCount + " / " + confs.length + "</span>" +
      "</div>" +
      '<div class="vocab-controls-row">' +
      '<input type="search" id="vocab-v4-conf-search" class="vocab-search-input" value="' + escHtml(state.confSearch) + '" placeholder="Tìm cặp dễ nhầm (borrow, affect, bored, actually, advice...)">' +
      '<div class="pill-row" style="margin-bottom:0;">' +
      cats.map(function (ct) {
        return '<button type="button" class="pill' + (state.confCategory === ct.id ? " active" : "") + '" data-conf-cat="' + escHtml(ct.id) + '">' + escHtml(ct.label) + "</button>";
      }).join("") +
      "</div></div></div>";

    html += '<div class="confusable-grid">' +
      filt.map(function (c) {
        var chosen = state.confAnswers[c.id];
        var answered = typeof chosen === "number";
        var isRight = answered && chosen === c.check.answer;
        var isHi = state.highlightedConfId === c.id;
        return '<div class="confusable-card' + (isHi ? " vocab-v4-highlight-ring" : "") + '" id="' + escHtml(c.id) + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">' +
          '<strong style="font-size:15px;color:var(--text);">' + escHtml(c.title_vi) + "</strong>" +
          (answered ? '<span class="badge ' + (isRight ? "badge-green" : "badge-red") + '">' + (isRight ? "✓ Chuẩn" : "✕ Nhầm") + "</span>" : "") +
          "</div>" +
          '<div style="font-size:12px;color:#92400e;background:var(--warning-soft);padding:5px 8px;border-radius:6px;margin-bottom:8px;">⚠️ ' + escHtml(c.trap_vi) + "</div>" +
          '<div class="confusable-compare-cols">' +
          c.items.map(function (it) {
            return '<div class="confusable-word-col">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
              '<strong style="font-size:14.5px;color:var(--primary-dark);">' + escHtml(it.word) + "</strong>" +
              '<button type="button" class="btn btn-xs" data-speak-text="' + escHtml(it.word) + '" style="padding:1px 5px;">🔊</button>' +
              "</div>" +
              '<div style="font-family:var(--mono);font-size:11px;color:var(--primary);">' + escHtml(it.ipa) + " · " + escHtml(it.pos) + "</div>" +
              '<div style="font-size:12.5px;font-weight:700;margin:3px 0;">' + escHtml(it.vi) + "</div>" +
              '<div style="font-size:11.5px;color:var(--text-muted);">' + escHtml(it.rule_vi) + "</div>" +
              '<div style="font-size:11.5px;color:var(--text);margin-top:3px;"><em>' + escHtml(it.ex) + "</em></div>" +
              "</div>";
          }).join("") +
          "</div>" +
          '<div class="gram-micro-check">' +
          '<div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">⚡ Mini-Check 3s: ' + escHtml(c.check.q) + "</div>" +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          c.check.options.map(function (opt, oi) {
            var cls = "btn btn-xs";
            if (answered) {
              if (oi === c.check.answer) cls += " btn-success";
              else if (oi === chosen) cls += " opt-wrong";
            }
            return '<button type="button" class="' + cls + '" data-conf-check="' + escHtml(c.id) + '" data-opt="' + oi + '">' + escHtml(opt) + "</button>";
          }).join("") +
          "</div>" +
          (answered ? '<div class="explain-box" style="margin-top:8px;font-size:12px;">' + escHtml(c.check.explain_vi) + "</div>" : "") +
          "</div>" +
          "</div>";
      }).join("") +
      "</div>";

    container.innerHTML = html;

    var cInp = container.querySelector("#vocab-v4-conf-search");
    if (cInp) cInp.addEventListener("input", function () {
      state.confSearch = cInp.value || "";
      renderConfusablesLens(container);
      var el = container.querySelector("#vocab-v4-conf-search");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    container.querySelectorAll("[data-conf-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.confCategory = btn.getAttribute("data-conf-cat");
        renderConfusablesLens(container);
      });
    });
    container.querySelectorAll("[data-conf-check]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-conf-check");
        var oi = parseInt(btn.getAttribute("data-opt"), 10);
        state.confAnswers[cid] = oi;
        var confObj = confs.find(function (x) { return x.id === cid; });
        if (confObj && APTIS.fsrs) {
          APTIS.fsrs.review(canonId(cid), oi === confObj.check.answer ? 3 : 1);
          bumpVocabAutopilot(true, 1);
          refreshDecay();
        }
        renderConfusablesLens(container);
      });
    });
    container.querySelectorAll("[data-speak-text]").forEach(function (btn) {
      btn.addEventListener("click", function () { speakBrE(btn.getAttribute("data-speak-text"), 0.92); });
    });
  }

  // ---------------- PUBLIC MODULE LIFECYCLE ----------------
  function refreshDecay() {
    syncMasteredBidirectional();
    updateVocabProgressUIV4();
    renderLensBar();
    if (state.activeLens === "graph") {
      syncVocabFlashcardDeckV4();
      renderVocabSvgV4();
      renderVocabInspectorV4();
      renderVocabFlashcardV4();
    }
  }

  function openNode(rawOrCanonId) {
    if (!state.initialized) init();
    var rid = rawId(rawOrCanonId);
    if (!rid) {
      setLens("graph");
      return false;
    }

    var g = getHostGraph();
    var data = getVocabData();

    // 1. Exact match in 150 B2-C1 nodes
    if (g.nodeMap[rid]) {
      jumpToVocabNodeV4(rid);
      var insp = global.document && global.document.getElementById("vocab-inspector");
      if (insp && typeof insp.scrollIntoView === "function") insp.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return true;
    }

    // 2. Generic A1 core or Anchor Word ID (including alias a1_convenient -> b1_convenient)
    if (rid === "a1_core" || rid === "core_a1" || rid === "anchor") {
      state.ladderSubMode = "anchors";
      state.anchorBand = "A1";
      state.anchorTopic = "all";
      state.anchorSearch = "";
      state.highlightedAnchorId = null;
      setLens("ladder");
      return true;
    }
    var ancMatch = (data.anchorWords || []).find(function (a) { return a.id === rid; });
    if (!ancMatch && rid.indexOf("_") !== -1) {
      var wordPart = rid.replace(/^(a1|a2|b1)_/i, "").toLowerCase();
      ancMatch = (data.anchorWords || []).find(function (a) { return a.word.toLowerCase() === wordPart; });
    }
    if (ancMatch) {
      state.ladderSubMode = "anchors";
      state.anchorBand = ancMatch.band;
      state.anchorTopic = ancMatch.topic;
      state.anchorSearch = ancMatch.word;
      state.anchorPage = 0;
      state.highlightedAnchorId = ancMatch.id;
      setLens("ladder");
      return true;
    }

    // 3. Band Ladder ID
    var ladMatch = (data.bandLadders || []).find(function (l) { return l.id === rid; });
    if (ladMatch) {
      state.ladderSubMode = "ladders";
      state.ladderTopic = "all";
      state.ladderSearch = "";
      state.highlightedLadderId = ladMatch.id;
      setLens("ladder");
      return true;
    }

    // 4. Collocation Hub ID or phrase ID (hub_make / make / hub_make_g_0)
    var hubMatch = (data.collocationHubs || []).find(function (h) {
      return h.id === rid || h.verb.toLowerCase() === rid.toLowerCase() || rid.indexOf(h.id + "_") === 0;
    });
    if (hubMatch || rid === "collocation") {
      if (hubMatch) {
        state.activeHubId = hubMatch.id;
        state.selectedCollocNodeId = rid.indexOf(hubMatch.id + "_") === 0 ? rid : (hubMatch.id + "_g_0");
      }
      setLens("collocations");
      return true;
    }

    // 5. Word Family / Affix ID
    var wf = data.wordFamilies || { affixes: [], families: [] };
    var famMatch = (wf.families || []).find(function (f) {
      return f.id === rid || ("root_" + f.root) === rid || rid.indexOf(f.id + "_") === 0;
    });
    var afxMatch = (wf.affixes || []).find(function (a) { return a.id === rid; });
    if (famMatch || afxMatch || rid === "word_family" || rid === "definition") {
      if (famMatch) {
        state.activeFamilyId = famMatch.id;
        if (rid.indexOf(famMatch.id + "_") === 0) state.selectedFamilyWord = rid.slice(famMatch.id.length + 1);
      }
      setLens("families");
      return true;
    }

    // 6. Confusable ID
    var confMatch = (data.confusables || []).find(function (c) { return c.id === rid; });
    if (confMatch || rid === "confusable" || rid === "gapfill") {
      if (confMatch) {
        state.confCategory = "all";
        state.confSearch = "";
        state.highlightedConfId = confMatch.id;
      }
      setLens("confusables");
      return true;
    }

    // 7. Core Vocab type fallback ('synonym')
    if (rid === "synonym") {
      state.ladderSubMode = "ladders";
      setLens("ladder");
      return true;
    }

    setLens("graph");
    return false;
  }

  function installLegacyWrappers() {
    // Save references once
    if (!state.orig.renderVocabClusterPills && typeof global.renderVocabClusterPills === "function") {
      state.orig.renderVocabClusterPills = global.renderVocabClusterPills;
    }
    if (!state.orig.syncVocabModeUI && typeof global.syncVocabModeUI === "function") {
      state.orig.syncVocabModeUI = global.syncVocabModeUI;
    }

    // Wrap global Tab 8 functions seamlessly
    global.getFilteredVocabNodes = getFilteredNodesV4;
    global.updateVocabProgressUI = updateVocabProgressUIV4;
    global.renderVocabSvg = renderVocabSvgV4;
    global.renderVocabInspector = renderVocabInspectorV4;
    global.syncVocabFlashcardDeck = syncVocabFlashcardDeckV4;
    global.renderVocabFlashcard = renderVocabFlashcardV4;
    global.renderVocabTab = renderVocabTabV4;
    global.jumpToVocabNode = jumpToVocabNodeV4;
    global.toggleVocabMastered = function (nodeId) {
      var st = getFsrsState(nodeId);
      reviewVocabNode(nodeId, st.status === "mastered" ? 1 : 4);
    };

    // Hook flashcard mode button clicks so switching to flashcard shows Lens 1
    if (global.document) {
      global.document.querySelectorAll("[data-vocab-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (state.activeLens !== "graph") {
            setLens("graph");
          }
        });
      });
    }

    APTIS.legacy.onVocabSync = function () {
      updateVocabProgressUIV4();
      renderLensBar();
    };
  }

  function init() {
    if (state.initialized) {
      refreshDecay();
      return;
    }
    state.initialized = true;
    ensureExtraStyles();
    getHostGraph(); // enrich 150 nodes with ipaMap150
    syncMasteredBidirectional();
    ensureDomContainers();
    installLegacyWrappers();

    // Respect user mode if foundation mode is active initially: default to 'graph' or keep 'graph' accessible
    syncVocabFlashcardDeckV4();
    renderVocabTabV4();
  }

  APTIS.modules.vocab = {
    init: init,
    setLens: setLens,
    openNode: openNode,
    refreshDecay: refreshDecay
  };

  // Auto-init safely when DOM is ready
  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(window);
