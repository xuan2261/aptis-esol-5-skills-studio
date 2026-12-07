/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.5 — 4-Stage Active Recall Micro-Loop
   IIFE Classic Script -> window.APTIS.modules.vocabRecall
   Integrates non-destructively into Tab 8 (#tab-vocab) without modifying
   js/vocab_v4.js, index.html, css/foundation.css, or data/vocab_foundation.js.
   Stages per word (5 words/session, FSRS-prioritised):
     1. Audio-Visual Recognition (BrE speech -> 4 Vietnamese options + IPA)
     2. Contextual Cloze (masked example -> typing + 3 quick hints)
     3. POS / Aptis Usage Check (noun/verb/adj/adv + core_note)
     4. 1-Line Output Recall (>=4 words + target/stem + TTS replay -> FSRS 3/4)
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};
  APTIS.modules = APTIS.modules || {};

  var POS_LABELS = {
    noun: "Danh từ (noun)",
    verb: "Động từ (verb)",
    adjective: "Tính từ (adjective)",
    adverb: "Trạng từ (adverb)",
    preposition: "Giới từ (preposition)",
    conjunction: "Liên từ (conjunction)"
  };

  var POS_TIPS = {
    noun: "Danh từ thường chỉ sự vật, khái niệm, đứng sau mạo từ (a/an/the), tính từ, hoặc làm chủ/tân ngữ.",
    verb: "Động từ diễn tả hành động hoặc trạng thái, đi sau chủ ngữ (hoặc đứng đầu câu mệnh lệnh / sau to).",
    adjective: "Tính từ bổ nghĩa cho danh từ (đứng trước danh từ) hoặc đứng sau động từ nối (be, feel, seem, look).",
    adverb: "Trạng từ bổ nghĩa cho động từ, tính từ hoặc cả câu (nhiều từ có đuôi -ly như quickly, gradually).",
    preposition: "Giới từ đứng trước danh từ/cụm danh từ hoặc V-ing để chỉ thời gian, nơi chốn, quan hệ.",
    conjunction: "Liên từ dùng để nối hai từ, cụm từ hoặc hai mệnh đề."
  };

  var IRREGULAR_FORMS = {
    be: ["am", "is", "are", "was", "were", "been", "being"],
    begin: ["began", "begun", "begins", "beginning"],
    break: ["broke", "broken", "breaks", "breaking"],
    bring: ["brought", "brings", "bringing"],
    build: ["built", "builds", "building"],
    buy: ["bought", "buys", "buying"],
    catch: ["caught", "catches", "catching"],
    choose: ["chose", "chosen", "chooses", "choosing"],
    come: ["came", "comes", "coming"],
    do: ["did", "done", "does", "doing"],
    draw: ["drew", "drawn", "draws", "drawing"],
    drink: ["drank", "drunk", "drinks", "drinking"],
    drive: ["drove", "driven", "drives", "driving"],
    eat: ["ate", "eaten", "eats", "eating"],
    fall: ["fell", "fallen", "falls", "falling"],
    feel: ["felt", "feels", "feeling"],
    find: ["found", "finds", "finding"],
    fly: ["flew", "flown", "flies", "flying"],
    forget: ["forgot", "forgotten", "forgets", "forgetting"],
    get: ["got", "gotten", "gets", "getting"],
    give: ["gave", "given", "gives", "giving"],
    go: ["went", "gone", "goes", "going"],
    grow: ["grew", "grown", "grows", "growing"],
    have: ["has", "had", "having"],
    hear: ["heard", "hears", "hearing"],
    hold: ["held", "holds", "holding"],
    hurt: ["hurt", "hurts", "hurting"],
    keep: ["kept", "keeps", "keeping"],
    know: ["knew", "known", "knows", "knowing"],
    lead: ["led", "leads", "leading"],
    leave: ["left", "leaves", "leaving"],
    lend: ["lent", "lends", "lending"],
    lose: ["lost", "loses", "losing"],
    make: ["made", "makes", "making"],
    meet: ["met", "meets", "meeting"],
    overcome: ["overcame", "overcomes", "overcoming"],
    pay: ["paid", "pays", "paying"],
    put: ["puts", "putting"],
    read: ["reads", "reading"],
    ride: ["rode", "ridden", "rides", "riding"],
    rise: ["rose", "risen", "rises", "rising"],
    run: ["ran", "runs", "running"],
    say: ["said", "says", "saying"],
    see: ["saw", "seen", "sees", "seeing"],
    sell: ["sold", "sells", "selling"],
    send: ["sent", "sends", "sending"],
    sit: ["sat", "sits", "sitting"],
    sleep: ["slept", "sleeps", "sleeping"],
    speak: ["spoke", "spoken", "speaks", "speaking"],
    spend: ["spent", "spends", "spending"],
    stand: ["stood", "stands", "standing"],
    sweep: ["swept", "sweeps", "sweeping"],
    swim: ["swam", "swum", "swims", "swimming"],
    take: ["took", "taken", "takes", "taking"],
    teach: ["taught", "teaches", "teaching"],
    tell: ["told", "tells", "telling"],
    think: ["thought", "thinks", "thinking"],
    understand: ["understood", "understands", "understanding"],
    wake: ["woke", "woken", "wakes", "waking"],
    wear: ["wore", "worn", "wears", "wearing"],
    win: ["won", "wins", "winning"],
    write: ["wrote", "written", "writes", "writing"],
    good: ["better", "best"],
    bad: ["worse", "worst"],
    far: ["farther", "further", "farthest", "furthest"]
  };

  var state = {
    initialized: false,
    open: false,
    lastActiveLens: "graph",
    band: "all",          // 'all' | 'A1' | 'A2' | 'B1' | 'B2'
    topic: "all",         // 'all' | 8 topics
    productiveOnly: false,
    session: [],          // 5 word session entries
    activeIdx: 0,         // 0..4
    sessionDone: false,
    recentIds: {},        // track recently practised IDs in current browser tab
    lastVoiceTier: "system_gb",
    observer: null,
    tabObserver: null,
    injectingBtn: false,
    wrappedVocab: false,
    barDelegated: false
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegex(s) {
    return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function getVocabData() {
    return (APTIS.data && APTIS.data.vocab) || { topics: [], anchorWords: [] };
  }

  function getAnchorWords() {
    var v = getVocabData();
    return Array.isArray(v.anchorWords) ? v.anchorWords : [];
  }

  function getTopicLabel(topicId) {
    var topics = getVocabData().topics || [];
    for (var i = 0; i < topics.length; i++) {
      if (topics[i].id === topicId) return topics[i].name;
    }
    return topicId || "Chung";
  }

  function getFsrsState(wordId) {
    var cid = "voc:" + wordId;
    if (APTIS.fsrs && typeof APTIS.fsrs.getState === "function") {
      return APTIS.fsrs.getState(cid);
    }
    return { canonId: cid, status: "new", R: 0, S: 0, daysLeft: 0 };
  }

  function showToast(msg) {
    if (typeof global.showToast === "function") {
      global.showToast(msg);
      return;
    }
    var el = global.document && global.document.getElementById("studio-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(function () {
      el.classList.remove("show");
    }, 3000);
  }

  function speakBrE(text, rate, badgeEl) {
    var clean = String(text || "").trim();
    if (!clean) return;
    if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
      APTIS.audio.speakBrE(clean, {
        rate: rate || 0.92,
        badgeEl: badgeEl || (global.document && global.document.getElementById("v45-voice-badge")),
        onQuality: function (tier) {
          state.lastVoiceTier = tier;
        }
      });
    } else if (typeof global.speakEnglishWord === "function") {
      global.speakEnglishWord(clean);
    }
  }

  function voiceBadgeHtml() {
    var tier = state.lastVoiceTier;
    if (APTIS.audio && typeof APTIS.audio.getBestBrEVoice === "function") {
      tier = APTIS.audio.getBestBrEVoice().tier;
      state.lastVoiceTier = tier;
    }
    var cls = tier === "mp3" ? "is-mp3" : tier === "system_gb" ? "is-system-gb" : "is-fallback";
    var txt = tier === "mp3"
      ? "🎧 Studio BrE MP3"
      : tier === "system_gb"
        ? "🔊 System en-GB"
        : "⚠️ Giọng máy không phải BrE — bật Edge/Chrome";
    return '<span id="v45-voice-badge" class="voice-badge ' + cls + '">' + esc(txt) + "</span>";
  }

  function buildWordForms(word) {
    var w = String(word || "").trim().toLowerCase();
    var forms = [w];
    if (IRREGULAR_FORMS[w]) {
      forms = forms.concat(IRREGULAR_FORMS[w]);
    }
    // Regular English inflections
    forms.push(w + "s", w + "es", w + "ed", w + "d", w + "ing", w + "er", w + "est", w + "ly");
    if (w.endsWith("e") && w.length > 2) {
      var stemE = w.slice(0, -1);
      forms.push(stemE + "ing", stemE + "ed", stemE + "es", stemE + "er", stemE + "est");
    }
    if (w.endsWith("y") && w.length > 2) {
      var stemY = w.slice(0, -1);
      forms.push(stemY + "ies", stemY + "ied", stemY + "ier", stemY + "iest", stemY + "ily");
    }
    if (/[^aeiou][aeiou][bdgklmnprst]$/.test(w)) {
      var dbl = w + w.slice(-1);
      forms.push(dbl + "ed", dbl + "ing", dbl + "er", dbl + "est");
    }
    // Deduplicate longest first for regex alternation
    var uniq = [];
    var seen = Object.create(null);
    for (var i = 0; i < forms.length; i++) {
      if (forms[i] && !seen[forms[i]]) {
        seen[forms[i]] = true;
        uniq.push(forms[i]);
      }
    }
    uniq.sort(function (a, b) { return b.length - a.length; });
    return uniq;
  }

  function findTargetInText(text, word) {
    var src = String(text || "");
    var forms = buildWordForms(word);
    for (var i = 0; i < forms.length; i++) {
      var re = new RegExp("\\b" + escapeRegex(forms[i]) + "\\b", "i");
      var m = src.match(re);
      if (m) return m[0];
    }
    return null;
  }

  function maskExampleSentence(example, word) {
    var src = String(example || "");
    var surface = findTargetInText(src, word);
    if (!surface) {
      return { masked: src, surface: word, found: false };
    }
    var re = new RegExp("\\b" + escapeRegex(surface) + "\\b", "i");
    return {
      masked: src.replace(re, "______"),
      surface: surface,
      found: true
    };
  }

  function highlightTargetInExample(example, word) {
    var src = String(example || "");
    var surface = findTargetInText(src, word);
    if (!surface) return esc(src);
    var re = new RegExp("\\b(" + escapeRegex(surface) + ")\\b", "i");
    var m = src.match(re);
    if (!m) return esc(src);
    var idx = m.index;
    return esc(src.slice(0, idx)) + '<mark class="v45-highlight-word">' + esc(m[0]) + "</mark>" + esc(src.slice(idx + m[0].length));
  }

  function matchesTargetOrStem(sentence, word) {
    var src = String(sentence || "");
    if (!src.trim()) return false;
    if (findTargetInText(src, word)) return true;
    var clean = String(word || "").trim().toLowerCase();
    if (clean.length >= 5) {
      var stem = clean.slice(0, Math.max(4, clean.length - 2));
      var reStem = new RegExp("\\b" + escapeRegex(stem) + "[a-z]{0,5}\\b", "i");
      if (reStem.test(src)) return true;
    }
    return false;
  }

  function countWords(text) {
    var parts = String(text || "").trim().split(/\s+/).filter(Boolean);
    return parts.length;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function bumpAutopilotVocab(minutes) {
    if (!APTIS.store || typeof APTIS.store.get !== "function") return;
    try {
      var st = APTIS.store.get();
      var today = APTIS.store.todayIsoDate ? APTIS.store.todayIsoDate() : new Date().toISOString().slice(0, 10);
      var auto = Object.assign({ day: today, blocks: { ipa: 0, gram: 0, vocab: 0, output: 0 }, streak: 0, hist: {} }, st.dailyAutopilot || {});
      if (auto.day !== today) {
        auto.day = today;
        auto.blocks = { ipa: 0, gram: 0, vocab: 0, output: 0 };
      }
      auto.blocks = Object.assign({ ipa: 0, gram: 0, vocab: 0, output: 0 }, auto.blocks);
      auto.blocks.vocab = (Number(auto.blocks.vocab) || 0) + 1;
      auto.blocks.output = (Number(auto.blocks.output) || 0) + 1;
      auto.hist = Object.assign({}, auto.hist);
      auto.hist[today] = Object.assign({}, auto.blocks);
      APTIS.store.patchBranch("dailyAutopilot", auto);

      var prof = st.userProfile || {};
      var lfl = Object.assign({ day: today, lflMin: 0, skillMin: 0 }, prof.lflTracker || {});
      if (lfl.day !== today) lfl = { day: today, lflMin: 0, skillMin: 0 };
      lfl.skillMin += minutes || 1;
      APTIS.store.patchBranch("userProfile", { lflTracker: lfl });
    } catch (e) {}
  }

  // ---------------- STYLES ----------------
  function ensureStyles() {
    var doc = global.document;
    if (!doc || doc.getElementById("vocab-v45-recall-css")) return;
    var style = doc.createElement("style");
    style.id = "vocab-v45-recall-css";
    style.textContent = [
      "#vocab-v45-recall-btn.is-recall-special{border-color:#0f766e;color:#0f766e;background:#f0fdfa;}",
      "#vocab-v45-recall-btn.is-recall-special:hover{background:#ccfbf1;border-color:#0d9488;color:#115e59;}",
      "#vocab-v45-recall-btn.is-active{background:linear-gradient(135deg,#0f766e 0%,#1d4ed8 100%);border-color:#0f766e;color:#ffffff;box-shadow:0 2px 8px rgba(15,118,110,.26);}",
      ".v45-recall-panel{border:1.5px solid #99f6e4;background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%);padding:18px 20px;margin-bottom:16px;}",
      ".v45-filter-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid var(--border);margin-bottom:14px;}",
      ".v45-filter-group{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}",
      ".v45-select{padding:5px 10px;border:1px solid var(--border-strong);border-radius:999px;background:#fff;color:var(--text);font-size:12.5px;font-weight:600;cursor:pointer;}",
      ".v45-word-rail{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:14px;}",
      ".v45-rail-chip{appearance:none;border:1.5px solid var(--border-strong);background:#fff;color:var(--text-muted);border-radius:10px;padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;text-align:center;min-height:38px;transition:border-color .14s ease,background-color .14s ease;}",
      ".v45-rail-chip.is-current{border-color:var(--primary);background:var(--primary-soft);color:var(--primary-dark);box-shadow:inset 0 0 0 1px var(--primary);}",
      ".v45-rail-chip.is-done{border-color:var(--success);background:var(--success-soft);color:#065f46;}",
      ".v45-stepper{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:14px;}",
      ".v45-step-pill{padding:7px 10px;border-radius:9px;border:1px solid var(--border);background:#fff;font-size:12px;font-weight:700;color:var(--text-subtle);display:flex;align-items:center;gap:6px;}",
      ".v45-step-pill.is-active{border-color:var(--primary);background:var(--primary-soft);color:var(--primary-dark);}",
      ".v45-step-pill.is-done{border-color:#6ee7b7;background:var(--success-soft);color:#065f46;}",
      ".v45-stage-card{border:1px solid var(--border);border-radius:12px;background:#ffffff;padding:16px 18px;}",
      ".v45-audio-hero{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;margin-bottom:12px;}",
      ".v45-cloze-box{font-size:17px;line-height:1.7;font-weight:600;color:var(--text);padding:14px 16px;border-radius:10px;background:#f8fafc;border:1px solid var(--border);margin-bottom:12px;}",
      ".v45-cloze-blank{display:inline-block;min-width:86px;border-bottom:2.5px solid var(--primary);color:var(--primary);text-align:center;padding:0 6px;font-family:var(--mono);font-weight:800;}",
      ".v45-input-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;}",
      ".v45-text-input{flex:1 1 220px;padding:9px 12px;border:1.5px solid var(--border-strong);border-radius:9px;font-size:15px;font-weight:600;color:var(--text);background:#fff;}",
      ".v45-text-input:focus{outline:2px solid var(--primary);outline-offset:1px;border-color:var(--primary);}",
      ".v45-textarea{width:100%;padding:10px 12px;border:1.5px solid var(--border-strong);border-radius:10px;font-size:14.5px;line-height:1.55;color:var(--text);resize:vertical;font-family:inherit;}",
      ".v45-textarea:focus{outline:2px solid var(--primary);outline-offset:1px;border-color:var(--primary);}",
      ".v45-highlight-word{background:#fef08a;color:#713f12;padding:1px 5px;border-radius:5px;font-weight:800;}",
      ".v45-check-pills{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px;}",
      ".v45-check-pill{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--border);background:#f8fafc;color:var(--text-muted);}",
      ".v45-check-pill.is-ok{background:var(--success-soft);border-color:#6ee7b7;color:#065f46;}",
      ".v45-check-pill.is-warn{background:var(--warning-soft);border-color:#fcd34d;color:#92400e;}",
      ".v45-grade-pick{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;}",
      ".v45-summary-item{border:1px solid var(--border);border-radius:10px;background:#fff;padding:11px 13px;margin-bottom:8px;}",
      ":where(#vocab-v45-recall-btn,.v45-rail-chip,.v45-select):focus-visible{outline:3px solid #2563eb;outline-offset:2px;}",
      "@media (max-width:720px){.v45-word-rail,.v45-stepper{grid-template-columns:repeat(2,minmax(0,1fr));}}",
      "@media (prefers-reduced-motion:reduce){.v45-rail-chip,#vocab-v45-recall-btn{transition:none;}}"
    ].join("\n");
    (doc.head || doc.body).appendChild(style);
  }

  // ---------------- SESSION BUILDER ----------------
  function getFilteredPool() {
    var all = getAnchorWords();
    return all.filter(function (w) {
      if (!w || !w.id || !w.word) return false;
      if (state.band !== "all" && w.band !== state.band) return false;
      if (state.topic !== "all" && w.topic !== state.topic) return false;
      if (state.productiveOnly && !w.productive) return false;
      return true;
    });
  }

  function countDueInPool(pool) {
    var cnt = 0;
    for (var i = 0; i < pool.length; i++) {
      var s = getFsrsState(pool[i].id).status;
      if (s === "bleeding" || s === "decaying" || s === "due") cnt++;
    }
    return cnt;
  }

  function createWordEntry(item, pool) {
    // Build 3 Vietnamese distractors for Step 1
    var sameBandOthers = pool.filter(function (x) {
      return x.id !== item.id && x.vi !== item.vi && x.band === item.band;
    });
    var allOthers = getAnchorWords().filter(function (x) {
      return x.id !== item.id && x.vi !== item.vi;
    });
    var candPool = sameBandOthers.length >= 3 ? sameBandOthers : allOthers;
    var pickedDist = [];
    var usedVi = Object.create(null);
    usedVi[item.vi] = true;
    var shuffled = shuffle(candPool);
    for (var i = 0; i < shuffled.length && pickedDist.length < 3; i++) {
      if (!usedVi[shuffled[i].vi]) {
        usedVi[shuffled[i].vi] = true;
        pickedDist.push(shuffled[i]);
      }
    }
    var s1Opts = shuffle([item].concat(pickedDist)).map(function (o) {
      return { vi: o.vi, word: o.word, id: o.id };
    });
    var s1Ans = -1;
    for (var j = 0; j < s1Opts.length; j++) {
      if (s1Opts[j].id === item.id) { s1Ans = j; break; }
    }

    // Build Step 2 Cloze data + 3 quick-pick word hints
    var maskInfo = maskExampleSentence(item.example, item.word);
    var quickCands = shuffle(
      allOthers.filter(function (x) { return x.pos === item.pos; })
    ).slice(0, 2);
    if (quickCands.length < 2) {
      quickCands = shuffle(allOthers).slice(0, 2);
    }
    var s2QuickOpts = shuffle([maskInfo.surface].concat(quickCands.map(function (c) { return c.word; })));

    // Build Step 3 POS question
    var posKey = POS_LABELS[item.pos] ? item.pos : "noun";
    var basePosKeys = ["noun", "verb", "adjective", "adverb"];
    if (basePosKeys.indexOf(posKey) === -1) {
      basePosKeys = [posKey, "noun", "verb", "adjective"];
    }
    var s3Opts = basePosKeys.map(function (k) {
      return { key: k, label: POS_LABELS[k] || k };
    });
    var s3Ans = basePosKeys.indexOf(posKey);

    return {
      item: item,
      step: 1,
      s1: {
        opts: s1Opts,
        ansIdx: s1Ans,
        chosen: null,
        showWordHint: false,
        okFirstTry: false
      },
      s2: {
        masked: maskInfo.masked,
        targetSurface: maskInfo.surface,
        input: "",
        hintLevel: 0, // 0, 1 (first letter), 2 (half), 3 (3 choices)
        quickOpts: s2QuickOpts,
        checked: false,
        ok: false,
        okFirstTry: false
      },
      s3: {
        posKey: posKey,
        opts: s3Opts,
        ansIdx: s3Ans,
        chosen: null,
        okFirstTry: false
      },
      s4: {
        input: "",
        showFrame: false,
        spokeOnce: false,
        grade: 3,
        gradeTouched: false,
        saved: false,
        intervalMsg: ""
      }
    };
  }

  function startSession(opts) {
    if (opts && typeof opts === "object") {
      if (opts.band) state.band = opts.band;
      if (opts.topic) state.topic = opts.topic;
      if (typeof opts.productiveOnly === "boolean") state.productiveOnly = opts.productiveOnly;
    }

    var pool = getFilteredPool();
    if (!pool.length) {
      state.session = [];
      state.activeIdx = 0;
      state.sessionDone = false;
      render();
      return [];
    }

    var priority = { bleeding: 0, decaying: 1, due: 2, new: 3, mastered: 4 };
    var scored = pool.map(function (item) {
      var st = getFsrsState(item.id);
      var p = priority[st.status] !== undefined ? priority[st.status] : 3;
      var recentPenalty = state.recentIds[item.id] ? 1 : 0;
      return {
        item: item,
        tier: p,
        recentPenalty: recentPenalty,
        R: st.R || 0,
        prodBoost: item.productive ? 0 : 1,
        rand: Math.random()
      };
    });

    scored.sort(function (a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.tier <= 2 && a.R !== b.R) return a.R - b.R;
      if (a.recentPenalty !== b.recentPenalty) return a.recentPenalty - b.recentPenalty;
      if (a.tier === 3 && a.prodBoost !== b.prodBoost) return a.prodBoost - b.prodBoost;
      return a.rand - b.rand;
    });

    var picks = scored.slice(0, Math.min(5, scored.length)).map(function (s) {
      state.recentIds[s.item.id] = true;
      return createWordEntry(s.item, pool);
    });

    // Prevent recentIds from exhausting a small filtered pool forever
    if (Object.keys(state.recentIds).length >= Math.max(10, pool.length - 4)) {
      state.recentIds = {};
      picks.forEach(function (e) { state.recentIds[e.item.id] = true; });
    }

    state.session = picks;
    state.activeIdx = 0;
    state.sessionDone = false;
    render();
    return picks;
  }

  // ---------------- FSRS COMPLETION FOR STEP 4 ----------------
  function computeRecommendedGrade(entry) {
    var clean = entry.s1.okFirstTry && entry.s2.okFirstTry && entry.s3.okFirstTry && entry.s2.hintLevel === 0;
    return clean ? 4 : 3;
  }

  function recordStep4Fsrs(entry, grade) {
    if (!entry || !entry.item) return null;
    var g = grade === 4 ? 4 : 3;
    entry.s4.grade = g;
    var res = null;
    if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
      res = APTIS.fsrs.review("voc:" + entry.item.id, g);
    }
    entry.s4.saved = true;
    var daysMsg = res && res.intervalDays !== undefined
      ? (res.intervalDays <= 0 ? "<1 ngày" : res.intervalDays + " ngày")
      : (g === 4 ? "8 ngày" : "3 ngày");
    entry.s4.intervalMsg = "Đã ghi FSRS [" + (g === 4 ? "Dễ (4)" : "Tốt (3)") + "] · Hẹn ôn sau " + daysMsg;
    bumpAutopilotVocab(1);

    if (APTIS.modules.vocab && typeof APTIS.modules.vocab.refreshDecay === "function") {
      try {
        APTIS.modules.vocab.refreshDecay();
      } catch (e) {}
    }
    if (APTIS.modules.hub && typeof APTIS.modules.hub.renderAutopilotHero === "function") {
      try {
        APTIS.modules.hub.renderAutopilotHero();
      } catch (e) {}
    }
    showToast("🎯 " + entry.item.word + ": " + entry.s4.intervalMsg);
    return res;
  }

  // ---------------- DOM INTEGRATION WITH TAB 8 ----------------
  function ensureRecallContainer() {
    var doc = global.document;
    if (!doc) return null;
    var tabVocab = doc.getElementById("tab-vocab");
    if (!tabVocab) return null;
    var container = tabVocab.querySelector(".container") || tabVocab;
    var panel = doc.getElementById("vocab-v45-recall-panel");
    if (!panel) {
      panel = doc.createElement("section");
      panel.id = "vocab-v45-recall-panel";
      panel.className = "card v45-recall-panel";
      panel.setAttribute("aria-label", "Chuỗi 4 Bước Nhớ Sâu");
      panel.hidden = true;
      var lensBar = doc.getElementById("vocab-v4-lens-bar");
      if (lensBar && lensBar.parentNode === container) {
        container.insertBefore(panel, lensBar.nextSibling);
      } else {
        container.insertBefore(panel, container.firstChild);
      }
    }
    return panel;
  }

  function syncTab8HostVisibility() {
    var doc = global.document;
    if (!doc) return;
    var tabVocab = doc.getElementById("tab-vocab");
    if (!tabVocab) return;
    var panel = ensureRecallContainer();

    var ctrlRow = tabVocab.querySelector(".vocab-controls-row");
    var clusterPills = doc.getElementById("vocab-cluster-pills");
    var visualSplit = tabVocab.querySelector(".visual-split");
    var subview = doc.getElementById("vocab-v4-subview");

    if (state.open) {
      if (ctrlRow) ctrlRow.style.display = "none";
      if (clusterPills) clusterPills.style.display = "none";
      if (visualSplit) visualSplit.style.display = "none";
      if (subview) subview.style.display = "none";
      if (panel) {
        panel.hidden = false;
        panel.style.display = "block";
      }
    } else if (panel) {
      panel.hidden = true;
      panel.style.display = "none";
    }
    syncLensBarButton();
  }

  function syncLensBarButton() {
    var doc = global.document;
    if (!doc) return;
    var bar = doc.getElementById("vocab-v4-lens-bar");
    if (!bar) return;

    if (!bar.dataset.v45LensDelegated) {
      bar.dataset.v45LensDelegated = "1";
      bar.addEventListener("click", function (ev) {
        var target = ev.target && ev.target.closest ? ev.target.closest("[data-vocab-lens]") : null;
        if (!target) return;
        state.lastActiveLens = target.getAttribute("data-vocab-lens") || state.lastActiveLens || "graph";
        if (state.open) {
          state.open = false;
          var p = doc.getElementById("vocab-v45-recall-panel");
          if (p) {
            p.hidden = true;
            p.style.display = "none";
          }
        }
      }, true);
      bar.addEventListener("click", function (ev) {
        var target = ev.target && ev.target.closest ? ev.target.closest("[data-vocab-lens]") : null;
        if (!target) return;
        if (!bar.querySelector("#vocab-v45-recall-btn")) {
          syncLensBarButton();
        }
      }, false);
    }

    var tabVocab = doc.getElementById("tab-vocab");
    if (tabVocab && !tabVocab.dataset.v45ModeDelegated) {
      tabVocab.dataset.v45ModeDelegated = "1";
      tabVocab.addEventListener("click", function (ev) {
        var mBtn = ev.target && ev.target.closest ? ev.target.closest("[data-vocab-mode]") : null;
        if (!mBtn) return;
        state.lastActiveLens = "graph";
        if (state.open) {
          state.open = false;
          var p = doc.getElementById("vocab-v45-recall-panel");
          if (p) {
            p.hidden = true;
            p.style.display = "none";
          }
        }
      }, true);
    }

    state.injectingBtn = true;
    try {
      var curAct = bar.querySelector("[data-vocab-lens].is-active");
      if (curAct && !state.open) {
        state.lastActiveLens = curAct.getAttribute("data-vocab-lens") || state.lastActiveLens;
      }

      var btnGroup = bar.querySelector("div > div") || bar;
      var btn = doc.getElementById("vocab-v45-recall-btn");
      if (!btn) {
        btn = doc.createElement("button");
        btn.type = "button";
        btn.id = "vocab-v45-recall-btn";
        btn.className = "vocab-lens-btn is-recall-special";
        btn.textContent = "🎯 Chuỗi 4 Bước Nhớ Sâu";
        btn.addEventListener("click", function () {
          toggle();
        });
        btnGroup.appendChild(btn);
      }
      btn.classList.toggle("is-active", !!state.open);
      btn.setAttribute("aria-pressed", state.open ? "true" : "false");

      if (state.open) {
        bar.querySelectorAll("[data-vocab-lens]").forEach(function (other) {
          other.classList.remove("is-active", "active");
        });
      }
    } finally {
      state.injectingBtn = false;
    }
  }

  function attachLensBarObserver() {
    var doc = global.document;
    if (!doc) return;
    var bar = doc.getElementById("vocab-v4-lens-bar");
    if (bar && typeof global.MutationObserver === "function") {
      if (state.observer) state.observer.disconnect();
      state.observer = new global.MutationObserver(function () {
        if (state.injectingBtn) return;
        if (!bar.querySelector("#vocab-v45-recall-btn") || !bar.dataset.v45LensDelegated || state.open) {
          syncLensBarButton();
        }
      });
      state.observer.observe(bar, { childList: true });
      syncLensBarButton();
    } else if (!bar && typeof global.MutationObserver === "function") {
      var tabVocab = doc.getElementById("tab-vocab");
      if (tabVocab && !state.tabObserver) {
        state.tabObserver = new global.MutationObserver(function () {
          if (doc.getElementById("vocab-v4-lens-bar")) {
            state.tabObserver.disconnect();
            state.tabObserver = null;
            attachLensBarObserver();
          }
        });
        state.tabObserver.observe(tabVocab, { childList: true, subtree: true });
      }
    }
  }

  function hookVocabModule() {
    if (state.wrappedVocab) return;
    var vMod = APTIS.modules && APTIS.modules.vocab;
    if (!vMod) return;
    state.wrappedVocab = true;

    if (typeof vMod.setLens === "function") {
      var origSetLens = vMod.setLens;
      vMod.setLens = function (lensName) {
        if (lensName) state.lastActiveLens = lensName;
        if (state.open) {
          state.open = false;
          syncTab8HostVisibility();
        }
        var res = origSetLens.apply(this, arguments);
        attachLensBarObserver();
        syncLensBarButton();
        return res;
      };
    }

    if (typeof vMod.openNode === "function") {
      var origOpenNode = vMod.openNode;
      vMod.openNode = function () {
        if (state.open) {
          state.open = false;
          syncTab8HostVisibility();
        }
        var res = origOpenNode.apply(this, arguments);
        attachLensBarObserver();
        syncLensBarButton();
        return res;
      };
    }

    if (typeof vMod.refreshDecay === "function") {
      var origRefresh = vMod.refreshDecay;
      vMod.refreshDecay = function () {
        var res = origRefresh.apply(this, arguments);
        attachLensBarObserver();
        syncLensBarButton();
        if (state.open) syncTab8HostVisibility();
        return res;
      };
    }

    if (typeof vMod.init === "function") {
      var origInit = vMod.init;
      vMod.init = function () {
        var res = origInit.apply(this, arguments);
        attachLensBarObserver();
        syncLensBarButton();
        return res;
      };
    }
  }

  // ---------------- RENDER ----------------
  function getSentenceFrameHtml(item) {
    var frames = {
      verb: [
        "In daily life, I often " + item.word + " ...",
        "Students should " + item.word + " ... to improve their English."
      ],
      adjective: [
        "I think this " + item.word + " habit helps people every day.",
        "Our local community looks very " + item.word + " today."
      ],
      adverb: [
        "We should practise speaking English " + item.word + " every week.",
        "Good learners " + item.word + " review difficult words."
      ],
      noun: [
        "Every student needs a good " + item.word + " for daily study.",
        "In my opinion, " + item.word + " plays an important role in life."
      ]
    };
    var list = frames[item.pos] || frames.noun;
    return '<div class="explain-box" style="margin-bottom:10px;">' +
      "<strong>✨ Gợi ý khung câu mở nhanh:</strong><br>" +
      "• <em>" + esc(list[0]) + "</em><br>" +
      "• <em>" + esc(list[1]) + "</em>" +
      "</div>";
  }

  function renderStep1(entry) {
    var item = entry.item;
    var s1 = entry.s1;
    var answered = s1.chosen !== null;
    var isRight = answered && s1.chosen === s1.ansIdx;

    var html = '<div class="v45-stage-card">' +
      '<div class="v45-audio-hero">' +
      '<div>' +
      '<div style="font-size:12px;font-weight:800;color:var(--primary-dark);text-transform:uppercase;">Bước 1 / 4 · Nghe &amp; Nhận diện (Audio-Visual)</div>' +
      '<div style="font-size:14px;font-weight:600;color:var(--text);margin-top:2px;">Bấm nghe phát âm chuẩn BrE rồi chọn nghĩa tiếng Việt đúng:</div>' +
      "</div>" +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
      '<button type="button" class="btn btn-primary btn-sm" id="v45-s1-speak">🔊 Nghe BrE</button>' +
      '<button type="button" class="btn btn-sm" id="v45-s1-slow">🐢 0.75x</button>' +
      (!answered ? '<button type="button" class="btn btn-xs" id="v45-s1-peek">' + (s1.showWordHint ? "🙈 Ẩn mặt chữ" : "👁️ Xem mặt chữ") + "</button>" : "") +
      "</div></div>";

    if (s1.showWordHint && !answered) {
      html += '<div style="margin-bottom:10px;padding:8px 12px;border-radius:8px;background:#f8fafc;border:1px dashed var(--border-strong);">' +
        'Từ cần nghe: <strong style="font-size:16px;">' + esc(item.word) + '</strong> <span class="badge badge-slate">' + esc(item.pos) + "</span>" +
        "</div>";
    }

    html += '<div class="opt-list">';
    s1.opts.forEach(function (opt, oi) {
      var cls = "opt-btn";
      if (answered) {
        if (oi === s1.ansIdx) cls += " opt-correct";
        else if (oi === s1.chosen) cls += " opt-wrong";
      }
      html += '<button type="button" class="' + cls + '" data-v45-s1-opt="' + oi + '" ' + (answered ? "disabled" : "") + ">" +
        '<span class="opt-letter">' + String.fromCharCode(65 + oi) + ".</span>" +
        "<span>" + esc(opt.vi) + "</span></button>";
    });
    html += "</div>";

    if (answered) {
      html += '<div class="explain-box" style="margin-top:12px;" aria-live="polite">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">' +
        '<div><strong>' + (isRight ? "✓ Chính xác!" : "✕ Chưa đúng — Đáp án là:") + '</strong> ' +
        '<span style="font-size:17px;font-weight:800;color:var(--primary-dark);">' + esc(item.word) + "</span> " +
        '<span class="vocab-v4-ipa">' + esc(item.ipa) + "</span> " +
        '<span class="badge badge-slate">' + esc(item.pos) + "</span></div>" +
        '<button type="button" class="btn btn-xs" id="v45-s1-replay">🔊 Nghe lại</button>' +
        "</div>" +
        '<div style="font-size:13px;"><strong>Nghĩa:</strong> ' + esc(item.vi) + "</div>" +
        '<div style="font-size:12.5px;color:var(--text-muted);margin-top:3px;">💡 ' + esc(item.core_note) + "</div>" +
        "</div>" +
        '<div style="display:flex;justify-content:flex-end;margin-top:12px;">' +
        '<button type="button" class="btn btn-primary btn-sm" id="v45-next-step">Sang Bước 2: Điền Ngữ cảnh →</button>' +
        "</div>";
    }

    html += "</div>";
    return html;
  }

  function renderStep2(entry) {
    var item = entry.item;
    var s2 = entry.s2;
    var w = item.word;
    var blankHint = "______";
    if (s2.hintLevel === 1) {
      blankHint = w.charAt(0) + " " + Array(Math.max(2, w.length)).join("_") + " (" + w.length + " chữ)";
    } else if (s2.hintLevel >= 2) {
      var cut = Math.max(2, Math.ceil(w.length / 2));
      blankHint = w.slice(0, cut) + " " + Array(Math.max(2, w.length - cut + 1)).join("_") + " (" + w.length + " chữ)";
    }

    var sentenceHtml = esc(s2.masked).replace("______", '<span class="v45-cloze-blank">' + esc(blankHint) + "</span>");

    var html = '<div class="v45-stage-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
      '<div>' +
      '<div style="font-size:12px;font-weight:800;color:var(--primary-dark);text-transform:uppercase;">Bước 2 / 4 · Điền Ngữ cảnh (Cloze)</div>' +
      '<div style="font-size:13.5px;color:var(--text-muted);">Gõ lại từ tiếng Anh phù hợp vào chỗ trống (không phân biệt hoa/thường):</div>' +
      "</div>" +
      '<button type="button" class="btn btn-xs" id="v45-s2-speak-word">🔊 Nghe gợi ý từ</button>' +
      "</div>" +
      '<div class="v45-cloze-box">' + sentenceHtml + "</div>" +
      '<div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">' +
      '<strong>Nghĩa Việt:</strong> ' + esc(item.vi) + ' · <span class="badge badge-slate">' + esc(item.pos) + "</span>" +
      "</div>";

    html += '<div class="v45-input-row">' +
      '<label for="v45-s2-input" class="visually-hidden" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);">Nhập từ tiếng Anh còn thiếu</label>' +
      '<input type="text" id="v45-s2-input" class="v45-text-input" value="' + esc(s2.input) + '" placeholder="Gõ từ cần điền (vd: ' + esc(w.charAt(0)) + '...)..." autocomplete="off" autocapitalize="none" spellcheck="false" ' + (s2.checked ? "readonly" : "") + ">" +
      (!s2.checked
        ? '<button type="button" class="btn btn-primary" id="v45-s2-check">✓ Kiểm tra</button>'
        : "") +
      "</div>";

    if (!s2.checked) {
      html += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        '<button type="button" class="btn btn-xs" id="v45-s2-hint1">💡 Chữ cái đầu (' + esc(w.charAt(0).toUpperCase()) + "…)</button>" +
        '<button type="button" class="btn btn-xs" id="v45-s2-hint2">💡 Nửa đầu từ (' + esc(w.slice(0, Math.max(2, Math.ceil(w.length / 2)))) + "…)</button>" +
        '<button type="button" class="btn btn-xs" id="v45-s2-hint3">🔤 Chọn nhanh 1 trong 3 từ</button>' +
        "</div>";

      if (s2.hintLevel >= 3) {
        html += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
          '<span style="font-size:12px;font-weight:700;color:var(--text-muted);align-self:center;">Bấm để điền:</span>' +
          s2.quickOpts.map(function (qo) {
            return '<button type="button" class="pill" data-v45-s2-pick="' + esc(qo) + '">' + esc(qo) + "</button>";
          }).join("") +
          "</div>";
      }
    } else {
      html += '<div class="explain-box" style="margin-top:10px;border-left-color:' + (s2.ok ? "var(--success)" : "var(--danger)") + ';" aria-live="polite">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px;">' +
        '<strong>' + (s2.ok ? "✓ Chuẩn xác!" : "✕ Đáp án đúng: " + esc(s2.targetSurface)) + "</strong>" +
        '<button type="button" class="btn btn-xs" id="v45-s2-speak-ex">🔊 Nghe cả câu BrE</button>' +
        "</div>" +
        '<div style="font-size:13.5px;"><em>"' + esc(item.example) + '"</em></div>' +
        "</div>" +
        '<div style="display:flex;justify-content:flex-end;margin-top:12px;">' +
        '<button type="button" class="btn btn-primary btn-sm" id="v45-next-step">Sang Bước 3: Phân biệt Từ loại →</button>' +
        "</div>";
    }

    html += "</div>";
    return html;
  }

  function renderStep3(entry) {
    var item = entry.item;
    var s3 = entry.s3;
    var answered = s3.chosen !== null;
    var isRight = answered && s3.chosen === s3.ansIdx;

    var html = '<div class="v45-stage-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
      '<div>' +
      '<div style="font-size:12px;font-weight:800;color:var(--primary-dark);text-transform:uppercase;">Bước 3 / 4 · Phân biệt Từ loại (POS) &amp; Ngữ dụng Aptis</div>' +
      '<div style="font-size:14px;font-weight:600;color:var(--text);">Trong câu dưới đây, từ được tô sáng thuộc từ loại nào?</div>' +
      "</div>" +
      '<button type="button" class="btn btn-xs" id="v45-s3-speak-ex">🔊 Nghe câu</button>' +
      "</div>" +
      '<div class="v45-cloze-box" style="font-size:15.5px;">' + highlightTargetInExample(item.example, item.word) + "</div>" +
      '<div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">' +
      '<strong>' + esc(item.word) + '</strong> <span class="vocab-v4-ipa">' + esc(item.ipa) + "</span> — " + esc(item.vi) +
      "</div>";

    html += '<div class="opt-list">';
    s3.opts.forEach(function (opt, oi) {
      var cls = "opt-btn";
      if (answered) {
        if (oi === s3.ansIdx) cls += " opt-correct";
        else if (oi === s3.chosen) cls += " opt-wrong";
      }
      html += '<button type="button" class="' + cls + '" data-v45-s3-opt="' + oi + '" ' + (answered ? "disabled" : "") + ">" +
        '<span class="opt-letter">' + String.fromCharCode(65 + oi) + ".</span>" +
        "<span>" + esc(opt.label) + "</span></button>";
    });
    html += "</div>";

    if (answered) {
      html += '<div class="explain-box" style="margin-top:12px;" aria-live="polite">' +
        '<div><strong>' + (isRight ? "✓ Chính xác!" : "✕ Đáp án đúng là: " + esc(POS_LABELS[s3.posKey] || s3.posKey)) + "</strong></div>" +
        '<div style="font-size:13px;margin-top:4px;">🧩 <strong>Mẹo POS Aptis Core:</strong> ' + esc(POS_TIPS[s3.posKey] || "") + "</div>" +
        '<div style="font-size:12.5px;color:var(--text-muted);margin-top:4px;">💡 <strong>Mở rộng &amp; Bẫy thi:</strong> ' + esc(item.core_note) + "</div>" +
        "</div>" +
        '<div style="display:flex;justify-content:flex-end;margin-top:12px;">' +
        '<button type="button" class="btn btn-primary btn-sm" id="v45-next-step">Sang Bước 4: Tự đặt 1 câu →</button>' +
        "</div>";
    }

    html += "</div>";
    return html;
  }

  function evaluateStep4(sentence, word) {
    var raw = String(sentence || "").trim();
    var wc = countWords(raw);
    var hasWord = matchesTargetOrStem(raw, word);
    var hasLen = wc >= 4;
    var hasCap = /^[A-Z]/.test(raw);
    var hasPunct = /[.!?]$/.test(raw);
    return {
      raw: raw,
      wordCount: wc,
      hasWord: hasWord,
      hasLen: hasLen,
      hasCap: hasCap,
      hasPunct: hasPunct,
      isValid: hasWord && hasLen
    };
  }

  function renderStep4(entry) {
    var item = entry.item;
    var s4 = entry.s4;
    var ev = evaluateStep4(s4.input, item.word);
    var recGrade = computeRecommendedGrade(entry);
    if (!s4.saved && !s4.gradeTouched && s4.grade !== 4 && recGrade === 4) {
      s4.grade = 4;
    }

    var isLast = state.activeIdx >= state.session.length - 1;

    var html = '<div class="v45-stage-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
      '<div>' +
      '<div style="font-size:12px;font-weight:800;color:var(--primary-dark);text-transform:uppercase;">Bước 4 / 4 · Sản sinh 1 dòng (1-Line Output Recall)</div>' +
      '<div style="font-size:14px;font-weight:600;color:var(--text);">Tự đặt 1 câu tiếng Anh (≥ 4 từ) có chứa từ mục tiêu rồi bấm Nghe lại câu của bạn:</div>' +
      "</div>" +
      '<button type="button" class="btn btn-xs" id="v45-s4-frame-btn">' + (s4.showFrame ? "🙈 Ẩn khung câu" : "✨ Gợi ý khung câu") + "</button>" +
      "</div>";

    html += '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
      '<strong style="font-size:18px;color:var(--primary-dark);">' + esc(item.word) + "</strong>" +
      '<span class="vocab-v4-ipa">' + esc(item.ipa) + "</span>" +
      '<span class="badge badge-slate">' + esc(item.pos) + "</span>" +
      '<span style="font-size:13px;color:var(--text-muted);">— ' + esc(item.vi) + "</span>" +
      "</div>";

    if (s4.showFrame) {
      html += getSentenceFrameHtml(item);
    }

    html += '<label for="v45-s4-input" class="visually-hidden" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);">Viết câu tiếng Anh của bạn</label>' +
      '<textarea id="v45-s4-input" class="v45-textarea" rows="2" placeholder="Ví dụ: I try to use ' + esc(item.word) + ' in my daily speaking practice.">' + esc(s4.input) + "</textarea>";

    html += '<div class="v45-check-pills" id="v45-s4-checks">' +
      '<span id="v45-chk-word" class="v45-check-pill ' + (ev.hasWord ? "is-ok" : "") + '">' + (ev.hasWord ? "✓" : "○") + " Chứa từ / gốc \"" + esc(item.word) + "\"</span>" +
      '<span id="v45-chk-len" class="v45-check-pill ' + (ev.hasLen ? "is-ok" : "") + '">' + (ev.hasLen ? "✓" : "○") + " Độ dài: " + ev.wordCount + "/4 từ</span>" +
      '<span id="v45-chk-punct" class="v45-check-pill ' + (ev.hasCap && ev.hasPunct ? "is-ok" : "is-warn") + '">' + (ev.hasCap && ev.hasPunct ? "✓" : "💡") + " Gợi ý: viết hoa đầu &amp; dấu . ? ! cuối câu</span>" +
      "</div>";

    html += '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;">' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
      '<button type="button" class="btn btn-sm" id="v45-s4-speak-user" ' + (ev.wordCount === 0 ? "disabled" : "") + ">🔊 Nghe lại câu của bạn</button>" +
      '<div class="v45-grade-pick" role="group" aria-label="Mức FSRS">' +
      '<span style="font-size:12px;font-weight:700;color:var(--text-muted);">Mức nhớ:</span>' +
      '<button type="button" class="pill ' + (s4.grade === 3 ? "active" : "") + '" data-v45-s4-grade="3" ' + (s4.saved ? "disabled" : "") + ">3. Tốt</button>" +
      '<button type="button" class="pill ' + (s4.grade === 4 ? "active" : "") + '" data-v45-s4-grade="4" ' + (s4.saved ? "disabled" : "") + ">4. Dễ</button>" +
      "</div></div>" +
      '<button type="button" class="btn btn-success btn-sm" id="v45-s4-complete" ' + (ev.isValid ? "" : "disabled") + ">" +
      (s4.saved ? (isLast ? "🏁 Xem tổng kết 5 từ →" : "✓ Sang từ tiếp theo →") : (isLast ? "✓ Lưu FSRS &amp; Hoàn thành 5/5 →" : "✓ Lưu FSRS &amp; Sang từ tiếp theo →")) +
      "</button></div>";

    html += '<div id="v45-s4-saved-msg" class="explain-box" style="margin-top:10px;border-left-color:var(--success);' + (s4.saved ? "" : "display:none;") + '" aria-live="polite">' +
      (s4.saved ? "✅ " + esc(s4.intervalMsg) : "") +
      "</div>";

    html += "</div>";
    return html;
  }

  function renderSummary() {
    var html = '<div class="v45-stage-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
      '<div>' +
      '<span class="badge badge-green">🏁 Hoàn thành chuỗi 4 bước nhớ sâu!</span>' +
      '<h4 style="margin:6px 0 2px;font-size:17px;">Bạn vừa khóa trí nhớ &amp; sản sinh câu cho ' + state.session.length + " từ</h4>" +
      '<p style="margin:0;font-size:12.5px;color:var(--text-muted);">Mọi thẻ đều đã cập nhật lịch ôn FSRS và đồng bộ Living Decay.</p>' +
      "</div>" +
      '<button type="button" class="btn btn-primary btn-sm" id="v45-new-session-btn">🔀 Luyện bộ 5 từ mới</button>' +
      "</div>";

    state.session.forEach(function (entry, idx) {
      var item = entry.item;
      html += '<div class="v45-summary-item">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;">' +
        '<div><strong>' + (idx + 1) + ". " + esc(item.word) + '</strong> <span class="vocab-v4-ipa" style="font-size:11.5px;">' + esc(item.ipa) + "</span> — " + esc(item.vi) + "</div>" +
        '<span class="badge badge-blue">' + esc(entry.s4.intervalMsg || "Đã lưu FSRS") + "</span>" +
        "</div>" +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:13px;color:var(--text-muted);">' +
        '<span>✍️ Câu của bạn: <em>"' + esc(entry.s4.input) + '"</em></span>' +
        '<button type="button" class="btn btn-xs" data-v45-sum-speak="' + idx + '">🔊 Nghe</button>' +
        "</div></div>";
    });

    html += "</div>";
    return html;
  }

  function render() {
    var doc = global.document;
    if (!doc || !state.open) return;
    var panel = ensureRecallContainer();
    if (!panel) return;

    var pool = getFilteredPool();
    var allAnchors = getAnchorWords();
    var dueCount = countDueInPool(allAnchors);
    var prodCount = allAnchors.filter(function (a) { return !!a.productive; }).length;
    var topics = getVocabData().topics || [];

    var html = '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">🎯 Chuỗi 4 Bước Nhớ Sâu (Active Recall · ' + allAnchors.length + " từ A1–B2)</h3>" +
      '<p class="card-subtitle">Nghe BrE → Điền ngữ cảnh → Nhận diện Từ loại → Tự viết 1 câu &amp; ghi FSRS tự động</p>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<span class="badge ' + (dueCount > 0 ? "badge-amber" : "badge-green") + '">⏰ ' + dueCount + " từ đến hạn FSRS</span>" +
      voiceBadgeHtml() +
      '<button type="button" class="btn btn-xs" id="v45-close-panel">✕ Đóng</button>' +
      "</div></div>";

    html += '<div class="v45-filter-bar">' +
      '<div class="v45-filter-group">' +
      ["all", "A1", "A2", "B1", "B2"].map(function (b) {
        return '<button type="button" class="pill' + (state.band === b ? " active" : "") + '" data-v45-band="' + b + '" aria-pressed="' + (state.band === b ? "true" : "false") + '">' +
          (b === "all" ? "Tất cả Band" : b) + "</button>";
      }).join("") +
      '<button type="button" class="pill' + (state.productiveOnly ? " active" : "") + '" id="v45-prod-toggle" aria-pressed="' + (state.productiveOnly ? "true" : "false") + '">✍️ Từ Productive Nói·Viết (' + prodCount + ")</button>" +
      "</div>" +
      '<div class="v45-filter-group">' +
      '<label for="v45-topic-select" class="visually-hidden" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);">Chọn chủ đề từ vựng</label>' +
      '<select id="v45-topic-select" class="v45-select">' +
      '<option value="all"' + (state.topic === "all" ? " selected" : "") + ">8 Chủ đề (" + pool.length + " từ)</option>" +
      topics.map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (state.topic === t.id ? " selected" : "") + ">" + esc(t.name) + "</option>";
      }).join("") +
      "</select>" +
      '<button type="button" class="btn btn-primary btn-xs" id="v45-shuffle-session">🔀 Bộ 5 từ mới</button>' +
      "</div></div>";

    if (!state.session.length) {
      html += '<div class="v45-stage-card"><p style="margin:0;color:var(--text-muted);">Không có từ nào khớp bộ lọc hiện tại. Hãy thử chọn "Tất cả Band" hoặc bỏ lọc chủ đề.</p></div>';
      panel.innerHTML = html;
      bindEvents(panel);
      return;
    }

    // 5-word rail (do NOT reveal word name before Step 3/done to keep recall honest!)
    html += '<div class="v45-word-rail">';
    state.session.forEach(function (entry, idx) {
      var isCurrent = !state.sessionDone && idx === state.activeIdx;
      var isDone = entry.step >= 5 || entry.s4.saved;
      var revealLabel = isDone || entry.step >= 3;
      var label = revealLabel ? entry.item.word : ("Từ " + (idx + 1) + " (" + entry.item.band + ")");
      html += '<button type="button" class="v45-rail-chip' + (isCurrent ? " is-current" : "") + (isDone ? " is-done" : "") + '" data-v45-pick-word="' + idx + '">' +
        (isDone ? "✓ " : (idx + 1) + ". ") + esc(label) + "</button>";
    });
    html += "</div>";

    if (state.sessionDone) {
      html += renderSummary();
    } else {
      var cur = state.session[state.activeIdx] || state.session[0];
      var fSt = getFsrsState(cur.item.id);
      var statusBadge = fSt.status === "new"
        ? '<span class="badge badge-slate">🆕 Từ mới</span>'
        : fSt.status === "mastered"
          ? '<span class="badge badge-green">🟢 Đã vững (ôn lại)</span>'
          : '<span class="badge badge-amber">⏰ Đến hạn FSRS</span>';

      html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<span class="band-pill is-' + esc(cur.item.band.toLowerCase()) + '">' + esc(cur.item.band) + "</span>" +
        '<span class="badge badge-blue">' + esc(getTopicLabel(cur.item.topic)) + "</span>" +
        (cur.item.productive ? '<span class="badge badge-purple">✍️ Productive Nói·Viết</span>' : "") +
        statusBadge +
        "</div>" +
        '<span style="font-size:12px;font-weight:700;color:var(--text-muted);">Từ ' + (state.activeIdx + 1) + " / " + state.session.length + "</span>" +
        "</div>";

      var steps = [
        { num: 1, title: "1. 🔊 Nghe & Nghĩa" },
        { num: 2, title: "2. ✏️ Điền Cloze" },
        { num: 3, title: "3. 🧩 Từ loại POS" },
        { num: 4, title: "4. ✍️ Đặt 1 câu" }
      ];
      html += '<div class="v45-stepper">' +
        steps.map(function (st) {
          var cls = "v45-step-pill";
          if (cur.step === st.num) cls += " is-active";
          else if (cur.step > st.num || cur.s4.saved) cls += " is-done";
          return '<div class="' + cls + '">' + (cur.step > st.num ? "✓ " : "") + esc(st.title) + "</div>";
        }).join("") +
        "</div>";

      if (cur.step === 1) html += renderStep1(cur);
      else if (cur.step === 2) html += renderStep2(cur);
      else if (cur.step === 3) html += renderStep3(cur);
      else html += renderStep4(cur);
    }

    panel.innerHTML = html;
    bindEvents(panel);
  }

  function bindEvents(panel) {
    var closeBtn = panel.querySelector("#v45-close-panel");
    if (closeBtn) closeBtn.addEventListener("click", close);

    panel.querySelectorAll("[data-v45-band]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.band = btn.getAttribute("data-v45-band");
        startSession();
      });
    });

    var prodBtn = panel.querySelector("#v45-prod-toggle");
    if (prodBtn) prodBtn.addEventListener("click", function () {
      state.productiveOnly = !state.productiveOnly;
      startSession();
    });

    var topicSel = panel.querySelector("#v45-topic-select");
    if (topicSel) topicSel.addEventListener("change", function () {
      state.topic = topicSel.value || "all";
      startSession();
    });

    var shufBtn = panel.querySelector("#v45-shuffle-session");
    if (shufBtn) shufBtn.addEventListener("click", function () { startSession(); });

    var newSessBtn = panel.querySelector("#v45-new-session-btn");
    if (newSessBtn) newSessBtn.addEventListener("click", function () { startSession(); });

    panel.querySelectorAll("[data-v45-pick-word]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeIdx = parseInt(btn.getAttribute("data-v45-pick-word"), 10) || 0;
        state.sessionDone = false;
        render();
      });
    });

    panel.querySelectorAll("[data-v45-sum-speak]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-v45-sum-speak"), 10);
        var entry = state.session[idx];
        if (entry && entry.s4 && entry.s4.input) speakBrE(entry.s4.input, 0.92);
      });
    });

    if (state.sessionDone || !state.session.length) return;
    var cur = state.session[state.activeIdx];
    if (!cur) return;

    // Step 1 bindings
    var s1Spk = panel.querySelector("#v45-s1-speak");
    if (s1Spk) s1Spk.addEventListener("click", function () { speakBrE(cur.item.word, 0.92); });
    var s1Slow = panel.querySelector("#v45-s1-slow");
    if (s1Slow) s1Slow.addEventListener("click", function () { speakBrE(cur.item.word, 0.72); });
    var s1Rep = panel.querySelector("#v45-s1-replay");
    if (s1Rep) s1Rep.addEventListener("click", function () { speakBrE(cur.item.word, 0.92); });
    var s1Peek = panel.querySelector("#v45-s1-peek");
    if (s1Peek) s1Peek.addEventListener("click", function () {
      cur.s1.showWordHint = !cur.s1.showWordHint;
      render();
    });
    panel.querySelectorAll("[data-v45-s1-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (cur.s1.chosen !== null) return;
        var oi = parseInt(btn.getAttribute("data-v45-s1-opt"), 10);
        cur.s1.chosen = oi;
        cur.s1.okFirstTry = (oi === cur.s1.ansIdx);
        render();
      });
    });

    // Step 2 bindings
    var s2SpkW = panel.querySelector("#v45-s2-speak-word");
    if (s2SpkW) s2SpkW.addEventListener("click", function () { speakBrE(cur.item.word, 0.90); });
    var s2SpkEx = panel.querySelector("#v45-s2-speak-ex");
    if (s2SpkEx) s2SpkEx.addEventListener("click", function () { speakBrE(cur.item.example, 0.92); });

    var s2Inp = panel.querySelector("#v45-s2-input");
    function submitCloze() {
      var val = (s2Inp ? s2Inp.value : cur.s2.input || "").trim();
      cur.s2.input = val;
      var norm = val.toLowerCase();
      var ok = norm === cur.item.word.toLowerCase() || norm === cur.s2.targetSurface.toLowerCase();
      cur.s2.checked = true;
      cur.s2.ok = ok;
      cur.s2.okFirstTry = ok;
      render();
    }
    if (s2Inp) {
      s2Inp.addEventListener("input", function () {
        cur.s2.input = s2Inp.value;
      });
      s2Inp.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          if (!cur.s2.checked) submitCloze();
          else {
            cur.step = 3;
            render();
          }
        }
      });
    }
    var s2Chk = panel.querySelector("#v45-s2-check");
    if (s2Chk) s2Chk.addEventListener("click", submitCloze);

    var h1 = panel.querySelector("#v45-s2-hint1");
    if (h1) h1.addEventListener("click", function () { cur.s2.hintLevel = Math.max(cur.s2.hintLevel, 1); render(); });
    var h2 = panel.querySelector("#v45-s2-hint2");
    if (h2) h2.addEventListener("click", function () { cur.s2.hintLevel = Math.max(cur.s2.hintLevel, 2); render(); });
    var h3 = panel.querySelector("#v45-s2-hint3");
    if (h3) h3.addEventListener("click", function () { cur.s2.hintLevel = 3; render(); });

    panel.querySelectorAll("[data-v45-s2-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cur.s2.input = btn.getAttribute("data-v45-s2-pick") || "";
        var el = panel.querySelector("#v45-s2-input");
        if (el) el.value = cur.s2.input;
        submitCloze();
      });
    });

    // Step 3 bindings
    var s3Spk = panel.querySelector("#v45-s3-speak-ex");
    if (s3Spk) s3Spk.addEventListener("click", function () { speakBrE(cur.item.example, 0.92); });
    panel.querySelectorAll("[data-v45-s3-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (cur.s3.chosen !== null) return;
        var oi = parseInt(btn.getAttribute("data-v45-s3-opt"), 10);
        cur.s3.chosen = oi;
        cur.s3.okFirstTry = (oi === cur.s3.ansIdx);
        render();
      });
    });

    // Step 1->2, 2->3, 3->4 advance button
    var nextStepBtn = panel.querySelector("#v45-next-step");
    if (nextStepBtn) {
      nextStepBtn.addEventListener("click", function () {
        cur.step = Math.min(4, cur.step + 1);
        render();
        var nextInput = panel.querySelector("#v45-s2-input, #v45-s4-input");
        if (nextInput) nextInput.focus();
      });
    }

    // Step 4 bindings (live in-place DOM updates without losing textarea focus!)
    var s4FrameBtn = panel.querySelector("#v45-s4-frame-btn");
    if (s4FrameBtn) s4FrameBtn.addEventListener("click", function () {
      cur.s4.showFrame = !cur.s4.showFrame;
      render();
    });

    var s4Inp = panel.querySelector("#v45-s4-input");
    var s4SpeakBtn = panel.querySelector("#v45-s4-speak-user");
    var s4CompleteBtn = panel.querySelector("#v45-s4-complete");
    var s4SavedMsg = panel.querySelector("#v45-s4-saved-msg");

    function updateStep4LiveChecks() {
      var val = s4Inp ? s4Inp.value : cur.s4.input;
      cur.s4.input = val;
      var ev = evaluateStep4(val, cur.item.word);
      var chkWord = panel.querySelector("#v45-chk-word");
      var chkLen = panel.querySelector("#v45-chk-len");
      var chkPunct = panel.querySelector("#v45-chk-punct");
      if (chkWord) {
        chkWord.classList.toggle("is-ok", ev.hasWord);
        chkWord.textContent = (ev.hasWord ? "✓" : "○") + ' Chứa từ / gốc "' + cur.item.word + '"';
      }
      if (chkLen) {
        chkLen.classList.toggle("is-ok", ev.hasLen);
        chkLen.textContent = (ev.hasLen ? "✓" : "○") + " Độ dài: " + ev.wordCount + "/4 từ";
      }
      if (chkPunct) {
        var goodP = ev.hasCap && ev.hasPunct;
        chkPunct.classList.toggle("is-ok", goodP);
        chkPunct.classList.toggle("is-warn", !goodP);
        chkPunct.textContent = (goodP ? "✓" : "💡") + " Gợi ý: viết hoa đầu & dấu . ? ! cuối câu";
      }
      if (s4SpeakBtn) s4SpeakBtn.disabled = ev.wordCount === 0;
      if (s4CompleteBtn) s4CompleteBtn.disabled = !ev.isValid;
      return ev;
    }

    if (s4Inp) {
      s4Inp.addEventListener("input", updateStep4LiveChecks);
    }

    panel.querySelectorAll("[data-v45-s4-grade]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (cur.s4.saved) return;
        var g = parseInt(btn.getAttribute("data-v45-s4-grade"), 10) === 4 ? 4 : 3;
        cur.s4.grade = g;
        cur.s4.gradeTouched = true;
        panel.querySelectorAll("[data-v45-s4-grade]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
      });
    });

    if (s4SpeakBtn) {
      s4SpeakBtn.addEventListener("click", function () {
        var ev = updateStep4LiveChecks();
        if (!ev.raw) return;
        cur.s4.spokeOnce = true;
        speakBrE(ev.raw, 0.92);
        if (ev.isValid && !cur.s4.saved) {
          recordStep4Fsrs(cur, cur.s4.grade);
          if (s4SavedMsg) {
            s4SavedMsg.style.display = "block";
            s4SavedMsg.textContent = "✅ " + cur.s4.intervalMsg;
          }
          panel.querySelectorAll("[data-v45-s4-grade]").forEach(function (b) {
            b.disabled = true;
          });
          if (s4CompleteBtn) {
            var isLast = state.activeIdx >= state.session.length - 1;
            s4CompleteBtn.textContent = isLast ? "🏁 Xem tổng kết 5 từ →" : "✓ Sang từ tiếp theo →";
          }
          syncLensBarButton();
        }
      });
    }

    if (s4CompleteBtn) {
      s4CompleteBtn.addEventListener("click", function () {
        var ev = updateStep4LiveChecks();
        if (!ev.isValid) return;
        if (!cur.s4.saved) {
          recordStep4Fsrs(cur, cur.s4.grade);
        }
        cur.step = 5;
        if (state.activeIdx < state.session.length - 1) {
          state.activeIdx++;
        } else {
          state.sessionDone = true;
        }
        render();
      });
    }
  }

  // ---------------- PUBLIC API ----------------
  function open(opts) {
    if (!state.initialized) init();
    state.open = true;
    ensureRecallContainer();
    if (opts || !state.session.length) {
      startSession(opts);
    }
    syncTab8HostVisibility();
    render();
    var panel = global.document && global.document.getElementById("vocab-v45-recall-panel");
    if (panel && typeof panel.scrollIntoView === "function") {
      try { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }
    return true;
  }

  function close() {
    state.open = false;
    syncTab8HostVisibility();
    var doc = global.document;
    if (APTIS.modules.vocab && typeof APTIS.modules.vocab.setLens === "function") {
      APTIS.modules.vocab.setLens(state.lastActiveLens || "graph");
    } else if (doc) {
      var tabVocab = doc.getElementById("tab-vocab");
      if (tabVocab) {
        var ctrlRow = tabVocab.querySelector(".vocab-controls-row");
        var clusterPills = doc.getElementById("vocab-cluster-pills");
        var visualSplit = tabVocab.querySelector(".visual-split");
        if (ctrlRow) ctrlRow.style.display = "";
        if (clusterPills) clusterPills.style.display = "";
        if (visualSplit) visualSplit.style.display = "";
      }
    }
    return false;
  }

  function toggle(opts) {
    return state.open ? close() : open(opts);
  }

  function init() {
    if (state.initialized) {
      hookVocabModule();
      attachLensBarObserver();
      syncLensBarButton();
      return;
    }
    state.initialized = true;
    ensureStyles();
    ensureRecallContainer();
    hookVocabModule();
    attachLensBarObserver();
    syncLensBarButton();
  }

  APTIS.modules.vocabRecall = {
    init: init,
    open: open,
    close: close,
    toggle: toggle,
    startSession: startSession,
    render: render,
    getState: function () { return state; }
  };

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(window);
