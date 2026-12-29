// Run the actual edge handler with synthetic sessions and no outbound calls.
import {stripTypeScriptTypes} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../supabase/functions/rp-gpswatch/index.ts',import.meta.url),'utf8')
 .replace(/^import .*createClient.*$/m,'');
let handler,sent=[],fail=false;
const rental={coll:'rentals',data:{from:'2026-01-01',vehicle:'v',daily:500,phone:'555000001'}};
const tables={
 rp_config:[{key:'gps_alert_to',value:'99,77'},{key:'gps_watch_on',value:'1'},{key:'cron_secret',value:'secret'}],
 rp_allowed:[{tg_id:'11',role:'owner'},...['12','13','14','14'].map(tg_id=>({role:'user',shared:true,tg_id})),
  {tg_id:'77',role:'user',shared:false},{tg_id:'99',role:'driver',shared:true}],
 rp_docs:[{coll:'vehicles',id:'v',data:{name:'Demo'}},rental],
 rp_tenant_chats:[{user_id:'ws',phone9:'555000001',chat_id:'99'},{user_id:'ws',phone9:'555000002',chat_id:'98'}],
 rp_gps_alerts:[]
};
for(const x of tables.rp_docs)x.user_id='ws';
const admin={auth:{getUser:async()=>({data:{user:{id:'ws',email:'tg11@users.rentalpro.app'}}})},
 from(name){
  let data=tables[name];
  return {select(){return this},order(){return this},limit(){return this},
    eq(k,v){data=data.filter(x=>x[k]===v);return this},
    in(k,vs){data=data.filter(x=>vs.includes(x[k]));return this},
    maybeSingle(){return {data:data[0]}},then(resolve){resolve({data})},insert(){},
    upsert(row){tables[name]=[...tables[name].filter(x=>x.key!==row.key),row]}
  }
 }};
Function('createClient','Deno','fetch',stripTypeScriptTypes(source))(()=>admin,
 {serve:h=>handler=h,env:{get:()=> 'test'}},async(_,o)=>{sent.push(JSON.parse(o.body));return {ok:!fail}});
async function call(body){
 sent=[];const res=await handler(new Request('https://example.invalid',{method:'POST',headers:{'x-cron-secret':'secret'},body:JSON.stringify(body)}));
 const j=await res.json();assert(!j.error,JSON.stringify(j));return sent.map(x=>String(x.chat_id)).sort();
}
const staff=['11','12','13','14'],speed={vehicle:'v',kmh:101,time:'2026-12-28T20:00:00Z'};
fail=true;await call({job:'check'});fail=false;
assert.deepEqual(await call({job:'check'}),staff);
assert.deepEqual(await call({beat:1}),staff);
assert.deepEqual(await call({speed:{...speed,kmh:100}}),[]);
assert.deepEqual(await call({speed}),[...staff,'99']);
assert(!sent.find(x=>x.chat_id==='99').text.includes('Ҳайдовчига кетган'));
rental.data.end='2026-12-29';
assert.deepEqual(await call({speed}),staff);
delete rental.data.end;tables.rp_docs.push(rental);
tables.rp_allowed=tables.rp_allowed.filter(x=>x.tg_id!=='12');
assert.deepEqual(await call({speed}),['11','13','14']);
console.log('GPS staff routing OK');
