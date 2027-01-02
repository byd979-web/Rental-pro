"use strict";
// Canonical typed source. Build with npm run build in web/; do not edit generated sw.js.
// Rental Pro — service worker: илова қобиғи интернетсиз ҳам очилади.
// Маълумотлар (Supabase) ва Telegram сўровлари кэшланмайди.
// v234: илова телефондаги нусхадан дарров очилади, янгиси орқада юкланади (кейинги очилишда кўринади).
const worker = self;
const V = 'rp-v411';
const SHELL = ['./', 'index.html', 'mrz.js', 'mrz.js?v391', 'mrz.js?v403', 'pdf.js?v233', 'pdf.js?v396', 'pdf.js?v405', 'xl.js?v138', 'xl.js?v397', 'xl.js?v406', 'report.js?v411', 'notif.js?v411', 'camera.js?v411', 'vdoc.js', 'vdoc.js?v391', 'vdoc.js?v403', 'nav.js?v411', 'r/rp-react.js', 'r/rp-react.js?v411', 'cardbar.js?v411', 'paystatus.js?v411', 'paycf.js?v411', 'lock.js', 'lock.js?v138', 'lock.js?v404', 'backend.js?v411', 'config.js', 'icon.svg', 'manifest.webmanifest',
    'e3d/1f4b5.webp', 'e3d/1f4de.webp', 'e3d/2708.webp', 'e3d/1faaa.webp', 'e3d/1f4d8.webp', 'e3d/1f4b0.webp', 'e3d/1f5c2.webp', 'e3d/1f697.webp', 'e3d/1f4dd.webp', 'e3d/26d4.webp', 'e3d/2139.webp', 'e3d/1f693.webp', 'e3d/2705.webp', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'car979.jpg', 'cars/01V260ED-stk.webp', 'cars/01Z056QY-stk.webp', 'cars/01B497GD-stk.webp', 'cars/01X738FD-stk.webp', 'cars/01B509GD-stk.webp', 'cars/01X821FD-stk.webp', 'cars/01A188UB-stk.webp', 'cars/01A332QC-stk.webp', 'cars/01E808RB-stk.webp', 'cars/01T008PB-stk.webp', 'cars/01Y358ED-stk.webp', 'cars/01Y889KC-stk.webp', 'cars/01Y285ED-stk.webp', 'cars/car979-stk.webp', 'rent-manzil-emblem.png', 'hm-house.png', 'fonts/playfair-cyrillic-800i.woff2', 'fonts/playfair-latin-800i.woff2', 'fonts/golos-text-latin-400-normal.woff2', 'fonts/golos-text-latin-600-normal.woff2', 'fonts/golos-text-latin-700-normal.woff2', 'fonts/golos-text-cyrillic-400-normal.woff2', 'fonts/golos-text-cyrillic-600-normal.woff2', 'fonts/golos-text-cyrillic-700-normal.woff2', 'fonts/golos-text-cyrillic-ext-400-normal.woff2', 'fonts/golos-text-cyrillic-ext-600-normal.woff2', 'fonts/golos-text-cyrillic-ext-700-normal.woff2', 'vendor/supabase.js'];
worker.addEventListener('install', (e) => {
    // cache:'reload' — браузернинг ўз кэшидан эмас, сайтдан янгисини олади
    e.waitUntil(caches.open(V).then((c) => Promise.allSettled(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' }))))).then(() => worker.skipWaiting()));
});
worker.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rp-') && k !== V).map((k) => caches.delete(k)))).then(() => worker.clients.claim()));
});
worker.addEventListener('fetch', (e) => {
    const r = e.request, u = new URL(r.url);
    if (r.method !== 'GET' || u.origin !== location.origin)
        return;
    if (u.pathname.endsWith('/mcp-auth.html'))
        return; // AI уланиш саҳифаси: кэшга тегмайди (index.html ўрнига ёзилмасин)
    const nav = r.mode === 'navigate', key = nav ? 'index.html' : r;
    const root = new URL(worker.registration?.scope || location.origin + '/').pathname;
    if (nav && u.pathname !== root && u.pathname !== root + 'index.html')
        return;
    const store = (res) => { if (res && res.ok && res.type === 'basic') {
        const cp = res.clone();
        return caches.open(V).then((c) => c.put(key, cp)).then(() => res, () => res);
    } return res; };
    if (u.pathname.includes('/vendor/')) { // катта кутубхоналар: аввал кэш
        e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then(store)));
        return;
    }
    // Қолганлари: телефондаги нусха дарров, янгиси орқада юкланиб кэшга ёзилади.
    // Нусха йўқ бўлса — тармоқдан. Интернет йўқ бўлса — нусха.
    const net = fetch(r, { cache: 'no-cache' }).then(store);
    e.waitUntil(net.catch(() => { })); // орқадаги янгилаш жавобдан кейин ҳам тугаши учун
    e.respondWith(caches.match(key).then((hit) => {
        if (hit)
            return hit;
        return net.catch(() => caches.match(r).then((m) => m || (nav ? caches.match('index.html') : undefined)).then((m) => m || Response.error()));
    }));
});
