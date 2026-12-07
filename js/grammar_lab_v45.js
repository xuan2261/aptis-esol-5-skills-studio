/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.5 — Interactive Grammar Lab
   IIFE Classic Script -> window.APTIS.modules.grammarLab
   Hooks cleanly into #grammar-studio-root (.gram-subtabs + #gram-subtab-body)
   WITHOUT modifying js/grammar_studio.js or css/foundation.css.
   3 Interactive Modes inside Sub-Tab 5:
     1. Sentence Lego (18 items, A0-A2 / B1-B2 filter, Modern Web Guidance DnD)
     2. Clause X-Ray (12 items, click-to-parse + full POS X-Ray + FSRS)
     3. Speed Gate 30s (8 interleaved items from 24, timer + auto errorGraph)
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.modules = APTIS.modules || {};
  APTIS.data = APTIS.data || {};

  var ROOT_ID = "grammar-studio-root";
  var STYLE_ID = "gram-lab-v45-styles";
  var TAB_ID = "lab";
  var SPEED_SECONDS = 30;
  var SPEED_SESSION_LEN = 8;

  var ROLE_META = {
    S: { code: "S", name_vi: "Chủ ngữ", color: "#dc2626", bg: "#fef2f2", border: "#fca5a5" },
    V: { code: "V", name_vi: "Động từ", color: "#2563eb", bg: "#eff6ff", border: "#93c5fd" },
    O: { code: "O", name_vi: "Tân ngữ", color: "#0f766e", bg: "#f0fdfa", border: "#5eead4" },
    Mod: { code: "Mod", name_vi: "Bổ nghĩa", color: "#b45309", bg: "#fffbeb", border: "#fcd34d" },
    Conn: { code: "Conn", name_vi: "Từ nối", color: "#6d28d9", bg: "#f5f3ff", border: "#c4b5fd" },
    Clause: { code: "Clause", name_vi: "Mệnh đề", color: "#4338ca", bg: "#eef2ff", border: "#a5b4fc" }
  };

  var ui = {
    labOpen: false,
    mode: "lego", // 'lego' | 'xray' | 'speed'
    // Sentence Lego state
    legoFilter: "all", // 'all' | 'a0_a2' | 'b1_b2'
    legoIdx: 0,
    legoPlaced: {}, // { [itemId]: [tokId, ...] }
    legoBankOrder: {}, // { [itemId]: [tokId, ...] }
    legoChecked: {}, // { [itemId]: { ok: boolean, userEn: string } | null }
    legoSolvedMap: {}, // { [itemId]: boolean }
    legoGrabbedTokId: null,
    legoGrabOriginalOrder: null,
    // Clause X-Ray state
    xrayIdx: 0,
    xrayState: {}, // { [itemId]: { wrongClicks: [], solved: boolean, revealed: boolean, lastWrongText: "" } }
    // Speed Gate 30s state
    speedSession: null, // { items: [], idx: 0, timeLeft: 30, answered: null, records: [], finished: false }
    speedTimerId: null,
    // Internal wiring flags
    hooksInstalled: false,
    rootObserver: null,
    tabObserver: null,
    suppressObserver: false,
    liveTimerId: null
  };

  // ---------------- BASIC HELPERS ----------------
  function doc() {
    return global.document || null;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getDrillsData() {
    return (APTIS.data && APTIS.data.grammarDrills) || { legoItems: [], xrayItems: [], speedGateItems: [] };
  }

  function getGrammarNodes() {
    return (APTIS.data && APTIS.data.grammar && APTIS.data.grammar.nodes) || [];
  }

  function findGrammarNode(nodeId) {
    var nodes = getGrammarNodes();
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].id === nodeId) return nodes[i];
    }
    return null;
  }

  function roleStyle(role) {
    return ROLE_META[role] || ROLE_META.Mod;
  }

  function prefersReducedMotion() {
    try {
      return !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
      return false;
    }
  }

  function showToast(msg) {
    if (typeof global.showToast === "function") {
      try {
        global.showToast(msg);
        return;
      } catch (e) {}
    }
    var d = doc();
    var el = d && d.getElementById("studio-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(function () {
      el.classList.remove("show");
    }, 2800);
  }

  function speakBrE(text, badgeSel) {
    if (!text) return;
    var d = doc();
    var badgeEl = d && badgeSel ? d.querySelector(badgeSel) : null;
    if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
      APTIS.audio.speakBrE(text, { rate: 0.92, badgeEl: badgeEl });
    } else if (typeof global.speakText === "function") {
      global.speakText(text);
    }
  }

  function reviewFsrsNode(grammarNodeId, grade) {
    if (!grammarNodeId) return null;
    var cid = "gram:" + String(grammarNodeId).replace(/^gram:/i, "");
    if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
      try {
        var res = APTIS.fsrs.review(cid, grade);
        updateHeaderStats();
        return res;
      } catch (e) {}
    }
    return null;
  }

  function updateHeaderStats() {
    var d = doc();
    if (!d) return;
    var statsEl = d.getElementById("gram-header-stats");
    if (!statsEl) return;
    var nodes = getGrammarNodes();
    if (!nodes.length || !APTIS.fsrs || typeof APTIS.fsrs.getState !== "function") return;

    var mastered = 0;
    var frontier = 0;
    var due = 0;

    function unlocked(pid) {
      var fs = APTIS.fsrs.getState("gram:" + pid);
      return fs.reps > 0 && fs.status !== "bleeding" && (fs.status === "mastered" || fs.S >= 2);
    }

    nodes.forEach(function (n) {
      var fs = APTIS.fsrs.getState("gram:" + n.id);
      if (fs.status === "mastered") mastered++;
      else if (fs.status === "bleeding" || fs.status === "decaying" || fs.status === "due") due++;
      else {
        var ready = (n.prereqs || []).every(unlocked);
        if (ready) frontier++;
      }
    });

    statsEl.innerHTML =
      '<span class="badge badge-green">Đã mở: ' + mastered + " / " + nodes.length + " nút</span> " +
      '<span class="badge badge-blue">Frontier: ' + frontier + "</span> " +
      (due > 0 ? '<span class="badge badge-amber">Cần ôn: ' + due + "</span>" : "");
  }

  function navigateToTheoryNode(nodeId) {
    stopSpeedTimer();
    ui.labOpen = false;
    if (APTIS.modules && APTIS.modules.grammar && typeof APTIS.modules.grammar.openNode === "function") {
      APTIS.modules.grammar.openNode(nodeId);
    }
  }

  // ---------------- SCOPED CSS INJECTION ----------------
  function injectStyles() {
    var d = doc();
    if (!d || d.getElementById(STYLE_ID)) return;
    var style = d.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".glab-root { display: flex; flex-direction: column; gap: 14px; }",
      ".glab-root.is-dragging, .glab-root.is-dragging * { cursor: grabbing !important; }",
      ".glab-mode-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }",
      ".glab-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11.5px; }",
      ".glab-pos-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-weight: 700; font-size: 11px; border: 1px solid; }",
      ".glab-num-strip { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 12px; }",
      ".glab-num-btn { min-width: 32px; height: 28px; padding: 0 7px; border-radius: 7px; border: 1px solid var(--border-strong); background: #fff; color: var(--text-muted); font-size: 12px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }",
      ".glab-num-btn:hover { border-color: var(--primary); color: var(--primary); }",
      ".glab-num-btn.is-current { background: var(--primary); border-color: var(--primary); color: #fff; }",
      ".glab-num-btn.is-done { background: var(--success-soft); border-color: #6ee7b7; color: #065f46; }",
      ".glab-num-btn.is-wrong { background: var(--danger-soft); border-color: #fca5a5; color: #991b1b; }",

      /* Sentence Lego (Modern Web Guidance single-axis DnD) */
      ".lego-assembly-tray { display: flex; flex-wrap: nowrap; align-items: center; gap: 8px; overflow-x: auto; position: relative; min-height: 76px; padding: 14px 12px; border: 2px dashed var(--border-strong); border-radius: 11px; background: var(--surface-alt); scrollbar-width: thin; }",
      ".lego-assembly-tray.is-empty { justify-content: center; }",
      ".lego-assembly-tray.is-correct { border-color: var(--success); border-style: solid; background: #f0fdf4; }",
      ".lego-assembly-tray.is-wrong { border-color: var(--danger); border-style: solid; background: #fef2f2; }",
      ".lego-assembly-tray[data-drop]::before, .lego-assembly-tray[data-drop]::after { content: ''; position: fixed; pointer-events: none; z-index: 95; }",
      ".lego-assembly-tray[data-drop]::before { left: calc(var(--drop-x, 0px) - 5px); top: calc(var(--drop-y, 0px) - 5px); width: 10px; height: 10px; border-radius: 50%; border: 2.5px solid var(--drop-marker-color, #1d4ed8); background: #fff; }",
      ".lego-assembly-tray[data-drop]::after { left: calc(var(--drop-x, 0px) - 1.5px); top: var(--drop-y, 0px); width: 3px; height: var(--drop-h, 40px); border-radius: 999px; background: var(--drop-marker-color, #1d4ed8); }",
      "@media (forced-colors: active) { .lego-assembly-tray[data-drop]::before, .lego-assembly-tray[data-drop]::after { border-color: Highlight; background: Highlight; } }",
      ".lego-placed-item { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; position: relative; padding: 6px 8px; border-radius: 9px; border: 1.5px solid; background: #fff; scroll-margin: 14px; box-shadow: 0 1px 2px rgba(15,23,42,.06); }",
      ".lego-placed-item:last-child { margin-inline-end: 14px; }",
      ".lego-placed-item.is-lifted { position: relative; z-index: 30; scale: 1.03; box-shadow: 0 10px 24px rgba(15,23,42,.20); pointer-events: none; opacity: 0.96; }",
      ".lego-placed-item:has(.lego-drag-handle[aria-pressed='true']) { position: relative; z-index: 20; scale: 1.03; box-shadow: 0 8px 20px rgba(29,78,216,.18); }",
      ".lego-placed-item:has(.lego-drag-handle:focus-visible) { outline: 3px solid var(--primary); outline-offset: 2px; }",
      ".lego-drag-handle { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 24px; border-radius: 6px; border: 1px solid transparent; background: rgba(15,23,42,.05); color: var(--text-muted); font-size: 13px; cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; padding: 0; }",
      ".lego-drag-handle:hover, .lego-drag-handle:focus-visible { background: rgba(29,78,216,.14); color: var(--primary-dark); outline: none; }",
      ".lego-drag-handle[aria-pressed='true'] { background: var(--primary); color: #fff; }",
      ".lego-tok-text { font-size: 13.5px; font-weight: 700; color: var(--text); white-space: nowrap; }",
      ".lego-role-tag { font-size: 10px; font-weight: 800; padding: 1px 5px; border-radius: 5px; letter-spacing: .2px; }",
      ".lego-ctrl-btn { appearance: none; border: 1px solid var(--border-strong); background: #fff; color: var(--text-muted); width: 22px; height: 22px; border-radius: 5px; font-size: 11px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0; }",
      ".lego-ctrl-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); background: var(--primary-soft); }",
      ".lego-ctrl-btn:disabled { opacity: .35; cursor: not-allowed; }",
      ".lego-ctrl-btn.is-remove:hover { border-color: var(--danger); color: var(--danger); background: var(--danger-soft); }",
      ".lego-key-hint { font-size: 11px; color: var(--text-muted); margin-top: 6px; min-height: 18px; }",
      ".lego-bank-tray { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px; border: 1px solid var(--border); border-radius: 10px; background: #fff; min-height: 54px; }",
      ".lego-bank-chip { appearance: none; display: inline-flex; align-items: center; gap: 6px; padding: 7px 11px; border-radius: 9px; border: 1.5px solid; font-size: 13.5px; font-weight: 700; cursor: pointer; transition: border-color .14s ease, background-color .14s ease; }",
      ".lego-bank-chip:hover { filter: brightness(0.96); }",

      /* Clause X-Ray */
      ".xray-sentence-box { display: flex; flex-wrap: wrap; align-items: stretch; gap: 8px; padding: 16px; border: 1.5px solid var(--border); border-radius: 12px; background: var(--surface-alt); }",
      ".xray-chunk-btn { appearance: none; display: inline-flex; flex-direction: column; align-items: flex-start; gap: 3px; padding: 8px 12px; border-radius: 9px; border: 1.5px solid var(--border-strong); background: #fff; color: var(--text); font-size: 14.5px; font-weight: 700; cursor: pointer; text-align: left; transition: border-color .14s ease, background-color .14s ease; }",
      ".xray-chunk-btn:hover { border-color: var(--primary); background: var(--primary-soft); }",
      ".xray-chunk-btn.is-wrong-guess { border-color: var(--danger); background: var(--danger-soft); color: #991b1b; }",
      ".xray-chunk-btn.is-target-hit { box-shadow: 0 0 0 3px rgba(5,150,105,.25); }",
      ".xray-breakdown-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px; margin-top: 12px; }",
      ".xray-breakdown-card { border: 1px solid; border-radius: 9px; padding: 8px 10px; font-size: 12.5px; }",

      /* Speed Gate 30s */
      ".sg-timer-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 8px; font-family: var(--mono); font-size: 15px; font-weight: 800; background: #0f172a; color: #fff; }",
      ".sg-timer-pill.is-warn { background: #b45309; }",
      ".sg-timer-pill.is-danger { background: #b91c1c; }",
      ".sg-summary-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }",

      ".sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }",
      "@media (prefers-reduced-motion: reduce) { .glab-root *, .lego-placed-item, .xray-chunk-btn, .lego-bank-chip { transition: none !important; animation: none !important; } }",
      "@media (max-width: 720px) { .lego-assembly-tray { padding: 12px 8px; } .xray-sentence-box { padding: 12px; } }"
    ].join("\n");
    d.head.appendChild(style);
  }

  // ---------------- LIVE ANNOUNCER ----------------
  function announceLive(msg, delayed) {
    var d = doc();
    if (!d) return;
    var el = d.getElementById("lego-live-region");
    if (!el) return;
    if (ui.liveTimerId) {
      clearTimeout(ui.liveTimerId);
      ui.liveTimerId = null;
    }
    el.textContent = "";
    var delayMs = delayed ? 500 : 20;
    ui.liveTimerId = setTimeout(function () {
      var target = doc() && doc().getElementById("lego-live-region");
      if (target) target.textContent = msg;
    }, delayMs);
  }

  // ---------------- SENTENCE LEGO HELPERS ----------------
  function getFilteredLegoItems() {
    var items = getDrillsData().legoItems || [];
    if (ui.legoFilter === "a0_a2") {
      return items.filter(function (it) { return it.tier <= 1; });
    }
    if (ui.legoFilter === "b1_b2") {
      return items.filter(function (it) { return it.tier >= 2; });
    }
    return items;
  }

  function shuffleDifferent(ids, answerOrder) {
    var arr = ids.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    if (arr.length >= 2 && arr.join("|") === (answerOrder || []).join("|")) {
      var t = arr[0];
      arr[0] = arr[1];
      arr[1] = t;
    }
    return arr;
  }

  function ensureLegoStateForItem(item) {
    if (!item) return;
    if (!ui.legoPlaced[item.id]) {
      ui.legoPlaced[item.id] = [];
    }
    if (!ui.legoBankOrder[item.id]) {
      ui.legoBankOrder[item.id] = shuffleDifferent(
        (item.tokens || []).map(function (t) { return t.id; }),
        item.answer_order
      );
    }
  }

  function moveDomNode(container, itemEl, refNode) {
    if (typeof container.moveBefore === "function") {
      try {
        container.moveBefore(itemEl, refNode || null);
        return false; // native moveBefore
      } catch (e) {}
    }
    if (refNode) {
      refNode.before(itemEl);
    } else {
      container.append(itemEl);
    }
    return true; // fallback used
  }

  function captureRects(trayEl) {
    var map = [];
    if (!trayEl) return map;
    trayEl.querySelectorAll(".lego-placed-item").forEach(function (el) {
      if (typeof el.getAnimations === "function") {
        el.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) {} });
      }
      map.push({ el: el, rect: el.getBoundingClientRect() });
    });
    return map;
  }

  function animateFlip(beforeList, excludeEl) {
    if (prefersReducedMotion()) return;
    beforeList.forEach(function (entry) {
      if (entry.el === excludeEl) return;
      if (typeof entry.el.animate !== "function") return;
      var afterRect = entry.el.getBoundingClientRect();
      var dx = entry.rect.left - afterRect.left;
      var dy = entry.rect.top - afterRect.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      try {
        entry.el.animate(
          [{ translate: dx + "px " + dy + "px" }, { translate: "0px 0px" }],
          { duration: 190, easing: "cubic-bezier(0.2, 0, 0, 1)" }
        );
      } catch (e) {}
    });
  }

  function syncLegoOrderFromDom(trayEl, item) {
    if (!trayEl || !item) return;
    var order = [];
    var children = trayEl.querySelectorAll(".lego-placed-item");
    for (var i = 0; i < children.length; i++) {
      var tid = children[i].getAttribute("data-tok-id");
      if (tid) order.push(tid);
      var leftBtn = children[i].querySelector('[data-lego-move="-1"]');
      var rightBtn = children[i].querySelector('[data-lego-move="1"]');
      if (leftBtn) leftBtn.disabled = i === 0;
      if (rightBtn) rightBtn.disabled = i === children.length - 1;
    }
    ui.legoPlaced[item.id] = order;
    ui.legoChecked[item.id] = null;
    trayEl.classList.remove("is-correct", "is-wrong");
    var d = doc();
    var fb = d && d.getElementById("lego-feedback-box");
    if (fb) fb.innerHTML = "";
  }

  function reorderItemByStep(trayEl, itemEl, delta, item, focusSelectorToPreserve) {
    if (!trayEl || !itemEl) return;
    var items = Array.prototype.slice.call(trayEl.querySelectorAll(".lego-placed-item"));
    var idx = items.indexOf(itemEl);
    if (idx === -1) return;
    var nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;

    var beforeRects = captureRects(trayEl);
    var refNode = delta < 0 ? items[nextIdx] : items[nextIdx].nextElementSibling;
    var usedFallback = moveDomNode(trayEl, itemEl, refNode);

    if (typeof itemEl.scrollIntoView === "function") {
      try { itemEl.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    }

    syncLegoOrderFromDom(trayEl, item);
    animateFlip(beforeRects, null);

    // Focus preservation (shift to opposite arrow if current hit boundary)
    if (focusSelectorToPreserve) {
      var targetBtn = itemEl.querySelector(focusSelectorToPreserve);
      if (targetBtn && targetBtn.disabled) {
        var altSel = focusSelectorToPreserve === '[data-lego-move="-1"]'
          ? '[data-lego-move="1"]'
          : '[data-lego-move="-1"]';
        targetBtn = itemEl.querySelector(altSel) || itemEl.querySelector(".lego-drag-handle");
      }
      if (targetBtn && typeof targetBtn.focus === "function") {
        try { targetBtn.focus({ preventScroll: true }); } catch (e) { targetBtn.focus(); }
      }
    }

    var tokTextEl = itemEl.querySelector(".lego-tok-text");
    var tokText = tokTextEl ? tokTextEl.textContent : "";
    announceLive(
      "Đã chuyển '" + tokText + "' sang vị trí " + (nextIdx + 1) + " trên " + items.length + ".",
      usedFallback
    );
  }

  // ---------------- MODERN WEB GUIDANCE POINTER DRAG (1-AXIS HORIZONTAL) ----------------
  var activeDrag = null;

  function clearDropMarker(trayEl) {
    if (!trayEl) return;
    trayEl.removeAttribute("data-drop");
    trayEl.style.removeProperty("--drop-x");
    trayEl.style.removeProperty("--drop-y");
    trayEl.style.removeProperty("--drop-h");
  }

  function updateDropMarker(drag) {
    var tray = drag.trayEl;
    var trayRect = tray.getBoundingClientRect();
    var clampedX = Math.max(trayRect.left, Math.min(trayRect.right, drag.lastClientX));
    var pointerLayoutX = (clampedX - trayRect.left - tray.clientLeft) + tray.scrollLeft;

    var siblings = Array.prototype.slice.call(tray.querySelectorAll(".lego-placed-item"));
    var refNode = null;
    for (var i = 0; i < siblings.length; i++) {
      var s = siblings[i];
      var mid = s.offsetLeft + s.offsetWidth / 2;
      if (pointerLayoutX < mid) {
        refNode = s;
        break;
      }
    }

    drag.dropRefNode = refNode;
    var isNoOp = refNode === drag.itemEl || refNode === drag.itemEl.nextElementSibling;
    if (isNoOp || !siblings.length) {
      clearDropMarker(tray);
      return;
    }

    var refIdx = refNode ? siblings.indexOf(refNode) : siblings.length;
    var prevEl = refIdx > 0 ? siblings[refIdx - 1] : null;
    var nextEl = refIdx < siblings.length ? siblings[refIdx] : null;
    var dropX;
    var sampleRect;

    if (prevEl && nextEl) {
      var pr = prevEl.getBoundingClientRect();
      var nr = nextEl.getBoundingClientRect();
      dropX = (pr.right + nr.left) / 2;
      sampleRect = nr;
    } else if (nextEl) {
      var fr = nextEl.getBoundingClientRect();
      dropX = fr.left - 4;
      sampleRect = fr;
    } else if (prevEl) {
      var lr = prevEl.getBoundingClientRect();
      dropX = lr.right + 4;
      sampleRect = lr;
    } else {
      clearDropMarker(tray);
      return;
    }

    tray.setAttribute("data-drop", "1");
    tray.style.setProperty("--drop-x", dropX.toFixed(1) + "px");
    tray.style.setProperty("--drop-y", sampleRect.top.toFixed(1) + "px");
    tray.style.setProperty("--drop-h", sampleRect.height.toFixed(1) + "px");
  }

  function stopDragAutoscroll(drag) {
    if (drag && drag.rafId !== null && typeof global.cancelAnimationFrame === "function") {
      try { global.cancelAnimationFrame(drag.rafId); } catch (e) {}
      drag.rafId = null;
    }
  }

  function startDragAutoscroll(drag) {
    if (typeof global.requestAnimationFrame !== "function") return;
    var lastTs = null;
    function step(ts) {
      if (!activeDrag || activeDrag !== drag || !drag.isDragging) return;
      if (lastTs === null) lastTs = ts;
      var dt = Math.min(48, Math.max(0, ts - lastTs)) / 1000;
      lastTs = ts;

      var tray = drag.trayEl;
      if (tray.scrollWidth > tray.clientWidth) {
        var rect = tray.getBoundingClientRect();
        var zone = Math.min(drag.itemEl.offsetWidth || 64, tray.clientWidth / 3);
        var vx = 0;
        if (drag.lastClientX < rect.left + zone) {
          var distL = (rect.left + zone) - drag.lastClientX;
          vx = -Math.min(520, Math.max(90, distL * 4.5));
        } else if (drag.lastClientX > rect.right - zone) {
          var distR = drag.lastClientX - (rect.right - zone);
          vx = Math.min(520, Math.max(90, distR * 4.5));
        }
        if (vx !== 0) {
          var prevScroll = tray.scrollLeft;
          tray.scrollLeft += vx * dt;
          if (tray.scrollLeft !== prevScroll) {
            applyDragTranslate(drag);
            updateDropMarker(drag);
          }
        }
      }
      drag.rafId = global.requestAnimationFrame(step);
    }
    drag.rafId = global.requestAnimationFrame(step);
  }

  function applyDragTranslate(drag) {
    var scrollDeltaX = drag.trayEl.scrollLeft - drag.startScrollLeft;
    var dx = (drag.lastClientX - drag.startX) + scrollDeltaX;
    var dy = drag.lastClientY - drag.startY;
    drag.itemEl.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
  }

  function cleanupGlobalDragListeners() {
    var d = doc();
    if (!d) return;
    d.removeEventListener("pointermove", onGlobalPointerMove);
    d.removeEventListener("pointerup", onGlobalPointerUp);
    d.removeEventListener("pointercancel", onGlobalPointerCancel);
    d.removeEventListener("keydown", onGlobalDragKeyDown, true);
  }

  function finishDrag(cancelled) {
    var drag = activeDrag;
    if (!drag) return;
    activeDrag = null;
    stopDragAutoscroll(drag);
    cleanupGlobalDragListeners();

    var tray = drag.trayEl;
    var itemEl = drag.itemEl;
    var root = drag.rootEl;
    if (root) root.classList.remove("is-dragging");
    clearDropMarker(tray);

    if (drag.handleEl && typeof drag.handleEl.hasPointerCapture === "function") {
      try {
        if (drag.handleEl.hasPointerCapture(drag.pointerId)) {
          drag.handleEl.releasePointerCapture(drag.pointerId);
        }
      } catch (e) {}
    }

    if (!drag.isDragging) {
      itemEl.classList.remove("is-lifted");
      itemEl.style.translate = "";
      return;
    }

    if (typeof itemEl.getAnimations === "function") {
      itemEl.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) {} });
    }
    var releasedRect = itemEl.getBoundingClientRect();
    itemEl.style.translate = "";

    var refNode = drag.dropRefNode;
    var moved = !cancelled && refNode !== itemEl && refNode !== itemEl.nextElementSibling;
    var beforeRects = moved ? captureRects(tray) : [];
    var usedFallback = false;

    if (cancelled) {
      tray.scrollLeft = drag.startScrollLeft;
      announceLive("Đã hủy kéo thả, giữ nguyên vị trí cũ.", false);
    } else if (moved) {
      usedFallback = moveDomNode(tray, itemEl, refNode);
      if (typeof itemEl.scrollIntoView === "function") {
        try { itemEl.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
      }
      syncLegoOrderFromDom(tray, drag.legoItem);
      var allItems = Array.prototype.slice.call(tray.querySelectorAll(".lego-placed-item"));
      var newPos = allItems.indexOf(itemEl) + 1;
      var tokTxt = (itemEl.querySelector(".lego-tok-text") || {}).textContent || "";
      announceLive("Đã thả '" + tokTxt + "' vào vị trí " + newPos + " trên " + allItems.length + ".", usedFallback);
    }

    if (moved) {
      animateFlip(beforeRects, itemEl);
    }

    var finalRect = itemEl.getBoundingClientRect();
    var dx = releasedRect.left - finalRect.left;
    var dy = releasedRect.top - finalRect.top;
    if (!prefersReducedMotion() && typeof itemEl.animate === "function" && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)) {
      var anim = itemEl.animate(
        [{ translate: dx + "px " + dy + "px" }, { translate: "0px 0px" }],
        { duration: 190, easing: "cubic-bezier(0.2, 0, 0, 1)" }
      );
      itemEl.dataset.animToken = String(Date.now());
      var token = itemEl.dataset.animToken;
      anim.onfinish = function () {
        if ((!activeDrag || activeDrag.itemEl !== itemEl) && itemEl.dataset.animToken === token) {
          itemEl.classList.remove("is-lifted");
        }
      };
    } else {
      itemEl.classList.remove("is-lifted");
    }
  }

  function onGlobalPointerMove(e) {
    if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
    activeDrag.lastClientX = e.clientX;
    activeDrag.lastClientY = e.clientY;
    var dist = Math.hypot(e.clientX - activeDrag.startX, e.clientY - activeDrag.startY);
    if (!activeDrag.isDragging && dist >= 4) {
      activeDrag.isDragging = true;
      if (activeDrag.rootEl) activeDrag.rootEl.classList.add("is-dragging");
      activeDrag.itemEl.classList.add("is-lifted");
      startDragAutoscroll(activeDrag);
    }
    if (activeDrag.isDragging) {
      applyDragTranslate(activeDrag);
      updateDropMarker(activeDrag);
    }
  }

  function onGlobalPointerUp(e) {
    if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
    finishDrag(false);
  }

  function onGlobalPointerCancel(e) {
    if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
    finishDrag(true);
  }

  function onGlobalDragKeyDown(e) {
    if (!activeDrag) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      finishDrag(true);
    }
  }

  // ---------------- RENDER SHELL & HEADER ----------------
  function renderLabShell() {
    var d = doc();
    if (!d) return;
    var root = d.getElementById(ROOT_ID);
    if (!root) return;
    var body = root.querySelector("#gram-subtab-body");
    if (!body) return;

    injectStyles();
    syncLabPillActive(true);
    updateHeaderStats();

    var data = getDrillsData();
    var legoCount = (data.legoItems || []).length;
    var xrayCount = (data.xrayItems || []).length;
    var sgCount = (data.speedGateItems || []).length;

    var html = '<div class="glab-root" id="gram-lab-v45-root">';
    html += '<div class="card" style="margin-bottom:0;">';
    html += '<div class="glab-mode-bar">';
    html += '<div>';
    html += '<h3 class="card-title" style="font-size:15.5px;">🧩 Phòng Thực Hành Ngữ Pháp v4.5 (Active Drills)</h3>';
    html += '<p class="card-subtitle">70% Thực hành thao tác: Ghép mảnh Shape-Code · Soi X-Quang Mệnh đề · Bấm giờ Core 30s nối thẳng Sổ Lỗi</p>';
    html += "</div>";
    html += '<div class="mode-switch" role="tablist" aria-label="Chế độ thực hành ngữ pháp">';
    html += '<button type="button" role="tab" aria-selected="' + (ui.mode === "lego" ? "true" : "false") + '" class="mode-btn ' + (ui.mode === "lego" ? "active" : "") + '" data-glab-mode="lego">🧱 Sentence Lego (' + legoCount + ")</button>";
    html += '<button type="button" role="tab" aria-selected="' + (ui.mode === "xray" ? "true" : "false") + '" class="mode-btn ' + (ui.mode === "xray" ? "active" : "") + '" data-glab-mode="xray">🔬 Clause X-Ray (' + xrayCount + ")</button>";
    html += '<button type="button" role="tab" aria-selected="' + (ui.mode === "speed" ? "true" : "false") + '" class="mode-btn ' + (ui.mode === "speed" ? "active" : "") + '" data-glab-mode="speed">⚡ Speed Gate 30s (' + sgCount + ")</button>";
    html += "</div>";
    html += "</div>";
    html += "</div>";
    html += '<div id="glab-mode-body"></div>';
    html += "</div>";

    body.innerHTML = html;

    body.querySelectorAll("[data-glab-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextMode = btn.getAttribute("data-glab-mode");
        if (nextMode !== "speed") stopSpeedTimer();
        ui.mode = nextMode;
        renderLabShell();
      });
    });

    var modeHost = body.querySelector("#glab-mode-body");
    if (ui.mode === "lego") renderLegoMode(modeHost);
    else if (ui.mode === "xray") renderXrayMode(modeHost);
    else renderSpeedGateMode(modeHost);
  }

  // ---------------- MODE 1: SENTENCE LEGO ----------------
  function renderLegoMode(host) {
    var allItems = getDrillsData().legoItems || [];
    var items = getFilteredLegoItems();
    if (!items.length) {
      host.innerHTML = '<div class="card"><p>Không có bài tập Sentence Lego trong bộ lọc này.</p></div>';
      return;
    }
    if (ui.legoIdx >= items.length) ui.legoIdx = 0;
    if (ui.legoIdx < 0) ui.legoIdx = items.length - 1;

    var item = items[ui.legoIdx];
    ensureLegoStateForItem(item);

    var placedIds = ui.legoPlaced[item.id] || [];
    var bankOrder = ui.legoBankOrder[item.id] || [];
    var tokenMap = {};
    (item.tokens || []).forEach(function (t) { tokenMap[t.id] = t; });

    var unplacedIds = bankOrder.filter(function (tid) { return placedIds.indexOf(tid) === -1; });
    var checkRes = ui.legoChecked[item.id] || null;
    var nodeObj = findGrammarNode(item.grammarNodeId);
    var solvedTotal = allItems.filter(function (it) { return !!ui.legoSolvedMap[it.id]; }).length;
    var a02Count = allItems.filter(function (it) { return it.tier <= 1; }).length;
    var b12Count = allItems.filter(function (it) { return it.tier >= 2; }).length;

    var html = '<div class="card">';
    // Filter + Progress header
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">';
    html += '<div class="pill-row" style="margin-bottom:0;">';
    html += '<button type="button" class="pill ' + (ui.legoFilter === "all" ? "active" : "") + '" data-lego-filter="all">Tất cả (' + allItems.length + ")</button>";
    html += '<button type="button" class="pill ' + (ui.legoFilter === "a0_a2" ? "active" : "") + '" data-lego-filter="a0_a2">🌱 A0–A2 (' + a02Count + ")</button>";
    html += '<button type="button" class="pill ' + (ui.legoFilter === "b1_b2" ? "active" : "") + '" data-lego-filter="b1_b2">🎯 B1–B2 (' + b12Count + ")</button>";
    html += "</div>";
    html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
    html += '<span class="badge badge-green">Đã đúng: ' + solvedTotal + " / " + allItems.length + "</span>";
    html += '<span id="glab-voice-badge" class="voice-badge is-system-gb">🔊 Sẵn sàng phát BrE</span>';
    html += "</div>";
    html += "</div>";

    // Item selector strip
    html += '<div class="glab-num-strip">';
    items.forEach(function (it, idx) {
      var cls = idx === ui.legoIdx ? "is-current" : ui.legoSolvedMap[it.id] ? "is-done" : "";
      html += '<button type="button" class="glab-num-btn ' + cls + '" data-lego-jump="' + idx + '">' + (idx + 1) + "</button>";
    });
    html += "</div>";

    // SHAPE CODING Legend
    html += '<div class="glab-legend" style="margin-bottom:12px;">';
    html += '<span style="font-weight:700;color:var(--text-muted);">SHAPE CODING™:</span>';
    ["S", "V", "O", "Mod", "Conn"].forEach(function (rk) {
      var rm = roleStyle(rk);
      html += '<span class="glab-pos-pill" style="background:' + rm.bg + ";color:" + rm.color + ";border-color:" + rm.border + ';">' + esc(rm.code + " · " + rm.name_vi) + "</span>";
    });
    html += "</div>";

    // Question Header
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">';
    html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
    html += '<span class="q-id">' + esc(item.id) + "</span>";
    html += '<span class="badge badge-purple">' + esc(item.cefr) + "</span>";
    html += '<button type="button" class="linked-chip" data-lab-open-node="' + esc(item.grammarNodeId) + '">🗺️ ' + esc(item.grammarNodeId + (nodeObj ? " · " + nodeObj.short_label : "")) + "</button>";
    html += "</div>";
    html += '<span style="font-size:12px;font-weight:700;color:var(--text-muted);">Đã xếp ' + placedIds.length + " / " + item.tokens.length + " mảnh</span>";
    html += "</div>";

    html += '<p style="margin:0 0 10px;font-size:14.5px;font-weight:700;color:var(--text);">' + esc(item.prompt_vi) + "</p>";

    // Assembly Tray (1-axis horizontal)
    var trayCls = "lego-assembly-tray" +
      (!placedIds.length ? " is-empty" : "") +
      (checkRes ? (checkRes.ok ? " is-correct" : " is-wrong") : "");

    html += '<div style="font-size:12px;font-weight:700;color:var(--primary-dark);margin-bottom:4px;">1. Khay lắp câu (kéo handle ⠿ hoặc bấm ← / → để đổi chỗ · nhấn Space để gắp bằng phím):</div>';
    html += '<div class="' + trayCls + '" id="lego-assembly-tray" role="list" aria-label="Khay lắp câu tiếng Anh">';
    if (!placedIds.length) {
      html += '<span style="font-size:13px;color:var(--text-subtle);">👇 Bấm các mảnh từ khay gợi ý bên dưới để đưa vào câu...</span>';
    } else {
      placedIds.forEach(function (tid, posIdx) {
        var tok = tokenMap[tid];
        if (!tok) return;
        var rm = roleStyle(tok.role);
        var isGrabbed = ui.legoGrabbedTokId === tid;
        html += '<div class="lego-placed-item" role="listitem" data-tok-id="' + esc(tid) + '" style="border-color:' + rm.border + ";background:" + rm.bg + ';">';
        html += '<button type="button" class="lego-drag-handle" data-lego-handle aria-label="Sắp xếp mảnh ' + esc(tok.text) + '" aria-pressed="' + (isGrabbed ? "true" : "false") + '" title="Kéo thả hoặc nhấn Space rồi dùng phím mũi tên trái/phải">⠿</button>';
        html += '<span class="lego-tok-text">' + esc(tok.text) + "</span>";
        html += '<span class="lego-role-tag" style="background:#fff;color:' + rm.color + ';border:1px solid ' + rm.border + ';">' + esc(tok.role) + "</span>";
        html += '<button type="button" class="lego-ctrl-btn" data-lego-move="-1" aria-label="Di chuyển ' + esc(tok.text) + ' sang trái" ' + (posIdx === 0 ? "disabled" : "") + ">←</button>";
        html += '<button type="button" class="lego-ctrl-btn" data-lego-move="1" aria-label="Di chuyển ' + esc(tok.text) + ' sang phải" ' + (posIdx === placedIds.length - 1 ? "disabled" : "") + ">→</button>";
        html += '<button type="button" class="lego-ctrl-btn is-remove" data-lego-remove="' + esc(tid) + '" aria-label="Bỏ mảnh ' + esc(tok.text) + ' về khay gợi ý">×</button>';
        html += "</div>";
      });
    }
    html += "</div>";
    html += '<div class="lego-key-hint" id="lego-key-hint">' + (ui.legoGrabbedTokId ? "Đang gắp mảnh: dùng ← / → để dời, Space/Enter để thả, Esc để hủy." : "Mẹo: Dùng kéo thả ⠿, nút ← / →, hoặc bấm chọn mảnh bên dưới.") + "</div>";
    html += '<div id="lego-live-region" class="sr-only" aria-live="polite" aria-atomic="true"></div>';

    // Word Bank Tray
    html += '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin:10px 0 4px;">2. Khay từ gợi ý (bấm để thả vào câu):</div>';
    html += '<div class="lego-bank-tray">';
    if (!unplacedIds.length) {
      html += '<span style="font-size:12.5px;color:var(--success);font-weight:700;">✓ Đã chọn đủ tất cả các mảnh — bấm "✓ Kiểm tra" hoặc tinh chỉnh thứ tự phía trên!</span>';
    } else {
      unplacedIds.forEach(function (tid) {
        var tok = tokenMap[tid];
        if (!tok) return;
        var rm = roleStyle(tok.role);
        html += '<button type="button" class="lego-bank-chip" data-lego-pick="' + esc(tid) + '" style="background:' + rm.bg + ";border-color:" + rm.border + ";color:" + rm.color + ';">';
        html += '<span style="color:var(--text);">' + esc(tok.text) + "</span>";
        html += '<span class="lego-role-tag" style="background:#fff;color:' + rm.color + ';border:1px solid ' + rm.border + ';">' + esc(tok.role) + "</span>";
        html += "</button>";
      });
    }
    html += "</div>";

    // Actions bar
    var readyToCheck = placedIds.length === item.tokens.length;
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:12px;">';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;">';
    html += '<button type="button" class="btn btn-primary btn-sm" data-lego-check ' + (readyToCheck ? "" : "disabled") + ">✓ Kiểm tra</button>";
    html += '<button type="button" class="btn btn-sm" data-lego-speak>🔊 Nghe câu BrE</button>';
    html += '<button type="button" class="btn btn-sm" data-lego-reset>↺ Xếp lại</button>';
    html += "</div>";
    html += '<div style="display:flex;gap:6px;">';
    html += '<button type="button" class="btn btn-sm" data-lego-nav="-1">← Bài trước</button>';
    html += '<button type="button" class="btn btn-sm" data-lego-nav="1">Bài tiếp →</button>';
    html += "</div>";
    html += "</div>";

    // Feedback box
    html += '<div id="lego-feedback-box">';
    if (checkRes) {
      if (checkRes.ok) {
        html += '<div class="explain-box" style="margin-top:12px;border-left-color:var(--success);background:var(--success-soft);color:#065f46;">';
        html += '<div><strong>🎉 Chính xác!</strong> <code>' + esc(item.full_en) + "</code></div>";
        html += '<div style="margin-top:4px;font-size:12.5px;">' + esc(item.tip_vi) + " (Đã cập nhật FSRS Good cho " + esc(item.grammarNodeId) + ")</div>";
        html += "</div>";
      } else {
        html += '<div class="trap-box" style="margin-top:12px;border-left-color:var(--danger);background:var(--danger-soft);color:#991b1b;">';
        html += '<div><strong>✕ Chưa chuẩn trật tự.</strong> Bạn vừa xếp: <em>"' + esc(checkRes.userEn) + '"</em></div>';
        html += '<div style="margin-top:4px;"><strong>Đáp án chuẩn:</strong> <code>' + esc(item.full_en) + "</code></div>";
        html += '<div style="margin-top:4px;font-size:12.5px;">💡 ' + esc(item.tip_vi) + "</div>";
        html += "</div>";
      }
    }
    html += "</div>";
    html += "</div>";

    host.innerHTML = html;
    bindLegoEvents(host, item, items);
  }

  function normalizeSentence(s) {
    return String(s || "").toLowerCase().replace(/[,.?!]+/g, "").replace(/\s+/g, " ").trim();
  }

  function bindLegoEvents(host, item, items) {
    host.querySelectorAll("[data-lego-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.legoFilter = btn.getAttribute("data-lego-filter");
        ui.legoIdx = 0;
        ui.legoGrabbedTokId = null;
        renderLegoMode(host);
      });
    });

    host.querySelectorAll("[data-lego-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.legoIdx = parseInt(btn.getAttribute("data-lego-jump"), 10) || 0;
        ui.legoGrabbedTokId = null;
        renderLegoMode(host);
      });
    });

    host.querySelectorAll("[data-lab-open-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateToTheoryNode(btn.getAttribute("data-lab-open-node"));
      });
    });

    host.querySelectorAll("[data-lego-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tid = btn.getAttribute("data-lego-pick");
        var list = ui.legoPlaced[item.id] || [];
        if (list.indexOf(tid) === -1) {
          list.push(tid);
          ui.legoPlaced[item.id] = list;
          ui.legoChecked[item.id] = null;
          renderLegoMode(host);
        }
      });
    });

    host.querySelectorAll("[data-lego-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tid = btn.getAttribute("data-lego-remove");
        ui.legoPlaced[item.id] = (ui.legoPlaced[item.id] || []).filter(function (x) { return x !== tid; });
        if (ui.legoGrabbedTokId === tid) ui.legoGrabbedTokId = null;
        ui.legoChecked[item.id] = null;
        renderLegoMode(host);
      });
    });

    var trayEl = host.querySelector("#lego-assembly-tray");
    var rootEl = doc() && doc().getElementById("gram-lab-v45-root");

    if (trayEl) {
      trayEl.addEventListener("focusin", function (e) {
        var itemEl = e.target && e.target.closest ? e.target.closest(".lego-placed-item") : null;
        if (!itemEl) return;
        try {
          if (e.target.matches && !e.target.matches(":focus-visible")) return;
        } catch (err) {}
        if (typeof itemEl.getAnimations === "function" && itemEl.getAnimations().length > 0) return;
        if (typeof itemEl.scrollIntoView === "function") {
          try { itemEl.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (err2) {}
        }
      });
    }

    // (b) Explicit <- / -> buttons with moveBefore / before() + FLIP + Focus management
    host.querySelectorAll("[data-lego-move]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var delta = parseInt(btn.getAttribute("data-lego-move"), 10);
        var itemEl = btn.closest(".lego-placed-item");
        var sel = delta < 0 ? '[data-lego-move="-1"]' : '[data-lego-move="1"]';
        reorderItemByStep(trayEl, itemEl, delta, item, sel);
      });
    });

    // (c) Pointer drag + Keyboard Grab-Move-Drop on .lego-drag-handle
    host.querySelectorAll("[data-lego-handle]").forEach(function (handleEl) {
      handleEl.addEventListener("pointerdown", function (e) {
        if (e.button !== 0 || activeDrag) return;
        var itemEl = handleEl.closest(".lego-placed-item");
        if (!itemEl || !trayEl) return;
        var siblings = trayEl.querySelectorAll(".lego-placed-item");
        if (siblings.length < 2) return;

        e.preventDefault();
        try { handleEl.setPointerCapture(e.pointerId); } catch (err) {}

        activeDrag = {
          pointerId: e.pointerId,
          itemEl: itemEl,
          handleEl: handleEl,
          trayEl: trayEl,
          rootEl: rootEl,
          legoItem: item,
          startX: e.clientX,
          startY: e.clientY,
          lastClientX: e.clientX,
          lastClientY: e.clientY,
          startScrollLeft: trayEl.scrollLeft,
          dropRefNode: itemEl.nextElementSibling,
          isDragging: false,
          rafId: null
        };

        var d = doc();
        if (d) {
          d.addEventListener("pointermove", onGlobalPointerMove);
          d.addEventListener("pointerup", onGlobalPointerUp);
          d.addEventListener("pointercancel", onGlobalPointerCancel);
          d.addEventListener("keydown", onGlobalDragKeyDown, true);
        }
      });

      handleEl.addEventListener("lostpointercapture", function (e) {
        if (activeDrag && e.pointerId === activeDrag.pointerId) {
          finishDrag(false);
        }
      });

      // Keyboard Grab-Move-Drop mode (Space/Enter to grab, ArrowLeft/ArrowRight to move, Esc to cancel)
      handleEl.addEventListener("keydown", function (e) {
        var itemEl = handleEl.closest(".lego-placed-item");
        if (!itemEl || !trayEl) return;
        var tid = itemEl.getAttribute("data-tok-id");
        var tokTxt = (itemEl.querySelector(".lego-tok-text") || {}).textContent || "";

        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (ui.legoGrabbedTokId === tid) {
            ui.legoGrabbedTokId = null;
            ui.legoGrabOriginalOrder = null;
            handleEl.setAttribute("aria-pressed", "false");
            var hintEl = doc() && doc().getElementById("lego-key-hint");
            if (hintEl) hintEl.textContent = "Mẹo: Dùng kéo thả ⠿, nút ← / →, hoặc bấm chọn mảnh bên dưới.";
            announceLive("Đã thả mảnh '" + tokTxt + "'.", false);
          } else {
            ui.legoGrabbedTokId = tid;
            ui.legoGrabOriginalOrder = (ui.legoPlaced[item.id] || []).slice();
            host.querySelectorAll("[data-lego-handle]").forEach(function (h) {
              h.setAttribute("aria-pressed", h === handleEl ? "true" : "false");
            });
            var hintEl2 = doc() && doc().getElementById("lego-key-hint");
            if (hintEl2) hintEl2.textContent = "Đang gắp mảnh: dùng ← / → để dời, Space/Enter để thả, Esc để hủy.";
            announceLive("Đã gắp '" + tokTxt + "'. Dùng phím mũi tên trái hoặc phải để di chuyển, Enter để thả, Esc để hủy.", false);
          }
          return;
        }

        if (ui.legoGrabbedTokId === tid) {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            reorderItemByStep(trayEl, itemEl, -1, item, "[data-lego-handle]");
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            reorderItemByStep(trayEl, itemEl, 1, item, "[data-lego-handle]");
          } else if (e.key === "Escape") {
            e.preventDefault();
            if (Array.isArray(ui.legoGrabOriginalOrder)) {
              ui.legoPlaced[item.id] = ui.legoGrabOriginalOrder.slice();
            }
            ui.legoGrabbedTokId = null;
            ui.legoGrabOriginalOrder = null;
            renderLegoMode(host);
            announceLive("Đã hủy di chuyển, khôi phục vị trí ban đầu.", false);
          }
        }
      });

      handleEl.addEventListener("blur", function () {
        var itemEl = handleEl.closest(".lego-placed-item");
        var tid = itemEl && itemEl.getAttribute("data-tok-id");
        if (ui.legoGrabbedTokId && ui.legoGrabbedTokId === tid) {
          // Ignore focus drop if blur was inside the same handle during DOM move
          setTimeout(function () {
            var d = doc();
            if (d && d.activeElement !== handleEl && ui.legoGrabbedTokId === tid) {
              ui.legoGrabbedTokId = null;
              ui.legoGrabOriginalOrder = null;
              handleEl.setAttribute("aria-pressed", "false");
              var hintEl = d.getElementById("lego-key-hint");
              if (hintEl) hintEl.textContent = "Mẹo: Dùng kéo thả ⠿, nút ← / →, hoặc bấm chọn mảnh bên dưới.";
            }
          }, 30);
        }
      });
    });

    // Check, Speak, Reset, Prev/Next
    var checkBtn = host.querySelector("[data-lego-check]");
    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        var placed = ui.legoPlaced[item.id] || [];
        if (placed.length < item.tokens.length) return;
        var tokenMap = {};
        item.tokens.forEach(function (t) { tokenMap[t.id] = t; });
        var userEn = placed.map(function (id) { return tokenMap[id] ? tokenMap[id].text : ""; }).join(" ");
        var exactIds = placed.join("|") === item.answer_order.join("|");
        var normMatch = normalizeSentence(userEn) === normalizeSentence(item.full_en);
        var ok = exactIds || normMatch;

        ui.legoChecked[item.id] = { ok: ok, userEn: userEn };
        if (ok) ui.legoSolvedMap[item.id] = true;
        reviewFsrsNode(item.grammarNodeId, ok ? 3 : 1);
        showToast(ok ? "🎉 Chính xác! Đã ghi nhận FSRS cho " + item.grammarNodeId : "💡 Hãy xem lại trật tự ở phần gợi ý bên dưới!");
        renderLegoMode(host);
      });
    }

    var speakBtn = host.querySelector("[data-lego-speak]");
    if (speakBtn) {
      speakBtn.addEventListener("click", function () {
        speakBrE(item.full_en, "#glab-voice-badge");
      });
    }

    var resetBtn = host.querySelector("[data-lego-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        ui.legoPlaced[item.id] = [];
        ui.legoChecked[item.id] = null;
        ui.legoGrabbedTokId = null;
        renderLegoMode(host);
      });
    }

    host.querySelectorAll("[data-lego-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dIdx = parseInt(btn.getAttribute("data-lego-nav"), 10);
        ui.legoIdx = (ui.legoIdx + dIdx + items.length) % items.length;
        ui.legoGrabbedTokId = null;
        renderLegoMode(host);
      });
    });
  }

  // ---------------- MODE 2: CLAUSE X-RAY ----------------
  function renderXrayMode(host) {
    var items = getDrillsData().xrayItems || [];
    if (!items.length) {
      host.innerHTML = '<div class="card"><p>Không có dữ liệu Clause X-Ray.</p></div>';
      return;
    }
    if (ui.xrayIdx >= items.length) ui.xrayIdx = 0;
    if (ui.xrayIdx < 0) ui.xrayIdx = items.length - 1;

    var item = items[ui.xrayIdx];
    var st = ui.xrayState[item.id] || { wrongClicks: [], solved: false, revealed: false, lastWrongText: "" };
    ui.xrayState[item.id] = st;

    var xrayActive = st.solved || st.revealed;
    var nodeObj = findGrammarNode(item.grammarNodeId);
    var solvedCount = items.filter(function (it) { return ui.xrayState[it.id] && ui.xrayState[it.id].solved; }).length;
    var fullEn = (item.chunks || []).map(function (c) { return c.text; }).join(" ").replace(/\s+,/g, ",");

    var html = '<div class="card">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">';
    html += '<div>';
    html += '<strong style="font-size:15px;">🔬 Clause X-Ray — Soi Cấu Trúc Câu Dài Reading P3/P4 &amp; Writing B2</strong>';
    html += '<div style="font-size:12.5px;color:var(--text-muted);">Đọc câu hỏi và bấm đúng cụm trong câu để bật lớp X-Quang phân tách toàn bộ vai trò ngữ pháp.</div>';
    html += "</div>";
    html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
    html += '<span class="badge badge-green">Đã soi: ' + solvedCount + " / " + items.length + " câu</span>";
    html += '<span id="glab-voice-badge" class="voice-badge is-system-gb">🔊 Sẵn sàng phát BrE</span>';
    html += "</div>";
    html += "</div>";

    // Selector pills
    html += '<div class="glab-num-strip">';
    items.forEach(function (it, idx) {
      var xst = ui.xrayState[it.id];
      var cls = idx === ui.xrayIdx ? "is-current" : (xst && xst.solved ? "is-done" : "");
      html += '<button type="button" class="glab-num-btn ' + cls + '" data-xray-jump="' + idx + '">' + (idx + 1) + "</button>";
    });
    html += "</div>";

    // Question prompt
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">';
    html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
    html += '<span class="q-id">' + esc(item.id) + "</span>";
    html += '<span class="badge badge-purple">' + esc(item.cefr) + "</span>";
    html += '<button type="button" class="linked-chip" data-lab-open-node="' + esc(item.grammarNodeId) + '">🗺️ ' + esc(item.grammarNodeId + (nodeObj ? " · " + nodeObj.short_label : "")) + "</button>";
    html += "</div>";
    html += '<span class="badge badge-blue">Mục tiêu: ' + esc(roleStyle(item.targetRole).code + " (" + roleStyle(item.targetRole).name_vi + ")") + "</span>";
    html += "</div>";

    html += '<div style="padding:10px 12px;border-radius:9px;background:var(--primary-soft);border:1px solid #bfdbfe;color:var(--primary-dark);font-weight:800;font-size:14.5px;margin-bottom:12px;">🎯 Yêu cầu: ' + esc(item.question_vi) + "</div>";

    // Clickable sentence chunks
    html += '<div class="xray-sentence-box">';
    (item.chunks || []).forEach(function (ch) {
      var isTarget = ch.id === item.targetChunkId;
      var isWrong = st.wrongClicks.indexOf(ch.id) !== -1;
      var rm = roleStyle(ch.role);
      var styleAttr = "";
      var extraCls = "";

      if (xrayActive) {
        styleAttr = "background:" + rm.bg + ";border-color:" + rm.border + ";color:" + rm.color + ";";
        if (isTarget) extraCls = " is-target-hit";
      } else if (isWrong) {
        extraCls = " is-wrong-guess";
      }

      html += '<button type="button" class="xray-chunk-btn' + extraCls + '" style="' + styleAttr + '" data-xray-chunk="' + esc(ch.id) + '" ' + (xrayActive ? "disabled" : "") + ">";
      html += '<span style="color:var(--text);">' + esc(ch.text) + "</span>";
      if (xrayActive) {
        html += '<span class="glab-pos-pill" style="background:#fff;color:' + rm.color + ";border-color:" + rm.border + ';font-size:10px;padding:1px 6px;">' + (isTarget ? "★ " : "") + esc(ch.role + " · " + ch.label_vi) + "</span>";
      } else if (isWrong) {
        html += '<span style="font-size:10.5px;color:var(--danger);font-weight:700;">✕ Đây là ' + esc(ch.label_vi) + "</span>";
      }
      html += "</button>";
    });
    html += "</div>";

    // Actions row
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:12px;">';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;">';
    html += '<button type="button" class="btn btn-sm" data-xray-speak>🔊 Nghe câu BrE</button>';
    if (!xrayActive) {
      html += '<button type="button" class="btn btn-sm" data-xray-reveal>👁️ Bật X-Quang đáp án</button>';
    } else {
      html += '<button type="button" class="btn btn-sm" data-xray-reset>🔄 Làm lại câu này</button>';
    }
    html += "</div>";
    html += '<div style="display:flex;gap:6px;">';
    html += '<button type="button" class="btn btn-sm" data-xray-nav="-1">← Câu trước</button>';
    html += '<button type="button" class="btn btn-sm" data-xray-nav="1">Câu tiếp →</button>';
    html += "</div>";
    html += "</div>";

    if (!xrayActive && st.lastWrongText) {
      html += '<div class="trap-box" style="margin-top:10px;">⚠️ Cụm bạn vừa bấm là <strong>' + esc(st.lastWrongText) + "</strong> — chưa phải mục tiêu đang hỏi. Hãy thử bấm cụm khác!</div>";
    }

    if (xrayActive) {
      html += '<div class="explain-box" style="margin-top:12px;' + (st.solved ? "border-left-color:var(--success);background:var(--success-soft);color:#065f46;" : "") + '">';
      html += '<div><strong>' + (st.solved ? "🔬 Đã bật X-Quang chính xác!" : "🔬 X-Quang phân tích cấu trúc:") + "</strong> " + esc(item.explain_vi) + "</div>";
      html += "</div>";

      html += '<div class="xray-breakdown-grid">';
      (item.chunks || []).forEach(function (ch) {
        var rm = roleStyle(ch.role);
        var isTarget = ch.id === item.targetChunkId;
        html += '<div class="xray-breakdown-card" style="background:' + rm.bg + ";border-color:" + rm.border + ';">';
        html += '<div style="font-weight:800;color:' + rm.color + ';">' + (isTarget ? "🎯 " : "") + esc(ch.role + " — " + ch.label_vi) + "</div>";
        html += '<div style="font-weight:700;color:var(--text);margin-top:2px;">"' + esc(ch.text) + '"</div>';
        html += "</div>";
      });
      html += "</div>";
    }

    html += "</div>";
    host.innerHTML = html;

    // Bind X-Ray events
    host.querySelectorAll("[data-xray-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.xrayIdx = parseInt(btn.getAttribute("data-xray-jump"), 10) || 0;
        renderXrayMode(host);
      });
    });

    host.querySelectorAll("[data-lab-open-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateToTheoryNode(btn.getAttribute("data-lab-open-node"));
      });
    });

    host.querySelectorAll("[data-xray-chunk]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (st.solved || st.revealed) return;
        var cid = btn.getAttribute("data-xray-chunk");
        var chunk = null;
        for (var i = 0; i < item.chunks.length; i++) {
          if (item.chunks[i].id === cid) { chunk = item.chunks[i]; break; }
        }
        if (!chunk) return;

        if (cid === item.targetChunkId) {
          var firstTry = st.wrongClicks.length === 0;
          st.solved = true;
          st.lastWrongText = "";
          reviewFsrsNode(item.grammarNodeId, firstTry ? 3 : 2);
          showToast("🔬 Chuẩn xác! Đã mở X-Quang và cập nhật FSRS (" + item.grammarNodeId + ").");
        } else {
          if (st.wrongClicks.indexOf(cid) === -1) st.wrongClicks.push(cid);
          st.lastWrongText = chunk.label_vi;
          reviewFsrsNode(item.grammarNodeId, 1);
        }
        renderXrayMode(host);
      });
    });

    var spBtn = host.querySelector("[data-xray-speak]");
    if (spBtn) {
      spBtn.addEventListener("click", function () {
        speakBrE(fullEn, "#glab-voice-badge");
      });
    }

    var revBtn = host.querySelector("[data-xray-reveal]");
    if (revBtn) {
      revBtn.addEventListener("click", function () {
        st.revealed = true;
        renderXrayMode(host);
      });
    }

    var resBtn = host.querySelector("[data-xray-reset]");
    if (resBtn) {
      resBtn.addEventListener("click", function () {
        ui.xrayState[item.id] = { wrongClicks: [], solved: false, revealed: false, lastWrongText: "" };
        renderXrayMode(host);
      });
    }

    host.querySelectorAll("[data-xray-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var delta = parseInt(btn.getAttribute("data-xray-nav"), 10);
        ui.xrayIdx = (ui.xrayIdx + delta + items.length) % items.length;
        renderXrayMode(host);
      });
    });
  }

  // ---------------- MODE 3: INTERLEAVED SPEED GATE 30s ----------------
  function stopSpeedTimer() {
    if (ui.speedTimerId) {
      clearInterval(ui.speedTimerId);
      ui.speedTimerId = null;
    }
  }

  function sampleInterleavedItems(allItems, count) {
    var pool = (allItems || []).slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
    }
    var picked = [];
    var usedTopics = {};
    // First pass: maximize distinct topics
    for (var p = 0; p < pool.length && picked.length < count; p++) {
      if (!usedTopics[pool[p].topic]) {
        usedTopics[pool[p].topic] = true;
        picked.push(pool[p]);
      }
    }
    // Second pass if count > unique topics
    for (var q = 0; q < pool.length && picked.length < count; q++) {
      if (picked.indexOf(pool[q]) === -1) {
        picked.push(pool[q]);
      }
    }
    return picked;
  }

  function startNewSpeedSession() {
    stopSpeedTimer();
    var all = getDrillsData().speedGateItems || [];
    var picked = sampleInterleavedItems(all, Math.min(SPEED_SESSION_LEN, all.length));
    ui.speedSession = {
      items: picked,
      idx: 0,
      timeLeft: SPEED_SECONDS,
      answered: null, // { chosenIdx, timedOut, ok }
      records: [],
      finished: false
    };
  }

  function updateTimerDom() {
    var d = doc();
    var pill = d && d.getElementById("sg-timer-badge");
    if (!pill || !ui.speedSession) return;
    var t = ui.speedSession.timeLeft;
    pill.textContent = "⏱️ " + String(t).padStart(2, "0") + "s";
    pill.classList.toggle("is-warn", t <= 10 && t > 5);
    pill.classList.toggle("is-danger", t <= 5);
  }

  function startSpeedTimer(host) {
    stopSpeedTimer();
    if (!ui.speedSession || ui.speedSession.finished || ui.speedSession.answered) return;
    ui.speedTimerId = setInterval(function () {
      if (!ui.labOpen || ui.mode !== "speed" || !ui.speedSession || ui.speedSession.finished || ui.speedSession.answered) {
        stopSpeedTimer();
        return;
      }
      var tabGram = doc() && doc().getElementById("tab-grammar");
      if (tabGram && !tabGram.classList.contains("active")) {
        stopSpeedTimer();
        return;
      }
      ui.speedSession.timeLeft = Math.max(0, ui.speedSession.timeLeft - 1);
      updateTimerDom();
      if (ui.speedSession.timeLeft <= 0) {
        stopSpeedTimer();
        handleSpeedAnswer(host, null, true);
      }
    }, 1000);
  }

  function recordSpeedErrorToStore(item, chosenIdx, timedOut) {
    var st = APTIS.store;
    if (!st || typeof st.get !== "function" || typeof st.patchBranch !== "function") return;

    var errKey = "lab_speed_" + item.id;
    var curGraph = st.get().errorGraph || {};
    var prev = curGraph[errKey];
    var opts = item.options || [];
    var userAns = timedOut
      ? "(Hết 30 giây)"
      : (chosenIdx !== null && opts[chosenIdx] !== undefined ? String(opts[chosenIdx]) : "(Bỏ trống)");

    var patch = {};
    patch[errKey] = {
      id: errKey,
      tab: "grammar",
      mock: 0,
      qid: item.id,
      section: "grammar",
      topic: item.topic || "Grammar Lab",
      stem: String(item.stem || "").slice(0, 220),
      userAnswer: userAns,
      correctAnswer: opts[item.answer] !== undefined ? String(opts[item.answer]) : "",
      explain_vi: String(item.explain_vi || "").slice(0, 240),
      cause: "GRAMMAR_GAP",
      nodes: ["gram:" + item.grammarNodeId],
      wrong: (prev ? Number(prev.wrong) || 0 : 0) + 1,
      heal: 0,
      st: "bleeding",
      ts: typeof st.todayDay === "function" ? st.todayDay() : Math.floor(Date.now() / 86400000)
    };
    st.patchBranch("errorGraph", patch);

    if (APTIS.modules && APTIS.modules.hub) {
      if (typeof APTIS.modules.hub.renderGraveyard === "function") APTIS.modules.hub.renderGraveyard();
      if (typeof APTIS.modules.hub.renderAutopilotHero === "function") APTIS.modules.hub.renderAutopilotHero();
    }
  }

  function advanceSpeedHealIfExisting(item) {
    var st = APTIS.store;
    if (!st || typeof st.get !== "function" || typeof st.patchBranch !== "function") return;
    var errKey = "lab_speed_" + item.id;
    var existing = (st.get().errorGraph || {})[errKey];
    if (!existing) return;

    var next = Object.assign({}, existing);
    var curHeal = Number(next.heal) || 0;
    if (next.st === "bleeding") {
      next.st = "bandaged";
      next.heal = Math.max(1, curHeal + 1);
    } else if (next.st === "bandaged") {
      next.heal = curHeal + 1;
      if (next.heal >= 3) next.st = "healed";
    }
    next.ts = typeof st.todayDay === "function" ? st.todayDay() : Math.floor(Date.now() / 86400000);
    var patch = {};
    patch[errKey] = next;
    st.patchBranch("errorGraph", patch);

    if (APTIS.modules && APTIS.modules.hub) {
      if (typeof APTIS.modules.hub.renderGraveyard === "function") APTIS.modules.hub.renderGraveyard();
      if (typeof APTIS.modules.hub.renderAutopilotHero === "function") APTIS.modules.hub.renderAutopilotHero();
    }
  }

  function handleSpeedAnswer(host, chosenIdx, timedOut) {
    var sess = ui.speedSession;
    if (!sess || sess.finished || sess.answered) return;
    stopSpeedTimer();

    var item = sess.items[sess.idx];
    if (!item) return;

    var ok = !timedOut && chosenIdx === item.answer;
    var spent = SPEED_SECONDS - sess.timeLeft;
    sess.answered = { chosenIdx: chosenIdx, timedOut: !!timedOut, ok: ok, spent: spent };
    sess.records.push({
      item: item,
      chosenIdx: chosenIdx,
      timedOut: !!timedOut,
      ok: ok,
      spent: spent
    });

    reviewFsrsNode(item.grammarNodeId, ok ? 3 : 1);
    if (!ok) {
      recordSpeedErrorToStore(item, chosenIdx, timedOut);
    } else {
      advanceSpeedHealIfExisting(item);
    }
    renderSpeedGateMode(host);
  }

  function renderSpeedGateMode(host) {
    var all = getDrillsData().speedGateItems || [];
    if (!all.length) {
      host.innerHTML = '<div class="card"><p>Không có dữ liệu Speed Gate 30s.</p></div>';
      return;
    }
    if (!ui.speedSession) {
      startNewSpeedSession();
    }
    var sess = ui.speedSession;

    if (sess.finished) {
      stopSpeedTimer();
      var correctCount = sess.records.filter(function (r) { return r.ok; }).length;
      var totalSpent = sess.records.reduce(function (acc, r) { return acc + (r.spent || 0); }, 0);
      var avgSec = sess.records.length ? Math.round(totalSpent / sess.records.length) : 0;
      var wrongRecs = sess.records.filter(function (r) { return !r.ok; });

      var sumHtml = '<div class="card">';
      sumHtml += '<div class="card-header">';
      sumHtml += '<div><h3 class="card-title" style="font-size:16px;">⚡ Tổng kết phiên Speed Gate 30s</h3>';
      sumHtml += '<p class="card-subtitle">Trộn ngẫu nhiên 8 câu đa chủ điểm Aptis Core · Tốc độ trung bình ' + avgSec + " giây/câu</p></div>";
      sumHtml += '<span class="badge ' + (correctCount >= 6 ? "badge-green" : "badge-amber") + '" style="font-size:14px;">' + correctCount + " / " + sess.records.length + " câu đúng</span>";
      sumHtml += "</div>";

      if (!wrongRecs.length) {
        sumHtml += '<div class="explain-box" style="border-left-color:var(--success);background:var(--success-soft);color:#065f46;font-weight:700;">🏆 Xuất sắc! Bạn vượt qua 100% câu hỏi tốc độ cao mà không để lọt lỗi nào!</div>';
      } else {
        sumHtml += '<div class="trap-box">🩹 <strong>' + wrongRecs.length + ' câu sai / hết giờ</strong> đã được tự động lưu vào <strong>Sổ Lỗi (Mistake Graveyard)</strong> để bạn ôn vá tận gốc!</div>';
        sumHtml += '<div class="sg-summary-list">';
        wrongRecs.forEach(function (rec) {
          sumHtml += '<div style="padding:10px 12px;border:1px solid #fecaca;border-radius:9px;background:#fff;">';
          sumHtml += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:4px;">';
          sumHtml += '<span class="badge badge-blue">' + esc(rec.item.topic) + " · " + esc(rec.item.id) + "</span>";
          sumHtml += '<button type="button" class="linked-chip" data-lab-open-node="' + esc(rec.item.grammarNodeId) + '">🛠️ Vá nút ' + esc(rec.item.grammarNodeId) + "</button>";
          sumHtml += "</div>";
          sumHtml += '<div style="font-size:13.5px;font-weight:700;">' + esc(rec.item.stem) + "</div>";
          sumHtml += '<div style="font-size:12.5px;color:var(--success);margin-top:2px;">✓ Đáp án: <strong>' + esc(rec.item.options[rec.item.answer]) + "</strong></div>";
          sumHtml += '<div style="font-size:12px;color:var(--text-muted);margin-top:2px;">' + esc(rec.item.explain_vi) + "</div>";
          sumHtml += "</div>";
        });
        sumHtml += "</div>";
      }

      sumHtml += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">';
      sumHtml += '<button type="button" class="btn btn-primary btn-sm" data-sg-restart>⚡ Chơi phiên 8 câu mới</button>';
      if (wrongRecs.length) {
        sumHtml += '<button type="button" class="btn btn-sm" data-sg-goto-errors>🩹 Mở Sổ Lỗi ngay</button>';
      }
      sumHtml += "</div></div>";

      host.innerHTML = sumHtml;
      host.querySelectorAll("[data-lab-open-node]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          navigateToTheoryNode(btn.getAttribute("data-lab-open-node"));
        });
      });
      var restBtn = host.querySelector("[data-sg-restart]");
      if (restBtn) {
        restBtn.addEventListener("click", function () {
          startNewSpeedSession();
          renderSpeedGateMode(host);
        });
      }
      var errBtn = host.querySelector("[data-sg-goto-errors]");
      if (errBtn) {
        errBtn.addEventListener("click", function () {
          stopSpeedTimer();
          if (typeof global.switchTab === "function") global.switchTab("errors");
        });
      }
      return;
    }

    var item = sess.items[sess.idx];
    var ans = sess.answered;
    var pct = Math.round(((sess.idx + 1) / sess.items.length) * 100);
    var tCls = "sg-timer-pill" + (sess.timeLeft <= 5 ? " is-danger" : sess.timeLeft <= 10 ? " is-warn" : "");

    var html = '<div class="card">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">';
    html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
    html += '<span class="q-id">Câu ' + (sess.idx + 1) + " / " + sess.items.length + "</span>";
    html += '<span class="badge badge-purple">' + esc(item.topic) + "</span>";
    html += '<button type="button" class="linked-chip" data-lab-open-node="' + esc(item.grammarNodeId) + '">🗺️ ' + esc(item.grammarNodeId) + "</button>";
    html += "</div>";
    html += '<div style="display:flex;align-items:center;gap:8px;">';
    html += '<span id="sg-timer-badge" class="' + tCls + '">⏱️ ' + String(sess.timeLeft).padStart(2, "0") + "s</span>";
    html += '<button type="button" class="btn btn-xs" data-sg-restart>🎲 Đổi bộ 8 câu</button>';
    html += "</div>";
    html += "</div>";

    html += '<div class="progress-track" style="margin-bottom:12px;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>';
    html += '<p class="q-stem" style="font-size:15.5px;font-weight:700;">' + esc(item.stem) + "</p>";

    html += '<div class="opt-list">';
    (item.options || []).forEach(function (opt, oIdx) {
      var cls = "opt-btn";
      if (ans) {
        if (oIdx === item.answer) cls += " opt-correct";
        else if (ans.chosenIdx === oIdx) cls += " opt-wrong";
      }
      html += '<button type="button" class="' + cls + '" data-sg-opt="' + oIdx + '" ' + (ans ? "disabled" : "") + ">";
      html += '<span class="opt-letter">' + String.fromCharCode(65 + oIdx) + ".</span> <span>" + esc(opt) + "</span>";
      html += "</button>";
    });
    html += "</div>";

    if (ans) {
      if (ans.ok) {
        html += '<div class="explain-box" style="margin-top:12px;border-left-color:var(--success);background:var(--success-soft);color:#065f46;">';
        html += "<strong>✓ Chính xác (" + ans.spent + "s)!</strong> " + esc(item.explain_vi);
        html += "</div>";
      } else {
        html += '<div class="trap-box" style="margin-top:12px;border-left-color:var(--danger);background:var(--danger-soft);color:#991b1b;">';
        html += "<strong>" + (ans.timedOut ? "⏰ Hết 30 giây!" : "✕ Chưa đúng!") + "</strong> " + esc(item.explain_vi);
        html += '<div style="margin-top:5px;font-size:12px;font-weight:700;">🩹 Đã tự động ghi vào Sổ Lỗi (<code>lab_speed_' + esc(item.id) + "</code> → <code>gram:" + esc(item.grammarNodeId) + "</code>).</div>";
        html += "</div>";
      }
      var isLast = sess.idx >= sess.items.length - 1;
      html += '<div style="margin-top:12px;display:flex;justify-content:flex-end;">';
      html += '<button type="button" class="btn btn-primary btn-sm" data-sg-next>' + (isLast ? "📊 Xem tổng kết 8 câu →" : "Câu tiếp theo →") + "</button>";
      html += "</div>";
    }

    html += "</div>";
    host.innerHTML = html;

    host.querySelectorAll("[data-lab-open-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateToTheoryNode(btn.getAttribute("data-lab-open-node"));
      });
    });

    host.querySelectorAll("[data-sg-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleSpeedAnswer(host, parseInt(btn.getAttribute("data-sg-opt"), 10), false);
      });
    });

    var nextBtn = host.querySelector("[data-sg-next]");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (sess.idx >= sess.items.length - 1) {
          sess.finished = true;
        } else {
          sess.idx++;
          sess.timeLeft = SPEED_SECONDS;
          sess.answered = null;
        }
        renderSpeedGateMode(host);
      });
    }

    var restartBtn = host.querySelector("[data-sg-restart]");
    if (restartBtn) {
      restartBtn.addEventListener("click", function () {
        startNewSpeedSession();
        renderSpeedGateMode(host);
      });
    }

    if (!ans && !sess.finished) {
      startSpeedTimer(host);
    }
  }

  // ---------------- SUB-TAB 5 DOM INJECTION & MODULE WRAPPERS ----------------
  function syncLabPillActive(isActive) {
    var d = doc();
    if (!d) return;
    var root = d.getElementById(ROOT_ID);
    if (!root) return;
    root.querySelectorAll(".gram-subtabs [data-gram-subtab]").forEach(function (btn) {
      var isLabBtn = btn.getAttribute("data-gram-subtab") === TAB_ID;
      if (isActive) {
        btn.classList.toggle("active", isLabBtn);
      } else if (isLabBtn) {
        btn.classList.remove("active");
      }
    });
  }

  function ensureLabSubTabButton() {
    var d = doc();
    if (!d) return null;
    var root = d.getElementById(ROOT_ID);
    if (!root) return null;
    var bar = root.querySelector(".gram-subtabs");
    if (!bar) return null;

    if (!bar.dataset.labDelegated) {
      bar.dataset.labDelegated = "1";
      bar.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-gram-subtab]") : null;
        if (!btn) return;
        var sub = btn.getAttribute("data-gram-subtab");
        if (sub && sub !== TAB_ID) {
          ui.labOpen = false;
          stopSpeedTimer();
          syncLabPillActive(false);
        }
      });
    }

    var labBtn = bar.querySelector('[data-gram-subtab="' + TAB_ID + '"]');
    if (!labBtn) {
      ui.suppressObserver = true;
      labBtn = d.createElement("button");
      labBtn.type = "button";
      labBtn.className = "pill" + (ui.labOpen ? " active" : "");
      labBtn.setAttribute("data-gram-subtab", TAB_ID);
      labBtn.setAttribute("data-lab-subtab", "1");
      labBtn.textContent = "🧩 Thực hành (Lego · X-Ray · 30s)";
      labBtn.addEventListener("click", function () {
        openLab();
      });
      bar.appendChild(labBtn);
      ui.suppressObserver = false;
    }
    return labBtn;
  }

  function observeGrammarRoot() {
    var d = doc();
    if (!d || typeof global.MutationObserver !== "function" || ui.rootObserver) return;
    var root = d.getElementById(ROOT_ID);
    if (!root) return;

    ui.rootObserver = new global.MutationObserver(function () {
      if (ui.suppressObserver) return;
      if (root.querySelector(".gram-subtabs") && !root.querySelector('[data-gram-subtab="' + TAB_ID + '"]')) {
        ensureLabSubTabButton();
        if (ui.labOpen) {
          renderLabShell();
        }
      }
    });
    ui.rootObserver.observe(root, { childList: true });
  }

  function observeTabGrammar() {
    var d = doc();
    if (!d || typeof global.MutationObserver !== "function" || ui.tabObserver) return;
    var tabGram = d.getElementById("tab-grammar");
    if (!tabGram) return;

    ui.tabObserver = new global.MutationObserver(function () {
      if (!tabGram.classList.contains("active")) {
        stopSpeedTimer();
      }
    });
    ui.tabObserver.observe(tabGram, { attributes: true, attributeFilter: ["class"] });
  }

  function installGrammarHooks() {
    if (ui.hooksInstalled) return;
    var gram = APTIS.modules && APTIS.modules.grammar;
    if (!gram) return;
    ui.hooksInstalled = true;

    var origMount = gram.mount;
    var origOpenNode = gram.openNode;
    var origOpenSubTab = gram.openSubTab;
    var origRefresh = gram.refresh;

    if (typeof origMount === "function") {
      gram.mount = function () {
        var res = origMount.apply(this, arguments);
        ensureLabSubTabButton();
        observeGrammarRoot();
        observeTabGrammar();
        if (ui.labOpen) {
          renderLabShell();
        }
        return res;
      };
      gram.init = gram.mount;
    }

    if (typeof origOpenNode === "function") {
      gram.openNode = function () {
        ui.labOpen = false;
        stopSpeedTimer();
        var res = origOpenNode.apply(this, arguments);
        ensureLabSubTabButton();
        syncLabPillActive(false);
        return res;
      };
    }

    if (typeof origOpenSubTab === "function") {
      gram.openSubTab = function (tabId) {
        if (tabId === TAB_ID) {
          return openLab();
        }
        ui.labOpen = false;
        stopSpeedTimer();
        var res = origOpenSubTab.apply(this, arguments);
        ensureLabSubTabButton();
        syncLabPillActive(false);
        return res;
      };
    }

    if (typeof origRefresh === "function") {
      gram.refresh = function () {
        var res = origRefresh.apply(this, arguments);
        ensureLabSubTabButton();
        if (ui.labOpen) {
          renderLabShell();
        }
        return res;
      };
    }

    if (typeof global.switchTab === "function" && !global.switchTab.__glabWrapped) {
      var origSwitchTab = global.switchTab;
      var wrappedSwitchTab = function (tabName) {
        if (tabName !== "grammar") {
          stopSpeedTimer();
        }
        return origSwitchTab.apply(this, arguments);
      };
      wrappedSwitchTab.__glabWrapped = true;
      global.switchTab = wrappedSwitchTab;
    }
  }

  function openLab(mode) {
    injectStyles();
    installGrammarHooks();

    if (mode === "lego" || mode === "xray" || mode === "speed") {
      if (mode !== "speed") stopSpeedTimer();
      ui.mode = mode;
    }

    ui.labOpen = true;
    var d = doc();
    var tabGram = d && d.getElementById("tab-grammar");
    if (tabGram && !tabGram.classList.contains("active") && typeof global.switchTab === "function") {
      global.switchTab("grammar");
      if (tabGram.classList.contains("active")) {
        ensureLabSubTabButton();
        renderLabShell();
        return true;
      }
    }

    var root = d && d.getElementById(ROOT_ID);
    if (root && !root.querySelector(".gram-subtabs") && APTIS.modules.grammar && typeof APTIS.modules.grammar.mount === "function") {
      APTIS.modules.grammar.mount(root);
      return true;
    }

    ensureLabSubTabButton();
    observeGrammarRoot();
    observeTabGrammar();
    renderLabShell();
    return true;
  }

  function boot() {
    injectStyles();
    installGrammarHooks();
    ensureLabSubTabButton();
    observeGrammarRoot();
    observeTabGrammar();
  }

  APTIS.modules.grammarLab = {
    openLab: openLab,
    mount: boot,
    ensureButton: ensureLabSubTabButton,
    stopTimer: stopSpeedTimer,
    getState: function () {
      return {
        labOpen: ui.labOpen,
        mode: ui.mode,
        legoFilter: ui.legoFilter,
        legoIdx: ui.legoIdx,
        xrayIdx: ui.xrayIdx,
        speedTimerRunning: !!ui.speedTimerId
      };
    }
  };

  if (doc()) {
    if (doc().readyState === "loading") {
      doc().addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})(window);
