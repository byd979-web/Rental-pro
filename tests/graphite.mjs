import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {restoreSnapshot, retry, workbook} from '../supabase/functions/_shared/financial.mjs';
const docs=[{coll:'ops',id:'in',data:{kind:'in',amount:500000,date:'2024-02-29',note:'=1+2'}},{coll:'ops',id:'out',data:{kind:'out',amount:5,void:true}},{coll:'rentals',id:'r',data:{pauses:[{from:'2024-02-29'}]}}];
const snapshot=docs=>JSON.stringify({app:'rental-pro',version:1,docs});
const groups=restoreSnapshot(snapshot(docs));
for(const d of docs)assert.deepEqual(groups.get(d.coll).get(d.id),d.data);
assert.throws(()=>restoreSnapshot(snapshot([...docs,docs[0]])));
assert.throws(()=>restoreSnapshot('{}'));
assert.equal(await retry(n=>{if(n<3)throw Error();return n},()=>{}),3);
await assert.rejects(retry(()=>{throw Error()},()=>{}));
class TestZip{
 files=new Map();
 file(n,x){this.files.set(n,x)}
 generateAsync(){return this.files}
}
const files=await workbook(groups,TestZip),sheet=files.get('xl/worksheets/sheet1.xml');
assert(sheet.includes('<v>500000</v>')&&sheet.includes('>=1+2</t>')&&!sheet.includes('<f>'));
assert(!sheet.includes('<v>5</v>')&&files.get('xl/worksheets/sheet2.xml').includes('<v>5</v>'));
const auth=fs.readFileSync('supabase/functions/rp-auth/index.ts','utf8');
const code=auth.slice(auth.indexOf('const MAX_AGE'),auth.indexOf('const BOT_USERNAME')).replace('raw: unknown','raw');
const checkTime=vm.runInNewContext(code+';checkLoginTime');
const now=Math.floor(Date.now()/1000);checkTime(now);
for(const raw of [null,NaN,0,now-86410,now+120])assert.throws(()=>checkTime(raw));
const html=fs.readFileSync('index.html','utf8');
const script='const $='+html.split('<script>\nconst $=')[1].split('render();(window.RP?RP.ready')[0];
const stub=new Proxy(function(){return stub},{get:(o,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:stub});
const env={Element:class {},history:stub,MutationObserver:stub,requestAnimationFrame(){},Image:stub,document:stub,window:{addEventListener(){},matchMedia:stub},location:{search:'',href:'http://localhost'},navigator:{userAgent:''},matchMedia:stub,localStorage:{getItem:()=>null},sessionStorage:stub,console,URLSearchParams,URL,setTimeout(){},setInterval(){},assert};
vm.runInNewContext(script+`
today='2024-03-02';ym='2024-03';
const lease={id:'a',vehicle:'car',driver:'driver',from:'2024-02-28',daily:100000,daily2:75000,daily2From:'2024-03-01',offDays:0};
D.rentals.a=lease;D.vehicles.car={name:'<car>',plate:'01 A 111 AA'};D.drivers.driver={name:'Test'};
assert.equal(rtotal(lease),350000);
const record={date:'2024-02-28',rental:'a',kind:'in',type:'Автомобиль ижараси',amount:245000};
D.ops.a=record;assert.equal(rdebt(lease),105000);
assert.equal(rentDays(lease).st['2024-03-01'],'part');
record.amount=275000;assert.equal(rentDays(lease).st['2024-03-01'],'paid');
record.amount=425000;assert.equal(rdebt(lease),0);assert.equal(rentDays(lease).st['2024-03-03'],'paid');
lease.pauses=[{from:'2024-03-01',to:'2024-03-01'}];assert.equal(rtotal(lease),275000);
assert.equal(rentDays(lease).st['2024-03-01'],'pause');
D.ops.b={kind:'out',amount:25000,date:'2024-03-02'};assert.equal(homeData().out,25000);
assert.equal(rpTashkentDate(new Date('2026-12-21T18:59:59Z')),'2026-12-21');
assert.equal(rpTashkentDate(new Date('2026-12-21T19:00:00Z')),'2026-12-22');
assert.equal(rpTashkentDate(new Date('2023-12-31T19:00:00Z')),'2024-01-01');
assert.equal(calAdd('2024-02-28',1),'2024-02-29');
assert(!carLine({...D.vehicles.car,id:'car'},[lease]).includes('<car>'));
assert(rpTimeline(calObjs(),calItems(),'2024-02-01',29).includes('rp-day'));
assert(rpOverview(500000,25000,0).includes('rp-summary'));
`,env,{timeout:5000});
console.log('Graphite: validation, backup, UZS allocation, prepayment, pause and timeline passed');
