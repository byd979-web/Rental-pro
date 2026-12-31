// Only synthetic GPS watcher display and delegated start/stop dispatch; no real server calls.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
let fail=0;const ok=(v,t)=>{console.log((v?'OK   ':'FAIL ')+t);if(!v)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();
try{
 for(const [entry,w,theme] of [['index.html',320,'light'],['index.html',412,'dark'],['legacy.html',390,'light'],['index.html',1280,'dark']]){
  const p=await b.newPage({viewport:{width:w,height:844}}),tag=entry+' '+w+' '+theme,errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());await p.goto(base+'/'+entry);await p.waitForFunction(()=>!!window.RPR);
  const seed=(role,on,extra=false)=>p.evaluate(([role,on,extra,theme])=>{for(const k in D)D[k]={};PROF={me:'1',list:[{tg_id:'1',role,name:'Тест'}]};window.__calls=[];window.__oldGwStart=gwStart;window.__oldGwStop=gwStop;gwStart=()=>{window.__calls.push('start');GW.on=true};gwStop=()=>{window.__calls.push('stop');GW.on=false;render()};GW.on=on;GW.last=extra?Date.now()-3*60e3:0;GW.checks=extra?5:0;GW.alerts=extra?2:0;GW.err=extra?'Синов <хато> &': '';GW.log=extra?[{car:'BYD <тест>',kmh:112,t:Date.UTC(2026,11,31,18,0),street:'Синов & кўчаси',drv:true},{car:'Car 2',kmh:123,t:Date.UTC(2026,11,31,18,1),street:'',skip:'gap'},{car:'Car 3',kmh:110,t:Date.UTC(2026,11,31,18,2),street:'',drv:false}]:[];document.documentElement.classList.add('authed');document.documentElement.dataset.theme=theme;ready=true;page='gpswatch';vsel='';dsel='';sel='';doc='';q='';render()},[role,on,extra,theme]);
  const snap=()=>p.evaluate(()=>{const app=document.querySelector('#app'),a=app.cloneNode(true),root=app.querySelector('[data-rpr="gpswatch"]'),wrap=a.querySelector('[data-rpr="gpswatch"]');if(wrap)wrap.replaceWith(...wrap.childNodes);for(const h of a.querySelectorAll('.hp'))h.remove();for(const h of a.querySelectorAll('.hp-on'))h.classList.remove('hp-on');for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const[n]of at)e.removeAttribute(n);for(const[n,v]of at)e.setAttribute(n,v)}return{h:a.innerHTML.replace(/<!--.*?-->/g,''),r:!!root?.querySelector('h1'),btn:a.querySelector('[data-gw]')?.dataset.gw??null,rows:a.querySelectorAll('.gw-row').length,t:a.textContent,wide:app.scrollWidth>innerWidth}});
  for(const [role,on,extra] of [['owner',false,false],['owner',true,false],['owner',true,true],['staff',false,true]]){
   await seed(role,on,extra);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
   let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
   ok(A.r&&!B.r,tag+' '+role+' '+on+' '+extra+' React/fallback');
   ok(A.h===B.h,tag+' exact DOM parity'+(A.h===B.h?'':' '+JSON.stringify([A.h.slice(Math.max(0,i-60),i+120),B.h.slice(Math.max(0,i-60),i+120)])));
   ok(A.btn===(role==='owner'?(on?'stop':'start'):null)&&A.rows===(role==='owner'&&extra?3:0),tag+' owner only / rows');
   ok(!A.wide,tag+' no overflow');
  }
  await seed('owner',false);await p.locator('[data-gw="start"]').evaluate(e=>e.click());ok(await p.evaluate(()=>GW.on&&window.__calls.join(',')==='start'&&!!document.querySelector('[data-gw="stop"]')),tag+' dispatch start to old handler');
  await p.locator('[data-gw="stop"]').evaluate(e=>e.click());ok(await p.evaluate(()=>!GW.on&&window.__calls.join(',')==='start,stop'&&!!document.querySelector('[data-gw="start"]')),tag+' dispatch stop exactly once');
  ok(!errors.length,tag+' no JS errors '+errors.join(' | '));await p.close();
 }
}finally{await b.close();srv.close()}console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
