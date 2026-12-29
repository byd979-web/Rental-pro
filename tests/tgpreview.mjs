// Гуруҳ ботининг кўриниши (29.12): карточка ва мавзуга чиқадиган хабарлар Telegram'дагидек расмга олинади. Ҳамма исм, рақам ва сумма ўйлаб топилган.
// node tests/tgpreview.mjs  →  shots/tg-*.png (360 ва 412 эни, ёруғ ва қоронғи)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const V = await import(pathToFileURL(path.join(ROOT, 'supabase/functions/rp-group/view.js')).href);
const T = '2026-12-29', day = (n) => new Date(Date.parse(T) + n * 864e5).toISOString().slice(0, 10);
const D = {
  vehicles: { v1: { name: 'BYD Song', plate: '01 A 332 AA', insuranceUntil: day(40), inspectionUntil: day(5) } },
  drivers: { d1: { name: 'Valiyev Sardor', phone: '+998 90 111 22 33' }, d2: { name: 'Karimov Jasur', phone: '+998 91 444 55 66' }, d3: { name: 'Toshev Bobur', phone: '+998 93 777 88 99' } },
  rentals: { r1: { vehicle: 'v1', driver: 'd1', from: day(-20), daily: 400000 }, r2: { vehicle: 'v1', driver: 'd2', from: day(-60), end: day(-21), daily: 400000 }, r3: { vehicle: 'v1', driver: 'd3', from: day(-120), end: day(-61), daily: 350000 } },
  ops: {
    p1: { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', amount: 400000, date: day(0) }, p2: { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', amount: 800000, date: day(-2) }, p3: { kind: 'in', type: 'Автомобиль ижараси', rental: 'r2', amount: 400000, date: day(-25) },
    e1: { kind: 'out', type: 'Нотариус / ишончнома', vehicle: 'v1', amount: 450000, date: day(-1), note: 'Valiyev Sardor учун ишончнома' }, e2: { kind: 'out', type: 'Мой алмаштириш', vehicle: 'v1', amount: 350000, date: day(-3), note: 'мой ва фильтр' },
    e3: { kind: 'out', type: 'Шина', vehicle: 'v1', amount: 1200000, date: day(-6) }, e4: { kind: 'out', type: 'Таъмирлаш', vehicle: 'v1', amount: 5000000, date: day(-8), note: 'мотор очилди, поршенлар алмаштирилди', payer: 'investor' },
  },
  documents: {
    a1: { link: 'v:v1', kind: 'Техпаспорт', asset: 'x1', name: 'Техпаспорт_1.jpg', date: day(-30), ts: 3 }, a2: { link: 'v:v1', kind: 'Техпаспорт (орқа)', asset: 'x2', name: 'Техпаспорт_2.jpg', date: day(-30), ts: 2 },
    b1: { link: 'v:v1', kind: 'Штраф', asset: 'x3', name: 'Штраф_3.pdf', date: day(-13), ref: 'SB1', ts: 5 }, b2: { link: 'v:v1', kind: 'Ҳужжат', asset: 'x4', name: 'Ҳужжат_4.jpg', date: day(-4), ts: 4 },
  },
  fines: { f_SB1: { ref: 'SB1', vehicle: 'v1', date: day(-13), vtype: 'қизил чироқ', driverName: 'Valiyev Sardor', amount: 1320000 } },
  gnotes: { n1: { link: 'v:v1', text: 'бу қанақа жарима? Ҳайдовчи биладими?', re: '📄 Жарима PDF · 332 · 16.12.2026 даги жарима', by: 'Дилмурод', date: day(0), ts: 3 }, n2: { link: 'v:v1', t: 'voice', dur: 42, by: 'Мухаммадали', date: day(-1), ts: 2, text: '' }, n3: { link: 'v:v1', text: 'Эртага мойга олиб бориш керак', by: 'Бекзод', date: day(-2), ts: 1 } },
  permits: {}, properties: {}, contracts: {}, investors: {}, settings: {},
};
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const html = (t) => String(t).replace(/\n/g, '<br>'); // Telegram HTML тўғридан-тўғри
const kb = (rows) => rows?.length ? `<div class="kb">${rows.map((r) => `<div class="r">${r.map((b) => `<span>${esc(b.text)}</span>`).join('')}</div>`).join('')}</div>` : '';
const bubble = (o) => `<div class="m">${o.photo ? `<div class="ph">${o.photo}</div>` : ''}${o.pdf ? `<div class="pdf">📄 <b>${esc(o.pdf)}</b></div>` : ''}<div class="tx">${html(o.text || '')}</div></div>${kb(o.kb)}`;
const back = [[{ text: '← Орқага' }]];
function screen(n, title) {
  const v = V.carView(D, 'v1', n, T), P = []; for (let k = 0; k < (v.play || []).length; k += 2) P.push(v.play.slice(k, k + 2));
  const out = [`<div class="lbl">Карточка: ${esc(title)}</div>`, bubble({ photo: '🚗 машина расми', text: v.text, kb: [...P, ...back] })];
  if (v.files.length || v.more?.length) {
    out.push('<div class="lbl">👇 Мавзуга чиқадиганлар</div>');
    for (const m of v.more || []) out.push(bubble({ text: m.text, kb: [...(m.play || []).map((b) => [b])] }));
    for (const f of v.files) out.push(bubble(/\.pdf$/i.test(f.name) ? { pdf: f.name.replace(/_\d+\.pdf$/, '.pdf'), text: f.cap, kb: f.kb?.inline_keyboard } : { photo: '📷', text: f.cap, kb: f.kb?.inline_keyboard }));
    out.push(bubble({ text: `✅ ${v.text.split('\n')[0]}${v.files.length ? `: ${v.files.length} та файл` : ''}. «← Орқага» босилса, мавзудан олинади (бўлмаса 10 дақиқадан кейин ўзи олинади). Асли базада ва архивда сақланади.`, kb: back }));
  }
  return out.join('');
}
const pages = [['drivers', 2, '👤 Ҳайдовчилар'], ['expenses', 5, '💸 Харажатлар'], ['payments', 4, '💵 Тўловлар'], ['texpas', 0, '📄 Техпаспорт'], ['other', 6, '📎 Бошқа ҳужжатлар'], ['notes', 12, '💬 Умумий суҳбат']];
const css = (dark) => `body{margin:0;font:15px/1.38 -apple-system,Roboto,sans-serif;background:${dark ? '#0e1621' : '#99b48c'};padding:10px}.m{background:${dark ? '#182533' : '#fff'};color:${dark ? '#f5f5f5' : '#000'};border-radius:12px;padding:0 0 6px;margin:8px 0 2px;max-width:92%;overflow:hidden}.tx{padding:6px 10px 0}.ph{height:120px;background:${dark ? '#2b3a4a' : '#dfe6dc'};display:flex;align-items:center;justify-content:center;font-size:28px}.pdf{padding:10px;border-bottom:1px solid ${dark ? '#2b3a4a' : '#eee'}}a{color:${dark ? '#6ab3f3' : '#168acd'};text-decoration:none}code{font-family:monospace}.kb{max-width:92%}.kb .r{display:flex;gap:4px;margin-top:4px}.kb span{flex:1;text-align:center;background:${dark ? 'rgba(24,37,51,.75)' : 'rgba(0,0,0,.18)'};color:#fff;border-radius:8px;padding:8px 4px;font-size:13px}.lbl{color:#fff;background:rgba(0,0,0,.35);display:inline-block;border-radius:10px;padding:2px 10px;margin:14px 0 0;font-size:13px}`;
const { chromium } = await import('playwright');
fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
const b = await chromium.launch();
for (const W of [360, 412]) for (const dark of [false, true]) {
  const p = await b.newPage({ viewport: { width: W, height: 800 }, deviceScaleFactor: 2 });
  for (const [k, n, title] of pages) {
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css(dark)}</style>${screen(n, title)}`);
    await p.screenshot({ path: path.join(ROOT, 'shots', `tg-${k}-${W}-${dark ? 'dark' : 'light'}.png`), fullPage: true });
  }
  await p.close();
}
await b.close(); console.log('tg preview ok');
