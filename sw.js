/* SK Store service worker: shob somoy age net theke notun file ane.
   Net na thakle shesh dekha file dekhay. Tai purono file atke thake na. */
var C = "sk-v8";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || /\.apk$/i.test(u.pathname)) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.status === 200) { var cp = res.clone(); caches.open(C).then(function (c) { c.put(r, cp); }).catch(function () {}); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("index.html"); }); }));
});
