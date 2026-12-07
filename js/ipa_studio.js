/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — IPA & Pronunciation Studio
   IIFE Classic Script -> window.APTIS.modules.ipa = { mount, openNode }
   Dependencies: window.APTIS.data.ipa, APTIS.audio, APTIS.fsrs, APTIS.store
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.modules = APTIS.modules || {};
  APTIS.data = APTIS.data || {};

  var ROOT_ID = "ipa-studio-root";
  var STYLE_ID = "ipa-studio-inline-css";

  var state = {
    mountedEl: null,
    subtab: "chart", // chart | hvpt | bridge | rules
    p0Only: true,
    regional: "none", // none | north | south
    selectedPhonemeId: "p_schwa",
    selectedPairId: "pair_can_cant",
    selectedBridgeId: "cs_m1_p1_1a",
    ruleTab: "ed", // ed | es | clipping | stress
    quizIdx: 0,
    quizAnswers: {},
    hvptSession: null, // { pairId, items, idx, score, answered, lastChoice, finished }
    bridgeMode: "greenhouse", // greenhouse | jungle
    bridgeRate: 0.75,
    bridgeInput: "",
    bridgeCheckResult: null, // null | { ok, expected }
    voiceTier: null,
    pingPongPhase: "idle", // idle | recording | ready | playing_ab
    recTimerText: "",
    recError: ""
  };

  var activeRecorder = null;
  var pingPongTimeout = null;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getData() {
    return APTIS.data && APTIS.data.ipa ? APTIS.data.ipa : {
      phonemes: [],
      minimalPairs: [],
      connectedSpeech: [],
      rules: {},
      roadmap21d: []
    };
  }

  function getCanonId(rawId) {
    if (APTIS.id && typeof APTIS.id.canon === "function") {
      return APTIS.id.canon("ipa", rawId);
    }
    var s = String(rawId || "").trim();
    return s.indexOf(":") !== -1 ? s : "ipa:" + s;
  }

  function getRawId(id) {
    if (APTIS.id && typeof APTIS.id.raw === "function") {
      return APTIS.id.raw(id);
    }
    return String(id || "").replace(/^ipa:/i, "");
  }

  function getStoreState() {
    try {
      if (APTIS.store && typeof APTIS.store.get === "function") {
        return APTIS.store.get() || {};
      }
    } catch (e) {}
    return global.MEMORY_STORE || {};
  }

  function getIpaBranch() {
    var st = getStoreState();
    var ipa = st.ipa && typeof st.ipa === "object" ? st.ipa : {};
    var prof = st.userProfile && typeof st.userProfile === "object" ? st.userProfile : {};
    return {
      regional: ipa.regional || prof.regionalBranch || "none",
      pairStats: ipa.pairStats && typeof ipa.pairStats === "object" ? ipa.pairStats : {},
      bridgeDone: ipa.bridgeDone && typeof ipa.bridgeDone === "object" ? ipa.bridgeDone : {},
      roadmapDone: Object.assign({}, prof.roadmap21d || {}, ipa.roadmapDone || {}),
      quizDone: ipa.quizDone && typeof ipa.quizDone === "object" ? ipa.quizDone : {}
    };
  }

  function saveIpaPatch(patch) {
    try {
      if (APTIS.store && typeof APTIS.store.patchBranch === "function") {
        APTIS.store.patchBranch("ipa", patch);
      }
    } catch (e) {}
  }

  function bumpAutopilotIpa(minutes) {
    try {
      if (APTIS.modules && APTIS.modules.hub && typeof APTIS.modules.hub.markAutopilotBlock === "function") {
        APTIS.modules.hub.markAutopilotBlock("ipa", minutes || 5);
        return;
      }
      if (APTIS.store && typeof APTIS.store.get === "function" && typeof APTIS.store.patchBranch === "function") {
        var st = APTIS.store.get();
        var auto = st.dailyAutopilot || {};
        var blocks = Object.assign({ ipa: 0, gram: 0, vocab: 0, output: 0 }, auto.blocks || {});
        blocks.ipa = (blocks.ipa || 0) + 1;
        APTIS.store.patchBranch("dailyAutopilot", { blocks: blocks });
        var prof = st.userProfile || {};
        var lfl = Object.assign({ lflMin: 0, skillMin: 0 }, prof.lflTracker || {});
        lfl.lflMin = (lfl.lflMin || 0) + (minutes || 3);
        APTIS.store.patchBranch("userProfile", { lflTracker: lfl });
      }
    } catch (e) {}
  }

  function getNodeFsrsState(rawId) {
    var cid = getCanonId(rawId);
    try {
      if (APTIS.fsrs && typeof APTIS.fsrs.getState === "function") {
        return APTIS.fsrs.getState(cid);
      }
    } catch (e) {}
    return { canonId: cid, status: "new", R: 0, S: 0, reps: 0, isSolid: false };
  }

  function reviewNodeFsrs(rawId, grade) {
    var cid = getCanonId(rawId);
    try {
      if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
        return APTIS.fsrs.review(cid, grade);
      }
    } catch (e) {}
    return null;
  }

  function updateVoiceBadgeUI(tier) {
    state.voiceTier = tier;
    if (!state.mountedEl) return;
    var badge = state.mountedEl.querySelector("#ipa-voice-badge");
    if (!badge) return;
    if (APTIS.audio && typeof APTIS.audio.updateVoiceBadge === "function") {
      APTIS.audio.updateVoiceBadge(badge, tier);
    } else {
      badge.className = "voice-badge " + (tier === "mp3" ? "is-mp3" : tier === "system_gb" ? "is-system-gb" : "is-fallback");
      badge.textContent = tier === "mp3" ? "🎧 Studio BrE MP3" : tier === "system_gb" ? "🔊 System en-GB" : "⚠️ Giọng máy không phải BrE";
    }
  }

  function playWordOrClip(clipSlug, fallbackText, opts) {
    var cfg = Object.assign({}, opts || {}, {
      onQuality: function (tier) {
        updateVoiceBadgeUI(tier);
        if (opts && typeof opts.onQuality === "function") opts.onQuality(tier);
      }
    });
    if (APTIS.audio && typeof APTIS.audio.playClip === "function") {
      return APTIS.audio.playClip(clipSlug, fallbackText, cfg);
    }
    if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
      return APTIS.audio.speakBrE(fallbackText, cfg);
    }
    return false;
  }

  function stopAllPlayback() {
    if (pingPongTimeout) {
      clearTimeout(pingPongTimeout);
      pingPongTimeout = null;
    }
    try {
      if (APTIS.audio && typeof APTIS.audio.stopAll === "function") {
        APTIS.audio.stopAll();
      }
    } catch (e) {}
  }

  function destroyRecorder() {
    if (pingPongTimeout) {
      clearTimeout(pingPongTimeout);
      pingPongTimeout = null;
    }
    if (activeRecorder) {
      try { activeRecorder.destroy(); } catch (e) {}
      activeRecorder = null;
    }
    state.pingPongPhase = "idle";
    state.recTimerText = "";
  }

  function injectScopedStyles() {
    if (!global.document || global.document.getElementById(STYLE_ID)) return;
    var style = global.document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ipa-tablist{display:flex;align-items:center;gap:6px;overflow-x:auto;border-bottom:1px solid var(--border);padding-bottom:6px;margin-bottom:14px;scrollbar-width:thin;}",
      ".ipa-tab-btn{appearance:none;position:relative;flex:none;border:1px solid transparent;background:transparent;color:var(--text-muted);padding:8px 13px;border-radius:9px 9px 0 0;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;min-block-size:38px;}",
      ".ipa-tab-btn:hover{color:var(--primary);background:var(--primary-soft);}",
      ".ipa-tab-btn[aria-selected='true']{color:var(--primary-dark);background:var(--primary-soft);}",
      ".ipa-tab-btn[aria-selected='true']::after{content:'';position:absolute;inset:auto 6px 0;border-block-end:3px solid var(--primary);}",
      ".ipa-toolbar-strip{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;}",
      ".ipa-filter-group{display:flex;align-items:center;flex-wrap:wrap;gap:6px;}",
      ".ipa-toggle-pill{appearance:none;border:1.5px solid var(--border-strong);background:var(--surface);color:var(--text);padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:700;cursor:pointer;min-block-size:34px;display:inline-flex;align-items:center;gap:5px;}",
      ".ipa-toggle-pill[aria-pressed='true'],.ipa-toggle-pill.is-active{background:var(--primary);border-color:var(--primary);color:#fff;}",
      ".ipa-regional-badge{position:absolute;top:4px;left:4px;font-size:9px;font-weight:800;padding:1px 5px;border-radius:999px;background:var(--purple-soft);color:var(--purple);border:1px solid #ddd6fe;}",
      ".ipa-cell.is-regional-focus{box-shadow:0 0 0 2px rgba(109,40,217,.22);border-color:var(--purple);}",
      ".ipa-underhill-mono{display:grid;grid-template-columns:repeat(4,minmax(68px,1fr));gap:8px;}",
      ".ipa-underhill-diph{display:grid;grid-template-columns:repeat(3,minmax(74px,1fr));gap:8px;}",
      ".ipa-underhill-cons{display:grid;grid-template-columns:repeat(8,minmax(58px,1fr));gap:6px;}",
      "@media(max-width:720px){.ipa-underhill-mono,.ipa-underhill-diph,.ipa-underhill-cons{grid-template-columns:repeat(auto-fill,minmax(68px,1fr));}}",
      ".ipa-ex-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0;}",
      "@media(max-width:560px){.ipa-ex-grid{grid-template-columns:1fr;}}",
      ".ipa-ex-btn{appearance:none;border:1px solid var(--border-strong);background:var(--surface);border-radius:9px;padding:8px 9px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-block-size:44px;}",
      ".ipa-ex-btn:hover{border-color:var(--primary);background:var(--primary-soft);}",
      ".ipa-info-row{padding:8px 10px;border-radius:9px;border:1px solid var(--border);background:var(--surface-alt);font-size:12.5px;margin-bottom:8px;}",
      ".ipa-info-row strong{color:var(--text);}",
      ".ipa-pairs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-bottom:14px;}",
      ".ipa-pair-btn{appearance:none;border:1.5px solid var(--border);border-radius:10px;background:var(--surface);padding:9px 11px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:4px;}",
      ".ipa-pair-btn:hover{border-color:var(--primary);background:var(--primary-soft);}",
      ".ipa-pair-btn.is-selected{border-color:var(--primary);background:var(--primary-soft);box-shadow:0 0 0 2px rgba(29,78,216,.15);}",
      ".ipa-pair-btn.is-passed{border-color:var(--success);background:var(--success-soft);}",
      ".ipa-clipping-bars{display:flex;flex-direction:column;gap:5px;margin-top:8px;}",
      ".ipa-clip-bar-row{display:flex;align-items:center;gap:8px;font-size:12px;}",
      ".ipa-clip-fill{height:10px;border-radius:999px;display:inline-block;}",
      ".ipa-roadmap-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;}",
      ".ipa-day-row{display:flex;align-items:flex-start;gap:9px;padding:9px 10px;border-radius:9px;border:1px solid var(--border);background:var(--surface-alt);margin-bottom:8px;}",
      ".ipa-day-row.is-done{background:var(--success-soft);border-color:#a7f3d0;}",
      ".ipa-vocal-pulse{transform-origin:center;animation:ipaVoicePulse 1.1s ease-in-out infinite;}",
      "@keyframes ipaVoicePulse{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.45;transform:scale(1.12);}}",
      "@media(prefers-reduced-motion:reduce){.ipa-vocal-pulse{animation:none;}}"
    ].join("\n");
    global.document.head.appendChild(style);
  }

  // ==================== SVG RENDERER 1: PARAMETRIC VOCAL TRACT ====================
  function renderVocalTractSVG(p) {
    var t = p.tract || { tongueX: 50, tongueY: 50, tipRaise: 0.1, lipRound: 0.2, jawOpen: 0.4, velumDrop: false, voiced: true };
    var jawShift = (t.jawOpen || 0) * 24; // 0..24px
    var lipProtrude = (t.lipRound || 0) * 11; // 0..11px
    var lipAperture = Math.max(2, (t.jawOpen || 0) * 18 + (t.lipRound > 0.6 ? 5 : 2));

    // Map tongueX (0=front..100=back) and tongueY (0=high..100=low) inside oral cavity
    var humpX = 76 + (t.tongueX / 100) * 102; // 76..178
    var humpY = 74 + (t.tongueY / 100) * 68;  // 74..142

    // Determine tongue tip coordinates by place/tipRaise
    var tipX = 68 + (t.tongueX / 100) * 18;
    var tipY = 128 + jawShift * 0.45 - (t.tipRaise || 0) * 32;
    if (p.place === "dental") {
      tipX = 51;
      tipY = 112 + jawShift * 0.18;
    } else if (p.place === "alveolar") {
      tipX = 71;
      tipY = 93;
    } else if (p.place === "postalveolar") {
      tipX = 84;
      tipY = 89;
    } else if (p.place === "velar") {
      humpX = 162;
      humpY = 75;
      tipX = 86;
      tipY = 142;
    } else if (p.place === "bilabial") {
      lipAperture = p.id === "p_w" ? 6 : 1;
    } else if (p.place === "labiodental") {
      lipAperture = 3;
    }

    var lowerLipX = p.place === "labiodental" ? 56 : 44 - lipProtrude;
    var lowerLipY = 114 + jawShift * 0.65 + (p.place === "bilabial" && p.id !== "p_w" ? -12 : 0);
    var upperLipX = 44 - lipProtrude;
    var upperLipY = 100;

    // Soft palate / velum: closed seals against pharynx x=204; dropped opens nasal path!
    var velumPath = t.velumDrop
      ? "M 142 62 Q 160 76 164 102"
      : "M 142 62 Q 174 60 198 76";

    // Tongue body curve
    var tonguePath =
      "M 148 195 " +
      "Q 184 152 " + (humpX + 18).toFixed(1) + " " + (humpY + 4).toFixed(1) + " " +
      "Q " + humpX.toFixed(1) + " " + (humpY - 8).toFixed(1) + " " + tipX.toFixed(1) + " " + tipY.toFixed(1) + " " +
      "Q " + (tipX - 4).toFixed(1) + " " + (tipY + 14).toFixed(1) + " 82 " + (148 + jawShift * 0.6).toFixed(1) + " " +
      "Q 108 " + (165 + jawShift * 0.4).toFixed(1) + " 120 195 Z";

    // Airflow overlay
    var airflowSvg = "";
    if (t.velumDrop) {
      airflowSvg += '<path d="M 185 160 Q 190 95 165 60 Q 130 40 32 76" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#ipa-arrow-blue)"/>';
    }
    if (p.category === "fricative" || p.category === "affricate") {
      var fx = p.place === "dental" ? 50 : p.place === "labiodental" ? 52 : p.place === "glottal" ? 175 : 74;
      var fy = p.place === "glottal" ? 166 : 106;
      airflowSvg += '<polyline points="' + fx + ',' + fy + ' ' + (fx - 9) + ',' + (fy - 4) + ' ' + (fx - 17) + ',' + (fy + 4) + ' ' + (fx - 26) + ',' + (fy - 3) + ' ' + (fx - 34) + ',' + (fy + 2) + '" fill="none" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/>';
    } else if (p.category === "plosive") {
      var px = p.place === "bilabial" ? 36 : p.place === "alveolar" ? 70 : 156;
      var py = p.place === "velar" ? 78 : 102;
      airflowSvg += '<circle cx="' + px + '" cy="' + py + '" r="6" fill="#dc2626" opacity="0.28"/><circle cx="' + px + '" cy="' + py + '" r="3" fill="#dc2626"/>';
      airflowSvg += '<path d="M ' + (px - 6) + ' ' + py + ' L ' + (px - 24) + ' ' + py + '" stroke="#dc2626" stroke-width="2" marker-end="url(#ipa-arrow-red)"/>';
    } else if (!t.velumDrop) {
      airflowSvg += '<path d="M 186 160 Q 178 106 105 98 L 36 106" fill="none" stroke="#059669" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#ipa-arrow-green)"/>';
    }

    // Glottis / Vocal folds
    var glottisSvg = t.voiced
      ? '<g class="ipa-vocal-pulse">' +
        '<ellipse cx="180" cy="190" rx="14" ry="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>' +
        '<path d="M 170 190 Q 175 184 180 190 T 190 190" fill="none" stroke="#dc2626" stroke-width="2.4"/>' +
        '</g>' +
        '<text x="180" y="210" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dc2626">Dây thanh RUNG</text>'
      : '<g>' +
        '<ellipse cx="180" cy="190" rx="14" ry="8" fill="#f1f5f9" stroke="#64748b" stroke-width="1.8"/>' +
        '<path d="M 173 186 L 180 194 L 187 186" fill="none" stroke="#64748b" stroke-width="2"/>' +
        '</g>' +
        '<text x="180" y="210" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">Vô thanh (Tĩnh)</text>';

    return (
      '<svg id="ipa-tract-svg" viewBox="0 0 260 220" role="img" aria-label="Mặt cắt khẩu hình phát âm ' + escapeHtml(p.ipa) + '">' +
      '<title>Mặt cắt khoang miệng âm ' + escapeHtml(p.ipa) + '</title>' +
      '<defs>' +
      '<marker id="ipa-arrow-blue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#0284c7"/></marker>' +
      '<marker id="ipa-arrow-red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#dc2626"/></marker>' +
      '<marker id="ipa-arrow-green" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#059669"/></marker>' +
      '</defs>' +
      // Head / Profile outline
      '<path d="M 55 24 Q 44 52 24 72 Q 36 78 44 82 L 42 96 L 56 96" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>' +
      // Nasal cavity roof
      '<path d="M 46 74 Q 105 32 182 48 Q 204 58 206 96 L 206 196" fill="none" stroke="#cbd5e1" stroke-width="2"/>' +
      // Hard palate & alveolar ridge
      '<path d="M 60 98 Q 72 86 92 70 Q 118 58 142 62" fill="none" stroke="#334155" stroke-width="3.2" stroke-linecap="round"/>' +
      // Soft palate (velum)
      '<path d="' + velumPath + '" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>' +
      // Upper lip & teeth
      '<path d="M ' + upperLipX.toFixed(1) + ' ' + upperLipY + ' Q 52 94 58 102" fill="none" stroke="#be123c" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="57" y="99" width="6" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="1.3"/>' +
      // Lower jaw, teeth, lip
      '<path d="M ' + lowerLipX.toFixed(1) + ' ' + lowerLipY.toFixed(1) + ' Q 52 ' + (lowerLipY + 14).toFixed(1) + ' 46 ' + (142 + jawShift * 0.7).toFixed(1) + ' Q 60 ' + (165 + jawShift * 0.7).toFixed(1) + ' 118 ' + (176 + jawShift * 0.5).toFixed(1) + '" fill="none" stroke="#94a3b8" stroke-width="2.2"/>' +
      '<path d="M ' + lowerLipX.toFixed(1) + ' ' + lowerLipY.toFixed(1) + ' Q 53 ' + (lowerLipY - 3).toFixed(1) + ' 59 ' + (lowerLipY + 2).toFixed(1) + '" fill="none" stroke="#be123c" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="58" y="' + (lowerLipY - 4).toFixed(1) + '" width="6" height="10" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="1.3"/>' +
      // Lip roundness badge
      (t.lipRound >= 0.6
        ? '<ellipse cx="32" cy="' + ((upperLipY + lowerLipY) / 2).toFixed(1) + '" rx="6" ry="' + Math.max(4, lipAperture / 2).toFixed(1) + '" fill="none" stroke="#be123c" stroke-width="2" stroke-dasharray="2 2"/>'
        : "") +
      // Tongue body
      '<path d="' + tonguePath + '" fill="#fda4af" fill-opacity="0.72" stroke="#e11d48" stroke-width="2.4" stroke-linejoin="round"/>' +
      // Airflow & Glottis
      airflowSvg +
      glottisSvg +
      // Labels
      '<text x="108" y="20" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Mặt cắt đầu · ' + escapeHtml(p.ipa) + '</text>' +
      '<text x="16" y="182" font-size="9" font-weight="700" fill="#64748b">' +
      (t.velumDrop ? "Mở mũi (Nasal)" : t.lipRound >= 0.6 ? "Chu tròn môi" : t.jawOpen >= 0.7 ? "Mở hàm rộng" : "Miệng") +
      '</text>' +
      '</svg>'
    );
  }

  // ==================== SVG RENDERER 2: VOWEL TRAPEZIUM / CONSONANT GUIDE ====================
  function mapTrapezium(tx, ty) {
    var y = 30 + (ty / 100) * 136; // 30..166
    var leftEdge = 36 + (ty / 100) * 58; // 36..94
    var x = leftEdge + (tx / 100) * (228 - leftEdge);
    return [x, y];
  }

  function renderTrapeziumOrConsonantSVG(p, allPhonemes) {
    var isVowel = p.category === "monophthong" || p.category === "diphthong";
    if (!isVowel) {
      var placeMap = {
        bilabial: "2 môi chạm nhau",
        labiodental: "Răng trên chạm môi dưới",
        dental: "Đầu lưỡi kẹp 2 hàm răng",
        alveolar: "Đầu lưỡi chạm gờ lợi trên",
        postalveolar: "Mặt lưỡi sau lợi + chu môi",
        palatal: "Thân lưỡi nâng gần ngạc cứng",
        velar: "Cuống lưỡi chạm ngạc mềm",
        glottal: "Luồng hơi mở tại thanh môn"
      };
      var mannerMap = {
        plosive: "Âm bật (Nén hơi → Bật gọn)",
        fricative: "Âm xát (Thổi hơi qua khe hẹp)",
        affricate: "Âm tắc-xát (Nén bật + xát)",
        nasal: "Âm mũi (Vòm mềm hạ, rung mũi)",
        approx: "Âm lướt / bên lưỡi"
      };
      var t = p.tract || {};
      return (
        '<svg id="ipa-trapezium-svg" viewBox="0 0 260 200" role="img" aria-label="Bản đồ phụ âm ' + escapeHtml(p.ipa) + '">' +
        '<title>Thông số giải phẫu phụ âm ' + escapeHtml(p.ipa) + '</title>' +
        '<rect x="10" y="10" width="240" height="180" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>' +
        '<text x="130" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">THÔNG SỐ PHỤ ÂM</text>' +
        '<text x="130" y="64" text-anchor="middle" font-size="24" font-weight="800" fill="#0f172a">' + escapeHtml(p.ipa) + '</text>' +
        '<rect x="22" y="80" width="216" height="28" rx="7" fill="#ffffff" stroke="#cbd5e1"/>' +
        '<text x="130" y="98" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">Vị trí: ' + escapeHtml(placeMap[p.place] || "Khoang miệng") + '</text>' +
        '<rect x="22" y="114" width="216" height="28" rx="7" fill="#ffffff" stroke="#cbd5e1"/>' +
        '<text x="130" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">' + escapeHtml(mannerMap[p.category] || p.category) + '</text>' +
        '<rect x="22" y="148" width="216" height="28" rx="7" fill="' + (t.voiced ? "#fef2f2" : "#f1f5f9") + '" stroke="' + (t.voiced ? "#fca5a5" : "#cbd5e1") + '"/>' +
        '<text x="130" y="166" text-anchor="middle" font-size="11" font-weight="800" fill="' + (t.voiced ? "#dc2626" : "#475569") + '">' +
        (t.voiced ? "🔊 Hữu thanh — Kéo dài nguyên âm trước!" : "💨 Vô thanh — Cắt ngắn nguyên âm trước!") +
        '</text>' +
        '</svg>'
      );
    }

    var t = p.tract || { tongueX: 50, tongueY: 50, glideTo: null };
    var pt = mapTrapezium(t.tongueX, t.tongueY);
    var refDots = (allPhonemes || [])
      .filter(function (item) { return item.category === "monophthong" && item.tract; })
      .map(function (item) {
        var rpt = mapTrapezium(item.tract.tongueX, item.tract.tongueY);
        var isCur = item.id === p.id;
        return (
          '<circle cx="' + rpt[0].toFixed(1) + '" cy="' + rpt[1].toFixed(1) + '" r="' + (isCur ? 0 : 2.6) + '" fill="#94a3b8" opacity="0.55"/>' +
          (isCur ? "" : '<text x="' + (rpt[0] + 5).toFixed(1) + '" y="' + (rpt[1] + 3).toFixed(1) + '" font-size="8.5" fill="#64748b" opacity="0.85">' + escapeHtml(item.ipa.replace(/\//g, "")) + '</text>')
        );
      })
      .join("");

    var ghostSvg = "";
    if (Array.isArray(t.vnGhost)) {
      var gpt = mapTrapezium(t.vnGhost[0], t.vnGhost[1]);
      ghostSvg =
        '<line x1="' + gpt[0].toFixed(1) + '" y1="' + gpt[1].toFixed(1) + '" x2="' + pt[0].toFixed(1) + '" y2="' + pt[1].toFixed(1) + '" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="3 2" marker-end="url(#trap-arrow-red)"/>' +
        '<circle cx="' + gpt[0].toFixed(1) + '" cy="' + gpt[1].toFixed(1) + '" r="6" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5" stroke-dasharray="2 2"/>' +
        '<text x="' + gpt[0].toFixed(1) + '" y="' + (gpt[1] - 9).toFixed(1) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="#64748b">' + escapeHtml(t.vnGhost[2]) + '</text>';
    }

    var glideSvg = "";
    if (Array.isArray(t.glideTo)) {
      var gt = mapTrapezium(t.glideTo[0], t.glideTo[1]);
      var midX = (pt[0] + gt[0]) / 2;
      var midY = Math.min(pt[1], gt[1]) - 14;
      glideSvg =
        '<path d="M ' + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1) + ' Q ' + midX.toFixed(1) + ' ' + midY.toFixed(1) + ' ' + gt[0].toFixed(1) + ' ' + gt[1].toFixed(1) + '" fill="none" stroke="#d97706" stroke-width="2.6" stroke-dasharray="5 3" marker-end="url(#trap-arrow-amber)"/>' +
        '<circle cx="' + gt[0].toFixed(1) + '" cy="' + gt[1].toFixed(1) + '" r="5.5" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
    }

    var dotRadius = p.underhillGroup === "vowel_long" ? 11 : 7.5;
    return (
      '<svg id="ipa-trapezium-svg" viewBox="0 0 260 200" role="img" aria-label="Hình thang nguyên âm ' + escapeHtml(p.ipa) + '">' +
      '<title>Vị trí lưỡi trên Hình thang Nguyên âm cho ' + escapeHtml(p.ipa) + '</title>' +
      '<defs>' +
      '<marker id="trap-arrow-red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#dc2626"/></marker>' +
      '<marker id="trap-arrow-amber" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#d97706"/></marker>' +
      '</defs>' +
      '<polygon points="36,30 228,30 228,166 94,166" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>' +
      '<line x1="132" y1="30" x2="161" y2="166" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<line x1="65" y1="98" x2="228" y2="98" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<text x="36" y="20" font-size="9.5" font-weight="700" fill="#475569">Trước (Front)</text>' +
      '<text x="132" y="20" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">Giữa</text>' +
      '<text x="228" y="20" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">Sau (Back)</text>' +
      '<text x="14" y="34" font-size="8.5" font-weight="700" fill="#64748b">Cao</text>' +
      '<text x="14" y="101" font-size="8.5" font-weight="700" fill="#64748b">Vừa</text>' +
      '<text x="14" y="168" font-size="8.5" font-weight="700" fill="#64748b">Mở</text>' +
      refDots +
      ghostSvg +
      glideSvg +
      '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="' + (dotRadius + 4) + '" fill="#1d4ed8" opacity="0.16"/>' +
      '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="' + dotRadius + '" fill="#1d4ed8" stroke="#ffffff" stroke-width="2"/>' +
      '<text x="' + pt[0].toFixed(1) + '" y="' + (pt[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">' + escapeHtml(p.ipa.replace(/\//g, "")) + '</text>' +
      '<text x="130" y="188" text-anchor="middle" font-size="9" font-weight="700" fill="#0f766e">' +
      (Array.isArray(t.glideTo) ? "Mũi tên cam: hướng lướt khẩu hình BrE" : p.underhillGroup === "vowel_long" ? "Vòng tròn lớn = Kéo dài hơi" : "Vòng tròn gọn = Ngắn dứt khoát") +
      '</text>' +
      '</svg>'
    );
  }

  // ==================== HVPT SESSION HELPERS ====================
  function createHvptSession(pairId) {
    // 6-item active retrieval session (3 A, 3 B, alternating Sonia Female / Ryan Male)
    var targets = ["a", "a", "a", "b", "b", "b"];
    for (var i = targets.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = targets[i];
      targets[i] = targets[j];
      targets[j] = tmp;
    }
    var items = targets.map(function (side, idx) {
      return {
        target: side, // 'a' or 'b'
        voice: idx % 2 === 0 ? "female" : "male"
      };
    });
    return {
      pairId: pairId,
      items: items,
      idx: 0,
      score: 0,
      answered: false,
      lastChoice: null,
      finished: false
    };
  }

  function playHvptQuestion(pair, item) {
    if (!pair || !item) return;
    var sideObj = pair[item.target];
    if (!sideObj) return;
    var slug = item.voice === "male" && sideObj.clipMale ? sideObj.clipMale : sideObj.clip;
    var fallback = sideObj.speakText || sideObj.word;
    playWordOrClip(slug, fallback, {});
  }

  // ==================== RENDERING SUB-TABS ====================
  function renderChartSubtab(data, ipaBranch) {
    var phonemes = data.phonemes || [];
    var region = state.regional || ipaBranch.regional || "none";

    var filtered = phonemes.filter(function (p) {
      if (!state.p0Only) return true;
      if (p.priority === "P0") return true;
      if (region !== "none" && p.regional === region) return true;
      return false;
    });

    if (!filtered.some(function (p) { return p.id === state.selectedPhonemeId; }) && filtered.length) {
      state.selectedPhonemeId = filtered[0].id;
    }
    var selected = phonemes.find(function (p) { return p.id === state.selectedPhonemeId; }) || phonemes[0];

    function buildCell(p) {
      var fs = getNodeFsrsState(p.id);
      var stCls = fs.status === "mastered" ? "is-mastered" : fs.status === "due" ? "is-due" : fs.status === "decaying" ? "is-decaying" : fs.status === "bleeding" ? "is-bleeding" : "";
      var regCls = region !== "none" && p.regional === region ? "is-regional-focus" : "";
      var selCls = selected && p.id === selected.id ? "is-selected" : "";
      var regLabel = p.regional === "north" ? "Bắc" : p.regional === "south" ? "Nam" : "";
      return (
        '<button type="button" class="ipa-cell ' + stCls + " " + regCls + " " + selCls + '" data-ipa-phoneme="' + escapeHtml(p.id) + '" aria-pressed="' + (selected && p.id === selected.id ? "true" : "false") + '">' +
        (p.priority === "P0" ? '<span class="ipa-p0-badge">P0</span>' : "") +
        (regLabel ? '<span class="ipa-regional-badge">' + regLabel + "</span>" : "") +
        '<span class="ipa-symbol">' + escapeHtml(p.ipa) + "</span>" +
        '<span class="ipa-example-mini">' + escapeHtml((p.examples && p.examples[0] && p.examples[0].word) || "") + "</span>" +
        "</button>"
      );
    }

    var monos = filtered.filter(function (p) { return p.category === "monophthong"; }).sort(function (a, b) {
      return (a.grid.row * 10 + a.grid.col) - (b.grid.row * 10 + b.grid.col);
    });
    var diphs = filtered.filter(function (p) { return p.category === "diphthong"; }).sort(function (a, b) {
      return (a.grid.row * 10 + a.grid.col) - (b.grid.row * 10 + b.grid.col);
    });
    var cons = filtered.filter(function (p) { return p.category !== "monophthong" && p.category !== "diphthong"; }).sort(function (a, b) {
      return (a.grid.row * 10 + a.grid.col) - (b.grid.row * 10 + b.grid.col);
    });

    var gridHtml =
      '<div class="ipa-toolbar-strip">' +
      '<div class="ipa-filter-group">' +
      '<button type="button" class="ipa-toggle-pill ' + (state.p0Only ? "is-active" : "") + '" data-ipa-scope="p0" aria-pressed="' + (state.p0Only ? "true" : "false") + '">🎯 16 Âm P0 Mất Gốc</button>' +
      '<button type="button" class="ipa-toggle-pill ' + (!state.p0Only ? "is-active" : "") + '" data-ipa-scope="all" aria-pressed="' + (!state.p0Only ? "true" : "false") + '">Tất cả 44 Âm BrE</button>' +
      "</div>" +
      '<div class="ipa-filter-group">' +
      '<label for="ipa-region-select" style="font-size:12px;font-weight:700;color:var(--text-muted);">Vùng miền:</label>' +
      '<select id="ipa-region-select" style="padding:5px 8px;border-radius:8px;border:1px solid var(--border-strong);font-size:12.5px;font-weight:600;background:var(--surface);">' +
      '<option value="none"' + (region === "none" ? " selected" : "") + '>Chuẩn chung</option>' +
      '<option value="north"' + (region === "north" ? " selected" : "") + '>Luyện thêm Bắc (l-n, r-z)</option>' +
      '<option value="south"' + (region === "south" ? " selected" : "") + '>Luyện thêm Nam (v-j, -t/-k)</option>' +
      "</select>" +
      "</div>" +
      "</div>" +
      (monos.length
        ? '<div class="ipa-underhill-section"><p class="ipa-section-label">Nguyên âm đơn (Monophthongs · ' + monos.length + ')</p><div class="' + (state.p0Only ? "ipa-underhill-grid" : "ipa-underhill-mono") + '">' + monos.map(buildCell).join("") + "</div></div>"
        : "") +
      (diphs.length
        ? '<div class="ipa-underhill-section"><p class="ipa-section-label">Nguyên âm đôi (Diphthongs · ' + diphs.length + ')</p><div class="' + (state.p0Only ? "ipa-underhill-grid" : "ipa-underhill-diph") + '">' + diphs.map(buildCell).join("") + "</div></div>"
        : "") +
      (cons.length
        ? '<div class="ipa-underhill-section"><p class="ipa-section-label">Phụ âm (Consonants · ' + cons.length + ')</p><div class="' + (state.p0Only ? "ipa-underhill-grid" : "ipa-underhill-cons") + '">' + cons.map(buildCell).join("") + "</div></div>"
        : "") +
      '<div class="legend-row" style="margin-top:8px;">' +
      '<span class="legend-item"><span class="cluster-dot" style="background:var(--danger);"></span> P0 Sát thủ</span>' +
      '<span class="legend-item"><span class="cluster-dot" style="background:var(--purple);"></span> Nhánh vùng miền</span>' +
      '<span class="legend-item"><span class="cluster-dot" style="background:var(--success);"></span> ✓ Đã nắm FSRS</span>' +
      '<span class="legend-item"><span class="cluster-dot" style="background:var(--warning);"></span> ⏰ Cần ôn</span>' +
      "</div>";

    var detailHtml = "";
    if (selected) {
      var selFsrs = getNodeFsrsState(selected.id);
      var exBtns = (selected.examples || []).map(function (ex) {
        return (
          '<button type="button" class="ipa-ex-btn" data-ipa-ex-clip="' + escapeHtml(ex.clip) + '" data-ipa-ex-word="' + escapeHtml(ex.word) + '">' +
          '<span style="font-weight:800;font-size:14px;color:var(--primary-dark);">🔊 ' + escapeHtml(ex.word) + "</span>" +
          '<span style="font-family:var(--mono);font-size:11.5px;color:var(--text-muted);">' + escapeHtml(ex.ipa) + "</span>" +
          '<span style="font-size:11.5px;color:var(--text-subtle);">' + escapeHtml(ex.vi) + "</span>" +
          "</button>"
        );
      }).join("");

      var isRecording = state.pingPongPhase === "recording";
      var hasRecording = activeRecorder && activeRecorder.getAudioUrl && !!activeRecorder.getAudioUrl();

      detailHtml =
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
        '<div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<span style="font-size:26px;font-weight:900;color:var(--primary-dark);">' + escapeHtml(selected.ipa) + "</span>" +
        '<span class="badge ' + (selected.priority === "P0" ? "badge-red" : selected.priority === "P1" ? "badge-amber" : "badge-slate") + '">' + escapeHtml(selected.priority) + "</span>" +
        '<span class="ipa-cat-badge">' + escapeHtml(selected.category) + "</span>" +
        '<span class="badge ' + (selected.voiced ? "badge-red" : "badge-slate") + '">' + (selected.voiced ? "🗣️ Hữu thanh" : "💨 Vô thanh") + "</span>" +
        (selFsrs.status === "mastered" ? '<span class="badge badge-green">✓ Đạt FSRS</span>' : "") +
        "</div>" +
        '<div style="font-size:13.5px;font-weight:700;color:var(--text);margin-top:2px;">' + escapeHtml(selected.name_vi || "") + "</div>" +
        "</div>" +
        '<button type="button" class="btn btn-primary btn-sm" id="ipa-play-selected-btn">🔊 Nghe mẫu BrE</button>' +
        "</div>" +
        '<div class="ipa-tract-container">' +
        '<div class="ipa-tract-svg-box">' + renderVocalTractSVG(selected) + "</div>" +
        '<div class="ipa-trapezium-box">' + renderTrapeziumOrConsonantSVG(selected, phonemes) + "</div>" +
        "</div>" +
        '<div class="ipa-info-row"><strong>👄 Khẩu hình:</strong> ' + escapeHtml(selected.articulation_vi) + "</div>" +
        '<div class="ipa-info-row"><strong>✋ Mẹo xúc giác:</strong> ' + escapeHtml(selected.tactile_vi) + "</div>" +
        '<div class="ipa-info-row" style="border-color:#fecaca;background:#fffafa;"><strong>⚠️ Bẫy tiếng Việt:</strong> ' + escapeHtml(selected.vn_trap) + "</div>" +
        '<div class="ipa-info-row" style="border-color:#bfdbfe;background:#eff6ff;"><strong>🎯 Tác động Aptis:</strong> ' + escapeHtml(selected.aptis_impact) + "</div>" +
        '<div style="font-size:12px;font-weight:800;color:var(--text-muted);margin-top:8px;">3 TỪ MẪU CHUẨN BrE (Bấm để nghe từng từ):</div>' +
        '<div class="ipa-ex-grid">' + exBtns + "</div>" +
        '<div class="ipa-pingpong-box">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        '<strong style="font-size:13px;">🎙️ Ping-Pong A/B Mirror (Nghe mẫu ↔ Ghi âm tự so)</strong>' +
        (state.recTimerText ? '<span class="badge badge-red">' + escapeHtml(state.recTimerText) + "</span>" : "") +
        "</div>" +
        '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:7px;">' +
        '<button type="button" class="btn btn-sm ' + (isRecording ? "btn-primary" : "") + '" id="ipa-rec-toggle-btn">' + (isRecording ? "⏹ Dừng ghi" : "🎙️ Ghi âm & So sánh") + "</button>" +
        '<button type="button" class="btn btn-sm" id="ipa-rec-play-btn"' + (hasRecording ? "" : " disabled") + ">▶ Nghe giọng bạn</button>" +
        '<button type="button" class="btn btn-success btn-sm" id="ipa-pingpong-btn"' + (hasRecording ? "" : " disabled") + ">🔁 Ping-Pong (Mẫu → Bạn)</button>" +
        '<button type="button" class="btn btn-sm" id="ipa-self-confirm-btn" title="Đánh dấu đã kiểm tra khẩu hình & nghe đối chiếu đạt">' + (selFsrs.status === "mastered" ? "✓ Đã đạt FSRS" : "✓ Tự kiểm đạt") + "</button>" +
        "</div>" +
        (state.recError ? '<p style="margin:8px 0 0;font-size:12px;color:var(--danger);font-weight:600;">' + escapeHtml(state.recError) + "</p>" : "") +
        '<p style="margin:6px 0 0;font-size:11.5px;color:var(--text-muted);">Mẹo: Đọc 1 từ mẫu trong 1–3 giây, bấm <strong>Ping-Pong</strong> để tai so trực tiếp giọng BrE chuẩn ngay sát giọng bạn.</p>' +
        "</div>";
    }

    return (
      '<div class="visual-split">' +
      '<div class="card" style="margin-bottom:0;">' + gridHtml + "</div>" +
      '<aside class="card inspector-card" style="margin-bottom:0;">' + detailHtml + "</aside>" +
      "</div>"
    );
  }

  function renderHvptSubtab(data, ipaBranch) {
    var pairs = (data.minimalPairs || []).slice();
    var pairStats = ipaBranch.pairStats || {};
    var region = state.regional || ipaBranch.regional || "none";

    // Sort: unpassed P0 first, then regional match, then rest
    pairs.sort(function (x, y) {
      var fx = getNodeFsrsState(x.id);
      var fy = getNodeFsrsState(y.id);
      var psx = pairStats[x.id];
      var psy = pairStats[y.id];
      var pxDone = (psx && psx.passed && fx.status !== "bleeding" && fx.status !== "decaying" && fx.status !== "due") || (!psx && fx.status === "mastered") ? 1 : 0;
      var pyDone = (psy && psy.passed && fy.status !== "bleeding" && fy.status !== "decaying" && fy.status !== "due") || (!psy && fy.status === "mastered") ? 1 : 0;
      if (pxDone !== pyDone) return pxDone - pyDone;
      var xPrio = x.priority === "P0" ? 0 : 1;
      var yPrio = y.priority === "P0" ? 0 : 1;
      if (xPrio !== yPrio) return xPrio - yPrio;
      if (region !== "none") {
        var xReg = x.regional === region ? 0 : 1;
        var yReg = y.regional === region ? 0 : 1;
        if (xReg !== yReg) return xReg - yReg;
      }
      return 0;
    });

    var passedCount = (data.minimalPairs || []).filter(function (p) {
      var st = getNodeFsrsState(p.id);
      var ps = pairStats[p.id];
      return (ps && ps.passed && st.status !== "bleeding" && st.status !== "decaying" && st.status !== "due") || (!ps && st.status === "mastered");
    }).length;

    if (!state.hvptSession || !pairs.some(function (p) { return p.id === state.hvptSession.pairId; })) {
      var pickPair = pairs.find(function (p) { return p.id === state.selectedPairId; }) || pairs[0];
      if (pickPair) {
        state.selectedPairId = pickPair.id;
        state.hvptSession = createHvptSession(pickPair.id);
      }
    }

    var activePair = (data.minimalPairs || []).find(function (p) { return p.id === state.selectedPairId; }) || pairs[0];
    var sess = state.hvptSession;
    var curItem = sess && !sess.finished ? sess.items[sess.idx] : null;

    var pairButtonsHtml = pairs.map(function (p) {
      var fs = getNodeFsrsState(p.id);
      var ps = pairStats[p.id];
      var isPassed = !!(ps && ps.passed) && fs.status !== "bleeding" && fs.status !== "decaying" && fs.status !== "due";
      if (!ps && fs.status === "mastered") isPassed = true;
      var isSel = activePair && activePair.id === p.id;
      var badge = isPassed
        ? '<span class="badge badge-green">✓ Xanh FSRS' + (ps ? " (" + ps.best + "/6)" : "") + "</span>"
        : ps && ps.last != null
          ? '<span class="badge badge-amber">↻ ' + ps.last + "/6</span>"
          : '<span class="badge ' + (p.priority === "P0" ? "badge-red" : "badge-slate") + '">' + escapeHtml(p.priority) + "</span>";
      return (
        '<button type="button" class="ipa-pair-btn ' + (isPassed ? "is-passed" : "") + " " + (isSel ? "is-selected" : "") + '" data-hvpt-pair="' + escapeHtml(p.id) + '">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">' +
        '<strong style="font-size:13px;">' + escapeHtml(p.a.word + " ↔ " + p.b.word) + "</strong>" +
        badge +
        "</div>" +
        '<div style="font-size:11.5px;color:var(--text-muted);font-family:var(--mono);">' + escapeHtml(p.contrast) + (p.regional ? " · " + (p.regional === "north" ? "Bắc" : "Nam") : "") + "</div>" +
        "</button>"
      );
    }).join("");

    var stageHtml = "";
    if (activePair && sess) {
      if (sess.finished) {
        var passedNow = sess.score >= 5;
        var pct = Math.round((sess.score / 6) * 100);
        stageHtml =
          '<div class="card" style="margin-bottom:0;border-color:' + (passedNow ? "var(--success)" : "var(--warning)") + ';background:' + (passedNow ? "#f0fdf4" : "#fffbeb") + ';">' +
          '<h3 style="margin:0 0 6px;font-size:17px;">' + (passedNow ? "🎉 Đạt chuẩn Active Retrieval! Cặp âm đã lên Xanh FSRS" : "⚠️ Chưa đạt ngưỡng 5/6 (≥83%) — Tiếp tục luyện tai") + "</h3>" +
          '<p style="margin:0 0 10px;font-size:14px;">Kết quả phiên 6 câu: <strong>' + sess.score + '/6 (' + pct + '%)</strong> — ' +
          (passedNow ? "Hệ thống đã ghi nhận <strong>FSRS Good</strong> cho cặp <strong>" + escapeHtml(activePair.a.word + " vs " + activePair.b.word) + "</strong>." : "Cần đúng ít nhất <strong>5/6 câu</strong> mới mở khóa Xanh FSRS (tránh ảo giác hiểu bài).") + "</p>" +
          '<div class="ipa-info-row"><strong>💡 Mẹo phân biệt:</strong> ' + escapeHtml(activePair.tip_vi) + "</div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">' +
          '<button type="button" class="btn btn-sm" data-hvpt-compare="a">🔊 Nghe A: ' + escapeHtml(activePair.a.word) + "</button>" +
          '<button type="button" class="btn btn-sm" data-hvpt-compare="b">🔊 Nghe B: ' + escapeHtml(activePair.b.word) + "</button>" +
          '<button type="button" class="btn btn-primary btn-sm" id="hvpt-retry-btn">↻ Làm lại 6 câu mới</button>' +
          "</div></div>";
      } else if (curItem) {
        var aCls = sess.answered
          ? (curItem.target === "a" ? "is-correct" : sess.lastChoice === "a" ? "is-wrong" : "")
          : "";
        var bCls = sess.answered
          ? (curItem.target === "b" ? "is-correct" : sess.lastChoice === "b" ? "is-wrong" : "")
          : "";
        var talkerBadge = curItem.voice === "female" ? "👩 Giọng Nữ BrE (Sonia)" : "👨 Giọng Nam BrE (Ryan)";
        stageHtml =
          '<div class="card" style="margin-bottom:0;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
          '<div>' +
          '<span class="badge badge-blue">Câu ' + (sess.idx + 1) + ' / 6</span> ' +
          '<span class="badge badge-purple">' + talkerBadge + "</span> " +
          '<span class="badge badge-slate">Đúng hiện tại: ' + sess.score + "</span>" +
          "</div>" +
          '<span style="font-size:12px;color:var(--text-muted);font-weight:600;">Cần ≥5/6 (≥83%) để lên Xanh FSRS</span>' +
          "</div>" +
          '<p style="margin:10px 0 8px;font-size:14px;font-weight:700;">Bấm nút phát âm dưới đây rồi chọn đúng từ bạn nghe được:</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<button type="button" class="btn btn-primary" id="hvpt-play-q-btn">🔊 Phát âm câu ' + (sess.idx + 1) + "/6</button>" +
          '<button type="button" class="btn btn-sm" data-hvpt-compare="a">Nghe thử A (' + escapeHtml(activePair.a.word) + ")</button>" +
          '<button type="button" class="btn btn-sm" data-hvpt-compare="b">Nghe thử B (' + escapeHtml(activePair.b.word) + ")</button>" +
          "</div>" +
          '<div class="hvpt-ab-cards">' +
          '<button type="button" class="hvpt-choice-card ' + aCls + '" data-hvpt-choose="a"' + (sess.answered ? " disabled" : "") + ">" +
          '<span class="badge badge-slate">Lựa chọn A</span>' +
          '<span class="hvpt-word">' + escapeHtml(activePair.a.word) + "</span>" +
          '<span class="hvpt-ipa">' + escapeHtml(activePair.a.ipa) + "</span>" +
          '<span style="font-size:12px;color:var(--text-muted);">' + escapeHtml(activePair.a.vi) + "</span>" +
          "</button>" +
          '<button type="button" class="hvpt-choice-card ' + bCls + '" data-hvpt-choose="b"' + (sess.answered ? " disabled" : "") + ">" +
          '<span class="badge badge-slate">Lựa chọn B</span>' +
          '<span class="hvpt-word">' + escapeHtml(activePair.b.word) + "</span>" +
          '<span class="hvpt-ipa">' + escapeHtml(activePair.b.ipa) + "</span>" +
          '<span style="font-size:12px;color:var(--text-muted);">' + escapeHtml(activePair.b.vi) + "</span>" +
          "</button>" +
          "</div>" +
          '<div aria-live="polite">' +
          (sess.answered
            ? '<div class="ipa-info-row" style="border-color:' + (sess.lastChoice === curItem.target ? "#a7f3d0" : "#fecaca") + ';background:' + (sess.lastChoice === curItem.target ? "#ecfdf5" : "#fef2f2") + ';">' +
              '<strong>' + (sess.lastChoice === curItem.target ? "✓ Chính xác!" : "✗ Nhầm rồi! Đáp án đúng là " + activePair[curItem.target].word + " (" + activePair[curItem.target].ipa + ").") + "</strong> " +
              escapeHtml(activePair.tip_vi) +
              '<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" id="hvpt-next-q-btn">' + (sess.idx >= 5 ? "Xem kết quả & Chấm FSRS →" : "Câu tiếp theo →") + "</button></div>" +
              "</div>"
            : '<div class="ipa-info-row"><strong>🎯 Bẫy Aptis:</strong> ' + escapeHtml(activePair.aptis_note) + "</div>") +
          "</div>" +
          "</div>";
      }
    }

    return (
      '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div><h3 class="card-title">👂 Luyện Tai HVPT A/B (20 Cặp Tối Thiểu BrE đa giọng)</h3>' +
      '<p class="card-subtitle">Ưu tiên cặp P0 chưa đạt · Phối hợp giọng Nữ (Sonia) &amp; Nam (Ryan) · Bắt buộc đạt ≥5/6 câu mới lên Xanh FSRS</p></div>' +
      '<span class="badge badge-green">' + passedCount + " / " + (data.minimalPairs || []).length + " cặp đã Xanh</span>" +
      "</div>" +
      '<div class="ipa-pairs-grid">' + pairButtonsHtml + "</div>" +
      stageHtml +
      "</div>"
    );
  }

  function highlightWeakTokens(text, tokens) {
    var html = escapeHtml(text);
    if (!Array.isArray(tokens) || !tokens.length) return html;
    var escaped = tokens
      .slice()
      .sort(function (a, b) { return b.length - a.length; })
      .map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    var re = new RegExp("\\b(" + escaped.join("|") + ")\\b", "gi");
    return html.replace(re, '<span class="cs-weak-token">$1</span>');
  }

  function normalizeDictation(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[.,!?;:'"“”‘’—–]/g, " ")
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderBridgeSubtab(data, ipaBranch) {
    var list = data.connectedSpeech || [];
    var bridgeDone = ipaBranch.bridgeDone || {};
    var selected = list.find(function (c) { return c.id === state.selectedBridgeId; }) || list[0];
    var doneCount = list.filter(function (c) { return !!bridgeDone[c.id]; }).length;

    var selectorHtml = list.map(function (c, i) {
      var isDone = !!bridgeDone[c.id];
      var isSel = selected && c.id === selected.id;
      return (
        '<button type="button" class="pill ' + (isSel ? "active" : "") + '" data-cs-pick="' + escapeHtml(c.id) + '">' +
        (isDone ? "✓ " : "") + (i + 1) + ". " + escapeHtml(c.mockRef.replace(/Mock (\d+) · Part (\d+).*/, "M$1 P$2")) +
        "</button>"
      );
    }).join("");

    if (!selected) return '<div class="card">Chưa có dữ liệu nối âm.</div>';

    var isJungle = state.bridgeMode === "jungle";
    var bodyText = isJungle
      ? '<div style="font-size:15px;font-weight:700;margin-bottom:6px;">' + highlightWeakTokens(selected.greenhouse_text, selected.weak_tokens) + "</div>" +
        '<div style="font-family:var(--mono);font-size:13.5px;color:#92400e;margin-bottom:8px;">' + escapeHtml(selected.jungle_ipa) + "</div>" +
        '<div style="font-size:12.5px;color:var(--text);"><strong>🔍 Cơ chế nối âm &amp; nuốt âm:</strong> ' + escapeHtml(selected.rule_vi) + "</div>"
      : '<div style="font-size:15.5px;font-weight:600;margin-bottom:6px;">' + escapeHtml(selected.greenhouse_text) + "</div>" +
        '<div style="font-family:var(--mono);font-size:13px;color:var(--primary-dark);">' + escapeHtml(selected.greenhouse_ipa) + "</div>" +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:6px;">📖 Chế độ Nhà kính: Đọc tách từng từ rõ ràng theo từ điển — hãy gạt sang <strong>Jungle</strong> để thấy băng thi thật nén thế nào!</div>';

    var promptRendered = escapeHtml(selected.dict_prompt).replace(
      "[___]",
      '<mark style="background:#fef08a;padding:1px 8px;border-radius:5px;font-weight:800;">[ ... gõ từ bị nuốt ... ]</mark>'
    );

    return (
      '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div><h3 class="card-title">🌉 Nối Âm Phòng Thi (Greenhouse ↔ Jungle · 8 Câu Thật)</h3>' +
      '<p class="card-subtitle">Trích 100% từ MP3 thật trong đề Listening Mock 1–3 · Tăng tốc độ bậc thang 0.75x → 0.9x → 1.0x (giữ nguyên cao độ)</p></div>' +
      '<span class="badge badge-green">' + doneCount + " / " + list.length + " đoạn hoàn thành</span>" +
      "</div>" +
      '<div class="pill-row">' + selectorHtml + "</div>" +
      '<div class="cs-card">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
      '<strong>' + escapeHtml(selected.mockRef) + "</strong>" +
      '<span class="badge badge-slate">' + escapeHtml(selected.audioSrc) + "</span>" +
      "</div>" +
      '<div class="cs-audio-bar">' +
      '<span style="font-size:12px;font-weight:700;color:var(--text-muted);">Tốc độ:</span>' +
      [0.75, 0.9, 1.0].map(function (r) {
        return '<button type="button" class="pill ' + (Math.abs(state.bridgeRate - r) < 0.01 ? "active" : "") + '" data-cs-rate="' + r + '">' + r.toFixed(2).replace(/\.00$/, ".0") + "x</button>";
      }).join("") +
      '<button type="button" class="btn btn-primary btn-sm" id="cs-play-excerpt-btn">▶ Nghe câu trích (' + state.bridgeRate + "x)</button>" +
      '<button type="button" class="btn btn-sm" id="cs-play-full-btn">▶ Nghe toàn file MP3</button>' +
      '<button type="button" class="btn btn-sm" id="cs-stop-btn">⏹ Dừng</button>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
      '<button type="button" class="ipa-toggle-pill ' + (!isJungle ? "is-active" : "") + '" data-cs-mode="greenhouse" aria-pressed="' + (!isJungle ? "true" : "false") + '">📖 Đọc tách từ (Greenhouse)</button>' +
      '<button type="button" class="ipa-toggle-pill ' + (isJungle ? "is-active" : "") + '" data-cs-mode="jungle" aria-pressed="' + (isJungle ? "true" : "false") + '">🎧 Thực tế băng thi (Jungle)</button>' +
      "</div>" +
      '<div class="cs-transcript-box ' + (isJungle ? "is-jungle" : "") + '">' + bodyText + "</div>" +
      '<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--border);">' +
      '<div style="font-size:13px;font-weight:800;margin-bottom:6px;">✍️ Micro-Dictation (Nghe &amp; gõ 2–3 từ bị nuốt âm):</div>' +
      '<p style="margin:0 0 8px;font-size:14px;">' + promptRendered + "</p>" +
      '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">' +
      '<label for="cs-dict-input" class="visually-hidden">Điền cụm từ bị nuốt âm</label>' +
      '<input type="text" id="cs-dict-input" value="' + escapeHtml(state.bridgeInput) + '" placeholder="Gõ cụm từ nghe được (vd: booked in for a)..." style="flex:1 1 240px;padding:7px 10px;border:1px solid var(--border-strong);border-radius:8px;font-size:13.5px;" />' +
      '<button type="button" class="btn btn-success btn-sm" id="cs-check-dict-btn">✓ Kiểm tra</button>' +
      '<button type="button" class="btn btn-sm" id="cs-hint-dict-btn">👁️ Xem đáp án</button>' +
      "</div>" +
      '<div aria-live="polite" style="margin-top:8px;">' +
      (state.bridgeCheckResult
        ? '<div class="ipa-info-row" style="border-color:' + (state.bridgeCheckResult.ok ? "#a7f3d0" : "#fecaca") + ';background:' + (state.bridgeCheckResult.ok ? "#ecfdf5" : "#fef2f2") + ';">' +
          (state.bridgeCheckResult.ok
            ? "<strong>✓ Chính xác tuyệt đối!</strong> Đáp án: <code>" + escapeHtml(selected.dict_answer) + "</code>. Bạn đã mở khóa đoạn nối âm này."
            : "<strong>✗ Chưa khớp.</strong> Đáp án chuẩn: <code>" + escapeHtml(selected.dict_answer) + "</code>. Hãy nghe lại ở 0.75x rồi gõ lại cho chuẩn tai!") +
          "</div>"
        : "") +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderRulesSubtab(data, ipaBranch) {
    var rules = data.rules || {};
    var roadmap = data.roadmap21d || [];
    var roadmapDone = ipaBranch.roadmapDone || {};
    var doneDays = 0;
    roadmap.forEach(function (w) {
      (w.days || []).forEach(function (d) {
        if (roadmapDone[d.day] || roadmapDone["day" + d.day]) doneDays++;
      });
    });

    var activeRuleHtml = "";
    if (state.ruleTab === "ed" || state.ruleTab === "es") {
      var tree = state.ruleTab === "ed" ? rules.endings_ed : rules.endings_es;
      if (tree) {
        activeRuleHtml =
          '<h4 style="margin:0 0 4px;">' + escapeHtml(tree.title) + "</h4>" +
          '<p style="margin:0 0 10px;font-size:12.5px;color:var(--text-muted);">' + escapeHtml(tree.subtitle) + "</p>" +
          '<div class="grid-3">' +
          (tree.branches || []).map(function (br) {
            return (
              '<div class="card" style="margin-bottom:0;border-top:4px solid var(--' + escapeHtml(br.color) + ');">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">' +
              '<strong style="font-size:15px;font-family:var(--mono);">' + escapeHtml(br.badge) + "</strong>" +
              "</div>" +
              '<p style="margin:0 0 6px;font-size:12.5px;"><strong>Điều kiện:</strong> ' + escapeHtml(br.condition) + "</p>" +
              '<p style="margin:0 0 8px;font-size:12px;color:var(--primary-dark);font-weight:700;">💡 ' + escapeHtml(br.mnemonic) + "</p>" +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              (br.examples || []).map(function (ex) {
                return '<button type="button" class="btn btn-xs" data-rule-speak="' + escapeHtml(ex.word) + '">🔊 ' + escapeHtml(ex.word) + " (" + escapeHtml(ex.ipa) + ")</button>";
              }).join("") +
              "</div></div>"
            );
          }).join("") +
          "</div>";
      }
    } else if (state.ruleTab === "clipping" && rules.pre_fortis_clipping) {
      var pf = rules.pre_fortis_clipping;
      activeRuleHtml =
        '<h4 style="margin:0 0 4px;">' + escapeHtml(pf.title) + "</h4>" +
        '<p style="margin:0 0 6px;font-size:13px;">' + escapeHtml(pf.summary) + "</p>" +
        '<p style="margin:0 0 10px;font-size:12.5px;color:var(--text-muted);">' + escapeHtml(pf.why_vi) + "</p>" +
        '<div class="grid-2">' +
        (pf.contrasts || []).map(function (c) {
          var sw = c.short.split(" ")[0];
          var lw = c.long.split(" ")[0];
          return (
            '<div class="card" style="margin-bottom:0;">' +
            '<div class="ipa-clipping-bars">' +
            '<div class="ipa-clip-bar-row"><button type="button" class="btn btn-xs" data-rule-speak="' + escapeHtml(sw) + '">🔊 ' + escapeHtml(c.short) + '</button><span class="ipa-clip-fill" style="width:52px;background:var(--primary);"></span><span>Ngắn 1.0x</span></div>' +
            '<div class="ipa-clip-bar-row"><button type="button" class="btn btn-xs" data-rule-speak="' + escapeHtml(lw) + '">🔊 ' + escapeHtml(c.long) + '</button><span class="ipa-clip-fill" style="width:86px;background:var(--success);"></span><span>Dài 1.5x</span></div>' +
            "</div>" +
            '<p style="margin:6px 0 0;font-size:12px;color:var(--text-muted);">' + escapeHtml(c.note) + "</p>" +
            "</div>"
          );
        }).join("") +
        "</div>";
    } else if (state.ruleTab === "stress") {
      activeRuleHtml =
        '<div class="grid-2">' +
        (rules.word_stress || []).map(function (st) {
          return (
            '<div class="card" style="margin-bottom:0;">' +
            '<strong style="font-size:13.5px;color:var(--primary-dark);">' + escapeHtml(st.title) + "</strong>" +
            '<div style="font-size:12.5px;font-weight:700;color:var(--accent);margin:4px 0;">' + escapeHtml(st.pattern) + "</div>" +
            '<div style="font-size:12px;color:var(--text);margin-bottom:4px;">' + escapeHtml((st.examples || []).join(" · ")) + "</div>" +
            '<div style="font-size:11.5px;color:var(--text-muted);">💡 ' + escapeHtml(st.vi_tip) + "</div>" +
            "</div>"
          );
        }).join("") +
        "</div>";
    }

    var quizList = rules.quickQuiz || [];
    var qItem = quizList[state.quizIdx % Math.max(1, quizList.length)];
    var qPicked = qItem ? state.quizAnswers[qItem.id] : undefined;
    var quizHtml = qItem
      ? '<div class="card" style="margin-top:14px;background:var(--surface-alt);">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
        '<strong>⚡ Bài kiểm tra 3 giây (' + ((state.quizIdx % quizList.length) + 1) + "/" + quizList.length + ")</strong>" +
        '<button type="button" class="btn btn-xs" data-rule-speak="' + escapeHtml(qItem.word) + '">🔊 Nghe từ "' + escapeHtml(qItem.word) + '"</button>' +
        "</div>" +
        '<p style="margin:0 0 8px;font-size:13.5px;font-weight:700;">' + escapeHtml(qItem.stem) + "</p>" +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        qItem.options.map(function (opt, idx) {
          var cls = "btn btn-sm";
          if (qPicked !== undefined) {
            if (idx === qItem.answer) cls += " btn-success";
            else if (idx === qPicked) cls += " is-wrong";
          }
          return '<button type="button" class="' + cls + '" data-rule-quiz-opt="' + idx + '">' + escapeHtml(opt) + "</button>";
        }).join("") +
        "</div>" +
        (qPicked !== undefined
          ? '<div class="ipa-info-row" style="margin-top:8px;"><strong>' + (qPicked === qItem.answer ? "✓ Chuẩn!" : "✗ Chưa đúng.") + "</strong> " + escapeHtml(qItem.explain) +
            ' <button type="button" class="btn btn-xs" id="rule-quiz-next-btn" style="margin-left:8px;">Câu tiếp →</button></div>'
          : "") +
        "</div>"
      : "";

    var roadmapHtml =
      '<div class="card" style="margin-bottom:0;">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div><h3 class="card-title">📅 Lộ trình IPA Thực chiến 21 Ngày</h3>' +
      '<p class="card-subtitle">Lưu tự động vào hồ sơ · Mỗi ngày có nhiệm vụ nối thẳng sang Output (Speaking/Writing)</p></div>' +
      '<span class="badge badge-green">' + doneDays + " / 21 ngày</span>" +
      "</div>" +
      '<div class="ipa-info-row" style="border-color:#fcd34d;background:#fffbeb;">' +
      "<strong>⚠️ Cảnh báo LFL ≤ 25% (Chống bẫy học lý thuyết suông):</strong> Chỉ dành tối đa <strong>15–20 phút/ngày</strong> trong mô-đun IPA &amp; Ngữ âm; luôn dành <strong>≥75% thời gian</strong> cho Nghe, Đọc, Nói, Viết thực chiến ngay mỗi ngày!" +
      "</div>" +
      '<div class="ipa-roadmap-grid">' +
      roadmap.map(function (wk) {
        return (
          '<div class="card" style="margin-bottom:0;">' +
          '<h4 style="margin:0 0 2px;font-size:14.5px;color:var(--primary-dark);">' + escapeHtml(wk.title) + "</h4>" +
          '<p style="margin:0 0 10px;font-size:11.5px;color:var(--text-muted);">' + escapeHtml(wk.badge) + "</p>" +
          (wk.days || []).map(function (d) {
            var checked = !!(roadmapDone[d.day] || roadmapDone["day" + d.day]);
            var jumps = (d.target_nodes || []).map(function (nid) {
              return '<button type="button" class="btn btn-xs" data-ipa-jump="' + escapeHtml(nid) + '">Mở ' + escapeHtml(nid) + "</button>";
            }).join(" ");
            return (
              '<div class="ipa-day-row ' + (checked ? "is-done" : "") + '">' +
              '<input type="checkbox" id="ipa-day-chk-' + d.day + '" data-ipa-day="' + d.day + '"' + (checked ? " checked" : "") + ' style="margin-top:3px;width:17px;height:17px;accent-color:var(--success);cursor:pointer;" />' +
              '<div style="flex:1 1 auto;min-width:0;">' +
              '<label for="ipa-day-chk-' + d.day + '" style="font-size:13px;font-weight:800;cursor:pointer;display:block;">Ngày ' + d.day + ": " + escapeHtml(d.title) + "</label>" +
              '<div style="font-size:12px;color:var(--text-muted);margin:2px 0;">' + escapeHtml(d.focus) + "</div>" +
              '<div style="font-size:11.5px;color:var(--accent);font-weight:700;margin-bottom:4px;">🗣️ Output hôm nay: ' + escapeHtml(d.output_bridge) + "</div>" +
              '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + jumps + "</div>" +
              "</div></div>"
            );
          }).join("") +
          "</div>"
        );
      }).join("") +
      "</div>" +
      "</div>";

    return (
      '<div class="card">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div><h3 class="card-title">⚡ Quy tắc 3 giây: Đuôi -s/-ed, Trọng âm &amp; Pre-Fortis Clipping</h3>' +
      '<p class="card-subtitle">Giải mã 80% mặt chữ tiếng Anh không cần học vẹt hàn lâm</p></div>' +
      "</div>" +
      '<div class="pill-row">' +
      '<button type="button" class="pill ' + (state.ruleTab === "ed" ? "active" : "") + '" data-rule-tab="ed">-ed (/t, d, ɪd/)</button>' +
      '<button type="button" class="pill ' + (state.ruleTab === "es" ? "active" : "") + '" data-rule-tab="es">-s / -es (/s, z, ɪz/)</button>' +
      '<button type="button" class="pill ' + (state.ruleTab === "clipping" ? "active" : "") + '" data-rule-tab="clipping">Pre-Fortis Clipping</button>' +
      '<button type="button" class="pill ' + (state.ruleTab === "stress" ? "active" : "") + '" data-rule-tab="stress">6 Luật Trọng Âm</button>' +
      "</div>" +
      activeRuleHtml +
      quizHtml +
      "</div>" +
      roadmapHtml
    );
  }

  // ==================== MAIN RENDER & EVENT BINDING ====================
  function render() {
    var root = state.mountedEl || global.document.getElementById(ROOT_ID);
    if (!root) return;
    state.mountedEl = root;
    injectScopedStyles();

    var data = getData();
    var ipaBranch = getIpaBranch();
    if (!state.regional || state.regional === "none") {
      if (ipaBranch.regional && ipaBranch.regional !== "none") {
        state.regional = ipaBranch.regional;
      }
    }

    var badgeText = "🎧 Chạm âm bất kỳ để nghe mẫu BrE";
    var badgeCls = "voice-badge";
    if (state.voiceTier === "mp3") {
      badgeText = "🎧 Studio BrE MP3";
      badgeCls += " is-mp3";
    } else if (state.voiceTier === "system_gb") {
      badgeText = "🔊 System en-GB";
      badgeCls += " is-system-gb";
    } else if (state.voiceTier === "fallback") {
      badgeText = "⚠️ Giọng máy không phải BrE — bật Edge/Chrome hoặc kết nối BrE";
      badgeCls += " is-fallback";
    }

    var tabs = [
      { id: "chart", label: "🎛️ Bảng 44 Âm Underhill + Khẩu Hình SVG" },
      { id: "hvpt", label: "👂 Luyện Tai HVPT A/B (20 Cặp)" },
      { id: "bridge", label: "🌉 Nối Âm Phòng Thi (Greenhouse ↔ Jungle)" },
      { id: "rules", label: "⚡ Trọng Âm, -s/-ed & Lộ Trình 21 Ngày" }
    ];

    var headerHtml =
      '<div class="card" style="margin-bottom:14px;">' +
      '<div class="card-header" style="margin-bottom:10px;">' +
      '<div>' +
      '<h2 class="card-title">🎙️ IPA &amp; Ngữ Âm Thực Chiến Anh–Anh (BrE → B2)</h2>' +
      '<p class="card-subtitle">Ưu tiên 16 âm P0 sát thủ cho người Việt · Kéo điểm Aptis Listening ≥34/50 &amp; Speaking ≥41/50</p>' +
      "</div>" +
      '<span id="ipa-voice-badge" class="' + badgeCls + '">' + escapeHtml(badgeText) + "</span>" +
      "</div>" +
      '<div class="ipa-tablist" role="tablist" aria-label="Phân hệ luyện phát âm IPA">' +
      tabs.map(function (t) {
        var sel = state.subtab === t.id;
        return '<button type="button" role="tab" class="ipa-tab-btn" id="ipa-tab-' + t.id + '" data-ipa-subtab="' + t.id + '" aria-selected="' + (sel ? "true" : "false") + '" tabindex="' + (sel ? "0" : "-1") + '">' + escapeHtml(t.label) + "</button>";
      }).join("") +
      "</div>" +
      "</div>";

    var panelContent = "";
    if (state.subtab === "chart") panelContent = renderChartSubtab(data, ipaBranch);
    else if (state.subtab === "hvpt") panelContent = renderHvptSubtab(data, ipaBranch);
    else if (state.subtab === "bridge") panelContent = renderBridgeSubtab(data, ipaBranch);
    else panelContent = renderRulesSubtab(data, ipaBranch);

    root.innerHTML =
      headerHtml +
      '<div role="tabpanel" aria-labelledby="ipa-tab-' + escapeHtml(state.subtab) + '">' +
      panelContent +
      "</div>";

    wireEvents(root, data);
  }

  function wireEvents(root, data) {
    // Subtab switching & keyboard left/right support
    var tabButtons = Array.prototype.slice.call(root.querySelectorAll("[data-ipa-subtab]"));
    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        stopAllPlayback();
        if (state.pingPongPhase === "recording") destroyRecorder();
        state.subtab = btn.getAttribute("data-ipa-subtab");
        render();
      });
      btn.addEventListener("keydown", function (e) {
        var nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabButtons.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabButtons.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          var targetBtn = tabButtons[nextIdx];
          state.subtab = targetBtn.getAttribute("data-ipa-subtab");
          render();
          var newBtn = root.querySelector('[data-ipa-subtab="' + state.subtab + '"]');
          if (newBtn) newBtn.focus();
        }
      });
    });

    // Subtab 1: Scope & Regional filters
    root.querySelectorAll("[data-ipa-scope]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.p0Only = btn.getAttribute("data-ipa-scope") === "p0";
        render();
      });
    });

    var regSelect = root.querySelector("#ipa-region-select");
    if (regSelect) {
      regSelect.addEventListener("change", function () {
        state.regional = regSelect.value;
        saveIpaPatch({ regional: state.regional });
        try {
          if (APTIS.store && typeof APTIS.store.patchBranch === "function") {
            APTIS.store.patchBranch("userProfile", { regionalBranch: state.regional });
          }
        } catch (e) {}
        render();
      });
    }

    // Phoneme cells
    root.querySelectorAll("[data-ipa-phoneme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pid = btn.getAttribute("data-ipa-phoneme");
        if (pid !== state.selectedPhonemeId) {
          destroyRecorder();
        }
        state.selectedPhonemeId = pid;
        var p = (data.phonemes || []).find(function (item) { return item.id === pid; });
        render();
        if (p) {
          playWordOrClip(p.clip, (p.examples && p.examples[0] && p.examples[0].word) || p.ipa);
        }
      });
    });

    // Selected phoneme play & examples
    var playSelBtn = root.querySelector("#ipa-play-selected-btn");
    if (playSelBtn) {
      playSelBtn.addEventListener("click", function () {
        var p = (data.phonemes || []).find(function (item) { return item.id === state.selectedPhonemeId; });
        if (p) playWordOrClip(p.clip, (p.examples && p.examples[0] && p.examples[0].word) || p.ipa);
      });
    }

    root.querySelectorAll("[data-ipa-ex-clip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var c = btn.getAttribute("data-ipa-ex-clip");
        var w = btn.getAttribute("data-ipa-ex-word");
        playWordOrClip(c, w);
      });
    });

    // Ping-Pong A/B Mirror Recorder
    var recToggle = root.querySelector("#ipa-rec-toggle-btn");
    if (recToggle) {
      recToggle.addEventListener("click", function () {
        if (!APTIS.audio || typeof APTIS.audio.createRecorder !== "function") {
          state.recError = "Trình phát ghi âm chưa sẵn sàng.";
          render();
          return;
        }
        if (state.pingPongPhase === "recording" && activeRecorder) {
          activeRecorder.stop();
          return;
        }
        destroyRecorder();
        state.recError = "";
        activeRecorder = APTIS.audio.createRecorder({
          maxSeconds: 15,
          onTick: function (sec, maxSec) {
            state.recTimerText = "🔴 " + sec + "s / " + maxSec + "s";
            var badgeEl = state.mountedEl && state.mountedEl.querySelector(".ipa-pingpong-box .badge-red");
            if (badgeEl) badgeEl.textContent = state.recTimerText;
          },
          onStop: function () {
            state.pingPongPhase = "ready";
            state.recTimerText = "✓ Đã ghi âm xong";
            render();
          },
          onError: function (msg) {
            state.pingPongPhase = "idle";
            state.recTimerText = "";
            state.recError = String(msg || "Không thể ghi âm.");
            render();
          }
        });
        state.pingPongPhase = "recording";
        state.recTimerText = "🔴 0s / 15s";
        render();
        activeRecorder.start();
      });
    }

    var recPlay = root.querySelector("#ipa-rec-play-btn");
    if (recPlay) {
      recPlay.addEventListener("click", function () {
        if (activeRecorder) activeRecorder.playRecording();
      });
    }

    var pingPongBtn = root.querySelector("#ipa-pingpong-btn");
    if (pingPongBtn) {
      pingPongBtn.addEventListener("click", function () {
        var p = (data.phonemes || []).find(function (item) { return item.id === state.selectedPhonemeId; });
        if (!p || !activeRecorder) return;
        stopAllPlayback();
        playWordOrClip(p.clip, (p.examples && p.examples[0] && p.examples[0].word) || p.ipa, {
          onEnd: function () {
            pingPongTimeout = setTimeout(function () {
              if (activeRecorder) activeRecorder.playRecording();
            }, 350);
          }
        });
      });
    }

    var selfConfirmBtn = root.querySelector("#ipa-self-confirm-btn");
    if (selfConfirmBtn) {
      selfConfirmBtn.addEventListener("click", function () {
        reviewNodeFsrs(state.selectedPhonemeId, 3);
        bumpAutopilotIpa(3);
        render();
      });
    }

    // Subtab 2: HVPT
    root.querySelectorAll("[data-hvpt-pair]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopAllPlayback();
        var pid = btn.getAttribute("data-hvpt-pair");
        state.selectedPairId = pid;
        state.hvptSession = createHvptSession(pid);
        render();
      });
    });

    var hvptPlayQ = root.querySelector("#hvpt-play-q-btn");
    if (hvptPlayQ) {
      hvptPlayQ.addEventListener("click", function () {
        var pair = (data.minimalPairs || []).find(function (p) { return p.id === state.selectedPairId; });
        var sess = state.hvptSession;
        if (pair && sess && sess.items[sess.idx]) {
          playHvptQuestion(pair, sess.items[sess.idx]);
        }
      });
    }

    root.querySelectorAll("[data-hvpt-compare]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var side = btn.getAttribute("data-hvpt-compare");
        var pair = (data.minimalPairs || []).find(function (p) { return p.id === state.selectedPairId; });
        if (!pair || !pair[side]) return;
        playWordOrClip(pair[side].clip, pair[side].speakText || pair[side].word);
      });
    });

    root.querySelectorAll("[data-hvpt-choose]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sess = state.hvptSession;
        if (!sess || sess.answered || sess.finished) return;
        var choice = btn.getAttribute("data-hvpt-choose");
        var cur = sess.items[sess.idx];
        sess.answered = true;
        sess.lastChoice = choice;
        if (choice === cur.target) {
          sess.score++;
        }
        render();
      });
    });

    var hvptNext = root.querySelector("#hvpt-next-q-btn");
    if (hvptNext) {
      hvptNext.addEventListener("click", function () {
        var sess = state.hvptSession;
        if (!sess) return;
        if (sess.idx >= 5) {
          sess.finished = true;
          var passed = sess.score >= 5; // >= 83% active retrieval gate!
          var ipaBr = getIpaBranch();
          var prev = ipaBr.pairStats[sess.pairId] || { best: 0, passed: false };
          var nextStats = {};
          nextStats[sess.pairId] = {
            last: sess.score,
            best: Math.max(prev.best || 0, sess.score),
            passed: !!(prev.passed || passed)
          };
          saveIpaPatch({ pairStats: Object.assign({}, ipaBr.pairStats, nextStats) });
          reviewNodeFsrs(sess.pairId, passed ? 3 : 1);
          bumpAutopilotIpa(5);
        } else {
          sess.idx++;
          sess.answered = false;
          sess.lastChoice = null;
        }
        render();
        if (sess && !sess.finished) {
          var pair = (data.minimalPairs || []).find(function (p) { return p.id === state.selectedPairId; });
          if (pair && sess.items[sess.idx]) playHvptQuestion(pair, sess.items[sess.idx]);
        }
      });
    }

    var hvptRetry = root.querySelector("#hvpt-retry-btn");
    if (hvptRetry) {
      hvptRetry.addEventListener("click", function () {
        state.hvptSession = createHvptSession(state.selectedPairId);
        render();
      });
    }

    // Subtab 3: Connected Speech Bridge
    root.querySelectorAll("[data-cs-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopAllPlayback();
        state.selectedBridgeId = btn.getAttribute("data-cs-pick");
        state.bridgeInput = "";
        state.bridgeCheckResult = null;
        render();
      });
    });

    root.querySelectorAll("[data-cs-rate]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.bridgeRate = parseFloat(btn.getAttribute("data-cs-rate")) || 1.0;
        render();
      });
    });

    root.querySelectorAll("[data-cs-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.bridgeMode = btn.getAttribute("data-cs-mode");
        render();
      });
    });

    var csPlayExcerpt = root.querySelector("#cs-play-excerpt-btn");
    if (csPlayExcerpt) {
      csPlayExcerpt.addEventListener("click", function () {
        var item = (data.connectedSpeech || []).find(function (c) { return c.id === state.selectedBridgeId; });
        if (!item) return;
        if (APTIS.audio && typeof APTIS.audio.playSegment === "function") {
          APTIS.audio.playSegment({
            src: item.audioSrc,
            start: item.startSec || 0,
            end: item.endSec || undefined,
            rate: state.bridgeRate,
            fallbackText: item.greenhouse_text,
            onQuality: updateVoiceBadgeUI
          });
        }
      });
    }

    var csPlayFull = root.querySelector("#cs-play-full-btn");
    if (csPlayFull) {
      csPlayFull.addEventListener("click", function () {
        var item = (data.connectedSpeech || []).find(function (c) { return c.id === state.selectedBridgeId; });
        if (!item) return;
        if (APTIS.audio && typeof APTIS.audio.playSegment === "function") {
          APTIS.audio.playSegment({
            src: item.audioSrc,
            start: 0,
            rate: state.bridgeRate,
            fallbackText: item.greenhouse_text,
            onQuality: updateVoiceBadgeUI
          });
        }
      });
    }

    var csStop = root.querySelector("#cs-stop-btn");
    if (csStop) {
      csStop.addEventListener("click", stopAllPlayback);
    }

    var dictInput = root.querySelector("#cs-dict-input");
    if (dictInput) {
      dictInput.addEventListener("input", function () {
        state.bridgeInput = dictInput.value;
      });
    }

    var checkDictBtn = root.querySelector("#cs-check-dict-btn");
    if (checkDictBtn) {
      checkDictBtn.addEventListener("click", function () {
        var item = (data.connectedSpeech || []).find(function (c) { return c.id === state.selectedBridgeId; });
        if (!item) return;
        var normUser = normalizeDictation(state.bridgeInput);
        var normAns = normalizeDictation(item.dict_answer);
        var ok = normUser.length > 0 && normUser === normAns;
        state.bridgeCheckResult = { ok: ok, expected: item.dict_answer };
        if (ok) {
          var ipaBr = getIpaBranch();
          var patch = {};
          patch[item.id] = true;
          saveIpaPatch({ bridgeDone: Object.assign({}, ipaBr.bridgeDone, patch) });
          reviewNodeFsrs(item.id, 3);
          bumpAutopilotIpa(5);
        }
        render();
      });
    }

    var hintDictBtn = root.querySelector("#cs-hint-dict-btn");
    if (hintDictBtn) {
      hintDictBtn.addEventListener("click", function () {
        var item = (data.connectedSpeech || []).find(function (c) { return c.id === state.selectedBridgeId; });
        if (!item) return;
        state.bridgeInput = item.dict_answer;
        render();
      });
    }

    // Subtab 4: Rules & 21-Day Roadmap
    root.querySelectorAll("[data-rule-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.ruleTab = btn.getAttribute("data-rule-tab");
        render();
      });
    });

    root.querySelectorAll("[data-rule-speak]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var w = btn.getAttribute("data-rule-speak");
        var slug = findClipForWord(data, w);
        playWordOrClip(slug, w);
      });
    });

    root.querySelectorAll("[data-rule-quiz-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var quizList = (data.rules && data.rules.quickQuiz) || [];
        var q = quizList[state.quizIdx % Math.max(1, quizList.length)];
        if (!q) return;
        state.quizAnswers[q.id] = parseInt(btn.getAttribute("data-rule-quiz-opt"), 10);
        render();
      });
    });

    var qNext = root.querySelector("#rule-quiz-next-btn");
    if (qNext) {
      qNext.addEventListener("click", function () {
        state.quizIdx++;
        render();
      });
    }

    root.querySelectorAll("[data-ipa-day]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        var dayNum = chk.getAttribute("data-ipa-day");
        var ipaBr = getIpaBranch();
        var nextRm = Object.assign({}, ipaBr.roadmapDone);
        nextRm[dayNum] = !!chk.checked;
        saveIpaPatch({ roadmapDone: nextRm });
        try {
          if (APTIS.store && typeof APTIS.store.patchBranch === "function") {
            var rmPatch = {};
            rmPatch[dayNum] = !!chk.checked;
            var curProf = getStoreState().userProfile || {};
            APTIS.store.patchBranch("userProfile", { roadmap21d: Object.assign({}, curProf.roadmap21d || {}, rmPatch) });
          }
        } catch (e) {}
        if (chk.checked) bumpAutopilotIpa(5);
        render();
      });
    });

    root.querySelectorAll("[data-ipa-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openNode(btn.getAttribute("data-ipa-jump"));
      });
    });
  }

  function findClipForWord(data, word) {
    var clean = String(word || "").toLowerCase().trim();
    var manifest = (APTIS.data && APTIS.data.ipaAudioManifest) || {};
    var candidates = [];
    var phonemes = data.phonemes || [];
    for (var i = 0; i < phonemes.length; i++) {
      var exs = phonemes[i].examples || [];
      for (var j = 0; j < exs.length; j++) {
        if (String(exs[j].word || "").toLowerCase() === clean && exs[j].clip) {
          candidates.push(exs[j].clip);
        }
      }
    }
    var pairs = data.minimalPairs || [];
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

  // ==================== PUBLIC API: mount & openNode ====================
  function mount(targetEl) {
    var el = targetEl || (global.document && global.document.getElementById(ROOT_ID));
    if (!el) return false;
    state.mountedEl = el;
    render();
    return true;
  }

  function openNode(rawId) {
    var id = getRawId(rawId);
    var data = getData();
    if (!state.mountedEl && global.document) {
      state.mountedEl = global.document.getElementById(ROOT_ID);
    }

    var ph = (data.phonemes || []).find(function (p) { return p.id === id; });
    if (ph) {
      state.subtab = "chart";
      if (ph.priority !== "P0") state.p0Only = false;
      state.selectedPhonemeId = ph.id;
      destroyRecorder();
      render();
      return true;
    }

    var pair = (data.minimalPairs || []).find(function (m) { return m.id === id; });
    if (pair) {
      state.subtab = "hvpt";
      state.selectedPairId = pair.id;
      state.hvptSession = createHvptSession(pair.id);
      render();
      return true;
    }

    var cs = (data.connectedSpeech || []).find(function (c) { return c.id === id; });
    if (cs || id === "cs_bridge" || id.indexOf("cs_") === 0 || id.indexOf("br_") === 0) {
      state.subtab = "bridge";
      if (cs) state.selectedBridgeId = cs.id;
      state.bridgeInput = "";
      state.bridgeCheckResult = null;
      render();
      return true;
    }

    if (id.indexOf("rule") === 0 || id.indexOf("stress") === 0 || id.indexOf("roadmap") === 0 || id === "ed" || id === "es") {
      state.subtab = "rules";
      if (id === "ed" || id === "es" || id === "stress" || id === "clipping") state.ruleTab = id;
      render();
      return true;
    }

    // Fallback: open chart
    state.subtab = "chart";
    render();
    return false;
  }

  APTIS.modules.ipa = {
    mount: mount,
    openNode: openNode
  };

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", function () {
        if (global.document.getElementById(ROOT_ID)) mount();
      });
    } else if (global.document.getElementById(ROOT_ID)) {
      mount();
    }
  }
})(window);
