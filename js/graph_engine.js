/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — Shared SVG Graph Engine Shell
   IIFE Classic Script -> window.APTIS.graph
   Supports: layered_dag (TB/LR), radial (35-pass AABB), grid_matrix, manual_xy
   Features: viewBox Drag-Pan & Cursor Wheel Zoom, 6 Cognitive States,
             Blindfold Toggle, Hard-Cap anti-hairball, Edge-Label Anti-Occlusion
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  var SVG_NS = "http://www.w3.org/2000/svg";

  var STATE_STYLES = {
    fogged:   { cls: "is-fogged",   icon: "🔒", fill: "#f8fafc", stroke: "#cbd5e1", text: "#94a3b8", sub: "#94a3b8" },
    frontier: { cls: "is-frontier", icon: "🔓", fill: "#eff6ff", stroke: "#2563eb", text: "#1e3a8a", sub: "#2563eb" },
    mastered: { cls: "is-mastered", icon: "✓",  fill: "#ecfdf5", stroke: "#059669", text: "#065f46", sub: "#059669" },
    due:      { cls: "is-due",      icon: "⏰", fill: "#fffbeb", stroke: "#d97706", text: "#92400e", sub: "#b45309" },
    decaying: { cls: "is-decaying", icon: "🌿", fill: "#f7fee7", stroke: "#65a30d", text: "#3f6212", sub: "#4d7c0f" },
    bleeding: { cls: "is-bleeding", icon: "!",  fill: "#fef2f2", stroke: "#dc2626", text: "#991b1b", sub: "#dc2626" }
  };

  var STATE_PRIORITY = {
    bleeding: 0,
    due: 1,
    frontier: 2,
    decaying: 3,
    mastered: 4,
    fogged: 5
  };

  var EDGE_COLORS = {
    collocation: "#2563eb",
    upgrade: "#059669",
    antonym: "#dc2626",
    anti_collocation: "#dc2626",
    confusable: "#d97706",
    prereq: "#64748b",
    family: "#7c3aed",
    compound: "#0f766e",
    related: "#64748b"
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function wrapText(text, maxChars, maxLines) {
    var words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    var mc = maxChars || 18;
    var ml = maxLines || 2;
    var lines = [];
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!cur) {
        cur = w;
      } else if ((cur + " " + w).length <= mc) {
        cur += " " + w;
      } else {
        lines.push(cur);
        cur = w;
        if (lines.length === ml - 1) {
          var rest = [cur].concat(words.slice(i + 1)).join(" ");
          lines.push(rest.length > mc ? rest.slice(0, Math.max(1, mc - 1)) + "…" : rest);
          return lines;
        }
      }
    }
    if (cur) lines.push(cur.length > mc + 2 ? cur.slice(0, mc) + "…" : cur);
    return lines.slice(0, ml);
  }

  function estWidth(txt) {
    var s = String(txt || "");
    var w = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if ("WMQOUGD@#%&".indexOf(ch) !== -1) w += 7.9;
      else if ("il.,':;!|· ".indexOf(ch) !== -1) w += 3.8;
      else if (ch >= "A" && ch <= "Z") w += 6.9;
      else w += 5.9;
    }
    return Math.max(44, Math.ceil(w + 14));
  }

  function rectsCollide(ax, ay, aw, ah, bx, by, bw, bh, pad) {
    var p = pad || 0;
    return Math.abs(ax - bx) < (aw + bw) / 2 + p && Math.abs(ay - by) < (ah + bh) / 2 + p;
  }

  function edgeBorderPoint(cx, cy, tx, ty, bw, bh, pad) {
    var dx = tx - cx;
    var dy = ty - cy;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return { x: cx, y: cy };
    var hw = bw / 2 + (pad || 0);
    var hh = bh / 2 + (pad || 0);
    var sx = Math.abs(dx) > 0.01 ? hw / Math.abs(dx) : Infinity;
    var sy = Math.abs(dy) > 0.01 ? hh / Math.abs(dy) : Infinity;
    var t = Math.min(sx, sy, 1);
    return { x: cx + dx * t, y: cy + dy * t };
  }

  function resolveContainer(containerEl) {
    if (!containerEl || !global.document) return null;
    if (typeof containerEl === "string") return global.document.querySelector(containerEl);
    return containerEl;
  }

  function normalizeStateResult(rawState) {
    if (!rawState) return { status: "frontier" };
    if (typeof rawState === "string") {
      return { status: STATE_STYLES[rawState] ? rawState : "frontier" };
    }
    if (typeof rawState === "object") {
      var s = String(rawState.status || "frontier").toLowerCase();
      return Object.assign({}, rawState, { status: STATE_STYLES[s] ? s : "frontier" });
    }
    return { status: "frontier" };
  }

  function computeTopoTiers(nodes, edges) {
    var tierMap = {};
    var indeg = {};
    var adj = {};
    nodes.forEach(function (n) {
      tierMap[n.id] = 0;
      indeg[n.id] = 0;
      adj[n.id] = [];
    });
    edges.forEach(function (e) {
      if (adj[e.source] && tierMap[e.target] !== undefined && e.source !== e.target) {
        adj[e.source].push(e.target);
        indeg[e.target]++;
      }
    });
    var q = [];
    Object.keys(indeg).forEach(function (id) {
      if (indeg[id] === 0) q.push(id);
    });
    var visited = 0;
    while (q.length && visited < nodes.length * 3) {
      var u = q.shift();
      visited++;
      var nexts = adj[u] || [];
      for (var i = 0; i < nexts.length; i++) {
        var v = nexts[i];
        if (tierMap[v] < tierMap[u] + 1) {
          tierMap[v] = tierMap[u] + 1;
        }
        indeg[v]--;
        if (indeg[v] <= 0) q.push(v);
      }
    }
    return tierMap;
  }

  function createCanvas(containerEl, options) {
    var root = resolveContainer(containerEl);
    if (!root) throw new Error("APTIS.graph.createCanvas: container element not found");
    var opts = options && typeof options === "object" ? options : {};

    var baseW = Number(opts.width) || 960;
    var baseH = Number(opts.height) || 640;
    var minZoom = Number(opts.minZoom) || 0.45;
    var maxZoom = Number(opts.maxZoom) || 2.8;
    var maxVisibleDefault = Number(opts.maxVisibleNodes) || 24;
    var showToolbar = opts.showToolbar !== false;
    var showLegend = opts.showLegend !== false;

    var blindfold = !!opts.blindfold;
    var revealedIds = {};
    var lastConfig = null;
    var didDrag = false;
    var uid = "ag_" + Math.random().toString(36).slice(2, 8);

    var baseBox = { x: 0, y: 0, w: baseW, h: baseH };
    var curBox = { x: 0, y: 0, w: baseW, h: baseH };

    root.innerHTML = "";
    var shell = global.document.createElement("div");
    shell.className = "aptis-graph-shell graph-shell" + (blindfold ? " is-blindfolded" : "");

    var toolbar = null;
    var titleEl = null;
    var countEl = null;
    var blindBtn = null;
    var resetZoomBtn = null;

    if (showToolbar) {
      toolbar = global.document.createElement("div");
      toolbar.className = "aptis-graph-toolbar graph-toolbar";
      toolbar.innerHTML =
        '<div class="aptis-graph-toolbar-left">' +
        '<strong class="aptis-graph-title" style="font-size:13.5px;">' + esc(opts.title || "Sơ đồ tri thức") + "</strong>" +
        '<span class="badge badge-slate aptis-graph-count">0 nút</span>' +
        "</div>" +
        '<div class="aptis-graph-toolbar-right">' +
        '<button type="button" class="btn-blindfold' + (blindfold ? " is-active" : "") + '" aria-pressed="' + (blindfold ? "true" : "false") + '" title="Che nhãn phụ để tự nhớ lại trước khi bấm mở">' +
        (blindfold ? "🙈 Đang che nhãn" : "👁️ Che nhãn") +
        "</button>" +
        '<div class="zoom-group" aria-label="Thu phóng sơ đồ">' +
        '<button type="button" class="zoom-btn" data-ag-zoom="out" title="Thu nhỏ">−</button>' +
        '<button type="button" class="zoom-btn" data-ag-zoom="fit" title="Vừa khung">Fit</button>' +
        '<button type="button" class="zoom-btn" data-ag-zoom="reset" title="Đặt lại 100%">100%</button>' +
        '<button type="button" class="zoom-btn" data-ag-zoom="in" title="Phóng to">+</button>' +
        "</div>" +
        "</div>";
      shell.appendChild(toolbar);
      titleEl = toolbar.querySelector(".aptis-graph-title");
      countEl = toolbar.querySelector(".aptis-graph-count");
      blindBtn = toolbar.querySelector(".btn-blindfold");
      resetZoomBtn = toolbar.querySelector('[data-ag-zoom="reset"]');
    }

    var capNotice = global.document.createElement("div");
    capNotice.className = "aptis-graph-cap-notice";
    capNotice.style.display = "none";
    shell.appendChild(capNotice);

    var viewport = global.document.createElement("div");
    viewport.className = "aptis-graph-viewport graph-viewport";
    var svg = global.document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "aptis-graph-svg graph-svg");
    svg.setAttribute("viewBox", "0 0 " + baseW + " " + baseH);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", opts.title || "Interactive SVG Knowledge Graph");
    viewport.appendChild(svg);
    shell.appendChild(viewport);

    if (showLegend) {
      var legend = global.document.createElement("div");
      legend.className = "aptis-graph-legend legend-row";
      legend.innerHTML =
        '<span class="legend-item"><span class="cluster-dot" style="background:#cbd5e1;"></span>🔒 Chưa mở</span>' +
        '<span class="legend-item"><span class="cluster-dot" style="background:#2563eb;"></span>🔓 Sẵn sàng</span>' +
        '<span class="legend-item"><span class="cluster-dot" style="background:#059669;"></span>✓ Vững</span>' +
        '<span class="legend-item"><span class="cluster-dot" style="background:#d97706;"></span>⏰ Đến hạn</span>' +
        '<span class="legend-item"><span class="cluster-dot" style="background:#65a30d;"></span>🌿 Đang mờ</span>' +
        '<span class="legend-item"><span class="cluster-dot" style="background:#dc2626;"></span>! Lỗi/Yếu</span>';
      shell.appendChild(legend);
    }

    root.appendChild(shell);

    function applyViewBox() {
      svg.setAttribute(
        "viewBox",
        curBox.x.toFixed(1) + " " + curBox.y.toFixed(1) + " " + curBox.w.toFixed(1) + " " + curBox.h.toFixed(1)
      );
      if (resetZoomBtn) {
        var pct = Math.round((baseBox.w / Math.max(1, curBox.w)) * 100);
        resetZoomBtn.textContent = pct + "%";
      }
    }

    function fit() {
      curBox = { x: baseBox.x, y: baseBox.y, w: baseBox.w, h: baseBox.h };
      applyViewBox();
    }

    function setZoom(factor, anchorRx, anchorRy) {
      var z = Math.max(minZoom, Math.min(maxZoom, Number(factor) || 1));
      var rx = typeof anchorRx === "number" ? anchorRx : 0.5;
      var ry = typeof anchorRy === "number" ? anchorRy : 0.5;
      var px = curBox.x + rx * curBox.w;
      var py = curBox.y + ry * curBox.h;
      var nw = baseBox.w / z;
      var nh = baseBox.h / z;
      curBox.w = nw;
      curBox.h = nh;
      curBox.x = px - rx * nw;
      curBox.y = py - ry * nh;
      applyViewBox();
    }

    function setBlindfold(val) {
      blindfold = !!val;
      if (!blindfold) revealedIds = {};
      shell.classList.toggle("is-blindfolded", blindfold);
      if (blindBtn) {
        blindBtn.classList.toggle("is-active", blindfold);
        blindBtn.setAttribute("aria-pressed", blindfold ? "true" : "false");
        blindBtn.textContent = blindfold ? "🙈 Đang che nhãn" : "👁️ Che nhãn";
      }
      if (typeof opts.onBlindfoldChange === "function") {
        try { opts.onBlindfoldChange(blindfold); } catch (e) {}
      }
      if (lastConfig) {
        render(Object.assign({}, lastConfig, { blindfold: blindfold }));
      }
    }

    if (blindBtn) {
      blindBtn.addEventListener("click", function () {
        setBlindfold(!blindfold);
      });
    }

    if (toolbar) {
      toolbar.querySelectorAll("[data-ag-zoom]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var act = btn.getAttribute("data-ag-zoom");
          var curZoom = baseBox.w / Math.max(1, curBox.w);
          if (act === "in") setZoom(curZoom * 1.22);
          else if (act === "out") setZoom(curZoom / 1.22);
          else fit();
        });
      });
    }

    // --- Pointer Drag-to-Pan (without stealing clicks <= 5px) ---
    var dragState = null;

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      didDrag = false;
      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        boxX: curBox.x,
        boxY: curBox.y,
        captured: false
      };
    }

    function onPointerMove(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      var dxPx = e.clientX - dragState.startX;
      var dyPx = e.clientY - dragState.startY;
      if (!dragState.captured && Math.hypot(dxPx, dyPx) > 5) {
        dragState.captured = true;
        didDrag = true;
        viewport.classList.add("is-dragging");
        try {
          if (typeof viewport.setPointerCapture === "function") {
            viewport.setPointerCapture(e.pointerId);
          }
        } catch (err) {}
      }
      if (!dragState.captured) return;
      var rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var scaleX = curBox.w / rect.width;
      var scaleY = curBox.h / rect.height;
      curBox.x = dragState.boxX - dxPx * scaleX;
      curBox.y = dragState.boxY - dyPx * scaleY;
      applyViewBox();
    }

    function onPointerUp(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      if (dragState.captured) {
        try {
          if (typeof viewport.releasePointerCapture === "function") {
            viewport.releasePointerCapture(e.pointerId);
          }
        } catch (err) {}
      }
      viewport.classList.remove("is-dragging");
      dragState = null;
      if (didDrag) {
        setTimeout(function () { didDrag = false; }, 0);
      }
    }

    function onWheel(e) {
      e.preventDefault();
      var rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      var ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      var curZoom = baseBox.w / Math.max(1, curBox.w);
      var factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      setZoom(curZoom * factor, rx, ry);
    }

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerUp);
    viewport.addEventListener("wheel", onWheel, { passive: false });

    function render(config) {
      var cfg = config && typeof config === "object" ? config : {};
      var layoutChanged = !lastConfig || lastConfig.layout !== cfg.layout || lastConfig.nodes !== cfg.nodes;
      lastConfig = cfg;

      if (typeof cfg.blindfold === "boolean" && cfg.blindfold !== blindfold) {
        blindfold = cfg.blindfold;
        if (!blindfold) revealedIds = {};
        shell.classList.toggle("is-blindfolded", blindfold);
        if (blindBtn) {
          blindBtn.classList.toggle("is-active", blindfold);
          blindBtn.setAttribute("aria-pressed", blindfold ? "true" : "false");
          blindBtn.textContent = blindfold ? "🙈 Đang che nhãn" : "👁️ Che nhãn";
        }
      }

      if (titleEl && cfg.title) titleEl.textContent = cfg.title;

      var rawNodes = Array.isArray(cfg.nodes) ? cfg.nodes : [];
      var rawEdges = Array.isArray(cfg.edges) ? cfg.edges : [];
      var selectedId = cfg.selectedId != null ? String(cfg.selectedId) : null;
      var getNodeStateFn = typeof cfg.getNodeState === "function" ? cfg.getNodeState : null;
      var maxVisible = Number(cfg.maxVisible) || maxVisibleDefault;
      var layout = cfg.layout || "layered_dag";

      // Resolve cognitive states for all candidate nodes
      var stateById = {};
      rawNodes.forEach(function (n) {
        var stRaw = getNodeStateFn ? getNodeStateFn(n) : (n.state || "frontier");
        stateById[String(n.id)] = normalizeStateResult(stRaw);
      });

      // Smart Hard-Cap against Hairball Overload
      var visibleNodes = rawNodes.slice();
      var capped = false;
      if (visibleNodes.length > maxVisible) {
        capped = true;
        visibleNodes.sort(function (a, b) {
          var aid = String(a.id);
          var bid = String(b.id);
          if (aid === selectedId) return -1;
          if (bid === selectedId) return 1;
          if (a.isHub && !b.isHub) return -1;
          if (b.isHub && !a.isHub) return 1;
          var pa = STATE_PRIORITY[stateById[aid].status];
          var pb = STATE_PRIORITY[stateById[bid].status];
          if (pa !== pb) return pa - pb;
          return 0;
        });
        visibleNodes = visibleNodes.slice(0, maxVisible);
      }

      if (capNotice) {
        if (capped) {
          capNotice.style.display = "block";
          capNotice.textContent =
            "⚠️ Đang hiển thị " +
            visibleNodes.length +
            "/" +
            rawNodes.length +
            " nút ưu tiên (ngưỡng chống rối mắt " +
            maxVisible +
            " nút). Hãy chọn bộ lọc Tầng/Cụm để xem chi tiết phần còn lại.";
        } else {
          capNotice.style.display = "none";
        }
      }

      var nodeMap = {};
      var nodes = visibleNodes.map(function (n, idx) {
        var copy = Object.assign({}, n, { id: String(n.id != null ? n.id : "n_" + idx) });
        nodeMap[copy.id] = copy;
        return copy;
      });

      var hubIdAllowed = cfg.hub && cfg.hub.id != null ? String(cfg.hub.id) : null;
      var hasEndpoint = function (id) {
        return !!nodeMap[id] || (hubIdAllowed !== null && id === hubIdAllowed);
      };

      var edges = rawEdges
        .map(function (e, idx) {
          return {
            id: e.id != null ? String(e.id) : "e_" + idx,
            source: String(e.source || e.from || ""),
            target: String(e.target || e.to || ""),
            label: String(e.label || ""),
            type: String(e.type || e.relation || "related").toLowerCase(),
            style: e.style === "dashed" || e.dashed === true || e.type === "anti_collocation" ? "dashed" : "solid",
            raw: e
          };
        })
        .filter(function (e) {
          return e.source && e.target && hasEndpoint(e.source) && hasEndpoint(e.target);
        });

      if (countEl) {
        countEl.textContent = nodes.length + " nút · " + edges.length + " cạnh";
      }

      if (!nodes.length) {
        baseBox = { x: 0, y: 0, w: baseW, h: baseH };
        fit();
        svg.innerHTML =
          '<text x="' +
          baseW / 2 +
          '" y="' +
          baseH / 2 +
          '" text-anchor="middle" fill="#64748b" font-size="14.5" font-weight="600">' +
          esc(cfg.emptyText || "Không có nút nào khớp bộ lọc hiện tại.") +
          "</text>";
        return;
      }

      var W = baseW;
      var H = baseH;
      var boxMap = {}; // id -> { x, y, w, h, lines, sub }
      var extraBgMarkup = "";
      var centerHub = null;

      // === LAYOUT 1: LAYERED DAG (LR / TB) ===
      if (layout === "layered_dag") {
        var dir = String(cfg.direction || "TB").toUpperCase();
        var topoTiers = computeTopoTiers(nodes, edges);
        var groups = {};
        nodes.forEach(function (n) {
          var tKey =
            typeof n.tier === "number"
              ? n.tier
              : typeof n.col === "number"
                ? n.col
                : topoTiers[n.id] || 0;
          if (!groups[tKey]) groups[tKey] = [];
          groups[tKey].push(n);
        });
        var tierKeys = Object.keys(groups)
          .map(Number)
          .sort(function (a, b) { return a - b; });

        var maxPerBand = dir === "TB" ? 5 : 6;
        var expandedBands = [];
        tierKeys.forEach(function (tk) {
          var arr = groups[tk];
          for (var i = 0; i < arr.length; i += maxPerBand) {
            expandedBands.push({ tier: tk, items: arr.slice(i, i + maxPerBand), isSplit: i > 0 });
          }
        });

        var nw = dir === "TB" ? 168 : 176;
        var nh = 56;
        if (dir === "TB") {
          var maxCols = 1;
          expandedBands.forEach(function (b) { if (b.items.length > maxCols) maxCols = b.items.length; });
          W = Math.max(baseW, maxCols * (nw + 28) + 80);
          H = Math.max(540, expandedBands.length * (nh + 66) + 70);
          var yStep = (H - 96) / Math.max(1, expandedBands.length - 1);
          expandedBands.forEach(function (band, bi) {
            var cy = expandedBands.length === 1 ? H / 2 : 56 + bi * yStep;
            var count = band.items.length;
            var spanW = W - 90;
            var xStep = count === 1 ? 0 : Math.min(205, spanW / Math.max(1, count));
            var totalRowW = (count - 1) * xStep;
            var startX = W / 2 - totalRowW / 2;
            band.items.forEach(function (n, idx) {
              n._x = count === 1 ? W / 2 : startX + idx * xStep;
              n._y = cy;
              n._w = nw;
              n._h = nh;
            });
          });
        } else {
          var maxRows = 1;
          expandedBands.forEach(function (b) { if (b.items.length > maxRows) maxRows = b.items.length; });
          W = Math.max(baseW, expandedBands.length * (nw + 80) + 70);
          H = Math.max(540, maxRows * (nh + 32) + 80);
          var xBandStep = (W - 220) / Math.max(1, expandedBands.length - 1);
          expandedBands.forEach(function (band, bi) {
            var cx = expandedBands.length === 1 ? W / 2 : 110 + bi * xBandStep;
            var count = band.items.length;
            var yStepL = count === 1 ? 0 : Math.min(110, (H - 80) / Math.max(1, count));
            var totalColH = (count - 1) * yStepL;
            var startY = H / 2 - totalColH / 2;
            band.items.forEach(function (n, idx) {
              n._x = cx;
              n._y = count === 1 ? H / 2 : startY + idx * yStepL;
              n._w = nw;
              n._h = nh;
            });
          });
        }
      }

      // === LAYOUT 2: RADIAL (1 Hub + <=18 Satellites + 35-Pass AABB) ===
      else if (layout === "radial") {
        W = Math.max(960, baseW);
        H = Math.max(640, baseH);
        var CX = W / 2;
        var CY = H / 2;

        var hubNode = null;
        var satellites = [];
        for (var i = 0; i < nodes.length; i++) {
          if (!hubNode && nodes[i].isHub) hubNode = nodes[i];
          else satellites.push(nodes[i]);
        }
        if (satellites.length > 18) {
          satellites = satellites.slice(0, 18);
          nodes = hubNode ? [hubNode].concat(satellites) : satellites.slice();
          nodeMap = {};
          nodes.forEach(function (n) { nodeMap[n.id] = n; });
          edges = edges.filter(function (e) { return hasEndpoint(e.source) && hasEndpoint(e.target); });
        }

        if (hubNode) {
          hubNode._x = CX;
          hubNode._y = CY;
          hubNode._w = 160;
          hubNode._h = 58;
          centerHub = { id: hubNode.id, x: CX, y: CY, w: 160, h: 58, isNode: true };
        } else {
          var hubTitle = (cfg.hub && cfg.hub.label) || cfg.hubTitle || cfg.title || "CORE HUB";
          var hubSub = (cfg.hub && cfg.hub.sublabel) || satellites.length + " mục";
          var hubCol = (cfg.hub && cfg.hub.color) || "#0f172a";
          centerHub = {
            id: (cfg.hub && cfg.hub.id) || "__center_hub__",
            x: CX,
            y: CY,
            w: 142,
            h: 142,
            label: hubTitle,
            sublabel: hubSub,
            color: hubCol,
            isNode: false
          };
          satellites.forEach(function (s) {
            var hasEdge = edges.some(function (e) { return e.source === s.id || e.target === s.id; });
            if (!hasEdge) {
              edges.push({
                id: "__hub_" + s.id,
                source: centerHub.id,
                target: s.id,
                label: "",
                type: "related",
                style: "solid"
              });
            }
          });
        }

        var nSat = satellites.length;
        if (nSat >= 9) {
          var innerCount = Math.floor(nSat / 2);
          var outerCount = nSat - innerCount;
          for (var si = 0; si < innerCount; si++) {
            var a1 = -Math.PI / 2 + (Math.PI * 2 * si) / Math.max(1, innerCount);
            satellites[si]._x = CX + Math.cos(a1) * 228;
            satellites[si]._y = CY + Math.sin(a1) * 158;
          }
          for (var sj = 0; sj < outerCount; sj++) {
            var a2 = -Math.PI / 2 + (Math.PI * 2 * (sj + 0.5)) / Math.max(1, outerCount);
            var sn = satellites[innerCount + sj];
            sn._x = CX + Math.cos(a2) * 355;
            sn._y = CY + Math.sin(a2) * 242;
          }
        } else {
          for (var sk = 0; sk < nSat; sk++) {
            var a0 = -Math.PI / 2 + (Math.PI * 2 * sk) / Math.max(1, nSat);
            satellites[sk]._x = CX + Math.cos(a0) * 285;
            satellites[sk]._y = CY + Math.sin(a0) * 195;
          }
        }

        satellites.forEach(function (s) {
          var lw = estWidth(s.label);
          s._w = Math.max(124, Math.min(192, lw + 38));
          s._h = 46;
        });

        // 35-Pass AABB Collision Separation
        for (var pass = 0; pass < 35; pass++) {
          var moved = false;
          for (var aIdx = 0; aIdx < satellites.length; aIdx++) {
            var a = satellites[aIdx];
            // Push away from center hub
            if (rectsCollide(a._x, a._y, a._w, a._h, CX, CY, centerHub.w + 18, centerHub.h + 18, 8)) {
              var dxC = a._x - CX;
              var dyC = a._y - CY;
              var dC = Math.max(1, Math.hypot(dxC, dyC));
              a._x += (dxC / dC) * 16;
              a._y += (dyC / dC) * 16;
              moved = true;
            }
            for (var bIdx = aIdx + 1; bIdx < satellites.length; bIdx++) {
              var b = satellites[bIdx];
              if (rectsCollide(a._x, a._y, a._w, a._h, b._x, b._y, b._w, b._h, 12)) {
                var dx = b._x - a._x;
                var dy = b._y - a._y;
                var d = Math.max(1, Math.hypot(dx, dy));
                var overlapX = (a._w + b._w) / 2 + 12 - Math.abs(dx);
                var overlapY = (a._h + b._h) / 2 + 12 - Math.abs(dy);
                var push = Math.min(overlapX, overlapY, 18) * 0.55;
                var ux = dx === 0 && dy === 0 ? 1 : dx / d;
                var uy = dx === 0 && dy === 0 ? 0.4 : dy / d;
                a._x -= ux * push;
                a._y -= uy * push;
                b._x += ux * push;
                b._y += uy * push;
                moved = true;
              }
            }
            a._x = Math.max(a._w / 2 + 18, Math.min(W - a._w / 2 - 18, a._x));
            a._y = Math.max(a._h / 2 + 18, Math.min(H - a._h / 2 - 18, a._y));
          }
          if (!moved) break;
        }
      }

      // === LAYOUT 3: GRID MATRIX (rows x cols) ===
      else if (layout === "grid_matrix") {
        var gridMeta = cfg.grid || {};
        var maxR = 0;
        var maxC = 0;
        nodes.forEach(function (n) {
          if (typeof n.row === "number" && n.row > maxR) maxR = n.row;
          if (typeof n.col === "number" && n.col > maxC) maxC = n.col;
        });
        var nRows = Math.max(1, Number(gridMeta.rows) || maxR + 1);
        var nCols = Math.max(1, Number(gridMeta.cols) || maxC + 1);
        var rowLabels = Array.isArray(gridMeta.rowLabels) ? gridMeta.rowLabels : [];
        var colLabels = Array.isArray(gridMeta.colLabels) ? gridMeta.colLabels : [];

        var leftPad = rowLabels.length ? 112 : 24;
        var topPad = colLabels.length ? 46 : 24;
        var cellW = Math.max(150, Math.floor((Math.max(baseW, 920) - leftPad - 24) / nCols) - 12);
        var cellH = Math.max(82, Math.floor((Math.max(520, baseH) - topPad - 24) / nRows) - 14);
        W = Math.max(baseW, leftPad + nCols * (cellW + 12) + 20);
        H = Math.max(460, topPad + nRows * (cellH + 14) + 20);

        for (var c = 0; c < nCols; c++) {
          if (colLabels[c]) {
            var cxHead = leftPad + c * (cellW + 12) + cellW / 2;
            extraBgMarkup +=
              '<rect x="' + (cxHead - cellW / 2) + '" y="10" width="' + cellW + '" height="28" rx="7" fill="#f1f5f9" stroke="#cbd5e1"/>' +
              '<text x="' + cxHead + '" y="28" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="800">' + esc(colLabels[c]) + "</text>";
          }
        }
        for (var r = 0; r < nRows; r++) {
          if (rowLabels[r]) {
            var cyHead = topPad + r * (cellH + 14) + cellH / 2;
            extraBgMarkup +=
              '<rect x="10" y="' + (cyHead - 22) + '" width="' + (leftPad - 20) + '" height="44" rx="8" fill="#f1f5f9" stroke="#cbd5e1"/>' +
              '<text x="' + (10 + (leftPad - 20) / 2) + '" y="' + (cyHead + 4) + '" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="800">' + esc(rowLabels[r]) + "</text>";
          }
        }

        nodes.forEach(function (n, idx) {
          var rIdx = typeof n.row === "number" ? n.row : Math.floor(idx / nCols);
          var cIdx = typeof n.col === "number" ? n.col : idx % nCols;
          n._x = leftPad + cIdx * (cellW + 12) + cellW / 2;
          n._y = topPad + rIdx * (cellH + 14) + cellH / 2;
          n._w = cellW;
          n._h = cellH;
        });
      }

      // === LAYOUT 4: MANUAL XY ===
      else {
        W = baseW;
        H = baseH;
        nodes.forEach(function (n, idx) {
          var x = typeof n.x === "number" ? n.x : NaN;
          var y = typeof n.y === "number" ? n.y : NaN;
          if (isNaN(x) || isNaN(y)) {
            var cols = Math.max(2, Math.ceil(Math.sqrt(nodes.length)));
            x = 130 + (idx % cols) * (700 / Math.max(1, cols - 1));
            y = 90 + Math.floor(idx / cols) * 140;
          } else if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
            x = 90 + x * (W - 180);
            y = 70 + y * (H - 140);
          }
          n._x = Math.max(95, Math.min(W - 95, x));
          n._y = Math.max(50, Math.min(H - 50, y));
          n._w = 160;
          n._h = 52;
        });
      }

      baseBox = { x: 0, y: 0, w: W, h: H };
      if (layoutChanged) {
        fit();
      } else {
        applyViewBox();
      }

      // Compute final text wrapping & bounding boxes
      nodes.forEach(function (n) {
        var bw = n._w || 160;
        var bh = n._h || 52;
        var maxChars = Math.max(14, Math.floor((bw - 20) / 6.1));
        var lines = wrapText(n.label || n.word || n.title || n.id, maxChars, 2);
        var computedH = Math.max(bh, 22 + lines.length * 14 + (n.sublabel || n.cefr ? 14 : 0));
        boxMap[n.id] = { x: n._x, y: n._y, w: bw, h: computedH, lines: lines };
      });
      if (centerHub && !centerHub.isNode) {
        boxMap[centerHub.id] = { x: centerHub.x, y: centerHub.y, w: centerHub.w, h: centerHub.h, lines: [] };
      }

      // Build obstacles for Edge Label Anti-Occlusion
      var nodeObstacles = nodes.map(function (n) {
        var bm = boxMap[n.id];
        return { x: bm.x, y: bm.y, w: bm.w + 10, h: bm.h + 10 };
      });
      if (centerHub && !centerHub.isNode) {
        nodeObstacles.push({ x: centerHub.x, y: centerHub.y, w: centerHub.w + 10, h: centerHub.h + 10 });
      }
      var placedLabels = [];

      var defs =
        "<defs>" +
        '<marker id="' + uid + '-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">' +
        '<path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#64748b"/>' +
        "</marker>" +
        '<marker id="' + uid + '-arrow-hi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#1d4ed8"/>' +
        "</marker>" +
        '<marker id="' + uid + '-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">' +
        '<path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#dc2626"/>' +
        "</marker>" +
        '<filter id="' + uid + '-shadow" x="-12%" y="-12%" width="124%" height="124%">' +
        '<feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#0f172a" flood-opacity="0.08"/>' +
        "</filter>" +
        "</defs>";

      var edgesMarkup = "";
      var edgeLabelsMarkup = "";

      edges.forEach(function (e, eIdx) {
        var sb = boxMap[e.source];
        var tb = boxMap[e.target];
        if (!sb || !tb) return;

        var sPt = edgeBorderPoint(sb.x, sb.y, tb.x, tb.y, sb.w, sb.h, 0);
        var ePt = edgeBorderPoint(tb.x, tb.y, sb.x, sb.y, tb.w, tb.h, 5);
        var isHi = selectedId && (e.source === selectedId || e.target === selectedId);
        var isDanger = e.type === "anti_collocation" || e.type === "antonym";
        var stroke = isHi ? "#1d4ed8" : EDGE_COLORS[e.type] || "#94a3b8";
        var sw = isHi ? 2.4 : 1.65;
        var dash = e.style === "dashed" ? ' stroke-dasharray="6,4"' : "";
        var markerId = isDanger ? uid + "-arrow-red" : isHi ? uid + "-arrow-hi" : uid + "-arrow";
        var markerAttr = layout === "radial" && !centerHub.isNode && e.source === centerHub.id ? "" : ' marker-end="url(#' + markerId + ')"';

        var lx = (sPt.x + ePt.x) / 2;
        var ly = (sPt.y + ePt.y) / 2;
        var curved = layout === "layered_dag";

        if (e.label) {
          var lbl = e.label.length > 20 ? e.label.slice(0, 19) + "…" : e.label;
          var lw = estWidth(lbl);
          var lh = 18;
          var isValidPos = function (cx, cy) {
            if (cx - lw / 2 < 6 || cx + lw / 2 > W - 6 || cy - lh / 2 < 6 || cy + lh / 2 > H - 6) return false;
            for (var k = 0; k < nodeObstacles.length; k++) {
              var ob = nodeObstacles[k];
              if (rectsCollide(cx, cy, lw, lh, ob.x, ob.y, ob.w, ob.h, 3)) return false;
            }
            for (var p = 0; p < placedLabels.length; p++) {
              var pl = placedLabels[p];
              if (rectsCollide(cx, cy, lw, lh, pl.x, pl.y, pl.w, pl.h, 4)) return false;
            }
            return true;
          };

          if (!isValidPos(lx, ly)) {
            var dx = ePt.x - sPt.x;
            var dy = ePt.y - sPt.y;
            var len = Math.max(1, Math.hypot(dx, dy));
            var nxP = -dy / len;
            var nyP = dx / len;
            var tFracs = [0.5, 0.36, 0.64, 0.25, 0.75];
            var perps = [0, -20, 20, -34, 34, -48, 48, -64, 64, -84, 84];
            var cands = [];
            for (var ti = 0; ti < tFracs.length; ti++) {
              var bx = sPt.x + dx * tFracs[ti];
              var by = sPt.y + dy * tFracs[ti];
              for (var pi = 0; pi < perps.length; pi++) {
                var cx = bx + nxP * perps[pi];
                var cy = by + nyP * perps[pi];
                cands.push({ d: Math.hypot(cx - lx, cy - ly), cx: cx, cy: cy });
              }
            }
            cands.sort(function (a, b) { return a.d - b.d; });
            for (var ci = 0; ci < cands.length; ci++) {
              if (isValidPos(cands[ci].cx, cands[ci].cy)) {
                lx = cands[ci].cx;
                ly = cands[ci].cy;
                if (cands[ci].d > 4) curved = true;
                break;
              }
            }
          }

          placedLabels.push({ x: lx, y: ly, w: lw, h: lh });
          edgeLabelsMarkup +=
            '<g class="aptis-edge-label" data-edge-idx="' + eIdx + '" style="cursor:pointer;">' +
            '<rect x="' + (lx - lw / 2).toFixed(1) + '" y="' + (ly - lh / 2).toFixed(1) + '" width="' + lw.toFixed(1) + '" height="' + lh + '" rx="6" fill="#ffffff" fill-opacity="0.95" stroke="' + (isHi ? "#93c5fd" : "#cbd5e1") + '" stroke-width="1"/>' +
            '<text x="' + lx.toFixed(1) + '" y="' + (ly + 3.5).toFixed(1) + '" text-anchor="middle" fill="' + (isHi ? "#1d4ed8" : "#334155") + '" font-size="10" font-weight="700">' + esc(lbl) + "</text>" +
            "</g>";
        }

        var pathD;
        if (layout === "layered_dag" && !e.label) {
          var dirD = String(cfg.direction || "TB").toUpperCase();
          if (dirD === "TB") {
            var midY = (sPt.y + ePt.y) / 2;
            pathD = "M " + sPt.x.toFixed(1) + " " + sPt.y.toFixed(1) + " C " + sPt.x.toFixed(1) + " " + midY.toFixed(1) + " " + ePt.x.toFixed(1) + " " + midY.toFixed(1) + " " + ePt.x.toFixed(1) + " " + ePt.y.toFixed(1);
          } else {
            var midX = (sPt.x + ePt.x) / 2;
            pathD = "M " + sPt.x.toFixed(1) + " " + sPt.y.toFixed(1) + " C " + midX.toFixed(1) + " " + sPt.y.toFixed(1) + " " + midX.toFixed(1) + " " + ePt.y.toFixed(1) + " " + ePt.x.toFixed(1) + " " + ePt.y.toFixed(1);
          }
        } else if (curved) {
          var qx = Math.max(10, Math.min(W - 10, 2 * lx - 0.5 * (sPt.x + ePt.x)));
          var qy = Math.max(10, Math.min(H - 10, 2 * ly - 0.5 * (sPt.y + ePt.y)));
          pathD = "M " + sPt.x.toFixed(1) + " " + sPt.y.toFixed(1) + " Q " + qx.toFixed(1) + " " + qy.toFixed(1) + " " + ePt.x.toFixed(1) + " " + ePt.y.toFixed(1);
        } else {
          pathD = "M " + sPt.x.toFixed(1) + " " + sPt.y.toFixed(1) + " L " + ePt.x.toFixed(1) + " " + ePt.y.toFixed(1);
        }

        edgesMarkup +=
          '<g class="aptis-edge" data-edge-idx="' + eIdx + '">' +
          '<path d="' + pathD + '" fill="none" stroke="' + stroke + '" stroke-opacity="' + (isHi ? "0.95" : "0.68") + '" stroke-width="' + sw + '"' + dash + markerAttr + "/>" +
          '<path d="' + pathD + '" fill="none" stroke="transparent" stroke-width="12" style="cursor:pointer;"/>' +
          "</g>";
      });

      // Center Hub (when radial synthesized hub)
      var hubMarkup = "";
      if (centerHub && !centerHub.isNode) {
        hubMarkup =
          '<g class="aptis-hub">' +
          '<circle cx="' + centerHub.x + '" cy="' + centerHub.y + '" r="64" fill="' + esc(centerHub.color) + '" filter="url(#' + uid + '-shadow)"/>' +
          '<text x="' + centerHub.x + '" y="' + (centerHub.y - 6) + '" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">' + esc(wrapText(centerHub.label, 14, 1)[0]) + "</text>" +
          '<text x="' + centerHub.x + '" y="' + (centerHub.y + 14) + '" text-anchor="middle" fill="#dbeafe" font-size="11" font-weight="600">' + esc(centerHub.sublabel) + "</text>" +
          "</g>";
      }

      // Render Nodes
      var nodesMarkup = "";
      nodes.forEach(function (n) {
        var bm = boxMap[n.id];
        var stInfo = stateById[n.id] || { status: "frontier" };
        var st = STATE_STYLES[stInfo.status] || STATE_STYLES.frontier;
        var isSel = selectedId && n.id === selectedId;
        var isRevealed = !!revealedIds[n.id];
        var x0 = bm.x - bm.w / 2;
        var y0 = bm.y - bm.h / 2;

        var rawSub = n.sublabel || n.cefr || n.ipa || "";
        var displaySub = blindfold && !isRevealed && rawSub ? "•••" : rawSub;
        var textStartY = bm.y - (bm.lines.length - 1) * 7 - (displaySub ? 5 : 0) + 4;

        nodesMarkup +=
          '<g class="aptis-node ' + st.cls + (isSel ? " is-selected" : "") + (isRevealed ? " is-revealed" : "") + '" data-node-id="' + esc(n.id) + '">' +
          (isSel
            ? '<rect class="aptis-node-ring" x="' + (x0 - 4).toFixed(1) + '" y="' + (y0 - 4).toFixed(1) + '" width="' + (bm.w + 8) + '" height="' + (bm.h + 8) + '" rx="14" fill="none"/>'
            : "") +
          '<rect class="aptis-node-box" x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + bm.w + '" height="' + bm.h + '" rx="11" fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="' + (isSel ? 2.5 : 1.7) + '" filter="url(#' + uid + '-shadow)"/>' +
          '<circle cx="' + (x0 + bm.w - 12).toFixed(1) + '" cy="' + (y0 + 12).toFixed(1) + '" r="8.5" fill="#ffffff" stroke="' + st.stroke + '" stroke-width="1.2"/>' +
          '<text x="' + (x0 + bm.w - 12).toFixed(1) + '" y="' + (y0 + 15.2).toFixed(1) + '" text-anchor="middle" fill="' + st.stroke + '" font-size="9.5" font-weight="800">' + esc(st.icon) + "</text>" +
          '<text x="' + (bm.x - 4).toFixed(1) + '" y="' + textStartY.toFixed(1) + '" text-anchor="middle" fill="' + st.text + '" font-size="11.8" font-weight="700">' +
          bm.lines
            .map(function (ln, li) {
              return '<tspan x="' + (bm.x - 4).toFixed(1) + '" dy="' + (li === 0 ? 0 : 14) + '">' + esc(ln) + "</tspan>";
            })
            .join("") +
          "</text>" +
          (displaySub
            ? '<text class="blindfold-sub" x="' + bm.x.toFixed(1) + '" y="' + (y0 + bm.h - 7).toFixed(1) + '" text-anchor="middle" fill="' + st.sub + '" font-size="9.8" font-weight="700">' + esc(String(displaySub).slice(0, 24)) + "</text>"
            : "") +
          "</g>";
      });

      // Strict Z-Order: Background -> Edges -> Hub -> Nodes -> Edge Labels
      svg.innerHTML =
        defs +
        '<g class="aptis-bg-layer">' + extraBgMarkup + "</g>" +
        '<g class="aptis-edges-layer">' + edgesMarkup + "</g>" +
        hubMarkup +
        '<g class="aptis-nodes-layer">' + nodesMarkup + "</g>" +
        '<g class="aptis-edge-labels-layer">' + edgeLabelsMarkup + "</g>";

      svg.querySelectorAll(".aptis-node").forEach(function (g) {
        g.addEventListener("click", function (ev) {
          if (didDrag) return;
          var nid = g.getAttribute("data-node-id");
          var nodeObj = nodeMap[nid];
          if (!nodeObj) return;
          if (blindfold && !revealedIds[nid]) {
            revealedIds[nid] = true;
            render(Object.assign({}, cfg, { selectedId: nid }));
          }
          if (typeof cfg.onSelectNode === "function") {
            cfg.onSelectNode(nodeObj, ev);
          }
        });
      });

      if (typeof cfg.onSelectEdge === "function") {
        svg.querySelectorAll("[data-edge-idx]").forEach(function (el) {
          el.addEventListener("click", function (ev) {
            if (didDrag) return;
            var idx = parseInt(el.getAttribute("data-edge-idx"), 10);
            var edgeObj = edges[idx];
            if (edgeObj) cfg.onSelectEdge(edgeObj.raw || edgeObj, ev);
          });
        });
      }
    }

    function destroy() {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerUp);
      viewport.removeEventListener("wheel", onWheel);
      root.innerHTML = "";
    }

    return {
      el: shell,
      svg: svg,
      viewport: viewport,
      render: render,
      setBlindfold: setBlindfold,
      getBlindfold: function () { return blindfold; },
      fit: fit,
      setZoom: setZoom,
      getViewBox: function () { return Object.assign({}, curBox); },
      destroy: destroy
    };
  }

  APTIS.graph = {
    STATE_STYLES: STATE_STYLES,
    EDGE_COLORS: EDGE_COLORS,
    createCanvas: createCanvas,
    wrapText: wrapText,
    edgeBorderPoint: edgeBorderPoint,
    rectsCollide: rectsCollide
  };
})(window);
