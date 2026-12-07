/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.5 — Phonics X-Ray & Study Companion
   Classic IIFE Script -> window.APTIS.modules.companion
   Features:
     (A) Phonics-to-IPA X-Ray & 10-Quiz Widget auto-mounted in #ipa-studio-root
         whenever sub-tab 'rules' is active (no edits to js/ipa_studio.js).
     (B) Non-modal Split-Screen Study Companion Drawer (#study-companion-drawer)
         triggered by #btn-study-companion (or Escape), 100% offline search
         across Vocab (1,350+), Grammar (36), and IPA (44) + Exam Timer Lock.
   Exposes: APTIS.modules.companion = { open, close, toggle, search, mountPhonicsIfVisible }
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.modules = APTIS.modules || {};
  APTIS.data = APTIS.data || {};

  var STYLE_ID = "study-companion-v45-css";
  var PHONICS_BOX_ID = "ipa-phonics-xray-box";
  var DRAWER_ID = "study-companion-drawer";
  var TRIGGER_BTN_ID = "btn-study-companion";
  var IPA_ROOT_ID = "ipa-studio-root";

  var state = {
    open: false,
    activeTab: "vocab", // vocab | grammar | ipa | playbook
    query: "",
    skillFilter: "",
    wide: false,
    lastFocusedEl: null,
    // Phonics X-Ray widget state (survives #ipa-studio-root re-renders)
    phonics: {
      selectedWordId: "xr_knowledge",
      selectedSegIdx: 0,
      rulesExpanded: false,
      quizIdx: 0,
      quizAnswers: {} // { [qId]: optIndex }
    }
  };

  var indexCache = {
    vocabCount: -1,
    graphCount: -1,
    vocab: [],
    grammarCount: -1,
    grammar: [],
    ipaCount: -1,
    ipa: []
  };

  var ipaObserver = null;
  var ipaWrapped = false;
  var timerObserver = null;
  var liveTimerIdsBound = false;
  var examGuardSubscribed = false;
  var searchDebounceHandle = null;

  // ==================== UTILITIES ====================
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normText(str) {
    var s = String(str == null ? "" : str).toLowerCase().trim();
    if (typeof s.normalize === "function") {
      try {
        s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      } catch (e) {}
    }
    return s.replace(/đ/g, "d").replace(/\s+/g, " ");
  }

  function speakBrE(text, rate) {
    if (!text) return false;
    try {
      if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
        return APTIS.audio.speakBrE(text, { rate: rate || 0.92 });
      }
      if ("speechSynthesis" in global && typeof global.SpeechSynthesisUtterance === "function") {
        var u = new global.SpeechSynthesisUtterance(String(text));
        u.lang = "en-GB";
        u.rate = rate || 0.92;
        global.speechSynthesis.cancel();
        global.speechSynthesis.speak(u);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function playWordClipOrBrE(word, explicitClip) {
    var clean = String(word || "").trim();
    var clip = explicitClip || findClipForWord(clean);
    try {
      if (clip && APTIS.audio && typeof APTIS.audio.playClip === "function") {
        return APTIS.audio.playClip(clip, clean || clip);
      }
    } catch (e) {}
    return speakBrE(clean);
  }

  function findClipForWord(word) {
    var clean = String(word || "").toLowerCase().trim();
    if (!clean) return null;
    var ipaData = (APTIS.data && APTIS.data.ipa) || {};
    var manifest = (APTIS.data && APTIS.data.ipaAudioManifest) || {};
    var candidates = [];
    var phonemes = ipaData.phonemes || [];
    for (var i = 0; i < phonemes.length; i++) {
      var exs = phonemes[i].examples || [];
      for (var j = 0; j < exs.length; j++) {
        if (String(exs[j].word || "").toLowerCase() === clean && exs[j].clip) {
          candidates.push(exs[j].clip);
        }
      }
    }
    var pairs = ipaData.minimalPairs || [];
    for (var k = 0; k < pairs.length; k++) {
      if (pairs[k].a && String(pairs[k].a.word || "").toLowerCase() === clean && pairs[k].a.clip) {
        candidates.push(pairs[k].a.clip);
      }
      if (pairs[k].b && String(pairs[k].b.word || "").toLowerCase() === clean && pairs[k].b.clip) {
        candidates.push(pairs[k].b.clip);
      }
    }
    for (var m = 0; m < candidates.length; m++) {
      if (manifest[candidates[m]]) return candidates[m];
    }
    return candidates[0] || null;
  }

  function getFsrsState(canonId) {
    try {
      if (APTIS.fsrs && typeof APTIS.fsrs.getState === "function") {
        return APTIS.fsrs.getState(canonId);
      }
    } catch (e) {}
    return { canonId: canonId, status: "new", R: 0, S: 0, reps: 0 };
  }

  function reviewFsrs(canonId, grade) {
    try {
      if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
        return APTIS.fsrs.review(canonId, grade);
      }
    } catch (e) {}
    return null;
  }

  function notifyToast(msg) {
    try {
      if (typeof global.showToast === "function") {
        global.showToast(msg);
        return;
      }
      var el = global.document && global.document.getElementById("studio-toast");
      if (el) {
        el.textContent = msg;
        el.classList.add("show");
        setTimeout(function () { el.classList.remove("show"); }, 2600);
      }
    } catch (e) {}
  }

  // ==================== STYLES ====================
  function injectStyles() {
    var doc = global.document;
    if (!doc || !doc.head || doc.getElementById(STYLE_ID)) return;
    var style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      /* Phonics X-Ray Widget */
      ".phx-card{border:1.5px solid #bfdbfe;background:linear-gradient(180deg,#ffffff 0%,#f8fbff 100%);}",
      ".phx-subhead{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;}",
      ".phx-word-pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}",
      ".phx-word-pill{appearance:none;border:1.5px solid var(--border-strong,#cbd5e1);background:var(--surface,#fff);color:var(--text,#0f172a);padding:5px 10px;border-radius:999px;font-size:12.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;min-block-size:32px;}",
      ".phx-word-pill:hover{border-color:var(--primary,#1d4ed8);background:var(--primary-soft,#eff6ff);}",
      ".phx-word-pill.is-selected{background:var(--primary,#1d4ed8);border-color:var(--primary,#1d4ed8);color:#fff;}",
      ".phx-word-pill.is-done{border-color:var(--success,#059669);}",
      ".phx-stage{border:1px solid var(--border,#e2e8f0);border-radius:12px;background:var(--surface,#fff);padding:14px;margin-bottom:14px;}",
      ".phx-stage-top{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;}",
      ".phx-word-title{font-size:24px;font-weight:900;color:var(--text,#0f172a);letter-spacing:-0.3px;}",
      ".phx-word-ipa{font-family:var(--mono,monospace);font-size:15px;font-weight:700;color:var(--primary-dark,#1e3a8a);}",
      ".phx-segments-row{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;}",
      ".phx-seg-tile{appearance:none;border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 11px;min-inline-size:46px;min-block-size:54px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;transition:transform .12s ease,box-shadow .12s ease;}",
      ".phx-seg-tile:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(15,23,42,.08);}",
      ".phx-seg-tile.is-active{outline:2.5px solid var(--primary,#1d4ed8);outline-offset:2px;}",
      ".phx-seg-tile.is-silent{background:#fef2f2;border:2px dashed #dc2626;color:#b91c1c;}",
      ".phx-seg-tile.is-silent .phx-seg-letters{text-decoration:line-through;text-decoration-thickness:2px;color:#dc2626;}",
      ".phx-seg-tile.is-shift{background:#fffbeb;border-color:#f59e0b;color:#92400e;}",
      ".phx-seg-tile.is-vowel{background:#eff6ff;border-color:#93c5fd;color:#1e3a8a;}",
      ".phx-seg-tile.is-consonant{background:#f8fafc;border-color:#cbd5e1;color:#334155;}",
      ".phx-seg-letters{font-size:16px;font-weight:800;line-height:1.15;}",
      ".phx-seg-phoneme{font-family:var(--mono,monospace);font-size:11.5px;font-weight:700;}",
      ".phx-seg-note{padding:10px 12px;border-radius:9px;background:var(--surface-alt,#f8fafc);border:1px solid var(--border,#e2e8f0);font-size:13px;line-height:1.55;}",
      ".phx-legend{display:flex;flex-wrap:wrap;gap:10px;font-size:11.5px;color:var(--text-muted,#475569);margin-top:8px;}",
      ".phx-legend-dot{display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:middle;margin-right:4px;}",
      ".phx-rules-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:10px;margin-top:10px;}",
      ".phx-rule-card{border:1px solid var(--border,#e2e8f0);border-radius:10px;background:var(--surface,#fff);padding:11px 12px;display:flex;flex-direction:column;gap:5px;}",
      ".phx-quiz-box{border:1px solid #c7d2fe;border-radius:12px;background:#f8faff;padding:14px;margin-top:14px;}",
      ".phx-quiz-dots{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px;}",
      ".phx-quiz-dot{appearance:none;border:1px solid var(--border-strong,#cbd5e1);background:#fff;border-radius:7px;min-inline-size:28px;min-block-size:28px;font-size:12px;font-weight:700;cursor:pointer;}",
      ".phx-quiz-dot.is-current{background:var(--primary,#1d4ed8);border-color:var(--primary,#1d4ed8);color:#fff;}",
      ".phx-quiz-dot.is-right{background:#dcfce7;border-color:#16a34a;color:#166534;}",
      ".phx-quiz-dot.is-wrong{background:#fee2e2;border-color:#dc2626;color:#991b1b;}",

      /* Non-modal Split-Screen Study Companion Drawer */
      ".sc-drawer{position:fixed;top:0;right:0;bottom:0;width:min(450px,94vw);max-width:100vw;z-index:900;background:var(--surface,#ffffff);border-left:1.5px solid var(--border-strong,#cbd5e1);box-shadow:-10px 0 36px rgba(15,23,42,.18);display:flex;flex-direction:column;transform:translateX(102%);transition:transform .2s ease;}",
      ".sc-drawer.is-wide{width:min(620px,96vw);}",
      ".sc-drawer.is-open{transform:translateX(0);}",
      ".sc-drawer[hidden]{display:none !important;}",
      ".sc-header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 15px;background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fff;flex-shrink:0;}",
      ".sc-title{margin:0;font-size:15.5px;font-weight:800;line-height:1.25;}",
      ".sc-sub{margin:2px 0 0;font-size:11.5px;color:#bfdbfe;}",
      ".sc-head-actions{display:flex;align-items:center;gap:6px;flex-shrink:0;}",
      ".sc-icon-btn{appearance:none;border:1px solid rgba(255,255,255,.32);background:rgba(255,255,255,.14);color:#fff;border-radius:8px;min-block-size:32px;min-inline-size:32px;padding:4px 9px;font-size:12.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}",
      ".sc-icon-btn:hover{background:rgba(255,255,255,.26);}",
      ".sc-tablist{display:flex;align-items:center;gap:4px;padding:8px 12px 0;border-bottom:1px solid var(--border,#e2e8f0);background:var(--surface-alt,#f8fafc);overflow-x:auto;scrollbar-width:thin;flex-shrink:0;}",
      ".sc-tab{appearance:none;position:relative;flex:1 0 auto;border:1px solid transparent;background:transparent;color:var(--text-muted,#475569);padding:8px 10px;border-radius:8px 8px 0 0;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;min-block-size:36px;}",
      ".sc-tab:hover{color:var(--primary,#1d4ed8);background:var(--primary-soft,#eff6ff);}",
      ".sc-tab[aria-selected='true']{color:var(--primary-dark,#1e3a8a);background:#fff;}",
      ".sc-tab[aria-selected='true']::after{content:'';position:absolute;inset:auto 6px 0;border-block-end:3px solid var(--primary,#1d4ed8);}",
      ".sc-search-bar{padding:10px 12px;border-bottom:1px solid var(--border,#e2e8f0);background:#fff;display:flex;flex-direction:column;gap:6px;flex-shrink:0;}",
      ".sc-search-row{display:flex;align-items:center;gap:6px;}",
      ".sc-search-input{flex:1 1 auto;min-inline-size:0;padding:8px 11px;border:1.5px solid var(--border-strong,#cbd5e1);border-radius:9px;font-size:13.5px;background:#fff;color:var(--text,#0f172a);}",
      ".sc-search-input:focus{outline:2px solid var(--primary,#1d4ed8);outline-offset:1px;border-color:var(--primary,#1d4ed8);}",
      ".sc-body{position:relative;flex:1 1 auto;overflow-y:auto;padding:12px;background:var(--surface-alt,#f8fafc);}",
      ".sc-result-card{border:1px solid var(--border,#e2e8f0);border-radius:10px;background:#fff;padding:11px 12px;margin-bottom:9px;display:flex;flex-direction:column;gap:5px;}",
      ".sc-result-top{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px;}",
      ".sc-word{font-size:15px;font-weight:800;color:var(--text,#0f172a);}",
      ".sc-ipa{font-family:var(--mono,monospace);font-size:12.5px;font-weight:700;color:var(--primary-dark,#1e3a8a);}",
      ".sc-actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:4px;}",
      ".sc-lock-shield{position:relative;border:2px solid #fca5a5;border-radius:12px;background:linear-gradient(180deg,#fff5f5 0%,#fef2f2 100%);padding:26px 18px;text-align:center;color:#991b1b;display:flex;flex-direction:column;align-items:center;gap:10px;}",
      ".sc-lock-title{font-size:15px;font-weight:800;line-height:1.45;color:#991b1b;}",
      "@media(prefers-reduced-motion:reduce){.sc-drawer,.phx-seg-tile{transition:none;}}",
      "@media(max-width:720px){.sc-drawer{width:100vw;}}"
    ].join("\n");
    doc.head.appendChild(style);
  }

  // ==================== (A) PHONICS-TO-IPA X-RAY WIDGET IN #ipa-studio-root ====================
  function getPhonicsData() {
    var ipa = (APTIS.data && APTIS.data.ipa) || {};
    return ipa.phonicsV45 || { rules: [], xrayWords: [], quiz: [] };
  }

  function renderPhonicsBoxHtml() {
    var pv = getPhonicsData();
    var rules = pv.rules || [];
    var xrayWords = pv.xrayWords || [];
    var quiz = pv.quiz || [];
    if (!rules.length && !xrayWords.length && !quiz.length) return "";

    var selWord = null;
    for (var i = 0; i < xrayWords.length; i++) {
      if (xrayWords[i].id === state.phonics.selectedWordId) {
        selWord = xrayWords[i];
        break;
      }
    }
    if (!selWord && xrayWords.length) {
      selWord = xrayWords[0];
      state.phonics.selectedWordId = selWord.id;
    }

    // Count FSRS reviewed phonics nodes (ipa:phonics_*)
    var fsrsReviewed = 0;
    xrayWords.forEach(function (w) {
      var st = getFsrsState("ipa:phonics_" + w.id);
      if (st && st.reps > 0) fsrsReviewed++;
    });
    quiz.forEach(function (q) {
      var st = getFsrsState("ipa:phonics_" + q.id);
      if (st && st.reps > 0) fsrsReviewed++;
    });
    var totalPhonicsNodes = xrayWords.length + quiz.length;

    // 1. Word chips
    var wordPillsHtml = xrayWords.map(function (w) {
      var isSel = selWord && w.id === selWord.id;
      var fst = getFsrsState("ipa:phonics_" + w.id);
      var done = fst && fst.reps > 0 && fst.status !== "bleeding";
      return (
        '<button type="button" class="phx-word-pill ' + (isSel ? "is-selected" : "") + " " + (done ? "is-done" : "") + '" data-phx-word="' + esc(w.id) + '" aria-pressed="' + (isSel ? "true" : "false") + '">' +
        (done ? "✓ " : "") + esc(w.word) +
        "</button>"
      );
    }).join("");

    // 2. Active X-Ray stage
    var stageHtml = "";
    if (selWord) {
      var segs = selWord.segments || [];
      var segIdx = Math.max(0, Math.min(segs.length - 1, state.phonics.selectedSegIdx || 0));
      var activeSeg = segs[segIdx] || null;
      var matchRule = rules.find(function (r) { return r.id === selWord.ruleRef; });
      var wordFs = getFsrsState("ipa:phonics_" + selWord.id);

      var segTilesHtml = segs.map(function (seg, idx) {
        var kind = seg.kind || "consonant";
        var activeCls = idx === segIdx ? "is-active" : "";
        return (
          '<button type="button" class="phx-seg-tile is-' + esc(kind) + " " + activeCls + '" data-phx-seg="' + idx + '" aria-pressed="' + (idx === segIdx ? "true" : "false") + '">' +
          '<span class="phx-seg-letters">' + esc(seg.letters) + "</span>" +
          '<span class="phx-seg-phoneme">' + esc(seg.phoneme) + "</span>" +
          "</button>"
        );
      }).join("");

      stageHtml =
        '<div class="phx-stage">' +
        '<div class="phx-stage-top">' +
        '<div>' +
        '<div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:10px;">' +
        '<span class="phx-word-title">' + esc(selWord.word) + "</span>" +
        '<span class="phx-word-ipa">' + esc(selWord.ipa) + "</span>" +
        '<span class="badge badge-slate">' + esc(selWord.vi) + "</span>" +
        "</div>" +
        (matchRule ? '<div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Quy tắc liên quan: <strong>' + esc(matchRule.title) + "</strong></div>" : "") +
        "</div>" +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
        '<button type="button" class="btn btn-primary btn-sm" data-phx-speak="' + esc(selWord.word) + '">🔊 Nghe BrE</button>' +
        '<button type="button" class="btn btn-sm ' + (wordFs.reps > 0 ? "btn-success" : "") + '" data-phx-mark="' + esc(selWord.id) + '">' + (wordFs.reps > 0 ? "✓ Đã ghi FSRS" : "✓ Đã hiểu từ này") + "</button>" +
        "</div>" +
        "</div>" +
        '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Bấm vào từng cụm chữ để soi X-Quang cách đọc (màu đỏ = chữ/phụ âm câm):</div>' +
        '<div class="phx-segments-row">' + segTilesHtml + "</div>" +
        (activeSeg
          ? '<div class="phx-seg-note"><strong>Cụm "' + esc(activeSeg.letters) + '" → ' + esc(activeSeg.phoneme) + ':</strong> ' + esc(activeSeg.note_vi) + "</div>"
          : "") +
        '<div class="phx-legend">' +
        '<span><span class="phx-legend-dot" style="background:#fef2f2;border:1.5px dashed #dc2626;"></span>Chữ/phụ âm câm (Silent)</span>' +
        '<span><span class="phx-legend-dot" style="background:#fffbeb;border:1.5px solid #f59e0b;"></span>Biến âm / BrE đặc trưng (Shift)</span>' +
        '<span><span class="phx-legend-dot" style="background:#eff6ff;border:1.5px solid #93c5fd;"></span>Nguyên âm (Vowel)</span>' +
        '<span><span class="phx-legend-dot" style="background:#f8fafc;border:1.5px solid #cbd5e1;"></span>Phụ âm (Consonant)</span>' +
        "</div>" +
        "</div>";
    }

    // 3. 10 Phonics Rules Grid (collapsible <details> default open for instant visibility)
    var rulesHtml =
      '<details ' + (state.phonics.rulesExpanded ? "open" : "") + ' id="phx-rules-details" style="margin-top:8px;">' +
      '<summary style="cursor:pointer;font-size:14px;font-weight:800;color:var(--primary-dark,#1e3a8a);padding:6px 0;">📐 10 Quy tắc Phonics-to-IPA BrE (Giải mã ~80% mặt chữ tiếng Anh)</summary>' +
      '<div class="phx-rules-grid">' +
      rules.map(function (r) {
        var exBtns = (r.examples || []).map(function (ex) {
          return '<button type="button" class="btn btn-xs" data-phx-speak="' + esc(ex.word) + '">🔊 ' + esc(ex.word) + " " + esc(ex.ipa) + "</button>";
        }).join("");
        return (
          '<div class="phx-rule-card">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13px;color:var(--primary-dark,#1e3a8a);">' + esc(r.title) + "</strong>" +
          '<span class="badge badge-blue" style="font-family:var(--mono,monospace);">' + esc(r.badge) + "</span>" +
          "</div>" +
          '<div style="font-size:12px;font-weight:700;color:var(--accent,#0f766e);">' + esc(r.pattern) + " → " + esc(r.ipa_output) + "</div>" +
          '<div style="font-size:12px;color:var(--text,#0f172a);">' + esc(r.rule_vi) + "</div>" +
          '<div style="font-size:11.5px;color:#b45309;background:#fffbeb;padding:5px 7px;border-radius:6px;border:1px solid #fde68a;">⚠️ ' + esc(r.trap_vi) + "</div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:2px;">' + exBtns + "</div>" +
          "</div>"
        );
      }).join("") +
      "</div>" +
      "</details>";

    // 4. 10-question Phonics Quiz
    var qIdx = quiz.length ? (state.phonics.quizIdx % quiz.length) : 0;
    var qItem = quiz[qIdx] || null;
    var qPicked = qItem ? state.phonics.quizAnswers[qItem.id] : undefined;
    var quizDotsHtml = quiz.map(function (q, idx) {
      var ans = state.phonics.quizAnswers[q.id];
      var cls = "phx-quiz-dot";
      if (idx === qIdx) cls += " is-current";
      else if (ans !== undefined) cls += (ans === q.answer ? " is-right" : " is-wrong");
      return '<button type="button" class="' + cls + '" data-phx-qjump="' + idx + '">' + (idx + 1) + "</button>";
    }).join("");

    var quizCorrectCount = quiz.filter(function (q) {
      return state.phonics.quizAnswers[q.id] === q.answer;
    }).length;
    var quizAnsweredCount = quiz.filter(function (q) {
      return state.phonics.quizAnswers[q.id] !== undefined;
    }).length;

    var quizHtml = qItem
      ? '<div class="phx-quiz-box">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
        '<div><strong>⚡ Quiz Giải Mã Mặt Chữ → IPA BrE (' + (qIdx + 1) + "/" + quiz.length + ")</strong>" +
        (quizAnsweredCount ? ' <span class="badge badge-slate">Đúng ' + quizCorrectCount + "/" + quizAnsweredCount + "</span>" : "") +
        "</div>" +
        '<button type="button" class="btn btn-xs" data-phx-speak="' + esc(qItem.word) + '">🔊 Nghe từ "' + esc(qItem.word) + '"</button>' +
        "</div>" +
        '<div class="phx-quiz-dots">' + quizDotsHtml + "</div>" +
        '<div style="margin-bottom:6px;font-size:15px;font-weight:800;">Từ: <span style="color:var(--primary-dark,#1e3a8a);font-size:17px;">' + esc(qItem.word) + "</span></div>" +
        '<div style="margin-bottom:10px;font-size:12.5px;color:var(--text-muted,#475569);">💡 Gợi ý: ' + esc(qItem.hint_vi) + "</div>" +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        (qItem.options || []).map(function (opt, oi) {
          var cls = "btn btn-sm";
          if (qPicked !== undefined) {
            if (oi === qItem.answer) cls += " btn-success";
            else if (oi === qPicked) cls += " is-wrong";
          }
          return '<button type="button" class="' + cls + '" style="font-family:var(--mono,monospace);font-size:13.5px;" data-phx-qopt="' + oi + '">' + esc(opt) + "</button>";
        }).join("") +
        "</div>" +
        (qPicked !== undefined
          ? '<div class="ipa-info-row" style="margin-top:10px;border-color:' + (qPicked === qItem.answer ? "#a7f3d0" : "#fecaca") + ";background:" + (qPicked === qItem.answer ? "#ecfdf5" : "#fef2f2") + ';">' +
            "<strong>" + (qPicked === qItem.answer ? "✓ Chính xác! Đã ghi FSRS Good." : "✗ Chưa đúng — Đã xếp ôn lại FSRS.") + "</strong> " +
            esc(qItem.explain_vi) +
            ' <button type="button" class="btn btn-xs btn-primary" id="phx-quiz-next-btn" style="margin-left:8px;">Câu tiếp →</button>' +
            "</div>"
          : "") +
        "</div>"
      : "";

    return (
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h3 class="card-title">🔡 Giải Mã Mặt Chữ → IPA (Phonics X-Ray &amp; Quiz)</h3>' +
      '<p class="card-subtitle">Soi 15 từ hay viết-một-đằng-đọc-một-nẻo · Highlight đỏ phụ âm câm · 10 quy tắc giải mã 80% mặt chữ BrE</p>' +
      "</div>" +
      '<span class="badge badge-green">' + fsrsReviewed + " / " + totalPhonicsNodes + " mục đã ôn FSRS</span>" +
      "</div>" +
      '<div class="phx-word-pills">' + wordPillsHtml + "</div>" +
      stageHtml +
      rulesHtml +
      quizHtml
    );
  }

  function wirePhonicsEvents(box) {
    var pv = getPhonicsData();
    var xrayWords = pv.xrayWords || [];
    var quiz = pv.quiz || [];

    box.querySelectorAll("[data-phx-word]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wid = btn.getAttribute("data-phx-word");
        state.phonics.selectedWordId = wid;
        state.phonics.selectedSegIdx = 0;
        var wObj = xrayWords.find(function (w) { return w.id === wid; });
        rerenderPhonicsBox(box);
        if (wObj) playWordClipOrBrE(wObj.word);
      });
    });

    box.querySelectorAll("[data-phx-seg]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.phonics.selectedSegIdx = parseInt(btn.getAttribute("data-phx-seg"), 10) || 0;
        rerenderPhonicsBox(box);
      });
    });

    box.querySelectorAll("[data-phx-speak]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        playWordClipOrBrE(btn.getAttribute("data-phx-speak"));
      });
    });

    box.querySelectorAll("[data-phx-mark]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wid = btn.getAttribute("data-phx-mark");
        reviewFsrs("ipa:phonics_" + wid, 3);
        try {
          if (APTIS.modules && APTIS.modules.hub && typeof APTIS.modules.hub.renderAutopilotHero === "function") {
            APTIS.modules.hub.renderAutopilotHero();
          }
        } catch (e) {}
        rerenderPhonicsBox(box);
      });
    });

    var rulesDetails = box.querySelector("#phx-rules-details");
    if (rulesDetails) {
      rulesDetails.addEventListener("toggle", function () {
        state.phonics.rulesExpanded = !!rulesDetails.open;
      });
    }

    box.querySelectorAll("[data-phx-qjump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.phonics.quizIdx = parseInt(btn.getAttribute("data-phx-qjump"), 10) || 0;
        rerenderPhonicsBox(box);
      });
    });

    box.querySelectorAll("[data-phx-qopt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qIdx = quiz.length ? (state.phonics.quizIdx % quiz.length) : 0;
        var qItem = quiz[qIdx];
        if (!qItem) return;
        var optIdx = parseInt(btn.getAttribute("data-phx-qopt"), 10);
        state.phonics.quizAnswers[qItem.id] = optIdx;
        var ok = optIdx === qItem.answer;
        reviewFsrs("ipa:phonics_" + qItem.id, ok ? 3 : 1);
        try {
          if (APTIS.modules && APTIS.modules.hub && typeof APTIS.modules.hub.renderAutopilotHero === "function") {
            APTIS.modules.hub.renderAutopilotHero();
          }
        } catch (e) {}
        rerenderPhonicsBox(box);
      });
    });

    var nextBtn = box.querySelector("#phx-quiz-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        state.phonics.quizIdx = (state.phonics.quizIdx + 1) % Math.max(1, quiz.length);
        rerenderPhonicsBox(box);
      });
    }
  }

  function rerenderPhonicsBox(box) {
    if (!box) return;
    box.innerHTML = renderPhonicsBoxHtml();
    wirePhonicsEvents(box);
  }

  function isRulesSubtabActive(root) {
    if (!root) return false;
    var btn = root.querySelector('[data-ipa-subtab="rules"]');
    if (!btn) return false;
    if (btn.classList.contains("active") || btn.getAttribute("aria-selected") === "true") {
      return true;
    }
    return !!root.querySelector('[role="tabpanel"][aria-labelledby="ipa-tab-rules"]');
  }

  function attachIpaObserver(root) {
    if (!root || ipaObserver || typeof global.MutationObserver !== "function") return;
    var scheduled = false;
    ipaObserver = new global.MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      setTimeout(function () {
        scheduled = false;
        mountPhonicsIfVisible();
      }, 10);
    });
    ipaObserver.observe(root, { childList: true });
  }

  function wrapIpaModule() {
    if (ipaWrapped || !APTIS.modules || !APTIS.modules.ipa) return;
    ipaWrapped = true;
    var ipaMod = APTIS.modules.ipa;
    if (typeof ipaMod.mount === "function") {
      var origMount = ipaMod.mount;
      ipaMod.mount = function () {
        var r = origMount.apply(this, arguments);
        mountPhonicsIfVisible();
        return r;
      };
    }
    if (typeof ipaMod.openNode === "function") {
      var origOpen = ipaMod.openNode;
      ipaMod.openNode = function () {
        var r = origOpen.apply(this, arguments);
        mountPhonicsIfVisible();
        return r;
      };
    }
  }

  function mountPhonicsIfVisible() {
    var doc = global.document;
    if (!doc) return false;
    injectStyles();
    wrapIpaModule();

    var root = doc.getElementById(IPA_ROOT_ID);
    if (!root) return false;
    attachIpaObserver(root);

    if (!isRulesSubtabActive(root)) {
      var stray = root.querySelector("#" + PHONICS_BOX_ID);
      if (stray && stray.parentNode) stray.parentNode.removeChild(stray);
      return false;
    }

    var existing = root.querySelector("#" + PHONICS_BOX_ID);
    if (existing) return true;

    var html = renderPhonicsBoxHtml();
    if (!html) return false;

    var box = doc.createElement("div");
    box.id = PHONICS_BOX_ID;
    box.className = "card phx-card";
    box.style.marginTop = "14px";
    box.innerHTML = html;

    var panel = root.querySelector('[role="tabpanel"]') || root;
    if (panel.children && panel.children.length >= 2) {
      panel.insertBefore(box, panel.children[1]);
    } else {
      panel.appendChild(box);
    }
    wirePhonicsEvents(box);
    return true;
  }

  // ==================== (B) OFFLINE SEARCH INDEXES (VOCAB 1350+ / GRAMMAR 36 / IPA 44) ====================
  function getVocabIndex() {
    var vData = (APTIS.data && APTIS.data.vocab) || {};
    var anchors = Array.isArray(vData.anchorWords) ? vData.anchorWords : [];
    var ipaMap150 = vData.ipaMap150 || {};
    var graphNodes = [];
    try {
      if (typeof VOCAB_GRAPH_DATA !== "undefined" && VOCAB_GRAPH_DATA && Array.isArray(VOCAB_GRAPH_DATA.nodes)) {
        graphNodes = VOCAB_GRAPH_DATA.nodes;
      } else if (global.VOCAB_GRAPH_DATA && Array.isArray(global.VOCAB_GRAPH_DATA.nodes)) {
        graphNodes = global.VOCAB_GRAPH_DATA.nodes;
      }
    } catch (e) {}

    if (indexCache.vocabCount === anchors.length && indexCache.graphCount === graphNodes.length && indexCache.vocab.length > 0) {
      return indexCache.vocab;
    }

    var list = [];
    var seen = {};
    for (var i = 0; i < graphNodes.length; i++) {
      var gn = graphNodes[i];
      if (!gn || !gn.id || seen[gn.id]) continue;
      seen[gn.id] = true;
      var wordStr = gn.word || gn.label || gn.id;
      var ipaStr = gn.ipa || ipaMap150[gn.id] || "";
      list.push({
        kind: "vocab",
        id: gn.id,
        word: wordStr,
        ipa: ipaStr,
        band: gn.band || "B2",
        pos: gn.pos || "collocation",
        topic: gn.cluster || "",
        vi: gn.vi || "",
        example: gn.example || "",
        note: gn.upgrade_from ? ("Nâng cấp từ: " + gn.upgrade_from) : "",
        _normWord: normText(wordStr),
        _normAll: normText([wordStr, ipaStr, gn.vi, gn.example, gn.band, gn.cluster, gn.upgrade_from, gn.id].join(" "))
      });
    }

    for (var j = 0; j < anchors.length; j++) {
      var aw = anchors[j];
      if (!aw || !aw.id || seen[aw.id]) continue;
      seen[aw.id] = true;
      list.push({
        kind: "vocab",
        id: aw.id,
        word: aw.word || "",
        ipa: aw.ipa || "",
        band: aw.band || "A1",
        pos: aw.pos || "",
        topic: aw.topic || "",
        vi: aw.vi || "",
        example: aw.example || "",
        note: aw.core_note || "",
        _normWord: normText(aw.word),
        _normAll: normText([aw.word, aw.ipa, aw.vi, aw.example, aw.band, aw.topic, aw.core_note, aw.id].join(" "))
      });
    }

    indexCache.vocabCount = anchors.length;
    indexCache.graphCount = graphNodes.length;
    indexCache.vocab = list;
    return list;
  }

  function getGrammarIndex() {
    var gData = (APTIS.data && APTIS.data.grammar) || {};
    var nodes = Array.isArray(gData.nodes) ? gData.nodes : [];
    if (indexCache.grammarCount === nodes.length && indexCache.grammar.length > 0) {
      return indexCache.grammar;
    }
    var list = nodes.map(function (n) {
      var ex = (n.examples && n.examples[0]) || null;
      return {
        kind: "grammar",
        id: n.id,
        tier: n.tier,
        cefr: n.cefr || "A1",
        title: n.title_vi || n.short_label || n.id,
        formula: n.formula || "",
        pitfall: n.vn_pitfall || "",
        exampleEn: ex ? ex.en : "",
        exampleVi: ex ? ex.vi : "",
        unlocks: Array.isArray(n.unlocks_aptis) ? n.unlocks_aptis.join(" · ") : "",
        _normTitle: normText((n.id || "") + " " + (n.title_vi || "") + " " + (n.short_label || "")),
        _normAll: normText([n.id, n.cefr, n.short_label, n.title_vi, n.formula, n.vn_pitfall, ex ? ex.en : "", ex ? ex.vi : ""].join(" "))
      };
    });
    indexCache.grammarCount = nodes.length;
    indexCache.grammar = list;
    return list;
  }

  function getIpaIndex() {
    var ipaData = (APTIS.data && APTIS.data.ipa) || {};
    var phonemes = Array.isArray(ipaData.phonemes) ? ipaData.phonemes : [];
    if (indexCache.ipaCount === phonemes.length && indexCache.ipa.length > 0) {
      return indexCache.ipa;
    }
    var list = phonemes.map(function (p) {
      var exWords = (p.examples || []).map(function (e) { return e.word + " " + e.vi; }).join(" ");
      return {
        kind: "ipa",
        id: p.id,
        ipa: p.ipa || "",
        name_vi: p.name_vi || "",
        priority: p.priority || "P1",
        category: p.category || "",
        voiced: !!p.voiced,
        articulation_vi: p.articulation_vi || "",
        tactile_vi: p.tactile_vi || "",
        vn_trap: p.vn_trap || "",
        clip: p.clip || "",
        examples: p.examples || [],
        _normSymbol: normText((p.ipa || "") + " " + (p.name_vi || "")),
        _normAll: normText([p.id, p.ipa, p.name_vi, p.priority, p.category, p.articulation_vi, p.tactile_vi, p.vn_trap, exWords].join(" "))
      };
    });
    indexCache.ipaCount = phonemes.length;
    indexCache.ipa = list;
    return list;
  }

  function filterAndRank(items, query, primaryKey) {
    var nq = normText(query);
    if (!nq) return items.slice();
    var tokens = nq.split(" ").filter(Boolean);
    var scored = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var hay = it._normAll || "";
      var matched = true;
      for (var t = 0; t < tokens.length; t++) {
        if (hay.indexOf(tokens[t]) === -1) {
          matched = false;
          break;
        }
      }
      if (!matched) continue;
      var prim = it[primaryKey] || "";
      var score = 1;
      if (prim === nq) score = 100;
      else if (prim.indexOf(nq) === 0) score = 60;
      else if (prim.indexOf(nq) !== -1) score = 30;
      scored.push({ item: it, score: score, idx: i });
    }
    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    });
    return scored.map(function (s) { return s.item; });
  }

  function getPlaybookIndex(ignoreSkillFilter) {
    var rawList = null;
    try {
      if (APTIS.modules && APTIS.modules.playbook && typeof APTIS.modules.playbook.getSearchIndex === "function") {
        var modRes = APTIS.modules.playbook.getSearchIndex();
        if (Array.isArray(modRes) && modRes.length > 0) {
          rawList = modRes;
        }
      }
    } catch (e) {}

    var list = [];
    if (rawList) {
      for (var i = 0; i < rawList.length; i++) {
        var r = rawList[i];
        if (!r || typeof r !== "object") continue;
        var skillVal = String(r.skill || r.category || "").toLowerCase();
        var skillsArr = Array.isArray(r.skills)
          ? r.skills.map(function (s) { return String(s || "").toLowerCase(); })
          : (skillVal ? [skillVal] : []);
        var titleStr = String(r.title || r.label || r.trigger || r.name || "");
        var line2Str = String(r.line2 || r.summary || r.doNow || r.ruleShort || r.chant || r.subtitle || r.answer || "");
        var line3Str = String(r.line3 || r.example || r.example1Line || r.stem || r.warning || r.antiTrap || "");
        var badgeStr = String(r.badge || r.part || r.tag || r.kind || (skillVal ? skillVal.toUpperCase() : "v5.0"));
        var ttsStr = String(r.ttsText || r.speakText || r.en || "");
        var cidStr = String(r.canonId || r.id || "");
        list.push({
          kind: "playbook",
          canonId: cidStr,
          skill: skillVal,
          skills: skillsArr,
          badge: badgeStr,
          title: titleStr,
          line2: line2Str,
          line3: line3Str,
          ttsText: ttsStr,
          _normTitle: normText(r._normTitle || [titleStr, skillVal, badgeStr].join(" ")),
          _normAll: normText(r._normAll || [cidStr, skillVal, skillsArr.join(" "), badgeStr, titleStr, line2Str, line3Str, ttsStr, r.keywords || ""].join(" "))
        });
      }
    } else {
      var eh = (APTIS.data && APTIS.data.examHacks) || {};
      var hacks = Array.isArray(eh.tacticalHacks) ? eh.tacticalHacks : [];
      hacks.forEach(function (h) {
        var cid = (APTIS.id && typeof APTIS.id.canon === "function") ? APTIS.id.canon("hack", h.id) : ("hack:" + h.id);
        var sk = String(h.skill || "").toLowerCase();
        var badge = (sk ? sk.toUpperCase() : "MẸO") + (h.part ? " · " + h.part : "");
        var title = (h.icon ? h.icon + " " : "⚡ ") + (h.title || h.id || "");
        var l2 = (h.whenSee ? "Khi thấy: " + h.whenSee + " → " : "") + (h.doNow || "");
        var l3 = h.example1Line ? ("VD: " + h.example1Line) : (h.exceptionNote || "");
        list.push({
          kind: "playbook",
          canonId: cid,
          skill: sk,
          skills: sk ? [sk] : [],
          badge: badge,
          title: title,
          line2: l2,
          line3: l3,
          ttsText: h.example1Line || "",
          _normTitle: normText(title + " " + sk + " " + badge),
          _normAll: normText([cid, sk, badge, title, l2, l3, h.exceptionNote || ""].join(" "))
        });
      });

      var mns = Array.isArray(eh.mnemonics) ? eh.mnemonics : [];
      mns.forEach(function (m) {
        var cid = (APTIS.id && typeof APTIS.id.canon === "function") ? APTIS.id.canon("hack", m.id) : ("hack:" + m.id);
        var cat = String(m.category || "").toLowerCase();
        var skList = cat === "ipa" ? ["speaking", "listening"] : cat === "grammar" ? ["core", "writing", "speaking"] : (cat ? [cat] : []);
        var badge = "🎵 Thần chú · " + (cat ? cat.toUpperCase() : "v5");
        var title = m.title || m.id || "";
        var l2 = m.chant || "";
        var l3 = m.warning || "";
        list.push({
          kind: "playbook",
          canonId: cid,
          skill: cat,
          skills: skList,
          badge: badge,
          title: title,
          line2: l2,
          line3: l3,
          ttsText: "",
          _normTitle: normText(title + " " + cat),
          _normAll: normText([cid, cat, badge, title, l2, l3].join(" "))
        });
      });

      var sr = eh.speakingRescue || {};
      (Array.isArray(sr.fillers) ? sr.fillers : []).forEach(function (f) {
        var title = f.en || "";
        var l2 = (f.vi || "") + (f.buySec ? " (mua ~" + f.buySec + "s)" : "");
        list.push({
          kind: "playbook",
          canonId: "hack:hack_speak_no_silence",
          skill: "speaking",
          skills: ["speaking"],
          badge: "🎙️ Filler · " + (f.tag || "Speaking"),
          title: title,
          line2: l2,
          line3: "",
          ttsText: f.en || "",
          _normTitle: normText(title + " " + (f.tag || "")),
          _normAll: normText(["speaking filler", f.tag || "", title, l2].join(" "))
        });
      });
      (Array.isArray(sr.paraphrasePatterns) ? sr.paraphrasePatterns : []).forEach(function (p) {
        var title = (p.name || "") + (p.formula ? " (" + p.formula + ")" : "");
        var l2 = p.ex || "";
        list.push({
          kind: "playbook",
          canonId: "hack:hack_speak_paraphrase",
          skill: "speaking",
          skills: ["speaking"],
          badge: "🛟 Paraphrase",
          title: title,
          line2: l2,
          line3: "",
          ttsText: p.ex || "",
          _normTitle: normText(title),
          _normAll: normText(["speaking paraphrase", title, l2].join(" "))
        });
      });

      var dk = (APTIS.data && APTIS.data.digitizedKeys) || {};
      (Array.isArray(dk.coreTriggers) ? dk.coreTriggers : []).forEach(function (k) {
        var title = (k.trigger || "") + (k.ruleShort ? " → " + k.ruleShort : "");
        var l2 = (k.stem || "") + (k.answer ? " ✓ " + k.answer : "");
        var l3 = k.antiTrap || k.mnemonic || "";
        var tts = k.stem && k.answer ? String(k.stem).replace(/___/g, k.answer) : "";
        list.push({
          kind: "playbook",
          canonId: k.id || "",
          skill: "core",
          skills: ["core"],
          badge: "🔑 Core · " + (k.category || k.cefr || ""),
          title: title,
          line2: l2,
          line3: l3,
          ttsText: tts,
          _normTitle: normText(title + " " + (k.answer || "")),
          _normAll: normText([k.id, "core", k.category, k.cefr, title, l2, l3, k.mnemonic].join(" "))
        });
      });
      (Array.isArray(dk.r2Chains) ? dk.r2Chains : []).forEach(function (r2) {
        list.push({
          kind: "playbook",
          canonId: r2.id || "",
          skill: "reading",
          skills: ["reading"],
          badge: "🔗 Reading P2",
          title: r2.title || "",
          line2: r2.storyMantraVi || "",
          line3: r2.givenFirst || "",
          ttsText: r2.givenFirst || "",
          _normTitle: normText("reading p2 " + (r2.title || "")),
          _normAll: normText([r2.id, "reading p2", r2.title, r2.storyMantraVi, r2.givenFirst].join(" "))
        });
      });
      (Array.isArray(dk.r3Matrices) ? dk.r3Matrices : []).forEach(function (r3) {
        var ess = (r3.personas || []).map(function (p) { return p.essenceVi; }).filter(Boolean).join(" · ");
        list.push({
          kind: "playbook",
          canonId: r3.id || "",
          skill: "reading",
          skills: ["reading"],
          badge: "🔍 Reading P3",
          title: r3.title || "",
          line2: ess,
          line3: "",
          ttsText: "",
          _normTitle: normText("reading p3 " + (r3.title || "")),
          _normAll: normText([r3.id, "reading p3", r3.title, ess].join(" "))
        });
      });
      (Array.isArray(dk.r4AnchorPairs) ? dk.r4AnchorPairs : []).forEach(function (r4) {
        var d8 = r4.distractor8 ? ("Diệt #8 (" + r4.distractor8.trapType + "): " + r4.distractor8.killMantraVi) : "";
        list.push({
          kind: "playbook",
          canonId: r4.id || "",
          skill: "reading",
          skills: ["reading"],
          badge: "🎯 Reading P4",
          title: r4.title || "",
          line2: d8,
          line3: "",
          ttsText: "",
          _normTitle: normText("reading p4 " + (r4.title || "")),
          _normAll: normText([r4.id, "reading p4", r4.title, d8].join(" "))
        });
      });
      (Array.isArray(dk.listeningSignals) ? dk.listeningSignals : []).forEach(function (ls) {
        var title = (ls.mnemonic || ls.trapType || "") + (ls.answer ? " → " + ls.answer : "");
        var l2 = ls.question || "";
        var l3 = ls.paraphraseOrLogic || "";
        list.push({
          kind: "playbook",
          canonId: ls.id || "",
          skill: "listening",
          skills: ["listening"],
          badge: "🎧 Listening " + (ls.part || ""),
          title: title,
          line2: l2,
          line3: l3,
          ttsText: ls.question || "",
          _normTitle: normText("listening " + (ls.part || "") + " " + title),
          _normAll: normText([ls.id, "listening", ls.part, ls.trapType, title, l2, l3].join(" "))
        });
      });

      var sf = (APTIS.data && APTIS.data.standardForms) || {};
      (Array.isArray(sf.forms) ? sf.forms : []).forEach(function (f) {
        var fSk = String(f.skill || "").toLowerCase();
        var tierKey = f.tiers && f.tiers.B2 ? "B2" : "C1";
        var sample = (f.tiers && f.tiers[tierKey] && f.tiers[tierKey].filledSample) || "";
        var l2 = (f.frameworkRef ? f.frameworkRef + " · " : "") + (f.limits ? (f.limits.minWords + "–" + f.limits.maxWords + " từ") : "");
        list.push({
          kind: "playbook",
          canonId: "form:" + f.id + ":" + tierKey,
          skill: fSk,
          skills: fSk ? [fSk] : [],
          badge: "📋 Form " + (fSk ? fSk.toUpperCase() : "") + " " + (f.part || ""),
          title: f.titleVi || f.id,
          line2: l2,
          line3: sample ? sample.slice(0, 110) + (sample.length > 110 ? "…" : "") : "",
          ttsText: sample,
          _normTitle: normText((f.titleVi || "") + " " + fSk + " " + (f.part || "")),
          _normAll: normText([f.id, fSk, f.part, f.titleVi, f.frameworkRef, sample].join(" "))
        });
      });
      (Array.isArray(sf.ideaBank) ? sf.ideaBank : []).forEach(function (idea) {
        var title = "💡 " + (idea.titleVi || idea.id) + " (" + (idea.titleEn || "") + ")";
        var l2 = (idea.phrasesB1B2 || []).join(" · ");
        var l3 = idea.speaking10s || idea.writingFormalB2 || "";
        list.push({
          kind: "playbook",
          canonId: "form:S4_STORY:B2",
          skill: "speaking",
          skills: ["speaking", "writing"],
          badge: "💡 12 Ý Vạn Năng",
          title: title,
          line2: l2,
          line3: l3,
          ttsText: idea.speaking10s || idea.writingFormalB2 || "",
          _normTitle: normText(title + " " + l2),
          _normAll: normText([idea.id, "speaking writing y van nang", title, l2, l3, idea.writingInformal || "", idea.fitGood || ""].join(" "))
        });
      });
      (Array.isArray(sf.coreFunctions11) ? sf.coreFunctions11 : []).forEach(function (fn) {
        list.push({
          kind: "playbook",
          canonId: "form:S4_STORY:B2",
          skill: "speaking",
          skills: ["speaking"],
          badge: "💬 Cụm §259 · " + (fn.labelVi || ""),
          title: fn.b2 || "",
          line2: fn.c1 ? ("C1: " + fn.c1) : "",
          line3: "",
          ttsText: fn.b2 || "",
          _normTitle: normText((fn.labelVi || "") + " " + (fn.b2 || "")),
          _normAll: normText(["speaking 259", fn.labelVi, fn.b2, fn.c1].join(" "))
        });
      });

      var ckStore = (APTIS.store && typeof APTIS.store.get === "function") ? APTIS.store.get().customKeys : null;
      var ckDecks = ckStore && Array.isArray(ckStore.decks) ? ckStore.decks : [];
      ckDecks.forEach(function (dkObj) {
        if (!dkObj || !Array.isArray(dkObj.items)) return;
        var dt = String(dkObj.type || "").toLowerCase();
        var dSk = dt.indexOf("listen") !== -1 ? "listening" : dt.indexOf("read") !== -1 ? "reading" : dt.indexOf("core") !== -1 ? "core" : "";
        dkObj.items.forEach(function (it) {
          if (!it) return;
          var cid = "ckey:" + dkObj.deckId + "_" + (it.iid || "");
          list.push({
            kind: "playbook",
            canonId: cid,
            skill: dSk,
            skills: dSk ? [dSk] : [],
            badge: "📥 Custom · " + (dkObj.title || dkObj.deckId),
            title: it.q || "",
            line2: (it.a ? "✓ " + it.a : "") + (it.m ? " · " + it.m : ""),
            line3: it.t ? ("Bẫy: " + it.t) : "",
            ttsText: it.a || "",
            _normTitle: normText((it.q || "") + " " + (it.a || "")),
            _normAll: normText([cid, dkObj.title, dSk, it.q, it.a, it.m, it.t].join(" "))
          });
        });
      });
    }

    if (ignoreSkillFilter || !state.skillFilter) return list;
    var sfNorm = normText(state.skillFilter);
    return list.filter(function (item) {
      if (item.skill && normText(item.skill) === sfNorm) return true;
      if (Array.isArray(item.skills)) {
        for (var j = 0; j < item.skills.length; j++) {
          if (normText(item.skills[j]) === sfNorm) return true;
        }
      }
      return false;
    });
  }

  function filterAndRank(items, query, primaryKey) {
    var nq = normText(query);
    if (!nq) return items.slice();
    var tokens = nq.split(" ").filter(Boolean);
    var scored = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var hay = it._normAll || "";
      var matched = true;
      for (var t = 0; t < tokens.length; t++) {
        if (hay.indexOf(tokens[t]) === -1) {
          matched = false;
          break;
        }
      }
      if (!matched) continue;
      var prim = it[primaryKey] || "";
      var score = 1;
      if (prim === nq) score = 100;
      else if (prim.indexOf(nq) === 0) score = 60;
      else if (prim.indexOf(nq) !== -1) score = 30;
      scored.push({ item: it, score: score, idx: i });
    }
    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    });
    return scored.map(function (s) { return s.item; });
  }

  function runSearch(query, optionalTab) {
    if (query !== undefined && query !== null) {
      state.query = String(query);
    }
    if (optionalTab === "vocab" || optionalTab === "grammar" || optionalTab === "ipa" || optionalTab === "playbook") {
      if (optionalTab !== "playbook") state.skillFilter = "";
      state.activeTab = optionalTab;
    }

    var vocabRes = filterAndRank(getVocabIndex(), state.query, "_normWord");
    var gramRes = filterAndRank(getGrammarIndex(), state.query, "_normTitle");
    var ipaRes = filterAndRank(getIpaIndex(), state.query, "_normSymbol");
    var pbRes = filterAndRank(getPlaybookIndex(false), state.query, "_normTitle");

    return {
      query: state.query,
      activeTab: state.activeTab,
      skillFilter: state.skillFilter,
      locked: !!isAnyExamTimerRunning(),
      vocab: vocabRes,
      grammar: gramRes,
      ipa: ipaRes,
      playbook: pbRes,
      total: vocabRes.length + gramRes.length + ipaRes.length + pbRes.length
    };
  }

  // ==================== EXAM TIMER LOCK ====================
  function isAnyExamTimerRunning() {
    if (APTIS.examGuard && typeof APTIS.examGuard.isLocked === "function") {
      if (!APTIS.examGuard.isLocked()) return null;
      return (typeof APTIS.examGuard.getLockReason === "function" && APTIS.examGuard.getLockReason()) || "exam-guard";
    }
    var doc = global.document;
    if (!doc) return null;
    var ids = ["core-timer-toggle", "reading-timer-toggle", "listening-timer-toggle"];
    for (var i = 0; i < ids.length; i++) {
      var el = doc.getElementById(ids[i]);
      if (!el) continue;
      var txt = String(el.textContent || "").trim();
      if (
        txt.indexOf("Tạm dừng") !== -1 ||
        /tạm dừng/i.test(txt) ||
        el.classList.contains("active") ||
        el.classList.contains("is-active") ||
        el.classList.contains("running") ||
        el.classList.contains("is-running") ||
        el.getAttribute("aria-pressed") === "true"
      ) {
        return ids[i];
      }
    }
    return null;
  }

  function ensureExamGuardSubscription() {
    if (examGuardSubscribed) return;
    if (APTIS.examGuard && typeof APTIS.examGuard.subscribe === "function") {
      examGuardSubscribed = true;
      APTIS.examGuard.subscribe(function () {
        if (state.open) renderDrawerContent();
      });
    }
  }

  function bindTimerWatchers() {
    ensureExamGuardSubscription();
    var doc = global.document;
    if (!doc || liveTimerIdsBound) return;
    liveTimerIdsBound = true;

    var timerIds = ["core-timer-toggle", "reading-timer-toggle", "listening-timer-toggle"];
    if (typeof global.MutationObserver === "function") {
      timerObserver = new global.MutationObserver(function () {
        if (state.open) renderDrawerContent();
      });
      timerIds.forEach(function (id) {
        var el = doc.getElementById(id);
        if (el) {
          timerObserver.observe(el, {
            childList: true,
            characterData: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["class", "aria-pressed"]
          });
        }
      });
    }

    doc.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("#core-timer-toggle, #reading-timer-toggle, #listening-timer-toggle, #core-timer-reset, #reading-timer-reset, #listening-timer-reset") : null;
      if (t && state.open) {
        setTimeout(function () {
          renderDrawerContent();
        }, 0);
      }
    });
  }

  // ==================== DEEP NAVIGATION FROM DRAWER ====================
  function navigateFromCompanion(canonId) {
    try {
      if (APTIS.modules && APTIS.modules.hub && typeof APTIS.modules.hub.navigateToNode === "function") {
        APTIS.modules.hub.navigateToNode(canonId);
      } else {
        var parts = String(canonId || "").split(":");
        var ns = parts[0];
        var raw = parts.slice(1).join(":");
        if (typeof global.switchTab === "function") {
          global.switchTab(ns === "gram" ? "grammar" : ns === "voc" ? "vocab" : (ns === "hack" || ns === "key" || ns === "ckey" || ns === "form") ? "playbook" : ns);
        }
        if (ns === "voc" && APTIS.modules.vocab && typeof APTIS.modules.vocab.openNode === "function") {
          APTIS.modules.vocab.openNode(raw);
        } else if (ns === "gram" && APTIS.modules.grammar && typeof APTIS.modules.grammar.openNode === "function") {
          APTIS.modules.grammar.openNode(raw);
        } else if (ns === "ipa" && APTIS.modules.ipa && typeof APTIS.modules.ipa.openNode === "function") {
          APTIS.modules.ipa.openNode(raw);
        } else if ((ns === "hack" || ns === "key" || ns === "ckey" || ns === "form") && APTIS.modules.playbook && typeof APTIS.modules.playbook.openItem === "function") {
          APTIS.modules.playbook.openItem(canonId);
        }
      }
      if (global.innerWidth && global.innerWidth <= 860) {
        close();
      } else {
        notifyToast("↗ Đã mở mục tương ứng ở màn hình chính bên trái.");
      }
    } catch (e) {}
  }

  // ==================== DRAWER RENDER & WIRING ====================
  function ensureDrawerElement() {
    var doc = global.document;
    if (!doc || !doc.body) return null;
    injectStyles();
    ensureFallbackTriggerButton();

    var drawer = doc.getElementById(DRAWER_ID);
    if (!drawer) {
      drawer = doc.createElement("aside");
      drawer.id = DRAWER_ID;
      drawer.className = "sc-drawer";
      drawer.setAttribute("role", "region");
      drawer.setAttribute("aria-label", "Ngăn kéo Tra cứu Nhanh Study Companion");
      drawer.hidden = true;
      doc.body.appendChild(drawer);
    }
    return drawer;
  }

  function ensureFallbackTriggerButton() {
    var doc = global.document;
    if (!doc) return null;
    var btn = doc.getElementById(TRIGGER_BTN_ID);
    if (!btn && doc.readyState !== "loading") {
      var actions = doc.querySelector(".topbar-actions");
      if (actions) {
        btn = doc.createElement("button");
        btn.type = "button";
        btn.id = TRIGGER_BTN_ID;
        btn.className = "topbar-btn";
        btn.setAttribute("data-companion-auto", "1");
        btn.setAttribute("aria-controls", DRAWER_ID);
        btn.setAttribute("aria-expanded", state.open ? "true" : "false");
        btn.textContent = "📖 Tra nhanh";
        var pdfBtn = doc.getElementById("btn-pdf-v28");
        if (pdfBtn && pdfBtn.parentNode === actions) {
          actions.insertBefore(btn, pdfBtn);
        } else {
          actions.appendChild(btn);
        }
      }
    }
    if (btn) {
      btn.setAttribute("aria-controls", DRAWER_ID);
      btn.setAttribute("aria-expanded", state.open ? "true" : "false");
    }
    return btn;
  }

  function formatCountVi(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function renderDrawerShell() {
    var drawer = ensureDrawerElement();
    if (!drawer) return null;
    if (drawer.dataset.scShellBuilt === "1") return drawer;

    var vTotal = getVocabIndex().length;
    var gTotal = getGrammarIndex().length;
    var iTotal = getIpaIndex().length;
    var vLabel = vTotal >= 1350 ? "Từ vựng (1.350+)" : ("Từ vựng (" + formatCountVi(vTotal) + ")");

    drawer.innerHTML =
      '<div class="sc-header">' +
      '<div>' +
      '<h2 class="sc-title">📖 Tra Cứu Nhanh (Split-Screen)</h2>' +
      '<p class="sc-sub">Không che trang trái · Tra Từ vựng · Ngữ pháp · Nghe MP3 BrE 100% offline</p>' +
      "</div>" +
      '<div class="sc-head-actions">' +
      '<button type="button" class="sc-icon-btn" id="sc-width-btn" aria-label="Đổi độ rộng ngăn kéo" title="Mở rộng / Thu gọn">◧</button>' +
      '<button type="button" class="sc-icon-btn" id="sc-close-btn" aria-label="Đóng Tra nhanh (Esc)">✕ Đóng</button>' +
      "</div>" +
      "</div>" +
      '<div class="sc-tablist" role="tablist" aria-label="Nhóm dữ liệu tra cứu">' +
      '<button type="button" role="tab" class="sc-tab" id="sc-tab-vocab" data-sc-tab="vocab" aria-selected="true" tabindex="0">' + esc(vLabel) + "</button>" +
      '<button type="button" role="tab" class="sc-tab" id="sc-tab-grammar" data-sc-tab="grammar" aria-selected="false" tabindex="-1">Ngữ pháp (' + gTotal + ")</button>" +
      '<button type="button" role="tab" class="sc-tab" id="sc-tab-ipa" data-sc-tab="ipa" aria-selected="false" tabindex="-1">IPA (' + iTotal + ")</button>" +
      '<button type="button" role="tab" class="sc-tab" id="sc-tab-playbook" data-sc-tab="playbook" aria-selected="false" tabindex="-1">⚡ Mẹo/Form</button>' +
      "</div>" +
      '<div class="sc-search-bar" id="sc-search-bar">' +
      '<label for="companion-search-input" class="visually-hidden">Tìm kiếm từ vựng, ngữ pháp, âm IPA hoặc Mẹo/Form</label>' +
      '<div class="sc-search-row">' +
      '<input type="search" id="companion-search-input" class="sc-search-input" value="' + esc(state.query) + '" placeholder="Gõ từ tiếng Anh, nghĩa Việt, mẹo, form, G2-06 hoặc /əʊ/..." autocomplete="off" />' +
      '<button type="button" class="btn btn-sm" id="sc-clear-btn" aria-label="Xóa từ khóa">Xóa</button>' +
      "</div>" +
      '<div id="sc-count-status" aria-live="polite" style="font-size:11.5px;color:var(--text-muted,#475569);font-weight:600;"></div>' +
      "</div>" +
      '<div class="sc-body" id="sc-body">' +
      '<div id="sc-lock-view" hidden></div>' +
      '<div id="sc-results-view" role="tabpanel" aria-labelledby="sc-tab-vocab"></div>' +
      "</div>";

    drawer.dataset.scShellBuilt = "1";
    wireDrawerShellEvents(drawer);
    return drawer;
  }

  function renderResultsHtml(res) {
    var tab = state.activeTab;
    var maxShow = 45;

    if (tab === "vocab") {
      var list = res.vocab;
      if (!list.length) {
        return '<div class="sc-result-card" style="text-align:center;color:var(--text-muted);">Không tìm thấy từ vựng nào khớp "<strong>' + esc(state.query) + '</strong>".</div>';
      }
      var sliced = list.slice(0, maxShow);
      var html = sliced.map(function (it) {
        var bandCls = "is-" + String(it.band || "a1").toLowerCase().replace(/[^a-z0-9]/g, "");
        return (
          '<div class="sc-result-card">' +
          '<div class="sc-result-top">' +
          '<div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:6px;">' +
          '<span class="sc-word">' + esc(it.word) + "</span>" +
          (it.ipa ? '<span class="sc-ipa">' + esc(it.ipa) + "</span>" : "") +
          "</div>" +
          '<div style="display:flex;align-items:center;gap:4px;">' +
          '<span class="band-pill ' + esc(bandCls) + '">' + esc(it.band) + "</span>" +
          (it.pos ? '<span class="badge badge-slate">' + esc(it.pos) + "</span>" : "") +
          "</div>" +
          "</div>" +
          '<div style="font-size:13px;font-weight:600;color:var(--text);">' + esc(it.vi) + "</div>" +
          (it.example ? '<div style="font-size:12px;color:var(--text-muted);font-style:italic;">"' + esc(it.example) + '"</div>' : "") +
          (it.note ? '<div style="font-size:11.5px;color:#0f766e;">💡 ' + esc(it.note) + "</div>" : "") +
          '<div class="sc-actions">' +
          '<button type="button" class="btn btn-xs" data-sc-speak="' + esc(it.word) + '">🔊 Nghe</button>' +
          '<button type="button" class="btn btn-xs btn-primary" data-sc-jump="voc:' + esc(it.id) + '">↗ Mở tab</button>' +
          "</div>" +
          "</div>"
        );
      }).join("");
      if (list.length > maxShow) {
        html += '<div style="text-align:center;font-size:12px;color:var(--text-muted);padding:6px 0;">Đang hiện ' + maxShow + " / " + formatCountVi(list.length) + " kết quả — gõ thêm ký tự để lọc chi tiết hơn.</div>";
      }
      return html;
    }

    if (tab === "grammar") {
      var gList = res.grammar;
      if (!gList.length) {
        return '<div class="sc-result-card" style="text-align:center;color:var(--text-muted);">Không tìm thấy điểm ngữ pháp nào khớp "<strong>' + esc(state.query) + '</strong>".</div>';
      }
      return gList.map(function (g) {
        return (
          '<div class="sc-result-card">' +
          '<div class="sc-result-top">' +
          '<span class="sc-word">' + esc(g.id) + " · " + esc(g.title) + "</span>" +
          '<span class="badge badge-blue">' + esc(g.cefr) + "</span>" +
          "</div>" +
          (g.formula ? '<div style="font-family:var(--mono,monospace);font-size:12px;background:#eff6ff;color:#1e3a8a;padding:6px 8px;border-radius:7px;border:1px solid #bfdbfe;">' + esc(g.formula) + "</div>" : "") +
          (g.pitfall ? '<div style="font-size:12px;color:#991b1b;background:#fef2f2;padding:6px 8px;border-radius:7px;border:1px solid #fecaca;">⚠️ <strong>Bẫy Việt–Anh:</strong> ' + esc(g.pitfall) + "</div>" : "") +
          (g.exampleEn ? '<div style="font-size:12px;color:var(--text-muted);"><strong>VD:</strong> ' + esc(g.exampleEn) + (g.exampleVi ? " — " + esc(g.exampleVi) : "") + "</div>" : "") +
          '<div class="sc-actions">' +
          (g.exampleEn ? '<button type="button" class="btn btn-xs" data-sc-speak="' + esc(g.exampleEn) + '">🔊 Nghe ví dụ</button>' : "") +
          '<button type="button" class="btn btn-xs btn-primary" data-sc-jump="gram:' + esc(g.id) + '">↗ Mở tab</button>' +
          "</div>" +
          "</div>"
        );
      }).join("");
    }

    if (tab === "playbook") {
      var pList = res.playbook;
      var filterBanner = state.skillFilter
        ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;margin-bottom:9px;border-radius:8px;background:#eff6ff;border:1px solid #bfdbfe;font-size:12px;color:#1e3a8a;">' +
          '<span>🎯 Đang lọc: <strong>' + esc(state.skillFilter.toUpperCase()) + "</strong> (" + formatCountVi(pList.length) + " mục)</span>" +
          '<button type="button" class="btn btn-xs" id="sc-clear-skill-btn">✕ Bỏ lọc kỹ năng</button>' +
          "</div>"
        : "";
      if (!pList.length) {
        return filterBanner + '<div class="sc-result-card" style="text-align:center;color:var(--text-muted);">Không tìm thấy Mẹo / Key / Form nào khớp' + (state.query ? (' "<strong>' + esc(state.query) + '</strong>"') : "") + ".</div>";
      }
      var pSliced = pList.slice(0, maxShow);
      var pHtml = filterBanner + pSliced.map(function (it) {
        return (
          '<div class="sc-result-card">' +
          '<div class="sc-result-top">' +
          '<span class="sc-word" style="font-size:13.5px;">' + esc(it.title) + "</span>" +
          '<span class="badge badge-blue">' + esc(it.badge) + "</span>" +
          "</div>" +
          (it.line2 ? '<div style="font-size:12.5px;color:var(--text);">' + esc(it.line2) + "</div>" : "") +
          (it.line3 ? '<div style="font-size:11.5px;color:var(--text-muted);">' + esc(it.line3) + "</div>" : "") +
          '<div class="sc-actions">' +
          (it.ttsText ? '<button type="button" class="btn btn-xs" data-sc-speak="' + esc(it.ttsText) + '">🔊 Nghe</button>' : "") +
          (it.canonId ? '<button type="button" class="btn btn-xs btn-primary" data-sc-jump="' + esc(it.canonId) + '">↗ Mở Xưởng</button>' : "") +
          "</div>" +
          "</div>"
        );
      }).join("");
      if (pList.length > maxShow) {
        pHtml += '<div style="text-align:center;font-size:12px;color:var(--text-muted);padding:6px 0;">Đang hiện ' + maxShow + " / " + formatCountVi(pList.length) + " kết quả — gõ thêm từ khóa để lọc nhanh hơn.</div>";
      }
      return pHtml;
    }

    // Tab 3: IPA (44)
    var iList = res.ipa;
    if (!iList.length) {
      return '<div class="sc-result-card" style="text-align:center;color:var(--text-muted);">Không tìm thấy âm IPA nào khớp "<strong>' + esc(state.query) + '</strong>".</div>';
    }
    return iList.map(function (p) {
      var primaryWord = (p.examples && p.examples[0] && p.examples[0].word) || p.ipa;
      var exChips = (p.examples || []).map(function (ex) {
        return '<button type="button" class="btn btn-xs" data-sc-clip="' + esc(ex.clip || p.clip) + '" data-sc-word="' + esc(ex.word) + '">🔊 ' + esc(ex.word) + " " + esc(ex.ipa) + "</button>";
      }).join("");
      return (
        '<div class="sc-result-card">' +
        '<div class="sc-result-top">' +
        '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">' +
        '<span style="font-size:20px;font-weight:900;color:var(--primary-dark,#1e3a8a);">' + esc(p.ipa) + "</span>" +
        '<span class="sc-word" style="font-size:13.5px;">' + esc(p.name_vi) + "</span>" +
        "</div>" +
        '<span class="badge ' + (p.priority === "P0" ? "badge-red" : p.priority === "P1" ? "badge-amber" : "badge-slate") + '">' + esc(p.priority) + "</span>" +
        "</div>" +
        (p.articulation_vi ? '<div style="font-size:12px;color:var(--text);"><strong>👄 Khẩu hình:</strong> ' + esc(p.articulation_vi) + "</div>" : "") +
        (p.tactile_vi ? '<div style="font-size:12px;color:var(--text-muted);">' + esc(p.tactile_vi) + "</div>" : "") +
        (p.vn_trap ? '<div style="font-size:11.5px;color:#991b1b;">⚠️ ' + esc(p.vn_trap) + "</div>" : "") +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:2px;">' + exChips + "</div>" +
        '<div class="sc-actions">' +
        '<button type="button" class="btn btn-xs" data-sc-clip="' + esc(p.clip) + '" data-sc-word="' + esc(primaryWord) + '">🔊 Nghe âm BrE</button>' +
        '<button type="button" class="btn btn-xs btn-primary" data-sc-jump="ipa:' + esc(p.id) + '">↗ Mở tab</button>' +
        "</div>" +
        "</div>"
      );
    }).join("");
  }

  function renderDrawerContent() {
    var drawer = renderDrawerShell();
    if (!drawer) return;

    drawer.classList.toggle("is-wide", !!state.wide);

    // Refresh tab counts dynamically (supports vocab_ngsl_v45 loading after script init)
    var vTotal = getVocabIndex().length;
    var gTotal = getGrammarIndex().length;
    var iTotal = getIpaIndex().length;
    var pTotal = getPlaybookIndex(true).length;
    var vTabBtn = drawer.querySelector("#sc-tab-vocab");
    var gTabBtn = drawer.querySelector("#sc-tab-grammar");
    var iTabBtn = drawer.querySelector("#sc-tab-ipa");
    if (vTabBtn) vTabBtn.textContent = vTotal >= 1350 ? "Từ vựng (1.350+)" : ("Từ vựng (" + formatCountVi(vTotal) + ")");
    if (gTabBtn) gTabBtn.textContent = "Ngữ pháp (" + gTotal + ")";
    if (iTabBtn) iTabBtn.textContent = "IPA (" + iTotal + ")";

    drawer.querySelectorAll("[data-sc-tab]").forEach(function (btn) {
      var isSel = btn.getAttribute("data-sc-tab") === state.activeTab;
      btn.setAttribute("aria-selected", isSel ? "true" : "false");
      btn.setAttribute("tabindex", isSel ? "0" : "-1");
    });

    var res = runSearch(state.query, state.activeTab);
    var searchBar = drawer.querySelector("#sc-search-bar");
    var lockView = drawer.querySelector("#sc-lock-view");
    var resultsView = drawer.querySelector("#sc-results-view");
    var countStatus = drawer.querySelector("#sc-count-status");
    var searchInput = drawer.querySelector("#companion-search-input");

    if (searchInput && searchInput.value !== state.query) {
      searchInput.value = state.query;
    }

    if (res.locked) {
      if (searchBar) searchBar.hidden = true;
      if (resultsView) {
        resultsView.hidden = true;
        resultsView.innerHTML = "";
      }
      if (lockView) {
        lockView.hidden = false;
        lockView.innerHTML =
          '<div class="sc-lock-shield" role="alert">' +
          '<div style="font-size:32px;" aria-hidden="true">🔒</div>' +
          '<div class="sc-lock-title">🔒 Đang bấm giờ phòng thi — Tra nhanh tạm khóa để bảo đảm kết quả thi thử trung thực</div>' +
          '<div style="font-size:12.5px;color:#7f1d1d;">Hãy bấm <strong>Tạm dừng</strong> / <strong>Đặt lại</strong> đồng hồ phòng thi (hoặc <strong>🔓 Thoát Phòng thi</strong>) để mở khóa tra cứu, hoặc bấm <strong>Đóng</strong> ngăn kéo này.</div>' +
          '<button type="button" class="btn btn-sm" id="sc-lock-close-btn">✕ Đóng ngăn kéo</button>' +
          "</div>";
        var lcBtn = lockView.querySelector("#sc-lock-close-btn");
        if (lcBtn) lcBtn.addEventListener("click", close);
      }
      return;
    }

    if (searchBar) searchBar.hidden = false;
    if (lockView) {
      lockView.hidden = true;
      lockView.innerHTML = "";
    }
    if (resultsView) {
      resultsView.hidden = false;
      resultsView.setAttribute("aria-labelledby", "sc-tab-" + state.activeTab);
      resultsView.innerHTML = renderResultsHtml(res);
    }

    if (countStatus) {
      var activeLen = state.activeTab === "vocab"
        ? res.vocab.length
        : state.activeTab === "grammar"
          ? res.grammar.length
          : state.activeTab === "ipa"
            ? res.ipa.length
            : res.playbook.length;
      countStatus.textContent = state.query
        ? ("Tìm thấy " + formatCountVi(activeLen) + " kết quả trong mục hiện tại (Từ vựng " + formatCountVi(res.vocab.length) + " · Ngữ pháp " + res.grammar.length + " · IPA " + res.ipa.length + " · Mẹo/Form " + formatCountVi(res.playbook.length) + ").")
        : ("Tổng dữ liệu offline sẵn sàng: " + formatCountVi(vTotal) + " từ vựng · " + gTotal + " ngữ pháp · " + iTotal + " IPA · " + formatCountVi(pTotal) + " Mẹo/Key/Form.");
    }
  }

  function wireDrawerShellEvents(drawer) {
    var closeBtn = drawer.querySelector("#sc-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", close);

    var widthBtn = drawer.querySelector("#sc-width-btn");
    if (widthBtn) {
      widthBtn.addEventListener("click", function () {
        state.wide = !state.wide;
        drawer.classList.toggle("is-wide", state.wide);
      });
    }

    var tabButtons = Array.prototype.slice.call(drawer.querySelectorAll("[data-sc-tab]"));
    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        var nextTab = btn.getAttribute("data-sc-tab");
        if (nextTab !== "playbook") state.skillFilter = "";
        state.activeTab = nextTab;
        renderDrawerContent();
      });
      btn.addEventListener("keydown", function (e) {
        var nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabButtons.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabButtons.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          var target = tabButtons[nextIdx];
          var nextTab = target.getAttribute("data-sc-tab");
          if (nextTab !== "playbook") state.skillFilter = "";
          state.activeTab = nextTab;
          renderDrawerContent();
          target.focus();
        }
      });
    });

    var input = drawer.querySelector("#companion-search-input");
    if (input) {
      input.addEventListener("input", function () {
        state.query = input.value;
        if (searchDebounceHandle) clearTimeout(searchDebounceHandle);
        searchDebounceHandle = setTimeout(function () {
          renderDrawerContent();
        }, 45);
      });
    }

    var clearBtn = drawer.querySelector("#sc-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.query = "";
        renderDrawerContent();
        if (input) input.focus();
      });
    }

    // Event delegation for result card buttons
    var body = drawer.querySelector("#sc-body");
    if (body) {
      body.addEventListener("click", function (e) {
        var clrSkillBtn = e.target.closest ? e.target.closest("#sc-clear-skill-btn") : null;
        if (clrSkillBtn) {
          state.skillFilter = "";
          renderDrawerContent();
          return;
        }
        var clipBtn = e.target.closest ? e.target.closest("[data-sc-clip]") : null;
        if (clipBtn) {
          playWordClipOrBrE(clipBtn.getAttribute("data-sc-word"), clipBtn.getAttribute("data-sc-clip"));
          return;
        }
        var spkBtn = e.target.closest ? e.target.closest("[data-sc-speak]") : null;
        if (spkBtn) {
          playWordClipOrBrE(spkBtn.getAttribute("data-sc-speak"));
          return;
        }
        var jmpBtn = e.target.closest ? e.target.closest("[data-sc-jump]") : null;
        if (jmpBtn) {
          navigateFromCompanion(jmpBtn.getAttribute("data-sc-jump"));
        }
      });
    }
  }

  // ==================== PUBLIC COMPANION CONTROLS ====================
  function open(tabOrOpts) {
    var doc = global.document;
    ensureExamGuardSubscription();
    if (typeof tabOrOpts === "string") {
      if (tabOrOpts === "vocab" || tabOrOpts === "grammar" || tabOrOpts === "ipa" || tabOrOpts === "playbook") {
        if (tabOrOpts !== "playbook") state.skillFilter = "";
        state.activeTab = tabOrOpts;
      } else {
        state.query = tabOrOpts;
      }
    } else if (tabOrOpts && typeof tabOrOpts === "object") {
      if (tabOrOpts.tab === "vocab" || tabOrOpts.tab === "grammar" || tabOrOpts.tab === "ipa" || tabOrOpts.tab === "playbook") {
        state.activeTab = tabOrOpts.tab;
      }
      if (tabOrOpts.skill !== undefined) {
        state.skillFilter = String(tabOrOpts.skill || "").toLowerCase().trim();
      } else if (tabOrOpts.tab && tabOrOpts.tab !== "playbook") {
        state.skillFilter = "";
      }
      if (tabOrOpts.query !== undefined) state.query = String(tabOrOpts.query);
    }

    var existingDrawer = doc ? doc.getElementById(DRAWER_ID) : null;
    if (doc && doc.activeElement && (!existingDrawer || !existingDrawer.contains(doc.activeElement))) {
      state.lastFocusedEl = doc.activeElement;
    }

    state.open = true;
    var drawer = renderDrawerShell();
    if (!drawer) return false;

    drawer.hidden = false;
    renderDrawerContent();
    if (typeof global.requestAnimationFrame === "function") {
      global.requestAnimationFrame(function () {
        drawer.classList.add("is-open");
      });
    } else {
      drawer.classList.add("is-open");
    }

    var trig = doc && doc.getElementById(TRIGGER_BTN_ID);
    if (trig) trig.setAttribute("aria-expanded", "true");

    if (!isAnyExamTimerRunning()) {
      var input = drawer.querySelector("#companion-search-input");
      if (input && typeof input.focus === "function") {
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      }
    }
    return true;
  }

  function close() {
    var doc = global.document;
    state.open = false;
    var drawer = doc && doc.getElementById(DRAWER_ID);
    var hadFocusInside = !!(drawer && doc.activeElement && drawer.contains(doc.activeElement));

    if (drawer) {
      drawer.classList.remove("is-open");
      drawer.hidden = true;
    }

    var trig = doc && doc.getElementById(TRIGGER_BTN_ID);
    if (trig) trig.setAttribute("aria-expanded", "false");

    if (hadFocusInside) {
      var ret = trig || state.lastFocusedEl;
      if (ret && typeof ret.focus === "function") {
        try { ret.focus({ preventScroll: true }); } catch (e) {}
      }
    }
    return true;
  }

  function toggle(tabOrOpts) {
    if (state.open) {
      close();
      return false;
    }
    return open(tabOrOpts);
  }

  function search(query, optionalTab) {
    var res = runSearch(query, optionalTab);
    var doc = global.document;
    if (doc && doc.getElementById(DRAWER_ID) && state.open) {
      renderDrawerContent();
    }
    return res;
  }

  // ==================== GLOBAL EVENT BINDING & BOOT ====================
  function bindGlobalListeners() {
    var doc = global.document;
    if (!doc || doc.documentElement.dataset.scGlobalBound === "1") return;
    doc.documentElement.dataset.scGlobalBound = "1";

    doc.addEventListener("click", function (e) {
      var trig = e.target && e.target.closest ? e.target.closest("#" + TRIGGER_BTN_ID) : null;
      if (trig) {
        e.preventDefault();
        toggle();
      }
    });

    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.open) {
        e.preventDefault();
        close();
      }
    });
  }

  function boot() {
    injectStyles();
    bindGlobalListeners();
    bindTimerWatchers();
    ensureDrawerElement();
    mountPhonicsIfVisible();
  }

  APTIS.modules.companion = {
    open: open,
    close: close,
    toggle: toggle,
    search: search,
    mountPhonicsIfVisible: mountPhonicsIfVisible
  };

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
