// 🕓 Ким ўзгартирди, 2-босқич: функциялар базага «ким қилди» белгисини тўғри қўядими (node tests/actor.mjs)
import { ACTOR, tgFrom, actorFetch, asActor } from '../supabase/functions/_shared/actor.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok ' : 'XX ') + m); if (!c) bad++; };
ok(tgFrom({ message: { from: { id: 6162673309 } } }) === '6162673309', 'хабардан Telegram id');
ok(tgFrom({ callback_query: { from: { id: 123456 } } }) === '123456', 'тугмадан Telegram id');
ok(tgFrom({ message: { from: { id: 777, is_bot: true } } }) === '', 'бот юборгани ҳисобга олинмайди');
ok(tgFrom({ ping: true }) === '' && tgFrom(null) === '', 'ички сўровда id йўқ');
const seen = []; const f = actorFetch(async (u, init) => { seen.push(new Headers(init.headers)); return new Response('{}'); });
await f('http://x/rest/v1/rp_docs', { headers: { apikey: 'k' } });
ok(!seen[0].get('x-rp-tg') && seen[0].get('apikey') === 'k', 'контекстсиз: белги қўшилмайди, бор сарлавҳа қолади');
await ACTOR.run({ tg: '111', by: 'Дилмурод', src: 'mcp' }, () => f('http://x', { headers: { apikey: 'k' } }));
const h = seen[1], by = new TextDecoder().decode(Uint8Array.from(atob(h.get('x-rp-by')), (c) => c.charCodeAt(0)));
ok(h.get('x-rp-tg') === '111' && by === 'Дилмурод' && h.get('x-rp-src') === 'mcp' && h.get('apikey') === 'k', 'контекстда: tg, исм (base64), манба');
// бир вақтдаги икки сўров аралашмайди
const out = {}; const g = actorFetch(async (u, init) => { await new Promise((r) => setTimeout(r, Math.random() * 20)); out[u] = new Headers(init.headers).get('x-rp-tg'); return new Response(''); });
await Promise.all(['1001', '1002', '1003', '1004'].map((t) => ACTOR.run({ tg: t }, async () => { await new Promise((r) => setTimeout(r, Math.random() * 20)); await g('u' + t, {}); })));
ok(['1001', '1002', '1003', '1004'].every((t) => out['u' + t] === t), 'бир вақтдаги сўровлар ҳар бири ўз одами билан');
const req = (body, hd = {}) => new Request('http://x', { method: 'POST', headers: { 'content-type': 'application/json', ...hd }, body: JSON.stringify(body) });
const r1 = req({ message: { from: { id: 555 } } });
ok(await asActor(r1, async () => ACTOR.getStore()?.tg) === '555' && (await r1.json()).message.from.id === 555, 'Telegram сўрови: юборган одам контексти, асл сўров ҳам ўқилади');
ok(await asActor(req({ message: { from: { id: 555 } } }, { 'x-cron-secret': 's' }), async () => ACTOR.getStore()) === undefined, 'cron сўрови: контекстсиз (🤖 Бот)');
ok(await asActor({ method: 'GET', headers: new Headers() }, async () => 'g') === 'g' && await asActor({}, async () => 'w') === 'w', 'GET ва сохта сўровда ҳам ишлайди');
console.log(bad ? `❌ ${bad} та хато` : 'Ҳаммаси ўтди'); process.exit(bad ? 1 : 0);
