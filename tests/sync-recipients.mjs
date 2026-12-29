// A7: ходим хабари ҳайдовчига кетмаслигини код даражасида текширади.
// Ҳайдовчи чатлари (rp_tenant_chats) фақат ҳайдовчига хабар юборадиган функцияларда ўқилади,
// ходим рўйхати (rp_allowed) эса ҳеч қачон ҳайдовчи чатлари билан аралаштирилмайди.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'supabase', 'functions');
let n = 0;
const ok = (c, t) => { assert(c, t); n++; console.log('ok ' + t); };
const src = (f) => fs.readFileSync(path.join(root, f, 'index.ts'), 'utf8');
const fns = fs.readdirSync(root).filter((d) => d.startsWith('rp-') && fs.existsSync(path.join(root, d, 'index.ts')));

// 1. Ҳайдовчи чатларини фақат шу функциялар ўқийди (бошқасига қўшилса, бу рўйхатни онгли равишда янгиланг)
const DRIVER = new Set(['rp-bot', 'rp-carremind', 'rp-finenotify', 'rp-gpswatch', 'rp-hook2']);
for (const f of fns) if (src(f).includes('rp_tenant_chats')) ok(DRIVER.has(f), f + ': ҳайдовчи чатларини ўқиши рухсат этилган');

// 2. Фақат ходимларга хабар берадиган функциялар ҳайдовчи чатларига умуман тегмайди
for (const f of ['rp-remind', 'rp-errdigest', 'rp-pdfreport', 'rp-report', 'rp-group', 'rp-hook'])
  if (fns.includes(f)) ok(!src(f).includes('rp_tenant_chats'), f + ': фақат ходимлар, ҳайдовчи чати йўқ');

// 3. Ходимлар рўйхатидан олинган ID'лар ҳайдовчи чатлари билан бир рўйхатга қўшилмайди
for (const f of fns) {
  const s = src(f);
  const mixed = /rp_allowed[\s\S]{0,300}rp_tenant_chats|rp_tenant_chats[\s\S]{0,300}rp_allowed/.test(s.replace(/\/\/.*$/gm, ''));
  ok(!mixed, f + ': ходим ва ҳайдовчи рўйхатлари бир жойда аралашмаган');
}

// 4. GPS: ҳайдовчига матн фақат ўз машинаси ижарасидаги телефонлар бўйича, эгага алоҳида
const g = src('rp-gpswatch');
ok(/rp_tenant_chats"\)\.select\("chat_id"\)\.eq\("user_id", uid\)\.in\("phone9", ph\)/.test(g), 'GPS: ҳайдовчи фақат ижара телефони орқали топилади');
ok(/ownerChats\(\)/.test(g) && /rp_allowed/.test(g) && /r.shared === true/.test(g) && !g.includes('cfg("gps_alert_to")'), 'GPS: эга ва умумий иш майдонидаги ходимлар');

// 5. Тўлов эслатмаси: ҳайдовчига фақат ўз қарзи, эгага қисқа рўйхат user_metadata орқали
const c = src('rp-carremind');
ok(/\.in\("phone9", phones\)/.test(c), 'эслатма: ҳайдовчи ўз ижарасидаги телефон бўйича');
ok(/user_metadata\?\.tg_id/.test(c), 'эслатма: эга нусхаси эганинг ўз ID сига');

console.log(`\n✅ Синхронлаш (кимга боради): ${n} та текширув ўтди`);
