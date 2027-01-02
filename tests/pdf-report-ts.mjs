import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {pages} from '../web/src/pdf-report.ts';
const src=fs.readFileSync(new URL('../pdf.js',import.meta.url),'utf8');
const block=(start,end)=>{const a=src.search(start);assert(a>=0,'missing start '+start);const b=src.slice(a).search(end);assert(b>0,'missing end '+end);return src.slice(a,a+b)};
const old=vm.runInNewContext(block(/const\s+esc\s*=/,/const\s+load\s*=/)+block(/const\s+light\s*=/,/export\s+async\s+function\s+makePdf\b/)+';pages');
let n=0;
for(const dayCount of [1,2,7,8,12,13,14,15,31])for(const gps of [false,true])for(const opCount of [0,4,10,11,26,27,53])for(const fleet of [0,1,3]){
 const days=Array.from({length:dayCount},(_,i)=>'2027-01-'+String(i+1).padStart(2,'0')),today=days.at(-1);
 const data={from:days[0],to:today,days,today,rate:12847,props:3,vehicles:Array.from({length:fleet},(_,i)=>({name:'Synthetic & test '+i,plate:'00 TEST '+i,busy:i%2===0,driver:'Synthetic <driver>',gps,km:days.map((_,j)=>j*10.4),first:days.map(()=> '09:00'),last:days.map(()=> '18:30'),maxSp:days.map(()=> 83),odo:100000,oilKm:100000+i*500,oilDate:'2027-01-01',ins:'2027-01-02',lia:'2026-12-30',proxy:undefined,insp:'2027-03-01',tint:'2027-01-03',lic:'',inc:150000*i,out:200000*i,ops:Array.from({length:opCount},(_,j)=>({date:days[j%dayCount],kind:j%3?'in':'out',type:j%5?'Synthetic rent':'Депозит',amount:j%2?j*12000:String(j*12000),note:'Synthetic & <text>',capex:j%4===0})),buy:250000000,capex:1500000,cost:251500000,incAll:25000000,outAll:1000000,roi:i?0.12:null})),debts:fleet?[{who:'Synthetic driver',phone:'000',what:'Test car',amt:250000,days:3},{who:'Synthetic tenant',what:'Test house',amt:13.21,u:1,days:5}]:[],fines:fleet?[{date:today,veh:'Test 123',who:'Synthetic',place:'<script>test</script>',amt:75000}]:[],alerts:fleet?[{what:'Test document',who:'Test car',d:today}]:[]};
 const actual=pages(data),expected=JSON.parse(JSON.stringify(old(data)));assert.deepEqual(actual,expected);n++;
}
console.log(n+' complete PDF page-array parity comparisons passed');
