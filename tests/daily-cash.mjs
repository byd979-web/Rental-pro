import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {dailyCash, cashText} from '../supabase/functions/_shared/dailycash.js';
// Reuse exact existing bot cashHold + ownOut; no new financial formula.
const src=fs.readFileSync(new URL('../supabase/functions/rp-bot/index.ts',import.meta.url),'utf8');
const a=src.indexOf('function cashHold('), b=src.indexOf('// ---------- кунлик сверка',a);
assert.ok(a>=0&&b>a);
const d=fs.mkdtempSync(path.join(os.tmpdir(),'rp-daily-'));
fs.writeFileSync(path.join(d,'c.ts'),"type Doc=Record<string,any>; const tashkentToday=()=> '2026-12-31';\n"+src.slice(a,b)+"\nexport { cashHold, ownOut };");
execFileSync('tsc',['--noCheck','--target','es2022','--module','esnext','--outDir',d,path.join(d,'c.ts')]);
const {cashHold,ownOut}=await import(pathToFileURL(path.join(d,'c.js')).href);
const day='2026-12-31',prev='2026-12-30';
const u={settings:{'cash-day-2026-12-30':{amount:500000,date:prev,time:'20:00',ts:1},'cash-day-2026-12-31':{amount:720000,date:day,time:'21:00',ts:5,byTg:'2000'}},
 ops:[
  {id:'a',date:day,time:'10:00',ts:2,kind:'in',amount:300000,type:'Автомобиль ижараси',note:'SECRET'},
  {id:'b',date:day,time:'11:00',ts:3,kind:'in',amount:100000,type:'Автомобиль ижараси'},
  {id:'c',date:day,time:'12:00',ts:4,kind:'out',amount:50000,type:'Ремонт'},
  {id:'deposit',date:day,kind:'in',amount:250000,type:'Депозит'},
  {id:'self',date:day,kind:'out',amount:500000,payer:'investor'},
  {id:'purchase',date:day,kind:'out',amount:1000000,capex:true,type:'Машина сотиб олиш'},
  {id:'void',date:day,kind:'out',amount:999999,void:true},
  {id:'future',date:'2027-01-01',kind:'in',amount:400000}], 
 all:[{coll:'payouts',id:'p',data:{amount:100000,date:day,time:'15:00',ts:4}},{coll:'payouts',id:'pvoid',data:{amount:900000,date:day,void:true}},{coll:'payouts',id:'tomorrow',data:{amount:1,date:'2027-01-01'}},{coll:'pending',id:'p2',data:{amount:999999,date:day}}]};
const deps={cashHold,ownOut,confirmedActor:'2000',eligibleActors:new Set(['2000','2001'])};
let n=0;const ok=(x,m)=>{assert.ok(x,m);console.log('ok '+m);n++};
let q=dailyCash(u,day,deps);
ok(q.opening===500000,'opening excludes later count; exact previous balance');
ok(q.income===400000&&q.expense===50000&&q.payout===100000,'ledger incoming/outgoing/payout and no pending');
ok(q.investorPaid===1500000&&q.deposit===250000,'excluded investor purchases and deposits separately');
ok(q.net===250000&&q.closing===720000&&q.counted===720000,'book and count use same existing formula');
ok(q.adjustment===-30000,'count mismatch separate from flow');
ok(!cashText(q).includes('SECRET')&&!cashText(q).includes('2000'),'no raw note or Telegram ID');
const a2=structuredClone(u);a2.settings['cash-day-2026-12-31'].byTg='2001';q=dailyCash(a2,day,{...deps,confirmedActor:'2001'});
ok(q.counted===720000,'same person second authorized account accepted');
q=dailyCash(a2,day,deps);ok(q.counted===null,'mismatched actor not called confirmed');
q=dailyCash({...u,settings:{}},day,deps);ok(q.opening===null&&q.closing===null&&q.counted===null&&cashText(q).includes('аниқланмаган'),'no opening count unknown not zero');
q=dailyCash({...u,settings:{...u.settings,'cash-next':{date:'2027-01-01',time:'00:00',amount:999999999}}},day,deps);ok(q.closing===720000,'future counts excluded');
q=dailyCash({...u,ops:[...u.ops,{id:'bad',date:day,kind:'in',amount:'bad'}]},day,deps);ok(q.income===null&&q.net===null&&q.closing===null,'invalid source does not show false cash totals');
q=dailyCash({...u,ops:[...u.ops,{...u.ops[0]}]},day,deps);ok(q.income===null&&q.closing===null,'duplicate source refuses false total');
q=dailyCash({...u,settings:{...u.settings,'cash-day-2026-12-31':{...u.settings['cash-day-2026-12-31'],amount:'bad'}}},day,deps);ok(q.closing===null&&q.counted===null,'invalid latest count not zero');
ok(cashText(dailyCash(u,day,deps)).includes('720 000'),'formatted amount');
q=dailyCash({...u,ops:[...u.ops,{id:'deposit-refund',date:day,kind:'out',amount:50000,type:'Депозит'}]},day,deps);
ok(q.depositIn===250000&&q.depositOut===50000&&q.closing===720000,'deposit refund shown separately and does not alter holding');
q=dailyCash({...u,ops:[...u.ops,{id:'older-bad',date:prev,kind:'in',amount:'not a number'}]},day,deps);
ok(q.opening===null&&q.closing===null,'invalid history cannot produce book balance');
console.log(n+' daily cash assertions passed');
