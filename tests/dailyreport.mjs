import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
const root=path.dirname(path.dirname(new URL(import.meta.url).pathname)),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dailyreport-'));
const src=fs.readFileSync(path.join(root,'supabase/functions/rp-bot/dailyreport.ts'),'utf8').replace(/"\.\.\/_shared\/(dailycash|dailyfleet)\.js"/g,(_,n)=>JSON.stringify(pathToFileURL(path.join(root,'supabase/functions/_shared',n+'.js')).href));
fs.writeFileSync(path.join(tmp,'r.ts'),src);
execFileSync('tsc',['--noCheck','--target','es2022','--module','esnext','--outDir',tmp,path.join(tmp,'r.ts')]);
const {makeDailyReport}=await import(pathToFileURL(path.join(tmp,'r.js')).href);
const day='2026-12-31',uid='u-owner',rows=[
 {user_id:uid,coll:'vehicles',id:'v1',data:{plate:'01A260AA'}},
 {user_id:uid,coll:'rentals',id:'r1',data:{from:day,daily:100000,offDays:0,driver:'d1',vehicle:'v1'}},
 {user_id:uid,coll:'ops',id:'o1',data:{date:day,rental:'r1',kind:'in',amount:100000}},
 {user_id:uid,coll:'settings',id:'cash-day-'+day,data:{date:day,time:'21:00',amount:100000,byTg:'2000'}},
 {user_id:uid,coll:'documents',id:'never-read',data:{note:'SECRET'}},
 {user_id:'other',coll:'ops',id:'foreign',data:{date:day,kind:'in',amount:900000000}}];
let diagRows=[];
let config={bot_daily_report_draft:'draft',bot_notice_draft:'draft',receipt_approvers:'2000,2001'},calls=[],messages=[],fault='',done=false;
const roster=[{tg_id:'2000',role:'user',shared:true,can_approve:true},{tg_id:'2001',role:'user',shared:true,can_approve:true}];
function from(table){
 const filters={},inFilters={};let like='';
 const q={select(){return q},eq(k,v){filters[k]=v;return q},in(k,v){inFilters[k]=v;return q},like(k,v){assert.equal(k,'id');like=v;return q},order(){return q},limit(){return q},
 maybeSingle(){calls.push(table);return Promise.resolve({data:config[filters.key]!=null?{value:config[filters.key]}:null})},
 range(a,b){calls.push('range:'+filters.coll);if(fault===filters.coll)return Promise.resolve({error:'fake failure'});return Promise.resolve({data:rows.filter(x=>Object.entries(filters).every(([k,v])=>x[k]===v)&&(!like||x.id.startsWith('cash-'))).slice(a,b+1)})},
 then(resolve){calls.push(table);if(table==='rp_allowed')return Promise.resolve({data:roster.filter(r=>inFilters.tg_id.includes(r.tg_id))}).then(resolve);
 if(table==='rp_diag_state')return Promise.resolve({data:diagRows}).then(resolve);
 if(table==='rp_receipts')return Promise.resolve(fault==='count'?{error:'fatal'}:{count:filters.status==='pending'?2:1}).then(resolve);
 throw Error(table);}};
 return q;
}
const admin={from,async rpc(k,p){calls.push(k);if(k==='rp_owner_uid')return {data:uid};if(k==='rp_daily_report_enqueue'){messages.push(p);if(done)return {data:0};done=true;return {data:2};}throw Error(k)}};
const X={admin,today:()=> '2027-01-01',cashHold:(u,t)=>u.settings['cash-day-'+t]?.amount??null,ownOut:o=>o.kind==='out'&&o.payer==='investor',rtotal:(r,t)=>t>=r.from?r.daily:0,rdailyNow:r=>r.daily,rentPayment:o=>!o.void&&o.kind!=='out'&&o.type!=='Депозит',cashQ:async()=>({done:'2000'})};
const w=makeDailyReport(X);let n=0;
const ok=(x,m)=>{assert.ok(x,m);n++;console.log('ok '+m)};
let r=await w.run();ok(r.enqueued===2&&r.day===day,'server queue previous Tashkent day');
let msg=messages[0].p_text;ok(msg.includes('100 000')&&msg.includes('Тўлиқ: 1')&&msg.includes('кутувда 2'),'cash fleet and pending metrics');
ok(msg.includes('саноқ: 100 000')&&msg.includes('21:00'),'verified staff cash count');
ok(!msg.includes('SECRET')&&!msg.includes('900 000 000')&&!msg.includes('2000'),'no raw/other workspace data');
ok(!calls.includes('range:documents'),'no document or file access');
r=await w.run();ok(r.enqueued===0,'duplicate scheduled job queue result');
config.bot_daily_report_draft='off';calls=[];r=await w.run();ok(r.enabled===false&&calls.length===1,'OFF no business reads');
config.bot_daily_report_draft='draft';fault='payouts';let rejected=false;try{await w.run()}catch{rejected=true};ok(rejected&&messages.length===2,'failed ledger read cannot send partial report');
fault='count';await w.run();ok(messages.at(-1).p_text.includes('кутувда аниқланмаган'),'diagnostic count unknown not false zero');
fault='';config.receipt_approvers='2000,2001,3000';await w.run();ok(messages.at(-1).p_text.includes('саноқ: аниқланмаган'),'unverified roster not claim counted');
config.bot_diag_draft='draft';diagRows=[{component:'sheets',status:'healthy',code:'sheet_push_confirmed',checked_at:new Date().toISOString()},{component:'gps',status:'fault',code:'gps_data_stale',checked_at:new Date().toISOString()}];
await w.run();ok(messages.at(-1).p_text.includes('охирги сервер юбориши 2/2')&&messages.at(-1).p_text.includes('1 муаммо'),'verified diagnostics included');
diagRows[0].checked_at='2020-01-01T00:00:00Z';await w.run();ok(messages.at(-1).p_text.includes('Google жадваллари: аниқланмаган'),'stale sheet result unknown');
console.log(n+' daily report worker assertions passed');
