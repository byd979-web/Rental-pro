// Local PostgreSQL only: npm install --no-save @electric-sql/pglite@0.6.4
import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const db=new PGlite()
try {
  await db.exec(`
    create role authenticated; create role anon; create schema auth;
    create function auth.uid() returns uuid language sql as $$select '00000000-0000-0000-0000-000000000001'::uuid$$;
    create function public.rp_ws() returns uuid language sql as $$select auth.uid()$$;
    create function public.rp_profiles_get() returns jsonb language sql as $$select jsonb_build_object('me',current_setting('test.person'))$$;
    create table rp_allowed(tg_id bigint primary key);
    insert into rp_allowed values(1),(2),(3);
    set test.person='1';
  `)
  await db.exec(readFileSync(new URL('../supabase/migrations/20261229033000_fleet_day.sql',import.meta.url),'utf8'))
  const claim=async(offset=0)=>(await db.query("select rp_claim_fleet_day((statement_timestamp() at time zone 'Asia/Tashkent')::date + $1::int) as ok",[offset])).rows[0].ok
  await db.exec('set role anon')
  await assert.rejects(claim(), /permission denied/)
  await db.exec('set role authenticated')
  await assert.rejects(db.query('select * from rp_fleet_days'),/permission denied/)
  assert.equal(await claim(-1),false)
  assert.equal(await claim(1),false)
  assert.deepEqual(await Promise.all([claim(),claim()]),[true,false])
  await db.exec("set test.person='4'")
  assert.equal(await claim(),false)
  await db.exec("reset role; alter table rp_allowed add column person text; update rp_allowed set person='demo' where tg_id in (2,3); set role authenticated; set test.person='2'")
  assert.equal(await claim(),true)
  await db.exec("set test.person='3'")
  assert.equal(await claim(),false)
  await db.exec("reset role; update rp_fleet_days set last_day=last_day-1; set role authenticated")
  assert.equal(await claim(),true)
  console.log('A3 SQL: 9 OK')
} finally {await db.close()}
