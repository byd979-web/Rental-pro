// Service worker текшируви: телефондаги нусха дарров, янгиси орқада, интернетсиз ҳам очилади.
import fs from 'fs'; import vm from 'vm';
const src = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const ORIGIN = 'https://app.test';
function make() {
  const store = new Map(); // кэш: калит -> {body}
  const keyOf = (k) => { const s = typeof k === 'string' ? k : k.url; const u = new URL(s, ORIGIN + '/'); return u.pathname.replace(/^\//, '') + u.search; };
  let net = { mode: 'ok', body: (u) => 'NEW:' + u, calls: [], delay: 0 };
  class Res { constructor(b, o = {}) { this.b = b; this.ok = o.ok !== false; this.type = o.type || 'basic'; } clone() { return new Res(this.b, this); } async text() { return this.b; } static error() { return new Res(null, { ok: false, type: 'error' }); } }
  const cache = { put: async (k, r) => { store.set(keyOf(k), r.b); }, add: async (req) => { const k = keyOf(req); if (net.mode === 'down') throw new Error('net'); store.set(k, 'NEW:' + k); } };
  const caches = { open: async () => cache, keys: async () => ['rp-old', 'rp-v234'], delete: async () => true,
    match: async (k) => { const kk = keyOf(k); return store.has(kk) ? new Res(store.get(kk)) : undefined; } };
  const fetch = (r, init) => { const u = keyOf(r); net.calls.push({ u, init }); if (net.mode === 'down') return Promise.reject(new Error('offline'));
    return new Promise((ok) => setTimeout(() => { const b = net.body(u); ok(b === 404 ? new Res('404', { ok: false }) : new Res(b)); }, net.delay)); };
  const L = {}; const self = { addEventListener: (t, f) => (L[t] = f), skipWaiting: async () => {}, clients: { claim: async () => {} } };
  class Request { constructor(u, o) { this.url = new URL(u, ORIGIN + '/').href; this.cache = o && o.cache; } }
  vm.runInNewContext(src, { self, caches, fetch, Request, Response: Res, URL, location: { origin: ORIGIN }, Promise, setTimeout, console });
  async function go(path, o = {}) {
    let resp, waits = [], handled = false;
    const e = { request: { url: ORIGIN + '/' + path, method: o.method || 'GET', mode: o.nav ? 'navigate' : 'cors' },
      respondWith: (p) => { handled = true; resp = p; }, waitUntil: (p) => waits.push(p) };
    L.fetch(e);
    const t0 = Date.now(); const r = handled ? await resp : null; const ms = Date.now() - t0;
    await Promise.all(waits);
    return { handled, body: r && r.b, ok: r && r.ok, ms };
  }
  return { store, net, go, L };
}
let fail = 0; const t = (c, m) => { console.log((c ? '✓ ' : '✗ FAIL ') + m); if (!c) fail++; };
{ // 1. нусха бор: дарров эскиси, орқада янгиси кэшга
  const s = make(); s.store.set('index.html', 'OLD-index'); s.net.delay = 400;
  const a = await s.go('', { nav: true });
  t(a.body === 'OLD-index' && a.ms < 100, 'нусха бор бўлса илова дарров очилади (' + a.ms + ' мс)');
  t(s.store.get('index.html') === 'NEW:', 'янгиси орқада юкланиб кэшга ёзилди');
  const b = await s.go('', { nav: true }); t(b.body === 'NEW:', 'кейинги очилишда янгиси кўринади');
}
{ // 2. нусха йўқ: тармоқдан
  const s = make(); const a = await s.go('index.html', { nav: true });
  t(a.body === 'NEW:index.html', 'биринчи очилишда сайтдан юкланади'); t(s.store.get('index.html') === 'NEW:index.html', 'ва нусха сақланади');
}
{ // 3. интернет йўқ
  const s = make(); s.store.set('index.html', 'OLD-index'); s.store.set('nav.js?v138', 'OLD-nav'); s.net.mode = 'down';
  const a = await s.go('', { nav: true }); t(a.body === 'OLD-index', 'интернетсиз илова очилади');
  const b = await s.go('nav.js?v138'); t(b.body === 'OLD-nav', 'интернетсиз скрипт нусхадан');
  const c = await s.go('pdf.js?v999'); t(c.ok === false, 'нусхаси йўқ файл интернетсиз хато беради (осилиб қолмайди)');
}
{ // 4. скриптлар: нусха дарров, версия алмашганда янгиси
  const s = make(); s.store.set('backend.js?v233', 'OLD-b'); s.net.delay = 300;
  const a = await s.go('backend.js?v233'); t(a.body === 'OLD-b' && a.ms < 100, 'скрипт нусхадан дарров');
  const b = await s.go('backend.js?v234'); t(b.body === 'NEW:backend.js?v234', 'янги версия номи — сайтдан');
}
{ // 5. тегилмайдиганлар
  const s = make();
  t(!(await s.go('other.html', { nav: true })).handled, 'other pages cannot overwrite the app shell');
  t(!(await s.go('mcp-auth.html', { nav: true })).handled, 'mcp-auth.html кэшланмайди');
  t(!(await s.go('index.html', { method: 'POST' })).handled, 'POST сўровлар кэшланмайди');
  const e = { request: { url: 'https://x.supabase.co/rest/v1/rp_docs', method: 'GET', mode: 'cors' }, respondWith: () => { throw 1; }, waitUntil: () => {} };
  let ok = true; try { s.L.fetch(e); } catch { ok = false; } t(ok, 'Supabase маълумотлари кэшланмайди');
}
{ // 6. катта кутубхоналар: аввал кэш, тармоққа чиқмайди
  const s = make(); s.store.set('vendor/supabase.js', 'C'); const a = await s.go('vendor/supabase.js');
  t(a.body === 'C' && !s.net.calls.some((c) => c.u.startsWith('vendor/')), 'vendor файллари нусхадан, тармоқ сўровисиз');
}
{ // 7. сайт хато жавоб берса нусха бузилмайди
  const s = make(); s.store.set('index.html', 'GOOD'); s.net.body = () => 404;
  const a = await s.go('', { nav: true }); t(a.body === 'GOOD' && s.store.get('index.html') === 'GOOD', 'сайт 404 берса ҳам нусха бузилмайди');
}
{ // 8. ўрнатиш: сайтдан янгиси (cache: reload), эски кэш ўчади
  const s = make(); let w; s.L.install({ waitUntil: (p) => (w = p) }); await w;
  t(s.store.get('index.html') === 'NEW:index.html', 'янги версия ўрнатилганда нусхалар янгиланади');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+\?v\d+)"[^>]*><\/script>/g)].map(m => m[1]);
  t(scripts.length >= 8 && scripts.every(k => s.store.has(k)), 'релиздаги барча версияланган скриптлар биринчи ўрнатишда кэшланади');
  s.net.mode = 'down';
  const pdfLoader=html.match(/script\.src\s*=\s*'\.\/(pdf\.js\?v\d+)'/);
  t(!!pdfLoader, 'PDF модул юклагичи релизда бор');
  if(pdfLoader){ t(s.store.has(pdfLoader[1])&&s.store.has('pdf.js?v233'), 'янги ва аввалги PDF модуллари кэшланади');
   const pdfs=await Promise.all([s.go(pdfLoader[1]),s.go('pdf.js?v233')]);t(pdfs.every(x=>x.ok), 'иккала PDF модули интернетсиз очилади'); }
  const xlLoader=html.match(/script\.src\s*=\s*'\.\/(xl\.js\?v\d+)'/);
  t(!!xlLoader, 'Excel модул юклагичи релизда бор');
  if(xlLoader){t(s.store.has(xlLoader[1])&&s.store.has('xl.js?v138'), 'янги ва аввалги Excel модуллари кэшланади');
   const xls=await Promise.all([s.go(xlLoader[1]),s.go('xl.js?v138')]);t(xls.every(x=>x.ok), 'иккала Excel модули интернетсиз очилади');}
  const offline = await Promise.all(scripts.map(k => s.go(k)));
  t(offline.every(x => x.ok), 'релиз скриптлари аввалги кэшга боғлиқ эмас, интернетсиз очилади');

}
console.log(fail ? 'sw: ' + fail + ' та хато' : 'sw: ҳамма текширув ўтди'); process.exit(fail ? 1 : 0);
