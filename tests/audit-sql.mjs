// 🕓 Ким ўзгартирди, 1–2б синови: node tests/audit-sql.mjs supabase/sql/2026-12-27-audit.sql supabase/sql/2026-12-27-audit2.sql supabase/sql/2026-12-27-audit3.sql (керак: npm i @electric-sql/pglite@0.2 бирор папкада)
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';
const db = new PGlite();
const W='00000000-0000-0000-0000-000000000001';
await db.exec(`
create role anon; create role authenticated;
create schema auth;
create table auth.users(id uuid primary key, email text);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''),'{}')::jsonb $$;
create table public.rp_profiles(tg_id text, name text);
insert into public.rp_profiles values ('111','Дилмурод'),('222','Мухаммадали');
create table public.rp_tenant_chats(chat_id bigint, name text);
insert into public.rp_tenant_chats values (333,'Давидов Анвар');
create table public.rp_docs(user_id uuid, coll text, id text, data jsonb, updated_at timestamptz default now(), primary key(user_id,coll,id));
create function public.rp_ws() returns uuid language sql stable as $$ select '${W}'::uuid $$;
`);
await db.exec(`insert into public.rp_docs(user_id,coll,id,data,updated_at) values
 ('${W}','ops','old1','{"type":"Харажат","amount":500,"history":[{"date":"2026-12-08","amount":400,"changed":"2026-12-08"},{"amount":500,"after":600,"by":"Дилмурод","at":"2026-12-20T10:00:00Z"},{"amount":600,"by":"Манзул","changed":"2026-12-21","cancel":true}]}','2026-12-21'),
 ('${W}','vehicles','oldv','{"plate":"01A000AA","history":[{"by":"Дилмурод","before":{"status":"Бўш"},"changed":"2026-12-22"}]}','2026-12-22'),
 ('${W}','drivers','oldd','{"name":"Тест","history":"бузуқ"}','2026-12-22')`);
await db.exec(fs.readFileSync(process.argv[2],'utf8'));
const SQL=fs.readFileSync(process.argv[2],'utf8');
await db.exec(SQL.slice(SQL.indexOf('-- Олдинги кунлардан'))); // иккинчи марта: эски тарих икки марта кўчмаслиги керак
// rp_docs га олдиндан бор ёзув (триггерсиз эмас, лекин текширамиз)
const q=(s)=>db.exec(s);
await q(`insert into rp_docs(user_id,coll,id,data) values ('${W}','vehicles','tv1','{"plate":"01T111TT","color":"Оқ","_by":"Мухаммадали"}')`);
await q(`update rp_docs set data = data || '{"color":"Қора","lastBy":"x"}' where id='tv1'`);
await q(`update rp_docs set data = data || '{"lastAt":123}' where id='tv1'`);
await q(`select set_config('request.jwt.claims','{"email":"tg111@users.rentalpro.app","role":"authenticated"}',false)`);
await q(`insert into rp_docs(user_id,coll,id,data) values ('${W}','ops','to1','{"type":"Автомобиль ижараси","amount":300000,"vehicle":"tv1","driver":"td1","photos":[1,2,3],"note":"${'x'.repeat(300)}"}')`);
await q(`update rp_docs set data = data || '{"amount":350000}' where id='to1'`);
await q(`update rp_docs set data = data || '{"void":true}' where id='to1'`);
await q(`update rp_docs set data = data - 'void' where id='to1'`);
await q(`select set_config('request.jwt.claims','{"email":"tg999@users.rentalpro.app"}',false)`);
await q(`update rp_docs set data = data || '{"amount":1}' where id='to1'`);
await q(`select set_config('request.jwt.claims','',false)`);
await q(`update rp_docs set data = data || '{"amount":2,"_by":"Манзул","_src":"mcp"}' where id='to1'`);
await q(`delete from rp_docs where id='tv1'`);
await q(`insert into rp_docs(user_id,coll,id,data) values ('${W}','settings','ui','{"a":1}'),('${W}','errlog','e1','{"a":1}'),('${W}','settings','cash-1','{"sum":5}')`);
await q(`insert into rp_docs(user_id,coll,id,data) values ('${W}','drivers','d9','[1,2]')`); // объект эмас: журнал ёзилмайди, лекин сақлаш тўхтамаслиги керак
await q(`update rp_docs set data = data where id='d9'`);
if(process.argv[3]){
 await db.exec(fs.readFileSync(process.argv[3],'utf8'));
 const H=(o)=>q(`select set_config('request.headers','${JSON.stringify(o)}',false)`);
 await H({'x-rp-tg':'222','x-rp-src':'bot'}); await q(`update rp_docs set data = data || '{"amount":3}' where id='to1'`);
 await H({'x-rp-tg':'333'}); await q(`update rp_docs set data = data || '{"amount":4}' where id='to1'`);
 await H({'x-rp-tg':'444','x-rp-by':Buffer.from('Манзул').toString('base64'),'x-rp-src':'mcp'}); await q(`update rp_docs set data = data || '{"amount":5}' where id='to1'`);
 await H({'x-rp-tg':'abc','x-rp-by':'!!!','x-rp-src':'DROP TABLE'}); await q(`update rp_docs set data = data || '{"amount":6}' where id='to1'`);
 await q(`select set_config('request.headers','',false)`); await q(`update rp_docs set data = data || '{"amount":7}' where id='to1'`);
 await q(`select set_config('request.jwt.claims','{"email":"tg111@users.rentalpro.app"}',false)`); await H({'x-rp-tg':'222'}); await q(`update rp_docs set data = data || '{"amount":8}' where id='to1'`);
 const z=await db.query(`select by_name,by_tg,src,changes->'amount'->>1 a from rp_audit where doc='to1' and (changes->'amount'->>1)::int between 3 and 8 order by id`);
 const want=[['Мухаммадали','222','bot','3'],['👤 Давидов Анвар','333','bot','4'],['Манзул','444','mcp','5'],['🤖 Бот',null,'bot','6'],['🤖 Бот',null,'bot','7'],['Дилмурод','111','app','8']];
 const got=z.rows.map(x=>[x.by_name,x.by_tg,x.src,x.a]);
 console.log(JSON.stringify(got)===JSON.stringify(want)?'STAGE2 OK':'STAGE2 FAIL '+JSON.stringify(got)); if(JSON.stringify(got)!==JSON.stringify(want))process.exitCode=1;
}
if(process.argv[4]){
 for(const f of process.argv.slice(4))await db.exec(fs.readFileSync(f,'utf8'));
 const n0=(await db.query(`select count(*)::int n from rp_audit`)).rows[0].n;
 await q(`insert into rp_docs(user_id,coll,id,data) values ('${W}','ops','to1','{"amount":2,"note":"x"}') on conflict (user_id,coll,id) do update set data=excluded.data`);
 await q(`update rp_docs set data = data || '{"gpsLat":1,"gpsTime":"t","kmLog":{"a":1}}' where id='to1'`);
 await q(`insert into rp_docs(user_id,coll,id,data) values ('${W}','ops','new9','{"amount":9}') on conflict (user_id,coll,id) do update set data=excluded.data`);
 const z=(await db.query(`select act,doc from rp_audit order by id offset ${n0}`)).rows.map(x=>x.act+':'+x.doc).join(',');
 console.log(z==='edit:to1,add:new9'?'STAGE2B OK':'STAGE2B FAIL '+z); if(z!=='edit:to1,add:new9')process.exitCode=1;
}
const r=await db.query(`select to_char(at at time zone 'Asia/Tashkent','DD.MM HH24:MI') t,coll,doc,act,by_name,by_tg,src,title,veh,drv,changes from rp_audit order by id`);
const bk=await db.query(`select count(*)::int n from rp_backup_20261227_audit`);console.log('BACKUP',bk.rows[0].n);
for(const x of r.rows)console.log(JSON.stringify(x));
const d=await db.query(`select coll,id,data from rp_docs order by coll,id`);
for(const x of d.rows)console.log('DOC',x.coll,x.id,Object.keys(x.data||{}).join(","));
