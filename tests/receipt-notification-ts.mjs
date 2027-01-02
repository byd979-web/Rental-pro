import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import * as typed from '../web/src/receipt-notification.ts';
const src=fs.readFileSync(new URL('../notif.js',import.meta.url),'utf8');
const start=src.search(/const stt\s*=/),end=src.search(/const money\s*=/);
assert(start>=0&&end>start,'legacy receipt helpers present');
const legacyBody=src.slice(start,end);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,JSON.parse(JSON.stringify(b)));n++};
const today='2027-01-02',data={rentals:{r:{vehicle:'v',driver:'d',tenant:'Tenant'},empty:{vehicle:'none',tenant:'Old'}},vehicles:{v:{name:'Synthetic car',plate:'00 TEST 123'}},drivers:{d:{name:'Synthetic driver'}},investors:{i:{name:'Synthetic investor'}},properties:{p:{name:'Synthetic property'}},contracts:{a:{tenant:'Synthetic tenant'}},ops:{}};
const profiles={list:[{tg_id:'demo',name:'Known operator'},{tg_id:42,name:'Second operator'}]};
const statuses=['pending','error','approved','rejected','unexpected','__proto__','constructor'];
const ids=['r:r','r:empty','r:missing','payout:i','payout:unknown','apt:p','apt:unknown','a',''];
for(const state of ['part','paid','due','free']){
 const carState=()=>({rental:'r',state});
 const h={data,profiles,today,homeLabel:id=>'Home '+id,carState};
 const legacy=vm.runInNewContext(legacyBody+';({receiptInfo,who,isPay,isApt,waits})',{D:data,PROF:profiles,today,homeLbl:h.homeLabel,window:{RPPay:true},RPPay:{carState},list:()=>[],rentDays:()=>({}),rdebt:()=>0});
 for(const status of statuses)for(const contract_id of ids)for(const [decided_by,decided_at] of [[null,null],['demo','2027-01-01T20:05:00Z'],['unknown','bad'],['42','2027-01-02T00:00:00Z']]){
  const r={id:'t',status,contract_id,decided_by,decided_at};
  data.ops.rc_t={kind:'in',type:'Автомобиль ижараси',date:today,amount:150000,rental:'r'};
  eq(typed.receiptInfo(r,h),legacy.receiptInfo(r));
  eq(typed.who(r,h),legacy.who(r));eq(typed.waits(r),legacy.waits(r));
  eq(typed.isPay(r),legacy.isPay(r));eq(typed.isApt(r),legacy.isApt(r));
 }
 for(const op of [undefined,{kind:'out',amount:1},{void:true,kind:'in',amount:1},{kind:'in',amount:'150000',type:'Депозит'}, {kind:'in',amount:0},{kind:'in',amount:150000,date:'2027-01-01'},{kind:'in',amount:150000,rental:'wrong'}]){
  data.ops.rc_t=op&&{date:today,rental:'r',type:'Автомобиль ижараси',...op};
  const r={id:'t',status:'approved',contract_id:'r:r',decided_by:'demo'};eq(typed.receiptInfo(r,h),legacy.receiptInfo(r));
 }
}
const pending=[{id:'a',status:'pending'},{id:'b',status:'error'},{id:'a',status:'error'}],recent=[{id:'a',status:'approved'},{id:'c',status:'approved'},{id:'d',status:'rejected'},{id:'e',status:'pending'}];
const unique=new Map(pending.map(r=>[r.id,r])),waiting=[...unique.values()];
eq(typed.mergeNotices(pending,recent),{waiting,rows:waiting.concat(recent.filter(r=>!['pending','error'].includes(r.status)&&!unique.has(r.id)))});
eq(typed.mergeNotices([],[]),{waiting:[],rows:[]});
console.log(n+' receipt notice parity checks passed');
