// Run from the repository root with node tests/vehicle-availability.cjs
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const today='2026-12-27',D={vehicles:{v:{status:'Ижарада'}},rentals:{},permits:{}};
let db=null;const PF=['proxyUntil','liabilityUntil'],PKF={},myName=()=>'',base='';
const part=(start,end)=>{const i=html.indexOf(start),j=html.indexOf(end,i);assert(i>=0&&j>i);return html.slice(i,j)};
const line=start=>html.split('\n').find(l=>l.startsWith(start));
const api=eval('(()=>{'+[line('const list=t=>'),line('const ropen='),part('function hasDriver(', 'function rpDates('),line('function carKind('),part('async function save(t,id,v,auto,','async function tenantNote('),line('async function actRet(')].join('\n')+'\nreturn {overlapsRental,rpFleet,activeCars,vehicleLabel,save,actRet,assignedNow,carKind,list}})()');
const r={vehicle:'v',driver:'d',daily:100,from:'2026-12-01'};
const check=(busy)=>{
 const [o]=api.rpFleet();
 assert.equal(o.free,!busy);
 assert.equal(api.carKind(o.v,api.list('rentals')),busy?'rent':'free');
 assert.equal(api.vehicleLabel(o.v,o.r),busy?'Ижарада':'Бўш');
};
(async()=>{
 check(false);
 await api.save('rentals','a',r);check(true);
 D.vehicles.v.proxyUntil='2027-01-01';
 await api.actRet('a','doc','2026-12-24');check(false);
 assert.equal(D.vehicles.v.status,'Бўш');
 assert.equal(D.vehicles.v.proxyUntil,'');
 assert.equal(D.rentals.a.permitsWas.proxyUntil,'2027-01-01');
 await api.save('rentals','b',{...r,from:'2026-12-25'});check(true);
 assert.equal(D.vehicles.v.status,'Ижарада');
 await api.save('rentals','b',{...D.rentals.b,end:today});check(false);
 assert.equal(D.vehicles.v.status,'Бўш');
 await api.save('rentals','b',r);check(true);
 await api.save('rentals','c',r);
 assert.equal(api.activeCars([{id:'v'}],api.list('rentals')).length,1);
 await api.save('rentals','b',{...r,end:today});check(true);
 await api.save('rentals','c',{...r,void:true});check(false);
 for(const patch of [{from:'2026-12-28'},{driver:' ',tenant:''},{daily:0,to:'2026-12-25'},{daily:0,to:'2099-01-01',end:today}])
   assert.equal(api.assignedNow({...r,...patch}),false);
 assert.equal(api.assignedNow({...r,driver:null,tenant:'Legacy'}),true);
 for(const status of ['Таъмирда','Фойдаланишда эмас','Фаол эмас']){
   D.vehicles.v={status};
   await api.save('rentals','c',{...r,end:today});
   assert.equal(D.vehicles.v.status,status);
   assert.equal(api.rpFleet()[0].free,false);
 }
 D.vehicles.v={status:'Бўш'};
 const pause={...r,pauses:[{from:today}]};
 await api.save('rentals','new',pause);
 assert.equal(api.carKind({id:'v'},[pause]),'off');
 assert.equal(api.rpFleet()[0].free,false);
 assert.equal(api.activeCars([{id:'v'}],[pause]).length,0);
 assert.equal(api.overlapsRental({...r,end:'2026-12-24'},{...r,from:'2026-12-25'}),false);
 assert.equal(api.overlapsRental(r,{...r,driver:null,tenant:''}),false);
 assert.equal(api.overlapsRental(r,pause),true);
 await assert.rejects(api.actRet('new','a','2026-11-30'));
 await assert.rejects(api.actRet('new','a','2026-12-28'));
 D.acts={};
 const backend=require('node:fs').readFileSync('backend.js','utf8');
 const batch=backend.slice(backend.indexOf('async setMany('),backend.indexOf('},collection:p=>')+1);
 let fail=true,requests=0;
 const sb={from:table=>({upsert:async rows=>{
   assert.equal(table,'rp_docs');
   assert.deepEqual(rows.map(x=>x.coll),['acts','rentals','vehicles']);
   requests++;
   return {error:fail?Error('offline'):null};
 }})};
 const uid='demo',ro=false,loading=new Map(),cache={},emit=()=>{};
 db=eval('({'+batch+'})');
 const run=()=>api.actRet('new','ret',today,{type:'in',date:today});
 await assert.rejects(run(),/offline/);
 assert.equal(D.rentals.new.end,undefined);
 assert.equal(D.acts.ret,undefined);
 assert.equal(D.vehicles.v.status,'Ижарада');
 assert.deepEqual(cache,{});
 fail=false;await run();
 assert.equal(requests,2);
 assert.equal(D.acts.ret.date,today);
 assert.equal(D.rentals.new.end,today);
 assert.equal(cache.vehicles.v.status,'Бўш');
 check(false);
 console.log('Vehicle availability checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
