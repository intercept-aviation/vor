var C = 'vor-v10', FILES = ['./', 'index.html', 'manifest.json', 'icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== C && n.indexOf('vor-') === 0; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
// With signal the newest page is shown at once, so a fix reaches phones on the next open. With none, or a slow one, the copy
// kept on the phone opens. Sending is a POST and is never answered from here.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || e.request.url.indexOf(self.registration.scope) !== 0) return;
  e.respondWith(caches.open(C).then(function (c) {
    var net = fetch(e.request.url, { cache: 'no-cache' }).then(function (r) { // A redirected answer can't be shown for a page, so it never replaces the kept copy.
      return r.ok && !r.redirected ? c.put(e.request, r.clone()).then(function () { return r; }) : r; });
    e.waitUntil(net.catch(function () {}));
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (!hit) return net;
      var slow = new Promise(function (ok) { setTimeout(function () { ok(hit); }, 2500); });
      return Promise.race([net.then(function (r) { return r.ok && !r.redirected ? r : hit; }, function () { return hit; }), slow]);
    });
  }));
});
