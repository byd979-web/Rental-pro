import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {repRange,repData,chartsData} from '../web/src/quick-report.ts';
const src=fs.readFileSync(new URL('../report.js',import.meta.url),'utf8');
function mark(re){const at=src.search(re);assert.ok(at>=0,'missing report extraction marker '+re);return at}
const oldSrc=src.slice(mark(/const dmy\s*=/),mark(/function barSVG\s*\(/))+
 src.slice(mark(/const PAL\s*=/),mark(/function donutHTML\s*\(/))+
 src.slice(mark(/const periodText\s*=/),mark(/const WD\s*=/))+
 src.slice(mark(/function reportChartsData\s*\(\s*\)\s*\{/))+';({repRange,repData,reportChartsData})';
const calcDate=(date,n)=>new Date(Date.parse(date)+n*864e5).toISOString().slice(0,10);
const plain=x=>JSON.parse(JSON.stringify(x));
let n=0;
for(const today of ['2026-12-31','2027-01-02','2028-02-29'])
for(const days of [0,1,7,31,62,63,365])
for(const count of [0,1,15,140])
for(const lens of [0,3]){
 const from=calcDate(today,-days),to=today,rf=from,rt=to;
 const D={settings:{},vehicles:{a:{},b:{}},rentals:{r:{vehicle:'b'}},properties:{p:{name:'Уй & синов'},q:{name:'Уй 2'}},contracts:{c:{property:'p',tenant:'Синов'},d:{property:'q',tenant:'Синов 2'}}};
 const rows=Array.from({length:count},(_,i)=>({date:calcDate(today,-(i*3%380)),kind:i%3===0?'out':'in',type:i%8===0?'Депозит':i%7===0?'Коммунал':'Тур '+i%13,amount:(i%11===0?-1:1)*(i*1234+.25),...(i%5===0?{vehicle:'a'}:i%5===1?{rental:'r'}:i%5===2?{property:'p'}:i%5===3?{contract:'c'}:{})}));
 const contracts=Array.from({length:lens},(_,i)=>({id:i,tenant:'Тест '+i,property:'p'}));
 const context={window:{},D,today,rf,rt,ops:()=>rows,isIn:o=>o.kind==='in'&&o.type!=='Депозит',sum:a=>a.reduce((s,o)=>s+o.amount,0),homeLbl:p=>'Уй '+p, vname:v=>'Авто '+v,roomsOf:p=>[{id:p}],list:()=>contracts,state:c=>{if(c.id===2)throw new Error('synthetic invalid contract');return {debt:c.id*12,days:3,next:calcDate(today,c.id+1),left:42}},num:v=>Math.round(v).toLocaleString('ru-RU')};
 const old=vm.runInNewContext(oldSrc,context);
 for(const k of ['d','w','m','c','unknown']){assert.deepEqual(plain(repRange(k,today,rf,rt,context.ops)),plain(old.repRange(k)));n++}
 const d=repData(from,to,context);
 assert.deepEqual(plain(d),plain(old.repData(from,to)));n++;
 assert.deepEqual(plain(chartsData(from,to,d,context.num)),plain(old.reportChartsData()));n++;
}
console.log(n+' exact quick report range, aggregation and chart comparisons');
