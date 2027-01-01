import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createExcelReportHelpers} from '../web/src/excel-report.ts';
import {buildWorkbook} from '../xl.js';
const Excel=(await import(process.env.RP_EXCELJS_PATH?pathToFileURL(process.env.RP_EXCELJS_PATH).href:'exceljs')).default;
const today='2027-01-02';
const snapshot=wb=>wb.worksheets.map(w=>w.model);
let n=0;
for(const fleet of [0,1,3])for(const opCount of [0,1,12,41]){
 const D={vehicles:{},rentals:{},drivers:{},properties:{},contracts:{},ops:{},fines:{},settings:{}};
 for(let i=0;i<fleet;i++){
  D.vehicles['v'+i]={name:'Test car '+i,plate:'00 TEST '+i,buyPrice:'250000000',buyUsd:20000,mileage:'12000',buyDate:'2026-10-05',proxyUntil:'2027-02-01',liabilityUntil:'2027-02-02',insuranceUntil:'2027-01-01',oilDate:'2027-03-01',extra:{state:'synthetic'}};
  D.rentals['r'+i]={vehicle:'v'+i,tenant:'Test driver '+i,from:'2026-12-01',daily:500000,end:i===1?'2027-01-01':undefined,phone:'000'};
  D.drivers['d'+i]={name:'Test driver '+i,phone:'001',licenseUntil:'2027-03-01'};
 }
 if(fleet){D.properties.p={name:'Test house'};D.contracts.c={tenant:'Test tenant',property:'p',rent:100,day:15,start:'2026-12-01',phone:'000'};D.fines.f={vehicle:'v0',date:'2027-01-01',amount:50000,paid:false};}
 for(let j=0;j<opCount;j++)D.ops['o'+j]={vehicle:fleet?'v'+j%fleet:undefined,rental:fleet?'r'+j%fleet:undefined,contract:j%5===0&&fleet?'c':undefined,date:j%2?'2027-01-01':'2026-12-31',kind:j%3?'in':'out',type:j%5?'Rent':'Депозит',amount:j%2?j*10000:String(j*10000),usdRate:j%3?12800:0,capex:j%4===0,note:'Test '+j,void:j%7===0,meta:{a:1}};
 const rate=date=>date?.startsWith('2026')?12500:12800,x={D,today,rate,vname:id=>D.vehicles[id]?.name||'Test',state:()=>({debt:13.21,days:2,since:'2027-01-01'}),rtotal:()=>1000000,rdebt:r=>r.end?0:250000};
 delete globalThis.window;
 const old=await buildWorkbook(Excel,x);
 globalThis.window={RPR:{off:false,excelReport:{createExcelReportHelpers}}};
 const next=await buildWorkbook(Excel,x);
 assert.deepEqual(snapshot(next),snapshot(old));n++;
 window.RPR.off=true;assert.deepEqual(snapshot(await buildWorkbook(Excel,x)),snapshot(old));n++;
 const oldBytes=await old.xlsx.writeBuffer(),newBytes=await next.xlsx.writeBuffer();
 const a=new Excel.Workbook(),b=new Excel.Workbook();await a.xlsx.load(oldBytes);await b.xlsx.load(newBytes);
 // The XLSX writer generates fresh UUIDs for conditional-format extension IDs; retain every other value.
 const normalized=wb=>JSON.stringify(snapshot(wb),(k,v)=>{if(k==='x14Id'){assert.match(v,/^\{[0-9A-Fa-f-]{36}\}$/);return '{generated-format-id}'}return v});
 assert.equal(normalized(b),normalized(a));n++;
 assert.deepEqual(b.worksheets.filter(w=>w.name.startsWith('data_')).map(w=>[w.name,w.state,w.rowCount]),a.worksheets.filter(w=>w.name.startsWith('data_')).map(w=>[w.name,w.state,w.rowCount]));n++;
 assert.deepEqual(Object.keys(D.ops).length,opCount);n++;

}
console.log(n+' exact real ExcelJS workbook and round-trip comparisons passed');
