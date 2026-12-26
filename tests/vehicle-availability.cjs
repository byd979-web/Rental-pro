// Run from the repository root with node tests/vehicle-availability.cjs
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const today='2026-12-27',D={vehicles:{v:{status:'Ижарада'}},rentals:{},permits:{}};
const db=null,PF=['proxyUntil','liabilityUntil'],PKF={},myName=()=>'',base='';
const part=(start,end)=>{const i=html.indexOf(start),j=html.indexOf(end,i);assert(i>=0&&j>i);return html.slice(i,j)};
const line=start=>html.split('\n').find(l=>l.startsWith(start));
const api=eval('(()=>{'+[line('const list=t=>'),line('const ropen='),part('function assignedNow(', 'function rpDates('),line('function carKind('),part('async function save(t,id,v,auto)','async function tenantNote('),line('async function actRet(')].join('\n')+'\nreturn {rpFleet,activeCars,vehicleLabel,save,actRet,assignedNow,carKind,list}})()');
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
 console.log('Vehicle availability checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
