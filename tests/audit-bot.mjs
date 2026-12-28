// 🕓 Ким ўзгартирди, 4-босқич: ботдаги хабар матни ва тугмалари (node tests/audit-bot.mjs)
import { text, keyboard, visible } from '../supabase/functions/_shared/auditfmt.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok ' : 'XX ') + m); if (!c) bad++; };
const T = '2026-12-27', at = (d, hm) => new Date(Date.parse(`${d}T${hm}:00+05:00`)).toISOString();
const M = { v: { a: { plate: '01A100AA', name: 'Cobalt' } }, d: { d1: { name: 'Ali <Valiyev>' } } };
const R = [
  { at: at(T, '19:07'), coll: 'ops', act: 'add', by_name: 'Мухаммадали', src: 'bot', veh: 'a', drv: 'd1', title: 'Автомобиль ижараси', changes: { amount: [null, 350000], date: [null, T], driver: [null, 'd1'], method: [null, 'Нақд'] } },
  { at: at(T, '18:25'), coll: 'ops', act: 'edit', by_name: 'Дилмурод', src: 'app', veh: 'a', changes: { amount: [300000, 350000] } },
  { at: at(T, '18:00'), coll: 'vehicles', act: 'edit', by_name: 'Дилмурод', src: 'app', veh: 'a', changes: { gpsLat: [1, 2], gpsTime: ['x', 'y'] } },
  { at: at('2026-12-26', '23:19'), coll: 'drivers', act: 'edit', by_name: 'Манзул', src: 'mcp', drv: 'd1', changes: { pinfl: ['1', '2'], licenseUntil: ['2026-12-01', '2033-09-06'] } },
  { at: at('2026-12-20', '10:00'), coll: 'vehicles', act: 'edit', by_name: 'Дилмурод', src: 'old', veh: 'a', changes: { status: ['Бўш', null] } },
];
const a = text(R, M, 'all', 0, T);
ok(a.text.includes('<b>Бугун</b>') && a.text.includes('<b>Кеча</b>') && a.text.includes('<b>20.12.2026</b>'), 'кунлар бўйича: Бугун, Кеча, сана');
ok(a.text.includes('Мухаммадали (бот орқали)') && a.text.includes('💵 Тўлов · 01A100AA · Ali &lt;Valiyev&gt; қўшди'), 'ким, нима, қайси машина ва ҳайдовчи; исм хавфсиз ёзилади');
ok(a.text.includes('Сумма: 300 000 → <b>350 000</b>'), 'эскиси → янгиси');
ok(!a.text.includes('gps') && !a.text.includes('18:00'), 'фақат GPS ўзгарган қатор кўрсатилмайди');
ok(a.text.includes('ЖШШИР: ўзгарди') && !a.text.includes('>2<'), 'шахсий рақам кўрсатилмайди');
ok(a.text.includes('(AI орқали)') && a.text.includes('(эски ёзув)') && a.text.includes('аввал <b>Бўш</b> эди'), 'AI ва эски ёзувлар белгиланади');
ok(text(R, M, 'pay', 0, T).text.split('\n').filter((l) => /^<b>\d\d:\d\d/.test(l)).length === 2, '«Тўловлар» фақат тўловларни кўрсатади');
ok(text(R, M, 'today', 0, T).text.split('\n').filter((l) => /^<b>\d\d:\d\d/.test(l)).length === 2, '«Бугун» фақат бугунгиларни кўрсатади');
const many = Array.from({ length: 25 }, (_, i) => ({ ...R[1], at: at(T, `1${Math.floor(i / 6)}:${String(10 + i).slice(-2)}`) }));
const p0 = text(many, M, 'all', 0, T), p2 = text(many, M, 'all', 2, T);
ok(p0.more && !p2.more && keyboard('all', 0, true).inline_keyboard.some((r) => r.some((b) => b.callback_data === 'au:all:1')), '10 тадан саҳифа, «⬅️ Олдингилари» тугмаси');
ok(keyboard('pay', 1, false, 'https://x/').inline_keyboard.flat().some((b) => b.text === '• 💵 Тўловлар') && keyboard('pay', 1, false, 'https://x/').inline_keyboard.flat().some((b) => b.callback_data === 'au:pay:0'), 'танланган тугма белгили, «➡️ Янгилари» бор');
ok(keyboard('all', 0, false).inline_keyboard.flat().every((b) => !b.callback_data || /^au:(all|today|pay|car|drv|doc):\d{1,3}$/.test(b.callback_data)), 'тугма маълумоти ботдаги текширувга мос');
ok(text([], M, 'all', 0, T).text.includes('Ҳали ўзгариш ёзилмаган'), 'бўш бўлса тушунарли хабар');
ok(text(Array.from({ length: 60 }, () => ({ ...R[0], changes: { note: [null, 'x'.repeat(400)] } })), M, 'all', 0, T).text.length <= 3900, 'хабар Telegram чегарасидан узун эмас');
ok(!visible({ act: 'edit', changes: { odoKm: [1, 2], odoDate: ['a', 'b'], mileage: ['1', '2'] } }) && visible({ act: 'edit', changes: { mileage: ['1', '2'] } }), 'GPS одометри ўзгариши кўрсатилмайди, қўлда ёзилган пробег кўринади');
console.log(bad ? `❌ ${bad} та хато` : 'Ҳаммаси ўтди'); process.exit(bad ? 1 : 0);
