import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {dailyFleet} from '../supabase/functions/_shared/dailyfleet.ts';
import {makeRentalRates} from '../web/src/calc.ts';
const root=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const bot=read('supabase/functions/rp-bot/index.ts');
const a=bot.indexOf('const autoOff ='),b=bot.indexOf('// квартира қарзи',a);
assert.ok(a>=0&&b>a);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rp-fleet-'));
fs.writeFileSync(path.join(tmp,'c.ts'),'type Doc=Record<string,any>;\n'+bot.slice(a,b)+'\nexport {rtotal,rdailyNow,rentPayment};');
execFileSync('tsc',['--noCheck','--target','es2022','--module','esnext','--outDir',tmp,path.join(tmp,'c.ts')]);
const deps=await import(pathToFileURL(path.join(tmp,'c.js')).href);
const uiPath=fs.existsSync(path.join(root,'index.html'))?'index.html':'.validation/index-calendar-extract.txt';
const ui=read(uiPath);
const names=['offD','offSet','bonSet','calAdd','monAdd','d2From','plist','rdaily','pauseMap'];
const lines=ui.split('\n');
const code=names.map(n=>{const l=lines.find(x=>new RegExp('^const '+n+'\\s*=').test(x));assert.ok(l,n);return l;}).join('\n');
const pos=ui.search(/function rentDays\s*\(r\)/);
const mark=ui.indexOf('// END GENERATED rent-calendar',pos);
const end=mark>=0?mark:ui.indexOf('return{st,pays,al,dl}}',pos)+'return{st,pays,al,dl}}'.length;
assert.ok(pos>=0&&end>pos);
const uiRent=new Function('today','rentalPayments','typedRates',code+'\n'+ui.slice(pos,end)+'\nreturn rentDays;');
const pay=requireCjs(fs.existsSync(path.join(root,'paystatus.js'))?'paystatus.js':'.validation/paystatus.js');
function requireCjs(p){const m={exports:{}};new Function('module','exports',read(p))(m,m.exports);return m.exports;}
const t='2026-12-31',p='2026-12-30';
const v=id=>({id,plate:'01A'+id});
const rent=(id,vehicle,more={})=>({id,vehicle,from:t,daily:100000,offDays:0,driver:'d'+id,...more});
const op=(id,rental,amount,date=t,more={})=>({id,rental,amount,date,kind:'in',type:'Автомобиль ижараси',...more});
let n=0;
function ok(x,m){assert.ok(x,m);n++;console.log('ok '+m);}
function check(name,U){
 const u={vehicles:U.vehicles,rentals:U.rentals,ops:U.ops||[]};
 const q=dailyFleet(u,t,deps);
 const ops=u.ops.filter(o=>o.date<=t),payments=id=>ops.filter(o=>o.rental===id&&deps.rentPayment(o));
 const rdebt=r=>Math.max(0,deps.rtotal(r,t)-ops.filter(o=>o.rental===r.id&&deps.rentPayment(o)).reduce((s,o)=>s+Number(o.amount),0));
 for(const [mode,rate] of [['fallback',()=>null],['typed',()=>makeRentalRates(t)]]){
  const rentDays=uiRent(t,payments,rate);const uiResult=pay.daySummary({...u,ops,today:t,rentDays,rdebt});
  for(const k of ['required','paid','part','due','income'])assert.equal(q[k],uiResult[k],name+' '+mode+' '+k);
 }
 ok(q.unknown===0,name+' UI payment parity');
 return q;
}
let q=check('paid/partial/unpaid/free separate, deposit/out excluded',{vehicles:[v('260'),v('509'),v('008'),v('789')],rentals:[rent('a','260'),rent('b','509'),rent('c','008')],ops:[op('a1','a',60000),op('a2','a',40000),op('b1','b',20000),op('b2','b',999999,t,{type:'Депозит'}),op('b3','b',999999,t,{kind:'out'}),op('void','c',100000,t,{void:true}),op('future','c',100000,'2027-01-01')]});
ok(q.expected===300000&&q.income===120000&&q.debt===180000,'expected vs actual, debt');
q=check('previous debt blocks paid despite new money',{vehicles:[v('260')],rentals:[rent('old','260',{driver:'d',from:p,end:t}),rent('new','260',{driver:'d'})],ops:[op('newPay','new',100000)]});
ok(q.paid===0&&q.part===1&&q.debt===100000,'prior same driver debt');
q=check('rest, bonus, repair and return date do not require payment',{vehicles:[v('260'),v('509'),v('008'),v('789')],rentals:[rent('a','260',{offDates:[t]}),rent('b','509',{offDates:[t],bonusDates:[t]}),rent('c','008',{pauses:[{from:t,why:'Таъмир'}]}),rent('d','789',{from:p,end:t})]});
ok(q.expected===0&&q.required===0,'excluded all non-billable cars');
q=check('price change and earlier advance',{vehicles:[v('260')],rentals:[rent('a','260',{from:p,prices:[{from:t,daily:300000}]})],ops:[op('a1','a',400000,p)]});
ok(q.expected===300000&&q.paid===1&&q.income===0,'advance not current income');
q=check('30-day automatic off', {vehicles:[v('260')],rentals:[rent('a','260',{from:'2026-12-02',offDays:2})]});
ok(q.expected===0&&q.required===0,'automatic off correct');
q=check('same date pause and off only deducted once',{vehicles:[v('260')],rentals:[rent('a','260',{from:p,offDates:[t],pauses:[{from:t,why:'Таъмир'}]})]});
ok(q.expected===0&&q.debt===100000,'no double deduction');
q=dailyFleet({vehicles:[v('260')],rentals:[rent('a','260'),rent('b','260')],ops:[]},t,deps);
ok(q.unknown===1&&q.expected===null,'overlapping rental not guessed');
q=dailyFleet({vehicles:[v('260')],rentals:[rent('a','260')],ops:[op('x','a','bad')]},t,deps);
ok(q.unknown===1&&q.income===null&&q.debt===null,'invalid amount fails closed');
console.log(n+' daily fleet assertions passed');
