/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — FSRS-5 DSR Lite Engine
   IIFE Classic Script -> window.APTIS.fsrs
   100% unified on epoch_day = Math.floor(Date.now() / 86400000)
   Card tuple: [S, D, lastDay, dueDay, reps, lapses, stateCode]
   (Backward-compatible reader for 6-element [S, D, dueDay, reps, lapses, stateCode])
   stateCode: 0=new, 1=learning/weak, 2=mastered, 3=relearning
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  var MS_PER_DAY = 86400000;
  var DECAY_FACTOR = 19 / 81;

  function todayDay() {
    return Math.floor(Date.now() / MS_PER_DAY);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function parseCard(card) {
    if (!Array.isArray(card) || card.length < 6) return null;
    var S = Math.max(0.2, Number(card[0]) || 0.5);
    var D = clamp(Number(card[1]) || 5.0, 1, 10);
    var lastDay, dueDay, reps, lapses, stateCode;
    if (card.length >= 7) {
      lastDay = Number(card[2]);
      dueDay = Number(card[3]);
      reps = Math.max(0, Number(card[4]) || 0);
      lapses = Math.max(0, Number(card[5]) || 0);
      stateCode = Number(card[6]) || 0;
    } else {
      dueDay = Number(card[2]);
      lastDay = dueDay - Math.max(1, Math.round(S));
      reps = Math.max(0, Number(card[3]) || 0);
      lapses = Math.max(0, Number(card[4]) || 0);
      stateCode = Number(card[5]) || 0;
    }
    if (!isFinite(lastDay)) lastDay = todayDay();
    if (!isFinite(dueDay)) dueDay = lastDay + Math.max(1, Math.round(S));
    return { S: S, D: D, lastDay: lastDay, dueDay: dueDay, reps: reps, lapses: lapses, stateCode: stateCode };
  }

  function retrievability(card, nowDay) {
    var parsed = parseCard(card);
    if (!parsed) return 0;
    var day = typeof nowDay === "number" && isFinite(nowDay) ? nowDay : todayDay();
    var elapsed = Math.max(0, day - parsed.lastDay);
    return Math.pow(1 + DECAY_FACTOR * (elapsed / parsed.S), -0.5);
  }

  function computeNext(existingCard, grade, nowDay) {
    var g = clamp(Math.round(Number(grade) || 3), 1, 4);
    var day = typeof nowDay === "number" && isFinite(nowDay) ? nowDay : todayDay();
    var parsed = parseCard(existingCard);

    var S_new, D_new, reps_new, lapses_new, stateCode, intervalDays;

    if (!parsed) {
      var initS = [0.5, 1.2, 3.1, 8.0];
      var initD = [6.6, 5.8, 5.0, 4.2];
      S_new = initS[g - 1];
      D_new = initD[g - 1];
      reps_new = 1;
      lapses_new = g === 1 ? 1 : 0;
      intervalDays = g === 1 ? 0 : Math.max(1, Math.round(S_new));
      stateCode = g === 1 ? 3 : (S_new >= 7 ? 2 : 1);
    } else {
      var R = retrievability(existingCard, day);
      D_new = clamp(parsed.D - 0.65 * (g - 3) + 0.1 * (5.0 - parsed.D), 1, 10);
      reps_new = parsed.reps + 1;

      if (g === 1) {
        S_new = clamp(
          0.35 * Math.pow(parsed.S, 0.55) * Math.pow(11 - D_new, 0.3) * Math.exp(0.2 * (1 - R)),
          0.5,
          Math.max(0.5, parsed.S * 0.7)
        );
        lapses_new = parsed.lapses + 1;
        intervalDays = 0;
        stateCode = 3;
      } else {
        var mult = g === 2 ? 0.42 : g === 4 ? 1.38 : 1.0;
        var gain = 1 + 0.25 * (11 - D_new) * Math.pow(Math.max(0.5, parsed.S), -0.18) * (Math.exp(1.1 * (1 - R)) - 0.15) * mult;
        S_new = clamp(parsed.S * Math.max(1.05, gain), 0.5, 3650);
        lapses_new = parsed.lapses;
        intervalDays = g === 2
          ? Math.max(1, Math.round(S_new))
          : g === 3
            ? Math.max(2, Math.round(S_new))
            : Math.max(4, Math.round(S_new));
        stateCode = S_new >= 7 ? 2 : 1;
      }
    }

    var dueDay = day + intervalDays;
    return {
      card: [round2(S_new), round2(D_new), day, dueDay, reps_new, lapses_new, stateCode],
      intervalDays: intervalDays,
      S: round2(S_new),
      D: round2(D_new)
    };
  }

  function hasBleedingError(canonId) {
    if (!APTIS.store) return false;
    var st = APTIS.store.get();
    var eg = (st && st.errorGraph) || {};
    var keys = Object.keys(eg);
    for (var i = 0; i < keys.length; i++) {
      var entry = eg[keys[i]];
      if (entry && entry.st === "bleeding" && Array.isArray(entry.nodes) && entry.nodes.indexOf(canonId) !== -1) {
        return true;
      }
    }
    return false;
  }

  function normalizeCanon(idOrRaw, defaultNs) {
    if (APTIS.id && typeof APTIS.id.canon === "function") {
      return APTIS.id.canon(defaultNs || "voc", idOrRaw);
    }
    var s = String(idOrRaw || "").trim();
    return s.indexOf(":") !== -1 ? s : (defaultNs || "voc") + ":" + s;
  }

  function getState(canonId, nowDay) {
    var cid = normalizeCanon(canonId, "voc");
    var day = typeof nowDay === "number" && isFinite(nowDay) ? nowDay : todayDay();
    var storeState = APTIS.store ? APTIS.store.get() : {};
    var card = storeState.srsCards ? storeState.srsCards[cid] : null;
    var bleedingErr = hasBleedingError(cid);

    if (!card || !Array.isArray(card) || card.length < 6) {
      return {
        canonId: cid,
        status: bleedingErr ? "bleeding" : "new",
        R: 0,
        S: 0,
        D: 5.0,
        lastDay: day,
        dueDay: day,
        daysLeft: 0,
        reps: 0,
        lapses: 0,
        isSolid: false,
        hasBleeding: bleedingErr
      };
    }

    var p = parseCard(card);
    var R = retrievability(card, day);
    var daysLeft = p.dueDay - day;
    var status;

    if (bleedingErr || (p.reps > 0 && R < 0.50)) {
      status = "bleeding";
    } else if (R < 0.75) {
      status = "decaying";
    } else if (R < 0.90 || p.dueDay <= day) {
      status = "due";
    } else {
      status = "mastered";
    }

    return {
      canonId: cid,
      status: status,
      R: round2(R),
      S: p.S,
      D: p.D,
      lastDay: p.lastDay,
      dueDay: p.dueDay,
      daysLeft: daysLeft,
      reps: p.reps,
      lapses: p.lapses,
      isSolid: p.S >= 7,
      isLearning: p.S < 7,
      hasBleeding: bleedingErr
    };
  }

  function review(canonId, grade, nowDay) {
    var cid = normalizeCanon(canonId, "voc");
    var g = clamp(Math.round(Number(grade) || 3), 1, 4);
    var day = typeof nowDay === "number" && isFinite(nowDay) ? nowDay : todayDay();
    var storeState = APTIS.store ? APTIS.store.get() : { srsCards: {}, vocabMastered: {} };
    var existing = storeState.srsCards ? storeState.srsCards[cid] : null;
    var next = computeNext(existing, g, day);

    if (APTIS.store) {
      var patchObj = {};
      patchObj[cid] = next.card;
      APTIS.store.patchBranch("srsCards", patchObj);
      APTIS.store.recordReviewCounter(1);

      if (cid.indexOf("voc:") === 0) {
        var rawId = APTIS.id ? APTIS.id.raw(cid) : cid.slice(4);
        var mastered = next.S >= 7 && g >= 2;
        var vmPatch = {};
        vmPatch[rawId] = mastered;
        APTIS.store.patchBranch("vocabMastered", vmPatch);
        if (APTIS.legacy && typeof APTIS.legacy.onVocabSync === "function") {
          try {
            APTIS.legacy.onVocabSync(rawId, mastered, next.card);
          } catch (e) {}
        }
      }
    }

    return {
      canonId: cid,
      grade: g,
      card: next.card,
      intervalDays: next.intervalDays,
      state: getState(cid, day)
    };
  }

  function formatInterval(days) {
    if (days <= 0) return "<1 ngày";
    if (days === 1) return "1 ngày";
    return days + " ngày";
  }

  function previewIntervals(canonId, nowDay) {
    var cid = normalizeCanon(canonId, "voc");
    var day = typeof nowDay === "number" && isFinite(nowDay) ? nowDay : todayDay();
    var storeState = APTIS.store ? APTIS.store.get() : {};
    var existing = storeState.srsCards ? storeState.srsCards[cid] : null;

    var d1 = computeNext(existing, 1, day).intervalDays;
    var d2 = computeNext(existing, 2, day).intervalDays;
    var d3 = Math.max(d2 + 1, computeNext(existing, 3, day).intervalDays);
    var d4 = Math.max(d3 + 2, computeNext(existing, 4, day).intervalDays);

    return {
      1: d1,
      2: d2,
      3: d3,
      4: d4,
      again: d1,
      hard: d2,
      good: d3,
      easy: d4,
      labels: {
        1: formatInterval(d1),
        2: formatInterval(d2),
        3: formatInterval(d3),
        4: formatInterval(d4)
      }
    };
  }

  function getDueNodes(prefix, limit, nowDay) {
    var day = typeof nowDay === "number" && isFinite(nowDay) ? nowDay : todayDay();
    var st = APTIS.store ? APTIS.store.get() : {};
    var cards = st.srsCards || {};
    var pfx = prefix ? String(prefix) : "";
    var priority = { bleeding: 0, decaying: 1, due: 2 };
    var dueList = [];

    Object.keys(cards).forEach(function (cid) {
      if (pfx && cid.indexOf(pfx) !== 0) return;
      var info = getState(cid, day);
      if (info.status === "bleeding" || info.status === "decaying" || info.status === "due") {
        dueList.push({
          canonId: cid,
          rawId: APTIS.id ? APTIS.id.raw(cid) : cid,
          state: info
        });
      }
    });

    dueList.sort(function (a, b) {
      var pa = priority[a.state.status] !== undefined ? priority[a.state.status] : 9;
      var pb = priority[b.state.status] !== undefined ? priority[b.state.status] : 9;
      if (pa !== pb) return pa - pb;
      if (a.state.R !== b.state.R) return a.state.R - b.state.R;
      return a.state.dueDay - b.state.dueDay;
    });

    return typeof limit === "number" && limit > 0 ? dueList.slice(0, limit) : dueList;
  }

  APTIS.fsrs = {
    todayDay: todayDay,
    retrievability: retrievability,
    review: review,
    getState: getState,
    previewIntervals: previewIntervals,
    getDueNodes: getDueNodes,
    formatInterval: formatInterval
  };
})(window);
