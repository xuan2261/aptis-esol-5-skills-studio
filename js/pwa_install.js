/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v5.1 — PWA Install & Offline Controller
   IIFE Classic Script -> window.APTIS.pwa
   Follows Modern Web Guidance (install-web-app) & safe file:// fallback.
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});

  var deferredPrompt = null;
  var swRegistration = null;
  var offlineReadyFlag = false;
  var offlineNotified = false;
  var installedSuccess = false;
  var boundButtons = typeof WeakSet === "function" ? new WeakSet() : null;

  function isAllowedOriginForPwa() {
    try {
      if (!global.location) return false;
      var proto = global.location.protocol;
      var host = global.location.hostname;
      if (proto === "file:") return false;
      return proto === "https:" || host === "127.0.0.1" || host === "localhost";
    } catch (_err) {
      return false;
    }
  }

  function isStandaloneMode() {
    try {
      return Boolean(
        (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
          (global.navigator && global.navigator.standalone === true)
      );
    } catch (_err) {
      return false;
    }
  }

  function supportsWebInstall() {
    try {
      return (
        isAllowedOriginForPwa() &&
        typeof global.Navigator !== "undefined" &&
        Boolean(global.Navigator.prototype) &&
        typeof global.Navigator.prototype.install === "function"
      );
    } catch (_err) {
      return false;
    }
  }

  function canInstall() {
    if (installedSuccess || isStandaloneMode()) return false;
    return supportsWebInstall() || Boolean(deferredPrompt);
  }

  function notifyToast(msg) {
    if (!msg) return;
    if (typeof global.showToast === "function") {
      try {
        global.showToast(msg);
        return;
      } catch (_err) {}
    }
    var doc = global.document;
    var el = doc && doc.getElementById("studio-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    global.setTimeout(function () {
      el.classList.remove("show");
    }, 3200);
  }

  function findInstallButton() {
    var doc = global.document;
    return doc ? doc.getElementById("btn-install-pwa") : null;
  }

  function syncInstallButtonVisibility() {
    var btn = findInstallButton();
    if (!btn) return;
    btn.hidden = !canInstall();
  }

  function updateOfflineStatusUi(ready) {
    var doc = global.document;
    if (!doc) return;
    var statusEl = doc.getElementById("pwa-offline-status");
    if (statusEl) {
      statusEl.textContent = ready ? "Offline sẵn sàng" : "Đang chuẩn bị offline";
      statusEl.setAttribute("data-offline-ready", ready ? "true" : "false");
    }
  }

  function markOfflineReady(shouldToast) {
    offlineReadyFlag = true;
    updateOfflineStatusUi(true);

    try {
      if (typeof global.dispatchEvent === "function" && typeof global.CustomEvent === "function") {
        global.dispatchEvent(
          new global.CustomEvent("aptis:offline-ready", {
            detail: { ready: true, cacheName: "aptis-studio-v51" }
          })
        );
      }
    } catch (_err) {}

    if (shouldToast && !offlineNotified) {
      offlineNotified = true;
      var sessionKey = "aptis_v51_offline_notified";
      var alreadyShown = false;
      try {
        if (global.sessionStorage) {
          alreadyShown = global.sessionStorage.getItem(sessionKey) === "1";
          if (!alreadyShown) global.sessionStorage.setItem(sessionKey, "1");
        }
      } catch (_storageErr) {}
      if (!alreadyShown) {
        notifyToast("⚡ Sẵn sàng học offline 100% — tài liệu & âm thanh được lưu bộ nhớ đệm.");
      }
    }
  }

  function isOfflineReady() {
    if (offlineReadyFlag) return true;
    try {
      var sw = global.navigator && global.navigator.serviceWorker;
      if (sw && sw.controller) return true;
      if (swRegistration && swRegistration.active && swRegistration.active.state === "activated") {
        return true;
      }
    } catch (_err) {}
    return false;
  }

  async function handleInstallClick() {
    var btn = findInstallButton();
    if (btn && btn.getAttribute("aria-disabled") === "true") {
      return { status: "busy" };
    }
    if (btn) {
      // Use aria-disabled instead of disabled so activating the button preserves focus.
      btn.setAttribute("aria-disabled", "true");
    }

    try {
      if (supportsWebInstall() && global.navigator && typeof global.navigator.install === "function") {
        // Call directly within the click handler to retain transient user activation.
        await global.navigator.install();
        installedSuccess = true;
        notifyToast("Đã cài đặt hoặc mở Aptis ESOL Studio!");
        if (btn) btn.hidden = true;
        return { status: "installed" };
      }

      if (deferredPrompt) {
        // Clear single-use deferred prompt before awaiting the user's choice.
        var promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        var choice = await promptEvent.userChoice;
        var outcome = choice && choice.outcome;

        if (outcome === "accepted") {
          installedSuccess = true;
          notifyToast("Đã cài đặt Aptis ESOL Studio lên thiết bị!");
          if (btn) btn.hidden = true;
          return { status: "accepted" };
        }

        notifyToast("Đã hủy cài đặt ứng dụng.");
        if (btn && !deferredPrompt) {
          btn.hidden = true;
        }
        return { status: "dismissed" };
      }

      return { status: "unavailable" };
    } catch (error) {
      if (error && error.name === "AbortError") {
        notifyToast("Đã hủy cài đặt hoặc trình duyệt chưa thể hoàn tất.");
        return { status: "aborted" };
      }
      notifyToast("Không thể bắt đầu cài đặt trên trình duyệt hiện tại.");
      if (global.console && typeof global.console.error === "function") {
        global.console.error("[APTIS PWA] Install error:", error);
      }
      return { status: "error", error: error };
    } finally {
      if (btn) {
        btn.removeAttribute("aria-disabled");
        if (!canInstall()) {
          btn.hidden = true;
        }
      }
    }
  }

  function bindInstallButton(targetBtn) {
    var btn = targetBtn || findInstallButton();
    if (!btn) return false;

    if (boundButtons) {
      if (!boundButtons.has(btn)) {
        boundButtons.add(btn);
        btn.addEventListener("click", handleInstallClick);
      }
    } else if (btn.getAttribute("data-pwa-bound") !== "1") {
      btn.setAttribute("data-pwa-bound", "1");
      btn.addEventListener("click", handleInstallClick);
    }

    syncInstallButtonVisibility();
    return true;
  }

  function watchWorker(worker, hadController) {
    if (!worker || typeof worker.addEventListener !== "function") return;
    worker.addEventListener("statechange", function () {
      if (worker.state === "activated") {
        markOfflineReady(!hadController);
      }
    });
  }

  function registerServiceWorker() {
    // Never register Service Worker when opened over file:// (avoids console SecurityError).
    if (!isAllowedOriginForPwa()) {
      return Promise.resolve(null);
    }
    var nav = global.navigator;
    if (!nav || !("serviceWorker" in nav) || typeof nav.serviceWorker.register !== "function") {
      return Promise.resolve(null);
    }

    var hadController = Boolean(nav.serviceWorker.controller);
    if (hadController) {
      markOfflineReady(false);
    }

    nav.serviceWorker.addEventListener("controllerchange", function () {
      markOfflineReady(!hadController);
      if (hadController) {
        notifyToast("✨ Đã tải xong bản cập nhật v5.1 (Playbook Full) — Tải lại trang để áp dụng.");
      }
    });

    try {
      return nav.serviceWorker
        .register("./sw.js")
        .then(function (reg) {
          swRegistration = reg;
          if (reg.active) {
            markOfflineReady(!hadController);
          }
          if (reg.installing) {
            watchWorker(reg.installing, hadController);
          }
          if (reg.waiting) {
            watchWorker(reg.waiting, hadController);
          }
          reg.addEventListener("updatefound", function () {
            if (reg.installing) {
              watchWorker(reg.installing, hadController);
            }
          });
          return reg;
        })
        .catch(function (err) {
          if (global.console && typeof global.console.warn === "function") {
            global.console.warn("[APTIS PWA] Service Worker registration skipped:", err);
          }
          return null;
        });
    } catch (_err) {
      return Promise.resolve(null);
    }
  }

  function init() {
    bindInstallButton();

    if (typeof global.addEventListener === "function") {
      global.addEventListener("beforeinstallprompt", function (event) {
        event.preventDefault();
        installedSuccess = false;
        deferredPrompt = event;
        var btn = findInstallButton();
        if (btn && !isStandaloneMode()) {
          btn.hidden = false;
        }
      });

      global.addEventListener("appinstalled", function () {
        installedSuccess = true;
        deferredPrompt = null;
        var btn = findInstallButton();
        if (btn) btn.hidden = true;
        notifyToast("Aptis ESOL Studio đã được cài đặt thành công!");
      });
    }

    var doc = global.document;
    if (doc && doc.readyState === "loading" && typeof doc.addEventListener === "function") {
      doc.addEventListener("DOMContentLoaded", function () {
        bindInstallButton();
      });
    }

    if (isAllowedOriginForPwa()) {
      if (doc && doc.readyState === "complete") {
        registerServiceWorker();
      } else if (typeof global.addEventListener === "function") {
        global.addEventListener("load", function () {
          registerServiceWorker();
        });
      }
    }
  }

  APTIS.pwa = {
    register: registerServiceWorker,
    isOfflineReady: isOfflineReady,
    canInstall: canInstall,
    promptInstall: handleInstallClick,
    bindInstallButton: bindInstallButton,
    refreshInstallButton: syncInstallButtonVisibility,
    getRegistration: function () {
      return swRegistration;
    }
  };

  init();
})(typeof window !== "undefined" ? window : globalThis);
