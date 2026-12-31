// Synthetic presentation parity. Never restore/import/export live data or change real profiles.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
let fail=0;const ok=(v,t)=>{console.log((v?'OK   ':'FAIL ')+t);if(!v)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();
try{
 for(const [entry,w,theme] of [['index.html',320,'light'],['index.html',412,'dark'],['legacy.html',390,'light'],['index.html',1280,'dark']]){
  const p=await b.newPage({viewport:{width:w,height:844}}),tag=entry+' '+w+' '+theme,errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());await p.goto(base+'/'+entry);await p.waitForFunction(()=>!!window.RPR);
  const seed=(pg,owner,mode,extra=false,ro=false)=>p.evaluate(([pg,owner,mode,extra,ro,theme])=>{for(const k in D)D[k]={};if(extra){D.vehicles.v={name:'Синов'};D.drivers.d={name:'Синов ҳайдовчи'};D.ops.o={amount:3000}};
   PROF=mode==='loading'?null:{me:owner?'1':'2',owner,list:[{tg_id:'1',role:'owner',name:'Эга <тест>',position:'Бош админ',phone:'000000001',photo:''},{tg_id:'2',role:'staff',name:'Ҳодим & "синов"',position:'Ходим',phone:'000000002',photo:extra?'TEST_IMAGE':''}]};
   profBusy=mode==='loading';classic=mode==='classic';document.documentElement.classList.add('authed');document.documentElement.classList.toggle('ro',ro);document.documentElement.dataset.theme=theme;ready=true;page=pg;vsel='';dsel='';sel='';doc='';q='';edit=null;pending=extra&&pg==='backup'?[['vehicles','new1',{name:'synthetic'}]]:null;pendAll=pending?[...pending,['drivers','changed',{name:'synthetic'}]]:null;render()
  },[pg,owner,mode,extra,ro,theme]);
  const snap=(name)=>p.evaluate(name=>{const app=document.querySelector('#app'),a=app.cloneNode(true),root=app.querySelector('[data-rpr="'+name+'"]');
   for(const wrap of a.querySelectorAll('[data-rpr]'))wrap.replaceWith(...wrap.childNodes);
   for(const h of a.querySelectorAll('.hp'))h.remove();for(const h of a.querySelectorAll('.hp-on'))h.classList.remove('hp-on');
   for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const[n]of at)e.removeAttribute(n);for(const[n,v]of at)e.setAttribute(n,v)}
   return{h:a.innerHTML.replace(/<!--.*?-->/g,''),r:!!root?.querySelector('h1'),backup:!!a.querySelector('[data-nc-backup]'),restore:!!a.querySelector('[data-restore2]'),exports:a.querySelectorAll('[data-x]').length,file:!!a.querySelector('input[data-f="bkfile"]'),editable:a.querySelectorAll('input[data-pf]').length,save:a.querySelectorAll('[data-pfsave]').length,photo:a.querySelectorAll('[data-pftg]').length,wide:app.scrollWidth>innerWidth}
  },name);
  const cmp=async(pg,owner,mode,extra,ro,expect)=>{await seed(pg,owner,mode,extra,ro);const A=await snap(pg);await p.evaluate(()=>{RPR.off=true;render()});const B=await snap(pg);await p.evaluate(()=>{RPR.off=false;render()});let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
   ok(A.r&&!B.r,tag+' '+pg+' '+owner+' '+mode+' '+extra+' React/fallback');ok(A.h===B.h,tag+' DOM parity'+(A.h===B.h?'':' '+JSON.stringify([A.h.slice(Math.max(0,i-60),i+120),B.h.slice(Math.max(0,i-60),i+120)])));ok(expect(A),tag+' controls/counts');ok(!A.wide,tag+' no overflow')};
  await cmp('backup',true,'owner',false,false,a=>a.backup&&!a.restore&&a.exports===8&&a.file);
  await cmp('backup',true,'owner',true,false,a=>a.backup&&a.restore&&a.exports===8&&a.file);
  await cmp('backup',false,'owner',true,false,a=>!a.backup&&a.restore&&a.file);
  await cmp('backup',true,'classic',false,false,a=>!a.backup&&!a.restore&&a.file);
  await seed('backup',true,'owner',false);await p.evaluate(()=>{window.__exports=[];exportFile=async k=>window.__exports.push(k);ncBackup=async b=>{document.getElementById('nc-backup').textContent='Синтетик ҳолат';window.__exports.push('status')}});
  await p.locator('[data-x="xlsx"]').evaluate(e=>e.click());await p.locator('[data-x="json"]').evaluate(e=>e.click());await p.locator('[data-nc-backup]').evaluate(e=>e.click());ok(await p.evaluate(()=>window.__exports.join(',')==='xlsx,json,status'&&document.getElementById('nc-backup').textContent==='Синтетик ҳолат'),tag+' export/status delegates only');
  await cmp('profile',true,'owner',true,false,a=>a.editable===6&&a.save===2&&a.photo===2);
  await cmp('profile',false,'owner',true,false,a=>a.editable===1&&a.save===1&&a.photo===1);
  await cmp('profile',false,'owner',false,true,a=>a.editable===1&&a.save===1&&a.photo===0);
  await cmp('profile',false,'loading',false,false,a=>a.editable===0&&a.save===0);
  await seed('profile',false,'owner',false,false);await p.evaluate(()=>{window.__saved=[];profSave=async v=>window.__saved.push(v)});await p.locator('input[data-pf="phone"][data-tg="2"]').fill('000000003');await p.locator('[data-pfsave="2"]').evaluate(e=>e.click());ok(await p.evaluate(()=>window.__saved.length===1&&window.__saved[0].tg_id==='2'&&window.__saved[0].phone==='000000003'&&!('name' in window.__saved[0])),tag+' correct staff field to old save handler only');
  ok(!errors.length,tag+' no JS errors '+errors.join(' | '));await p.close();
 }
}finally{await b.close();srv.close()}console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
