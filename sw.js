// Dupduru service worker
// - Görseller ve font: önce telefondaki kopya (hızlı, internetsiz çalışır).
// - Kod (html/js/css): internetten taze hali istenir; 1.5 sn içinde gelmezse
//   telefondaki kopya açılır (yavaş internette beyaz ekranda beklemesin).
// Görseller değişirse IMG_CACHE adını artır.
const CODE_CACHE = 'dupduru-code-v4';
const IMG_CACHE = 'dupduru-img-v1';
const CODE = ['./', 'index.html', 'css/style.css', 'js/assets.js', 'js/audio.js', 'js/wardrobe.js', 'js/main.js', 'manifest.json',
  'fonts/fredoka-latin.woff2', 'fonts/fredoka-latin-ext.woff2', 'icons/icon-192.png'];
const WAIT = 1500;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CODE_CACHE).then((c) => c.addAll(CODE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CODE_CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function cacheFirst(req, name) {
  return caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(name).then((c) => c.put(req, copy)); }
    return res;
  }));
}

function networkWithTimeout(req) {
  // no-cache: tarayıcının 10 dakikalık önbelleğini atla, sunucuya "değişti mi?" diye sor.
  const net = fetch(req.url, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CODE_CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
  const fromCache = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => fromCache().then(finish), WAIT);
    net.then((r) => { clearTimeout(timer); finish(r); })
      .catch(() => { clearTimeout(timer); fromCache().then((hit) => (hit ? finish(hit) : !done && reject(new Error('offline')))); });
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const p = url.pathname;
  if (p.includes('/img/') || p.includes('/icons/') || p.endsWith('.png')) { e.respondWith(cacheFirst(req, IMG_CACHE)); return; }
  if (p.includes('/fonts/')) { e.respondWith(cacheFirst(req, CODE_CACHE)); return; }
  e.respondWith(networkWithTimeout(req));
});
