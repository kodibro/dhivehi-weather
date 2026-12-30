/* Dhivehi Weather service worker v2.1.38.
   - Page (navigation / index.html): NETWORK-FIRST, cache only as offline
     fallback, so a new deploy is never stale-trapped behind an old shell.
   - App-shell assets (manifest, icons): stale-while-revalidate.
   - Pinned CDN libraries (Leaflet / hls.js, SRI-checked by the page):
     stale-while-revalidate.
   - Weather API GETs: network-first, last-good response as offline
     fallback. Exact-URL match only (a cached forecast for another island
     must never answer for this one); the MMS gov.json feed is the one
     exception, matched ignoring its cache-busting ?t= minute stamp.
   - Map tiles, cameras and video are never cached: live or honest fail.
   Registered by the page only on https / localhost, never on 127.0.0.1
   (the EXE serves there; a cached shell could stale-trap EXE updates). */
"use strict";
var VERSION = "v2.1.38";
var SHELL_CACHE = "dw-shell-" + VERSION;
var API_CACHE = "dw-api-" + VERSION;
var SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./favicon-32.png"
];
var API_HOSTS = [
  "api.open-meteo.com",
  "marine-api.open-meteo.com",
  "air-quality-api.open-meteo.com",
  "geocoding-api.open-meteo.com",
  "api.met.no",
  "dhivehi-weather-rainbow.ahmedazmanego.workers.dev",
  "api.librewxr.net",
  "www.gdacs.org",
  "metar.vatsim.net"
];
var CDN_HOSTS = ["unpkg.com", "cdn.jsdelivr.net"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== SHELL_CACHE && name !== API_CACHE) return caches.delete(name);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function networkFirst(request, cacheName, ignoreSearch) {
  return fetch(request).then(function (response) {
    if (response && response.ok) {
      var copy = response.clone();
      caches.open(cacheName).then(function (cache) { cache.put(request, copy); });
    }
    return response;
  }).catch(function (err) {
    return caches.match(request, { ignoreSearch: !!ignoreSearch }).then(function (cached) {
      if (cached) return cached;
      throw err;
    });
  });
}

function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(function (err) {
        if (cached) return cached;
        throw err;
      });
      return cached || network;
    });
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return;

  var sameOrigin = url.origin === self.location.origin;
  var isPage = request.mode === "navigate" ||
    (sameOrigin && (url.pathname.endsWith("/") || url.pathname.endsWith("/index.html")));

  if (isPage) {
    event.respondWith(
      networkFirst(request, SHELL_CACHE, false).catch(function () {
        return caches.match("./index.html").then(function (cached) {
          return cached || caches.match("./");
        });
      })
    );
    return;
  }
  if (sameOrigin) {
    /* manifest, icons and any other same-origin asset */
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
    return;
  }
  if (url.hostname === "kodibro.github.io" && url.pathname.endsWith("/data/gov.json")) {
    event.respondWith(networkFirst(request, API_CACHE, true));
    return;
  }
  if (API_HOSTS.indexOf(url.hostname) >= 0 && url.pathname.indexOf("/v2/radar/") < 0) {
    event.respondWith(networkFirst(request, API_CACHE, false));
    return;
  }
  if (CDN_HOSTS.indexOf(url.hostname) >= 0) {
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
    return;
  }
  /* everything else (tiles, cameras, video): straight to network */
});
