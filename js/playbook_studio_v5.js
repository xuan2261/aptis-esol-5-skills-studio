/* Aptis ESOL 5-Skills Master Studio v5.0 — Playbook Studio & ExamGuard (IIFE Classic Script) */
(function (global) {
  "use strict";
  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};
  APTIS.modules = APTIS.modules || {};

  var WR_KEY = "aptis_writing_studio_b2c1_v1";
  var T_IDS = ["core-timer-toggle", "reading-timer-toggle", "listening-timer-toggle"];
  var T_SEL = "#core-timer-toggle,#reading-timer-toggle,#listening-timer-toggle,#core-timer-reset,#reading-timer-reset,#listening-timer-reset";
  var SIG_RE = /\b(actually|instead|however|although|unfortunately|originally|despite|since|first|later|eventually|today|therefore|not only|rarely|eliminated|completely|never|yet|whereas|while|consequently)\b/gi;
  var ROTE_RE = /(^|\b)(câu\s*)?\d+\s*[:.\-]?\s*[ABCD](\b|$)/i;
  var BARE_RE = /^[A-Da-d1-4][\.\)\s]*$/;

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function normText(s) {
    var v = String(s == null ? "" : s).toLowerCase().trim();
    if (v.normalize) try { v = v.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return v.replace(/đ/g, "d").replace(/\s+/g, " ");
  }
  function hiSig(s) { return esc(s).replace(SIG_RE, '<mark class="pb-sig">$1</mark>'); }
  function hiTrig(st, sp) {
    var s = String(st == null ? "" : st), p = String(sp == null ? "" : sp), i = p ? s.indexOf(p) : -1;
    return i === -1 ? esc(s) : esc(s.slice(0, i)) + '<mark class="pb-xray-span">' + esc(p) + "</mark>" + esc(s.slice(i + p.length));
  }
  function shuffleFY(a) {
    var o = (a || []).slice(), i, j, t;
    for (i = o.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = o[i]; o[i] = o[j]; o[j] = t; }
    return o;
  }
  function shuffleSat(n) {
    var a = [], i, j, t;
    for (i = 0; i < n; i++) a.push(i);
    if (n <= 1) return a;
    for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * i); t = a[i]; a[i] = a[j]; a[j] = t; }
    for (i = 0; i < n; i++) if (a[i] === i) return a.map(function (_, k) { return (k + 1) % n; });
    return a;
  }
  function countWords(t) { var m = String(t == null ? "" : t).replace(/\[[A-Z0-9_]+\]/g, " ").match(/[A-Za-z0-9'’-]+/g); return m ? m.length : 0; }
  function canonId(ns, r) { if (APTIS.id && APTIS.id.canon) return APTIS.id.canon(ns, r); var s = String(r == null ? "" : r).trim(); return s.indexOf(":") !== -1 ? s : ns + ":" + s; }
  function rawId(c) { if (APTIS.id && APTIS.id.raw) return APTIS.id.raw(c); var i = String(c || "").indexOf(":"); return i !== -1 ? String(c).slice(i + 1) : String(c || ""); }
  function nsOf(c) { if (APTIS.id && APTIS.id.ns) return APTIS.id.ns(c); var i = String(c || "").indexOf(":"); return i !== -1 ? String(c).slice(0, i).toLowerCase() : null; }
  function getSt() { try { if (APTIS.store && APTIS.store.get) return APTIS.store.get() || {}; } catch (e) {} return global.MEMORY_STORE || {}; }
  function putBranch(k, v) { return APTIS.store && APTIS.store.replaceBranch ? APTIS.store.replaceBranch(k, v) : null; }
  function isFound() { var p = getSt().userProfile; return !p || p.mode !== "exam"; }
  function getBm() {
    var b = getSt().bookmarks;
    if (!b || typeof b !== "object" || Array.isArray(b)) return { pins: Array.isArray(b) ? b.slice() : [], cram72h: {}, examDayChecks: {}, reverseDone: {} };
    return { pins: Array.isArray(b.pins) ? b.pins.slice() : [], cram72h: Object.assign({}, b.cram72h || {}), examDayChecks: Object.assign({}, b.examDayChecks || {}), reverseDone: Object.assign({}, b.reverseDone || {}) };
  }
  function isPin(c) { return getBm().pins.indexOf(c) !== -1; }
  function togglePin(c) {
    var bm = getBm(), i = bm.pins.indexOf(c);
    if (i !== -1) { bm.pins.splice(i, 1); toast("Đã bỏ ghim."); }
    else { if (bm.pins.length >= 80) { toast("Đã đạt tối đa 80 ghim."); return false; } bm.pins.unshift(c); toast("⭐ Đã ghim vào 60s & In A4!"); }
    putBranch("bookmarks", bm); return i === -1;
  }
  function fsrsGet(c) { try { if (APTIS.fsrs && APTIS.fsrs.getState) return APTIS.fsrs.getState(c); } catch (e) {} return { status: "new", reps: 0 }; }
  function fsrsPut(c, g) { try { if (APTIS.fsrs && APTIS.fsrs.review) return APTIS.fsrs.review(c, g); } catch (e) {} return null; }
  function toast(m) {
    try {
      if (global.showToast) { global.showToast(m); return; }
      var el = global.document && global.document.getElementById("studio-toast");
      if (el) { el.textContent = m; el.classList.add("show"); setTimeout(function () { el.classList.remove("show"); }, 3000); }
    } catch (e) {}
  }
  function spk(t, r) { var c = String(t || "").trim(); if (!c) return false; try { if (APTIS.audio && APTIS.audio.speakBrE) return APTIS.audio.speakBrE(c, { rate: r || 0.92 }); } catch (e) {} return false; }
  function playTrap(it, r) { if (!it) return false; try { if (APTIS.audio && APTIS.audio.playSegment) return APTIS.audio.playSegment({ src: it.audioSrc, start: it.clipStart, end: it.clipEnd, rate: r || 1, fallbackText: it.question }); } catch (e) {} return spk(it.question, r || 0.92); }
  function nLbl(c) { var n = nsOf(c), r = rawId(c); return n === "trap" ? "Bẫy " + r : n === "gram" ? r : n === "ipa" ? (r === "cs_bridge" ? "Nối âm BrE" : "IPA " + r.replace(/^pair_/, "")) : n === "voc" ? (r === "word_family" ? "Word Family" : r === "collocation" ? "Collocation" : r) : c; }
  function navDeep(c) {
    try {
      if (APTIS.modules.hub && APTIS.modules.hub.navigateToNode && APTIS.modules.hub.navigateToNode(c)) return true;
      var n = nsOf(c); if (global.switchTab) global.switchTab(n === "gram" ? "grammar" : n === "voc" ? "vocab" : n === "trap" ? "listening" : n);
    } catch (e) {}
    return false;
  }
  function B(cls, a, v, lbl, dis, iAttr) { return '<button type="button" class="btn ' + cls + '" data-a="' + a + '"' + (v != null ? ' data-v="' + esc(v) + '"' : "") + (iAttr != null ? ' data-i="' + esc(iAttr) + '"' : "") + (dis ? " disabled" : "") + ">" + lbl + "</button>"; }
  function G(c, t) { return '<span class="badge badge-' + c + '">' + t + "</span>"; }
  function fBdg(c) { var s = fsrsGet(c); return !s || !s.reps ? G("slate", "🆕 Mới") : s.status === "bleeding" ? G("red", "🔴 Yếu") : (s.status === "due" || s.status === "decaying") ? G("amber", "🟡 Ôn") : G("green", "✅ Vững"); }
  function pinB(c, l) { var p = isPin(c); return '<button type="button" class="btn btn-xs pb-pin-btn' + (p ? " is-pinned" : "") + '" data-pb-pin="' + esc(c) + '" aria-pressed="' + (p ? "true" : "false") + '">' + (p ? "⭐" + (l ? " Đã ghim" : "") : "☆" + (l ? " " + l : "")) + "</button>"; }
  function fBar(c) {
    return '<div class="pb-actions pb-mt8"><span class="pb-sub" style="margin:0;font-weight:700;">FSRS:</span>' +
      [[1, "1 Quên", "#fca5a5;#991b1b"], [2, "2 Khó", "#fcd34d;#92400e"], [3, "3 Tốt", "#6ee7b7;#065f46"], [4, "4 Dễ", "#93c5fd;#1e3a8a"]].map(function (x) {
        var q = x[2].split(";");
        return '<button type="button" class="btn btn-xs" style="border-color:' + q[0] + ";color:" + q[1] + ';" data-a="fsrs" data-v="' + esc(c) + '" data-i="' + x[0] + '">' + x[1] + "</button>";
      }).join("") + "</div>";
  }
  function pills(arr, act, a) { return '<div class="pb-pills">' + arr.map(function (x) { return '<button type="button" class="pb-pill' + (act === x[0] ? " is-active" : "") + '" data-a="' + a + '" data-v="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>"; }
  function deepB(lks) { return (lks || []).slice(0, 2).map(function (l) { return '<button type="button" class="btn btn-xs" data-pb-deep="' + esc(l) + '">🔗 ' + esc(nLbl(l)) + "</button>"; }).join(""); }
  function optGrid(opts, a, vId, picked, ans, dis) {
    return '<div class="pb-opt-list">' + opts.map(function (o, i) {
      var cls = "pb-opt-btn" + (picked != null ? (o === ans ? " is-correct" : o === picked ? " is-wrong" : "") : "");
      return '<button type="button" class="' + cls + '" data-a="' + a + '" data-v="' + esc(vId != null ? vId : i) + '"' + (vId != null ? ' data-i="' + i + '"' : "") + (dis ? " disabled" : "") + ">" + G("slate", i + 1) + "<span>" + esc(o) + "</span></button>";
    }).join("") + "</div>";
  }
  function hkD() { return (APTIS.data && APTIS.data.examHacks) || {}; }
  function kdD() { return (APTIS.data && APTIS.data.digitizedKeys) || {}; }
  function fdD() { return (APTIS.data && APTIS.data.standardForms) || {}; }

  // === 1. UNIFIED EXAM GUARD ===
  var gSt = { man: { speaking: false, writing: false }, ifr: { speaking: false, writing: false }, wrMs: 0, lastL: false, lastR: null, subs: [], obs: null, wired: false, exp: null };
  function parseWr(r) { try { var p = typeof r === "string" ? JSON.parse(r) : r; return p && p.exam && Number(p.exam.deadline) > Date.now() ? Number(p.exam.deadline) : 0; } catch (e) { return 0; } }
  function domOn(el) { return !!el && (/tạm dừng/i.test(String(el.textContent || "")) || el.classList.contains("active") || el.classList.contains("is-active") || el.classList.contains("running") || el.classList.contains("is-running") || el.getAttribute("aria-pressed") === "true"); }
  function lockReason() {
    var d = global.document;
    if (d) for (var i = 0; i < T_IDS.length; i++) if (domOn(d.getElementById(T_IDS[i]))) return T_IDS[i];
    return gSt.wrMs > Date.now() || gSt.ifr.writing ? "writing-exam-timer" : gSt.ifr.speaking ? "speaking-exam-timer" : gSt.man.speaking ? "manual-speaking" : gSt.man.writing ? "manual-writing" : null;
  }
  function updGuardUI(lk) {
    var d = global.document; if (!d) return;
    d.querySelectorAll(".pb-exam-lock-btn").forEach(function (b) {
      var sk = b.getAttribute("data-pb-lock-skill"), man = !!(sk && gSt.man[sk]);
      b.classList.toggle("is-locked", lk); b.setAttribute("aria-pressed", man ? "true" : "false");
      b.textContent = man ? "🔓 Thoát Phòng thi" : lk ? "🔒 Đang thi (Khóa)" : "🔒 Phòng thi";
    });
    d.querySelectorAll(".pb-toolbar-chip,.pb-context-strip .pb-strip-chips").forEach(function (el) { el.hidden = !!lk; });
  }
  function syncGuard() {
    var d = global.document, r = lockReason(), lk = !!r, chg = lk !== gSt.lastL || r !== gSt.lastR;
    gSt.lastL = lk; gSt.lastR = r;
    if (d && d.body) {
      d.body.classList.toggle("aptis-exam-locked", lk);
      if (lk) { var td = d.querySelector("#listening-traps-panel details"); if (td && td.open) td.open = false; }
      updGuardUI(lk);
      var sh = d.getElementById("pb-exam-lock-shield"), bd = d.getElementById("pb-main-body");
      if (sh && bd) { sh.hidden = !lk; bd.hidden = !!lk; if (lk) renderShield(sh, r); }
    }
    if (chg) gSt.subs.forEach(function (fn) { try { fn(lk, r); } catch (e) {} });
    return lk;
  }
  function initGuard() {
    var d = global.document; if (!d || gSt.wired) return;
    gSt.wired = true;
    try { if (global.localStorage) gSt.wrMs = parseWr(global.localStorage.getItem(WR_KEY)); } catch (e) {}
    if (global.MutationObserver) {
      gSt.obs = new global.MutationObserver(syncGuard);
      T_IDS.forEach(function (id) { var el = d.getElementById(id); if (el) gSt.obs.observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-pressed"] }); });
    }
    d.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest(T_SEL)) setTimeout(syncGuard, 0); });
    if (global.addEventListener) {
      global.addEventListener("message", function (e) {
        var sp = d.getElementById("iframe-speaking"), wr = d.getElementById("iframe-writing");
        if (e.source !== (sp && sp.contentWindow) && e.source !== (wr && wr.contentWindow) && e.source !== global) return;
        var dt = e && e.data; if (!dt || typeof dt !== "object" || typeof dt.type !== "string") return;
        if (dt.type === "APTIS_STORE_SET" && dt.key === WR_KEY) { gSt.wrMs = parseWr(dt.value); syncGuard(); }
        else if (dt.type === "APTIS_STORE_SET" && dt.data && typeof dt.data[WR_KEY] === "string") { gSt.wrMs = parseWr(dt.data[WR_KEY]); syncGuard(); }
        else if ((dt.type === "APTIS_STORE_REMOVE" || dt.type === "APTIS_STORE_DEL") && dt.key === WR_KEY) { gSt.wrMs = 0; syncGuard(); }
        else if (dt.type === "APTIS_EXAM_TIMER" && typeof dt.skill === "string") { gSt.ifr[dt.skill] = !!dt.running; syncGuard(); }
      });
    }
    if (!gSt.exp) gSt.exp = setInterval(function () { if (gSt.wrMs > 0 && gSt.wrMs <= Date.now()) { gSt.wrMs = 0; syncGuard(); } }, 2000);
    syncGuard();
  }
  var examGuard = {
    isLocked: function () { return !!lockReason(); }, getLockReason: lockReason,
    setManualLock: function (sk, v) { gSt.man[sk === "writing" ? "writing" : "speaking"] = !!v; return syncGuard(); },
    subscribe: function (fn) { if (typeof fn === "function" && gSt.subs.indexOf(fn) === -1) gSt.subs.push(fn); return function () { gSt.subs = gSt.subs.filter(function (f) { return f !== fn; }); }; },
    syncAll: syncGuard
  };
  APTIS.examGuard = examGuard;

  // === 2. CONTEXTUAL STRIPS ===
  function openComp(sk, q) {
    if (examGuard.isLocked()) { toast("🔒 Đang bấm giờ thi — đã tạm khóa Mẹo & Key."); return; }
    if (sk === "listening" && q === "reverse") {
      S.ky.set = "reverse";
      S.bypass.keys = true;
      if (global.switchTab) global.switchTab("playbook");
      openSubTab("keys");
      return;
    }
    if (APTIS.modules.companion && APTIS.modules.companion.open) { APTIS.modules.companion.open({ tab: "playbook", query: q || "", skill: sk || "" }); return; }
    if (global.switchTab) global.switchTab("playbook");
    pbApi.openSubTab(sk === "speaking" || sk === "writing" ? "forms" : "hacks");
  }
  function mkStrip(doc, sk, chips) {
    var s = doc.createElement("div"); s.className = "pb-context-strip"; s.setAttribute("data-pb-strip", sk);
    s.innerHTML = '<div class="pb-strip-chips"><span class="pb-strip-label">⚡ Playbook:</span>' +
      chips.map(function (c) { return '<button type="button" class="pb-chip-btn" data-pb-chip-skill="' + esc(sk) + '" data-pb-chip-q="' + esc(c[1]) + '">' + esc(c[0]) + "</button>"; }).join("") +
      '</div><div class="pb-strip-locked-msg">🔒 Đang bấm giờ thi — Đã ẩn Mẹo &amp; Key để bảo đảm điểm thi thử trung thực</div>';
    s.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("[data-pb-chip-skill]"); if (b) openComp(b.getAttribute("data-pb-chip-skill"), b.getAttribute("data-pb-chip-q")); });
    return s;
  }
  function mountStrips() {
    var doc = global.document; if (!doc) return;
    var cb = doc.getElementById("core-score-banner"), rb = doc.getElementById("reading-score-banner"), tp = doc.getElementById("listening-traps-panel");
    if (cb && cb.parentNode && !doc.querySelector('[data-pb-strip="core"]')) cb.parentNode.insertBefore(mkStrip(doc, "core", [["💡 Mẹo POS 3s", "POS"], ["🔑 Trigger Keys Core", "Trigger"], ["⏱️ 30s/câu", "30s"]]), cb);
    if (rb && rb.parentNode && !doc.querySelector('[data-pb-strip="reading"]')) rb.parentNode.insertBefore(mkStrip(doc, "reading", [["⏱️ Chia giờ 4-6-10-13p", "Chia giờ"], ["🔑 5 Mỏ Neo P2", "Mỏ neo"], ["🔍 Quét Ngược P3/P4", "Quét ngược"]]), rb);
    if (tp && tp.parentNode && !doc.querySelector('[data-pb-strip="listening"]')) tp.parentNode.insertBefore(mkStrip(doc, "listening", [["🎯 Chiến thuật 17/25 (B2)", "17/25"], ["🔑 Bẫy Đổi Ý & 2 Lượt", "Đổi ý"], ["🎧 Học Ngược 5 Bước", "reverse"]]), tp);
    [["tab-speaking", "speaking", "reload-speaking-btn", [["📋 Mở Form P1–P4", "Speaking"], ["💡 10 Cầu Nối 3s", "Cầu nối"]]], ["tab-writing", "writing", "reload-writing-btn", [["📋 Mở Form & 12 Ý", "Writing"], ["✅ Soát lỗi 60s", "W-R-C-B-Q"]]]].forEach(function (cfg) {
      var t = doc.getElementById(cfg[0]), bar = t && t.querySelector(".iframe-toolbar"), rb2 = doc.getElementById(cfg[2]);
      if (!bar || bar.querySelector('[data-pb-toolbar="' + cfg[1] + '"]')) return;
      var w = doc.createElement("div"); w.className = "pb-toolbar-actions"; w.setAttribute("data-pb-toolbar", cfg[1]);
      w.innerHTML = cfg[3].map(function (c) { return '<button type="button" class="btn btn-xs pb-toolbar-chip" data-pb-chip-skill="' + esc(cfg[1]) + '" data-pb-chip-q="' + esc(c[1]) + '">' + esc(c[0]) + "</button>"; }).join("") + '<button type="button" class="btn btn-xs pb-exam-lock-btn" data-pb-lock-skill="' + esc(cfg[1]) + '" aria-pressed="false">🔒 Phòng thi</button>';
      w.addEventListener("click", function (e) {
        var c = e.target && e.target.closest && e.target.closest("[data-pb-chip-skill]"); if (c) { openComp(c.getAttribute("data-pb-chip-skill"), c.getAttribute("data-pb-chip-q")); return; }
        var lb = e.target && e.target.closest && e.target.closest("[data-pb-lock-skill]");
        if (lb) { var s = lb.getAttribute("data-pb-lock-skill"), cur = !!gSt.man[s]; examGuard.setManualLock(s, !cur); toast(!cur ? "🔒 Đã bật Phòng thi." : examGuard.isLocked() ? "⏱️ Đồng hồ thi vẫn chạy." : "🔓 Đã thoát Phòng thi."); }
      });
      if (rb2 && rb2.parentNode === bar) bar.insertBefore(w, rb2); else bar.appendChild(w);
    });
    updGuardUI(examGuard.isLocked());
  }

  // === 3. STATE ===
  var S = {
    root: null, m1: false, exp: false, sub: "hacks", flash: null, bypass: { keys: false, cram: false },
    hk: { flt: "all", secOv: null, rfId: null, rfOpts: [], rfStart: 0, rfRem: 0, rfDone: null, rfDim: true, rfTmr: null, bz: null },
    ky: { set: "core", cSub: "all", cCefr: "all", cMode: "xray", cPg: 0, bIdx: 0, bOpts: [], bPick: null, r2Idx: 0, r2Mode: "sattolo", r2Ord: [], r2Chk: false, r2Rem: 60, r2Tmr: null, r3Idx: 0, r3P: [], r3M: [], r3A: {}, r3Chk: false, r4Idx: 0, r4H: [], r4Rem: 15, r4Tmr: null, r4Pick: null, r4Show: false, lPart: "all", lOpts: {}, lPick: {}, lRev: {}, ckTitle: "", ckType: "core_trigger", ckIn: "", ckErr: [], dkId: null, rcOrd: [], rcPos: 0, rcFlip: false },
    fm: { tier: "B2", cmp: false, id: "W4B_OBJECT", club: "", spk: "", slots: {}, actSlot: null, fh: false, fhTxt: "", wpm: 125, fn11: false, storyMap: false, storyPrompt: null, clOn: false, clLv: 0, clPk: {}, clIn: {}, clChk: false, clEs: "", clDiff: null, clRem: 0, clRun: false, clTmr: null, clSfId: null },
    cr: { pIdx: 0, pSec: 0, pRun: false, pTmr: null, pTier: "B2", pPers: true }
  };
  function clrT(o, k) { if (o && o[k]) { clearInterval(o[k]); o[k] = null; } }
  function stopTimers() { clrT(S.hk, "rfTmr"); if (S.hk.bz) clrT(S.hk.bz, "tmr"); clrT(S.ky, "r2Tmr"); clrT(S.ky, "r4Tmr"); clrT(S.fm, "clTmr"); S.fm.clRun = false; clrT(S.cr, "pTmr"); S.cr.pRun = false; }
  function renderShield(el, r) {
    var lbl = r === "writing-exam-timer" ? "Đồng hồ Writing 50p đang chạy" : r === "speaking-exam-timer" ? "Đồng hồ Speaking đang chạy" : r && r.indexOf("manual-") === 0 ? "Phòng thi thủ công đang bật" : "Đồng hồ thi (" + r + ") đang chạy";
    el.innerHTML = '<div class="pb-lock-banner" role="alert"><div style="font-size:28px;" aria-hidden="true">🔒</div><div style="font-size:15.5px;font-weight:800;">Phòng Thi đang khóa Mẹo · Key · Form</div><div class="pb-sub">' + esc(lbl) + ". Tạm dừng hoặc hoàn tất bài thi để mở lại.</div>" + (r && r.indexOf("manual-") === 0 ? B("btn-sm btn-primary", "unman", r === "manual-writing" ? "writing" : "speaking", "🔓 Thoát Phòng thi") : "") + "</div>";
  }

  // === 4. SUB-TAB 1: HACKS & MNEMONICS ===
  function rfSec() { return S.hk.secOv || (isFound() ? 6 : 3); }
  function findRf(id) { var hk = hkD(), a = (hk.tacticalHacks || []).concat(hk.mnemonics || []); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function startRf(id) {
    clrT(S.hk, "rfTmr"); var c = findRf(id); if (!c || !c.reflex3s) return;
    var sec = rfSec(); Object.assign(S.hk, { rfId: id, rfOpts: shuffleFY(c.reflex3s.options || []), rfStart: Date.now(), rfRem: sec, rfDone: null, rfDim: true }); renderHacks();
    S.hk.rfTmr = setInterval(function () {
      var rem = Math.max(0, sec - (Date.now() - S.hk.rfStart) / 1000); S.hk.rfRem = rem;
      var f = global.document && global.document.getElementById("pb-rf-f"), t = global.document && global.document.getElementById("pb-rf-s");
      if (!f || !t) { clrT(S.hk, "rfTmr"); return; }
      var pct = Math.max(0, Math.min(100, (rem / sec) * 100)); f.style.width = pct.toFixed(1) + "%"; f.classList.toggle("is-warn", pct <= 45 && pct > 20); f.classList.toggle("is-danger", pct <= 20);
      t.textContent = rem > 0 ? rem.toFixed(1) + "s" : "Hết giờ!"; if (rem <= 0) clrT(S.hk, "rfTmr");
    }, 100);
  }
  function ansRf(oi) {
    var c = findRf(S.hk.rfId); if (!c || !c.reflex3s || S.hk.rfDone) return; clrT(S.hk, "rfTmr");
    var pk = S.hk.rfOpts[oi]; if (pk === undefined) return;
    var el = (Date.now() - S.hk.rfStart) / 1000, sec = rfSec(), ok = pk === c.reflex3s.answer;
    fsrsPut(canonId("hack", c.id), ok ? (el <= sec ? 4 : 3) : 1);
    S.hk.rfDone = { ok: ok, el: el, inTime: el <= sec, pk: pk }; S.hk.rfDim = false; renderHacks();
  }
  function startBz() {
    clrT(S.hk, "rfTmr"); if (S.hk.bz) clrT(S.hk.bz, "tmr"); S.hk.rfId = null;
    var hk = hkD(), arr = shuffleFY((hk.tacticalHacks || []).concat(hk.mnemonics || []).filter(function (x) { return !!x.reflex3s; })).slice(0, 10);
    if (!arr.length) return;
    S.hk.bz = { items: arr, idx: 0, ok: 0, tot: 0, n: 0, opts: shuffleFY(arr[0].reflex3s.options || []), start: Date.now(), rem: rfSec(), done: null, tmr: null };
    tickBz(); renderHacks();
  }
  function tickBz() {
    var bz = S.hk.bz; if (!bz) return; clrT(bz, "tmr"); var sec = rfSec(); bz.start = Date.now(); bz.rem = sec;
    bz.tmr = setInterval(function () {
      var rem = Math.max(0, sec - (Date.now() - bz.start) / 1000); bz.rem = rem;
      var f = global.document && global.document.getElementById("pb-bz-f"), t = global.document && global.document.getElementById("pb-bz-s");
      if (!f || !t) { clrT(bz, "tmr"); return; }
      var pct = Math.max(0, Math.min(100, (rem / sec) * 100)); f.style.width = pct.toFixed(1) + "%"; f.classList.toggle("is-warn", pct <= 45 && pct > 20); f.classList.toggle("is-danger", pct <= 20);
      t.textContent = rem > 0 ? rem.toFixed(1) + "s" : "Hết " + sec + "s!"; if (rem <= 0) clrT(bz, "tmr");
    }, 100);
  }
  function ansBz(oi) {
    var bz = S.hk.bz; if (!bz || bz.done) return; clrT(bz, "tmr");
    var it = bz.items[bz.idx], pk = bz.opts[oi]; if (!it || pk === undefined) return;
    var el = (Date.now() - bz.start) / 1000, sec = rfSec(), ok = pk === it.reflex3s.answer;
    if (ok) bz.ok++; bz.tot += el; bz.n++; fsrsPut(canonId("hack", it.id), ok ? (el <= sec ? 4 : 3) : 1);
    bz.done = { ok: ok, el: el, inTime: el <= sec, pk: pk }; renderHacks();
  }
  function rfBox(it, opts, rem, sec, done, isBz) {
    var fid = isBz ? "pb-bz-f" : "pb-rf-f", sid = isBz ? "pb-bz-s" : "pb-rf-s", cid = canonId("hack", it.id), pct = Math.max(0, Math.min(100, (rem / Math.max(1, sec)) * 100));
    var h = '<div class="pb-reflex-box"><div class="pb-card-head" style="margin-bottom:4px;"><strong style="font-size:13px;">⚡ ' + esc(it.reflex3s.prompt) + '</strong><span id="' + sid + '" class="badge badge-' + (rem <= 1 ? "red" : "blue") + '">' + (done ? done.el.toFixed(1) : rem.toFixed(1)) + 's</span></div><div class="pb-reflex-bar"><div id="' + fid + '" class="pb-reflex-fill" style="width:' + (done ? 0 : pct.toFixed(1)) + '%;"></div></div>' +
      optGrid(opts, isBz ? "bzOpt" : "rfOpt", null, done && done.pk, it.reflex3s.answer, !!done);
    if (done) {
      var m = done.ok ? (done.inTime ? "⚡ Phản xạ đạt (" + done.el.toFixed(1) + "s) — FSRS Easy!" : "✓ Đúng — luyện nhanh hơn " + sec + "s (FSRS Good)!") : "✕ Sai — Đã xếp ôn lại FSRS.";
      h += '<div class="pb-lint-item pb-mt8 ' + (done.ok ? "is-ok" : "is-err") + '"><strong>' + esc(m) + "</strong><div>" + esc(it.reflex3s.explain_vi) + "</div>" + (!done.ok && !isPin(cid) ? '<div class="pb-mt8">' + pinB(cid, "Ghim vào 60s") + "</div>" : "") + "</div>";
    } else h += '<div class="pb-sub">Phím tắt: <code>1/2/3</code> · <code>Esc</code> đóng</div>';
    return h + "</div>";
  }

  function renderHacks() {
    var doc = global.document, host = doc && doc.getElementById("pb-hacks-dynamic"); if (!host) return;
    var hk = hkD(), hacks = hk.tacticalHacks || [], mns = hk.mnemonics || [], pacing = hk.pacingMap || [], rescue = hk.speakingRescue || {}, chk60 = hk.writingChecklist60s || [], pins = getBm().pins, sec = rfSec(), flt = S.hk.flt, h = "";
    if (pacing.length) h += '<div class="pb-pacing-strip">' + pacing.map(function (p) { return '<div class="pb-pacing-tile"><strong>' + esc(p.labelVi + " · " + p.durationMin + "p") + '</strong><div class="pb-sub">B2 ≥ ' + p.b2Target + "/50</div><div>" + esc(p.ruleShort) + "</div></div>"; }).join("") + "</div>";
    var cnt = { all: hacks.length, core: 0, reading: 0, listening: 0, speaking: 0, writing: 0, pinned: 0 };
    hacks.forEach(function (x) { if (cnt[x.skill] !== undefined) cnt[x.skill]++; if (pins.indexOf(canonId("hack", x.id)) !== -1) cnt.pinned++; });
    h += '<div class="pb-toolbar">' + pills([["all", "Tất cả (" + cnt.all + ")"], ["core", "Core (" + cnt.core + ")"], ["reading", "Reading (" + cnt.reading + ")"], ["listening", "Listening (" + cnt.listening + ")"], ["speaking", "Speaking (" + cnt.speaking + ")"], ["writing", "Writing (" + cnt.writing + ")"], ["pinned", "⭐ Ghim (" + cnt.pinned + ")"]], flt, "hflt") +
      '<div class="pb-actions">' + B("btn-sm pb-btn", "tsec", "", sec === 3 ? "⏱️ 3s (Thực chiến)" : "🌱 6s (Xây nền)") + (S.hk.bz ? B("btn-sm pb-btn", "bzStop", "", "✕ Thoát 10 câu") : B("btn-primary btn-sm pb-btn", "bzStart", "", "🔥 Thử thách 10 câu " + sec + "s")) + "</div></div>";

    if (S.hk.bz) {
      var bz = S.hk.bz;
      if (bz.idx >= bz.items.length) h += '<div class="pb-card"><h3 class="pb-card-title">🏆 Xong 10 Câu Phản Xạ!</h3><p style="font-weight:700;">Điểm: ' + bz.ok + "/" + bz.items.length + " · TB: " + (bz.tot / Math.max(1, bz.n)).toFixed(1) + 's/câu</p><div class="pb-actions">' + B("btn-primary btn-sm pb-btn", "bzStart", "", "🔁 Chơi mới") + B("btn-sm pb-btn", "bzStop", "", "← Về Kho Mẹo") + "</div></div>";
      else { var bi = bz.items[bz.idx]; h += '<div class="pb-card"><div class="pb-card-head">' + G("purple", "Câu " + (bz.idx + 1) + "/" + bz.items.length + " · " + esc(bi.title)) + G("green", "Đúng: " + bz.ok) + "</div>" + rfBox(bi, bz.opts, bz.rem, sec, bz.done, true) + (bz.done ? '<div class="pb-mt8">' + B("btn-primary btn-sm pb-btn", "bzNext", "", bz.idx + 1 < bz.items.length ? "Câu tiếp →" : "📊 Tổng kết") + "</div>" : "") + "</div>"; }
      host.innerHTML = h; return;
    }
    var vis = hacks.filter(function (x) { return flt === "all" ? true : flt === "pinned" ? pins.indexOf(canonId("hack", x.id)) !== -1 : x.skill === flt; });
    h += !vis.length ? '<div class="pb-card">Chưa có thẻ mẹo nào trong bộ lọc này.</div>' : '<div class="pb-grid-2">' + vis.map(function (c) {
      var cid = canonId("hack", c.id), op = S.hk.rfId === c.id, dim = op && S.hk.rfDim ? " is-dimmed" : "", fl = S.flash === cid ? " is-flash" : "";
      return '<article class="pb-card' + fl + '" data-pb-item-id="' + esc(cid) + '"><div class="pb-card-head"><div class="pb-actions">' + G("blue", esc(String(c.skill || "").toUpperCase() + " · " + c.part)) + (c.priority === "must_know" ? G("amber", "🔥 Cốt lõi") : "") + fBdg(cid) + "</div>" + pinB(cid, "Ghim") + '</div><h3 class="pb-card-title pb-mb8">' + esc((c.icon || "⚡") + " " + c.title) + '</h3><div class="pb-3line' + dim + '"><div class="pb-line-row"><strong>🎯 Khi thấy:</strong> ' + esc(c.whenSee) + '</div><div class="pb-line-row"><strong>⚡ Làm ngay:</strong> ' + esc(c.doNow) + '</div><div class="pb-line-row"><strong>📌 Ví dụ:</strong> ' + esc(c.example1Line) + "</div></div>" + (c.exceptionNote ? '<div class="pb-exception"><strong>⚠️ Ngoại lệ:</strong> ' + esc(c.exceptionNote) + "</div>" : "") + '<div class="pb-actions">' + (c.reflex3s ? B("btn-primary btn-xs pb-btn", "rfStart", c.id, op ? "🔁 Làm lại " + sec + "s" : "⚡ Test " + sec + "s") : "") + (op ? B("btn-xs pb-btn", "rfPeek", "", S.hk.rfDim ? "👁️ Hé xem" : "🙈 Ẩn") + B("btn-xs pb-btn", "rfClose", "", "✕ Đóng") : "") + deepB(c.linksTo) + "</div>" + (op && c.reflex3s ? rfBox(c, S.hk.rfOpts, S.hk.rfRem, sec, S.hk.rfDone, false) : "") + "</article>";
    }).join("") + "</div>";

    if (mns.length && (flt === "all" || flt === "pinned")) {
      var vmn = flt === "pinned" ? mns.filter(function (m) { return pins.indexOf(canonId("hack", m.id)) !== -1; }) : mns;
      if (vmn.length) h += '<div class="pb-card pb-mt12"><div class="pb-card-head"><div><h3 class="pb-card-title">🧠 Thần Chú 1 Phút (Mnemonics)</h3><p class="pb-sub">Nhẩm 20s nhớ quy tắc phát âm, ngữ pháp &amp; 4 kỹ năng</p></div>' + G("purple", vmn.length + " thần chú") + '</div><div class="pb-grid-2">' + vmn.map(function (m) {
        var cid = canonId("hack", m.id), op = S.hk.rfId === m.id, fl = S.flash === cid ? " is-flash" : "";
        return '<div class="pb-card' + fl + '" style="box-shadow:none;background:var(--surface-alt);" data-pb-item-id="' + esc(cid) + '"><div class="pb-card-head"><strong style="font-size:13.5px;">' + esc(m.title) + '</strong><div class="pb-actions">' + fBdg(cid) + pinB(cid) + '</div></div><div style="font-size:12.5px;font-weight:700;color:var(--primary-dark);margin-bottom:6px;">' + esc(m.chant) + "</div>" + (m.decode ? '<div class="pb-decode-row">' + m.decode.map(function (d) { return '<div class="pb-decode-chip"><strong>' + esc(d.tag) + ":</strong> " + esc(d.cue) + " (" + esc(d.rule) + ')<div style="font-style:italic;color:var(--accent);">' + esc(d.ex) + "</div></div>"; }).join("") + "</div>" : "") + (m.warning ? '<div class="pb-exception">⚠️ ' + esc(m.warning) + "</div>" : "") + '<div class="pb-actions">' + (m.reflex3s ? B("btn-primary btn-xs", "rfStart", m.id, "⚡ Test " + sec + "s") : "") + deepB(m.linksTo) + "</div>" + (op && m.reflex3s ? rfBox(m, S.hk.rfOpts, S.hk.rfRem, sec, S.hk.rfDone, false) : "") + "</div>";
      }).join("") + "</div></div>";
    }
    if (flt === "all" || flt === "speaking") {
      h += '<div class="pb-card pb-mt12"><h3 class="pb-card-title">🛟 Speaking Rescue: 10 Cầu Nối &amp; 4 Mẫu Paraphrase</h3><p class="pb-sub pb-mb8">' + esc(rescue.maxPerAnswerWarn || "") + '</p><div class="pb-grid-2">' + (rescue.fillers || []).map(function (f) { return '<div class="pb-line-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><div style="min-width:0;">' + G("blue", esc(f.tag + " · +" + f.buySec + "s")) + '<strong style="display:block;margin-top:2px;">' + esc(f.en) + '</strong><span class="pb-sub">' + esc(f.vi) + "</span></div>" + B("btn-xs", "spk", f.en, "🔊 Nghe BrE") + "</div>"; }).join("") + '</div><div class="pb-grid-2 pb-mt8">' + (rescue.paraphrasePatterns || []).map(function (pp) { return '<div class="pb-decode-chip"><strong>' + esc(pp.name) + ":</strong> <code>" + esc(pp.formula) + "</code><div>VD: " + esc(pp.ex) + " " + B("btn-xs", "spk", pp.ex, "🔊") + "</div></div>"; }).join("") + "</div></div>";
    }
    if ((flt === "all" || flt === "writing") && chk60.length) h += '<div class="pb-card pb-mt12"><h3 class="pb-card-title pb-mb8">✅ Writing 60s Cuối: W–R–C–B–Q</h3><div class="pb-grid-3">' + chk60.map(function (c) { return '<div class="pb-decode-chip">' + G("purple", esc(c.key + " · " + c.sec + "s · " + c.label)) + '<div style="font-weight:700;margin-top:4px;">' + esc(c.check) + '</div><div class="pb-sub">Sửa: ' + esc(c.fix) + "</div></div>"; }).join("") + "</div></div>";
    host.innerHTML = h;
  }
  function moveDrills() {
    var d = global.document, sl = d && d.getElementById("pb-drills-slot"); if (!sl || sl.dataset.pbDrillsMoved === "1") return;
    var sr = d.querySelector("#tab-drills > .container"); if (!sr) return;
    while (sr.firstChild) sl.appendChild(sr.firstChild);
    sl.dataset.pbDrillsMoved = "1"; if (global.renderDrills) try { global.renderDrills(); } catch (e) {}
  }

  // === 5. SUB-TAB 2: 5 DIGITIZED KEYS + CUSTOM KEY LITE ===
  function initR2(i) { clrT(S.ky, "r2Tmr"); var a = kdD().r2Chains || [], idx = Math.max(0, Math.min(a.length - 1, i || 0)), ch = a[idx]; Object.assign(S.ky, { r2Idx: idx, r2Ord: shuffleSat(((ch && ch.steps) || []).length), r2Chk: false, r2Rem: (ch && ch.targetSec) || 60 }); }
  function tickR2() {
    clrT(S.ky, "r2Tmr");
    S.ky.r2Tmr = setInterval(function () {
      var el = global.document && global.document.getElementById("pb-r2-t"); if (!el || S.ky.r2Mode !== "sattolo" || S.ky.r2Chk) { clrT(S.ky, "r2Tmr"); return; }
      S.ky.r2Rem = Math.max(0, S.ky.r2Rem - 1); el.textContent = "⏱️ " + S.ky.r2Rem + "s"; el.classList.toggle("badge-red", S.ky.r2Rem <= 10); if (S.ky.r2Rem <= 0) clrT(S.ky, "r2Tmr");
    }, 1000);
  }
  function initR3(i) {
    var a = kdD().r3Matrices || [], idx = Math.max(0, Math.min(a.length - 1, i || 0)), m = a[idx]; S.ky.r3Idx = idx; if (!m) return;
    var lb = ["Person A", "Person B", "Person C", "Person D"];
    S.ky.r3P = shuffleFY(m.personas || []).map(function (p, pi) { return Object.assign({}, p, { lbl: lb[pi] }); });
    S.ky.r3M = shuffleFY(m.mappings || []); S.ky.r3A = {}; S.ky.r3Chk = false;
  }
  function initR4(i) {
    clrT(S.ky, "r4Tmr"); var a = kdD().r4AnchorPairs || [], idx = Math.max(0, Math.min(a.length - 1, i || 0)), r4 = a[idx]; S.ky.r4Idx = idx; if (!r4) return;
    var hs = (r4.paragraphs || []).map(function (p) { return { hid: p.hid, heading: p.heading }; });
    if (r4.distractor8) hs.push({ hid: r4.distractor8.hid || "h_fake", heading: r4.distractor8.heading, fake: true });
    Object.assign(S.ky, { r4H: shuffleFY(hs), r4Rem: 15, r4Pick: null, r4Show: false });
  }
  function startR4() {
    clrT(S.ky, "r4Tmr"); S.ky.r4Rem = 15; S.ky.r4Pick = null; renderKeys();
    S.ky.r4Tmr = setInterval(function () {
      var el = global.document && global.document.getElementById("pb-r4-t"); if (!el || S.ky.r4Pick) { clrT(S.ky, "r4Tmr"); return; }
      S.ky.r4Rem = Math.max(0, S.ky.r4Rem - 1); el.textContent = "⏱️ " + S.ky.r4Rem + "s"; if (S.ky.r4Rem <= 0) clrT(S.ky, "r4Tmr");
    }, 1000);
  }
  function getCk() { var ck = getSt().customKeys; return !ck || typeof ck !== "object" || Array.isArray(ck) ? { updatedAt: 0, decks: [] } : { updatedAt: ck.updatedAt || 0, decks: Array.isArray(ck.decks) ? ck.decks.slice() : [] }; }
  function parseCk(txt) {
    var lines = String(txt || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean), items = [], errs = [];
    lines.forEach(function (ln, idx) {
      var no = idx + 1, p = ln.split("|").map(function (s) { return s.trim(); });
      if (p.length < 2 || !p[0] || !p[1]) { errs.push("Dòng #" + no + (ROTE_RE.test(ln) ? ': Chặn key chữ cái/vị trí ("' + ln + '")!' : ": Thiếu dấu '|' Câu hỏi | Đáp án ngữ nghĩa.")); return; }
      if (ROTE_RE.test(p[1]) || BARE_RE.test(p[1]) || ROTE_RE.test(ln)) { errs.push("Dòng #" + no + ': Chặn key chữ cái/vị trí ("' + p[1] + '")! Hãy nhập đáp án ngữ nghĩa.'); return; }
      if (/data:(?:image|audio)\//i.test(ln)) { errs.push("Dòng #" + no + ": Cấm dán data URI."); return; }
      items.push({ iid: "i" + (items.length + 1), q: p[0].slice(0, 280), a: p[1].slice(0, 280), m: (p[2] || "").slice(0, 280), t: "", d: [], roteWarn: false });
    });
    return { items: items, errs: errs };
  }

  function renderKeys() {
    var doc = global.document, host = doc && doc.getElementById("pb-panel-keys"); if (!host) return;
    var kd = kdD(), h = "";
    if (isFound()) {
      var unl = !!S.bypass.keys;
      h += '<div class="pb-guard-box"><div><strong>🌱 Cảnh báo Xây Nền (60/25/15):</strong> Bộ Key Số Hoá dùng cho phản xạ thi, không thay thế học nền IPA · Ngữ pháp · Từ vựng.</div>' + B("btn-sm pb-btn", "guard", "keys", unl ? "▲ Thu gọn" : "🔓 Mở Key Số Hoá") + "</div>";
      if (!unl) { host.innerHTML = h; return; }
    }
    var core = kd.coreTriggers || [], r2 = kd.r2Chains || [], r3 = kd.r3Matrices || [], r4 = kd.r4AnchorPairs || [], ls = kd.listeningSignals || [], ck = getCk(), cur = S.ky.set;
    var rvCnt = (APTIS.data && APTIS.data.playbookV51 && Array.isArray(APTIS.data.playbookV51.reverseUnits)) ? APTIS.data.playbookV51.reverseUnits.length : 12;
    h += '<div class="pb-toolbar">' + pills([["core", "1. Core (" + core.length + ")"], ["r2", "2. R2 (" + r2.length + ")"], ["r3", "3. R3 (" + r3.length + ")"], ["r4", "4. R4+#8 (" + r4.length + ")"], ["listen", "5. Listening (" + ls.length + ")"], ["reverse", "🎧 Học Ngược 5 Bước (" + rvCnt + ")"], ["custom", "📥 Custom Key (" + ck.decks.length + ")"]], cur, "kset") + "</div>";

    if (cur === "core") {
      var fc = core.filter(function (c) { return (S.ky.cSub === "all" || c.subType === S.ky.cSub) && (S.ky.cCefr === "all" || c.cefr === S.ky.cCefr); });
      h += '<div class="pb-toolbar">' + pills([["all", "Tất cả"], ["grammar", "Grammar"], ["vocab_synonym", "Synonyms"], ["vocab_definition", "Definitions"], ["vocab_collocation", "Colloc"], ["vocab_usage", "Usage"]], S.ky.cSub, "csub") +
        '<div class="pb-actions"><select class="pb-select" style="width:auto;" id="pb-ccefr" aria-label="CEFR">' + ["all", "A2", "B1", "B2", "C1"].map(function (l) { return '<option value="' + l + '"' + (S.ky.cCefr === l ? " selected" : "") + ">" + (l === "all" ? "CEFR: Tất cả" : l) + "</option>"; }).join("") + "</select>" +
        B("btn-sm pb-btn " + (S.ky.cMode === "xray" ? "btn-primary" : ""), "cmode", "xray", "🔬 X-Ray") + B("btn-sm pb-btn " + (S.ky.cMode === "blitz" ? "btn-primary" : ""), "cmode", "blitz", "⚡ Blitz 3s") + "</div></div>";
      if (!fc.length) h += '<div class="pb-card">Không có mục khớp bộ lọc.</div>';
      else if (S.ky.cMode === "blitz") {
        var bi = Math.max(0, Math.min(fc.length - 1, S.ky.bIdx)); S.ky.bIdx = bi;
        var it = fc[bi]; if (!S.ky.bOpts.length) S.ky.bOpts = shuffleFY([it.answer].concat(it.distractors || []));
        var pk = S.ky.bPick;
        h += '<div class="pb-card" data-pb-item-id="' + esc(it.id) + '"><div class="pb-card-head">' + G("blue", "Thẻ " + (bi + 1) + "/" + fc.length + " · " + esc(it.category + " · " + it.cefr)) + fBdg(it.id) + '</div><p style="font-size:15px;font-weight:700;">' + (pk !== null ? hiTrig(it.stem, it.triggerSpan) : esc(it.stem)) + "</p>" + optGrid(S.ky.bOpts, "cpick", null, pk, it.answer, pk !== null) +
          (pk !== null ? '<div class="pb-lint-item pb-mt8 ' + (pk === it.answer ? "is-ok" : "is-err") + '"><strong>' + (pk === it.answer ? "✓ Chuẩn!" : "✕ Bẫy!") + "</strong> <code>" + esc(it.trigger) + "</code> → <strong>" + esc(it.ruleShort) + "</strong> · " + esc(it.antiTrap) + " · <em>" + esc(it.mnemonic) + "</em></div>" + fBar(it.id) : "") +
          '<div class="pb-actions pb-mt8">' + B("btn-sm pb-btn", "cnav", -1, "← Trước") + B("btn-primary btn-sm pb-btn", "cnav", 1, "Tiếp →") + deepB(it.linkNodes) + "</div></div>";
      } else {
        var pp = 18, tpg = Math.max(1, Math.ceil(fc.length / pp)), pg = Math.max(0, Math.min(tpg - 1, S.ky.cPg)); S.ky.cPg = pg;
        h += '<div class="pb-grid-2">' + fc.slice(pg * pp, (pg + 1) * pp).map(function (c) {
          return '<div class="pb-card' + (S.flash === c.id ? " is-flash" : "") + '" data-pb-item-id="' + esc(c.id) + '"><div class="pb-card-head"><div class="pb-actions">' + G("blue", esc(c.category + " · " + c.cefr)) + fBdg(c.id) + "</div>" + pinB(c.id) + '</div><div style="font-size:13.5px;font-weight:700;margin-bottom:6px;">' + hiTrig(c.stem, c.triggerSpan) + '</div><div class="pb-line-row"><strong>⚡</strong> <code>' + esc(c.trigger) + "</code> → <strong>" + esc(c.ruleShort) + "</strong> | ✅ <strong>" + esc(c.answer) + '</strong></div><div class="pb-exception">⚠️ ' + esc(c.antiTrap) + " · 💡 " + esc(c.mnemonic) + '</div><div class="pb-actions">' + deepB(c.linkNodes) + G("slate", esc(c.mockRef)) + "</div>" + fBar(c.id) + "</div>";
        }).join("") + "</div>" + (tpg > 1 ? '<div class="pb-actions pb-mt12" style="justify-content:center;">' + B("btn-sm pb-btn", "cpg", pg - 1, "← Trước", pg === 0) + G("slate", "Trang " + (pg + 1) + "/" + tpg) + B("btn-sm pb-btn", "cpg", pg + 1, "Sau →", pg >= tpg - 1) + "</div>" : "");
      }
    } else if (cur === "r2") {
      if (!S.ky.r2Ord.length && r2.length) initR2(S.ky.r2Idx);
      var ch = r2[S.ky.r2Idx];
      h += '<div class="pb-toolbar">' + pills(r2.map(function (x, i) { return [String(i), (i + 1) + ". " + x.title.slice(0, 22)]; }), String(S.ky.r2Idx), "r2p") + '<div class="pb-actions">' + B("btn-sm pb-btn " + (S.ky.r2Mode === "sattolo" ? "btn-primary" : ""), "r2m", "sattolo", "⏱️ 60s Sattolo") + B("btn-sm pb-btn " + (S.ky.r2Mode === "xray" ? "btn-primary" : ""), "r2m", "xray", "🔬 X-Ray") + "</div></div>";
      if (ch) {
        var stp = ch.steps || [];
        h += '<div class="pb-card" data-pb-item-id="' + esc(ch.id) + '"><div class="pb-card-head"><div><h3 class="pb-card-title">' + esc(ch.title) + '</h3><div class="pb-sub">Mạch: <strong>' + esc(ch.storyMantraVi) + "</strong> · " + esc(ch.mockRef) + '</div></div><div class="pb-actions">' + fBdg(ch.id) + '<span id="pb-r2-t" class="badge badge-blue">⏱️ ' + S.ky.r2Rem + "s</span>" + pinB(ch.id) + '</div></div><div class="pb-chain-step is-fixed">' + G("blue", "Câu 0") + '<div style="flex:1 1 auto;">' + hiSig(ch.givenFirst) + " " + G("slate", "Gieo: " + esc(ch.givenSeed)) + "</div></div>";
        if (S.ky.r2Mode === "xray") h += stp.map(function (st, si) { return '<div class="pb-chain-step is-ok"><span class="pb-tag-badge">' + esc(st.tag + " #" + (si + 1)) + '</span><div style="flex:1 1 auto;"><div>' + hiTrig(st.text, st.anchorBack) + '</div><div class="pb-sub" style="color:#065f46;">🔗 ' + esc(st.anchorBack + " ← " + st.pointsTo + " · " + st.cueVi) + "</div></div></div>"; }).join("") + fBar(ch.id);
        else {
          var ord = S.ky.r2Ord, okL = 0;
          h += ord.map(function (oi, pos) {
            var st = stp[oi], prev = pos === 0 ? -1 : ord[pos - 1], ok = oi === prev + 1, ps = pos === 0 ? ch.givenSeed : (stp[prev] && stp[prev].seedNext);
            if (S.ky.r2Chk && ok) okL++;
            return '<div class="pb-chain-step' + (S.ky.r2Chk ? (ok ? " is-ok" : " is-broken") : "") + '">' + G("slate", pos + 1) + '<div style="flex:1 1 auto;"><div>' + esc(st.text) + "</div>" + (S.ky.r2Chk ? '<div class="pb-sub" style="color:' + (ok ? "#065f46" : "#991b1b") + ';font-weight:700;">' + (ok ? "🔗 Khớp (" + esc(st.tag + ": " + st.anchorBack + " ← " + st.pointsTo) + ")" : "💔 Đứt: cần [" + esc(st.pointsTo) + "] (trước gieo: " + esc(ps || "hết") + ")") + "</div>" : "") + '</div><div class="pb-chain-controls">' + B("btn-xs", "r2mv", pos, "↑", pos === 0 || S.ky.r2Chk, -1) + B("btn-xs", "r2mv", pos, "↓", pos === ord.length - 1 || S.ky.r2Chk, 1) + "</div></div>";
          }).join("") + '<div class="pb-actions pb-mt8">' + (!S.ky.r2Chk ? B("btn-success btn-sm pb-btn", "r2chk", "", "✓ Chấm Mắt Xích") : G(okL === stp.length ? "green" : "amber", "Khớp " + okL + "/" + stp.length + " mắt xích")) + B("btn-sm pb-btn", "r2shuf", "", "🔀 Tráo lại Sattolo") + "</div>" + (S.ky.r2Chk ? fBar(ch.id) : "");
        }
        h += "</div>";
      }
    } else if (cur === "r3") {
      if (!S.ky.r3P.length && r3.length) initR3(S.ky.r3Idx);
      var mat = r3[S.ky.r3Idx];
      h += '<div class="pb-toolbar">' + pills(r3.map(function (x, i) { return [String(i), (i + 1) + ". " + x.title.slice(0, 22)]; }), String(S.ky.r3Idx), "r3p") + B("btn-primary btn-sm pb-btn", "r3rel", "", "🔀 Tráo nhãn A–D &amp; Câu hỏi") + "</div>";
      if (mat) {
        var lbp = {}, ok3 = 0; S.ky.r3P.forEach(function (p) { lbp[p.pid] = p.lbl; });
        h += '<div class="pb-card" data-pb-item-id="' + esc(mat.id) + '"><div class="pb-card-head"><div><h3 class="pb-card-title">' + esc(mat.title) + '</h3><div class="pb-sub">Identity-Relabeler chống vẹt A–D · ' + esc(mat.mockRef) + '</div></div><div class="pb-actions">' + fBdg(mat.id) + pinB(mat.id) + '</div></div><div class="pb-grid-2 pb-mb12">' +
          S.ky.r3P.map(function (p) { return '<div class="pb-line-row"><strong style="color:var(--primary-dark);">' + esc(p.lbl) + ":</strong> " + esc(p.essenceVi) + '<div class="pb-actions pb-mt8">' + (p.keywords || []).map(function (k) { return G("slate", esc(k)); }).join("") + "</div>" + (S.ky.r3Chk ? '<div class="pb-sub" style="color:#92400e;">⚠️ ' + esc(p.antiTrap) + "</div>" : "") + "</div>"; }).join("") + "</div>" +
          S.ky.r3M.map(function (mp, qi) {
            var sel = S.ky.r3A[mp.qid], ok = S.ky.r3Chk && sel === mp.targetPid; if (ok) ok3++;
            return '<div class="pb-line-row pb-mb8"><div style="font-weight:700;margin-bottom:5px;">' + (qi + 1) + ". " + esc(mp.question) + '</div><div class="pb-actions">' + S.ky.r3P.map(function (p) {
              var cls = "btn-xs pb-btn" + (S.ky.r3Chk ? (p.pid === mp.targetPid ? " btn-success" : p.pid === sel ? " is-wrong" : "") : sel === p.pid ? " btn-primary" : "");
              return B(cls, "r3a", mp.qid, esc(p.lbl), S.ky.r3Chk, p.pid);
            }).join("") + "</div>" + (S.ky.r3Chk ? '<div class="pb-sub" style="color:' + (ok ? "#065f46" : "#991b1b") + ';">' + (ok ? "✓ (" : "✕ Đáp án: ") + "<strong>" + esc(lbp[mp.targetPid]) + "</strong> · <code>" + esc(mp.textPhrase) + "</code> ↔ <code>" + esc(mp.questionPhrase) + "</code> (bẫy: " + esc(lbp[mp.confusedPid] || mp.confusedPid) + ")</div>" : "") + "</div>";
          }).join("") + '<div class="pb-actions pb-mt8">' + (!S.ky.r3Chk ? B("btn-success btn-sm pb-btn", "r3chk", "", "✓ Chấm 7 Câu P3") : G(ok3 >= 5 ? "green" : "amber", "Đúng " + ok3 + "/" + S.ky.r3M.length)) + "</div>" + (S.ky.r3Chk ? fBar(mat.id) : "") + "</div>";
      }
    } else if (cur === "r4") {
      if (!S.ky.r4H.length && r4.length) initR4(S.ky.r4Idx);
      var r4i = r4[S.ky.r4Idx];
      h += '<div class="pb-toolbar">' + pills(r4.map(function (x, i) { return [String(i), (i + 1) + ". " + x.title.slice(0, 22)]; }), String(S.ky.r4Idx), "r4p") + "</div>";
      if (r4i) {
        h += '<div class="pb-card" data-pb-item-id="' + esc(r4i.id) + '"><div class="pb-card-head"><div><h3 class="pb-card-title">' + esc(r4i.title) + '</h3><div class="pb-sub">Săn Nhiễu #8 (15s) &amp; Anchor-Pair · ' + esc(r4i.mockRef) + '</div></div><div class="pb-actions">' + fBdg(r4i.id) + pinB(r4i.id) + "</div></div>" +
          '<div class="pb-reflex-box pb-mb12"><div class="pb-card-head"><strong>🎯 Săn Tiêu Đề Nhiễu #8 (8 tiêu đề xáo Fisher-Yates)</strong><div class="pb-actions"><span id="pb-r4-t" class="badge badge-' + (S.ky.r4Rem <= 5 ? "red" : "blue") + '">⏱️ ' + S.ky.r4Rem + "s</span>" + B("btn-primary btn-xs pb-btn", "r4start", "", "▶ Bắt đầu 15s") + '</div></div><div class="pb-opt-list">' +
          S.ky.r4H.map(function (hd, hi) {
            var cls = "pb-opt-btn" + (S.ky.r4Pick ? (hd.fake ? " is-correct" : S.ky.r4Pick === hd.hid ? " is-wrong" : "") : "");
            return '<button type="button" class="' + cls + '" data-a="r4f" data-v="' + esc(hd.hid) + '">' + G("slate", hi + 1) + "<span>" + esc(hd.heading) + "</span></button>";
          }).join("") + "</div>" + (S.ky.r4Pick && r4i.distractor8 ? '<div class="pb-lint-item pb-mt8 ' + (S.ky.r4Pick === r4i.distractor8.hid ? "is-ok" : "is-err") + '"><strong>' + (S.ky.r4Pick === r4i.distractor8.hid ? "✓ Bắt chuẩn #8!" : "✕ Chưa phải #8!") + "</strong> <code>" + esc(r4i.distractor8.trapType) + "</code>: " + esc(r4i.distractor8.killMantraVi) + "</div>" : "") + "</div>" +
          '<div class="pb-toolbar pb-mb8"><strong>⚓ Anchor-Pair 7 đoạn</strong>' + B("btn-xs pb-btn", "r4tog", "", S.ky.r4Show ? "🙈 Ẩn chi tiết" : "👁️ Hiện Anchor-Pair") + "</div>" +
          (r4i.paragraphs || []).map(function (p, pi) { return '<div class="pb-line-row pb-mb8">' + G("blue", "Đoạn " + (pi + 1)) + " " + G("slate", esc((p.anchorPair || []).join(" ↔ "))) + " <strong>" + esc(p.heading) + "</strong>" + (S.ky.r4Show ? '<div class="pb-sub"><em>' + esc(p.firstLastSnippet) + '</em></div><div class="pb-sub" style="color:#065f46;"><code>' + esc(p.paraphraseMap) + '</code> · <span style="color:#92400e;">Bẫy: ' + esc(p.surfaceTrap) + "</span></div>" : "") + "</div>"; }).join("") + fBar(r4i.id) + "</div>";
      }
    } else if (cur === "listen") {
      var lf = S.ky.lPart, visL = ls.filter(function (x) { return lf === "all" || x.part === lf; });
      h += '<div class="pb-toolbar">' + pills([["all", "Tất cả (" + ls.length + ")"], ["L1", "P1"], ["L2", "P2"], ["L3", "P3"], ["L4", "P4"]], lf, "lpart") + B("btn-sm pb-btn", "astop", "", "⏹️ Dừng Audio") + '</div><div class="pb-grid-2">' +
        visL.map(function (it) {
          if (!S.ky.lOpts[it.id]) S.ky.lOpts[it.id] = shuffleFY([it.answer].concat(it.distractors || []));
          var opts = S.ky.lOpts[it.id], lp = S.ky.lPick[it.id], rev = !!S.ky.lRev[it.id] || lp !== undefined;
          return '<div class="pb-card' + (S.flash === it.id ? " is-flash" : "") + '" data-pb-item-id="' + esc(it.id) + '"><div class="pb-card-head"><div class="pb-actions">' + G("blue", esc(it.part + " · " + it.trapType)) + fBdg(it.id) + "</div>" + pinB(it.id) + '</div><p style="font-size:13.5px;font-weight:700;margin:0 0 8px;">' + esc(it.question) + '</p><div class="pb-actions pb-mb8">' +
            B("btn-primary btn-xs pb-btn", "lplay", it.id, "🔊 Nghe bẫy (1.0x)", false, "1.0") + B("btn-xs pb-btn", "lplay", it.id, "🐢 0.85x", false, "0.85") + B("btn-xs pb-btn", "lflip", it.id, rev ? "🙈 Ẩn" : "👁️ Lật Bẫy") + "</div>" +
            optGrid(opts, "lpick", it.id, lp, it.answer, false) +
            (rev ? '<div class="pb-line-row pb-mt8"><strong>🪝 Mồi:</strong> ' + esc((it.baitInfo || []).join(" · ")) + '</div><div class="pb-line-row pb-mt8"><strong>⚡ Tín hiệu:</strong> ' + (it.pivotSignals || []).map(function (s) { return '<mark class="pb-sig">' + esc(s) + "</mark>"; }).join(" ") + '</div><div class="pb-exception pb-mt8">💡 ' + esc(it.paraphraseOrLogic + " · " + it.mnemonic) + '</div><div class="pb-actions">' + (it.trapNode ? '<button type="button" class="btn btn-xs" data-pb-deep="' + esc(it.trapNode) + '">🔗 ' + esc(nLbl(it.trapNode)) + "</button>" : "") + deepB((it.linkNodes || []).filter(function (l) { return l !== it.trapNode; })) + "</div>" + fBar(it.id) : "") + "</div>";
        }).join("") + "</div>";
    } else if (cur === "reverse") {
      if (APTIS.modules.playbookV51 && typeof APTIS.modules.playbookV51.renderReverseWizardHtml === "function") {
        h += APTIS.modules.playbookV51.renderReverseWizardHtml();
      } else {
        h += '<div class="pb-card">Chưa tải được module Học Ngược 5 Bước (v5.1).</div>';
      }
    } else if (cur === "custom") {
      var actDk = ck.decks.filter(function (d) { return d.deckId === S.ky.dkId; })[0] || null;
      if (APTIS.modules.playbookV51 && typeof APTIS.modules.playbookV51.renderCustomFullHtml === "function") {
        h += APTIS.modules.playbookV51.renderCustomFullHtml(ck, actDk);
      } else {
        var mtr = APTIS.store && APTIS.store.getStorageMeter ? APTIS.store.getStorageMeter() : { customKeysBytes: 0, customKeysCap: 204800 }, pct = Math.min(100, Math.round((mtr.customKeysBytes / Math.max(1, mtr.customKeysCap || 204800)) * 100));
        h += '<div class="pb-card pb-mb12"><div class="pb-card-head"><div><h3 class="pb-card-title">📥 Custom Key Lite (100% Offline)</h3><p class="pb-sub">Mỗi dòng 1 thẻ: <code>Câu hỏi hoặc Ngữ cảnh | Đáp án ngữ nghĩa | Mẹo &amp; Bẫy</code></p></div>' + G("slate", (mtr.customKeysBytes / 1024).toFixed(1) + "/" + Math.round((mtr.customKeysCap || 204800) / 1024) + " KB · " + ck.decks.length + "/20 bộ") + '</div><div class="pb-meter-track"><div class="pb-meter-fill' + (pct > 85 ? " is-danger" : pct > 65 ? " is-warn" : "") + '" style="width:' + pct + '%;"></div></div>' +
          '<div class="pb-grid-2 pb-mt8"><div><label for="pb-ck-title" style="font-size:12px;font-weight:700;">Tên bộ Key</label><input id="pb-ck-title" class="pb-input" type="text" maxlength="100" value="' + esc(S.ky.ckTitle) + '" placeholder="Bộ Key Đợt 12..."></div><div><label for="pb-ck-type" style="font-size:12px;font-weight:700;">Thể loại</label><select id="pb-ck-type" class="pb-select">' + [["core_trigger", "Core"], ["listen_signal", "Listening"], ["r2_chain", "R2"], ["r3_matrix", "R3"], ["r4_heading", "R4"]].map(function (o) { return '<option value="' + o[0] + '"' + (S.ky.ckType === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div></div>" +
          '<div class="pb-mt8"><label for="pb-ck-input" style="font-size:12px;font-weight:700;">Nội dung (dùng |)</label><textarea id="pb-ck-input" class="pb-textarea" placeholder="Câu hỏi | Đáp án ngữ nghĩa | Mẹo &amp; Bẫy">' + esc(S.ky.ckIn) + "</textarea></div>" +
          (S.ky.ckErr.length ? '<div class="pb-lint-item is-err pb-mt8" role="alert"><strong>🚫 Anti-Rote Linter chặn lưu:</strong><ul style="margin:4px 0 0 18px;padding:0;">' + S.ky.ckErr.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul></div>" : "") +
          '<div class="pb-actions pb-mt8">' + B("btn-sm pb-btn", "cksmp", "", "📋 Dán ví dụ mẫu") + B("btn-primary btn-sm pb-btn", "cksave", "", "💾 Kiểm tra &amp; Lưu") + "</div></div>";
        if (ck.decks.length) h += '<div class="pb-grid-2 pb-mb12">' + ck.decks.map(function (dk) {
          var age = Math.floor((Date.now() - Number(dk.createdAt || Date.now())) / 86400000);
          return '<div class="pb-card' + (S.ky.dkId === dk.deckId ? " is-flash" : "") + '"><div class="pb-card-head"><strong>' + esc(dk.title) + "</strong>" + G("blue", (dk.items ? dk.items.length : 0) + " thẻ") + '</div><div class="pb-sub pb-mb8">' + esc(dk.type || "") + " · " + new Date(Number(dk.createdAt) || Date.now()).toLocaleDateString("vi-VN") + "</div>" + (age > 30 ? '<div class="pb-lint-item is-warn pb-mb8">⚠️ Key &gt; 30 ngày (' + age + " ngày) — đề BC có thể đã xoay vòng!</div>" : "") + '<div class="pb-actions">' + B("btn-primary btn-xs pb-btn", "ckplay", dk.deckId, "🃏 Active Recall") + B("btn-xs pb-btn", "ckdel", dk.deckId, "🗑️ Xóa") + "</div></div>";
        }).join("") + "</div>";
        if (actDk && actDk.items && actDk.items.length) {
          if (!S.ky.rcOrd.length) { S.ky.rcOrd = shuffleFY(actDk.items.map(function (_, i) { return i; })); S.ky.rcPos = 0; }
          var pos = Math.max(0, Math.min(S.ky.rcOrd.length - 1, S.ky.rcPos)), ci = actDk.items[S.ky.rcOrd[pos]];
          if (ci) {
            var ckCid = "ckey:" + actDk.deckId + "_" + ci.iid;
            h += '<div class="pb-card" data-pb-item-id="' + esc(ckCid) + '"><div class="pb-card-head">' + G("purple", "🃏 " + esc(actDk.title) + " (" + (pos + 1) + "/" + actDk.items.length + ")") + '<div class="pb-actions">' + fBdg(ckCid) + pinB(ckCid) + '</div></div><div class="pb-line-row pb-mb8" style="font-size:15px;font-weight:700;padding:12px;">' + hiSig(ci.q) + "</div>" +
              (!S.ky.rcFlip ? B("btn-primary btn-sm pb-btn", "ckflip", "", "👁️ Lật đáp án &amp; mẹo") : '<div class="pb-lint-item is-ok pb-mb8"><strong>✅ Đáp án:</strong> ' + esc(ci.a) + "</div>" + (ci.m ? '<div class="pb-exception">💡 ' + hiSig(ci.m) + "</div>" : "") + fBar(ckCid)) +
              '<div class="pb-actions pb-mt8">' + B("btn-sm pb-btn", "cknav", -1, "← Trước") + B("btn-sm pb-btn", "cknav", 1, "Thẻ tiếp →") + B("btn-sm pb-btn", "ckshuf", "", "🔀 Xáo lượt mới") + "</div></div>";
          }
        }
      }
    }
    host.innerHTML = h;
  }

  // === 6. SUB-TAB 3: FORMS · 12 IDEAS · CLOZE-FADE ===
  function getForm(id) { var a = fdD().forms || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return a[0] || null; }
  function getIdea(id) { var a = fdD().ideaBank || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return a[0] || null; }
  function resIdea(id, g, reg, tr) {
    if (!id) return "";
    if (g === "verbPhrase") return tr === "C1" ? id.verbPhraseC1 : id.verbPhraseB2;
    if (g === "clauseReason") return tr === "C1" ? id.clauseReasonC1 : id.clauseReasonB2;
    if (g === "speaking10s") return id.speaking10s;
    if (g === "informalSentence") return id.writingInformal;
    return reg === "formal" ? (tr === "C1" ? id.writingFormalC1 : id.writingFormalB2) : reg === "informal" ? id.writingInformal : id.speaking10s;
  }
  function tObj(fm, tr) { return tr === "C1" && fm.tiers && fm.tiers.C1 ? { key: "C1", data: fm.tiers.C1 } : { key: "B2", data: fm.tiers.B2 }; }
  function fillSlots(fm, tk, ex) {
    var o = {}, segs = (tObj(fm, tk).data && tObj(fm, tk).data.segments) || [];
    (fm.slots || []).forEach(function (s) {
      if (ex && ex[s.key] !== undefined) o[s.key] = ex[s.key];
      else if (s.kind === "idea" && s.defaultIdeas && s.defaultIdeas.length) {
        var sg = segs.filter(function (x) { return x.slotKey === s.key; })[0];
        o[s.key] = resIdea(getIdea(s.defaultIdeas[0]), (sg && sg.slotGrammar) || s.slotGrammar, fm.register, tk);
      } else if (s.placeholder) o[s.key] = s.placeholder;
    });
    return o;
  }
  function fmTxt(fm, tk, sl) {
    var segs = (tObj(fm, tk).data && tObj(fm, tk).data.segments) || [], fxd = "", ful = "";
    segs.forEach(function (sg) {
      if (sg.r === "break") ful += "\n\n";
      else if (sg.r === "slot") ful += (sl && sl[sg.slotKey] ? String(sl[sg.slotKey]).trim() : "") || ("[" + sg.slotKey + "]");
      else { fxd += sg.t; ful += sg.t; }
    });
    return { full: ful, fixed: fxd };
  }
  function evalTel(fm, txt, fxd, sl) {
    var gd = fdD().rubricGuards || {}, lim = fm.limits || {}, wc = countWords(txt), fwc = countWords(fxd), sh = wc > 0 ? Math.round((fwc / wc) * 100) : 0, st = "green", msg = "";
    if (fm.skill === "writing") {
      var mn = lim.minWords || 1, mx = lim.maxWords || 150;
      if (wc < mn || wc > mx) { var wl = fm.part === "P1" ? 1 : mn - (fm.part === "P4b" ? 10 : 3), wh = fm.part === "P1" ? 5 : mx + (fm.part === "P4b" ? 8 : 3); st = wc >= wl && wc <= wh ? "yellow" : "red"; msg = (wc < mn ? "Thiếu" : "Vượt") + " (" + wc + "/" + mn + "–" + mx + "w)"; }
      else msg = wc + "/" + mn + "–" + mx + "w · CHUẨN";
    } else {
      var es = Math.round((wc / (S.fm.wpm || 125)) * 60), ex = lim.examSeconds || 45, sf = lim.safeSpeakSeconds || [Math.round(ex * 0.78), ex - 1];
      st = es >= ex || es < Math.round(sf[0] * 0.78) ? "red" : es < sf[0] ? "yellow" : "green";
      msg = wc + "w ≈ " + es + "s/" + ex + "s @" + S.fm.wpm + "wpm";
    }
    var ln = [], unf = txt.match(/\[[A-Z0-9_]+\]/g);
    if (unf && unf.length) ln.push({ l: "err", m: "Check 1: Còn " + unf.length + " khe trống (" + unf.slice(0, 3).join(", ") + ")." });
    var ts = (fm.slots || []).filter(function (s) { return s.kind === "topic" || s.kind === "detail"; }), fa = ts.filter(function (s) { return sl && String(sl[s.key] || "").trim().length > 0; }).length;
    if (ts.length >= 2 && fa < 2) ln.push({ l: "err", m: "Check 1 (Anti-Rote): Cần ≥ 2 Prompt Anchors (" + fa + "/2)." });
    else if (sh > 35 && fm.id !== "W1_SHORT") ln.push({ l: "warn", m: "Check 1 (Anti-Rote): Vỏ " + sh + "% (>35%). Thêm ý riêng!" });
    else ln.push({ l: "ok", m: "Check 1 (Anti-Rote): Vỏ " + sh + "% (≤35%) · Đủ Neo đề." });

    if (fm.register === "formal") {
      var bf = gd.formalBanRegex ? new RegExp(gd.formalBanRegex, "gi") : null, mf = bf ? txt.match(bf) : null;
      if (mf && mf.length) ln.push({ l: "err", m: "Check 2 (Formal): Cấm viết tắt: " + mf.slice(0, 4).join(", ") });
      if (/Dear\s+(Sir\s+or\s+Madam|Sir\/Madam|Club\s+Manager)/i.test(txt) && /Yours\s+sincerely/i.test(txt)) ln.push({ l: "err", m: "Check 2 (BT437): Dear Sir/Madam/Manager phải kết 'Yours faithfully,'." });
      else if (/Dear\s+(Mr|Ms|Mrs)\b/i.test(txt) && /Yours\s+faithfully/i.test(txt)) ln.push({ l: "err", m: "Check 2 (BT437): Dear Mr/Ms phải kết 'Yours sincerely,'." });
      else if (!mf || !mf.length) ln.push({ l: "ok", m: "Check 2 (Register): Chuẩn Formal & BT437." });
    } else if (fm.register === "informal") {
      var bi = gd.informalBanRegex ? new RegExp(gd.informalBanRegex, "gi") : null, mi = bi ? txt.match(bi) : null;
      ln.push(mi && mi.length ? { l: "err", m: "Check 2 (Informal): Tránh từ formal: " + mi.slice(0, 3).join(", ") } : { l: "ok", m: "Check 2 (Register): Đúng thân mật." });
    }
    if (fm.skill === "speaking" && fm.part === "P4") {
      var p4m = gd.p4PhotoTrapRegex ? txt.match(new RegExp(gd.p4PhotoTrapRegex, "i")) : null;
      ln.push(p4m ? { l: "err", m: 'Check 3 (BC tr.35): CẤM tả tranh P4 ("' + p4m[0] + '")!' } : { l: "ok", m: "Check 3 (BC tr.35): Không mắc lỗi tả ảnh P4." });
    }
    var um = gd.usToUkMap || {}, uh = []; Object.keys(um).forEach(function (w) { if (new RegExp("\\b" + w + "\\b", "i").test(txt)) uh.push(w + "→" + um[w]); });
    ln.push(uh.length ? { l: "warn", m: "Check 4 (BrE): Đổi BrE: " + uh.slice(0, 4).join(", "), bre: true } : { l: "ok", m: "Check 4 (BrE): Chuẩn Anh–Anh." });
    var gi = [];
    if (/\bsuggest\s+to\s+[a-z]+/i.test(txt)) gi.push("suggest + V-ing/that");
    if (/\balthough\b[^.!?]*\bbut\b/i.test(txt)) gi.push("Although..but");
    if (/(^|[\s\n])i([\s\n'’,!?]|$)/.test(txt)) gi.push("Viết hoa 'I'");
    if (/\b(advices|informations|equipments|an advice)\b/i.test(txt)) gi.push("KĐĐ 0 -s/an");
    ln.push(gi.length ? { l: "err", m: "Check 5 (Ngữ pháp): " + gi.join(" · ") } : { l: "ok", m: "Check 5 (Ngữ pháp): Sạch lỗi cơ bản." });
    return { wc: wc, sh: sh, st: st, msg: msg, ln: ln };
  }
  function telHtml(fm, tel) {
    return G(tel.st === "green" ? "green" : tel.st === "yellow" ? "amber" : "red", (tel.st === "green" ? "🟢 " : tel.st === "yellow" ? "🟡 " : "🔴 ") + esc(tel.msg)) + G(tel.sh <= 35 ? "green" : "amber", "Vỏ: " + tel.sh + "% (≤35%)") +
      (fm.skill === "speaking" ? '<label style="font-size:12px;margin-left:auto;display:inline-flex;align-items:center;gap:4px;">WPM: <select id="pb-wpm" class="pb-select" style="width:auto;min-block-size:30px;padding:2px 6px;">' + [115, 125, 140].map(function (w) { return '<option value="' + w + '"' + (S.fm.wpm === w ? " selected" : "") + ">" + w + "</option>"; }).join("") + "</select></label>" : "");
  }
  function lnHtml(ln) { return ln.map(function (x) { return '<div class="pb-lint-item is-' + x.l + '">' + esc(x.m) + (x.bre ? " " + B("btn-xs", "fixbre", "", "🇬🇧 Sửa BrE") : "") + "</div>"; }).join(""); }
  function maskCl(sg, lv) {
    if (lv === 0 || sg.r === "slot" || sg.r === "break") return { text: sg.t, hid: false };
    if ((lv === 1 && sg.r !== "linker") || (lv === 2 && sg.r !== "linker" && sg.r !== "frame")) return { text: sg.t, hid: false };
    return { text: sg.t.replace(/[A-Za-z’']+/g, function (w) { return lv === 3 ? (w.length <= 1 ? w : w.charAt(0) + "_".repeat(Math.min(w.length - 1, 5))) : "_".repeat(Math.min(w.length, 6)); }), hid: true, ans: sg.t };
  }
  function tickCloze(fm) {
    clrT(S.fm, "clTmr"); if (S.fm.clRem <= 0) S.fm.clRem = (fm.limits && fm.limits.examSeconds) || 45;
    S.fm.clRun = true; renderForms();
    S.fm.clTmr = setInterval(function () {
      var el = global.document && global.document.getElementById("pb-cl-clk"); if (!el || !S.fm.clRun) { clrT(S.fm, "clTmr"); return; }
      S.fm.clRem = Math.max(0, S.fm.clRem - 1); el.textContent = "⏱️ " + S.fm.clRem + "s";
      el.classList.toggle("badge-amber", S.fm.clRem <= 10 && S.fm.clRem > 3); el.classList.toggle("badge-red", S.fm.clRem <= 3);
      if (S.fm.clRem <= 0) { S.fm.clRun = false; clrT(S.fm, "clTmr"); toast("⏰ Hết giờ!"); }
    }, 1000);
  }

  function renderForms() {
    var doc = global.document, host = doc && doc.getElementById("pb-panel-forms"); if (!host) return;
    var fd = fdD(), forms = fd.forms || [], ideas = fd.ideaBank || [], clubs = fd.clubFormMap || [], spk = fd.speakingSetMap || [], fns = fd.coreFunctions11 || [], saved = (getSt().savedForms || []).slice();
    var fm = getForm(S.fm.id); if (!fm) { host.innerHTML = '<div class="pb-card">Chưa có Form.</div>'; return; }
    var ti = tObj(fm, S.fm.tier), tk = ti.key; if (!Object.keys(S.fm.slots).length) S.fm.slots = fillSlots(fm, tk, null);
    var ren = fmTxt(fm, tk, S.fm.slots), wTxt = S.fm.fh ? S.fm.fhTxt : ren.full, tel = evalTel(fm, wTxt, ren.fixed, S.fm.slots), fCid = canonId("form", fm.id + ":" + tk);

    var h = '<div class="pb-card pb-mb12"><div class="pb-toolbar"><div class="pb-pills">' +
      '<button type="button" class="pb-pill' + (tk === "B2" ? " is-active" : "") + '" data-a="ftier" data-v="B2">🟢 B2 An Toàn</button>' +
      (fm.tiers && fm.tiers.C1 ? '<button type="button" class="pb-pill' + (tk === "C1" ? " is-active" : "") + '" data-a="ftier" data-v="C1">🟣 C1 Bứt Phá</button>' + B("btn-sm pb-btn " + (S.fm.cmp ? "btn-primary" : ""), "fcmp", "", "⇆ So sánh B2↔C1") : "") +
      '<button type="button" class="pb-pill' + (S.fm.storyMap ? " is-active" : "") + '" data-a="fstmap" aria-pressed="' + (S.fm.storyMap ? "true" : "false") + '">🗺️ 56 Đề → 10 Truyện P4</button>' +
      '</div><div class="pb-actions">' + fBdg(fCid) + pinB(fCid, "Ghim Form") + "</div></div>";
    h += '<div class="pb-mb8"><div class="pb-sub pb-mb8" style="font-weight:800;">🎙️ SPEAKING (12p)</div>' + pills(forms.filter(function (f) { return f.skill === "speaking"; }).map(function (f) { return [f.id, f.titleVi.replace("Speaking ", "")]; }), fm.id, "fpick") + "</div>";
    h += '<div class="pb-mb8"><div class="pb-sub pb-mb8" style="font-weight:800;">✍️ WRITING (50p)</div>' + pills(forms.filter(function (f) { return f.skill === "writing"; }).map(function (f) { return [f.id, f.titleVi.replace("Writing ", "")]; }), fm.id, "fpick") + "</div>";
    h += '<div class="pb-grid-2"><div><label for="pb-club-sel" style="font-size:12px;font-weight:700;">✍️ Chọn 23 CLB Writing</label><select id="pb-club-sel" class="pb-select"><option value="">-- Chọn CLB (P4b) --</option>' + clubs.map(function (c) { return '<option value="' + c.clubIndex + '"' + (String(S.fm.club) === String(c.clubIndex) ? " selected" : "") + ">" + esc((c.clubIndex + 1) + ". " + c.clubName + " → " + c.recommendedFormId) + "</option>"; }).join("") + '</select></div><div><label for="pb-sp-sel" style="font-size:12px;font-weight:700;">🎙️ Chọn 24 Bộ Speaking P4</label><select id="pb-sp-sel" class="pb-select"><option value="">-- Chọn bộ Speaking --</option>' + spk.map(function (s) { return '<option value="' + s.setIndex + '"' + (String(S.fm.spk) === String(s.setIndex) ? " selected" : "") + ">" + esc(s.setTitle + " (" + s.p4Topic + ")") + "</option>"; }).join("") + "</select></div></div>";
    if (fns.length) h += '<div class="pb-mt8">' + B("btn-xs", "fn11", "", S.fm.fn11 ? "▲ Ẩn 11 Cụm §259" : "📚 11 Cụm Chức Năng Lõi §259") + (S.fm.fn11 ? '<div class="pb-grid-2 pb-mt8">' + fns.map(function (fn) { var t = tk === "C1" ? fn.c1 : fn.b2; return '<div class="pb-line-row" style="display:flex;justify-content:space-between;gap:6px;"><div>' + G("blue", esc(fn.labelVi)) + " " + esc(t) + "</div>" + B("btn-xs", "spk", t, "🔊") + "</div>"; }).join("") + "</div>" : "") + "</div>";
    h += "</div>";
    if (S.fm.storyMap && APTIS.modules.playbookV51 && typeof APTIS.modules.playbookV51.renderStoryMap56Html === "function") {
      h += APTIS.modules.playbookV51.renderStoryMap56Html();
    }
    if (S.fm.storyPrompt && fm.id === "S4_STORY") {
      var spPr = S.fm.storyPrompt;
      h += '<div class="pb-anchor-banner pb-mb12" role="note"><div class="pb-anchor-banner-body"><div><strong>🎯 [Prompt Anchor]:</strong> ' + esc(spPr.en || "") + (spPr.vi ? ' <span class="pb-sub">(' + esc(spPr.vi) + ')</span>' : "") + '</div>' + (spPr.twistTipVi ? '<div class="pb-sub" style="margin-top:3px;">' + esc(spPr.twistTipVi) + "</div>" : "") + '</div>' + B("btn-xs pb-btn", "fstpcls", "", "✕ Đóng") + "</div>";
    }
    if (S.fm.cmp && fm.tiers && fm.tiers.C1) h += '<div class="pb-card pb-mb12"><h3 class="pb-card-title pb-mb8">⇆ B2 vs C1 · ' + esc(fm.titleVi) + '</h3><div class="pb-grid-2"><div class="pb-line-row">' + G("green", "🟢 B2") + '<div style="white-space:pre-line;margin-top:4px;">' + esc(fm.tiers.B2.filledSample) + '</div><div class="pb-sub" style="color:#065f46;">' + esc((fm.tiers.B2.upgradeNotesVi || []).join(" · ")) + '</div></div><div class="pb-line-row">' + G("purple", "🟣 C1") + '<div style="white-space:pre-line;margin-top:4px;">' + esc(fm.tiers.C1.filledSample) + '</div><div class="pb-sub" style="color:#5b21b6;">' + esc((fm.tiers.C1.upgradeNotesVi || []).join(" · ")) + "</div></div></div></div>";

    h += '<div class="pb-builder-split"><div class="pb-card"><div class="pb-card-head"><div><h3 class="pb-card-title">' + esc(fm.titleVi) + '</h3><div class="pb-sub">' + esc(fm.frameworkRef + " · Register: " + fm.register) + '</div></div><div class="pb-actions">' + B("btn-xs", "ffill", "", "↺ Mẫu") + B("btn-xs", "fclr", "", "🧹 Xóa khe") + B("btn-xs " + (S.fm.fh ? "btn-primary" : ""), "ffh", "", S.fm.fh ? "✓ Sửa tay" : "✏️ Sửa tay") + "</div></div>";
    if (S.fm.fh) h += '<textarea id="pb-fh-ta" class="pb-textarea" style="min-height:175px;">' + esc(S.fm.fhTxt) + "</textarea>";
    else {
      h += '<div class="pb-canvas">' + (ti.data.segments || []).map(function (sg) {
        if (sg.r === "break") return "<br><br>";
        if (sg.r === "slot") { var v = S.fm.slots[sg.slotKey] || "", a = S.fm.actSlot === sg.slotKey; return '<button type="button" class="pb-slot-chip' + (v ? " is-filled" : "") + (a ? " is-active" : "") + '" data-a="slot" data-v="' + esc(sg.slotKey) + '" aria-pressed="' + (a ? "true" : "false") + '">' + esc(v || ("[" + sg.slotKey + "]")) + "</button>"; }
        return '<span class="pb-seg-' + sg.r + '">' + esc(sg.t) + "</span>";
      }).join("") + "</div>";
      var asd = (fm.slots || []).filter(function (s) { return s.key === S.fm.actSlot; })[0] || (fm.slots || [])[0];
      if (asd) { S.fm.actSlot = asd.key; h += '<div class="pb-line-row pb-slot-editor"><label for="pb-slot-in" style="font-size:12px;font-weight:800;color:#9a3412;display:block;margin-bottom:4px;">👉 Khe [' + esc(asd.key) + "] — " + esc(asd.labelVi) + '</label><input id="pb-slot-in" class="pb-input" type="text" value="' + esc(S.fm.slots[asd.key] || "") + '" placeholder="' + esc(asd.placeholder || "Nhập nội dung bám đề...") + '"></div>'; }
    }
    h += '<div id="pb-live-tel" class="pb-telemetry">' + telHtml(fm, tel) + '</div><div id="pb-live-lint" class="pb-lint-list">' + lnHtml(tel.ln) + '</div><div class="pb-actions pb-mt8">' +
      B("btn-primary btn-sm pb-btn", "fspk", "0.92", "🔊 Nghe BrE (0.92x)") + B("btn-sm pb-btn", "fspk", "0.78", "🐢 0.78x") + B("btn-sm pb-btn", "fcopy", "", "📋 Copy") + B("btn-sm pb-btn", "fsave", "", "💾 Lưu bài") + B("btn-success btn-sm pb-btn", "clOpen", "", "🔥 Tập Thuộc 4 Cấp →") + "</div></div>";

    var rec = S.fm.club !== "" && clubs[S.fm.club] ? (clubs[S.fm.club].recommendedIdeas || []) : S.fm.spk !== "" && spk[S.fm.spk] ? (spk[S.fm.spk].recommendedIdeas || []) : [];
    if (!rec.length) (fm.slots || []).forEach(function (s) { if (s.kind === "idea" && s.defaultIdeas) s.defaultIdeas.forEach(function (id) { if (rec.indexOf(id) === -1) rec.push(id); }); });
    var actSg = (ti.data.segments || []).filter(function (sg) { return sg.slotKey === S.fm.actSlot; })[0], actMt = (fm.slots || []).filter(function (s) { return s.key === S.fm.actSlot; })[0];
    var curGr = (actSg && actSg.slotGrammar) || (actMt && actMt.slotGrammar) || "sentence";
    var sIdeas = ideas.slice().sort(function (a, b) { var ra = rec.indexOf(a.id), rb = rec.indexOf(b.id); return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb); });
    h += '<div class="pb-card"><div class="pb-card-head"><div><h3 class="pb-card-title">💡 Kho 12 Ý Vạn Năng</h3><div class="pb-sub">Ngữ pháp khe: <code>' + esc(curGr) + "</code></div></div></div>" + sIdeas.map(function (idO) {
      var isR = rec.indexOf(idO.id) !== -1;
      return '<div class="pb-idea-card' + (isR ? " is-rec" : "") + '"><div class="pb-card-head" style="margin-bottom:4px;"><div><strong style="font-size:13px;">' + esc(idO.titleVi) + "</strong>" + (isR ? " " + G("blue", "⭐ Hợp đề") : "") + "</div>" + B("btn-primary btn-xs", "insidea", idO.id, "+ Ghép") + '</div><div style="font-size:12.5px;margin-bottom:3px;">' + esc(resIdea(idO, curGr, fm.register, tk)) + '</div><div class="pb-sub">✓ ' + esc(idO.fitGood) + ' · <span style="color:#92400e;">✕ ' + esc(idO.fitAvoid) + "</span></div></div>";
    }).join("") + "</div></div>";

    if (S.fm.clOn) {
      var lv = S.fm.clLv, segs = (ti.data.segments || []).map(function (sg) { return sg.r !== "slot" ? sg : { t: (S.fm.slots[sg.slotKey] ? String(S.fm.slots[sg.slotKey]).trim() : "") || ("[" + sg.slotKey + "]"), r: "slot" }; });
      if (S.fm.clRem <= 0 && !S.fm.clRun) S.fm.clRem = (fm.limits && fm.limits.examSeconds) || 45;
      h += '<div id="pb-cloze-box" class="pb-card pb-mt12"><div class="pb-card-head"><div><h3 class="pb-card-title">🔥 Cloze-Fade · 4 Cấp</h3><div class="pb-sub">' + (fm.skill === "speaking" ? "Chạm từ ẩn để hé lộ 1 từ" : "L1/L2 điền ô · L3 gõ &amp; Diff") + '</div></div><div class="pb-actions"><span id="pb-cl-clk" class="badge badge-blue">⏱️ ' + S.fm.clRem + "s</span>" + B("btn-xs", "cltick", "", S.fm.clRun ? "⏸️ Dừng" : "▶ Chạy") + B("btn-xs", "clrst", "", "↺") + B("btn-xs", "clcls", "", "✕") + "</div></div>" +
        pills([["0", "L0 · 0%"], ["1", "L1 · 30% Linker"], ["2", "L2 · 60% Frame"], ["3", "L3 · 90% Chữ đầu"]], String(lv), "cllv") + '<div class="pb-cloze-stage pb-mt8">' + segs.map(function (sg, idx) {
          if (sg.r === "break") return "<br><br>";
          var m = maskCl(sg, lv);
          if (!m.hid) return '<span class="' + (sg.r === "slot" ? "pb-slot-chip is-filled" : "pb-seg-" + sg.r) + '">' + esc(sg.t) + "</span>";
          if (fm.skill === "writing" && (lv === 1 || lv === 2)) {
            var uv = S.fm.clIn[idx] || "", ex = String(m.ans || "").trim(), cls = "pb-cloze-input";
            if (S.fm.clChk) { var nu = uv.trim().replace(/\s+/g, " "), cap = /\b(I|Dear|Yours)\b/.test(ex) || /^[A-Z]/.test(ex); cls += (cap ? nu === ex : nu.toLowerCase() === ex.toLowerCase()) ? " is-ok" : " is-bad"; }
            return '<input type="text" class="' + cls + '" size="' + Math.max(6, Math.min(26, ex.length + 2)) + '" data-clin="' + idx + '" value="' + esc(uv) + '" placeholder="' + esc(m.text) + '">';
          }
          var pk = !!S.fm.clPk[idx]; return '<button type="button" class="pb-cloze-mask' + (pk ? " is-peeked" : "") + '" data-a="clpk" data-v="' + idx + '">' + esc(pk ? m.ans : m.text) + "</button>";
        }).join("") + "</div>" + (fm.skill === "writing" && (lv === 1 || lv === 2) ? '<div class="pb-mt8">' + B("btn-primary btn-sm pb-btn", "clchkin", "", "✓ Chấm ô điền") + "</div>" : "") +
        (fm.skill === "writing" && lv === 3 ? '<div class="pb-mt8"><textarea id="pb-cl-essay" class="pb-textarea" placeholder="Gõ lại toàn bài theo gợi ý chữ cái đầu...">' + esc(S.fm.clEs) + '</textarea><div class="pb-mt8">' + B("btn-primary btn-sm pb-btn", "cldiff", "", "✓ Chấm &amp; Diff") + "</div>" + (S.fm.clDiff ? '<div class="pb-lint-item pb-mt8 ' + (S.fm.clDiff.pct >= 80 ? "is-ok" : "is-warn") + '">Khớp: <strong>' + S.fm.clDiff.m + "/" + S.fm.clDiff.t + " (" + S.fm.clDiff.pct + "%)</strong>" + (S.fm.clDiff.miss.length ? " · Thiếu: <code>" + esc(S.fm.clDiff.miss.slice(0, 10).join(", ")) + "</code>" : "") + "</div>" : "") + "</div>" : "") +
        '<div class="pb-actions pb-mt8"><span class="pb-sub" style="margin:0;">Peek: <strong>' + Object.keys(S.fm.clPk).length + " từ</strong> · FSRS:</span>" + [[1, "1 Khựng"], [2, "2 Peek"], [3, "3 Trôi"], [4, "4 Thuộc"]].map(function (g) { return B("btn-xs", "clg", g[0], g[1]); }).join("") + "</div></div>";
    }
    if (saved.length) h += '<div class="pb-card pb-mt12"><h3 class="pb-card-title pb-mb8">💾 Form Đã Lưu (' + saved.length + '/30)</h3><div class="pb-grid-2">' + saved.map(function (sf) {
      return '<div class="pb-line-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><div><strong>' + esc(sf.title) + "</strong> " + G("blue", esc(sf.tier + " · " + sf.wordCount + "w")) + (sf.clozeBestLevel ? " " + G("green", "L" + sf.clozeBestLevel) : "") + '</div><div class="pb-actions">' + B("btn-xs", "sfload", sf.savedId, "📂 Nạp") + B("btn-xs btn-primary", "sfcl", sf.savedId, "🔥 Cloze") + B("btn-xs", "sfdel", sf.savedId, "🗑️") + "</div></div>";
    }).join("") + "</div></div>";
    host.innerHTML = h;
  }

  // === 7. SUB-TAB 4: CRAM 72H · 60S · PRINT ===
  function topPers(mb, mp) {
    var eg = getSt().errorGraph || {};
    var bl = Object.keys(eg).map(function (k) { return eg[k]; }).filter(function (e) { return e && e.st === "bleeding"; }).sort(function (a, b) { return (Number(b.wrong) || 1) - (Number(a.wrong) || 1); }).slice(0, mb || 3);
    return { bleeding: bl, pins: getBm().pins.slice(0, mp || 3).map(function (c) { return { cid: c, label: readLbl(c) }; }) };
  }
  function readLbl(c) {
    var ns = nsOf(c), r = rawId(c);
    if (ns === "hack") { var f = findRf(r); return f ? f.title : r; }
    if (ns === "key") { var kd = kdD(), a = (kd.coreTriggers || []).concat(kd.r2Chains || [], kd.r3Matrices || [], kd.r4AnchorPairs || [], kd.listeningSignals || []); for (var i = 0; i < a.length; i++) if (a[i].id === c) return a[i].title || a[i].question || a[i].ruleShort || c; }
    if (ns === "form") { var p = r.split(":"), fm = getForm(p[0]); return fm ? fm.titleVi + (p[1] ? " (" + p[1] + ")" : "") : c; }
    return nLbl(c);
  }
  function renderCram() {
    var doc = global.document, host = doc && doc.getElementById("pb-panel-cram"); if (!host) return;
    var cram = hkD().cramConfig || {}, bm = getBm(), h = "";
    if (isFound()) {
      var unl = !!S.bypass.cram;
      h += '<div class="pb-guard-box"><div><strong>🌱 Cảnh báo Xây Nền:</strong> Ôn 72h &amp; 60s chỉ dành cho 3 ngày trước khi thi thật.</div>' + B("btn-sm pb-btn", "guard", "cram", unl ? "▲ Thu gọn" : "🔓 Mở Ôn 72h &amp; In A4") + "</div>";
      if (!unl) { host.innerHTML = h; return; }
    }
    var pers = topPers(3, 3), c7 = [];
    pers.bleeding.forEach(function (b) { c7.push("🔴 Bleeding (" + (b.topic || b.tab) + "): " + String(b.stem || b.correctAnswer || "").slice(0, 62)); });
    pers.pins.forEach(function (p) { c7.push("⭐ Đã ghim: " + String(p.label).slice(0, 62)); });
    if (!c7.length) c7 = ["Bình tĩnh · Giữ nhịp đều trước khi bấm Start", "Không bỏ trống câu nào (0 trừ điểm sai)", "Nghe hết lượt 1 tới giây cuối trước khi chốt"];
    var cards = ((cram.pocket60s && cram.pocket60s.cards) || []).slice(0, 6).concat([{ title: "Top 3 Lỗi 🔴 Bleeding & ⭐ Ghim", summary: "Cá nhân hóa từ Sổ Lỗi & Dấu trang", bullets: c7 }]);
    var ci = Math.max(0, Math.min(cards.length - 1, S.cr.pIdx)); S.cr.pIdx = ci; var cc = cards[ci];
    h += '<div class="pb-pocket-card pb-mb12"><div class="pb-card-head"><div><h3 class="pb-card-title">⏱️ 60 Giây Trước Giờ G (' + (ci + 1) + '/7)</h3><div class="pb-sub">' + esc(cc.summary || "") + '</div></div><div class="pb-actions"><span id="pb-p60-c" class="badge badge-blue">' + S.cr.pSec + "s/60s</span>" + B("btn-xs", "p60run", "", S.cr.pRun ? "⏸️ Dừng" : "▶ Đếm 60s") + '</div></div><div class="pb-meter-track"><div id="pb-p60-f" class="pb-meter-fill" style="width:' + Math.min(100, Math.round((S.cr.pSec / 60) * 100)) + '%;"></div></div><div style="font-size:15.5px;font-weight:800;color:var(--primary-dark);margin:8px 0 6px;">' + esc(cc.title) + '</div><ul style="margin:0 0 10px;padding-left:18px;font-size:13.5px;line-height:1.55;">' + (cc.bullets || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + '</ul><div class="pb-actions" style="justify-content:space-between;"><div class="pb-actions">' + B("btn-sm pb-btn", "p60nav", -1, "← Trước") + B("btn-primary btn-sm pb-btn", "p60nav", 1, "Tiếp →") + '</div><div class="pb-pills">' + cards.map(function (_, i) { return B("btn-xs " + (i === ci ? "btn-primary" : ""), "p60jmp", i, i + 1); }).join("") + "</div></div></div>";
    h += '<div class="pb-grid-2 pb-mb12"><div class="pb-card"><h3 class="pb-card-title pb-mb8">🔥 Lộ Trình 72 Giờ</h3>' + (cram.sprint72h || []).map(function (sp) {
      return '<div class="pb-line-row pb-mb8"><label style="display:flex;gap:8px;cursor:pointer;"><input type="checkbox" data-c72="' + esc(sp.code) + '"' + (bm.cram72h[sp.code] ? " checked" : "") + "><div><strong>" + esc(sp.title) + '</strong><div class="pb-sub">' + esc(sp.focusVi + " · Mục tiêu: " + sp.targetOutcome) + '</div></div></label><div class="pb-actions pb-mt8">' + (sp.hackIds || []).slice(0, 3).map(function (id) { return B("btn-xs", "oitem", "hack:" + id, "⚡ " + esc(readLbl("hack:" + id).slice(0, 20))); }).join("") + "</div></div>";
    }).join("") + '</div><div class="pb-card"><h3 class="pb-card-title pb-mb8">🪪 Checklist Ngày Thi (PDF tr.6)</h3>' + (cram.examDayChecks || []).map(function (ed) {
      return '<label class="pb-check-row pb-mb8"><input type="checkbox" data-ed="' + esc(ed.id) + '"' + (bm.examDayChecks[ed.id] ? " checked" : "") + '><div><strong style="font-size:13px;">' + esc(ed.title) + "</strong> " + G("slate", esc(ed.ref)) + '<div class="pb-sub">' + esc(ed.detail) + "</div></div></label>";
    }).join("") + "</div></div>";
    h += '<div class="pb-card"><div class="pb-card-head"><div><h3 class="pb-card-title">🖨️ In Tờ Rơi Bàn Học (Đúng 2 Trang A4 Laser Đen-Trắng)</h3><p class="pb-sub">0 thư viện ngoài · Tự cô lập 2 trang A4</p></div></div><div class="pb-toolbar">' + pills([["B2", "🟢 B2 An Toàn"], ["C1", "🟣 C1 Bứt Phá"]], S.cr.pTier, "ptier") +
      '<label style="font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="pb-ppers"' + (S.cr.pPers ? " checked" : "") + "> Kèm Top lỗi 🔴 Bleeding &amp; ⭐ Ghim</label>" + B("btn-primary pb-btn", "print", "", "🖨️ In Tờ Rơi 2 Trang A4") + "</div></div>";
    host.innerHTML = h;
  }

  // === 8. ISOLATED 2-PAGE A4 PRINT ===
  function a4c(t, b) { return '<div class="a4-card"><h2 class="a4-card-title">' + t + "</h2>" + b + "</div>"; }
  function printCheatSheet(opts) {
    var doc = global.document; if (!doc || !doc.body) return false;
    var cfg = opts && typeof opts === "object" ? opts : {}, tier = cfg.tier === "C1" ? "C1" : "B2", inc = cfg.includePersonal !== false;
    var sh = doc.getElementById("aptis-print-sheet");
    if (!sh) { sh = doc.createElement("div"); sh.id = "aptis-print-sheet"; sh.setAttribute("aria-hidden", "true"); doc.body.appendChild(sh); }
    var ideas = fdD().ideaBank || [], pers = topPers(3, 3), pL = [];
    if (inc) { pers.bleeding.forEach(function (b) { pL.push("🔴 " + String(b.topic || b.tab) + ": " + String(b.correctAnswer || b.stem || "").slice(0, 50)); }); pers.pins.forEach(function (p) { pL.push("⭐ " + String(p.label).slice(0, 54)); }); }
    if (!pL.length) pL = ["1. Không bỏ trống câu nào (0 trừ điểm sai).", "2. Ghi tay 2–3 lỗi cần tránh trước giờ G."];
    var fPk = function (id) {
      var f = getForm(id); if (!f || !f.tiers) return "";
      var t = tier === "C1" && f.tiers.C1 ? f.tiers.C1 : f.tiers.B2;
      var sents = String((t && t.filledSample) || "").match(/[^.!?]+[.!?]+/g) || [];
      if (!sents.length) return esc(String((t && t.filledSample) || ""));
      var pick = sents[0].trim();
      if (sents[1] && (pick.length + sents[1].length) <= 230) pick += " " + sents[1].trim();
      return esc(pick);
    };

    sh.innerHTML =
      '<section class="a4-sheet"><div class="a4-head"><h1 class="a4-head-title">APTIS ESOL v5.0 · TRANG 1/2: MẸO 3S, CHIA GIỜ &amp; KEY CỐT TỬ</h1><span class="a4-head-sub">B2: L≥34(17/25)·R≥38·W≥40·S≥41·Core≥30</span></div><div class="a4-cols"><div class="a4-col">' +
      a4c("1. CORE (25p·50c·≥30·30s/c)", '<ul class="a4-list"><li><strong>Chia giờ:</strong> 12p Grammar (mốc 13:00) + 11p Vocab + 2p Flag.</li><li><strong>POS 10→3→1:</strong> Khóa N/V/Adj/Adv; To+V→V0; A/An+N→N; friendly/likely=Adj; proposal/arrival=N.</li><li><strong>Triggers:</strong> since+còn=have V3; By the time+V2=had V3; If 0 would; Despite+N≠Although+SV; get used to+V-ing; The number=ít; can\'t have V3.</li></ul>') +
      a4c("2. READING (35p·29c·4–6–10–13p+2p)", '<ul class="a4-list"><li><strong>P1(4p):</strong> Đọc 1 câu chứa lỗ (POS+Collocation).</li><li><strong>P2(6p) 5 Mỏ Neo:</strong> a/an→the/this/those; đại từ khớp số/giống; First→Later→Today; However→To solve this; chốt 2 đầu.</li><li><strong>P3(10p):</strong> Đọc 7 câu trước → quét ngược từng người A–D paraphrase.</li><li><strong>P4(13p+2p):</strong> Câu 1+2 &amp; cuối → diệt #8 (eliminated/all, bịa nguồn, ngược ý, chi tiết lẻ).</li></ul>') +
      a4c("3. THẦN CHÚ 1 PHÚT", '<ul class="a4-list"><li><strong>-ed:</strong> /ɪd/ Tiền Đô(/t,d/) · /t/ Khi Sang Sông Phải Chờ Thu Phí · còn /d/.</li><li><strong>-s/-es:</strong> /ɪz/ Sáng Sớm Chạy Xe SH Giờ Z · /s/ Thời Phong Kiến Phương Tây · còn &amp; ĐUÔI -O(/ɡəʊz/)=/z/.</li><li><strong>V-ing/to V:</strong> look forward to/be used to+V-ing; 4 cặp S–R–F–T.</li><li><strong>FANBOYS &amp; GT:</strong> có \',\' trước FANBOYS; Although≠but; IN→ON→AT; 5V cấm GT (discuss/enter/attend/contact/marry).</li></ul>') +
      '</div><div class="a4-col">' +
      a4c("4. LISTENING (40p·25c·17/25=34 B2)", '<ul class="a4-list"><li><strong>Toán B2:</strong> P1(13c)+P2(4c)=17/25=34đ (16–8–8–8p·2 lượt).</li><li><strong>5s Pre-Scan:</strong> 2s Từ hỏi + 3s Điểm khác A–B–C.</li><li><strong>2 Lượt:</strong> L1 nghe HẾT giây cuối; L2 soi 3 bẫy: Đổi ý (actually/instead/unfortunately), Số (-teen/-ty,+phí), P3 (fine/agree+ALTHOUGH≠Both!).</li><li><strong>P2 &amp; P4:</strong> P2 chờ Everything changed when...; P4 câu 1 đầu·câu 2 cuối.</li></ul>') +
      a4c("5. SPEAKING (12p·S≥41) &amp; WRITING (50p·W≥40)", '<ul class="a4-list"><li><strong>Speaking:</strong> 0 im&gt;3s (Cầu nối 2s); 4–5s cuối chốt; nháp P4 3×3 (9 chữ); CẤM tả tranh P4 (BC tr.35); bật nhẹ /t,d,k,s,z/ + sóng ↗↗↘.</li><li><strong>Writing Vùng Xanh:</strong> 3–5–12–10–20p · P1(1–5w)·P2(24–28w)·P3(34–38w)·P4a(44–49w)·P4b(130–145w).</li><li><strong>60s W–R–C–B–Q:</strong> Word · Register (P4b 0 viết tắt, Sir/Madam↔Yours faithfully; Dear Mr/Ms↔Yours sincerely) · Caps/Run-on · BrE · Đủ ý+CLB.</li></ul>') +
      a4c("6. 🔴 BLEEDING &amp; ⭐ GHIM", '<ul class="a4-list">' + pL.slice(0, 6).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>") +
      '</div></div><div class="a4-foot">⚠️ 0 thi lại lẻ từng kỹ năng (thi lại cả 5 bài: 2.000.000đ). Không học vẹt A/B/C/D — bám Từ tín hiệu &amp; Paraphrase!</div></section>' +
      '<section class="a4-sheet"><div class="a4-head"><h1 class="a4-head-title">APTIS ESOL v5.0 · TRANG 2/2: 6 FORM CHUẨN (' + esc(tier) + ') &amp; 12 Ý VẠN NĂNG</h1><span class="a4-head-sub">Vỏ ≤35% · Chép ≥2 Neo Đề</span></div><div class="a4-cols-forms"><div class="a4-col">' +
      a4c("1. SPEAKING P1 (3×30s): A → R → E", "<div>" + fPk("S1_GENERAL") + "</div>") +
      a4c("2. SPEAKING P2 (3×45s): P–P–A–B–F", "<div>" + fPk("S2_Q1_PEOPLE") + "</div>") +
      a4c("3. SPEAKING P3 (3×45s): C–E–P (§269)", "<div>" + fPk("S3_Q1_COMPARE") + "</div>") +
      a4c("4. SPEAKING P4 (1p+2p): W–W–W·F–R–L (0 tả tranh)", "<div>" + fPk("S4_STORY") + "</div>") +
      a4c("5. WRITING P1–P4a (Informal)", '<ul class="a4-list"><li><strong>P1(1–5w):</strong> Cụm gọn (On Saturday afternoons.)</li><li><strong>P2(24–28w):</strong> I joined this club to [MỤC TIÊU]. Usually, I [THÓI QUEN].</li><li><strong>P3(34–38w):</strong> O–R–E–O thân mật (I\'m really into... because...!).</li><li><strong>P4a(44–49w):</strong> Hi [Tên], Did you hear [TIN+SỐ]? Actually, [CẢM XÚC]. [Ý 10s]. Best, [Tên]</li></ul>') +
      a4c("6. WRITING P4b FORMAL (130–145w · G–F–S–C · 0 viết tắt)", '<ul class="a4-list"><li><strong>Đ1(20w):</strong> Dear Club Manager, Regarding [ĐỀ], although [GHI NHẬN], I worry about members.</li><li><strong>Đ2(45w):</strong> Personally, [ẢNH HƯỞNG]. This is disappointing because [Ý CLAUSE].</li><li><strong>Đ3(55w):</strong> Could we [GP1]? Another option is to [GP2]. Furthermore, [KHẢO SÁT].</li><li><strong>Đ4(20w):</strong> I look forward to your reply. Yours faithfully, [Full Name].</li></ul>') +
      '</div><div class="a4-col">' + a4c("BẢNG 12 Ý VẠN NĂNG (" + esc(tier) + ")", ideas.map(function (o, i) { return '<div class="a4-idea-row"><strong>' + (i + 1) + ". " + esc(o.titleVi) + ":</strong> " + esc(tier === "C1" ? o.clauseReasonC1 : o.clauseReasonB2) + ' <span style="color:#334155;">(' + esc(o.fitGood) + ")</span></div>"; }).join("")) +
      '</div></div><div class="a4-foot">⚠️ BẮT BUỘC: Chép ≥ 2 Neo Đề (Prompt Anchors + con số) vào câu đầu &amp; giải pháp — chống án phạt Off-Topic!</div></section>';

    var cln = false, done = function () { if (cln) return; cln = true; doc.body.classList.remove("is-printing-cheatsheet"); if (sh) sh.innerHTML = ""; };
    doc.body.classList.add("is-printing-cheatsheet");
    if (global.addEventListener) global.addEventListener("afterprint", done, { once: true });
    if (global.matchMedia) try { var mql = global.matchMedia("print"), onM = function (e) { if (!e.matches) { if (mql.removeEventListener) mql.removeEventListener("change", onM); done(); } }; if (mql.addEventListener) mql.addEventListener("change", onM); } catch (e) {}
    if (global.print) try { global.print(); } catch (e) { done(); return false; }
    return true;
  }

  // === 9. SEARCH INDEX (ALIGNED WITH study_companion_v45.js) & DEEP OPEN ===
  function getSearchIndex() {
    var out = [], hk = hkD(), kd = kdD(), fd = fdD();
    var add = function (cid, k, sk, sks, bd, t, l2, l3, tts, kw) {
      out.push({ canonId: cid, kind: k, skill: sk, skills: sks || (sk ? [sk] : []), badge: bd, title: t, line2: l2, line3: l3, ttsText: tts || "", _normTitle: normText(t), _normAll: normText([cid, sk, (sks || []).join(" "), bd, t, l2, l3, kw || ""].join(" ")) });
    };
    (hk.tacticalHacks || []).forEach(function (h) { add(canonId("hack", h.id), "hack", h.skill || "core", null, String(h.skill || "").toUpperCase() + " · " + h.part, h.title, "🎯 " + h.whenSee + " → " + h.doNow, h.example1Line || h.exceptionNote, "", h.example1Line + " " + h.exceptionNote); });
    (hk.mnemonics || []).forEach(function (m) {
      var cat = String(m.category || "core").toLowerCase(), sks = cat === "ipa" ? ["speaking", "listening"] : cat === "grammar" ? ["core", "writing", "speaking"] : [cat];
      add(canonId("hack", m.id), "mnemonic", cat, sks, "Thần chú · " + cat.toUpperCase(), m.title, m.chant, m.warning || "", "");
    });
    var sr = hk.speakingRescue || {};
    (sr.fillers || []).forEach(function (f) { add("hack:hack_speak_no_silence", "hack", "speaking", ["speaking"], "Cầu nối · " + f.tag, f.en, f.vi + " (+" + f.buySec + "s)", "Bật ngay giây 1", f.en, "cau noi filler speaking"); });
    (sr.paraphrasePatterns || []).forEach(function (p) { add("hack:hack_speak_paraphrase", "hack", "speaking", ["speaking"], "Paraphrase", p.name + " (" + p.formula + ")", p.ex, "", p.ex, "paraphrase bi tu"); });
    (kd.coreTriggers || []).forEach(function (c) { add(c.id, "key", "core", ["core"], "Core · " + c.category + " " + c.cefr, c.trigger + " → " + c.ruleShort, c.stem + " ✓ " + c.answer, c.antiTrap || c.mnemonic, "", c.mnemonic + " trigger"); });
    (kd.r2Chains || []).forEach(function (r) { add(r.id, "key", "reading", ["reading"], "Reading P2", r.title, r.storyMantraVi, r.givenFirst, r.givenFirst, "mo neo reading p2"); });
    (kd.r3Matrices || []).forEach(function (r) { add(r.id, "key", "reading", ["reading"], "Reading P3", r.title, (r.personas || []).map(function (p) { return p.essenceVi; }).join(" · "), "Quét ngược 7 câu", "", "quet nguoc p3"); });
    (kd.r4AnchorPairs || []).forEach(function (r) { add(r.id, "key", "reading", ["reading"], "Reading P4 + #8", r.title, r.distractor8 ? "Diệt #8: " + r.distractor8.killMantraVi : "", "", "", "quet nguoc nhieu 8 p4"); });
    (kd.listeningSignals || []).forEach(function (l) { add(l.id, "key", "listening", ["listening"], "Listening " + l.part, l.question, "✅ " + l.answer + " · " + (l.pivotSignals || []).join(", "), l.paraphraseOrLogic, l.question, "doi y bay 17/25 " + l.trapType + " " + l.mnemonic); });
    (fd.forms || []).forEach(function (f) { var tb = f.tiers && f.tiers.B2; add("form:" + f.id + ":B2", "form", f.skill, [f.skill], "Form " + f.part, f.titleVi, f.frameworkRef + (f.limits ? " · " + f.limits.minWords + "–" + f.limits.maxWords + " từ" : ""), tb ? String(tb.filledSample || "").slice(0, 120) : "", tb ? tb.filledSample : "", f.register); });
    (fd.ideaBank || []).forEach(function (i) { add("form:S4_STORY:B2", "idea", "speaking", ["speaking", "writing"], "12 Ý Vạn Năng", i.titleVi + " (" + i.titleEn + ")", i.speaking10s, i.writingFormalB2, i.speaking10s, "12 y " + i.fitGood); });
    (fd.coreFunctions11 || []).forEach(function (fn) { add("form:S4_STORY:B2", "form", "speaking", ["speaking"], "Cụm §259 · " + fn.labelVi, fn.b2, "C1: " + fn.c1, "", fn.b2, "speaking 259"); });
    getCk().decks.forEach(function (dk) {
      var dt = String(dk.type || "").toLowerCase(), sk = dt.indexOf("listen") !== -1 ? "listening" : dt.indexOf("read") !== -1 ? "reading" : "core";
      (dk.items || []).forEach(function (it) { add("ckey:" + dk.deckId + "_" + it.iid, "ckey", sk, [sk], "Custom · " + dk.title, it.q, "✅ " + it.a, it.m || "", ""); });
    });
    if (APTIS.modules.playbookV51 && typeof APTIS.modules.playbookV51.getExtraSearchIndex === "function") {
      out = out.concat(APTIS.modules.playbookV51.getExtraSearchIndex() || []);
    }
    return out;
  }

  function flashEl(cid) {
    S.flash = cid;
    setTimeout(function () {
      var d = global.document, el = d && d.querySelector('[data-pb-item-id="' + cid + '"]');
      if (el) { el.classList.add("is-flash"); if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" }); }
      setTimeout(function () { S.flash = null; if (el) el.classList.remove("is-flash"); }, 2200);
    }, 30);
  }
  function openItem(rawCid) {
    var rawStr = String(rawCid || "").trim(); S.exp = true; ensureMounted();
    if (rawStr.toLowerCase().indexOf("story:") === 0) {
      S.sub = "forms"; S.bypass.forms = true; S.fm.storyMap = true; renderShell(); return true;
    }
    var cid = canonId("hack", rawStr), ns = nsOf(cid), r = rawId(cid);
    if (ns === "hack") { S.sub = "hacks"; S.hk.flt = "all"; S.hk.bz = null; renderShell(); flashEl(cid); return true; }
    if (ns === "key") {
      S.sub = "keys"; S.bypass.keys = true;
      if (r.indexOf("rev_") === 0) {
        S.ky.set = "reverse";
        if (APTIS.modules.playbookV51 && typeof APTIS.modules.playbookV51.openReverseUnit === "function") APTIS.modules.playbookV51.openReverseUnit(cid);
      } else if (r.indexOf("r2_") === 0) { S.ky.set = "r2"; (kdD().r2Chains || []).forEach(function (x, i) { if (x.id === cid) initR2(i); }); }
      else if (r.indexOf("r3_") === 0) { S.ky.set = "r3"; (kdD().r3Matrices || []).forEach(function (x, i) { if (x.id === cid) initR3(i); }); }
      else if (r.indexOf("r4_") === 0) { S.ky.set = "r4"; (kdD().r4AnchorPairs || []).forEach(function (x, i) { if (x.id === cid) initR4(i); }); }
      else if (r.indexOf("listen_") === 0) { S.ky.set = "listen"; S.ky.lPart = "all"; }
      else { Object.assign(S.ky, { set: "core", cSub: "all", cCefr: "all", cMode: "xray" }); (kdD().coreTriggers || []).forEach(function (x, i) { if (x.id === cid) S.ky.cPg = Math.floor(i / 18); }); }
      renderShell(); flashEl(cid); return true;
    }
    if (ns === "ckey") { S.sub = "keys"; S.bypass.keys = true; S.ky.set = "custom"; getCk().decks.forEach(function (d) { if (r.indexOf(d.deckId + "_") === 0) S.ky.dkId = d.deckId; }); renderShell(); flashEl(cid); return true; }
    if (ns === "form") {
      if (r.indexOf("st_") === 0) { S.sub = "forms"; S.bypass.forms = true; S.fm.storyMap = true; renderShell(); return true; }
      var p = r.split(":"), nf = getForm(p[0]), tr = p[1] === "C1" ? "C1" : "B2"; S.sub = "forms"; S.fm.storyMap = false; S.fm.storyPrompt = null; if (nf) { S.fm.id = nf.id; S.fm.tier = tr; S.fm.fh = false; S.fm.slots = fillSlots(nf, tr, null); } renderShell(); return true;
    }
    return false;
  }

  // === 10. ACTION DISPATCH & MOUNT ===
  var ACT = {
    unman: function (v) { examGuard.setManualLock(v, false); },
    guard: function (v) { S.bypass[v] = !S.bypass[v]; renderShell(); },
    fsrs: function (v, el) { var g = parseInt(el.getAttribute("data-i"), 10) || 3; fsrsPut(v, g); toast("✓ FSRS mức " + g + "."); renderShell(); },
    hflt: function (v) { S.hk.flt = v; renderHacks(); },
    tsec: function () { S.hk.secOv = rfSec() === 3 ? 6 : 3; renderHacks(); },
    bzStart: startBz, bzStop: function () { if (S.hk.bz) clrT(S.hk.bz, "tmr"); S.hk.bz = null; renderHacks(); },
    bzOpt: function (v) { ansBz(parseInt(v, 10)); },
    bzNext: function () { var bz = S.hk.bz; if (bz) { bz.idx++; bz.done = null; if (bz.idx < bz.items.length) { bz.opts = shuffleFY(bz.items[bz.idx].reflex3s.options || []); tickBz(); } renderHacks(); } },
    rfStart: startRf, rfOpt: function (v) { ansRf(parseInt(v, 10)); },
    rfPeek: function () { S.hk.rfDim = !S.hk.rfDim; renderHacks(); },
    rfClose: function () { clrT(S.hk, "rfTmr"); S.hk.rfId = null; renderHacks(); },
    spk: function (v) { spk(v, 0.92); },
    kset: function (v) { S.ky.set = v; renderKeys(); },
    csub: function (v) { Object.assign(S.ky, { cSub: v, cPg: 0, bIdx: 0, bOpts: [], bPick: null }); renderKeys(); },
    cmode: function (v) { Object.assign(S.ky, { cMode: v, bOpts: [], bPick: null }); renderKeys(); },
    cpg: function (v) { S.ky.cPg = parseInt(v, 10) || 0; renderKeys(); },
    cpick: function (v) { S.ky.bPick = S.ky.bOpts[parseInt(v, 10)]; renderKeys(); },
    cnav: function (v) { var fc = (kdD().coreTriggers || []).filter(function (c) { return (S.ky.cSub === "all" || c.subType === S.ky.cSub) && (S.ky.cCefr === "all" || c.cefr === S.ky.cCefr); }); S.ky.bIdx = (S.ky.bIdx + (parseInt(v, 10) || 1) + Math.max(1, fc.length)) % Math.max(1, fc.length); S.ky.bOpts = []; S.ky.bPick = null; renderKeys(); },
    r2p: function (v) { initR2(parseInt(v, 10)); renderKeys(); if (S.ky.r2Mode === "sattolo") tickR2(); },
    r2m: function (v) { S.ky.r2Mode = v; renderKeys(); if (v === "sattolo" && !S.ky.r2Chk) tickR2(); else clrT(S.ky, "r2Tmr"); },
    r2mv: function (v, el) { var p = parseInt(v, 10), t = p + (parseInt(el.getAttribute("data-i"), 10) || 0), o = S.ky.r2Ord; if (t >= 0 && t < o.length) { var x = o[p]; o[p] = o[t]; o[t] = x; renderKeys(); } },
    r2chk: function () { S.ky.r2Chk = true; clrT(S.ky, "r2Tmr"); renderKeys(); },
    r2shuf: function () { initR2(S.ky.r2Idx); renderKeys(); if (S.ky.r2Mode === "sattolo") tickR2(); },
    r3p: function (v) { initR3(parseInt(v, 10)); renderKeys(); }, r3rel: function () { initR3(S.ky.r3Idx); renderKeys(); },
    r3a: function (v, el) { S.ky.r3A[v] = el.getAttribute("data-i"); renderKeys(); }, r3chk: function () { S.ky.r3Chk = true; renderKeys(); },
    r4p: function (v) { initR4(parseInt(v, 10)); renderKeys(); }, r4start: startR4,
    r4f: function (v) { clrT(S.ky, "r4Tmr"); S.ky.r4Pick = v; renderKeys(); }, r4tog: function () { S.ky.r4Show = !S.ky.r4Show; renderKeys(); },
    lpart: function (v) { S.ky.lPart = v; renderKeys(); }, astop: function () { if (APTIS.audio && APTIS.audio.stopAll) APTIS.audio.stopAll(); },
    lplay: function (v, el) { var it = (kdD().listeningSignals || []).filter(function (x) { return x.id === v; })[0]; if (it) playTrap(it, parseFloat(el.getAttribute("data-i")) || 1); },
    lflip: function (v) { S.ky.lRev[v] = !S.ky.lRev[v]; renderKeys(); },
    lpick: function (v, el) { var op = (S.ky.lOpts[v] || [])[parseInt(el.getAttribute("data-i"), 10)]; if (op !== undefined) { S.ky.lPick[v] = op; S.ky.lRev[v] = true; renderKeys(); } },
    cksmp: function () { var sm = kdD().customKeySample || {}; Object.assign(S.ky, { ckTitle: sm.title || "Ví dụ Key", ckIn: sm.text || "", ckErr: [] }); renderKeys(); },
    cksave: function () {
      var tit = String(S.ky.ckTitle || "").trim().slice(0, 100); if (!tit) { S.ky.ckErr = ["Hãy nhập Tên bộ Key."]; renderKeys(); return; }
      var ps = parseCk(S.ky.ckIn); if (ps.errs.length) { S.ky.ckErr = ps.errs; renderKeys(); return; }
      if (!ps.items.length) { S.ky.ckErr = ["Chưa có dòng hợp lệ."]; renderKeys(); return; }
      var ck = getCk(); if (ck.decks.length >= 20) { S.ky.ckErr = ["Đạt trần 20 bộ Deck."]; renderKeys(); return; }
      if (ck.decks.reduce(function (a, d) { return a + ((d.items && d.items.length) || 0); }, 0) + ps.items.length > 500) { S.ky.ckErr = ["Vượt trần 500 thẻ."]; renderKeys(); return; }
      var did = "dk_" + Date.now(), nxt = { updatedAt: Date.now(), decks: [{ deckId: did, title: tit, type: S.ky.ckType, createdAt: Date.now(), items: ps.items.slice(0, 60) }].concat(ck.decks) };
      if (JSON.stringify(nxt).length > 204800) { S.ky.ckErr = ["Vượt trần 200 KB."]; renderKeys(); return; }
      var rs = putBranch("customKeys", nxt); if (rs && rs.ok === false) { S.ky.ckErr = ["Bộ nhớ đầy (QuotaExceededError)."]; renderKeys(); return; }
      Object.assign(S.ky, { ckErr: [], ckTitle: "", ckIn: "", dkId: did, rcOrd: [], rcPos: 0, rcFlip: false });
      toast("✅ Đã lưu " + ps.items.length + " thẻ!"); renderKeys();
    },
    ckplay: function (v) { Object.assign(S.ky, { dkId: v, rcOrd: [], rcPos: 0, rcFlip: false }); renderKeys(); },
    ckdel: function (v) { putBranch("customKeys", { updatedAt: Date.now(), decks: getCk().decks.filter(function (d) { return d.deckId !== v; }) }); if (APTIS.store && APTIS.store.purgeOrphanCkeyCards) APTIS.store.purgeOrphanCkeyCards(v); if (S.ky.dkId === v) { S.ky.dkId = null; S.ky.rcOrd = []; } toast("🗑️ Đã xóa Deck."); renderKeys(); },
    ckflip: function () { S.ky.rcFlip = true; renderKeys(); },
    cknav: function (v) { var l = Math.max(1, S.ky.rcOrd.length); S.ky.rcPos = (S.ky.rcPos + (parseInt(v, 10) || 1) + l) % l; S.ky.rcFlip = false; renderKeys(); },
    ckshuf: function () { S.ky.rcOrd = []; S.ky.rcFlip = false; renderKeys(); },
    ftier: function (v) {
      var fm = getForm(S.fm.id); S.fm.tier = v; S.fm.fh = false;
      if (fm) {
        var keep = null;
        if (S.fm.storyPrompt && fm.id === "S4_STORY") {
          keep = {};
          (fm.slots || []).forEach(function (s) { if (s.kind !== "idea" && S.fm.slots[s.key] !== undefined) keep[s.key] = S.fm.slots[s.key]; });
        }
        S.fm.slots = fillSlots(fm, v, keep);
      }
      renderForms();
    },
    fcmp: function () { S.fm.cmp = !S.fm.cmp; renderForms(); },
    fstmap: function () { S.fm.storyMap = !S.fm.storyMap; renderForms(); },
    fstpcls: function () { S.fm.storyPrompt = null; renderForms(); },
    fpick: function (v) { var nf = getForm(v); Object.assign(S.fm, { id: nf.id, actSlot: null, fh: false, clOn: false, storyMap: false, storyPrompt: null, slots: fillSlots(nf, S.fm.tier, null) }); renderForms(); },
    fn11: function () { S.fm.fn11 = !S.fm.fn11; renderForms(); }, slot: function (v) { S.fm.actSlot = v; renderForms(); },
    ffill: function () { S.fm.fh = false; S.fm.slots = fillSlots(getForm(S.fm.id), S.fm.tier, null); renderForms(); },
    fclr: function () { S.fm.fh = false; S.fm.slots = {}; renderForms(); },
    ffh: function () { var fm = getForm(S.fm.id); if (!S.fm.fh) S.fm.fhTxt = fmTxt(fm, tObj(fm, S.fm.tier).key, S.fm.slots).full; S.fm.fh = !S.fm.fh; renderForms(); },
    fixbre: function () {
      var um = (fdD().rubricGuards && fdD().rubricGuards.usToUkMap) || {}, fx = function (t) { var s = String(t || ""); Object.keys(um).forEach(function (w) { s = s.replace(new RegExp("\\b" + w + "\\b", "gi"), um[w]); }); return s; };
      if (S.fm.fh) S.fm.fhTxt = fx(S.fm.fhTxt); else Object.keys(S.fm.slots).forEach(function (k) { S.fm.slots[k] = fx(S.fm.slots[k]); }); toast("🇬🇧 Đã đổi BrE!"); renderForms();
    },
    insidea: function (v) {
      var fm = getForm(S.fm.id), tk = tObj(fm, S.fm.tier).key, sg = (tObj(fm, tk).data.segments || []).filter(function (s) { return s.slotKey === S.fm.actSlot; })[0];
      var sd = (fm.slots || []).filter(function (s) { return s.key === S.fm.actSlot; })[0] || (fm.slots || []).filter(function (s) { return s.kind === "idea"; })[0] || (fm.slots || [])[0];
      if (sd) { S.fm.fh = false; S.fm.actSlot = sd.key; S.fm.slots[sd.key] = resIdea(getIdea(v), (sg && sg.slotGrammar) || sd.slotGrammar || "sentence", fm.register, tk); renderForms(); }
    },
    fspk: function (v) { var fm = getForm(S.fm.id), wt = S.fm.fh ? S.fm.fhTxt : fmTxt(fm, tObj(fm, S.fm.tier).key, S.fm.slots).full; spk(wt.replace(/\[[A-Z0-9_]+\]/g, ""), parseFloat(v) || 0.92); },
    fcopy: function () { var fm = getForm(S.fm.id), ct = S.fm.fh ? S.fm.fhTxt : fmTxt(fm, tObj(fm, S.fm.tier).key, S.fm.slots).full; try { if (global.navigator && global.navigator.clipboard) { global.navigator.clipboard.writeText(ct).then(function () { toast("📋 Đã copy!"); }); return; } } catch (e) {} toast("📋 Hãy bôi đen & copy."); },
    fsave: function () {
      var fm = getForm(S.fm.id), tk = tObj(fm, S.fm.tier).key, rt = S.fm.fh ? S.fm.fhTxt : fmTxt(fm, tk, S.fm.slots).full, ls = (getSt().savedForms || []).slice();
      var cn = S.fm.club !== "" && fdD().clubFormMap[S.fm.club] ? fdD().clubFormMap[S.fm.club].clubName + " · " : "";
      ls.unshift({ savedId: "sf_" + Date.now(), formId: fm.id, tier: tk, title: (cn + fm.titleVi).slice(0, 120), clubIndex: S.fm.club === "" ? -1 : parseInt(S.fm.club, 10), slots: Object.assign({}, S.fm.slots), renderedText: rt.slice(0, 2000), wordCount: countWords(rt), clozeBestLevel: 0, updatedAt: Date.now() });
      if (ls.length > 30) ls = ls.slice(0, 30); putBranch("savedForms", ls); toast("💾 Đã lưu Form (" + ls.length + "/30)!"); renderForms();
    },
    clOpen: function () { var fm = getForm(S.fm.id); Object.assign(S.fm, { clOn: true, clLv: 1, clPk: {}, clIn: {}, clChk: false, clEs: "", clDiff: null, clRem: (fm.limits && fm.limits.examSeconds) || 45 }); renderForms(); var cb = global.document && global.document.getElementById("pb-cloze-box"); if (cb && cb.scrollIntoView) cb.scrollIntoView({ behavior: "smooth", block: "nearest" }); },
    cllv: function (v) { Object.assign(S.fm, { clLv: parseInt(v, 10) || 0, clPk: {}, clIn: {}, clChk: false, clDiff: null }); renderForms(); },
    clpk: function (v) { S.fm.clPk[v] = !S.fm.clPk[v]; renderForms(); },
    clchkin: function () { S.fm.clChk = true; renderForms(); },
    cldiff: function () {
      var fm = getForm(S.fm.id), rt = S.fm.fh ? S.fm.fhTxt : fmTxt(fm, tObj(fm, S.fm.tier).key, S.fm.slots).full, exp = rt.toLowerCase().match(/[a-z0-9'’-]+/g) || [], usr = String(S.fm.clEs || "").toLowerCase().match(/[a-z0-9'’-]+/g) || [], uc = {}, m = 0, miss = [];
      usr.forEach(function (t) { uc[t] = (uc[t] || 0) + 1; }); exp.forEach(function (t) { if (uc[t] > 0) { m++; uc[t]--; } else if (miss.indexOf(t) === -1) miss.push(t); });
      S.fm.clDiff = { m: m, t: exp.length, pct: Math.round((m / Math.max(1, exp.length)) * 100), miss: miss }; renderForms();
    },
    cltick: function () { if (S.fm.clRun) { S.fm.clRun = false; clrT(S.fm, "clTmr"); renderForms(); } else tickCloze(getForm(S.fm.id)); },
    clrst: function () { var fm = getForm(S.fm.id); clrT(S.fm, "clTmr"); Object.assign(S.fm, { clRun: false, clRem: (fm.limits && fm.limits.examSeconds) || 45, clPk: {}, clIn: {}, clChk: false }); renderForms(); },
    clcls: function () { clrT(S.fm, "clTmr"); S.fm.clRun = false; S.fm.clOn = false; renderForms(); },
    clg: function (v) {
      var fm = getForm(S.fm.id), gr = parseInt(v, 10) || 3, tk = tObj(fm, S.fm.tier).key; fsrsPut("form:" + fm.id + ":" + tk, gr);
      if (gr >= 3 && S.fm.clSfId) putBranch("savedForms", (getSt().savedForms || []).map(function (sf) { return sf.savedId === S.fm.clSfId ? Object.assign({}, sf, { clozeBestLevel: Math.max(sf.clozeBestLevel || 0, S.fm.clLv) }) : sf; }));
      toast("✅ Lưu FSRS Cloze mức " + gr + "!"); renderForms();
    },
    sfload: function (v) { var sf = (getSt().savedForms || []).filter(function (x) { return x.savedId === v; })[0]; if (sf) { Object.assign(S.fm, { id: sf.formId, tier: sf.tier || "B2", slots: Object.assign({}, sf.slots || {}), fh: false, clSfId: sf.savedId, clOn: false, storyMap: false, storyPrompt: null }); renderForms(); } },
    sfcl: function (v) { var sf = (getSt().savedForms || []).filter(function (x) { return x.savedId === v; })[0]; if (sf) { Object.assign(S.fm, { id: sf.formId, tier: sf.tier || "B2", slots: Object.assign({}, sf.slots || {}), fh: false, clSfId: sf.savedId, clOn: true, clLv: 1, storyMap: false, storyPrompt: null }); renderForms(); } },
    sfdel: function (v) { putBranch("savedForms", (getSt().savedForms || []).filter(function (x) { return x.savedId !== v; })); renderForms(); },
    p60nav: function (v) { S.cr.pIdx = (S.cr.pIdx + (parseInt(v, 10) || 1) + 7) % 7; renderCram(); },
    p60jmp: function (v) { S.cr.pIdx = parseInt(v, 10) || 0; renderCram(); },
    p60run: function () {
      if (S.cr.pRun) { S.cr.pRun = false; clrT(S.cr, "pTmr"); renderCram(); return; }
      if (S.cr.pSec >= 60) S.cr.pSec = 0; S.cr.pRun = true; renderCram();
      S.cr.pTmr = setInterval(function () {
        var c = global.document && global.document.getElementById("pb-p60-c"), f = global.document && global.document.getElementById("pb-p60-f");
        if (!c || !f || !S.cr.pRun) { clrT(S.cr, "pTmr"); return; }
        S.cr.pSec = Math.min(60, S.cr.pSec + 1); c.textContent = S.cr.pSec + "s/60s"; f.style.width = Math.round((S.cr.pSec / 60) * 100) + "%";
        var exp = Math.min(6, Math.floor(S.cr.pSec / 8.5)); if (exp !== S.cr.pIdx && S.cr.pSec < 60) { S.cr.pIdx = exp; renderCram(); }
        if (S.cr.pSec >= 60) { S.cr.pRun = false; clrT(S.cr, "pTmr"); renderCram(); }
      }, 1000);
    },
    oitem: function (v) { openItem(v); }, ptier: function (v) { S.cr.pTier = v; renderCram(); }, print: function () { printCheatSheet({ tier: S.cr.pTier, includePersonal: S.cr.pPers }); }
  };

  function bindDelegated(root) {
    var bd = root.querySelector("#pb-main-body");
    if (!bd) return;
    if (APTIS.modules.playbookV51 && typeof APTIS.modules.playbookV51.bindEvents === "function") {
      APTIS.modules.playbookV51.bindEvents(bd);
    }
    if (bd.dataset.pbBound === "1") return;
    bd.dataset.pbBound = "1";
    bd.addEventListener("click", function (e) {
      var t = e.target && e.target.closest && e.target.closest("[data-a],[data-pb-pin],[data-pb-deep]"); if (!t) return;
      if (t.hasAttribute("data-pb-pin")) { togglePin(t.getAttribute("data-pb-pin")); renderShell(); return; }
      if (t.hasAttribute("data-pb-deep")) { navDeep(t.getAttribute("data-pb-deep")); return; }
      var a = t.getAttribute("data-a"); if (ACT[a]) ACT[a](t.getAttribute("data-v"), t);
    });
    bd.addEventListener("input", function (e) {
      var t = e.target; if (!t) return;
      if (t.id === "pb-ck-title") S.ky.ckTitle = t.value;
      else if (t.id === "pb-ck-input") S.ky.ckIn = t.value;
      else if (t.id === "pb-cl-essay") S.fm.clEs = t.value;
      else if (t.hasAttribute("data-clin")) S.fm.clIn[t.getAttribute("data-clin")] = t.value;
      else if (t.id === "pb-slot-in" || t.id === "pb-fh-ta") {
        if (t.id === "pb-slot-in") S.fm.slots[S.fm.actSlot] = t.value; else S.fm.fhTxt = t.value;
        var fm = getForm(S.fm.id), tk = tObj(fm, S.fm.tier).key, ren = fmTxt(fm, tk, S.fm.slots), tel = evalTel(fm, S.fm.fh ? S.fm.fhTxt : ren.full, ren.fixed, S.fm.slots), d = global.document;
        var te = d && d.getElementById("pb-live-tel"), le = d && d.getElementById("pb-live-lint");
        if (te) te.innerHTML = telHtml(fm, tel); if (le) le.innerHTML = lnHtml(tel.ln);
      }
    });
    bd.addEventListener("change", function (e) {
      var t = e.target; if (!t) return;
      if (t.id === "pb-ccefr") { Object.assign(S.ky, { cCefr: t.value, cPg: 0, bIdx: 0, bOpts: [], bPick: null }); renderKeys(); }
      else if (t.id === "pb-ck-type") S.ky.ckType = t.value;
      else if (t.id === "pb-slot-in" || t.id === "pb-fh-ta") renderForms();
      else if (t.id === "pb-wpm") { S.fm.wpm = parseInt(t.value, 10) || 125; renderForms(); }
      else if (t.id === "pb-club-sel") {
        S.fm.club = t.value; S.fm.spk = ""; S.fm.storyMap = false; S.fm.storyPrompt = null;
        if (t.value !== "") {
          var cl = (fdD().clubFormMap || [])[parseInt(t.value, 10)];
          if (cl) {
            var nf = getForm(cl.recommendedFormId); Object.assign(S.fm, { id: cl.recommendedFormId, actSlot: null, fh: false, slots: fillSlots(nf, S.fm.tier, cl.defaultSlots) });
            if (cl.recommendedIdeas && cl.recommendedIdeas.length) { var ii = 0; (nf.slots || []).forEach(function (s) { if (s.kind === "idea") S.fm.slots[s.key] = resIdea(getIdea(cl.recommendedIdeas[ii++ % cl.recommendedIdeas.length]), s.slotGrammar, nf.register, S.fm.tier); }); }
          }
        }
        renderForms();
      } else if (t.id === "pb-sp-sel") {
        S.fm.spk = t.value; S.fm.club = ""; S.fm.storyMap = false; S.fm.storyPrompt = null;
        if (t.value !== "") { var sp = (fdD().speakingSetMap || [])[parseInt(t.value, 10)]; if (sp) { var nf2 = getForm(sp.recommendedFormId || "S4_STORY"); Object.assign(S.fm, { id: nf2.id, actSlot: null, fh: false, slots: fillSlots(nf2, S.fm.tier, sp.defaultSlots) }); } }
        renderForms();
      } else if (t.hasAttribute("data-c72")) { var b1 = getBm(); b1.cram72h[t.getAttribute("data-c72")] = !!t.checked; putBranch("bookmarks", b1); }
      else if (t.hasAttribute("data-ed")) { var b2 = getBm(); b2.examDayChecks[t.getAttribute("data-ed")] = !!t.checked; putBranch("bookmarks", b2); }
      else if (t.id === "pb-ppers") S.cr.pPers = !!t.checked;
    });
  }

  function ensureMounted() { var d = global.document, el = S.root || (d && d.getElementById("playbook-studio-root")); if (el) mount(el); }
  function renderShell() {
    var r = S.root, d = global.document; if (!r || !d) return;
    var fb = d.getElementById("pb-foundation-banner"); if (fb) fb.hidden = !isFound();
    var lk = examGuard.isLocked(), sh = d.getElementById("pb-exam-lock-shield"), bd = d.getElementById("pb-main-body");
    if (sh && bd) { sh.hidden = !lk; bd.hidden = !!lk; if (lk) renderShield(sh, lockReason()); }
    var act = S.sub;
    r.querySelectorAll("[data-pb-subtab]").forEach(function (b) {
      var sel = b.getAttribute("data-pb-subtab") === act;
      b.setAttribute("aria-selected", sel ? "true" : "false"); b.setAttribute("tabindex", sel ? "0" : "-1");
      if (sel && b.scrollIntoView) try { b.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    });
    ["hacks", "keys", "forms", "cram"].forEach(function (n) { var p = d.getElementById("pb-panel-" + n); if (p) p.hidden = n !== act; });
    if (act === "hacks") renderHacks(); else if (act === "keys") renderKeys(); else if (act === "forms") renderForms(); else if (act === "cram") renderCram();
  }

  function mount(rootEl) {
    var doc = global.document; if (!doc) return false;
    var root = rootEl || S.root || doc.getElementById("playbook-studio-root"); if (!root) return false;
    S.root = root;
    if (!S.m1) { S.m1 = true; if (isFound() && !S.exp) { S.sub = "forms"; S.fm.tier = "B2"; } }
    if (root.dataset.pbBuilt !== "1") {
      root.dataset.pbBuilt = "1";
      var hk = hkD(), kd = kdD(), fd = fdD();
      var kTot = (kd.coreTriggers || []).length + (kd.r2Chains || []).length + (kd.r3Matrices || []).length + (kd.r4AnchorPairs || []).length + (kd.listeningSignals || []).length;
      root.innerHTML =
        '<div class="pb-shell"><div id="pb-foundation-banner" class="pb-foundation-banner" hidden><div><strong>🌱 Chế độ Xây Nền · Tỷ lệ vàng:</strong> <strong>60% Nền</strong> (IPA · Ngữ pháp · Từ vựng) · <strong>25% Thực hành</strong> · <strong>15% Mẹo</strong>. Ưu tiên làm chủ Form B2 An Toàn trước!</div>' + G("green", "B2 An Toàn Mặc Định") + "</div>" +
        '<div class="pb-hero-bar"><div class="pb-hero-top"><div><h2 class="pb-hero-title">⚡ Playbook Thực Chiến v5.1 · Mẹo 3s · Key Số Hoá · Form &amp; In A4</h2><p class="pb-hero-sub">Chống học tủ &amp; tráo đề BC · 100% FSRS + Offline</p></div><div class="pb-hero-stats">' + G("blue", (hk.tacticalHacks || []).length + " Mẹo · " + (hk.mnemonics || []).length + " Thần chú") + G("purple", kTot + " Key Số Hoá") + G("green", (fd.forms || []).length + " Form · " + (fd.ideaBank || []).length + " Ý") + "</div></div>" +
        '<div class="pb-subtablist" role="tablist" aria-label="Phân hệ Playbook v5.1">' +
        '<button type="button" role="tab" class="pb-subtab" id="pb-tab-hacks" data-pb-subtab="hacks" aria-selected="true" tabindex="0">⚡ Mẹo 3s · Thần chú · BT427–450</button>' +
        '<button type="button" role="tab" class="pb-subtab" id="pb-tab-keys" data-pb-subtab="keys" aria-selected="false" tabindex="-1">🔑 5 Bộ Key Số Hoá + Custom Key</button>' +
        '<button type="button" role="tab" class="pb-subtab" id="pb-tab-forms" data-pb-subtab="forms" aria-selected="false" tabindex="-1">📋 Xưởng Form 2 Tầng · 12 Ý · Cloze</button>' +
        '<button type="button" role="tab" class="pb-subtab" id="pb-tab-cram" data-pb-subtab="cram" aria-selected="false" tabindex="-1">🔥 Ôn 72h · 60s · In 2 Trang A4</button></div></div>' +
        '<div id="pb-exam-lock-shield" hidden></div><div id="pb-main-body"><div id="pb-panel-hacks" class="pb-tabpanel" role="tabpanel" aria-labelledby="pb-tab-hacks"><div id="pb-hacks-dynamic"></div><div id="pb-drills-bridge-host"></div></div>' +
        '<div id="pb-panel-keys" class="pb-tabpanel" role="tabpanel" aria-labelledby="pb-tab-keys" hidden></div><div id="pb-panel-forms" class="pb-tabpanel" role="tabpanel" aria-labelledby="pb-tab-forms" hidden></div><div id="pb-panel-cram" class="pb-tabpanel" role="tabpanel" aria-labelledby="pb-tab-cram" hidden></div></div></div>';
      var bh = doc.getElementById("pb-drills-bridge-host");
      if (bh) {
        bh.innerHTML = '<details id="pb-drills-details" class="pb-drills-details"><summary>🎯 24 Bài Tập Chiến Thuật BT427–BT450 (Drill Lab — Bấm mở làm ngay)</summary><div id="pb-drills-slot"></div></details>';
        bh.querySelector("#pb-drills-details").addEventListener("toggle", function (e) { if (e.target.open) moveDrills(); });
      }
      bindDelegated(root);
      var tb = Array.prototype.slice.call(root.querySelectorAll("[data-pb-subtab]"));
      tb.forEach(function (b, idx) {
        b.addEventListener("click", function () { openSubTab(b.getAttribute("data-pb-subtab")); });
        b.addEventListener("keydown", function (e) {
          var nx = e.key === "ArrowRight" ? (idx + 1) % tb.length : e.key === "ArrowLeft" ? (idx - 1 + tb.length) % tb.length : e.key === "Home" ? 0 : e.key === "End" ? tb.length - 1 : null;
          if (nx !== null) { e.preventDefault(); openSubTab(tb[nx].getAttribute("data-pb-subtab")); tb[nx].focus(); }
        });
      });
      if (!doc.documentElement.dataset.pbKeyWired) {
        doc.documentElement.dataset.pbKeyWired = "1";
        doc.addEventListener("keydown", function (e) {
          if ((e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) || S.sub !== "hacks") return;
          var sec = doc.getElementById("tab-playbook"); if (sec && !sec.classList.contains("active")) return;
          if (S.hk.bz && !S.hk.bz.done) {
            if (e.key === "1" || e.key === "2" || e.key === "3") { e.preventDefault(); ansBz(parseInt(e.key, 10) - 1); }
            else if (e.key === "Escape") { clrT(S.hk.bz, "tmr"); S.hk.bz = null; renderHacks(); }
          } else if (S.hk.rfId && !S.hk.rfDone) {
            if (e.key === "1" || e.key === "2" || e.key === "3") { e.preventDefault(); ansRf(parseInt(e.key, 10) - 1); }
            else if (e.key === "Escape") { clrT(S.hk, "rfTmr"); S.hk.rfId = null; renderHacks(); }
          }
        });
      }
    }
    renderShell(); return true;
  }

  function openSubTab(name) {
    if (name === "reverse") { S.ky.set = "reverse"; S.bypass.keys = true; name = "keys"; }
    if (["hacks", "keys", "forms", "cram"].indexOf(name) === -1) return false;
    S.exp = true; stopTimers(); S.sub = name; ensureMounted(); return true;
  }
  function applyStoryToForm(storySlots, promptObj) {
    var nf = getForm("S4_STORY");
    if (!nf) return false;
    stopTimers();
    S.exp = true;
    S.sub = "forms";
    S.bypass.forms = true;
    S.fm.id = nf.id;
    S.fm.actSlot = null;
    S.fm.fh = false;
    S.fm.clOn = false;
    S.fm.club = "";
    S.fm.spk = "";
    S.fm.storyMap = false;
    S.fm.storyPrompt = promptObj || null;
    S.fm.slots = fillSlots(nf, S.fm.tier, storySlots || {});
    if (global.document) {
      var tp = global.document.getElementById("tab-playbook");
      if (tp && !tp.classList.contains("active") && global.switchTab) global.switchTab("playbook");
    }
    ensureMounted();
    renderShell();
    toast("📋 Đã nạp S4_STORY" + (promptObj && promptObj.en ? ": " + String(promptObj.en).slice(0, 48) : "!"));
    return true;
  }
  function openDrillsBridge() {
    S.exp = true; S.sub = "hacks"; ensureMounted();
    var det = global.document && global.document.getElementById("pb-drills-details");
    if (det) { det.open = true; moveDrills(); if (det.scrollIntoView) setTimeout(function () { det.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); }
    return true;
  }
  var lastMode = isFound() ? "foundation" : "exam";
  function refresh() { mountStrips(); syncGuard(); if (S.root && S.root.dataset.pbBuilt === "1") renderShell(); }
  function onModeChange(m) { if (m === "foundation" && lastMode !== "foundation") { S.sub = "forms"; S.fm.tier = "B2"; S.exp = false; } lastMode = m; if (S.root && S.root.dataset.pbBuilt === "1") renderShell(); }

  var pbApi = { mount: mount, refresh: refresh, onModeChange: onModeChange, openSubTab: openSubTab, openItem: openItem, openDrillsBridge: openDrillsBridge, getSearchIndex: getSearchIndex, printCheatSheet: printCheatSheet, applyStoryToForm: applyStoryToForm };
  APTIS.modules.playbook = pbApi;

  function boot() {
    initGuard(); mountStrips();
    var d = global.document, tp = d && d.getElementById("tab-playbook");
    if (tp && tp.classList.contains("active")) mount(d.getElementById("playbook-studio-root"));
  }
  if (global.document) { if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", boot); else boot(); }
})(typeof window !== "undefined" ? window : globalThis);
