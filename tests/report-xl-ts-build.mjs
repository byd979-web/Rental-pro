// Strict helper source and emitted compatibility module must match byte-for-byte.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const source=fileURLToPath(new URL('../supabase/functions/rp-report/xl.ts',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rental-xl-ts-'));
try{execFileSync('tsc',['--strict','--target','es2022','--module','esnext','--skipLibCheck','--outDir',tmp,source]);assert.equal(fs.readFileSync(path.join(tmp,'xl.js'),'utf8'),fs.readFileSync(source.replace(/\.ts$/,'.js'),'utf8'));console.log('Strict XL source and generated JS match.')}finally{fs.rmSync(tmp,{recursive:true,force:true})}

const {buildWorkbook}=await import('../supabase/functions/rp-report/xl.js');
class Sheet{
 constructor(name,options){this.name=name;this.options=options;this.cells=new Map();this.rows=new Map();this.merges=[];this.rules=[];this.raw=[]}
 getCell(r,c){const k=r+':'+c;if(!this.cells.has(k))this.cells.set(k,{});return this.cells.get(k)}
 getRow(r){if(!this.rows.has(r))this.rows.set(r,{});return this.rows.get(r)}
 mergeCells(...range){this.merges.push(range)}
 addConditionalFormatting(rule){this.rules.push(rule)}
 addRow(row){this.raw.push(row)}
}
class Workbook{constructor(){this.sheets=[]}addWorksheet(n,o){const s=new Sheet(n,o);this.sheets.push(s);return s}}
const D={vehicles:{v:{name:'Test Car',plate:'TEST 001',buyPrice:1000000,mileage:1000}},properties:{p:{name:'Test Flat'}},rentals:{r:{vehicle:'v',from:'2026-12-01',tenant:'Test Driver',daily:100000}},contracts:{c:{property:'p',tenant:'Test Tenant',rent:100,start:'2026-12-01'}},drivers:{d:{name:'Test Driver',licenseUntil:'2027-01-20'}},ops:{in:{vehicle:'v',rental:'r',kind:'in',type:'rent',amount:300000,date:'2027-01-01'},out:{vehicle:'v',kind:'out',amount:50000,date:'2027-01-01'},deposit:{vehicle:'v',kind:'in',type:'Депозит',amount:90000,date:'2027-01-01'},capex:{vehicle:'v',kind:'out',capex:true,amount:100000,date:'2027-01-01'}}};
const wb=await buildWorkbook({Workbook},{D,today:'2027-01-02',rate:()=>12000,vname:()=> 'Test Car',state:()=>({debt:25,days:1,since:'2027-01-01',next:'2027-02-01'}),rdebt:()=>200000,rtotal:()=>500000});
const dashboard=wb.sheets.find(s=>s.name==='📊 Дашборд');
assert.equal(dashboard.getCell(6,2).value,300000);assert.equal(dashboard.getCell(6,4).value,50000);assert.equal(dashboard.getCell(6,6).value,250000);assert.equal(dashboard.getCell(6,8).value,200000);assert.match(dashboard.getCell(5,8).value,/25/);
const raw=wb.sheets.find(s=>s.name==='data_ops');assert.equal(raw.options.state,'hidden');assert.equal(raw.raw.length,5);assert.equal(raw.raw[0][0],'id');
assert.equal(wb.sheets.filter(s=>s.name.startsWith('data_')).length,Object.keys(D).length);
console.log('Synthetic workbook income, expense, deposit, capex, separate currency debt and hidden restore rows: OK.');
// Optional real serialization regression: the production ExcelJS version is pinned.
if(process.env.RP_REAL_XLSX==="1"){
  const ExcelJS=(await import(process.env.RP_EXCELJS_PATH||'exceljs')).default;
  const actual=await buildWorkbook(ExcelJS,{D,today:'2027-01-02',rate:()=>12000,vname:()=> 'Test Car',state:()=>({debt:25,days:1,since:'2027-01-01',next:'2027-02-01'}),rdebt:()=>200000,rtotal:()=>500000});
  const bytes=await actual.xlsx.writeBuffer(), restored=new ExcelJS.Workbook();await restored.xlsx.load(bytes);
  const dash=restored.getWorksheet('📊 Дашборд');
  assert.equal(dash.getCell(6,2).value,300000);assert.equal(dash.getCell(6,4).value,50000);assert.equal(dash.getCell(6,6).value,250000);assert.equal(dash.getCell(6,8).value,200000);
  const hidden=restored.getWorksheet('data_ops');assert.equal(hidden.state,'hidden');assert.equal(hidden.rowCount,5);assert.equal(hidden.getCell('A1').value,'id');
  console.log('Real XLSX serialized and reloaded without losing financial or hidden restore rows.');
}
