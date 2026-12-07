/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — UX Hub Controller
   IIFE Classic Script -> window.APTIS.modules.hub
   Manages:
     (A) Dual-Mode Controller (🌱 Xây Nền vs 🎯 Thực Chiến) & Safety Banners
     (B) Native <dialog id="diagnostic-dialog"> Controller (20-item X-Quang + ETA)
     (C) Daily Autopilot Hero (#foundation-overview-slot)
     (D) Quick-Win Listening Traps (#listening-traps-panel) & 4 Cause Taggers
     (E) Mistake Graveyard (#error-graveyard-root) & Deep Node Navigation
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.modules = APTIS.modules || {};

  var PRIMARY_FOUNDATION_TABS = ["overview", "playbook", "ipa", "grammar", "vocab", "listening", "errors"];
  var ALWAYS_HIDDEN_FOUNDATION_TABS = ["drills", "mindmap"];
  var COLLAPSIBLE_SKILL_TABS = ["core", "reading", "speaking", "writing"];

  var ui = {
    initialized: false,
    expandSkills: false,
    showCefrInFoundation: false,
    userTouchedListeningRate: false,
    autoSetFoundationRate: false,
    fileBannerDismissed: false,
    graveyardFilter: "all",
    graveyardGroupBy: "tab",
    observerAttached: false,
    diag: {
      step: 0,
      answers: {},
      noHeadphone: false,
      selectedRhythm: "target60",
      selectedTarget: "overall_b2",
      lastEval: null
    }
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getHubData() {
    return (APTIS.data && APTIS.data.hub) || {};
  }

  function getStore() {
    return APTIS.store || null;
  }

  function getState() {
    var st = getStore();
    return st ? st.get() : { userProfile: {}, srsCards: {}, errorGraph: {}, dailyAutopilot: {} };
  }

  function getProfile() {
    var s = getState();
    return s.userProfile || {};
  }

  function getMode() {
    return getProfile().mode === "exam" ? "exam" : "foundation";
  }

  function yesterdayIsoDate() {
    var d = new Date(Date.now() - 86400000);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function canonId(ns, raw) {
    if (APTIS.id && typeof APTIS.id.canon === "function") {
      return APTIS.id.canon(ns, raw);
    }
    var s = String(raw || "").trim();
    return s.indexOf(":") !== -1 ? s : ns + ":" + s;
  }

  function rawId(cid) {
    if (APTIS.id && typeof APTIS.id.raw === "function") {
      return APTIS.id.raw(cid);
    }
    var idx = String(cid || "").indexOf(":");
    return idx !== -1 ? String(cid).slice(idx + 1) : String(cid || "");
  }

  function nsOf(cid) {
    if (APTIS.id && typeof APTIS.id.ns === "function") {
      return APTIS.id.ns(cid);
    }
    var idx = String(cid || "").indexOf(":");
    return idx !== -1 ? String(cid).slice(0, idx).toLowerCase() : null;
  }

  function notifyToast(msg) {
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

  function switchToTab(tabName) {
    if (!global.document) return;
    var isDrillsAlias = tabName === "drills";
    var targetTab = isDrillsAlias ? "playbook" : tabName;
    var mode = getMode();
    if (mode === "foundation") {
      if (COLLAPSIBLE_SKILL_TABS.indexOf(targetTab) !== -1 && !ui.expandSkills) {
        ui.expandSkills = true;
        applyModeLayout();
      } else if (targetTab === "mindmap") {
        setMode("exam");
      }
    }

    if (typeof global.switchTab === "function") {
      global.switchTab(isDrillsAlias ? "drills" : targetTab);
    } else {
      global.document.querySelectorAll(".nav-tab").forEach(function (btn) {
        var active = btn.dataset.tab === targetTab;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      global.document.querySelectorAll("main > section").forEach(function (sec) {
        sec.classList.toggle("active", sec.id === "tab-" + targetTab);
      });
      if (isDrillsAlias && APTIS.modules && APTIS.modules.playbook && typeof APTIS.modules.playbook.openDrillsBridge === "function") {
        APTIS.modules.playbook.openDrillsBridge();
      }
    }
  }

  // Readable label lookup across IPA / Grammar / Vocab / Traps / Playbook v5.0
  function getNodeDisplayLabel(cid) {
    var ns = nsOf(cid);
    var r = rawId(cid);
    if (ns === "gram") {
      var gNodes = APTIS.data && APTIS.data.grammar && APTIS.data.grammar.nodes;
      if (Array.isArray(gNodes)) {
        for (var i = 0; i < gNodes.length; i++) {
          if (gNodes[i].id === r) {
            return r + " · " + gNodes[i].title_vi;
          }
        }
      }
      return "Ngữ pháp " + r;
    }
    if (ns === "ipa") {
      if (r === "cs_bridge" || r.indexOf("cs_") === 0) return "🌉 Nối âm Listening (Greenhouse ↔ Jungle)";
      var ipaData = APTIS.data && APTIS.data.ipa;
      if (ipaData) {
        var phs = ipaData.phonemes || [];
        for (var j = 0; j < phs.length; j++) {
          if (phs[j].id === r) return "Âm " + phs[j].ipa + (phs[j].examples && phs[j].examples[0] ? " (" + phs[j].examples[0].word + ")" : "");
        }
        var pairs = ipaData.minimalPairs || [];
        for (var k = 0; k < pairs.length; k++) {
          if (pairs[k].id === r) return "Cặp " + pairs[k].a.word + " vs " + pairs[k].b.word;
        }
      }
      return "IPA · " + r;
    }
    if (ns === "voc") {
      if (r === "a1_core") return "📚 Từ vựng lõi A1–B1";
      var vg = global.VOCAB_GRAPH_DATA && global.VOCAB_GRAPH_DATA.nodes;
      if (Array.isArray(vg)) {
        for (var v = 0; v < vg.length; v++) {
          if (vg[v].id === r) return (vg[v].word || vg[v].label) + " (" + (vg[v].band || "B2") + ")";
        }
      }
      var vData = APTIS.data && APTIS.data.vocab;
      if (vData) {
        var anchors = vData.anchorWords || [];
        for (var a = 0; a < anchors.length; a++) {
          if (anchors[a].id === r) return anchors[a].word + " (" + anchors[a].band + ")";
        }
        var hubs = vData.collocationHubs || [];
        for (var h = 0; h < hubs.length; h++) {
          if (hubs[h].id === r) return "Hub động từ: " + hubs[h].verb;
        }
        var confs = vData.confusables || [];
        for (var c = 0; c < confs.length; c++) {
          if (confs[c].id === r) return "Dễ nhầm: " + (confs[c].title_vi || confs[c].title || r);
        }
      }
      return "Từ vựng · " + r;
    }
    if (ns === "trap") {
      var m = r.match(/^L(\d+)/i);
      var idx = m ? parseInt(m[1], 10) - 1 : 0;
      var traps = global.DATA_AUDIT && global.DATA_AUDIT.listening_traps;
      if (Array.isArray(traps) && traps[idx]) {
        return traps[idx].trap;
      }
      return "Bẫy Listening " + r;
    }
    if (ns === "hack") {
      var eh = APTIS.data && APTIS.data.examHacks;
      if (eh) {
        var hacks = eh.tacticalHacks || [];
        for (var hi = 0; hi < hacks.length; hi++) {
          if (hacks[hi].id === r || hacks[hi].id === "hack_" + r) {
            return (hacks[hi].icon ? hacks[hi].icon + " " : "⚡ ") + hacks[hi].title;
          }
        }
        var mns = eh.mnemonics || [];
        for (var mi = 0; mi < mns.length; mi++) {
          if (mns[mi].id === r || mns[mi].id === "mn_" + r) {
            return "🎵 " + mns[mi].title;
          }
        }
      }
      return "⚡ Mẹo · " + r;
    }
    if (ns === "key") {
      var dk = APTIS.data && APTIS.data.digitizedKeys;
      if (dk) {
        var cts = dk.coreTriggers || [];
        for (var ci = 0; ci < cts.length; ci++) {
          if (cts[ci].id === cid || rawId(cts[ci].id) === r) {
            return "🔑 " + (cts[ci].trigger || cts[ci].ruleShort || r);
          }
        }
        var r2s = dk.r2Chains || [];
        for (var r2i = 0; r2i < r2s.length; r2i++) {
          if (r2s[r2i].id === cid || rawId(r2s[r2i].id) === r) {
            return "🔗 P2: " + r2s[r2i].title;
          }
        }
        var r3s = dk.r3Matrices || [];
        for (var r3i = 0; r3i < r3s.length; r3i++) {
          if (r3s[r3i].id === cid || rawId(r3s[r3i].id) === r) {
            return "🔍 P3: " + r3s[r3i].title;
          }
        }
        var r4s = dk.r4AnchorPairs || [];
        for (var r4i = 0; r4i < r4s.length; r4i++) {
          if (r4s[r4i].id === cid || rawId(r4s[r4i].id) === r) {
            return "🎯 P4: " + r4s[r4i].title;
          }
        }
        var lss = dk.listeningSignals || [];
        for (var lsi = 0; lsi < lss.length; lsi++) {
          if (lss[lsi].id === cid || rawId(lss[lsi].id) === r) {
            return "🎧 " + (lss[lsi].part || "Listening") + " · " + (lss[lsi].mnemonic || lss[lsi].question || r);
          }
        }
      }
      return "🔑 Key · " + r;
    }
    if (ns === "ckey") {
      var ckState = getState().customKeys;
      var decks = ckState && Array.isArray(ckState.decks) ? ckState.decks : [];
      for (var di = 0; di < decks.length; di++) {
        var dObj = decks[di];
        if (!dObj || !dObj.deckId) continue;
        if (r === dObj.deckId) return "📥 " + (dObj.title || r);
        var pref = dObj.deckId + "_";
        if (r.indexOf(pref) === 0) {
          var iid = r.slice(pref.length);
          var dItems = Array.isArray(dObj.items) ? dObj.items : [];
          for (var ii = 0; ii < dItems.length; ii++) {
            if (dItems[ii] && dItems[ii].iid === iid) {
              var qTxt = String(dItems[ii].q || dItems[ii].a || dObj.title || r);
              return "📥 " + (qTxt.length > 60 ? qTxt.slice(0, 57) + "…" : qTxt);
            }
          }
          return "📥 " + (dObj.title || r);
        }
      }
      return "📥 Custom Key · " + r;
    }
    if (ns === "form") {
      var sf = APTIS.data && APTIS.data.standardForms;
      var fParts = r.split(":");
      var formId = fParts[0];
      var tier = fParts[1] || "";
      if (sf) {
        var fList = sf.forms || [];
        for (var fi = 0; fi < fList.length; fi++) {
          if (fList[fi].id === formId) {
            return "📋 " + fList[fi].titleVi + (tier ? " (" + tier + ")" : "");
          }
        }
        var ideas = sf.ideaBank || [];
        for (var idi = 0; idi < ideas.length; idi++) {
          if (ideas[idi].id === formId) {
            return "💡 Ý: " + ideas[idi].titleVi;
          }
        }
      }
      return "📋 Form · " + r;
    }
    return cid;
  }

  // Deep navigation to IPA / Grammar / Vocab / Listening Traps / Playbook v5.0
  function navigateToNode(canonNodeId) {
    var cid = canonId("voc", canonNodeId);
    var ns = nsOf(cid);
    var r = rawId(cid);

    if (ns === "ipa") {
      switchToTab("ipa");
      var ipaMod = APTIS.modules && APTIS.modules.ipa;
      if (ipaMod) {
        if (typeof ipaMod.openNode === "function") {
          var okIpa = ipaMod.openNode(r);
          if (!okIpa && typeof ipaMod.mount === "function") ipaMod.mount();
        } else if (typeof ipaMod.mount === "function") {
          ipaMod.mount();
        }
      }
      if (global.scrollTo) global.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }

    if (ns === "gram") {
      switchToTab("grammar");
      var gramMod = APTIS.modules && APTIS.modules.grammar;
      if (gramMod) {
        if (typeof gramMod.openNode === "function") {
          var okGram = gramMod.openNode(r);
          if (!okGram && typeof gramMod.mount === "function") gramMod.mount();
        } else if (typeof gramMod.mount === "function") {
          gramMod.mount();
        }
      }
      if (global.scrollTo) global.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }

    if (ns === "voc") {
      switchToTab("vocab");
      var vocMod = APTIS.modules && APTIS.modules.vocab;
      if (vocMod) {
        if (typeof vocMod.openNode === "function") {
          vocMod.openNode(r);
        } else if (r === "a1_core" && typeof vocMod.setLens === "function") {
          vocMod.setLens("ladder");
        } else if (typeof vocMod.init === "function") {
          vocMod.init();
        }
      }
      if (global.scrollTo) global.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }

    if (ns === "trap") {
      switchToTab("listening");
      var panel = global.document && global.document.getElementById("listening-traps-panel");
      if (panel) {
        var det = panel.querySelector("details");
        if (det) det.open = true;
        if (typeof panel.scrollIntoView === "function") {
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
      return true;
    }

    if (ns === "frame") {
      if (r.indexOf("wr_") === 0) switchToTab("writing");
      else if (r.indexOf("sp_") === 0) switchToTab("speaking");
      else {
        switchToTab("grammar");
        if (APTIS.modules.grammar && typeof APTIS.modules.grammar.openSubTab === "function") {
          APTIS.modules.grammar.openSubTab("alchemy");
        }
      }
      return true;
    }

    if (ns === "hack" || ns === "key" || ns === "ckey" || ns === "form") {
      switchToTab("playbook");
      var pbMod = APTIS.modules && APTIS.modules.playbook;
      if (pbMod) {
        if (typeof pbMod.openItem === "function") {
          pbMod.openItem(cid);
        } else if (typeof pbMod.mount === "function") {
          pbMod.mount(global.document && global.document.getElementById("playbook-studio-root"));
        }
      }
      if (global.scrollTo) global.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }

    return false;
  }

  // =========================================================================
  // (A) DUAL-MODE CONTROLLER (🌱 Xây Nền vs 🎯 Thực Chiến) & SAFETY BANNERS
  // =========================================================================
  function renderFileHelperBanner() {
    var doc = global.document;
    var st = getStore();
    if (!doc || !st || !st.isFileProtocol || !st.isFileProtocol() || ui.fileBannerDismissed) return;

    var banner = doc.getElementById("file-helper-banner");
    if (!banner && doc.body) {
      banner = doc.createElement("div");
      banner.id = "file-helper-banner";
      banner.className = "file-helper-banner";
      var anchor = doc.getElementById("backup-nudge-bar") || doc.querySelector(".topbar");
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(banner, anchor.nextSibling);
      } else {
        doc.body.insertBefore(banner, doc.body.firstChild);
      }
    }
    if (!banner) return;
    banner.classList.add("is-visible");
    banner.innerHTML =
      '<div>' +
      '<strong>💡 Đang mở qua <code>file://</code>:</strong> Tiến độ vẫn tự lưu an toàn. Để dùng Micro ghi âm IPA/Speaking &amp; Web Audio chuẩn nhất, hãy chạy ' +
      '<span class="file-helper-code">start_aptis.bat</span> (Windows) hoặc <span class="file-helper-code">./start_aptis.sh</span> (macOS/Linux).' +
      "</div>" +
      '<button type="button" class="btn btn-xs" data-dismiss-file-helper>Đã hiểu</button>';

    var btn = banner.querySelector("[data-dismiss-file-helper]");
    if (btn) {
      btn.addEventListener("click", function () {
        ui.fileBannerDismissed = true;
        banner.classList.remove("is-visible");
      });
    }
  }

  function renderDualModeSwitch() {
    var doc = global.document;
    if (!doc) return;
    var mountEl = doc.getElementById("dual-mode-switch");
    if (!mountEl) {
      var topActions = doc.querySelector(".topbar-actions");
      if (!topActions) return;
      mountEl = doc.createElement("div");
      mountEl.id = "dual-mode-switch";
      topActions.insertBefore(mountEl, topActions.firstChild);
    }

    var mode = getMode();
    var hasExternalDiagBtn = !!doc.querySelector("#btn-open-diagnostic:not([data-hub-diag-btn])");

    mountEl.innerHTML =
      '<div class="dual-mode-switch" role="group" aria-label="Chế độ học Studio">' +
      '<button type="button" class="dual-mode-btn ' + (mode === "foundation" ? "active is-active" : "") + '" data-mode="foundation" aria-pressed="' + (mode === "foundation" ? "true" : "false") + '">🌱 Xây Nền</button>' +
      '<button type="button" class="dual-mode-btn ' + (mode === "exam" ? "active is-active" : "") + '" data-mode="exam" aria-pressed="' + (mode === "exam" ? "true" : "false") + '">🎯 Thực Chiến</button>' +
      "</div>" +
      (hasExternalDiagBtn
        ? ""
        : '<button type="button" class="topbar-btn topbar-btn-diag" id="btn-open-diagnostic" data-hub-diag-btn="1" style="margin-left:6px;">🩺 X-Quang 6p</button>');

    mountEl.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMode(btn.getAttribute("data-mode"));
      });
    });

    var diagBtn = doc.getElementById("btn-open-diagnostic");
    if (diagBtn && !diagBtn.dataset.hubBound) {
      diagBtn.dataset.hubBound = "1";
      diagBtn.addEventListener("click", function () {
        openDiagnostic();
      });
    }
  }

  function applyListeningFoundationSettings(mode) {
    var doc = global.document;
    if (!doc) return;
    var rateSel = doc.getElementById("tts-rate");
    if (rateSel) {
      if (!rateSel.querySelector('option[value="0.75"]')) {
        var opt = doc.createElement("option");
        opt.value = "0.75";
        opt.textContent = "0.75x (Chậm Xây Nền)";
        rateSel.insertBefore(opt, rateSel.firstChild);
      }
      if (!rateSel.dataset.hubRateWatched) {
        rateSel.dataset.hubRateWatched = "1";
        rateSel.addEventListener("change", function () {
          ui.userTouchedListeningRate = true;
          ui.autoSetFoundationRate = false;
        });
      }

      var mIdx = global.activeMock && typeof global.activeMock.listening === "number" ? global.activeMock.listening : 0;
      var lState = global.mockStates && global.mockStates.listening && global.mockStates.listening[mIdx];
      var isGraded = !!(lState && lState.graded);

      if (mode === "foundation" && !isGraded && !ui.userTouchedListeningRate) {
        rateSel.value = "0.75";
        ui.autoSetFoundationRate = true;
      } else if (mode === "exam" && ui.autoSetFoundationRate && !ui.userTouchedListeningRate) {
        rateSel.value = "1";
        ui.autoSetFoundationRate = false;
      }
    }

    var lTabContainer = doc.querySelector("#tab-listening .container");
    if (!lTabContainer) return;
    var helper = doc.getElementById("listening-foundation-nudge");
    var unlockBtn = doc.getElementById("listening-unlock-btn");
    var isUnlimited = !!(unlockBtn && unlockBtn.classList.contains("btn-primary"));

    if (mode === "foundation") {
      if (!helper) {
        helper = doc.createElement("div");
        helper.id = "listening-foundation-nudge";
        helper.className = "lfl-ratio-bar";
        helper.style.marginBottom = "12px";
        helper.style.marginTop = "0";
        var anchor = doc.getElementById("listening-traps-panel") || doc.getElementById("listening-part-1");
        if (anchor && anchor.parentNode === lTabContainer) {
          lTabContainer.insertBefore(helper, anchor);
        } else {
          lTabContainer.insertBefore(helper, lTabContainer.firstChild);
        }
      }
      helper.classList.remove("foundation-hidden");
      helper.innerHTML =
        '<div><strong>🌱 Chế độ Xây Nền:</strong> Tốc độ nghe mặc định <code>0.75x</code> giúp bắt âm cuối &amp; nối âm dễ hơn. ' +
        (isUnlimited
          ? '<span class="badge badge-green">✓ Đã mở tự luyện không giới hạn lượt</span>'
          : "Bạn có thể mở khóa lượt nghe không giới hạn để luyện Shadowing nhiều lần.") +
        "</div>" +
        (isUnlimited
          ? ""
          : '<button type="button" class="btn btn-primary btn-xs" data-hub-unlock-listen>🔓 Mở khóa lượt nghe (Tự luyện)</button>');

      var uAction = helper.querySelector("[data-hub-unlock-listen]");
      if (uAction && unlockBtn) {
        uAction.addEventListener("click", function () {
          unlockBtn.click();
          applyListeningFoundationSettings(getMode());
        });
      }
    } else if (helper) {
      helper.classList.add("foundation-hidden");
    }
  }

  function applyOverviewDisclosure(mode) {
    var doc = global.document;
    if (!doc) return;
    var tabOverview = doc.getElementById("tab-overview");
    if (!tabOverview) return;

    var cefrSummary = tabOverview.querySelector(".cefr-summary");
    var adminCard = doc.getElementById("admin-traps-card");
    var auditBody = doc.getElementById("audit-tbody");
    var auditCard = auditBody ? auditBody.closest(".card") : null;
    var deadlinesBody = doc.getElementById("deadlines-tbody");
    var deadlinesCard = deadlinesBody ? deadlinesBody.closest(".card") : null;
    var roadmapGrid = doc.getElementById("roadmap-grid");
    var roadmapCard = roadmapGrid ? roadmapGrid.closest(".card") : null;
    var cefrSliders = doc.getElementById("cefr-sliders");
    var cefrCard = cefrSliders ? cefrSliders.closest(".card") : null;

    var heavyCards = [adminCard, auditCard, deadlinesCard, roadmapCard];

    if (mode === "foundation") {
      heavyCards.forEach(function (el) {
        if (el) el.classList.add("foundation-hidden");
      });
      if (cefrSummary) cefrSummary.classList.toggle("foundation-hidden", !ui.showCefrInFoundation);
      if (cefrCard) cefrCard.classList.toggle("foundation-hidden", !ui.showCefrInFoundation);

      var toggleBar = doc.getElementById("foundation-cefr-toggle-bar");
      if (!toggleBar) {
        toggleBar = doc.createElement("div");
        toggleBar.id = "foundation-cefr-toggle-bar";
        toggleBar.style.cssText = "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;";
        var slot = doc.getElementById("foundation-overview-slot");
        if (slot && slot.parentNode) {
          slot.parentNode.insertBefore(toggleBar, slot.nextSibling);
        }
      }
      toggleBar.classList.remove("foundation-hidden");
      toggleBar.innerHTML =
        '<div style="font-size:12.5px;color:var(--text-muted);">' +
        "🌱 Đang ẩn bảng kiểm toán v28, cảnh báo phúc khảo 1.000.000đ &amp; lịch thi 2027 để giữ màn hình tập trung." +
        "</div>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-xs" data-toggle-cefr-preview>' +
        (ui.showCefrInFoundation ? "Thu gọn Máy tính điểm CEFR" : "📊 Xem Máy tính điểm CEFR B2") +
        "</button>" +
        '<button type="button" class="btn btn-xs" data-switch-exam-inline>🎯 Chuyển Thực Chiến (Full 12 Tabs)</button>' +
        "</div>";

      var cefrToggleBtn = toggleBar.querySelector("[data-toggle-cefr-preview]");
      if (cefrToggleBtn) {
        cefrToggleBtn.addEventListener("click", function () {
          ui.showCefrInFoundation = !ui.showCefrInFoundation;
          applyOverviewDisclosure("foundation");
        });
      }
      var examInlineBtn = toggleBar.querySelector("[data-switch-exam-inline]");
      if (examInlineBtn) {
        examInlineBtn.addEventListener("click", function () {
          setMode("exam");
        });
      }
    } else {
      heavyCards.forEach(function (el) {
        if (el) el.classList.remove("foundation-hidden");
      });
      if (cefrSummary) cefrSummary.classList.remove("foundation-hidden");
      if (cefrCard) cefrCard.classList.remove("foundation-hidden");
      var existingBar = doc.getElementById("foundation-cefr-toggle-bar");
      if (existingBar) existingBar.classList.add("foundation-hidden");
    }
  }

  function applyModeLayout() {
    var doc = global.document;
    if (!doc) return;
    var mode = getMode();
    doc.body.dataset.aptisMode = mode;

    // Update topbar segmented switch state
    doc.querySelectorAll("#dual-mode-switch [data-mode]").forEach(function (btn) {
      var active = btn.getAttribute("data-mode") === mode;
      btn.classList.toggle("active", active);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Update navigation tabs
    var nav = doc.querySelector(".nav-tabs");
    var activeTabEl = doc.querySelector(".nav-tab.active");
    var activeTabName = activeTabEl ? activeTabEl.dataset.tab : "overview";
    var activeHidden = false;

    doc.querySelectorAll(".nav-tab[data-tab]").forEach(function (btn) {
      var t = btn.dataset.tab;
      if (mode === "exam") {
        btn.classList.remove("foundation-hidden");
      } else {
        var hideAlways = ALWAYS_HIDDEN_FOUNDATION_TABS.indexOf(t) !== -1;
        var hideSkill = COLLAPSIBLE_SKILL_TABS.indexOf(t) !== -1 && !ui.expandSkills;
        var shouldHide = hideAlways || hideSkill;
        btn.classList.toggle("foundation-hidden", shouldHide);
        if (shouldHide && t === activeTabName) activeHidden = true;
      }
    });

    // Manage Foundation mode badge & quick expand button inside .nav-tabs
    if (nav) {
      var badgeChip = doc.getElementById("nav-foundation-chip");
      var expandBtn = doc.getElementById("nav-expand-skills-btn");

      if (mode === "foundation") {
        if (!expandBtn) {
          expandBtn = doc.createElement("button");
          expandBtn.type = "button";
          expandBtn.id = "nav-expand-skills-btn";
          expandBtn.className = "nav-tab";
          expandBtn.style.border = "1px dashed rgba(191,219,254,0.45)";
          expandBtn.addEventListener("click", function () {
            ui.expandSkills = !ui.expandSkills;
            applyModeLayout();
          });
          nav.appendChild(expandBtn);
        }
        expandBtn.classList.remove("foundation-hidden");
        expandBtn.textContent = ui.expandSkills ? "◀ Thu gọn 7 tab" : "+ Đề Core·R·S·W";

        if (!badgeChip) {
          badgeChip = doc.createElement("button");
          badgeChip.type = "button";
          badgeChip.id = "nav-foundation-chip";
          badgeChip.className = "nav-tab";
          badgeChip.style.marginLeft = "auto";
          badgeChip.style.background = "rgba(5, 150, 105, 0.25)";
          badgeChip.style.borderColor = "rgba(167, 243, 208, 0.45)";
          badgeChip.style.color = "#ecfdf5";
          badgeChip.addEventListener("click", function () {
            setMode("exam");
          });
          nav.appendChild(badgeChip);
        }
        badgeChip.classList.remove("foundation-hidden");
        badgeChip.textContent = "🌱 Xây Nền · Mở Thực Chiến 🎯";
      } else {
        if (expandBtn) expandBtn.classList.add("foundation-hidden");
        if (badgeChip) badgeChip.classList.add("foundation-hidden");
      }
    }

    if (activeHidden) {
      switchToTab("overview");
    }

    applyOverviewDisclosure(mode);
    applyListeningFoundationSettings(mode);

    if (typeof global.syncTopbarHeight === "function") {
      try { global.syncTopbarHeight(); } catch (e) {}
    }

    if (APTIS.modules && APTIS.modules.playbook && typeof APTIS.modules.playbook.onModeChange === "function") {
      try { APTIS.modules.playbook.onModeChange(mode); } catch (e) {}
    }
  }

  function setMode(nextMode) {
    var m = nextMode === "exam" ? "exam" : "foundation";
    var st = getStore();
    if (st) {
      st.patchBranch("userProfile", { mode: m });
    }
    applyModeLayout();
    renderAutopilotHero();
    notifyToast(m === "foundation" ? "Đã bật chế độ 🌱 Xây Nền (tập trung 7 trụ gốc)." : "Đã bật chế độ 🎯 Thực Chiến (đầy đủ 12 tabs B2–C1).");
  }

  // =========================================================================
  // (B) NATIVE <dialog id="diagnostic-dialog"> CONTROLLER
  // =========================================================================
  function ensureDiagnosticDialog() {
    var doc = global.document;
    if (!doc) return null;
    var dlg = doc.getElementById("diagnostic-dialog");
    if (!dlg) {
      dlg = doc.createElement("dialog");
      dlg.id = "diagnostic-dialog";
      doc.body.appendChild(dlg);
    }
    dlg.setAttribute("closedby", "any");
    dlg.setAttribute("aria-labelledby", "diag-dialog-title");
    dlg.removeAttribute("role");
    dlg.removeAttribute("aria-modal");

    if (!dlg.dataset.hubWired) {
      dlg.dataset.hubWired = "1";
      dlg.addEventListener("close", function () {
        dlg.returnValue = "";
        if (APTIS.audio && typeof APTIS.audio.stopAll === "function") {
          APTIS.audio.stopAll();
        }
      });

      // Fallback for Safari / browsers lacking <dialog closedby="any">
      if (!("closedBy" in global.HTMLDialogElement.prototype)) {
        var pressedOutside = false;
        var isOutside = function (e) {
          var r = dlg.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        dlg.addEventListener("pointerdown", function (e) {
          pressedOutside = isOutside(e);
        });
        dlg.addEventListener("pointerup", function (e) {
          if (pressedOutside && isOutside(e)) dlg.close("backdrop");
        });
      }
    }
    return dlg;
  }

  function renderDiagnosticDialog() {
    var dlg = ensureDiagnosticDialog();
    if (!dlg) return;
    var hub = getHubData();
    var items = hub.diagnosticItems || [];
    if (!items.length) return;

    var headerHtml =
      '<div class="diag-header">' +
      "<div>" +
      '<h1 id="diag-dialog-title" class="diag-title">🩺 X-Quang Mất Gốc 4 Trụ (6 phút · 20 câu)</h1>' +
      '<p class="diag-subtitle">Đo thật lỗ hổng IPA · Ngữ pháp · Từ vựng · Ghép câu — nếu chưa biết hãy bấm "❓ Chưa biết (Bỏ qua)" để không nhiễu kết quả.</p>' +
      "</div>" +
      '<button type="button" class="diag-close-btn" data-diag-close aria-label="Đóng X-Quang">✕</button>' +
      "</div>";

    if (ui.diag.step === "result") {
      renderDiagnosticResultView(dlg, headerHtml);
      return;
    }

    var idx = Math.max(0, Math.min(items.length - 1, Number(ui.diag.step) || 0));
    ui.diag.step = idx;
    var item = items[idx];
    var pillarNames = {
      ipa: "Trụ 1/4 · IPA & Nghe âm BrE",
      grammar: "Trụ 2/4 · Xương sống Ngữ pháp",
      vocab: "Trụ 3/4 · Từ vựng A1 → B2",
      output: "Trụ 4/4 · Đọc & Ghép câu Output"
    };
    var answeredCount = Object.keys(ui.diag.answers).length;
    var pct = Math.round(((idx + 1) / items.length) * 100);
    var curAns = ui.diag.answers[item.id];
    var letters = ["A", "B", "C", "D"];

    var bodyHtml = '<div class="diag-body">';
    bodyHtml +=
      '<div class="diag-progress-row">' +
      "<span>Câu " + (idx + 1) + " / " + items.length + " · Đã trả lời " + answeredCount + "/" + items.length + "</span>" +
      '<span class="badge badge-blue">' + esc(pillarNames[item.pillar] || item.pillar) + "</span>" +
      "</div>";
    bodyHtml += '<div class="progress-track" style="margin-bottom:12px;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>';

    // Quick step pills
    bodyHtml += '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:12px;">';
    items.forEach(function (it, i) {
      var hasA = ui.diag.answers[it.id] !== undefined;
      var style = i === idx
        ? "background:var(--primary);color:#fff;border-color:var(--primary);"
        : (hasA ? "background:var(--success-soft);color:#065f46;border-color:#a7f3d0;" : "");
      bodyHtml +=
        '<button type="button" class="btn btn-xs" style="min-width:28px;justify-content:center;' + style + '" data-diag-jump="' + i + '">' + (i + 1) + "</button>";
    });
    bodyHtml += "</div>";

    bodyHtml += '<div class="diag-question-card">';
    bodyHtml += '<span class="diag-pillar-badge">' + esc(pillarNames[item.pillar] || item.pillar) + " · Mức " + item.level_weight + "</span>";
    bodyHtml += '<p class="diag-prompt">' + esc(item.prompt_vi) + "</p>";

    if (item.audio_text) {
      bodyHtml +=
        '<div class="diag-audio-strip">' +
        '<button type="button" class="btn btn-primary btn-sm" data-diag-play>🔊 Nghe mẫu BrE</button>' +
        '<span id="diag-voice-badge" class="voice-badge is-system-gb">🎧 Sẵn sàng phát mẫu BrE</span>' +
        '<label style="font-size:12px;display:inline-flex;align-items:center;gap:5px;margin-left:auto;cursor:pointer;">' +
        '<input type="checkbox" data-diag-no-hp ' + (ui.diag.noHeadphone ? "checked" : "") + "> " +
        "<span>🔇 Chưa có tai nghe lúc này</span>" +
        "</label>" +
        "</div>";
    }

    bodyHtml += '<div class="diag-options">';
    (item.options || []).forEach(function (opt, oi) {
      var selected = curAns === oi;
      bodyHtml +=
        '<button type="button" class="diag-opt-btn ' + (selected ? "is-selected" : "") + '" data-diag-opt="' + oi + '">' +
        '<span class="opt-letter">' + (letters[oi] || oi + 1) + ".</span>" +
        "<span>" + esc(opt) + "</span>" +
        "</button>";
    });
    bodyHtml +=
      '<button type="button" class="diag-opt-btn is-unknown ' + (curAns === "unknown" ? "is-selected" : "") + '" data-diag-opt="unknown">' +
      "<span>❓ Chưa biết (Bỏ qua để đo thật)</span>" +
      "</button>";
    bodyHtml += "</div></div></div>";

    var footerHtml =
      '<div class="diag-footer">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      '<button type="button" class="btn btn-sm" data-diag-prev ' + (idx === 0 ? "disabled" : "") + ">← Câu trước</button>" +
      '<button type="button" class="btn btn-sm" data-diag-skip-exam>Bỏ qua → Vào thẳng Thực chiến B2</button>' +
      "</div>" +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      (idx < items.length - 1
        ? '<button type="button" class="btn btn-primary btn-sm" data-diag-next>Câu tiếp →</button>'
        : "") +
      '<button type="button" class="btn btn-success btn-sm" data-diag-finish>📊 Xem Bản đồ Nhiệt &amp; Lộ trình</button>' +
      "</div>" +
      "</div>";

    dlg.innerHTML = headerHtml + bodyHtml + footerHtml;

    // Bind events safely
    var bindClick = function (sel, fn) {
      var el = dlg.querySelector(sel);
      if (el) el.addEventListener("click", fn);
    };
    bindClick("[data-diag-close]", function () { dlg.close("close"); });
    dlg.querySelectorAll("[data-diag-jump]").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.diag.step = parseInt(b.getAttribute("data-diag-jump"), 10) || 0;
        renderDiagnosticDialog();
      });
    });

    bindClick("[data-diag-play]", function () {
      var badgeEl = dlg.querySelector("#diag-voice-badge");
      if (APTIS.audio && typeof APTIS.audio.playClip === "function") {
        APTIS.audio.playClip(item.clip_slug, item.audio_text, { rate: 0.92, badgeEl: badgeEl });
      } else if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
        APTIS.audio.speakBrE(item.audio_text, { rate: 0.92, badgeEl: badgeEl });
      }
    });

    var noHpBox = dlg.querySelector("[data-diag-no-hp]");
    if (noHpBox) {
      noHpBox.addEventListener("change", function () {
        ui.diag.noHeadphone = !!noHpBox.checked;
        if (ui.diag.noHeadphone && item.requires_audio && ui.diag.answers[item.id] === undefined) {
          ui.diag.answers[item.id] = "unknown";
        }
      });
    }

    dlg.querySelectorAll("[data-diag-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var val = btn.getAttribute("data-diag-opt");
        ui.diag.answers[item.id] = val === "unknown" ? "unknown" : parseInt(val, 10);
        if (idx < items.length - 1) {
          ui.diag.step = idx + 1;
        } else {
          ui.diag.step = "result";
        }
        renderDiagnosticDialog();
      });
    });

    bindClick("[data-diag-prev]", function () {
      ui.diag.step = Math.max(0, idx - 1);
      renderDiagnosticDialog();
    });
    bindClick("[data-diag-next]", function () {
      ui.diag.step = Math.min(items.length - 1, idx + 1);
      renderDiagnosticDialog();
    });
    bindClick("[data-diag-finish]", function () {
      ui.diag.step = "result";
      renderDiagnosticDialog();
    });
    bindClick("[data-diag-skip-exam]", function () {
      var st = getStore();
      if (st) {
        st.patchBranch("userProfile", { mode: "exam", onboardingDismissed: true });
      }
      dlg.close("skip");
      applyModeLayout();
      renderAutopilotHero();
    });
  }

  function renderDiagnosticResultView(dlg, headerHtml) {
    var hub = getHubData();
    var res = hub.evaluateDiagnostic(ui.diag.answers, { noHeadphone: ui.diag.noHeadphone });
    ui.diag.lastEval = res;

    var lvInfo = hub.etaModels.levels[res.cefrLevel] || hub.etaModels.levels.A1;
    if (!ui.diag.selectedRhythm || !hub.etaModels.rhythms[ui.diag.selectedRhythm]) {
      ui.diag.selectedRhythm = lvInfo.recommendedRhythm;
    }
    var plan = hub.computeEtaPlan(res.cefrLevel, ui.diag.selectedRhythm, ui.diag.selectedTarget);

    var pillarMeta = [
      { key: "ipa", label: "1. IPA & Nghe âm" },
      { key: "grammar", label: "2. Ngữ pháp gốc" },
      { key: "vocab", label: "3. Từ vựng A1–B2" },
      { key: "output", label: "4. Ghép câu Output" }
    ];

    var bodyHtml = '<div class="diag-body">';
    bodyHtml +=
      '<div class="card" style="background:var(--primary-soft);border-color:#bfdbfe;margin-bottom:14px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
      "<div>" +
      '<div style="font-size:11.5px;font-weight:800;text-transform:uppercase;color:var(--primary-dark);">Kết quả phân loại X-Quang</div>' +
      '<div style="font-size:18px;font-weight:800;color:var(--text);">' + esc(lvInfo.label) + " (" + res.overallPct + "%)</div>" +
      "</div>" +
      '<span class="badge ' + esc(lvInfo.badge) + '">' + (res.recommendedMode === "foundation" ? "🌱 Khuyên dùng: Xây Nền" : "🎯 Sẵn sàng Thực Chiến") + "</span>" +
      "</div>" +
      '<p style="margin:8px 0 0;font-size:13px;color:var(--text-muted);">' + esc(lvInfo.advice_vi) + "</p>" +
      "</div>";

    // 4-Pillar Heatmap
    bodyHtml += '<h2 style="font-size:14px;margin:0 0 8px;">🔥 Bản đồ Nhiệt 4 Trụ Nền Tảng</h2>';
    bodyHtml += '<div class="diag-heatmap-grid">';
    pillarMeta.forEach(function (pm) {
      var detail = res.pillarDetails[pm.key];
      var pct = res.pillars[pm.key];
      var skippedNote = pm.key === "ipa" && detail && detail.max === 0 ? " (Chưa có tai nghe)" : "";
      var cls = pct < 45 ? "is-weak" : pct < 75 ? "is-mid" : "is-strong";
      bodyHtml +=
        '<div class="diag-pillar-cell ' + cls + '">' +
        '<div class="diag-pillar-name">' + esc(pm.label) + "</div>" +
        '<div class="diag-pillar-score">' + pct + "%" + (pm.key === res.weakestPillar ? ' <span style="font-size:11px;">(Yếu nhất)</span>' : "") + "</div>" +
        '<div class="diag-pillar-bar"><div class="diag-pillar-fill" style="width:' + pct + '%;"></div></div>' +
        '<div style="font-size:11px;color:var(--text-muted);margin-top:5px;">' + (skippedNote || (pct < 45 ? "🔴 Cần vá gấp" : pct < 75 ? "🟡 Đang xây" : "🟢 Tốt")) + "</div>" +
        "</div>";
    });
    bodyHtml += "</div>";

    // Honest ETA Calculator
    bodyHtml += '<div class="card" style="margin-bottom:12px;">';
    bodyHtml += '<h2 style="font-size:14px;margin:0 0 8px;">⏱️ Máy Tính ETA Trung Thực (Chuẩn Cambridge GLH &amp; Aptis §257)</h2>';

    bodyHtml += '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:5px;">1) Chọn nhịp học hằng ngày của bạn:</div>';
    bodyHtml += '<div class="autopilot-rhythm-bar" style="margin-bottom:10px;">';
    ["floor20", "target60", "zero90"].forEach(function (rk) {
      var rObj = hub.etaModels.rhythms[rk];
      var active = ui.diag.selectedRhythm === rk;
      bodyHtml +=
        '<button type="button" class="rhythm-pill ' + (active ? "is-active active" : "") + '" data-eta-rhythm="' + rk + '">' +
        esc(rObj.label) +
        "</button>";
    });
    bodyHtml += "</div>";

    bodyHtml += '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:5px;">2) Chọn chuẩn đầu ra trường/cơ quan yêu cầu:</div>';
    bodyHtml += '<div class="autopilot-rhythm-bar" style="margin-bottom:10px;">';
    Object.keys(hub.aptisStrategy.targetModes).forEach(function (tk) {
      var tObj = hub.aptisStrategy.targetModes[tk];
      var active = ui.diag.selectedTarget === tk;
      bodyHtml +=
        '<button type="button" class="rhythm-pill ' + (active ? "is-active active" : "") + '" data-eta-target="' + tk + '">' +
        esc(tObj.label) +
        "</button>";
    });
    bodyHtml += "</div>";

    bodyHtml += '<div class="diag-eta-grid">';
    bodyHtml +=
      '<div class="diag-eta-card is-highlighted">' +
      '<div style="font-size:11.5px;font-weight:700;color:var(--text-muted);">Thời gian dự kiến chạm B2</div>' +
      '<div class="diag-eta-value">' + esc(plan.weeks.label) + "</div>" +
      '<div style="font-size:12px;color:var(--text-muted);">Tổng giờ ước tính cho ' + esc(res.cefrLevel) + ": <strong>" + lvInfo.totalHoursRange[0] + "–" + lvInfo.totalHoursRange[1] + " giờ</strong></div>" +
      "</div>";
    bodyHtml +=
      '<div class="diag-eta-card">' +
      '<div style="font-size:11.5px;font-weight:700;color:var(--text-muted);">Chiến thuật điểm Aptis B2</div>' +
      '<div class="diag-eta-value" style="font-size:15px;">' + esc(hub.aptisStrategy.formula) + "</div>" +
      '<div style="font-size:12px;color:var(--text-muted);">' + esc(plan.target.note_vi) + "</div>" +
      "</div>";
    bodyHtml += "</div>";

    if (plan.isFloorWarning) {
      bodyHtml +=
        '<div class="trap-box" style="margin-top:10px;">' +
        "<strong>⚠️ Cảnh báo trung thực:</strong> " + esc(plan.rhythm.desc_vi) +
        "</div>";
    } else {
      bodyHtml +=
        '<div class="explain-box" style="margin-top:10px;">' +
        "<strong>📌 Nhịp đã chọn:</strong> " + esc(plan.rhythm.desc_vi) +
        "</div>";
    }
    bodyHtml += "</div>";

    // Recommended first nodes
    bodyHtml += '<div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">🎯 Các nút mở khóa ưu tiên đầu tiên cho bạn:</div>';
    bodyHtml += '<div class="linked-list">';
    (res.frontierNodes || []).forEach(function (nid) {
      bodyHtml += '<span class="badge badge-blue">' + esc(getNodeDisplayLabel(nid)) + "</span>";
    });
    bodyHtml += "</div>";
    bodyHtml += "</div>";

    var footerHtml =
      '<div class="diag-footer">' +
      '<button type="button" class="btn btn-sm" data-diag-retake>↺ Làm lại X-Quang</button>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '<button type="button" class="btn btn-sm" data-diag-apply-exam>Vào thẳng 🎯 Thực Chiến B2</button>' +
      '<button type="button" class="btn btn-success btn-sm" data-diag-apply>🚀 Áp dụng lộ trình &amp; Bắt đầu</button>' +
      "</div>" +
      "</div>";

    dlg.innerHTML = headerHtml + bodyHtml + footerHtml;

    var bindResultClick = function (sel, fn) {
      var el = dlg.querySelector(sel);
      if (el) el.addEventListener("click", fn);
    };
    bindResultClick("[data-diag-close]", function () { dlg.close("close"); });
    dlg.querySelectorAll("[data-eta-rhythm]").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.diag.selectedRhythm = b.getAttribute("data-eta-rhythm");
        renderDiagnosticResultView(dlg, headerHtml);
      });
    });
    dlg.querySelectorAll("[data-eta-target]").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.diag.selectedTarget = b.getAttribute("data-eta-target");
        renderDiagnosticResultView(dlg, headerHtml);
      });
    });
    bindResultClick("[data-diag-retake]", function () {
      ui.diag.step = 0;
      ui.diag.answers = {};
      renderDiagnosticDialog();
    });
    var applyPlan = function (forcedMode) {
      var st = getStore();
      var chosenMode = forcedMode || res.recommendedMode;
      var rhythmObj = hub.etaModels.rhythms[ui.diag.selectedRhythm] || hub.etaModels.rhythms.target60;
      if (st) {
        st.patchBranch("userProfile", {
          mode: chosenMode,
          cefrLevel: res.cefrLevel,
          trackType: res.trackType,
          rhythm: rhythmObj.key,
          dailyBudgetMin: rhythmObj.dailyMin,
          examTarget: ui.diag.selectedTarget,
          onboardingDismissed: true,
          diagnostic: {
            completedAt: new Date().toISOString(),
            overallPct: res.overallPct,
            pillars: res.pillars,
            scaffoldLevel: res.scaffoldLevel,
            weakestPillar: res.weakestPillar,
            frontierNodes: res.frontierNodes,
            noHeadphone: res.noHeadphone
          }
        });
      }
      dlg.close("applied");
      applyModeLayout();
      renderAutopilotHero();
      switchToTab("overview");
      notifyToast("Đã lưu lộ trình " + res.cefrLevel + " và kích hoạt Daily Autopilot!");
    };
    bindResultClick("[data-diag-apply]", function () { applyPlan(null); });
    bindResultClick("[data-diag-apply-exam]", function () { applyPlan("exam"); });
  }

  function openDiagnostic(startFresh) {
    var dlg = ensureDiagnosticDialog();
    if (!dlg) return;
    if (startFresh) {
      ui.diag.step = 0;
      ui.diag.answers = {};
    } else if (ui.diag.step === "result" && !ui.diag.lastEval) {
      ui.diag.step = 0;
    }
    renderDiagnosticDialog();
    if (!dlg.open) {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    }
  }

  // =========================================================================
  // (C) DAILY AUTOPILOT HERO (#foundation-overview-slot)
  // =========================================================================
  function pickTodayIpaTarget() {
    var st = getState();
    var eg = st.errorGraph || {};
    var eKeys = Object.keys(eg);
    for (var i = 0; i < eKeys.length; i++) {
      var e = eg[eKeys[i]];
      if (e && e.st === "bleeding" && Array.isArray(e.nodes)) {
        for (var j = 0; j < e.nodes.length; j++) {
          if (nsOf(e.nodes[j]) === "ipa") return e.nodes[j];
        }
      }
    }
    var prof = getProfile();
    var front = prof.diagnostic && prof.diagnostic.frontierNodes;
    if (Array.isArray(front)) {
      for (var k = 0; k < front.length; k++) {
        if (nsOf(front[k]) === "ipa") return front[k];
      }
    }
    var phs = APTIS.data && APTIS.data.ipa && APTIS.data.ipa.phonemes;
    if (Array.isArray(phs) && APTIS.fsrs) {
      for (var p = 0; p < phs.length; p++) {
        var cid = canonId("ipa", phs[p].id);
        var fState = APTIS.fsrs.getState(cid);
        if (fState.status !== "mastered") return cid;
      }
    }
    return "ipa:p_schwa";
  }

  function pickTodayGrammarFrontier() {
    var st = getState();
    var eg = st.errorGraph || {};
    var eKeys = Object.keys(eg);
    for (var i = 0; i < eKeys.length; i++) {
      var e = eg[eKeys[i]];
      if (e && e.st === "bleeding" && Array.isArray(e.nodes)) {
        for (var j = 0; j < e.nodes.length; j++) {
          if (nsOf(e.nodes[j]) === "gram") return e.nodes[j];
        }
      }
    }
    var gNodes = APTIS.data && APTIS.data.grammar && APTIS.data.grammar.nodes;
    if (Array.isArray(gNodes) && APTIS.fsrs) {
      for (var k = 0; k < gNodes.length; k++) {
        var n = gNodes[k];
        var cid = canonId("gram", n.id);
        var fst = APTIS.fsrs.getState(cid);
        if (fst.status === "mastered") continue;
        var prereqsOk = (n.prereqs || []).every(function (pid) {
          return APTIS.fsrs.getState(canonId("gram", pid)).status === "mastered";
        });
        if (prereqsOk) return cid;
      }
      return canonId("gram", gNodes[0].id);
    }
    return "gram:G0-03";
  }

  function toggleAutopilotBlock(blockKey) {
    var st = getStore();
    if (!st) return;
    var cur = st.get();
    var today = st.todayIsoDate();
    var auto = Object.assign({ day: today, blocks: { ipa: 0, gram: 0, vocab: 0, output: 0 }, streak: 0, hist: {} }, cur.dailyAutopilot || {});
    var blocks = Object.assign({ ipa: 0, gram: 0, vocab: 0, output: 0 }, auto.blocks || {});
    var nextVal = blocks[blockKey] ? 0 : 1;
    blocks[blockKey] = nextVal;
    auto.blocks = blocks;

    var doneCount = ["ipa", "gram", "vocab", "output"].filter(function (k) { return !!blocks[k]; }).length;
    var hist = Object.assign({}, auto.hist || {});
    if (doneCount > 0) {
      var hadToday = !!hist[today];
      hist[today] = doneCount >= 4 ? 2 : 1;
      if (!hadToday) {
        var yest = yesterdayIsoDate();
        auto.streak = hist[yest] ? (Number(auto.streak) || 0) + 1 : Math.max(1, Number(auto.streak) || 0);
      }
    } else {
      delete hist[today];
    }
    auto.hist = hist;
    auto.day = today;

    // Update LFL vs Skill ratio tracker (5 min per completed block)
    var prof = cur.userProfile || {};
    var lfl = Object.assign({ day: today, lflMin: 0, skillMin: 0 }, prof.lflTracker || {});
    if (lfl.day !== today) lfl = { day: today, lflMin: 0, skillMin: 0 };
    var delta = nextVal ? 5 : -5;
    if (blockKey === "output") lfl.skillMin = Math.max(0, (lfl.skillMin || 0) + delta);
    else lfl.lflMin = Math.max(0, (lfl.lflMin || 0) + delta);

    st.patchBranch("dailyAutopilot", auto);
    st.patchBranch("userProfile", { lflTracker: lfl });
    renderAutopilotHero();
  }

  function countBleedingErrors() {
    var eg = getState().errorGraph || {};
    return Object.keys(eg).filter(function (k) {
      return eg[k] && eg[k].st === "bleeding";
    }).length;
  }

  function renderAutopilotHero() {
    var doc = global.document;
    if (!doc) return;
    var slot = doc.getElementById("foundation-overview-slot");
    if (!slot) return;

    var hub = getHubData();
    var state = getState();
    var prof = state.userProfile || {};
    var auto = state.dailyAutopilot || { blocks: {}, streak: 0 };
    var blocks = auto.blocks || {};
    var rhythmKey = prof.rhythm || "floor20";
    if (!hub.etaModels || !hub.etaModels.rhythms[rhythmKey]) rhythmKey = "floor20";
    var rhythmInfo = hub.etaModels ? hub.etaModels.rhythms[rhythmKey] : { label: "20p", vocabCap: 12, desc_vi: "" };

    var cefrLevel = prof.cefrLevel || (prof.diagnostic && prof.diagnostic.cefrLevel) || "A1";
    var hasDiag = !!(prof.diagnostic && prof.diagnostic.completedAt);
    var isFirstVisit = !hasDiag && !prof.onboardingDismissed;

    var ipaTarget = pickTodayIpaTarget();
    var gramTarget = pickTodayGrammarFrontier();
    var vocabCap = rhythmKey === "rescue5" ? 5 : 12;
    var dueVocab = APTIS.fsrs ? APTIS.fsrs.getDueNodes("voc:", vocabCap) : [];
    var bleedingCount = countBleedingErrors();

    var lflTracker = prof.lflTracker || { lflMin: 0, skillMin: 0 };
    var lflMin = Number(lflTracker.lflMin) || 0;
    var skillMin = Number(lflTracker.skillMin) || 0;
    var totalTrack = lflMin + skillMin;
    var lflPct = totalTrack > 0 ? Math.round((lflMin / totalTrack) * 100) : 25;
    var lflOver = totalTrack > 0 && lflPct > 30;

    var html = "";

    // First-visit diagnostic invitation (non-blocking, with instant skip to Exam B2)
    if (isFirstVisit) {
      html +=
        '<div class="card" style="background:linear-gradient(135deg,#eff6ff 0%,#ecfdf5 100%);border:1.5px solid #93c5fd;margin-bottom:14px;">' +
        '<div class="card-header" style="margin-bottom:8px;">' +
        "<div>" +
        '<h2 class="card-title">👋 Chào mừng đến Aptis ESOL Master Studio v4.0</h2>' +
        '<p class="card-subtitle">Thay vì làm bài thi 162 phút gây sốc ngày đầu, hãy quét X-Quang 6 phút (20 câu) để đo đúng 4 lỗ hổng gốc của bạn.</p>' +
        "</div>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-primary btn-sm" data-hero-open-diag>🩺 Bắt đầu X-Quang 6p</button>' +
        '<button type="button" class="btn btn-sm" data-hero-skip-exam>Bỏ qua → Vào thẳng Thực chiến B2</button>' +
        "</div>" +
        "</div>" +
        "</div>";
    }

    var plan = hub.computeEtaPlan
      ? hub.computeEtaPlan(hasDiag ? cefrLevel : "A1", rhythmKey === "rescue5" ? "floor20" : rhythmKey, prof.examTarget || "overall_b2")
      : null;

    html += '<section class="autopilot-hero" aria-label="Daily Autopilot hôm nay">';
    html += '<div class="autopilot-header">';
    html += "<div>";
    html += '<h2 class="autopilot-title">🧭 Nhiệm Vụ Hôm Nay · Daily Autopilot</h2>';
    html +=
      '<div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">' +
      (hasDiag
        ? "Trình độ X-Quang: <strong>" + esc(cefrLevel) + "</strong> · Lộ trình dự kiến: <strong>" + esc(plan ? plan.weeks.label : "16–24 tuần") + "</strong>"
        : "Chưa đo X-Quang · Đang hiển thị lộ trình gợi ý <strong>" + esc(cefrLevel) + "</strong>") +
      "</div>";
    html += "</div>";

    html += '<div class="autopilot-meta">';
    html += '<span class="autopilot-streak-badge">🔥 Chuỗi ' + (Number(auto.streak) || 0) + " ngày</span>";
    if (bleedingCount > 0) {
      html +=
        '<button type="button" class="badge badge-red" style="border:1px solid #fca5a5;cursor:pointer;" data-hero-goto-errors>🩹 ' +
        bleedingCount +
        " lỗi cần vá</button>";
    }
    html += '<button type="button" class="btn btn-xs" data-hero-open-diag>' + (hasDiag ? "🩺 Đo lại X-Quang" : "🩺 X-Quang 6p") + "</button>";
    html += "</div>";
    html += "</div>";

    // 3-Rhythm Selector
    html += '<div class="autopilot-rhythm-bar" role="group" aria-label="Chọn nhịp học hôm nay">';
    [
      { key: "floor20", label: "🌱 20p Streak Floor" },
      { key: "target60", label: "🎯 60–90p Target B2" },
      { key: "rescue5", label: "🚑 5p Cứu chuỗi ngày bận" }
    ].forEach(function (r) {
      html +=
        '<button type="button" class="rhythm-pill ' + (rhythmKey === r.key ? "is-active active" : "") + '" data-hero-rhythm="' + r.key + '" aria-pressed="' + (rhythmKey === r.key ? "true" : "false") + '">' +
        esc(r.label) +
        "</button>";
    });
    html += "</div>";

    if (rhythmKey === "floor20" || rhythmKey === "rescue5") {
      html +=
        '<div style="font-size:12px;color:#92400e;background:var(--warning-soft);border:1px solid #fde68a;border-radius:8px;padding:7px 11px;margin-bottom:12px;">' +
        "<strong>📌 Lưu ý trung thực:</strong> " + esc(rhythmInfo.desc_vi) +
        "</div>";
    }

    // 4 Today Tasks
    var taskDefs = [
      {
        block: "ipa",
        title: "1. IPA 5p · Tai & Khẩu hình BrE",
        sub: "Trọng tâm hôm nay: " + getNodeDisplayLabel(ipaTarget),
        btnText: "Đi tới bài học →",
        action: function () { navigateToNode(ipaTarget); }
      },
      {
        block: "gram",
        title: "2. 1 Nút Grammar Frontier",
        sub: "Mở khóa tiếp theo: " + getNodeDisplayLabel(gramTarget),
        btnText: "Đi tới bài học →",
        action: function () { navigateToNode(gramTarget); }
      },
      {
        block: "vocab",
        title: "3. Ôn thẻ FSRS ≤" + vocabCap + " thẻ",
        sub: dueVocab.length > 0
          ? "Có " + dueVocab.length + " thẻ đến hạn ôn (ưu tiên thẻ sắp quên / lỗi sai)"
          : "Mở Thang Từ Mỏ Neo A1 → B2 để nạp 5–8 từ mới",
        btnText: "Đi tới bài học →",
        action: function () {
          switchToTab("vocab");
          var vm = APTIS.modules && APTIS.modules.vocab;
          if (vm) {
            if (dueVocab.length > 0 && typeof vm.openNode === "function") {
              vm.openNode(dueVocab[0].rawId);
            } else if (typeof vm.setLens === "function") {
              vm.setLens("ladder");
            }
          }
        }
      },
      {
        block: "output",
        title: "4. Mini Output 1 câu / 30s",
        sub: getMode() === "foundation"
          ? "Lò Luyện Câu & Bảng ghép EPI (A1 → B2) không sợ bí từ"
          : "Thực hành nói/viết khung Aptis P1–P4 đúng đồng hồ",
        btnText: "Đi tới bài học →",
        extraHtml: getMode() === "exam"
          ? '<button type="button" class="btn btn-xs" data-hero-open-forms>📋 Xưởng Form</button>'
          : "",
        action: function () {
          if (getMode() === "foundation") {
            switchToTab("grammar");
            if (APTIS.modules.grammar && typeof APTIS.modules.grammar.openSubTab === "function") {
              APTIS.modules.grammar.openSubTab("alchemy");
            }
          } else {
            switchToTab("speaking");
          }
        }
      }
    ];

    html += '<div class="autopilot-tasks">';
    taskDefs.forEach(function (t) {
      var done = !!blocks[t.block];
      html +=
        '<div class="autopilot-task-row ' + (done ? "is-done" : "") + '">' +
        '<div class="autopilot-task-info">' +
        '<div class="autopilot-task-title">' + (done ? "✅ " : "") + esc(t.title) + "</div>" +
        '<div class="autopilot-task-sub">' + esc(t.sub) + "</div>" +
        "</div>" +
        '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-xs" data-hero-toggle="' + t.block + '">' + (done ? "Đã xong" : "Đánh dấu") + "</button>" +
        (t.extraHtml || "") +
        '<button type="button" class="btn btn-primary btn-xs" data-hero-goto="' + t.block + '">' + esc(t.btnText) + "</button>" +
        "</div>" +
        "</div>";
    });
    html += "</div>";

    // LFL <= 25-30% warning bar + Aptis strategy tip
    html +=
      '<div class="lfl-ratio-bar ' + (lflOver ? "is-over" : "") + '">' +
      "<span>" +
      (lflOver ? "⚠️ " : "⚖️ ") +
      "<strong>Tỷ trọng Lý thuyết (LFL ≤ 25–30%):</strong> " +
      (totalTrack > 0 ? "Hôm nay LFL " + lflPct + "% (" + lflMin + "p lý thuyết / " + skillMin + "p kỹ năng thật). " : "") +
      "Không trốn mãi trong IPA/Ngữ pháp/Flashcard — hãy dành ≥70% thời gian cho Nghe, Đọc &amp; Ghép câu Output!" +
      "</span>" +
      '<span class="badge badge-slate">Công thức B2: W40 + R38 + Core≥35 + L34 (17/25)</span>' +
      "</div>";

    html += "</section>";

    slot.innerHTML = html;

    // Bind events
    slot.querySelectorAll("[data-hero-open-diag]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openDiagnostic();
      });
    });
    var skipBtn = slot.querySelector("[data-hero-skip-exam]");
    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        var st = getStore();
        if (st) st.patchBranch("userProfile", { mode: "exam", onboardingDismissed: true });
        applyModeLayout();
        renderAutopilotHero();
      });
    }
    var errBtn = slot.querySelector("[data-hero-goto-errors]");
    if (errBtn) {
      errBtn.addEventListener("click", function () {
        switchToTab("errors");
      });
    }
    slot.querySelectorAll("[data-hero-rhythm]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var rKey = btn.getAttribute("data-hero-rhythm");
        var rObj = hub.etaModels && hub.etaModels.rhythms[rKey];
        var st = getStore();
        if (st && rObj) {
          st.patchBranch("userProfile", { rhythm: rKey, dailyBudgetMin: rObj.dailyMin });
        }
        renderAutopilotHero();
      });
    });
    slot.querySelectorAll("[data-hero-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toggleAutopilotBlock(btn.getAttribute("data-hero-toggle"));
      });
    });
    slot.querySelectorAll("[data-hero-open-forms]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchToTab("playbook");
        if (APTIS.modules && APTIS.modules.playbook && typeof APTIS.modules.playbook.openSubTab === "function") {
          APTIS.modules.playbook.openSubTab("forms");
        }
      });
    });
    slot.querySelectorAll("[data-hero-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var blk = btn.getAttribute("data-hero-goto");
        for (var i = 0; i < taskDefs.length; i++) {
          if (taskDefs[i].block === blk) {
            taskDefs[i].action();
            break;
          }
        }
      });
    });
  }

  // =========================================================================
  // (D) QUICK-WIN LISTENING TRAPS & ERROR CAPTURE + 4 CAUSE TAGGERS
  // =========================================================================
  function renderListeningTrapsPanel() {
    var doc = global.document;
    if (!doc) return;
    var panel = doc.getElementById("listening-traps-panel");
    if (!panel) {
      var lContainer = doc.querySelector("#tab-listening .container");
      if (!lContainer) return;
      panel = doc.createElement("div");
      panel.id = "listening-traps-panel";
      var part1 = doc.getElementById("listening-part-1");
      if (part1 && part1.parentNode === lContainer) {
        lContainer.insertBefore(panel, part1);
      } else {
        lContainer.appendChild(panel);
      }
    }

    var traps = global.DATA_AUDIT && global.DATA_AUDIT.listening_traps;
    if (!Array.isArray(traps) || !traps.length) {
      panel.innerHTML = "";
      return;
    }

    var html =
      '<details class="traps-accordion">' +
      "<summary>⚠️ 5 Bẫy Kinh Điển Phòng Thi Listening (§262 · Chỉ cần 17/25 câu = 34/50 B2 · Bấm để xem)</summary>" +
      '<div style="font-size:12px;color:#78350f;margin-top:6px;">' +
      "Chiến thuật nhanh cho người mất gốc: ăn trọn <strong>13 câu Part 1 + 4 câu Part 2 = 17/25 (đủ B2 ≥34/50)</strong> bằng cách né 5 bẫy dưới đây:" +
      "</div>" +
      '<div class="traps-grid">';

    traps.forEach(function (tr) {
      html +=
        '<div class="trap-item-card">' +
        '<div style="font-weight:800;color:#92400e;margin-bottom:4px;">' + esc(tr.trap) + "</div>" +
        '<div style="margin-bottom:4px;"><strong>Dấu hiệu:</strong> <code>' + esc(tr.signal) + "</code></div>" +
        '<div style="color:var(--text-muted);"><strong>Phá bẫy:</strong> ' + esc(tr.counter) + "</div>" +
        "</div>";
    });

    html += "</div></details>";
    panel.innerHTML = html;
  }

  function inferTrapNodeFromText(trapStr) {
    var s = String(trapStr || "").toLowerCase();
    if (/đổi ý|originally|however|actually|instead/.test(s)) return ["trap:L2"];
    if (/phủ định|not |unfortunately/.test(s)) return ["trap:L3"];
    if (/ngày|giờ|dời/.test(s)) return ["trap:L4"];
    if (/số|giá|pounds|tiền/.test(s)) return ["trap:L5"];
    return ["trap:L1"];
  }

  function advanceHealEntry(existing) {
    if (!existing) return null;
    var next = Object.assign({}, existing);
    var curHeal = Number(next.heal) || 0;
    if (next.st === "bleeding") {
      next.st = "bandaged";
      next.heal = Math.max(1, curHeal + 1);
    } else if (next.st === "bandaged") {
      next.heal = curHeal + 1;
      if (next.heal >= 3) next.st = "healed";
    }
    next.ts = getStore() ? getStore().todayDay() : Math.floor(Date.now() / 86400000);
    return next;
  }

  function onCoreGraded(coreMockIdx, coreItems, answers) {
    var st = getStore();
    if (!st) return;
    var hub = getHubData();
    var map = hub.ERROR_TOPIC_MAP || { grammar: {}, vocab: {} };
    var currentGraph = Object.assign({}, st.get().errorGraph || {});
    var ansMap = answers || {};
    var today = st.todayDay();
    var mIdx = Number(coreMockIdx) || 0;

    (coreItems || []).forEach(function (q) {
      if (!q || !q.id) return;
      var key = "core_" + mIdx + "_" + q.id;
      var picked = ansMap[q.id];
      var isCorrect = picked === q.answer;

      if (isCorrect) {
        if (currentGraph[key]) {
          currentGraph[key] = advanceHealEntry(currentGraph[key]);
        }
        return;
      }

      var section = q.section || (q.topic ? "grammar" : "vocabulary");
      var nodes = section === "grammar"
        ? (map.grammar && map.grammar[q.topic]) || ["gram:G0-02"]
        : (map.vocab && map.vocab[q.type]) || ["voc:a1_core"];

      var opts = q.options || [];
      var prev = currentGraph[key];
      currentGraph[key] = {
        id: key,
        tab: "core",
        mock: mIdx,
        qid: q.id,
        section: section,
        topic: q.topic || q.type || "Core",
        stem: String(q.stem || "").slice(0, 220),
        userAnswer: picked !== undefined && opts[picked] !== undefined ? String(opts[picked]) : "(Bỏ trống)",
        correctAnswer: opts[q.answer] !== undefined ? String(opts[q.answer]) : "",
        explain_vi: String(q.explain_vi || "").slice(0, 240),
        cause: section === "grammar" ? (q.topic === "Vietnamese Errors" ? "L1_TRAP" : "GRAMMAR_GAP") : "VOCAB_GAP",
        nodes: nodes.slice(),
        wrong: (prev ? Number(prev.wrong) || 0 : 0) + 1,
        heal: 0,
        st: "bleeding",
        ts: today
      };
    });

    st.patchBranch("errorGraph", currentGraph);
    renderGraveyard();
    renderAutopilotHero();
  }

  function flattenListeningItems(lData) {
    var list = [];
    if (!lData) return list;
    (lData.part1 || []).forEach(function (it) {
      list.push({
        id: it.id,
        part: 1,
        prompt: it.q,
        options: it.options || [],
        answer: it.answer,
        trap: it.trap || "",
        explain_vi: it.explain_vi || "",
        isStr: false
      });
    });
    var p2 = lData.part2 || {};
    (p2.speakers || []).forEach(function (sp) {
      list.push({
        id: sp.id,
        part: 2,
        prompt: (p2.title || "Part 2") + " · " + (sp.name || sp.id),
        options: p2.options || [],
        answer: sp.answer,
        trap: sp.trap || "",
        explain_vi: sp.explain_vi || "",
        isStr: false
      });
    });
    var p3 = lData.part3 || {};
    (p3.items || []).forEach(function (it) {
      list.push({
        id: it.id,
        part: 3,
        prompt: it.statement,
        options: ["Man", "Woman", "Both"],
        answer: String(it.answer || "").trim(),
        trap: it.trap || "",
        explain_vi: it.explain_vi || "",
        isStr: true
      });
    });
    (lData.part4 || []).forEach(function (mono) {
      (mono.questions || []).forEach(function (q) {
        list.push({
          id: q.id,
          part: 4,
          prompt: (mono.title ? mono.title + ": " : "") + q.q,
          options: q.options || [],
          answer: q.answer,
          trap: q.trap || "",
          explain_vi: q.explain_vi || "",
          isStr: false
        });
      });
    });
    return list;
  }

  function onListeningGraded(mockIdx, lData, answers) {
    var st = getStore();
    if (!st) return;
    var currentGraph = Object.assign({}, st.get().errorGraph || {});
    var ansMap = answers || {};
    var today = st.todayDay();
    var mIdx = Number(mockIdx) || 0;
    var items = flattenListeningItems(lData);

    items.forEach(function (item) {
      if (!item.id) return;
      var key = "lis_" + mIdx + "_" + item.id;
      var picked = ansMap[item.id];
      var isCorrect = picked === item.answer;

      if (isCorrect) {
        if (currentGraph[key]) {
          currentGraph[key] = advanceHealEntry(currentGraph[key]);
        }
        return;
      }

      var prev = currentGraph[key];
      var userAnsStr = "(Bỏ trống)";
      if (picked !== undefined && picked !== null) {
        userAnsStr = item.isStr ? String(picked) : (item.options[picked] !== undefined ? String(item.options[picked]) : String(picked));
      }
      var rightAnsStr = item.isStr ? String(item.answer) : (item.options[item.answer] !== undefined ? String(item.options[item.answer]) : String(item.answer));

      var defaultNodes = item.trap ? inferTrapNodeFromText(item.trap) : ["ipa:p_schwa"];
      currentGraph[key] = {
        id: key,
        tab: "listening",
        mock: mIdx,
        qid: item.id,
        part: item.part,
        topic: "Listening Part " + item.part,
        stem: String(item.prompt || "").slice(0, 220),
        userAnswer: userAnsStr,
        correctAnswer: rightAnsStr,
        explain_vi: String(item.explain_vi || "").slice(0, 240),
        cause: (prev && prev.cause) ? prev.cause : "untagged",
        nodes: (prev && Array.isArray(prev.nodes) && prev.nodes.length) ? prev.nodes : defaultNodes,
        wrong: (prev ? Number(prev.wrong) || 0 : 0) + 1,
        heal: 0,
        st: "bleeding",
        ts: today
      };
    });

    st.patchBranch("errorGraph", currentGraph);
    renderListeningCauseTaggers(mIdx, lData, ansMap, true);
    renderGraveyard();
    renderAutopilotHero();
  }

  function renderListeningCauseTaggers(mockIdx, lData, answers, isGraded) {
    var doc = global.document;
    if (!doc) return;

    var mIdx = typeof mockIdx === "number"
      ? mockIdx
      : (global.activeMock && typeof global.activeMock.listening === "number" ? global.activeMock.listening : 0);
    var lState = global.mockStates && global.mockStates.listening && global.mockStates.listening[mIdx];
    var graded = typeof isGraded === "boolean" ? isGraded : !!(lState && lState.graded);
    if (!graded) return;

    var hub = getHubData();
    var causeOpts = hub.LISTENING_CAUSE_OPTIONS || [];
    if (!causeOpts.length) return;

    var st = getStore();
    var errorGraph = st ? (st.get().errorGraph || {}) : {};
    var lTab = doc.getElementById("tab-listening");
    if (!lTab) return;

    lTab.querySelectorAll(".q-card.wrong").forEach(function (card) {
      var qidEl = card.querySelector("[data-l-pick], [data-l-str], [data-l-sel]");
      var qid = qidEl
        ? (qidEl.dataset.lPick || qidEl.dataset.lStr || qidEl.dataset.lSel)
        : "";
      if (!qid) {
        var badge = card.querySelector(".q-id");
        if (badge) qid = String(badge.textContent || "").split("·")[0].trim();
      }
      if (!qid) return;

      var errKey = "lis_" + mIdx + "_" + qid;
      var entry = errorGraph[errKey];
      var selectedCause = entry ? entry.cause : "untagged";

      var bar = card.querySelector(".listening-cause-bar");
      if (!bar) {
        bar = doc.createElement("div");
        bar.className = "listening-cause-bar";
        card.appendChild(bar);
      }

      bar.innerHTML =
        '<span style="font-size:11.5px;font-weight:700;color:var(--text-muted);">Gắn nguyên nhân (2 giây → Sổ Lỗi):</span>' +
        causeOpts.map(function (co) {
          var active = selectedCause === co.key;
          return (
            '<button type="button" class="cause-tag-btn ' + (active ? "is-selected" : "") + '" data-cause-key="' + esc(co.key) + '" data-cause-qid="' + esc(qid) + '">' +
            esc(co.label) +
            "</button>"
          );
        }).join("");

      bar.querySelectorAll("[data-cause-key]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var cKey = btn.getAttribute("data-cause-key");
          var optObj = null;
          for (var i = 0; i < causeOpts.length; i++) {
            if (causeOpts[i].key === cKey) { optObj = causeOpts[i]; break; }
          }
          if (!optObj || !st) return;

          var eg = Object.assign({}, st.get().errorGraph || {});
          var cur = eg[errKey] || {
            id: errKey,
            tab: "listening",
            mock: mIdx,
            qid: qid,
            topic: "Listening",
            stem: (card.querySelector(".q-stem") && card.querySelector(".q-stem").textContent) || qid,
            wrong: 1,
            heal: 0,
            st: "bleeding",
            ts: st.todayDay()
          };
          cur = Object.assign({}, cur, {
            cause: cKey,
            nodes: optObj.nodes.slice(),
            st: cur.st === "healed" ? "bleeding" : cur.st
          });
          eg[errKey] = cur;
          st.patchBranch("errorGraph", eg);

          bar.querySelectorAll("[data-cause-key]").forEach(function (b) {
            b.classList.toggle("is-selected", b.getAttribute("data-cause-key") === cKey);
          });
          renderGraveyard();
          renderAutopilotHero();
          notifyToast("Đã gắn '" + optObj.label + "' vào Sổ Lỗi!");
        });
      });
    });
  }

  function attachListeningMutationObserver() {
    if (ui.observerAttached || !global.document || typeof global.MutationObserver !== "function") return;
    var lTab = global.document.getElementById("tab-listening");
    if (!lTab) return;
    ui.observerAttached = true;

    var queued = false;
    var obs = new global.MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () {
        queued = false;
        var lTabNow = global.document.getElementById("tab-listening");
        if (!lTabNow) return;
        var needsTagging = false;
        var wrongs = lTabNow.querySelectorAll(".q-card.wrong");
        for (var i = 0; i < wrongs.length; i++) {
          if (!wrongs[i].querySelector(".listening-cause-bar")) {
            needsTagging = true;
            break;
          }
        }
        if (needsTagging) renderListeningCauseTaggers();
      }, 30);
    });

    ["listening-part-1", "listening-part-2", "listening-part-3", "listening-part-4"].forEach(function (id) {
      var el = global.document.getElementById(id);
      if (el) obs.observe(el, { childList: true });
    });
  }

  // =========================================================================
  // (E) MISTAKE GRAVEYARD (#error-graveyard-root)
  // =========================================================================
  function getCauseLabel(cause) {
    var map = {
      sound: "🔊 Âm/nối âm (IPA)",
      vocab: "📚 Từ mới",
      trap: "🪤 Bẫy đề Listening",
      speed: "⚡ Tốc độ / Connected Speech",
      L1_TRAP: "🇻🇳 Bẫy dịch Việt–Anh",
      GRAMMAR_GAP: "🧬 Hổng ngữ pháp",
      VOCAB_GAP: "📖 Hổng từ vựng Core",
      untagged: "❓ Chưa gắn tag nguyên nhân"
    };
    return map[cause] || cause || "Khác";
  }

  function getGroupName(entry, groupBy) {
    if (groupBy === "cause") {
      return getCauseLabel(entry.cause);
    }
    if (entry.tab === "listening") return "🎧 Tab 4 · Listening";
    if (entry.tab === "core" && entry.section === "vocabulary") return "📚 Tab 2 · Core Vocabulary";
    if (entry.tab === "core") return "🧬 Tab 2 · Core Grammar";
    return "📝 Nguồn khác";
  }

  function renderGraveyard() {
    var doc = global.document;
    if (!doc) return;
    var root = doc.getElementById("error-graveyard-root");
    if (!root) return;

    var st = getStore();
    var errorGraph = st ? (st.get().errorGraph || {}) : {};
    var entries = Object.keys(errorGraph).map(function (k) {
      var e = errorGraph[k];
      return Object.assign({ id: k }, e);
    });

    var counts = { bleeding: 0, bandaged: 0, healed: 0 };
    entries.forEach(function (e) {
      if (e.st === "healed") counts.healed++;
      else if (e.st === "bandaged") counts.bandaged++;
      else counts.bleeding++;
    });

    var html = '<div class="card">';
    html += '<div class="card-header" style="margin-bottom:10px;">';
    html += "<div>";
    html += '<h2 class="card-title">🩹 Sổ Lỗi Cá Nhân (Mistake Graveyard)</h2>';
    html += '<p class="card-subtitle">Mọi câu làm sai ở Core &amp; Listening tự động nối về nút IPA / Ngữ pháp / Từ vựng để vá tận gốc.</p>';
    html += "</div>";
    html += '<div class="graveyard-summary-bar" style="margin-bottom:0;">';
    html += '<span class="graveyard-stat-pill is-bleeding">🔴 Bleeding: ' + counts.bleeding + "</span>";
    html += '<span class="graveyard-stat-pill is-bandaged">🟡 Bandaged: ' + counts.bandaged + "</span>";
    html += '<span class="graveyard-stat-pill is-healed">🟢 Healed: ' + counts.healed + "</span>";
    html += "</div>";
    html += "</div>";

    // Filters + Grouping controls
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">';
    html += '<div class="pill-row" style="margin-bottom:0;">';
    [
      { k: "all", label: "Tất cả (" + entries.length + ")" },
      { k: "bleeding", label: "🔴 Bleeding (" + counts.bleeding + ")" },
      { k: "bandaged", label: "🟡 Bandaged (" + counts.bandaged + ")" },
      { k: "healed", label: "🟢 Healed (" + counts.healed + ")" }
    ].forEach(function (f) {
      html += '<button type="button" class="pill ' + (ui.graveyardFilter === f.k ? "active" : "") + '" data-gy-filter="' + f.k + '">' + esc(f.label) + "</button>";
    });
    html += "</div>";

    html += '<div class="mode-switch" role="group" aria-label="Nhóm Sổ Lỗi">';
    html += '<button type="button" class="mode-btn ' + (ui.graveyardGroupBy === "tab" ? "active" : "") + '" data-gy-group="tab">Nhóm theo Kỹ năng</button>';
    html += '<button type="button" class="mode-btn ' + (ui.graveyardGroupBy === "cause" ? "active" : "") + '" data-gy-group="cause">Nhóm theo Nguyên nhân</button>';
    html += "</div>";
    html += "</div>";
    html += "</div>";

    // Filter and sort entries
    var filtered = entries.filter(function (e) {
      if (ui.graveyardFilter === "all") return true;
      return (e.st || "bleeding") === ui.graveyardFilter;
    });

    var stateOrder = { bleeding: 0, bandaged: 1, healed: 2 };
    filtered.sort(function (a, b) {
      var sa = stateOrder[a.st] !== undefined ? stateOrder[a.st] : 0;
      var sb = stateOrder[b.st] !== undefined ? stateOrder[b.st] : 0;
      if (sa !== sb) return sa - sb;
      return (Number(b.wrong) || 1) - (Number(a.wrong) || 1);
    });

    if (!filtered.length) {
      html +=
        '<div class="card" style="text-align:center;padding:28px 18px;">' +
        '<div style="font-size:28px;margin-bottom:6px;">✨</div>' +
        '<div style="font-weight:800;font-size:15px;margin-bottom:4px;">' +
        (entries.length === 0
          ? "Chưa có lỗi sai nào được ghi nhận!"
          : "Không có lỗi nào trong bộ lọc này.") +
        "</div>" +
        '<div style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">' +
        "Khi bạn nộp bài ở Tab Core hoặc Listening (và gắn 4 nút nguyên nhân), mọi câu sai sẽ tự động xuất hiện ở đây kèm nút Vá gốc ngay." +
        "</div>" +
        '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-primary btn-sm" data-gy-goto="listening">🎧 Mở Listening</button>' +
        '<button type="button" class="btn btn-sm" data-gy-goto="core">📝 Mở Core G&amp;V</button>' +
        "</div>" +
        "</div>";
      root.innerHTML = html;
      bindGraveyardEvents(root);
      return;
    }

    // Group entries
    var groups = {};
    var groupOrder = [];
    filtered.forEach(function (e) {
      var gName = getGroupName(e, ui.graveyardGroupBy);
      if (!groups[gName]) {
        groups[gName] = [];
        groupOrder.push(gName);
      }
      groups[gName].push(e);
    });

    groupOrder.forEach(function (gName) {
      var list = groups[gName];
      html += '<div class="card">';
      html +=
        '<div class="card-header" style="margin-bottom:10px;">' +
        '<h3 class="card-title" style="font-size:15px;">' + esc(gName) + "</h3>" +
        '<span class="badge badge-slate">' + list.length + " lỗi</span>" +
        "</div>";

      list.forEach(function (e) {
        var stCls = e.st === "healed" ? "is-healed" : e.st === "bandaged" ? "is-bandaged" : "is-bleeding";
        var stLabel = e.st === "healed" ? "🟢 Healed" : e.st === "bandaged" ? "🟡 Bandaged" : "🔴 Bleeding";
        var badgeCls = e.st === "healed" ? "badge-green" : e.st === "bandaged" ? "badge-amber" : "badge-red";
        var mockNum = (Number(e.mock) || 0) + 1;

        html += '<div class="graveyard-card ' + stCls + '" data-gy-id="' + esc(e.id) + '">';
        html += '<div class="q-head">';
        html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
        html += '<span class="badge ' + badgeCls + '">' + stLabel + "</span>";
        html += '<span class="q-id">Đề ' + mockNum + " · " + esc(e.qid) + "</span>";
        html += '<span class="badge badge-blue">' + esc(e.topic || "") + "</span>";
        html += '<span class="badge badge-slate">' + esc(getCauseLabel(e.cause)) + "</span>";
        html += "</div>";
        html += '<span style="font-size:11.5px;color:var(--text-muted);font-weight:700;">Sai ' + (Number(e.wrong) || 1) + " lần</span>";
        html += "</div>";

        html += '<p style="margin:4px 0 6px;font-weight:600;font-size:14px;">' + esc(e.stem || "(Câu hỏi)") + "</p>";
        if (e.userAnswer || e.correctAnswer) {
          html +=
            '<div style="font-size:12.5px;margin-bottom:6px;">' +
            (e.userAnswer ? '<span style="color:var(--danger);margin-right:10px;">✕ Bạn chọn: <strong>' + esc(e.userAnswer) + "</strong></span>" : "") +
            (e.correctAnswer ? '<span style="color:var(--success);">✓ Đáp án đúng: <strong>' + esc(e.correctAnswer) + "</strong></span>" : "") +
            "</div>";
        }
        if (e.explain_vi) {
          html += '<div class="explain-box" style="margin-top:4px;margin-bottom:8px;">' + esc(e.explain_vi) + "</div>";
        }

        // Canonical node links + action buttons
        html += '<div class="graveyard-actions">';
        (e.nodes || []).forEach(function (nid) {
          html +=
            '<button type="button" class="btn btn-primary btn-xs" data-gy-fix-node="' + esc(nid) + '">' +
            "🛠️ Vá gốc ngay: " + esc(getNodeDisplayLabel(nid)) +
            "</button>";
        });

        if (e.st === "bleeding") {
          html += '<button type="button" class="btn btn-xs" data-gy-heal="' + esc(e.id) + '">✓ Đã hiểu → Băng bó (Bandaged)</button>';
        } else if (e.st === "bandaged") {
          html += '<button type="button" class="btn btn-success btn-xs" data-gy-heal="' + esc(e.id) + '">✓ Đã hiểu → Chữa lành (Healed)</button>';
        } else {
          html += '<button type="button" class="btn btn-xs" data-gy-reopen="' + esc(e.id) + '">↺ Ôn lại (Bleeding)</button>';
        }
        html += "</div>";
        html += "</div>";
      });

      html += "</div>";
    });

    root.innerHTML = html;
    bindGraveyardEvents(root);
  }

  function bindGraveyardEvents(root) {
    root.querySelectorAll("[data-gy-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.graveyardFilter = btn.getAttribute("data-gy-filter");
        renderGraveyard();
      });
    });
    root.querySelectorAll("[data-gy-group]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.graveyardGroupBy = btn.getAttribute("data-gy-group");
        renderGraveyard();
      });
    });
    root.querySelectorAll("[data-gy-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchToTab(btn.getAttribute("data-gy-goto"));
      });
    });
    root.querySelectorAll("[data-gy-fix-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateToNode(btn.getAttribute("data-gy-fix-node"));
      });
    });
    root.querySelectorAll("[data-gy-heal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-gy-heal");
        var st = getStore();
        if (!st) return;
        var eg = Object.assign({}, st.get().errorGraph || {});
        var entry = eg[id];
        if (!entry) return;
        var next = Object.assign({}, entry);
        if (next.st === "bleeding") {
          next.st = "bandaged";
          next.heal = 1;
        } else {
          next.st = "healed";
          next.heal = 3;
          if (APTIS.fsrs && Array.isArray(next.nodes)) {
            next.nodes.forEach(function (nid) {
              if (nsOf(nid) !== "trap") {
                try { APTIS.fsrs.review(nid, 3); } catch (e) {}
              }
            });
          }
        }
        next.ts = st.todayDay();
        eg[id] = next;
        st.patchBranch("errorGraph", eg);
        renderGraveyard();
        renderAutopilotHero();
        notifyToast(next.st === "healed" ? "🟢 Đã chữa lành lỗi thành công!" : "🟡 Đã băng bó lỗi — ôn lại 1 lần nữa để Healed hẳn.");
      });
    });
    root.querySelectorAll("[data-gy-reopen]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-gy-reopen");
        var st = getStore();
        if (!st) return;
        var eg = Object.assign({}, st.get().errorGraph || {});
        if (!eg[id]) return;
        eg[id] = Object.assign({}, eg[id], { st: "bleeding", heal: 0, ts: st.todayDay() });
        st.patchBranch("errorGraph", eg);
        renderGraveyard();
        renderAutopilotHero();
      });
    });
  }

  // =========================================================================
  // BOOTSTRAP & PUBLIC API
  // =========================================================================
  function refresh() {
    renderDualModeSwitch();
    renderFileHelperBanner();
    var st = getStore();
    if (st && typeof st.renderBackupNudge === "function") {
      st.renderBackupNudge(false);
    }
    applyModeLayout();
    renderAutopilotHero();
    renderListeningTrapsPanel();
    renderListeningCauseTaggers();
    renderGraveyard();
  }

  function init() {
    if (ui.initialized) {
      refresh();
      return;
    }
    ui.initialized = true;

    var st = getStore();
    if (st) {
      var prevQuotaCb = st.onQuotaExceeded;
      st.onQuotaExceeded = function (err) {
        if (typeof prevQuotaCb === "function") prevQuotaCb(err);
        notifyToast("⚠️ Bộ nhớ đầy (QuotaExceededError)! Hãy bấm Xuất JSON ngay.");
      };
    }

    if (global.addEventListener) {
      global.addEventListener("aptis:quota-exceeded", function () {
        if (st && typeof st.renderBackupNudge === "function") st.renderBackupNudge(true);
      });
    }

    attachListeningMutationObserver();
    refresh();
  }

  APTIS.modules.hub = {
    init: init,
    mount: init,
    refresh: refresh,
    setMode: setMode,
    getMode: getMode,
    openDiagnostic: openDiagnostic,
    navigateToNode: navigateToNode,
    onCoreGraded: onCoreGraded,
    onListeningGraded: onListeningGraded,
    renderListeningCauseTaggers: renderListeningCauseTaggers,
    renderListeningTrapsPanel: renderListeningTrapsPanel,
    renderGraveyard: renderGraveyard,
    renderAutopilotHero: renderAutopilotHero
  };

  if (global.document) {
    var autoBoot = function () {
      try { init(); } catch (e) {}
    };
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", autoBoot);
    } else {
      autoBoot();
    }
  }
})(window);
