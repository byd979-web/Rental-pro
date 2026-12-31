import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
const root=path.dirname(path.dirname(new URL(import.meta.url).pathname)),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'diag-work-'));
import {targetKey} from '../supabase/functions/_shared/sheet-target.js';
const src=fs.readFileSync(path.join(root,'supabase/functions/rp-bot/diagnostic.ts'),'utf8').replace('"../_shared/diagnostics.js"',JSON.stringify(pathToFileURL(path.join(root,'supabase/functions/_shared/diagnostics.js')).href)).replace('"../_shared/sheet-target.js"',JSON.stringify(pathToFileURL(path.join(root,'supabase/functions/_shared/sheet-target.js')).href));
fs.writeFileSync(path.join(tmp,'d.ts'),src);
execFileSync('tsc',['--noCheck','--target','es2022','--module','esnext','--outDir',tmp,path.join(tmp,'d.ts')]);
const {makeDiagnostics}=await import(pathToFileURL(path.join(tmp,'d.js')).href);
const now=Date.parse('2027-01-01T04:00:00Z'),at=new Date(now-600000).toISOString(),uid='u-owner';
const urls=['https://script.google.com/macros/s/SYNTHETIC000000000000001/exec','https://script.google.com/macros/s/SYNTHETIC000000000000002/exec'];
const key=await targetKey(uid,urls), sig='3|'+at;
const cfg={bot_diag_draft:'draft',bot_notice_draft:'draft',sheet_cfg:JSON.stringify({uid,urls}),sheet_log:JSON.stringify({at,sent:2,of:2,targetKey:key,sig}),sheet_sig:'3|'+at,receipt_approvers:'2000,2001'};
let records=[],calls=[],fault='';
function from(table){let sel='',filters={};const b={select(x){sel=x;return b},eq(k,v){filters[k]=v;return b},in(k,v){filters[k]=v;return b},lt(){return b},order(){return b},limit(){return b},
 maybeSingle(){calls.push(filters.key);return Promise.resolve({data:cfg[filters.key]===undefined?null:{value:cfg[filters.key]}})},
 then(res){calls.push(table+':'+sel);
 if(table==='rp_docs'){
  if(sel==='updated_at')return Promise.resolve({data:[{updated_at:at}]}).then(res);
  if(sel==='id')return Promise.resolve({count:3}).then(res);
  if(filters.coll==='rentals')return Promise.resolve({data:[{id:'r',vehicle:'v',from:'2026-12-01',daily:'100000'}]}).then(res);
  if(filters.coll==='vehicles')return Promise.resolve({data:[{id:'v',gpsTime:at}]}).then(res);
 }
 if(table==='rp_allowed')return Promise.resolve({data:['2000','2001'].map(tg_id=>({tg_id,role:'user',shared:true,can_approve:true}))}).then(res);
 if(table==='rp_receipts'||table==='rp_inbox')return Promise.resolve(fault==='queue'?{error:'synthetic'}:{count:0}).then(res);
 throw Error(table+sel);
 }};return b;}
const admin={from,rpc:async(k,p)=>{if(k==='rp_owner_uid')return {data:uid};if(k==='rp_diag_record'){records.push(p);return {data:p.p_status==='fault'?2:0}};throw Error(k);},storage:{from:b=>({list:async(folder,o)=>{assert.equal(b,'rp-backups');assert.equal(folder,uid+'/status');return {data:[{name:'2027-01-01T03-50-00.000Z.json'}]};},download:async path=>{assert.equal(path,uid+'/status/2027-01-01T03-50-00.000Z.json');return {data:new Blob([JSON.stringify({at,json:true,excel:true,pending:0,failed:0,rows:2,docs:3})])}}})}};
const tg=async k=>{assert.equal(k,'getMe');return {ok:true,result:{username:'manzul_rentbot',is_bot:true}}};
const mockFetch=async(url,o)=>{assert.equal(url,'https://byd979-web.github.io/Rental-pro/');assert.equal(o.method,'HEAD');return {ok:true,url}};
const w=makeDiagnostics({admin,tg,fetch:mockFetch,now:()=>now,today:()=> '2027-01-01'});
let n=0;const ok=(x,m)=>{assert.ok(x,m);console.log('ok '+m);n++};
let r=await w.run();ok(r.status.length===10&&r.alerts===0,'read-only ten component evidence');
ok(r.status.find(x=>x.component==='sheets').code==='sheet_push_confirmed','two sheet log and current signature verified');
ok(r.status.find(x=>x.component==='backup').code==='backup_reported_complete','backup status metadata only');
ok(['quota','ocr','miniapp'].every(k=>r.status.find(x=>x.component===k).status==='unknown'),'unmeasured services unknown');
ok(!JSON.stringify(records).includes(urls[0])&&!JSON.stringify(r).includes(urls[0]),'no endpoints in reports');
cfg.sheet_log=JSON.stringify({at,sent:1,of:2,targetKey:key,sig});records=[];r=await w.run();
ok(r.alerts===2&&records.some(x=>x.p_component==='sheets'&&x.p_code==='sheet_partial'),'partial sheet push exact fault');
fault='queue';r=await w.run();ok(r.status.find(x=>x.component==='queue').status==='unknown','query failure unknown');
cfg.bot_diag_draft='off';calls=[];records=[];r=await w.run();
ok(r.enabled===false&&!records.length&&calls.length===1,'flag OFF no probes, no writes');
console.log(n+' diagnostic worker assertions passed');
