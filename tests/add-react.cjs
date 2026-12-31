// A8: the five quick-add buttons are presentation; no test submits a form or contacts a server.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),data=require('./fixture.js');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();
try{
 for(const [entry,w,theme] of [['index.html',320,'light'],['index.html',412,'dark'],['legacy.html',390,'light'],['index.html',1280,'dark']]){
  const p=await b.newPage({viewport:{width:w,height:844}}),tag=entry+' '+w+' '+theme,errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());await p.goto(base+'/'+entry);await p.waitForFunction(()=>!!window.RPR);
  const seed=()=>p.evaluate(([data,theme])=>{for(const k in D)D[k]={};for(const k in data)D[k]=JSON.parse(JSON.stringify(data[k]));document.documentElement.classList.add('authed');document.documentElement.dataset.theme=theme;ready=true;page='hs_add';vsel='';dsel='';sel='';doc='';edit=null;q='';armed='';fix='';render()},[data,theme]);
  await seed();const snap=()=>p.evaluate(()=>{const app=document.querySelector('#app'),a=app.cloneNode(true),wrap=a.querySelector('[data-rpr="addpage"]');if(wrap)wrap.replaceWith(...wrap.childNodes);for(const h of a.querySelectorAll('.hp'))h.remove();for(const h of a.querySelectorAll('.hp-on'))h.classList.remove('hp-on');for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const[n]of at)e.removeAttribute(n);for(const[n,v]of at)e.setAttribute(n,v)}return{h:a.innerHTML.replace(/<!--.*?-->/g,''),react:!!app.querySelector('[data-rpr="addpage"]'),n:a.querySelectorAll('button.bh-ad').length,wide:app.scrollWidth>innerWidth}});
  const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  ok(A.react&&!B.react,tag+' React/fallback');ok(A.h===B.h,tag+' exact markup parity'+(A.h===B.h?'':' '+JSON.stringify([A.h.slice(0,250),B.h.slice(0,250)])));ok(A.n===5&&!A.wide,tag+' five visible buttons no overflow');
  const targets=[['vehicles:carpay','vehicles','carpay'],['money:out','money','out'],['vehicles:rentals','vehicles','rentals'],['calendar:tasks','calendar','tasks']];
  for(const [src,pg,k] of targets){
   await seed();await p.locator('[data-goform="'+src+'"]').evaluate(e=>e.click());
   const r=await p.evaluate(k=>{const form=document.querySelector('form[data-k="'+k+'"]');return{page,form:!!form,open:!!form&&(!form.closest('details')||form.closest('details').open)}},k);
   ok(r.page===pg&&r.form&&r.open,tag+' opens '+src+' '+JSON.stringify(r));
  }
  await seed();await p.locator('.bh-ad[data-p="properties"]').evaluate(e=>e.click());ok(await p.evaluate(()=>page==='properties'),tag+' opens apartments');
  ok(!errors.length,tag+' no JS errors '+errors.join(' | '));await p.close();
 }
}finally{await b.close();srv.close()}
console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
