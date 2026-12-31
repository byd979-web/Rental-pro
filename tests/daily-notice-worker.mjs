import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
const root=path.dirname(path.dirname(new URL(import.meta.url).pathname)),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'daily-notices-'));
fs.copyFileSync(path.join(root,'supabase/functions/rp-bot/notices.ts'),path.join(tmp,'n.ts'));
execFileSync('tsc',['--noCheck','--target','es2022','--module','esnext','--outDir',tmp,path.join(tmp,'n.ts')]);
const {makeNotices}=await import(pathToFileURL(path.join(tmp,'n.js')).href);
let n=0;const ok=(x,m)=>{assert.ok(x,m);console.log('ok '+m);n++};
let queue=[],calls=[],sent=[],permission=true;
const admin={from(){const b={select(){return b},eq(){return b},async maybeSingle(){return {data:{value:'draft'}}}};return b;},
 async rpc(k,p){calls.push(k);if(k==='rp_notice_claim')return {data:queue.shift()};if(k==='rp_daily_observer')return {data:permission};if(k==='rp_notice_observer')return {data:true};if(k==='rp_notice_finish')return {data:true};throw Error(k)}};
const tg=async(k,p)=>{sent.push([k,p]);return {ok:true,result:{message_id:123}}};
const w=makeNotices({admin,tg});
const doc={id:'1',user:'owner',recipient:'1000',claim:'c',message:'📊 Кунлик ҳисобот',event:'daily'};
queue=[doc,{...doc,id:'2',recipient:'3000'}];let r=await w.run(2);
ok(r.sent===2&&sent.length===2&&calls.filter(x=>x==='rp_daily_observer').length===2,'daily authorized each recipient');
ok(sent.every(([k,p])=>k==='sendMessage'&&!p.document&&!p.parse_mode&&p.disable_web_page_preview),'private plain text only');
permission=false;queue=[doc];r=await w.run(1);ok(r.failed===1&&sent.length===2,'revoked after claim no daily send');
queue=[{...doc,event:'approved'}];r=await w.run(1);ok(r.sent===1&&calls.includes('rp_notice_observer'),'legacy notice path unchanged');
console.log(n+' daily delivery worker assertions passed');
