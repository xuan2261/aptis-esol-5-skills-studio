/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — Audio Engine (BrE 3-Tier & Recorder)
   IIFE Classic Script -> window.APTIS.audio
   Strict HTMLAudioElement + preservesPitch=true (NEVER AudioBufferSourceNode!)
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};

  var QUALITY_META = {
    mp3: {
      cls: "is-mp3",
      text: "🎧 Studio BrE MP3"
    },
    system_gb: {
      cls: "is-system-gb",
      text: "🔊 System en-GB"
    },
    fallback: {
      cls: "is-fallback",
      text: "⚠️ Giọng máy không phải BrE — bật Edge/Chrome hoặc kết nối BrE"
    }
  };

  var activeAudio = null;
  var activeRafId = null;
  var playToken = 0;
  var isStopping = false;
  var cachedVoices = [];

  function refreshVoices() {
    try {
      if (global.speechSynthesis && typeof global.speechSynthesis.getVoices === "function") {
        cachedVoices = global.speechSynthesis.getVoices() || [];
      }
    } catch (e) {}
    return cachedVoices;
  }

  try {
    if (global.speechSynthesis) {
      refreshVoices();
      if (typeof global.speechSynthesis.addEventListener === "function") {
        global.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
      } else if (!global.speechSynthesis.onvoiceschanged) {
        global.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    }
  } catch (e) {}

  function getBestBrEVoice() {
    var voices = refreshVoices();
    var gbVoices = voices.filter(function (v) {
      return v && /^en[-_]GB/i.test(String(v.lang || ""));
    });
    if (gbVoices.length) {
      var preferred = gbVoices.find(function (v) {
        return /natural|neural|sonia|ryan|libby|serena|daniel|google uk/i.test(String(v.name || ""));
      });
      return { voice: preferred || gbVoices[0], tier: "system_gb" };
    }
    var anyEn = voices.find(function (v) {
      return v && /^en/i.test(String(v.lang || ""));
    });
    return { voice: anyEn || null, tier: "fallback" };
  }

  function resolveElement(elOrSelector) {
    if (!elOrSelector || !global.document) return null;
    if (typeof elOrSelector === "string") {
      try {
        return global.document.querySelector(elOrSelector);
      } catch (e) {
        return null;
      }
    }
    return elOrSelector;
  }

  function updateVoiceBadge(elOrSelector, tier) {
    var el = resolveElement(elOrSelector);
    var key = QUALITY_META[tier] ? tier : "fallback";
    var meta = QUALITY_META[key];
    if (!el) return meta;
    el.classList.add("voice-badge");
    el.classList.remove("is-mp3", "is-system-gb", "is-fallback");
    el.classList.add(meta.cls);
    el.textContent = meta.text;
    el.dataset.voiceTier = key;
    return meta;
  }

  function applyPreservePitch(audioEl, rate) {
    if (!audioEl) return;
    try {
      audioEl.preservesPitch = true;
      audioEl.mozPreservesPitch = true;
      audioEl.webkitPreservesPitch = true;
    } catch (e) {}
    var r = Number(rate);
    audioEl.playbackRate = isFinite(r) ? Math.max(0.5, Math.min(2.0, r)) : 1.0;
  }

  function clearActiveAudio() {
    if (activeRafId !== null && typeof global.cancelAnimationFrame === "function") {
      try { global.cancelAnimationFrame(activeRafId); } catch (e) {}
      activeRafId = null;
    }
    if (activeAudio) {
      try {
        activeAudio.onplaying = null;
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.ontimeupdate = null;
        activeAudio.onloadedmetadata = null;
        activeAudio.pause();
      } catch (e) {}
      activeAudio = null;
    }
  }

  function stopAll() {
    if (isStopping) return;
    isStopping = true;
    playToken++;
    clearActiveAudio();
    try {
      if (global.speechSynthesis && typeof global.speechSynthesis.cancel === "function") {
        global.speechSynthesis.cancel();
      }
    } catch (e) {}
    try {
      if (typeof global.stopSpeech === "function") {
        global.stopSpeech();
      }
    } catch (e) {}
    isStopping = false;
  }

  function notifyQuality(opts, tier) {
    if (opts && opts.badgeEl) {
      updateVoiceBadge(opts.badgeEl, tier);
    }
    if (opts && typeof opts.onQuality === "function") {
      try { opts.onQuality(tier, QUALITY_META[tier] || QUALITY_META.fallback); } catch (e) {}
    }
  }

  function speakBrE(text, opts) {
    var cfg = opts && typeof opts === "object" ? opts : {};
    var clean = String(text == null ? "" : text).trim();
    if (!clean) return false;

    stopAll();
    var token = ++playToken;
    var pick = getBestBrEVoice();
    notifyQuality(cfg, pick.tier);

    if (!("speechSynthesis" in global) || typeof global.SpeechSynthesisUtterance !== "function") {
      notifyQuality(cfg, "fallback");
      if (typeof cfg.onError === "function") {
        try { cfg.onError(new Error("Web Speech API unavailable")); } catch (e) {}
      }
      return false;
    }

    try {
      var u = new global.SpeechSynthesisUtterance(clean);
      u.lang = "en-GB";
      var r = Number(cfg.rate);
      u.rate = isFinite(r) ? Math.max(0.5, Math.min(2.0, r)) : 0.92;
      if (pick.voice) u.voice = pick.voice;

      u.onend = function () {
        if (token !== playToken) return;
        if (typeof cfg.onEnd === "function") {
          try { cfg.onEnd(); } catch (e) {}
        }
      };
      u.onerror = function (err) {
        if (token !== playToken) return;
        if (typeof cfg.onError === "function") {
          try { cfg.onError(err); } catch (e) {}
        }
      };
      global.speechSynthesis.speak(u);
      return true;
    } catch (err) {
      if (typeof cfg.onError === "function") {
        try { cfg.onError(err); } catch (e) {}
      }
      return false;
    }
  }

  function playSegment(opts) {
    var cfg = opts && typeof opts === "object" ? opts : {};
    var src = String(cfg.src || "").trim();
    if (!src || typeof global.Audio !== "function") {
      if (cfg.fallbackText) return speakBrE(cfg.fallbackText, cfg);
      if (typeof cfg.onError === "function") cfg.onError(new Error("Missing audio src"));
      return false;
    }

    stopAll();
    var token = ++playToken;
    var startSec = typeof cfg.start === "number" && isFinite(cfg.start) ? Math.max(0, cfg.start) : 0;
    var endSec = typeof cfg.end === "number" && isFinite(cfg.end) && cfg.end > startSec ? cfg.end : null;
    var rate = typeof cfg.rate === "number" && isFinite(cfg.rate) ? cfg.rate : 1.0;

    try {
      var a = new global.Audio(src);
      activeAudio = a;
      applyPreservePitch(a, rate);

      var settled = false;
      var stopAtEnd = function () {
        if (token !== playToken || settled) return;
        if (endSec !== null && a.currentTime >= endSec) {
          settled = true;
          clearActiveAudio();
          if (typeof cfg.onEnd === "function") {
            try { cfg.onEnd(); } catch (e) {}
          }
          return;
        }
        if (endSec !== null && !a.paused && typeof global.requestAnimationFrame === "function") {
          activeRafId = global.requestAnimationFrame(stopAtEnd);
        }
      };

      a.ontimeupdate = function () {
        if (token !== playToken || settled) return;
        if (endSec !== null && a.currentTime >= endSec) {
          stopAtEnd();
        }
      };

      a.onended = function () {
        if (token !== playToken || settled) return;
        settled = true;
        clearActiveAudio();
        if (typeof cfg.onEnd === "function") {
          try { cfg.onEnd(); } catch (e) {}
        }
      };

      a.onerror = function (err) {
        if (token !== playToken || settled) return;
        settled = true;
        clearActiveAudio();
        if (cfg.fallbackText) {
          speakBrE(cfg.fallbackText, cfg);
        } else {
          notifyQuality(cfg, "fallback");
          if (typeof cfg.onError === "function") {
            try { cfg.onError(err); } catch (e) {}
          }
        }
      };

      var beginPlay = function () {
        if (token !== playToken || settled) return;
        try {
          if (startSec > 0) a.currentTime = startSec;
        } catch (e) {}
        applyPreservePitch(a, rate);
        var p = a.play();
        if (p && typeof p.then === "function") {
          p.then(function () {
            if (token !== playToken || settled) return;
            notifyQuality(cfg, "mp3");
            if (endSec !== null && typeof global.requestAnimationFrame === "function") {
              activeRafId = global.requestAnimationFrame(stopAtEnd);
            }
          }).catch(function (err) {
            if (a.onerror) a.onerror(err);
          });
        } else {
          notifyQuality(cfg, "mp3");
          if (endSec !== null && typeof global.requestAnimationFrame === "function") {
            activeRafId = global.requestAnimationFrame(stopAtEnd);
          }
        }
      };

      if (startSec > 0 && a.readyState < 1) {
        a.onloadedmetadata = function () {
          a.onloadedmetadata = null;
          beginPlay();
        };
        a.load();
      } else {
        beginPlay();
      }
      return true;
    } catch (err) {
      clearActiveAudio();
      if (cfg.fallbackText) return speakBrE(cfg.fallbackText, cfg);
      if (typeof cfg.onError === "function") cfg.onError(err);
      return false;
    }
  }

  function resolveClipEntry(clipSlug) {
    if (!clipSlug) return null;
    var manifest = APTIS.data && APTIS.data.ipaAudioManifest;
    if (!manifest || !Object.prototype.hasOwnProperty.call(manifest, clipSlug)) return null;
    var val = manifest[clipSlug];
    if (!val) return null;
    if (val === true || val === 1) {
      return { src: "./audio/ipa/" + clipSlug + ".mp3" };
    }
    if (typeof val === "string") {
      var hasDir = val.indexOf("/") !== -1 || val.indexOf("http") === 0 || val.indexOf("data:") === 0;
      return { src: hasDir ? val : "./audio/ipa/" + val };
    }
    if (typeof val === "object" && val.src) {
      return val;
    }
    return null;
  }

  function playClip(clipSlug, fallbackText, opts) {
    var cfg = Object.assign({}, opts && typeof opts === "object" ? opts : {});
    var entry = resolveClipEntry(clipSlug);
    if (!entry) {
      return speakBrE(fallbackText, cfg);
    }
    cfg.src = entry.src;
    if (typeof entry.start === "number") cfg.start = entry.start;
    if (typeof entry.end === "number") cfg.end = entry.end;
    cfg.fallbackText = fallbackText;
    return playSegment(cfg);
  }

  function createRecorder(opts) {
    var cfg = opts && typeof opts === "object" ? opts : {};
    var maxSeconds = typeof cfg.maxSeconds === "number" && cfg.maxSeconds > 0 ? cfg.maxSeconds : 15;
    var state = "idle"; // idle | recording | ready | playing | error
    var mediaRecorder = null;
    var stream = null;
    var chunks = [];
    var audioUrl = null;
    var playbackAudio = null;
    var tickTimer = null;
    var elapsedSec = 0;

    function clearTick() {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
    }

    function stopTracks() {
      if (stream && typeof stream.getTracks === "function") {
        stream.getTracks().forEach(function (tr) {
          try { tr.stop(); } catch (e) {}
        });
      }
      stream = null;
    }

    function revokeAudioUrl() {
      if (playbackAudio) {
        try { playbackAudio.pause(); } catch (e) {}
        playbackAudio = null;
      }
      if (audioUrl) {
        try { URL.revokeObjectURL(audioUrl); } catch (e) {}
        audioUrl = null;
      }
    }

    function pickMimeType() {
      if (typeof global.MediaRecorder === "undefined" || typeof global.MediaRecorder.isTypeSupported !== "function") {
        return "";
      }
      var candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus"
      ];
      for (var i = 0; i < candidates.length; i++) {
        try {
          if (global.MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
        } catch (e) {}
      }
      return "";
    }

    function friendlyMicError(err) {
      var isFile = typeof global.location !== "undefined" && global.location.protocol === "file:";
      var name = (err && err.name) || "";
      if (isFile || name === "SecurityError") {
        return "Trình duyệt chặn Micro khi mở trực tiếp file://. Hãy chạy start_aptis.bat (Windows) hoặc start_aptis.sh (macOS/Linux) tại http://127.0.0.1:8765/ để bật Micro ghi âm.";
      }
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        return "Bạn chưa cấp quyền Micro cho trang này. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ → Cho phép Microphone rồi thử lại.";
      }
      if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        return "Không tìm thấy thiết bị Micro trên máy. Hãy kiểm tra tai nghe/micro rồi thử lại.";
      }
      return "Không thể ghi âm lúc này (" + (name || "Unsupported") + "). Nếu đang mở file://, hãy khởi động qua start_aptis.bat/.sh.";
    }

    function start() {
      if (state === "recording") return Promise.resolve(false);
      var isFile = typeof global.location !== "undefined" && global.location.protocol === "file:";
      if (
        typeof global.MediaRecorder === "undefined" ||
        !global.navigator ||
        !global.navigator.mediaDevices ||
        typeof global.navigator.mediaDevices.getUserMedia !== "function"
      ) {
        state = "error";
        var msg = isFile
          ? friendlyMicError({ name: "SecurityError" })
          : "Trình duyệt hiện tại không hỗ trợ MediaRecorder ghi âm.";
        if (typeof cfg.onError === "function") cfg.onError(msg, new Error(msg));
        return Promise.resolve(false);
      }

      revokeAudioUrl();
      chunks = [];
      elapsedSec = 0;

      return global.navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then(function (s) {
          stream = s;
          var mime = pickMimeType();
          mediaRecorder = mime ? new global.MediaRecorder(stream, { mimeType: mime }) : new global.MediaRecorder(stream);

          mediaRecorder.ondataavailable = function (ev) {
            if (ev && ev.data && ev.data.size > 0) chunks.push(ev.data);
          };

          mediaRecorder.onstop = function () {
            clearTick();
            stopTracks();
            if (chunks.length) {
              var blob = new Blob(chunks, { type: mime || (chunks[0] && chunks[0].type) || "audio/webm" });
              audioUrl = URL.createObjectURL(blob);
              state = "ready";
            } else {
              state = "idle";
            }
            if (typeof cfg.onStop === "function") cfg.onStop(audioUrl, elapsedSec);
          };

          mediaRecorder.onerror = function (err) {
            clearTick();
            stopTracks();
            state = "error";
            var msgErr = friendlyMicError(err);
            if (typeof cfg.onError === "function") cfg.onError(msgErr, err);
          };

          mediaRecorder.start(200);
          state = "recording";
          if (typeof cfg.onTick === "function") cfg.onTick(0, maxSeconds);

          tickTimer = setInterval(function () {
            elapsedSec++;
            if (typeof cfg.onTick === "function") cfg.onTick(elapsedSec, maxSeconds);
            if (elapsedSec >= maxSeconds) {
              stop();
            }
          }, 1000);
          return true;
        })
        .catch(function (err) {
          stopTracks();
          state = "error";
          var msg = friendlyMicError(err);
          if (typeof cfg.onError === "function") cfg.onError(msg, err);
          return false;
        });
    }

    function stop() {
      clearTick();
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        try {
          mediaRecorder.stop();
        } catch (e) {
          stopTracks();
        }
      } else {
        stopTracks();
      }
    }

    function playRecording(onPlayEnd) {
      if (!audioUrl) return false;
      stopAll();
      try {
        playbackAudio = new global.Audio(audioUrl);
        state = "playing";
        playbackAudio.onended = function () {
          state = "ready";
          if (typeof onPlayEnd === "function") onPlayEnd();
        };
        playbackAudio.play().catch(function () {
          state = "ready";
        });
        return true;
      } catch (e) {
        state = "ready";
        return false;
      }
    }

    function destroy() {
      clearTick();
      stop();
      revokeAudioUrl();
      state = "idle";
    }

    return {
      start: start,
      stop: stop,
      playRecording: playRecording,
      destroy: destroy,
      getState: function () { return state; },
      getAudioUrl: function () { return audioUrl; },
      getElapsed: function () { return elapsedSec; }
    };
  }

  APTIS.audio = {
    QUALITY_META: QUALITY_META,
    updateVoiceBadge: updateVoiceBadge,
    getBestBrEVoice: getBestBrEVoice,
    playClip: playClip,
    playSegment: playSegment,
    speakBrE: speakBrE,
    stopAll: stopAll,
    createRecorder: createRecorder
  };
})(window);
