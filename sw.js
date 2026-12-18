// Rental Pro — service worker: илова қобиғи интернетсиз ҳам очилади.
// Маълумотлар (Supabase) ва Telegram сўровлари кэшланмайди.
const V = 'rp-v233';
const SHELL = ['./', 'index.html', 'mrz.js', 'report.js', 'notif.js', 'camera.js', 'vdoc.js', 'nav.js', 'r/rp-react.js', 'lock.js', 'backend.js', 'config.js', 'icon.svg', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'car979.jpg', 'rent-manzil-emblem.png', 'hm-city.svg', 'hm-house.png', 'fonts/playfair-cyrillic-800i.woff2', 'fonts/playfair-latin-800i.woff2', 'fonts/golos-text-latin-400-normal.woff2', 'fonts/golos-text-latin-600-normal.woff2', 'fonts/golos-text-latin-700-normal.woff2', 'fonts/golos-text-cyrillic-400-normal.woff2', 'fonts/golos-text-cyrillic-600-normal.woff2', 'fonts/golos-text-cyrillic-700-normal.woff2', 'fonts/golos-text-cyrillic-ext-400-normal.woff2', 'fonts/golos-text-cyrillic-ext-600-normal.woff2', 'fonts/golos-text-cyrillic-ext-700-normal.woff2', 'vendor/supabase.js', 'vendor/three.module.min.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/mcp-auth.html')) return; // AI уланиш саҳифаси: кэшга тегмайди (index.html ўрнига ёзилмасин)
  const stat = u.pathname.includes('/vendor/'); // катта кутубхоналар: аввал кэш
  const store = (res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r.mode === 'navigate' ? 'index.html' : r, cp)); } return res; };
  if (stat) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then(store)));
    return;
  }
  // Қолганлари: аввал тармоқ (доим янги), интернет йўқ бўлса кэш
  e.respondWith(fetch(r,{cache:'no-cache'}).then(store).catch(() => caches.match(r).then((m) => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
