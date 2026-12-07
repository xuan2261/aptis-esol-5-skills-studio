/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v5.1 — Offline-First Service Worker
   Cache Version: aptis-studio-v51
   ========================================================================= */
"use strict";

const CACHE_NAME = "aptis-studio-v51";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/foundation.css",
  "./css/playbook_v5.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./apps/Aptis_Speaking_B2_C1_Dung_thoi_gian_v2.html",
  "./apps/Aptis_Writing_B2_C1_v2.html",
  "./data/ipa_audio_manifest.js",
  "./data/ipa_foundation.js",
  "./data/ipa_phonics_v45.js",
  "./data/grammar_foundation.js",
  "./data/grammar_drills_v45.js",
  "./data/vocab_foundation.js",
  "./data/vocab_ngsl_v45.js",
  "./data/diagnostic_error_data.js",
  "./data/exam_hacks_v5.js",
  "./data/digitized_keys_v5.js",
  "./data/standard_forms_v5.js",
  "./data/playbook_v51_data.js",
  "./js/store_v4.js",
  "./js/fsrs_engine.js",
  "./js/audio_engine.js",
  "./js/graph_engine.js",
  "./js/ipa_studio.js",
  "./js/grammar_studio.js",
  "./js/vocab_v4.js",
  "./js/foundation_hub.js",
  "./js/pwa_install.js",
  "./js/grammar_lab_v45.js",
  "./js/vocab_recall_v45.js",
  "./js/study_companion_v45.js",
  "./js/playbook_studio_v5.js",
  "./js/playbook_v51_extensions.js"
];

function resolveUrl(relOrAbs) {
  try {
    return new URL(relOrAbs, self.location.href).href;
  } catch (_err) {
    return relOrAbs;
  }
}

function getScopePathname() {
  try {
    return new URL("./", self.location.href).pathname;
  } catch (_err) {
    return "/";
  }
}

function getRelativePath(url) {
  const scopePath = getScopePathname();
  if (url.pathname.startsWith(scopePath)) {
    return url.pathname.slice(scopePath.length);
  }
  return url.pathname.replace(/^\/+/, "");
}

function isCacheFirstMediaOrDoc(relPath) {
  return (
    /^audio\/(?:.+)\.mp3$/i.test(relPath) ||
    /^icons\//i.test(relPath) ||
    /^docs\//i.test(relPath)
  );
}

function isHtmlOrNavigation(request, relPath) {
  return (
    request.mode === "navigate" ||
    relPath === "" ||
    /\.html?$/i.test(relPath)
  );
}

async function buildRangeResponse(fullResponse, rangeHeader) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader || "").trim());
  if (!match) return fullResponse;

  const buf = await fullResponse.arrayBuffer();
  const total = buf.byteLength;
  let start = match[1] === "" ? 0 : Number(match[1]);
  let end = match[2] === "" ? total - 1 : Number(match[2]);

  if (match[1] === "" && match[2] !== "") {
    const suffixLen = Number(match[2]);
    start = Math.max(0, total - suffixLen);
    end = total - 1;
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= total) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: { "Content-Range": "bytes */" + total }
    });
  }

  end = Math.min(end, total - 1);
  const sliced = buf.slice(start, end + 1);
  const headers = new Headers(fullResponse.headers);
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + total);
  headers.set("Content-Length", String(sliced.byteLength));
  headers.set("Accept-Ranges", "bytes");

  return new Response(sliced, {
    status: 206,
    statusText: "Partial Content",
    headers: headers
  });
}

async function cacheFirstMedia(request, url) {
  const cache = await caches.open(CACHE_NAME);
  const cacheKey = url.origin + url.pathname;
  const rangeHeader = request.headers.get("range");

  const cached = (await cache.match(cacheKey)) || (await cache.match(request));
  if (cached) {
    return rangeHeader ? buildRangeResponse(cached, rangeHeader) : cached;
  }

  try {
    // Fetch full asset without Range header so it can be cached as 200 OK for offline replay
    const fetchTarget = rangeHeader ? new Request(cacheKey, { method: "GET" }) : request;
    const networkRes = await fetch(fetchTarget);
    if (networkRes && networkRes.status === 200) {
      await cache.put(cacheKey, networkRes.clone());
      return rangeHeader ? buildRangeResponse(networkRes, rangeHeader) : networkRes;
    }
    return networkRes;
  } catch (_err) {
    if (rangeHeader) {
      try {
        return await fetch(request);
      } catch (_rangeErr) {}
    }
    return new Response("Offline asset unavailable", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
}

async function networkFirstHtml(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const networkRes = await fetch(request);
    if (networkRes && networkRes.ok && networkRes.status === 200) {
      await cache.put(request, networkRes.clone());
      return networkRes;
    }
    if (networkRes && networkRes.status < 500) {
      return networkRes;
    }
  } catch (_err) {
    // Fall back to cache when offline
  }

  const cachedExact = await cache.match(request);
  if (cachedExact) return cachedExact;

  const cachedNoSearch = await cache.match(request, { ignoreSearch: true });
  if (cachedNoSearch) return cachedNoSearch;

  const fallbackIndex =
    (await cache.match(resolveUrl("./index.html"))) ||
    (await cache.match(resolveUrl("./")));
  if (fallbackIndex) return fallbackIndex;

  return new Response("Aptis Studio đang ở chế độ offline và chưa tải xong trang này.", {
    status: 503,
    statusText: "Service Unavailable",
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true }));

  const revalidatePromise = fetch(request)
    .then(async (networkRes) => {
      if (networkRes && networkRes.ok && networkRes.status === 200) {
        await cache.put(request, networkRes.clone());
      }
      return networkRes;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(revalidatePromise);
    return cached;
  }

  const netRes = await revalidatePromise;
  if (netRes) return netRes;

  return new Response("", {
    status: 504,
    statusText: "Gateway Timeout"
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const resolvedUrls = PRECACHE_URLS.map(resolveUrl);
      try {
        await cache.addAll(resolvedUrls);
      } catch (_bulkErr) {
        await Promise.allSettled(
          resolvedUrls.map(async (assetUrl) => {
            try {
              const req = new Request(assetUrl, { cache: "reload" });
              const res = await fetch(req);
              if (res && res.ok && res.status === 200) {
                await cache.put(req, res);
              }
            } catch (_itemErr) {
              // Tolerate single missing/unreachable item so SW still installs
            }
          })
        );
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheKeys = await caches.keys();
      await Promise.all(
        cacheKeys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (!request || request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_err) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  const relPath = getRelativePath(url);

  if (isCacheFirstMediaOrDoc(relPath)) {
    event.respondWith(cacheFirstMedia(request, url));
    return;
  }

  if (isHtmlOrNavigation(request, relPath)) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  // .js, .css, .webmanifest, and other same-origin static resources
  event.respondWith(staleWhileRevalidate(request, event));
});
