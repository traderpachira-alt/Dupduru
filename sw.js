// Dupduru service worker
// - Görseller ve font: önce telefondaki kopya (hızlı, internetsiz çalışır).
// - Kod (html/js/css): önce internet, yoksa telefondaki kopya (güncellemeler hemen gelsin).
// Görseller değişirse IMG_CACHE adını artır.
const CODE_CACHE = 'dupduru-code-v1';
const IMG_CACHE = 'dupduru-img-v1';
const CODE = ['./', 'index.html', 'css/style.css', 'js/assets.js', 'js/audio.js', 'js/wardrobe.js', 'js/main.js', 'manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CODE_CACHE).then((c) => c.addAll(CODE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CODE_CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isImg = url.pathname.includes('/img/') || url.pathname.includes('/icons/') || url.pathname.endsWith('.png');
  const isFont = url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com');

  if (isImg || isFont) {
    e.respondWith(
      caches.open(IMG_CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      })))
    );
    return;
  }
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CODE_CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
    );
  }
});
