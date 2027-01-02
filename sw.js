'use strict';
var SHELL_CACHE = 'sts-shell-v24b';
var DATA_CACHE = 'sts-data-v5';
var SHELL_URLS = ['./', './folders_v7.gz', './gatecfg.js', './manifest.json', './assets/logo.png'];

function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
}

function isHtmlResponse(res) {
  if (!res || !res.headers) return false;
  var ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.indexOf('text/html') >= 0;
}

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(SHELL_CACHE).then(function(c) {
      return Promise.all(SHELL_URLS.map(function(u) {
        return fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function(res) {
          if (res && res.ok) {
            if (u.indexOf('folders') >= 0 && isHtmlResponse(res)) return;
            return c.put(u, cleanResponse(res));
          }
        }).catch(function() {});
      }));
    }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) {
        if (k !== SHELL_CACHE && k !== DATA_CACHE) return caches.delete(k);
        if (k === DATA_CACHE) {
          return caches.open(k).then(function(c) {
            return c.keys().then(function(reqs) {
              return Promise.all(reqs.map(function(r) {
                if (r.url.indexOf('folders') >= 0) return c.delete(r);
              }));
            });
          });
        }
      }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var p = url.pathname;
  if (p.indexOf('unlock') >= 0) return;

  // Network-first with redirect-safe response for HTML, folders index, config & manifest
  if (p.endsWith('/') || p.endsWith('/index.html') || p.endsWith('/manifest.json') ||
      p.indexOf('folders') >= 0 || p.endsWith('/gatecfg.js')) {
    e.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function(res) {
        var safe = cleanResponse(res);
        if (safe && safe.ok) {
          if (!(p.indexOf('folders') >= 0 && isHtmlResponse(safe))) {
            var clone = safe.clone();
            caches.open(SHELL_CACHE).then(function(c) { c.put(req, clone); });
          }
        }
        return safe;
      }).catch(function() {
        return caches.match(req);
      })
    );
    return;
  }

  // Cache-first for immutable STS/PM/VP/etc question banks (.gz), imgpacks (.bin/.idx.gz), images & assets
  // Never cache or serve text/html SPA fallback responses for data/asset files
  if (p.indexOf('/data/') >= 0 || p.indexOf('/imgpacks/') >= 0 || p.indexOf('/images/') >= 0 || p.indexOf('/assets/') >= 0) {
    e.respondWith(
      caches.open(DATA_CACHE).then(function(cache) {
        return cache.match(req).then(function(cached) {
          if (cached && !isHtmlResponse(cached)) return cached;
          if (cached && isHtmlResponse(cached)) cache.delete(req);
          return fetch(req, { cache: 'no-store', credentials: 'same-origin' }).then(function(res) {
            if (res && res.ok && !isHtmlResponse(res)) {
              cache.put(req, res.clone());
            }
            return res;
          });
        });
      })
    );
  }
});
// v24b-ca2026-strict-fix
