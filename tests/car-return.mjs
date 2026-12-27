// Node 24, npm install --no-save @electric-sql/pglite@0.6.4
// Simulate Telegram with a local, disposable PostgreSQL database.
import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {AsyncLocalStorage} from 'node:async_hooks'
const db=new PGlite()
const uid='11111111-1111-1111-1111-111111111111'
const query=async(sql,...params)=>(await db.query(sql,params)).rows
await db.exec(`
 create role anon; create role authenticated; create role service_role;
 create table rp_config(key text primary key,value text);
 create table rp_allowed(tg_id bigint,role text);
 create table rp_tenant_chats(user_id uuid,chat_id bigint,phone9 text);
 create table rp_docs(user_id uuid default '${uid}',coll text,id text,data jsonb,updated_at timestamptz,primary key(user_id,coll,id));
 insert into rp_allowed values (11,'owner'),(12,'staff');
 insert into rp_tenant_chats values ('${uid}',21,'999999999');
 insert into rp_docs(coll,id,data) values
 ('vehicles','v','{"plate":"Demo","status":"Ижарада"}'),
 ('drivers','d','{"phone":"999999999"}'),
 ('rentals','r','{"driver":"d","vehicle":"v","daily":100,"from":"2025-01-01"}');
`)
await db.exec(readFileSync('supabase/migrations/20261227040000_confirm_car_return.sql','utf8'))
const td=(await query("select to_char(now() at time zone 'Asia/Tashkent','YYYY-MM-DD') as td"))[0].td
const runSql=async(owner,token,accept=true)=> (await query('select rp_confirm_car_return($1,$2,$3,$4,$5) result',uid,owner,'21',token,accept))[0].result
const docs=()=>query("select coll,id,data from rp_docs")
const messages=[]
const config={}
const admin={
  from(t){
    return {select(){return this},eq(){return this},maybeSingle(){return {data:{user_id:uid,phone9:'999999999'}}},
      then(resolve){assert.equal(t,'rp_allowed');resolve({data:[{tg_id:11,role:'owner'},{tg_id:12,role:'staff',can_approve:true}]})},
      async upsert({key,value}){assert.equal(t,'rp_config');config[key]=value && JSON.parse(value)
        await query('insert into rp_config values ($1,$2) on conflict(key) do update set value=excluded.value',key,value);return {}}
    }
  },
  async rpc(name,p){assert.equal(name,'rp_confirm_car_return');assert.equal(p.p_uid,uid);assert.equal(p.p_chat,'21')
    return {data:await runSql(p.p_owner,p.p_token,p.p_accept)}}
}
const ctx=vm.createContext({crypto,AsyncLocalStorage,Deno:{env:{get:()=>''},serve(){}},createClient:()=>admin,
  docs,uid,messages,console,td})
const code=readFileSync('supabase/functions/rp-hook2/index.ts','utf8').replace(/^import .*$/gm,'')
const run=src=>vm.runInContext(src,ctx)
run(stripTypeScriptTypes(code,{mode:'transform'}))
run("docsOf=docs;uidOf=async()=>uid;tg=async(method,p)=>{messages.push({method,...p});return {ok:true}};Date.now=()=>Date.parse(td+'T05:00:00Z')")
async function photos(type) {
  messages.length=0
  const m={chat:{id:21},from:{id:21}}
  await run('carStart')(m,type)
  for(const i of [1,1,2,3,4])await run('carPhoto')({...m,message_id:i,photo:[{file_id:String(i)}]},config['car:21'])
  const buttons=messages.filter(x=>x.reply_markup?.inline_keyboard)
  assert.ok(buttons.every(x=>x.chat_id===11))
  return buttons[0]?.reply_markup.inline_keyboard[0][0].callback_data
}
assert.equal(await photos('in'),undefined)
const callback=await photos('out')
assert.match(callback,/^ret:y:21:[a-f0-9]{32}$/)
const token=callback.split(':').pop()
const request=config['carret:21']
const set=async patch=>query("insert into rp_config values ('carret:21',$1) on conflict(key) do update set value=excluded.value",JSON.stringify({...request,...patch}))
const click=async(data)=>run('returnAnswer')({id:'a',data,from:{id:11},message:{chat:{id:11,type:'private'},message_id:9}})
assert.equal(await runSql('12',token),'denied')
assert.equal(await runSql('11','wrong'),'stale')
await click(callback.replace(':y:',':n:'))
assert.equal(await runSql('11',token),'stale')
for(const patch of [{date:'2000-01-01'},{driver:'another'},{vehicle:'other'},{plate:'changed'},{phone:'333333333'}]){
  await set(patch);assert.equal(await runSql('11',token),'stale')
}
await set({})
await db.exec("alter table rp_docs add constraint fail_write check (data->>'status' <> 'Бўш')")
await assert.rejects(runSql('11',token),/fail_write/)
const get=async id=>(await docs()).find(x=>x.id===id).data
assert.equal((await get('r')).end,undefined)
await db.exec('alter table rp_docs drop constraint fail_write')
await click(callback)
assert.equal((await get('r')).end,td)
assert.equal((await get('v')).status,'Бўш')
assert.equal(await runSql('11',token),'stale')
await db.exec(`update rp_docs set data=data-'end' where id='r';
update rp_docs set data=data || '{"status":"Ижарада"}' where id='v';
insert into rp_docs(coll,id,data) select coll,'r2',data from rp_docs where id='r';`)
assert.equal(await photos('out'),undefined)
await set({})
assert.equal(await runSql('11',token),'closed')
assert.equal((await get('v')).status,'Ижарада')
assert.equal((await get('r2')).end,undefined)
await db.close()
console.log('Return approval, cancellation, replay, rollback and assignment checks passed')
