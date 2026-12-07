/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — Grammar Foundation Studio
   IIFE Classic Script -> window.APTIS.modules.grammar
   Mounts into #grammar-studio-root with 4 sub-tabs:
     1. 🗺️ Đồ Thị Tiên Quyết (36 Nút DAG, <=17 nút/viewport, Fog-of-War, Micro-Check 2/2)
     2. ⏱️ Lưới Thì 2D (6 Thì Mất Gốc <-> 12 Thì + Timeline SVG + 3 Contrast Lenses)
     3. ⚗️ Lò Luyện Câu (5 Chuỗi Sentence Alchemy A1->B2 + EPI Substitution Table 4 cấp Fading)
     4. 🩺 Phẫu Thuật 12 Bẫy Việt–Anh & 4 Cây Quyết Định 3 Giây
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.modules = APTIS.modules || {};
  APTIS.data = APTIS.data || {};

  var ROOT_ID = "grammar-studio-root";

  // Module runtime state
  var ui = {
    mounted: false,
    rootEl: null,
    subTab: "dag", // 'dag' | 'tenses' | 'alchemy' | 'surgery'
    dagFilter: "t0_t1", // 't0_t1' | 't0' | 't1' | 't2' | 't3' | 'frontier_due'
    selectedNodeId: "G0-01",
    blindfold: false,
    revealedIds: {},
    // Per-node micro-check state: { [nodeId]: { answers: [null, null], submitted: false, passed: false } }
    checkSessions: {},
    // Sub-tab 2: Tenses
    core6Only: true,
    selectedTenseId: "present_simple",
    activeContrastId: "contrast_past_vs_pres_perf",
    // Sub-tab 3: Alchemy & EPI
    activeChainId: "alc_sp1_are",
    alchemyLevelIdx: 0, // 0=A1, 1=A2, 2=B1, 3=B2
    epiSelections: {}, // { [chainId]: [idx0, idx1, idx2] }
    fadingLevel: 0, // 0=Full EN+VI, 1=EN only, 2=Cue keywords, 3=Hidden recall
    epiRecallRevealed: false,
    // Sub-tab 4: Steppers & Surgeries
    activeStepperId: "step_verb_patterns",
    stepperHistory: [], // array of { stepId, choiceLabel }
    stepperCurrentId: null,
    stepperResult: null,
    // { [surgId]: { clickedIdx: number|null, chosenOpt: number|null, solved: boolean } }
    surgeryState: {},
    graphCanvas: null,
    lastVoiceTier: null
  };

  // ---------------- HELPERS ----------------
  function getGrammarData() {
    return APTIS.data && APTIS.data.grammar ? APTIS.data.grammar : null;
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function rawNodeId(id) {
    if (APTIS.id && typeof APTIS.id.raw === "function") {
      return APTIS.id.raw(id);
    }
    return String(id == null ? "" : id).replace(/^gram:/i, "").trim();
  }

  function canonNodeId(id) {
    if (APTIS.id && typeof APTIS.id.canon === "function") {
      return APTIS.id.canon("gram", id);
    }
    var r = rawNodeId(id);
    return r ? "gram:" + r : "";
  }

  function findNode(rawId) {
    var data = getGrammarData();
    if (!data || !Array.isArray(data.nodes)) return null;
    var r = rawNodeId(rawId);
    for (var i = 0; i < data.nodes.length; i++) {
      if (data.nodes[i].id === r) return data.nodes[i];
    }
    return null;
  }

  function getStoreSafe() {
    return APTIS.store && typeof APTIS.store.get === "function" ? APTIS.store.get() : null;
  }

  function getSavedSurgeries() {
    var st = getStoreSafe();
    var prof = st && st.userProfile;
    return prof && prof.grammarRepairedSurgeries && typeof prof.grammarRepairedSurgeries === "object"
      ? prof.grammarRepairedSurgeries
      : {};
  }

  function saveRepairedSurgery(surgId) {
    if (!APTIS.store || typeof APTIS.store.patchBranch !== "function") return;
    var cur = Object.assign({}, getSavedSurgeries());
    cur[surgId] = true;
    APTIS.store.patchBranch("userProfile", { grammarRepairedSurgeries: cur });
  }

  function bumpAutopilot(blockKey, isLfl, minutes) {
    if (!APTIS.store || typeof APTIS.store.get !== "function") return;
    var st = APTIS.store.get();
    var today = APTIS.store.todayIsoDate ? APTIS.store.todayIsoDate() : new Date().toISOString().slice(0, 10);
    var auto = Object.assign({ day: today, blocks: { ipa: 0, gram: 0, vocab: 0, output: 0 }, streak: 0, hist: {} }, st.dailyAutopilot || {});
    if (auto.day !== today) {
      auto.day = today;
      auto.blocks = { ipa: 0, gram: 0, vocab: 0, output: 0 };
    }
    auto.blocks = Object.assign({ ipa: 0, gram: 0, vocab: 0, output: 0 }, auto.blocks);
    auto.blocks[blockKey] = (Number(auto.blocks[blockKey]) || 0) + 1;
    auto.hist = Object.assign({}, auto.hist);
    auto.hist[today] = Object.assign({}, auto.blocks);
    APTIS.store.patchBranch("dailyAutopilot", auto);

    var prof = st.userProfile || {};
    var lfl = Object.assign({ day: today, lflMin: 0, skillMin: 0 }, prof.lflTracker || {});
    if (lfl.day !== today) lfl = { day: today, lflMin: 0, skillMin: 0 };
    if (isLfl) {
      lfl.lflMin += minutes || 3;
    } else {
      lfl.skillMin += minutes || 3;
    }
    APTIS.store.patchBranch("userProfile", { lflTracker: lfl });
  }

  function showToast(msg) {
    if (typeof global.showToast === "function") {
      global.showToast(msg);
    }
  }

  function speakText(text, badgeSelector) {
    if (!text) return;
    var badgeEl = ui.rootEl && badgeSelector ? ui.rootEl.querySelector(badgeSelector) : null;
    if (APTIS.audio && typeof APTIS.audio.speakBrE === "function") {
      APTIS.audio.speakBrE(text, {
        rate: 0.92,
        badgeEl: badgeEl,
        onQuality: function (tier) {
          ui.lastVoiceTier = tier;
        }
      });
    } else if (typeof global.speakText === "function") {
      global.speakText(text);
    }
  }

  function renderVoiceBadgeHtml(idAttr) {
    var tier = ui.lastVoiceTier || (APTIS.audio && APTIS.audio.getBestBrEVoice ? APTIS.audio.getBestBrEVoice().tier : "system_gb");
    var cls = tier === "mp3" ? "is-mp3" : tier === "system_gb" ? "is-system-gb" : "is-fallback";
    var txt = tier === "mp3"
      ? "🎧 Studio BrE MP3"
      : tier === "system_gb"
        ? "🔊 System en-GB"
        : "⚠️ Giọng máy không phải BrE — bật Edge/Chrome hoặc kết nối BrE";
    return '<span id="' + escHtml(idAttr) + '" class="voice-badge ' + cls + '">' + escHtml(txt) + "</span>";
  }

  // ---------------- COGNITIVE STATE & DAG ----------------
  function getFsrsRawState(nodeId) {
    var cid = canonNodeId(nodeId);
    if (APTIS.fsrs && typeof APTIS.fsrs.getState === "function") {
      return APTIS.fsrs.getState(cid);
    }
    return { canonId: cid, status: "new", R: 0, S: 0, D: 5, reps: 0, lapses: 0, hasBleeding: false };
  }

  function isNodeUnlockedForDownstream(nodeId) {
    var fs = getFsrsRawState(nodeId);
    return fs.reps > 0 && fs.status !== "bleeding" && (fs.status === "mastered" || fs.S >= 2);
  }

  function getCognitiveNodeState(node) {
    var fs = getFsrsRawState(node.id);
    if (fs.status === "bleeding") {
      return { status: "bleeding", label: "! Lỗi cần vá", badgeCls: "badge-red", fsrs: fs };
    }
    if (fs.status === "decaying") {
      return { status: "decaying", label: "🌿 Đang phai", badgeCls: "badge-amber", fsrs: fs };
    }
    if (fs.status === "due") {
      return { status: "due", label: "⏰ Đến hạn ôn", badgeCls: "badge-amber", fsrs: fs };
    }
    if (fs.status === "mastered") {
      return { status: "mastered", label: "✓ Đã mở khóa", badgeCls: "badge-green", fsrs: fs };
    }
    // Check prerequisites when new (reps === 0)
    var prereqs = Array.isArray(node.prereqs) ? node.prereqs : [];
    var allPrereqsReady = prereqs.every(function (pid) {
      return isNodeUnlockedForDownstream(pid);
    });
    if (allPrereqsReady) {
      return { status: "frontier", label: "🔓 Frontier (Học ngay)", badgeCls: "badge-blue", fsrs: fs };
    }
    return { status: "fogged", label: "🔒 Chờ nút trước", badgeCls: "badge-slate", fsrs: fs };
  }

  function getFilteredDagNodes() {
    var data = getGrammarData();
    if (!data) return [];
    var nodes = data.nodes || [];
    if (ui.dagFilter === "t0") return nodes.filter(function (n) { return n.tier === 0; });
    if (ui.dagFilter === "t1") return nodes.filter(function (n) { return n.tier === 1; });
    if (ui.dagFilter === "t2") return nodes.filter(function (n) { return n.tier === 2; });
    if (ui.dagFilter === "t3") return nodes.filter(function (n) { return n.tier === 3; });
    if (ui.dagFilter === "frontier_due") {
      var list = nodes.filter(function (n) {
        var st = getCognitiveNodeState(n).status;
        return st === "frontier" || st === "due" || st === "decaying" || st === "bleeding";
      });
      return list.slice(0, 17);
    }
    // Default 't0_t1': Tier 0 + Tier 1 = 17 nodes (strictly <= 17/viewport!)
    return nodes.filter(function (n) { return n.tier === 0 || n.tier === 1; });
  }

  function pickFilterForNode(node) {
    if (!node) return "t0_t1";
    if (node.tier === 0 || node.tier === 1) {
      if (ui.dagFilter === "t0" && node.tier === 0) return "t0";
      if (ui.dagFilter === "t1" && node.tier === 1) return "t1";
      return "t0_t1";
    }
    if (node.tier === 2) return "t2";
    return "t3";
  }

  function getGrammarStats() {
    var data = getGrammarData();
    if (!data) return { total: 36, mastered: 0, frontier: 0, due: 0 };
    var mastered = 0;
    var frontier = 0;
    var due = 0;
    data.nodes.forEach(function (n) {
      var st = getCognitiveNodeState(n).status;
      if (st === "mastered") mastered++;
      else if (st === "frontier") frontier++;
      else if (st === "due" || st === "decaying" || st === "bleeding") due++;
    });
    return { total: data.nodes.length, mastered: mastered, frontier: frontier, due: due };
  }

  // ---------------- SUB-TAB 1: 36-NODE DAG + INSPECTOR + SKIP LIST ----------------
  function renderDagSubTab(host) {
    var data = getGrammarData();
    var filtered = getFilteredDagNodes();
    var filterMap = {};
    filtered.forEach(function (n) { filterMap[n.id] = n; });

    // Ensure selectedNodeId points to a valid node (and if not in current filter, pick first visible unless user explicitly inspected outside)
    if (!findNode(ui.selectedNodeId)) {
      ui.selectedNodeId = filtered.length ? filtered[0].id : (data.nodes[0] && data.nodes[0].id);
    }

    var filterBtns = [
      { id: "t0_t1", label: "🌱 T0 + T1 (17 nút Nền)" },
      { id: "t0", label: "Tầng 0 · A0 (7)" },
      { id: "t1", label: "Tầng 1 · A1–A2 (10)" },
      { id: "t2", label: "Tầng 2 · B1 (10)" },
      { id: "t3", label: "Tầng 3 · B2 (9)" },
      { id: "frontier_due", label: "🔓 Frontier / Cần ôn (≤17)" }
    ];

    var html = "";
    html += '<div class="card" style="margin-bottom:14px;">';
    html += '<div class="card-header" style="margin-bottom:10px;">';
    html += '<div>';
    html += '<h3 class="card-title" style="font-size:15.5px;">🗺️ Đồ Thị Tiên Quyết Ngữ Pháp 4 Tầng (Chống Ngợp ≤17 Nút/Khung)</h3>';
    html += '<p class="card-subtitle">Màu sắc phản ánh trạng thái não bộ thực tế · Bấm 1 nút bên trái để mở Inspector &amp; làm <strong>Micro-Check 2/2</strong> mở khóa nút kế tiếp</p>';
    html += '</div>';
    html += '<span class="badge badge-blue">Đang hiện: ' + filtered.length + ' / ' + data.nodes.length + ' nút</span>';
    html += '</div>';
    html += '<div class="pill-row" style="margin-bottom:0;">';
    filterBtns.forEach(function (fb) {
      html += '<button type="button" class="pill ' + (ui.dagFilter === fb.id ? "active" : "") + '" data-dag-filter="' + fb.id + '">' + escHtml(fb.label) + '</button>';
    });
    html += '</div>';
    html += '</div>';

    html += '<div class="visual-split">';
    html += '<div class="card" style="margin-bottom:0;">';
    html += '<div id="gram-dag-canvas-wrap"></div>';
    html += '</div>';

    html += '<aside class="card inspector-card" id="gram-inspector" style="margin-bottom:0;"></aside>';
    html += '</div>';

    // 10-item Skip List Drawer
    html += '<details class="card" style="margin-top:16px;">';
    html += '<summary style="cursor:pointer;font-weight:800;font-size:14.5px;color:var(--primary-dark);">🚫 10 Thứ Người Mất Gốc CHƯA Cần Học Lúc Này (Tiết Kiệm 60% Thời Gian)</summary>';
    html += '<div style="margin-top:12px;" class="grid-2">';
    (data.skipList || []).forEach(function (sk, idx) {
      html += '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--surface-alt);">';
      html += '<div style="font-weight:700;font-size:13px;color:var(--danger);margin-bottom:3px;">' + (idx + 1) + '. ' + escHtml(sk.title_vi) + '</div>';
      html += '<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:4px;">' + escHtml(sk.why_skip_vi) + '</div>';
      html += '<div style="font-size:12.5px;color:var(--success);font-weight:600;">✓ Thay bằng: ' + escHtml(sk.focus_instead_vi) + '</div>';
      html += '</div>';
    });
    html += '</div></details>';

    host.innerHTML = html;

    // Bind filter clicks
    host.querySelectorAll("[data-dag-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.dagFilter = btn.getAttribute("data-dag-filter");
        var nextNodes = getFilteredDagNodes();
        if (nextNodes.length && !nextNodes.some(function (n) { return n.id === ui.selectedNodeId; })) {
          ui.selectedNodeId = nextNodes[0].id;
        }
        renderSubTabBody();
      });
    });

    // Mount SVG Graph via Shared Engine (APTIS.graph) or clean SVG fallback
    mountDagCanvas(host.querySelector("#gram-dag-canvas-wrap"), filtered, filterMap);
    renderNodeInspector(host.querySelector("#gram-inspector"), findNode(ui.selectedNodeId));
  }

  function buildDagPayload(nodes, filterMap) {
    var graphNodes = nodes.map(function (n) {
      var cog = getCognitiveNodeState(n);
      return {
        id: n.id,
        label: n.id + " · " + (n.short_label || n.title_vi),
        sublabel: n.cefr + " · " + cog.label.replace(/^[^\w\sÀ-ỹ]+\s*/, ""),
        tier: n.tier,
        col: n.tier,
        cefr: n.cefr
      };
    });

    var graphEdges = [];
    nodes.forEach(function (n) {
      (n.prereqs || []).forEach(function (pid) {
        if (filterMap[pid]) {
          graphEdges.push({ from: pid, to: n.id, source: pid, target: n.id, type: "prereq", style: "solid" });
        }
      });
    });

    return { nodes: graphNodes, edges: graphEdges };
  }

  function mountDagCanvas(container, nodes, filterMap) {
    if (!container) return;

    var payload = buildDagPayload(nodes, filterMap);
    ui.dagGraphNodes = payload.nodes;
    ui.dagGraphEdges = payload.edges;

    if (APTIS.graph && typeof APTIS.graph.createCanvas === "function") {
      try {
        ui.graphCanvas = APTIS.graph.createCanvas(container, {
          title: "Đồ Thị Tiên Quyết (A0 → B2)",
          blindfold: ui.blindfold,
          showLegend: true,
          onBlindfoldChange: function (val) {
            ui.blindfold = !!val;
          }
        });
        if (ui.graphCanvas && typeof ui.graphCanvas.render === "function") {
          var renderGraphConfig = function (keepNodesRef) {
            if (!keepNodesRef) {
              var refreshed = buildDagPayload(nodes, filterMap);
              ui.dagGraphNodes = refreshed.nodes;
              ui.dagGraphEdges = refreshed.edges;
            }
            ui.graphCanvas.render({
              layout: "layered_dag",
              direction: "LR",
              nodes: ui.dagGraphNodes,
              edges: ui.dagGraphEdges,
              selectedId: ui.selectedNodeId,
              blindfold: ui.blindfold,
              getNodeState: function (nodeObj) {
                var realNode = findNode(nodeObj.id);
                return realNode ? getCognitiveNodeState(realNode).status : "frontier";
              },
              onSelectNode: function (nodeObj) {
                var id = typeof nodeObj === "string" ? nodeObj : nodeObj && nodeObj.id;
                if (!id) return;
                ui.selectedNodeId = id;
                ui.revealedIds[id] = true;
                // Re-render SVG selection highlight preserving current pan/zoom (same nodes array ref)
                renderGraphConfig(true);
                var insp = ui.rootEl && ui.rootEl.querySelector("#gram-inspector");
                renderNodeInspector(insp, findNode(id));
              }
            });
          };
          renderGraphConfig(true);
          return;
        }
      } catch (err) {
        // Fallback smoothly if graph_engine signature differs
      }
    }

    // Defensive lightweight SVG fallback when APTIS.graph isn't loaded yet
    var fallbackNodes = nodes.map(function (n) {
      var cog = getCognitiveNodeState(n);
      var revealed = !!ui.revealedIds[n.id];
      return {
        id: n.id,
        label: n.id + " · " + (n.short_label || n.title_vi),
        sub: ui.blindfold && !revealed ? "•••" : n.cefr + " · " + cog.label.replace(/^[^\w\sÀ-ỹ]+\s*/, ""),
        tier: n.tier,
        revealed: revealed,
        cognitiveStatus: cog.status
      };
    });
    renderDagSvgFallback(container, fallbackNodes, payload.edges);
  }

  function renderDagSvgFallback(container, nodes, edges) {
    var cols = {};
    nodes.forEach(function (n) {
      cols[n.tier] = cols[n.tier] || [];
      cols[n.tier].push(n);
    });
    var tierKeys = Object.keys(cols).sort(function (a, b) { return Number(a) - Number(b); });
    var colCount = Math.max(1, tierKeys.length);
    var w = Math.max(760, colCount * 280 + 80);
    var maxRows = 1;
    tierKeys.forEach(function (k) { maxRows = Math.max(maxRows, cols[k].length); });
    var h = Math.max(430, maxRows * 74 + 60);

    var pos = {};
    tierKeys.forEach(function (tk, ci) {
      var list = cols[tk];
      var x = colCount === 1 ? w / 2 - 105 : 40 + ci * ((w - 290) / Math.max(1, colCount - 1));
      var stepY = (h - 60) / Math.max(1, list.length);
      list.forEach(function (n, ri) {
        pos[n.id] = { x: x, y: 30 + ri * stepY + (stepY - 52) / 2, w: 210, h: 52 };
      });
    });

    var svg = '<div class="aptis-graph-shell ' + (ui.blindfold ? "is-blindfolded" : "") + '">';
    svg += '<div class="aptis-graph-toolbar">';
    svg += '<div class="aptis-graph-toolbar-left"><span class="badge badge-slate">' + nodes.length + ' nút</span></div>';
    svg += '<div class="aptis-graph-toolbar-right"><button type="button" class="btn-blindfold ' + (ui.blindfold ? "is-active" : "") + '" data-fb-blindfold>👁️ ' + (ui.blindfold ? "Đang che nhãn" : "Che nhãn (Blindfold)") + '</button></div>';
    svg += '</div>';
    svg += '<div class="aptis-graph-viewport">';
    svg += '<svg class="aptis-graph-svg" viewBox="0 0 ' + w + " " + h + '" xmlns="http://www.w3.org/2000/svg">';
    svg += '<defs><marker id="gram-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/></marker></defs>';

    edges.forEach(function (e) {
      var a = pos[e.from];
      var b = pos[e.to];
      if (!a || !b) return;
      var x1 = a.x + a.w;
      var y1 = a.y + a.h / 2;
      var x2 = b.x;
      var y2 = b.y + b.h / 2;
      var mx = (x1 + x2) / 2;
      svg += '<path d="M ' + x1 + " " + y1 + " C " + mx + " " + y1 + ", " + mx + " " + y2 + ", " + x2 + " " + y2 + '" fill="none" stroke="#94a3b8" stroke-width="1.8" marker-end="url(#gram-arrow)"/>';
    });

    nodes.forEach(function (n) {
      var p = pos[n.id];
      var stCls = "is-" + n.cognitiveStatus;
      var selCls = n.id === ui.selectedNodeId ? "is-selected" : "";
      var revCls = n.revealed ? "is-revealed" : "";
      var icon = n.cognitiveStatus === "fogged" ? "🔒"
        : n.cognitiveStatus === "mastered" ? "✓"
        : n.cognitiveStatus === "due" ? "⏰"
        : n.cognitiveStatus === "decaying" ? "🌿"
        : n.cognitiveStatus === "bleeding" ? "!"
        : "🔓";
      svg += '<g class="aptis-node ' + stCls + " " + selCls + " " + revCls + '" data-fb-node="' + escHtml(n.id) + '" transform="translate(' + p.x + "," + p.y + ')">';
      svg += '<rect class="aptis-node-ring" x="-3" y="-3" width="' + (p.w + 6) + '" height="' + (p.h + 6) + '" rx="12" fill="none"/>';
      svg += '<rect class="aptis-node-box" x="0" y="0" width="' + p.w + '" height="' + p.h + '" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>';
      svg += '<text x="10" y="21" font-size="12" font-weight="800" fill="#0f172a">' + escHtml(icon + " " + n.label.slice(0, 26)) + "</text>";
      svg += '<text class="blindfold-sub" x="10" y="39" font-size="10.5" font-weight="600" fill="#475569">' + escHtml(n.sub) + "</text>";
      svg += "</g>";
    });

    svg += "</svg></div></div>";
    container.innerHTML = svg;

    var bfBtn = container.querySelector("[data-fb-blindfold]");
    if (bfBtn) {
      bfBtn.addEventListener("click", function () {
        ui.blindfold = !ui.blindfold;
        renderSubTabBody();
      });
    }
    container.querySelectorAll("[data-fb-node]").forEach(function (gEl) {
      gEl.addEventListener("click", function () {
        var nid = gEl.getAttribute("data-fb-node");
        ui.selectedNodeId = nid;
        ui.revealedIds[nid] = true;
        renderSubTabBody();
      });
    });
  }

  function renderNodeInspector(asideEl, node) {
    if (!asideEl) return;
    if (!node) {
      asideEl.innerHTML = '<p style="color:var(--text-muted);">Chọn một nút ngữ pháp trên đồ thị để học và làm Micro-Check.</p>';
      return;
    }

    var cog = getCognitiveNodeState(node);
    var fs = cog.fsrs;
    var rPct = fs.reps > 0 ? Math.round((fs.R || 0) * 100) : null;
    var sess = ui.checkSessions[node.id] || { answers: [null, null], submitted: false, passed: false };
    ui.checkSessions[node.id] = sess;

    var html = "";
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">';
    html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">';
    html += '<span class="q-id">' + escHtml(node.id) + "</span>";
    html += '<span class="badge badge-purple">' + escHtml(node.cefr) + "</span>";
    html += '<span class="badge ' + cog.badgeCls + '">' + escHtml(cog.label) + (rPct !== null ? " · R " + rPct + "%" : "") + "</span>";
    html += "</div>";
    html += renderVoiceBadgeHtml("gram-voice-badge");
    html += "</div>";

    html += '<div class="inspector-word">' + escHtml(node.title_vi) + "</div>";
    html += '<div class="inspector-box" style="background:var(--primary-soft);border-color:#bfdbfe;font-family:var(--mono);font-size:12.5px;color:var(--primary-dark);font-weight:700;">' + escHtml(node.formula) + "</div>";

    // Prereqs chips
    html += '<div style="margin-bottom:10px;font-size:12.5px;">';
    html += '<strong style="color:var(--text-muted);">Nút tiên quyết:</strong> ';
    if (!node.prereqs || !node.prereqs.length) {
      html += '<span class="badge badge-green">Nút Gốc (Không cần nút trước)</span>';
    } else {
      html += '<div class="linked-list" style="margin-top:4px;">';
      node.prereqs.forEach(function (pid) {
        var pn = findNode(pid);
        var done = isNodeUnlockedForDownstream(pid);
        html += '<button type="button" class="linked-chip" data-jump-gram="' + escHtml(pid) + '">';
        html += (done ? "✓ " : "🔒 ") + escHtml(pid + (pn ? " · " + pn.short_label : ""));
        html += "</button>";
      });
      html += "</div>";
    }
    html += "</div>";

    // Unlocks Aptis
    html += '<div class="inspector-box inspector-upgrade">';
    html += '<div style="font-weight:800;font-size:12px;margin-bottom:4px;">🎯 Mở khóa điểm thi Aptis:</div>';
    html += '<ul class="inspector-bullets" style="margin-bottom:0;">';
    (node.unlocks_aptis || []).forEach(function (u) {
      html += "<li>" + escHtml(u) + "</li>";
    });
    html += "</ul></div>";

    // Vietnamese Pitfall
    html += '<div class="trap-box" style="margin-bottom:10px;"><strong>⚠️ Bẫy Việt–Anh:</strong> ' + escHtml(node.vn_pitfall) + "</div>";

    // Optional reference list (60 irregular verbs, 8 forbidden prep verbs, 12 uncountables, etc.)
    if (node.reference_list) {
      html += '<details class="inspector-box" style="cursor:pointer;">';
      html += '<summary style="font-weight:700;color:var(--primary-dark);font-size:12.5px;">📋 ' + escHtml(node.reference_list.title) + "</summary>";
      var items = node.reference_list.groups || node.reference_list.items || [];
      html += '<ul class="inspector-bullets" style="margin-top:6px;margin-bottom:0;font-size:12px;">';
      items.forEach(function (it) {
        html += "<li>" + escHtml(it) + "</li>";
      });
      html += "</ul></details>";
    }

    // Shape-code legend if G0-01
    if (Array.isArray(node.shape_codes)) {
      html += '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">';
      node.shape_codes.forEach(function (sc) {
        html += '<span class="badge" style="background:' + escHtml(sc.color) + '18;color:' + escHtml(sc.color) + ';border:1px solid ' + escHtml(sc.color) + '55;">' + escHtml(sc.role + ": " + sc.q) + "</span>";
      });
      html += "</div>";
    }

    // Examples + BrE Audio
    html += '<div style="margin-bottom:12px;">';
    html += '<div style="font-size:12px;font-weight:800;text-transform:uppercase;color:var(--text-muted);margin-bottom:6px;">🔊 Câu mẫu chuẩn BrE</div>';
    (node.examples || []).forEach(function (ex, idx) {
      html += '<div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:#fff;margin-bottom:6px;">';
      html += '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">';
      html += '<div style="font-size:13.5px;font-weight:700;color:var(--text);">' + escHtml(ex.en) + "</div>";
      html += '<button type="button" class="btn btn-xs" data-gram-speak-ex="' + idx + '" title="Nghe giọng BrE">🔊 Nghe</button>';
      html += "</div>";
      html += '<div style="font-size:12px;color:var(--text-muted);margin-top:2px;">' + escHtml(ex.vi) + "</div>";
      html += "</div>";
    });
    html += "</div>";

    // Mandatory 2/2 Micro-Check Gate (No free "Đã thuộc" button!)
    html += '<div style="border-top:1.5px solid var(--border);padding-top:12px;">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">';
    html += '<strong style="font-size:13.5px;color:var(--primary-dark);">✅ Micro-Check Bắt Buộc (Đúng 2/2 để mở khóa FSRS)</strong>';
    html += '<span class="badge badge-slate">Cấm bấm suông</span>';
    html += "</div>";

    var checks = node.checks || [];
    checks.forEach(function (ck, qIdx) {
      var chosen = sess.answers[qIdx];
      html += '<div style="padding:10px;border:1px solid var(--border);border-radius:9px;background:var(--surface-alt);margin-bottom:8px;">';
      html += '<div style="font-size:13px;font-weight:700;margin-bottom:7px;">Câu ' + (qIdx + 1) + ": " + escHtml(ck.q) + "</div>";
      html += '<div style="display:flex;flex-direction:column;gap:5px;">';
      ck.options.forEach(function (opt, oIdx) {
        var cls = "opt-btn";
        if (sess.submitted) {
          if (oIdx === ck.answer) cls += " opt-correct";
          else if (chosen === oIdx) cls += " opt-wrong";
        } else if (chosen === oIdx) {
          cls += " selected";
        }
        html += '<button type="button" class="' + cls + '" style="padding:7px 10px;font-size:12.5px;" data-mc-q="' + qIdx + '" data-mc-opt="' + oIdx + '" ' + (sess.submitted ? "disabled" : "") + ">";
        html += '<span class="opt-letter">' + String.fromCharCode(65 + oIdx) + ".</span> <span>" + escHtml(opt) + "</span></button>";
      });
      html += "</div>";
      if (sess.submitted) {
        html += '<div class="explain-box" style="margin-top:7px;font-size:12px;">' + escHtml(ck.explain_vi) + "</div>";
      }
      html += "</div>";
    });

    if (!sess.submitted) {
      var canSubmit = sess.answers[0] !== null && sess.answers[1] !== null;
      html += '<button type="button" class="btn btn-primary btn-sm" style="width:100%;justify-content:center;" data-mc-submit ' + (canSubmit ? "" : "disabled") + ">🎯 Chấm Micro-Check (2 câu)</button>";
    } else if (sess.passed) {
      var preview = APTIS.fsrs && typeof APTIS.fsrs.previewIntervals === "function"
        ? APTIS.fsrs.previewIntervals(canonNodeId(node.id))
        : { labels: { 3: "3 ngày", 4: "8 ngày" } };
      html += '<div class="explain-box" style="border-left-color:var(--success);background:var(--success-soft);color:#065f46;font-weight:700;margin-top:0;">';
      html += "🎉 Đạt 2/2! FSRS đã ghi nhận nút " + escHtml(node.id) + " (Tốt · " + escHtml(preview.labels[3] || "3 ngày") + ").";
      if (fs.hasBleeding) {
        html += '<div style="font-size:12px;font-weight:600;margin-top:4px;color:#92400e;">💡 Nút này đang có thẻ lỗi trong Sổ Lỗi — hãy vào tab Sổ Lỗi để đánh dấu Chữa lành!</div>';
      }
      html += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">';
      html += '<button type="button" class="btn btn-success btn-xs" data-mc-easy>⚡ Nâng lên Dễ (' + escHtml(preview.labels[4] || "8 ngày") + ")</button>";
      html += '<button type="button" class="btn btn-xs" data-mc-retry>🔄 Làm lại Micro-Check</button>';
      html += "</div></div>";
    } else {
      html += '<div class="trap-box" style="margin-top:0;border-left-color:var(--danger);background:var(--danger-soft);color:#991b1b;">';
      html += "<strong>Chưa đủ 2/2 câu đúng</strong> — đọc kỹ giải thích phía trên để mở khóa nút này.";
      html += '<div style="margin-top:7px;"><button type="button" class="btn btn-sm" data-mc-retry>🔄 Làm lại Micro-Check</button></div>';
      html += "</div>";
    }

    html += "</div>";
    asideEl.innerHTML = html;

    // Bind events inside Inspector
    asideEl.querySelectorAll("[data-jump-gram]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        openNode(chip.getAttribute("data-jump-gram"));
      });
    });

    asideEl.querySelectorAll("[data-gram-speak-ex]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-gram-speak-ex"));
        var ex = node.examples && node.examples[idx];
        if (ex) speakText(ex.en, "#gram-voice-badge");
      });
    });

    asideEl.querySelectorAll("[data-mc-q]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (sess.submitted) return;
        var qIdx = Number(btn.getAttribute("data-mc-q"));
        var oIdx = Number(btn.getAttribute("data-mc-opt"));
        sess.answers[qIdx] = oIdx;
        renderNodeInspector(asideEl, node);
      });
    });

    var subBtn = asideEl.querySelector("[data-mc-submit]");
    if (subBtn) {
      subBtn.addEventListener("click", function () {
        if (sess.answers[0] === null || sess.answers[1] === null) return;
        sess.submitted = true;
        var okCount = 0;
        checks.forEach(function (ck, i) {
          if (sess.answers[i] === ck.answer) okCount++;
        });
        sess.passed = okCount === checks.length;
        if (sess.passed) {
          if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
            APTIS.fsrs.review(canonNodeId(node.id), 3);
          }
          bumpAutopilot("gram", true, 4);
          showToast("✓ Đã mở khóa " + node.id + " (" + node.short_label + ")!");
          renderSubTabBody();
        } else {
          if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
            APTIS.fsrs.review(canonNodeId(node.id), 1);
          }
          renderNodeInspector(asideEl, node);
        }
      });
    }

    var easyBtn = asideEl.querySelector("[data-mc-easy]");
    if (easyBtn) {
      easyBtn.addEventListener("click", function () {
        if (APTIS.fsrs && typeof APTIS.fsrs.review === "function") {
          APTIS.fsrs.review(canonNodeId(node.id), 4);
        }
        showToast("⚡ Đã xếp lịch FSRS mức Dễ cho " + node.id);
        renderSubTabBody();
      });
    }

    var retryBtn = asideEl.querySelector("[data-mc-retry]");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        ui.checkSessions[node.id] = { answers: [null, null], submitted: false, passed: false };
        renderNodeInspector(asideEl, node);
      });
    }
  }

  // ---------------- SUB-TAB 2: 2D TENSE GRID + TIMELINE SVG + CONTRAST LENS ----------------
  function renderTenseTimelineSvg(meta) {
    var m = meta || { anchorX: 50, startX: 30, endX: 50, glyph: "dot", label: "" };
    var w = 360;
    var h = 76;
    var y = 40;
    var toX = function (pct) { return 20 + (pct / 100) * (w - 40); };
    var sx = toX(m.startX != null ? m.startX : m.anchorX);
    var ex = toX(m.endX != null ? m.endX : m.anchorX);
    var ax = toX(m.anchorX != null ? m.anchorX : 50);
    var nowX = toX(50);

    var svg = '<svg viewBox="0 0 ' + w + " " + h + '" style="width:100%;max-width:440px;height:auto;display:block;background:#fff;border:1px solid var(--border);border-radius:9px;" xmlns="http://www.w3.org/2000/svg">';
    // Main axis
    svg += '<line x1="16" y1="' + y + '" x2="' + (w - 16) + '" y2="' + y + '" stroke="#94a3b8" stroke-width="2"/>';
    svg += '<polygon points="' + (w - 14) + "," + y + " " + (w - 22) + "," + (y - 4) + " " + (w - 22) + "," + (y + 4) + '" fill="#94a3b8"/>';
    // NOW divider
    svg += '<line x1="' + nowX + '" y1="14" x2="' + nowX + '" y2="' + (h - 14) + '" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="4,3"/>';
    svg += '<text x="20" y="16" font-size="10" font-weight="700" fill="#64748b">PAST</text>';
    svg += '<text x="' + nowX + '" y="12" text-anchor="middle" font-size="10" font-weight="800" fill="#0f766e">NOW</text>';
    svg += '<text x="' + (w - 20) + '" y="16" text-anchor="end" font-size="10" font-weight="700" fill="#64748b">FUTURE</text>';

    if (m.glyph === "dot" || m.glyph === "dot_closed") {
      svg += '<circle cx="' + ax + '" cy="' + y + '" r="7" fill="#dc2626"/>';
    } else if (m.glyph === "multi_dot") {
      [sx, (sx + ex) / 2, ex].forEach(function (px) {
        svg += '<circle cx="' + px + '" cy="' + y + '" r="5" fill="#2563eb"/>';
      });
    } else if (m.glyph === "wave") {
      var midW = (sx + ex) / 2;
      svg += '<path d="M ' + sx + " " + y + " Q " + ((sx + midW) / 2) + " " + (y - 14) + ", " + midW + " " + y + " T " + ex + " " + y + '" fill="none" stroke="#2563eb" stroke-width="3"/>';
      svg += '<circle cx="' + ax + '" cy="' + y + '" r="4.5" fill="#1e3a8a"/>';
    } else if (m.glyph === "arc" || m.glyph === "arc_now") {
      var topY = y - 22;
      svg += '<path d="M ' + sx + " " + y + " Q " + ((sx + ex) / 2) + " " + topY + ", " + ex + " " + y + '" fill="none" stroke="#059669" stroke-width="2.8"/>';
      svg += '<circle cx="' + sx + '" cy="' + y + '" r="4" fill="#059669"/>';
      svg += '<circle cx="' + ex + '" cy="' + y + '" r="5.5" fill="#059669"/>';
    } else if (m.glyph === "wave_arc") {
      svg += '<path d="M ' + sx + " " + y + " Q " + ((sx + ex) / 2) + " " + (y - 22) + ", " + ex + " " + y + '" fill="none" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="4,2"/>';
      svg += '<circle cx="' + ex + '" cy="' + y + '" r="5.5" fill="#7c3aed"/>';
    } else {
      svg += '<line x1="' + sx + '" y1="' + y + '" x2="' + ex + '" y2="' + y + '" stroke="#2563eb" stroke-width="3"/>';
      svg += '<circle cx="' + ex + '" cy="' + y + '" r="5.5" fill="#2563eb"/>';
    }
    if (m.label) {
      svg += '<text x="' + (w / 2) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">' + escHtml(m.label) + "</text>";
    }
    svg += "</svg>";
    return svg;
  }

  function renderTensesSubTab(host) {
    var data = getGrammarData();
    var tg = data.tenseGrid;
    var cells = tg.cells || [];
    var cellMap = {};
    cells.forEach(function (c) { cellMap[c.time + "|" + c.aspect] = c; });

    var selectedCell = cells.find(function (c) { return c.id === ui.selectedTenseId; }) || cells[1];
    var contrast = (tg.contrastLenses || []).find(function (cl) { return cl.id === ui.activeContrastId; }) || tg.contrastLenses[0];

    var html = "";
    html += '<div class="card">';
    html += '<div class="card-header" style="margin-bottom:12px;">';
    html += "<div>";
    html += '<h3 class="card-title" style="font-size:15.5px;">⏱️ Lưới Thì 2D (3 Thời Gian × 4 Thể)</h3>';
    html += '<p class="card-subtitle">Bấm vào từng ô để xem trục thời gian SVG, dấu hiệu nhận biết &amp; câu mẫu BrE</p>';
    html += "</div>";
    html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">';
    html += '<div class="mode-switch">';
    html += '<button type="button" class="mode-btn ' + (ui.core6Only ? "active" : "") + '" data-tense-mode="core6">🌱 Chỉ xem 6 Thì Gốc</button>';
    html += '<button type="button" class="mode-btn ' + (!ui.core6Only ? "active" : "") + '" data-tense-mode="all12">📊 Xem đủ 12 Thì</button>';
    html += "</div>";
    html += renderVoiceBadgeHtml("tense-voice-badge");
    html += "</div></div>";

    // 3x4 Grid
    html += '<div class="gram-tense-grid-wrap"><div class="gram-tense-grid">';
    html += '<div class="tense-axis-head">Thời \ Thể</div>';
    tg.axes.aspect.forEach(function (asp) {
      html += '<div class="tense-axis-head" style="flex-direction:column;gap:2px;"><span>' + escHtml(asp.label_vi) + '</span><span style="font-size:10px;font-weight:600;text-transform:none;opacity:.85;">' + escHtml(asp.desc_vi) + "</span></div>";
    });

    tg.axes.time.forEach(function (tm) {
      html += '<div class="tense-axis-head">' + escHtml(tm.label_vi) + "</div>";
      tg.axes.aspect.forEach(function (asp) {
        var c = cellMap[tm.id + "|" + asp.id];
        if (!c) {
          html += "<div></div>";
          return;
        }
        var dimmed = ui.core6Only && !c.core6;
        var sel = c.id === selectedCell.id;
        html += '<button type="button" class="tense-cell ' + (c.core6 ? "is-core6" : "") + " " + (dimmed ? "is-dimmed" : "") + " " + (sel ? "is-selected" : "") + '" data-tense-cell="' + escHtml(c.id) + '">';
        html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;">';
        html += '<span style="font-size:12.5px;font-weight:800;color:var(--text);">' + escHtml(c.name_en) + "</span>";
        html += '<span class="badge ' + (c.core6 ? "badge-blue" : "badge-slate") + '" style="font-size:9.5px;padding:1px 5px;">' + (c.core6 ? "6 Gốc" : "T" + c.tier) + "</span>";
        html += "</div>";
        html += '<div style="font-size:11.5px;font-weight:700;color:var(--primary-dark);">' + escHtml(c.name_vi) + "</div>";
        html += '<div style="font-family:var(--mono);font-size:11px;color:var(--text-muted);">' + escHtml(c.formula) + "</div>";
        html += "</button>";
      });
    });
    html += "</div></div>";

    // Selected Tense Inspector + SVG Timeline
    if (selectedCell) {
      html += '<div style="margin-top:14px;padding:14px;border:1px solid #bfdbfe;border-radius:11px;background:#f8fbff;">';
      html += '<div class="grid-2" style="align-items:center;">';
      html += "<div>";
      html += '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">';
      html += '<strong style="font-size:15.5px;color:var(--primary-dark);">' + escHtml(selectedCell.name_en + " (" + selectedCell.name_vi + ")") + "</strong>";
      html += '<span class="badge ' + (selectedCell.core6 ? "badge-green" : "badge-amber") + '">' + (selectedCell.core6 ? "Thuộc 6 Thì Mất Gốc" : "Mở rộng B1–B2") + "</span>";
      html += "</div>";
      html += '<div style="font-family:var(--mono);font-size:13px;font-weight:700;color:var(--text);margin-bottom:6px;">Công thức: ' + escHtml(selectedCell.formula) + "</div>";
      html += '<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;"><strong>Dấu hiệu:</strong> ' + selectedCell.signals.map(function (s) { return '<span class="badge badge-slate" style="margin-right:4px;">' + escHtml(s) + "</span>"; }).join("") + "</div>";
      html += '<div style="font-size:13px;color:var(--text);margin-bottom:8px;"><strong>Bản chất:</strong> ' + escHtml(selectedCell.vn_tip) + "</div>";
      html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">';
      html += '<button type="button" class="btn btn-primary btn-xs" data-tense-speak>🔊 Nghe: "' + escHtml(selectedCell.example_en) + '"</button>';
      html += '<button type="button" class="btn btn-xs" data-open-dag-node="' + escHtml(selectedCell.nodeId) + '">🗺️ Học sâu nút ' + escHtml(selectedCell.nodeId) + "</button>";
      html += "</div>";
      html += '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;"><em>' + escHtml(selectedCell.example_vi) + "</em></div>";
      html += "</div>";
      html += "<div>" + renderTenseTimelineSvg(selectedCell.timelineSvgMeta) + "</div>";
      html += "</div></div>";
    }
    html += "</div>";

    // 3 Contrast Lenses
    html += '<div class="card">';
    html += '<div class="card-header" style="margin-bottom:10px;">';
    html += '<div><h3 class="card-title" style="font-size:15.5px;">🔍 Contrast Lens — Đặt Cạnh Để Hết Nhầm</h3>';
    html += '<p class="card-subtitle">Soi 3 cặp thì người Việt dễ lẫn nhất ngay trên trục thời gian</p></div>';
    html += "</div>";
    html += '<div class="pill-row">';
    (tg.contrastLenses || []).forEach(function (cl) {
      html += '<button type="button" class="pill ' + (cl.id === contrast.id ? "active" : "") + '" data-contrast-id="' + escHtml(cl.id) + '">' + escHtml(cl.title_vi) + "</button>";
    });
    html += "</div>";

    if (contrast) {
      html += '<div class="gram-contrast-lens">';
      [contrast.left, contrast.right].forEach(function (side, idx) {
        if (idx === 1) html += '<div class="contrast-vs-badge">VS</div>';
        html += '<div class="contrast-side">';
        html += '<div style="font-weight:800;font-size:14.5px;color:var(--primary-dark);margin-bottom:4px;">' + escHtml(side.name) + "</div>";
        html += '<div style="font-family:var(--mono);font-size:12px;font-weight:700;margin-bottom:6px;color:var(--text);">' + escHtml(side.formula) + "</div>";
        html += renderTenseTimelineSvg(side.meta);
        html += '<div style="font-size:12.5px;color:var(--text-muted);margin:8px 0 6px;">' + escHtml(side.when_vi) + "</div>";
        html += '<div style="padding:7px 9px;border-radius:7px;background:#fff;border:1px solid var(--border);font-size:13px;">';
        html += '<div style="font-weight:700;">' + escHtml(side.example_en) + "</div>";
        html += '<div style="font-size:12px;color:var(--text-muted);margin-top:2px;">' + escHtml(side.example_vi) + "</div>";
        html += '<button type="button" class="btn btn-xs" style="margin-top:5px;" data-contrast-speak="' + idx + '">🔊 Nghe câu mẫu</button>';
        html += "</div></div>";
      });
      html += "</div>";
      html += '<div class="explain-box" style="margin-top:12px;"><strong>💡 Chìa khóa phân biệt:</strong> ' + escHtml(contrast.key_diff_vi) + "</div>";
    }
    html += "</div>";

    host.innerHTML = html;

    host.querySelectorAll("[data-tense-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.core6Only = btn.getAttribute("data-tense-mode") === "core6";
        renderSubTabBody();
      });
    });

    host.querySelectorAll("[data-tense-cell]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedTenseId = btn.getAttribute("data-tense-cell");
        renderSubTabBody();
      });
    });

    var tSpeak = host.querySelector("[data-tense-speak]");
    if (tSpeak && selectedCell) {
      tSpeak.addEventListener("click", function () {
        speakText(selectedCell.example_en, "#tense-voice-badge");
      });
    }

    host.querySelectorAll("[data-open-dag-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openNode(btn.getAttribute("data-open-dag-node"));
      });
    });

    host.querySelectorAll("[data-contrast-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.activeContrastId = btn.getAttribute("data-contrast-id");
        renderSubTabBody();
      });
    });

    host.querySelectorAll("[data-contrast-speak]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-contrast-speak"));
        var side = idx === 0 ? contrast.left : contrast.right;
        if (side) speakText(side.example_en, "#tense-voice-badge");
      });
    });
  }

  // ---------------- SUB-TAB 3: SENTENCE ALCHEMY & EPI SUBSTITUTION TABLE ----------------
  function highlightAddedSentence(en, addedPart) {
    if (!addedPart) return escHtml(en);
    var idx = en.indexOf(addedPart);
    if (idx !== -1) {
      return escHtml(en.slice(0, idx)) +
        '<span class="alchemy-highlight-added">' + escHtml(addedPart) + "</span>" +
        escHtml(en.slice(idx + addedPart.length));
    }
    return '<span class="alchemy-highlight-added">' + escHtml(en) + "</span>";
  }

  function getChainSelections(chain) {
    if (!ui.epiSelections[chain.id]) {
      ui.epiSelections[chain.id] = chain.slots.map(function () { return 0; });
    }
    return ui.epiSelections[chain.id];
  }

  function renderAlchemySubTab(host) {
    var data = getGrammarData();
    var chains = data.alchemyChains || [];
    var chain = chains.find(function (c) { return c.id === ui.activeChainId; }) || chains[0];
    if (!chain) return;

    var lvIdx = Math.max(0, Math.min(chain.levels.length - 1, ui.alchemyLevelIdx));
    var lv = chain.levels[lvIdx];
    var sels = getChainSelections(chain);
    var assembledParts = chain.slots.map(function (col, ci) {
      var item = col.items[sels[ci]] || col.items[0];
      return item;
    });
    var assembledEn = assembledParts.map(function (p) { return p.en; }).join(" ");
    var assembledVi = assembledParts.map(function (p) { return p.vi; }).join(" ");
    var assembledCues = assembledParts.map(function (p) { return p.cue; }).join("  →  ");

    var html = "";
    html += '<div class="card" style="margin-bottom:14px;">';
    html += '<div class="card-header" style="margin-bottom:10px;">';
    html += '<div><h3 class="card-title" style="font-size:15.5px;">⚗️ Lò Luyện Câu — Nâng Cấp Câu A1 → B2 &amp; Bảng Ghép EPI</h3>';
    html += '<p class="card-subtitle">Gắn trực tiếp vào 5 Khung Speaking (§259) &amp; Email Writing P3–P4 (§258) · Bấm từng lớp để thấy câu "lớn lên"</p></div>';
    html += renderVoiceBadgeHtml("alc-voice-badge");
    html += "</div>";
    html += '<div class="pill-row" style="margin-bottom:0;">';
    chains.forEach(function (ch) {
      html += '<button type="button" class="pill ' + (ch.id === chain.id ? "active" : "") + '" data-alc-chain="' + escHtml(ch.id) + '">' + escHtml(ch.title_vi) + "</button>";
    });
    html += "</div></div>";

    // Part A: Sentence Alchemy Slider
    html += '<div class="alchemy-card">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">';
    html += '<div><strong style="font-size:15px;">' + escHtml(chain.title_vi) + '</strong> <span class="badge badge-purple">' + escHtml(chain.aptis_frame) + "</span></div>";
    html += '<button type="button" class="btn btn-primary btn-xs" data-alc-speak-level>🔊 Nghe câu ' + escHtml(lv.cefr) + " BrE</button>";
    html += "</div>";
    html += '<div style="font-size:12.5px;color:var(--text-muted);margin-top:4px;">' + escHtml(chain.summary_vi) + "</div>";

    html += '<div class="alchemy-slider-row">';
    html += '<div class="mode-switch">';
    chain.levels.forEach(function (step, i) {
      html += '<button type="button" class="mode-btn ' + (i === lvIdx ? "active" : "") + '" data-alc-lv="' + i + '">' + escHtml(step.cefr) + "</button>";
    });
    html += "</div>";
    html += '<input type="range" min="0" max="' + (chain.levels.length - 1) + '" step="1" value="' + lvIdx + '" data-alc-range aria-label="Thanh nâng cấp bậc A1 đến B2">';
    html += '<span class="badge badge-blue">' + escHtml(lv.label_vi) + "</span>";
    html += "</div>";

    html += '<div class="alchemy-sentence-display">' + highlightAddedSentence(lv.en, lv.added_part) + "</div>";
    html += '<div style="font-size:13px;color:var(--text-muted);margin-top:8px;"><strong>Nghĩa:</strong> ' + escHtml(lv.vi) + "</div>";
    html += '<div class="explain-box" style="margin-top:8px;"><strong>✨ Phần vừa ghép thêm:</strong> ' + escHtml(lv.added_vi) + "</div>";
    html += '<div class="linked-list" style="margin-top:8px;">';
    (lv.nodeIds || []).forEach(function (nid) {
      html += '<button type="button" class="linked-chip" data-open-dag-node="' + escHtml(nid) + '">🗺️ Nút ' + escHtml(nid) + "</button>";
    });
    html += "</div></div>";

    // Part B: EPI Substitution Table + 4-Level Fading
    var fadeLabels = [
      "Cấp 1: Đủ Anh + Việt",
      "Cấp 2: Chỉ Tiếng Anh",
      "Cấp 3: Khung Từ Khóa",
      "Cấp 4: Tự Nhớ (Ẩn chữ)"
    ];
    html += '<div class="alchemy-card">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">';
    html += '<div><strong style="font-size:15px;">🧩 Bảng Ghép Câu Tự Nói/Viết (EPI Substitution Table)</strong>';
    html += '<div style="font-size:12.5px;color:var(--text-muted);">Chọn 1 mảnh mỗi cột để tạo tức thì 1 trong <strong>27 câu đúng 100%</strong> · Rút giàn giáo 4 cấp (Fading)</div></div>';
    html += '<div class="mode-switch">';
    fadeLabels.forEach(function (lbl, fi) {
      html += '<button type="button" class="mode-btn ' + (ui.fadingLevel === fi ? "active" : "") + '" data-epi-fade="' + fi + '">' + escHtml(lbl) + "</button>";
    });
    html += "</div></div>";

    html += '<div class="epi-table-wrap">';
    chain.slots.forEach(function (col, ci) {
      html += '<div class="epi-col">';
      html += '<div class="epi-col-head">' + escHtml(col.colTitle_vi) + "</div>";
      col.items.forEach(function (item, ii) {
        var isSel = sels[ci] === ii;
        var slotText = "";
        if (ui.fadingLevel === 0) {
          slotText = '<div>' + escHtml(item.en) + '</div><div style="font-size:11px;opacity:.82;font-weight:500;margin-top:2px;">' + escHtml(item.vi) + "</div>";
        } else if (ui.fadingLevel === 1) {
          slotText = escHtml(item.en);
        } else if (ui.fadingLevel === 2) {
          slotText = "🔑 " + escHtml(item.cue);
        } else {
          slotText = "🧩 Khung " + (ci + 1) + "." + (ii + 1) + " (Tự nói theo từ khóa: " + escHtml(item.cue.split("->")[0]) + ")";
        }
        html += '<button type="button" class="epi-slot-btn ' + (isSel ? "is-selected" : "") + '" data-epi-col="' + ci + '" data-epi-item="' + ii + '">' + slotText + "</button>";
      });
      html += "</div>";
    });
    html += "</div>";

    // Assembled Output Box
    html += '<div style="margin-top:14px;padding:14px;border-radius:10px;border:1.5px solid #a7f3d0;background:var(--success-soft);">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">';
    html += '<strong style="font-size:13px;color:#065f46;">📣 Câu Hoàn Chỉnh Bạn Vừa Ghép:</strong>';
    html += '<div style="display:flex;gap:6px;flex-wrap:wrap;">';
    html += '<button type="button" class="btn btn-xs" data-epi-random>🎲 Trộn ngẫu nhiên</button>';
    html += '<button type="button" class="btn btn-primary btn-xs" data-epi-speak>🔊 Nghe câu ghép BrE</button>';
    html += '<button type="button" class="btn btn-success btn-xs" data-epi-done>✓ Ghi nhận luyện Output</button>';
    html += "</div></div>";

    if (ui.fadingLevel === 3 && !ui.epiRecallRevealed) {
      html += '<div style="font-size:14px;font-weight:700;color:#065f46;">🔑 Từ khóa gợi ý: ' + escHtml(assembledCues) + "</div>";
      html += '<button type="button" class="btn btn-xs" style="margin-top:8px;" data-epi-reveal>👁️ Hiện đáp án để tự kiểm tra</button>';
    } else {
      html += '<div style="font-size:15.5px;font-weight:800;color:var(--text);">' + escHtml(assembledEn) + "</div>";
      html += '<div style="font-size:12.5px;color:#065f46;margin-top:3px;">' + escHtml(assembledVi) + "</div>";
      if (ui.fadingLevel === 3) {
        html += '<button type="button" class="btn btn-xs" style="margin-top:6px;" data-epi-hide>🙈 Ẩn lại để nói tiếp</button>';
      }
    }
    html += "</div></div>";

    host.innerHTML = html;

    host.querySelectorAll("[data-alc-chain]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.activeChainId = btn.getAttribute("data-alc-chain");
        ui.epiRecallRevealed = false;
        renderSubTabBody();
      });
    });

    host.querySelectorAll("[data-alc-lv]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.alchemyLevelIdx = Number(btn.getAttribute("data-alc-lv"));
        renderSubTabBody();
      });
    });

    var rangeEl = host.querySelector("[data-alc-range]");
    if (rangeEl) {
      rangeEl.addEventListener("input", function () {
        ui.alchemyLevelIdx = Number(rangeEl.value);
        renderSubTabBody();
      });
    }

    var spLvBtn = host.querySelector("[data-alc-speak-level]");
    if (spLvBtn) {
      spLvBtn.addEventListener("click", function () {
        speakText(lv.en, "#alc-voice-badge");
      });
    }

    host.querySelectorAll("[data-open-dag-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openNode(btn.getAttribute("data-open-dag-node"));
      });
    });

    host.querySelectorAll("[data-epi-fade]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.fadingLevel = Number(btn.getAttribute("data-epi-fade"));
        ui.epiRecallRevealed = false;
        renderSubTabBody();
      });
    });

    host.querySelectorAll("[data-epi-col]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ci = Number(btn.getAttribute("data-epi-col"));
        var ii = Number(btn.getAttribute("data-epi-item"));
        var next = getChainSelections(chain).slice();
        next[ci] = ii;
        ui.epiSelections[chain.id] = next;
        ui.epiRecallRevealed = false;
        renderSubTabBody();
      });
    });

    var randBtn = host.querySelector("[data-epi-random]");
    if (randBtn) {
      randBtn.addEventListener("click", function () {
        ui.epiSelections[chain.id] = chain.slots.map(function (col) {
          return Math.floor(Math.random() * col.items.length);
        });
        ui.epiRecallRevealed = false;
        renderSubTabBody();
      });
    }

    var epiSpeak = host.querySelector("[data-epi-speak]");
    if (epiSpeak) {
      epiSpeak.addEventListener("click", function () {
        speakText(assembledEn, "#alc-voice-badge");
      });
    }

    var epiDone = host.querySelector("[data-epi-done]");
    if (epiDone) {
      epiDone.addEventListener("click", function () {
        bumpAutopilot("output", false, 4);
        showToast("✓ Đã ghi nhận 1 lượt luyện câu Output hôm nay!");
      });
    }

    var revBtn = host.querySelector("[data-epi-reveal]");
    if (revBtn) {
      revBtn.addEventListener("click", function () {
        ui.epiRecallRevealed = true;
        renderSubTabBody();
      });
    }
    var hideBtn = host.querySelector("[data-epi-hide]");
    if (hideBtn) {
      hideBtn.addEventListener("click", function () {
        ui.epiRecallRevealed = false;
        renderSubTabBody();
      });
    }
  }

  // ---------------- SUB-TAB 4: 12 VI-EN SURGERIES & 4 DECISION STEPPERS ----------------
  function renderSurgerySubTab(host) {
    var data = getGrammarData();
    var steppers = data.decisionSteppers || [];
    var stepper = steppers.find(function (s) { return s.id === ui.activeStepperId; }) || steppers[0];
    if (stepper && (!ui.stepperCurrentId || !stepper.nodes[ui.stepperCurrentId])) {
      ui.stepperCurrentId = stepper.rootId;
    }

    var savedSurg = getSavedSurgeries();
    var surgeries = data.viEnSurgeries || [];
    var fixedCount = surgeries.filter(function (s) {
      return savedSurg[s.id] || (ui.surgeryState[s.id] && ui.surgeryState[s.id].solved);
    }).length;

    var html = "";

    // Part A: 4 Interactive 3-Second Decision Steppers
    html += '<div class="card" style="margin-bottom:16px;">';
    html += '<div class="card-header" style="margin-bottom:10px;">';
    html += '<div><h3 class="card-title" style="font-size:15.5px;">🧭 4 Cây Quyết Định 3 Giây (Tương Tác Có/Không)</h3>';
    html += '<p class="card-subtitle">Thay thế 4 trang bảng chữ khó nhớ bằng 2–3 cú bấm tìm ngay đáp án đúng</p></div>';
    html += renderVoiceBadgeHtml("surg-voice-badge");
    html += "</div>";
    html += '<div class="pill-row">';
    steppers.forEach(function (st) {
      html += '<button type="button" class="pill ' + (st.id === stepper.id ? "active" : "") + '" data-stepper-pick="' + escHtml(st.id) + '">' + escHtml(st.title_vi) + "</button>";
    });
    html += "</div>";

    if (stepper) {
      html += '<div class="decision-stepper-card">';
      html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">';
      html += '<span style="font-size:12px;font-weight:700;color:var(--purple);">' + escHtml(stepper.subtitle_vi) + "</span>";
      if (ui.stepperHistory.length || ui.stepperResult) {
        html += '<button type="button" class="btn btn-xs" data-stepper-reset>↺ Chọn lại từ đầu</button>';
      }
      html += "</div>";

      if (ui.stepperHistory.length) {
        html += '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">';
        ui.stepperHistory.forEach(function (h, idx) {
          html += '<span class="badge badge-purple">Bước ' + (idx + 1) + ": " + escHtml(h.choiceLabel) + "</span>";
        });
        html += "</div>";
      }

      if (ui.stepperResult) {
        var res = ui.stepperResult;
        html += '<div class="stepper-result-box">';
        html += '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">';
        html += '<span class="badge badge-green" style="font-size:13px;">🎯 Kết luận: ' + escHtml(res.badge) + "</span>";
        html += '<div style="display:flex;gap:6px;flex-wrap:wrap;">';
        html += '<button type="button" class="btn btn-xs" data-stepper-speak>🔊 Nghe ví dụ BrE</button>';
        if (res.nodeId) {
          html += '<button type="button" class="btn btn-xs" data-open-dag-node="' + escHtml(res.nodeId) + '">🗺️ Mở nút ' + escHtml(res.nodeId) + "</button>";
        }
        html += "</div></div>";
        html += '<div style="font-weight:800;font-size:15px;margin-bottom:4px;">' + escHtml(res.title_vi) + "</div>";
        html += '<div style="font-family:var(--mono);font-size:12.5px;font-weight:700;background:#fff;padding:6px 9px;border-radius:6px;border:1px solid #a7f3d0;margin-bottom:6px;">' + escHtml(res.formula) + "</div>";
        html += '<div style="font-size:13px;margin-bottom:6px;">' + escHtml(res.explain_vi) + "</div>";
        html += '<div style="font-size:13px;font-weight:700;">Ví dụ: ' + escHtml(res.example_en) + ' <span style="font-weight:400;">(' + escHtml(res.example_vi) + ")</span></div>";
        html += "</div>";
      } else {
        var stepNode = stepper.nodes[ui.stepperCurrentId];
        if (stepNode) {
          html += '<div class="stepper-question">Bước ' + (ui.stepperHistory.length + 1) + ": " + escHtml(stepNode.question_vi) + "</div>";
          if (stepNode.hint_vi) {
            html += '<div style="font-size:12.5px;color:var(--text-muted);margin:-6px 0 10px;">💡 Mẹo: ' + escHtml(stepNode.hint_vi) + "</div>";
          }
          html += '<div style="display:flex;flex-wrap:wrap;gap:8px;">';
          stepNode.choices.forEach(function (ch, ci) {
            html += '<button type="button" class="btn btn-primary btn-sm" data-stepper-choice="' + ci + '">' + escHtml(ch.label_vi) + "</button>";
          });
          html += "</div>";
        }
      }
      html += "</div>";
    }
    html += "</div>";

    // Part B: 12 Vietnamese-English Surgeries
    html += '<div class="card">';
    html += '<div class="card-header">';
    html += '<div><h3 class="card-title" style="font-size:15.5px;">🩺 Phẫu Thuật 12 Bẫy Việt–Anh Kinh Điển</h3>';
    html += '<p class="card-subtitle">Bước 1: Chạm vào chỗ sai trong câu · Bước 2: Chọn phương án sửa đúng để vá tận gốc</p></div>';
    html += '<span class="badge ' + (fixedCount === surgeries.length ? "badge-green" : "badge-amber") + '">Đã vá: ' + fixedCount + " / " + surgeries.length + " ca</span>";
    html += "</div>";

    html += '<div class="surgery-grid">';
    surgeries.forEach(function (s) {
      var local = ui.surgeryState[s.id] || { clickedIdx: null, chosenOpt: null, solved: !!savedSurg[s.id] };
      ui.surgeryState[s.id] = local;
      var solved = local.solved;

      html += '<div class="surgery-card ' + (solved ? "is-fixed" : "") + '">';
      html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;flex-wrap:wrap;">';
      html += '<span class="q-id">' + escHtml(s.id) + "</span>";
      html += '<div style="display:flex;gap:4px;align-items:center;">';
      if (s.core_ref) html += '<span class="badge badge-purple">' + escHtml(s.core_ref) + "</span>";
      html += '<button type="button" class="linked-chip" style="padding:2px 7px;font-size:11px;" data-open-dag-node="' + escHtml(s.nodeId) + '">🗺️ ' + escHtml(s.nodeId) + "</button>";
      html += "</div></div>";

      html += '<div style="font-weight:700;font-size:13.5px;margin-bottom:4px;">' + escHtml(s.title_vi) + "</div>";
      html += '<div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;">💭 Tư duy Việt: <em>"' + escHtml(s.vi_thought) + '"</em></div>';

      // Clickable broken tokens
      html += '<div class="surgery-wrong-line">';
      html += '<div style="font-size:11px;font-weight:700;margin-bottom:5px;opacity:.85;">' + (solved ? "❌ Câu lỗi gốc:" : "👆 Chạm vào từ bị sai:") + "</div>";
      html += '<div style="display:flex;flex-wrap:wrap;gap:4px;">';
      s.tokens.forEach(function (tok, tidx) {
        var isPicked = local.clickedIdx === tidx;
        var isWrongTok = tidx === s.wrong_idx;
        var tokStyle = "border:1px solid rgba(153,27,27,.28);background:#fff;color:#991b1b;border-radius:6px;padding:2px 7px;font-size:13px;font-weight:700;cursor:pointer;";
        if (solved && isWrongTok) {
          tokStyle = "border:1.5px solid #dc2626;background:#fee2e2;color:#991b1b;text-decoration:line-through;border-radius:6px;padding:2px 7px;font-size:13px;font-weight:800;";
        } else if (isPicked && isWrongTok) {
          tokStyle = "border:1.5px solid #d97706;background:#fef3c7;color:#92400e;border-radius:6px;padding:2px 7px;font-size:13px;font-weight:800;";
        } else if (isPicked && !isWrongTok) {
          tokStyle = "border:1px solid #cbd5e1;background:#f1f5f9;color:#64748b;border-radius:6px;padding:2px 7px;font-size:13px;";
        }
        html += '<button type="button" style="' + tokStyle + '" data-surg-id="' + escHtml(s.id) + '" data-surg-tok="' + tidx + '">' + escHtml(tok) + "</button>";
      });
      html += "</div>";
      if (local.clickedIdx !== null && local.clickedIdx !== s.wrong_idx && !solved) {
        html += '<div style="font-size:11.5px;margin-top:5px;color:#b45309;">Chưa trúng chỗ lỗi! Hãy để ý từ "' + escHtml(s.wrong_span) + '" hoặc chọn cách sửa bên dưới.</div>';
      }
      html += "</div>";

      // Repair choices
      html += '<div style="display:flex;flex-direction:column;gap:5px;">';
      s.options.forEach(function (opt, oidx) {
        var cls = "opt-btn";
        if (solved && oidx === s.answer) cls += " opt-correct";
        else if (local.chosenOpt === oidx && oidx !== s.answer) cls += " opt-wrong";
        html += '<button type="button" class="' + cls + '" style="padding:6px 10px;font-size:12.5px;" data-surg-opt-id="' + escHtml(s.id) + '" data-surg-opt="' + oidx + '">';
        html += '<span class="opt-letter">' + String.fromCharCode(65 + oidx) + ".</span> <span>" + escHtml(opt) + "</span></button>";
      });
      html += "</div>";

      if (solved) {
        html += '<div class="surgery-fixed-line">';
        html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">';
        html += '<span>✓ ' + escHtml(s.correct_en) + "</span>";
        html += '<button type="button" class="btn btn-xs" data-surg-speak="' + escHtml(s.id) + '">🔊</button>';
        html += "</div>";
        html += '<div style="font-size:12px;font-weight:500;margin-top:4px;color:#065f46;">' + escHtml(s.explain_vi) + "</div>";
        html += "</div>";
      }

      html += "</div>";
    });
    html += "</div></div>";

    host.innerHTML = html;

    // Bind Decision Stepper events
    host.querySelectorAll("[data-stepper-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.activeStepperId = btn.getAttribute("data-stepper-pick");
        var picked = steppers.find(function (s) { return s.id === ui.activeStepperId; });
        ui.stepperCurrentId = picked ? picked.rootId : null;
        ui.stepperHistory = [];
        ui.stepperResult = null;
        renderSubTabBody();
      });
    });

    var resetStepBtn = host.querySelector("[data-stepper-reset]");
    if (resetStepBtn && stepper) {
      resetStepBtn.addEventListener("click", function () {
        ui.stepperCurrentId = stepper.rootId;
        ui.stepperHistory = [];
        ui.stepperResult = null;
        renderSubTabBody();
      });
    }

    host.querySelectorAll("[data-stepper-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!stepper) return;
        var stepNode = stepper.nodes[ui.stepperCurrentId];
        if (!stepNode) return;
        var ch = stepNode.choices[Number(btn.getAttribute("data-stepper-choice"))];
        if (!ch) return;
        ui.stepperHistory.push({ stepId: ui.stepperCurrentId, choiceLabel: ch.label_vi });
        if (ch.result) {
          ui.stepperResult = ch.result;
        } else if (ch.next) {
          ui.stepperCurrentId = ch.next;
        }
        renderSubTabBody();
      });
    });

    var stepSpeak = host.querySelector("[data-stepper-speak]");
    if (stepSpeak && ui.stepperResult) {
      stepSpeak.addEventListener("click", function () {
        speakText(ui.stepperResult.example_en, "#surg-voice-badge");
      });
    }

    host.querySelectorAll("[data-open-dag-node]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openNode(btn.getAttribute("data-open-dag-node"));
      });
    });

    // Bind Surgery tokens & options
    host.querySelectorAll("[data-surg-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-surg-id");
        var tidx = Number(btn.getAttribute("data-surg-tok"));
        ui.surgeryState[sid] = ui.surgeryState[sid] || { clickedIdx: null, chosenOpt: null, solved: false };
        ui.surgeryState[sid].clickedIdx = tidx;
        renderSubTabBody();
      });
    });

    host.querySelectorAll("[data-surg-opt-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-surg-opt-id");
        var oidx = Number(btn.getAttribute("data-surg-opt"));
        var surg = surgeries.find(function (x) { return x.id === sid; });
        if (!surg) return;
        ui.surgeryState[sid] = ui.surgeryState[sid] || { clickedIdx: null, chosenOpt: null, solved: false };
        ui.surgeryState[sid].chosenOpt = oidx;
        if (oidx === surg.answer) {
          ui.surgeryState[sid].solved = true;
          saveRepairedSurgery(sid);
          showToast("🩺 Đã phẫu thuật thành công " + sid + "!");
        }
        renderSubTabBody();
      });
    });

    host.querySelectorAll("[data-surg-speak]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-surg-speak");
        var surg = surgeries.find(function (x) { return x.id === sid; });
        if (surg) speakText(surg.correct_en, "#surg-voice-badge");
      });
    });
  }

  // ---------------- SHELL & SUB-TAB ROUTING ----------------
  function renderSubTabBody() {
    if (!ui.rootEl) return;
    var headerStatsEl = ui.rootEl.querySelector("#gram-header-stats");
    if (headerStatsEl) {
      var stats = getGrammarStats();
      headerStatsEl.innerHTML =
        '<span class="badge badge-green">Đã mở: ' + stats.mastered + " / " + stats.total + " nút</span> " +
        '<span class="badge badge-blue">Frontier: ' + stats.frontier + "</span> " +
        (stats.due > 0 ? '<span class="badge badge-amber">Cần ôn: ' + stats.due + "</span>" : "");
    }

    ui.rootEl.querySelectorAll("[data-gram-subtab]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-gram-subtab") === ui.subTab);
    });

    var body = ui.rootEl.querySelector("#gram-subtab-body");
    if (!body) return;

    if (ui.subTab === "dag") renderDagSubTab(body);
    else if (ui.subTab === "tenses") renderTensesSubTab(body);
    else if (ui.subTab === "alchemy") renderAlchemySubTab(body);
    else if (ui.subTab === "surgery") renderSurgerySubTab(body);
  }

  function mount(containerEl) {
    var el = null;
    if (typeof containerEl === "string") el = global.document && global.document.querySelector(containerEl);
    else if (containerEl && containerEl.nodeType === 1) el = containerEl;
    else if (global.document) el = global.document.getElementById(ROOT_ID);

    if (!el) return false;
    var data = getGrammarData();
    if (!data) {
      el.innerHTML = '<div class="card"><p style="color:var(--danger);font-weight:700;">Chưa nạp được dữ liệu Ngữ pháp (data/grammar_foundation.js).</p></div>';
      return false;
    }

    // Respect userProfile mode default on first mount for 6-tense toggle
    if (!ui.mounted) {
      var st = getStoreSafe();
      var mode = st && st.userProfile && st.userProfile.mode;
      ui.core6Only = mode !== "exam";
    }

    ui.rootEl = el;
    ui.mounted = true;

    var tabs = [
      { id: "dag", label: "🗺️ Đồ Thị Tiên Quyết (36 Nút)" },
      { id: "tenses", label: "⏱️ Lưới Thì 2D (6 ↔ 12 Thì)" },
      { id: "alchemy", label: "⚗️ Lò Luyện Câu (Alchemy & EPI)" },
      { id: "surgery", label: "🩺 12 Bẫy Việt–Anh & 4 Cây 3 Giây" }
    ];

    var shell = "";
    shell += '<div class="card" style="margin-bottom:14px;">';
    shell += '<div class="card-header" style="margin-bottom:10px;">';
    shell += '<div>';
    shell += '<h2 class="card-title">📐 Ngữ Pháp Nền Tảng 4 Tầng (A0 → B2 Pareto 80/20)</h2>';
    shell += '<p class="card-subtitle">Học đúng 36 nút cốt lõi thay vì sách 500 trang · Khớp 75 câu Core Mocks &amp; 5 Khung Speaking §259</p>';
    shell += "</div>";
    shell += '<div id="gram-header-stats" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"></div>';
    shell += "</div>";
    shell += '<div class="gram-subtabs" style="margin-bottom:0;">';
    tabs.forEach(function (tb) {
      shell += '<button type="button" class="pill ' + (ui.subTab === tb.id ? "active" : "") + '" data-gram-subtab="' + tb.id + '">' + escHtml(tb.label) + "</button>";
    });
    shell += "</div></div>";
    shell += '<div id="gram-subtab-body"></div>';

    el.innerHTML = shell;

    el.querySelectorAll("[data-gram-subtab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.subTab = btn.getAttribute("data-gram-subtab");
        renderSubTabBody();
      });
    });

    renderSubTabBody();
    return true;
  }

  function openNode(rawId) {
    var r = rawNodeId(rawId);
    var node = findNode(r);
    if (!node) return false;
    ui.subTab = "dag";
    ui.dagFilter = pickFilterForNode(node);
    ui.selectedNodeId = node.id;
    ui.revealedIds[node.id] = true;

    if (!ui.rootEl || !ui.mounted) {
      mount();
    } else {
      renderSubTabBody();
    }

    try {
      var insp = ui.rootEl && ui.rootEl.querySelector("#gram-inspector");
      if (insp && typeof insp.scrollIntoView === "function") {
        insp.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } catch (e) {}
    return true;
  }

  function openSubTab(tabId) {
    if (["dag", "tenses", "alchemy", "surgery"].indexOf(tabId) !== -1) {
      ui.subTab = tabId;
    }
    if (!ui.rootEl || !ui.mounted) {
      mount();
    } else {
      renderSubTabBody();
    }
  }

  APTIS.modules.grammar = {
    mount: mount,
    init: mount,
    openNode: openNode,
    openSubTab: openSubTab,
    refresh: renderSubTabBody
  };

  // Auto-mount safely when DOM is ready if #grammar-studio-root is already present
  if (global.document) {
    var tryAutoMount = function () {
      var target = global.document.getElementById(ROOT_ID);
      if (target && !ui.mounted) {
        mount(target);
      }
    };
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", tryAutoMount);
    } else {
      tryAutoMount();
    }
  }
})(window);
