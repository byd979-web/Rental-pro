// Rental Pro — service worker: илова қобиғи интернетсиз ҳам очилади.
// Маълумотлар (Supabase) ва Telegram сўровлари кэшланмайди.
// v234: илова телефондаги нусхадан дарров очилади, янгиси орқада юкланади (кейинги очилишда кўринади).
const V = 'rp-v275';
const SHELL = ['./', 'index.html', 'mrz.js', 'pdf.js?v233', 'report.js', 'notif.js', 'camera.js', 'vdoc.js', 'nav.js', 'r/rp-react.js', 'lock.js', 'backend.js', 'config.js', 'icon.svg', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'car979.jpg', 'cars/01B497GD.jpg', 'cars/01B497GD-stk.webp', 'cars/car979-stk.webp', 'e3d/1f381.webp', 'e3d/1f3e0.webp', 'e3d/1f3e2.webp', 'e3d/1f3f7.webp', 'e3d/1f45b.webp', 'e3d/1f464.webp', 'e3d/1f465.webp', 'e3d/1f4a1.webp', 'e3d/1f4b0.webp', 'e3d/1f4b3.webp', 'e3d/1f4b5.webp', 'e3d/1f4bc.webp', 'e3d/1f4be.webp', 'e3d/1f4c1.webp', 'e3d/1f4c2.webp', 'e3d/1f4c4.webp', 'e3d/1f4c5.webp', 'e3d/1f4c6.webp', 'e3d/1f4c8.webp', 'e3d/1f4ca.webp', 'e3d/1f4cb.webp', 'e3d/1f4cc.webp', 'e3d/1f4cd.webp', 'e3d/1f4d1.webp', 'e3d/1f4dc.webp', 'e3d/1f4dd.webp', 'e3d/1f4de.webp', 'e3d/1f4e4.webp', 'e3d/1f4e5.webp', 'e3d/1f4f2.webp', 'e3d/1f4f7.webp', 'e3d/1f4f8.webp', 'e3d/1f504.webp', 'e3d/1f50d.webp', 'e3d/1f511.webp', 'e3d/1f512.webp', 'e3d/1f514.webp', 'e3d/1f517.webp', 'e3d/1f527.webp', 'e3d/1f5bc.webp', 'e3d/1f5d1.webp', 'e3d/1f5d3.webp', 'e3d/1f5fa.webp', 'e3d/1f693.webp', 'e3d/1f697.webp', 'e3d/1f6a8.webp', 'e3d/1f6ab.webp', 'e3d/1f6de.webp', 'e3d/1f6e3.webp', 'e3d/1f6f0.webp', 'e3d/1f91d.webp', 'e3d/1f9e9.webp', 'e3d/1f9ed.webp', 'e3d/1f9ee.webp', 'e3d/1f9fe.webp', 'e3d/1fa99.webp', 'e3d/23f0.webp', 'e3d/23f1.webp', 'e3d/2699.webp', 'e3d/26a0.webp', 'e3d/26a1.webp', 'e3d/26d4.webp', 'e3d/26fd.webp', 'e3d/2705.webp', 'e3d/270d.webp', 'e3d/270f.webp', 'e3d/2728.webp', 'e3d/274c.webp', 'e3d/2757.webp', 'e3d/2795.webp', 'e3d/2b50.webp', 'rent-manzil-emblem.png', 'hm-city.svg', 'hm-house.png', 'fonts/playfair-cyrillic-800i.woff2', 'fonts/playfair-latin-800i.woff2', 'fonts/golos-text-latin-400-normal.woff2', 'fonts/golos-text-latin-600-normal.woff2', 'fonts/golos-text-latin-700-normal.woff2', 'fonts/golos-text-cyrillic-400-normal.woff2', 'fonts/golos-text-cyrillic-600-normal.woff2', 'fonts/golos-text-cyrillic-700-normal.woff2', 'fonts/golos-text-cyrillic-ext-400-normal.woff2', 'fonts/golos-text-cyrillic-ext-600-normal.woff2', 'fonts/golos-text-cyrillic-ext-700-normal.woff2', 'vendor/supabase.js', 'vendor/three.module.min.js'];
self.addEventListener('install', (e) => {
  // cache:'reload' — браузернинг ўз кэшидан эмас, сайтдан янгисини олади
  e.waitUntil(caches.open(V).then((c) => Promise.allSettled(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/mcp-auth.html')) return; // AI уланиш саҳифаси: кэшга тегмайди (index.html ўрнига ёзилмасин)
  const nav = r.mode === 'navigate', key = nav ? 'index.html' : r;
  const store = (res) => { if (res && res.ok && res.type === 'basic') { const cp = res.clone(); return caches.open(V).then((c) => c.put(key, cp)).then(() => res, () => res); } return res; };
  if (u.pathname.includes('/vendor/')) { // катта кутубхоналар: аввал кэш
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then(store)));
    return;
  }
  // Қолганлари: телефондаги нусха дарров, янгиси орқада юкланиб кэшга ёзилади.
  // Нусха йўқ бўлса — тармоқдан. Интернет йўқ бўлса — нусха.
  const net = fetch(r, { cache: 'no-cache' }).then(store);
  e.waitUntil(net.catch(() => {})); // орқадаги янгилаш жавобдан кейин ҳам тугаши учун
  e.respondWith(caches.match(key).then((hit) => {
    if (hit) return hit;
    return net.catch(() => caches.match(r).then((m) => m || (nav ? caches.match('index.html') : undefined)).then((m) => m || Response.error()));
  }));
});

