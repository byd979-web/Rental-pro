// Complete four partly migrated page shells without changing their body data or actions.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
const routes=[['carlist','carlist'],['hs_obj','homelist'],['hs_rem','remlist'],['hs_exp','expg']];let fail=0;
const ok=(v,t)=>{console.log((v?'OK   ':'FAIL ')+t);if(!v)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();
try{
 for(const [entry,w,theme] of [['index.html',320,'light'],['index.html',412,'dark'],['legacy.html',390,'light'],['index.html',1280,'dark']]){
  const p=await b.newPage({viewport:{width:w,height:844}}),tag=entry+' '+w+' '+theme,errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());await p.goto(base+'/'+entry);await p.waitForFunction(()=>!!window.RPR);
  const seed=(pg,blank=false)=>p.evaluate(([DATA,theme,pg,blank])=>{for(const k in D)D[k]={};if(!blank)for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');document.documentElement.dataset.theme=theme;ready=true;page=pg;vsel='';dsel='';sel='';doc='';edit=null;q='';armed='';fix='';render()},[DATA,theme,pg,blank]);
  const snap=(name)=>p.evaluate(name=>{const app=document.querySelector('#app'),a=app.cloneNode(true),root=app.querySelector('[data-rpr="'+name+'"]'),wrap=a.querySelector('[data-rpr="'+name+'"]');if(wrap)wrap.replaceWith(...wrap.childNodes);for(const h of a.querySelectorAll('.hp'))h.remove();for(const h of a.querySelectorAll('.hp-on'))h.classList.remove('hp-on');for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const[n]of at)e.removeAttribute(n);for(const[n,v]of at)e.setAttribute(n,v)}return{h:a.innerHTML.replace(/<!--.*?-->/g,''),title:!!root?.querySelector('h1'),input:!!root?.querySelector('#q'),nTitle:a.querySelectorAll('h1').length,wide:app.scrollWidth>innerWidth,rows:a.querySelectorAll('[data-vopen2]').length}},name);
  for(const [pg,name] of routes){
   for(const empty of [false,true]){
    await seed(pg,empty);const A=await snap(name);await p.evaluate(()=>{RPR.off=true;render()});const B=await snap(name);await p.evaluate(()=>{RPR.off=false;render()});
    let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
    ok(A.title&&!B.title&&A.nTitle===1,tag+' '+pg+' '+empty+' title React owned');
    ok(A.h===B.h,tag+' '+pg+' '+empty+' exact DOM parity'+(A.h===B.h?'':' '+JSON.stringify([A.h.slice(Math.max(0,i-60),i+100),B.h.slice(Math.max(0,i-60),i+100)])));
    ok(!A.wide,tag+' '+pg+' '+empty+' no overflow');
   }
  }
  await seed('carlist');const A=await snap('carlist');ok(A.input,tag+' query inside React shell');
  const filter=await p.evaluate(()=>String(Object.values(D.vehicles)[0]?.name||''));await p.locator('#q').fill(filter);const S=await snap('carlist');
  ok(S.rows>0&&S.rows<=A.rows&&await p.evaluate(()=>document.activeElement.id==='q'&&document.activeElement.selectionStart===q.length),tag+' query filters+focus');
  const vid=await p.locator('[data-vopen2]').first().getAttribute('data-vopen2');await p.locator('[data-vopen2]').first().evaluate(e=>e.click());ok(await p.evaluate(id=>vsel===id,vid),tag+' opens exact car');
  await seed('hs_obj');const link=p.locator('[data-rpr="homelist"] [data-vopen]').first();if(await link.count()){const vid=await link.getAttribute('data-vopen');await link.evaluate(e=>e.click());ok(await p.evaluate(id=>vsel===id,vid),tag+' opens exact rented car')}else ok(false,tag+' rented car fixture absent');
  await seed('hs_rem');ok(await p.locator('[data-rpr="remlist"] section.c').count()===1,tag+' reminder content retained');
  await seed('hs_exp');await p.locator('[data-rpr="expg"] .grid [data-p="contracts"]').evaluate(e=>e.click());ok(await p.evaluate(()=>page==='contracts'),tag+' expenses tile opens contracts');
  ok(!errors.length,tag+' no JS errors '+errors.join(' | '));await p.close();
 }
}finally{await b.close();srv.close()}console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
