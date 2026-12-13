/* مصاريفي — service worker: يخلي التطبيق يفتح أوفلاين ويجيب أي تحديث جديد أول ما النت يبقى موجود */
const CACHE = 'masareef-2026-12-13q';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; /* أسعار الدهب والعملات تفضل من النت مباشرة */
  if (url.pathname.indexOf('/hasba/') > -1) return; /* الحاسبة ليها service worker لوحدها — متتدخلش في كاش التطبيق */

  /* صفحات: نجيب من النت الأول (عشان أي تحديث يوصل)، ولو مفيش نت نفتح من الكاش */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'reload' })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  /* باقي ملفات الموقع: من الكاش الأول */
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }))
  );
});
