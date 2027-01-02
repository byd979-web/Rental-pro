// Report UI parity, synthetic data only, no real exports, restores or transactions.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}s.setHeader('content-type',f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'application/octet-stream');fs.createReadStream(f).pipe(s)});
let fail=0,n=0;const ok=(x,t)=>{n++;console.log(x?'OK':'FAIL',t);if(!x)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port,br=await chromium.launch();try{
for(const [width,file,theme] of [[320,'index.html','dark'],[390,'legacy.html','light'],[412,'index.html','light'],[1280,'index.html','dark']]){
 const p=await br.newPage({viewport:{width,height:844}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());await p.clock.setFixedTime(new Date('2027-01-01T09:30:00Z'));await p.goto(url+'/'+file);await p.waitForFunction(()=>window.RPR);
 const seed=(mode,sc,old,restore=false,period='m')=>p.evaluate(([mode,sc,old,restore,theme,period])=>{for(const k in D)D[k]={};const day=n=>calAdd(today,n);
 if(mode!=='empty'){D.vehicles={a:{name:'Nexia <синов>',plate:'01 A 101 AA',buyPrice:20000000},b:{name:'BYD',plate:'01 B 102 BB',buyPrice:10000},c:{name:'Chevrolet'}};D.drivers={a:{name:'А <тест>',phone:'900000001'},b:{name:'Б & тест'}};D.rentals={a:{vehicle:'a',driver:'a',tenant:'А',from:day(-4),daily:300000},b:{vehicle:'b',driver:'b',tenant:'Б',from:day(-3),daily:300000}};D.properties={p:{name:'Уй & тест'}};D.contracts={c:{property:'p',tenant:'Синов <уй>',start:day(-5),rent:100}};
 D.ops={a:{kind:'in',type:'Автомобиль ижараси',vehicle:'a',rental:'a',date:today,amount:300000},b:{kind:'in',type:'Автомобиль ижараси',vehicle:'b',rental:'b',date:today,amount:200000},c:{kind:'out',type:'Ёқилғи',vehicle:'a',date:today,amount:mode==='loss'?900000:100000},d:{kind:'out',type:'Таъмир',vehicle:'b',date:day(-1),amount:60000}};if(mode==='wide'){D.ops.prev={kind:'in',type:'Автомобиль ижараси',vehicle:'a',rental:'a',date:day(-7),amount:150000};for(let j=0;j<9;j++)D.ops['out'+j]={kind:'out',type:'Синов '+j,vehicle:'b',date:day(-40-j),amount:10000*(j+1)};D.ops.old={kind:'in',type:'Автомобиль ижараси',vehicle:'a',rental:'a',date:'2024-01-01',amount:1230000}}}
 classic=old;scope=sc;ownerSort='net';OPEN.rank=false;repPick(period);pending=restore?[{id:'mock'}]:null;ready=true;document.documentElement.classList.add('authed');document.documentElement.dataset.theme=theme;page='reports';sel=doc=vsel=dsel=asel=fix=q='';render();document.documentElement.classList.add('enter')
 },[mode,sc,old,restore,theme,period]);
 const snap=()=>p.evaluate(()=>{let root=document.querySelector('#app'),a=root.cloneNode(true),w=a.querySelectorAll('[data-rpr^="report"]');for(const z of w)z.replaceWith(...z.childNodes);for(const e of a.querySelectorAll('*')){if(e.tagName==='OPTION')e.removeAttribute('selected');const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}const anim=[...root.querySelectorAll('.two .c')].map(x=>({a:getComputedStyle(x).animationName,d:getComputedStyle(x).animationDelay}));return{anim,r:w.length,h:a.innerHTML.replace(/<!--.*?-->/g,''),fit:document.documentElement.scrollWidth<=innerWidth+2,selected:root.querySelector('[data-f="scope"]')?.value,preset:root.querySelector('.rep-chips .on')?.dataset.r,txt:root.textContent,restore:!!root.querySelector('[data-restore]')}});
 for(const [mode,sc,old,restore,period='m'] of [['data','',false,false],['loss','v:a',false,false],['data','v:b',true,false],['data','p:p',false,true],['data','c:c',true,false],['empty','',false,false],['wide','',false,false,'a'],['wide','',false,false,'6']]){
 await seed(mode,sc,old,restore,period);const a=await snap();await p.evaluate(()=>{RPR.off=true;render();document.documentElement.classList.add('enter')});const b=await snap();await p.evaluate(()=>{RPR.off=false;render()});let i=0;while(i<a.h.length&&a.h[i]===b.h[i])i++;ok(a.r===(old?4:5)&&!b.r,width+' '+mode+' '+sc+' typed');ok(a.h===b.h,width+' DOM parity'+(a.h===b.h?'':' '+JSON.stringify([a.h.slice(Math.max(0,i-70),i+140),b.h.slice(Math.max(0,i-70),i+140)])));ok(JSON.stringify(a.anim)===JSON.stringify(b.anim),width+' card animations preserved');ok(a.fit&&a.selected===sc&&a.selected===b.selected&&a.preset===period&&a.restore===restore,width+' control state and fit');}
 await seed('data','',false);await p.locator('[data-f="scope"]').selectOption('v:a');ok(await p.evaluate(()=>scope==='v:a'&&page==='reports'),width+' real scope filter');await p.locator('.rep-chips [data-r="q"]').click();ok(await p.evaluate(()=>repKey()==='q'&&rf==='2027-01-01'&&rt===today),width+' equal-date quarter selection');await p.locator('[data-f="rf"]').fill('2026-12-27');ok(await p.evaluate(()=>rf==='2026-12-27'&&repKey()==='c'),width+' actual date filter');
 // Actual 80mm and A4 quick report, share-text and graph data: typed vs legacy.
 for(const [mode,period] of [['data','m'],['wide','a'],['empty','m']]){
  await seed(mode,'',false,false,period);
  for(const k of ['d','w','m','c']){
   const result=await p.evaluate(k=>{
    const oldRandom=Math.random;
    const q=RPR.quickReport;
    if(!q)return {parity:false,called:false,mode:false};
    const old=q.repData;
    // ES module namespace is read-only; instrument the bridge, not the module.
    const bridge=RPR.quickReport;let called=0;
    RPR.quickReport={...bridge,repData:(...args)=>{called++;return old(...args)}};
    try{
     Math.random=()=>.321987;
     RPR.off=false;openReport(k);
     const read=()=>JSON.stringify({data:repData_,range:repRange_,receipt:repHTML.rcpt,a4:repHTML.a4,text:repText(),charts:reportChartsData()});
     const a=read();const used=called>0;
     const el=document.querySelector('#repdoc'),receipt=el.classList.contains('rcpt');
     document.querySelector('[data-rp="mode"]').click();const a4=el.classList.contains('a4');
     repClose();RPR.off=true;openReport(k);const b=read();repClose();
     return {parity:a===b,called:used,mode:receipt&&a4};
    }finally{Math.random=oldRandom;RPR.off=false;RPR.quickReport=bridge;}
   },k);
   ok(result.parity&&result.called&&result.mode,width+' '+mode+' '+k+' exact receipt/A4/text/chart parity');
  }
 }
 await seed('wide','',false,false,'a');ok(await p.evaluate(()=>!!document.querySelector('[data-rpr="reportRows"] .chart')&&document.querySelectorAll('[data-rpr="reportRows"] .lg').length>=8&&document.querySelector('[data-rpr="reportHero"] .rep-svg')),width+' multi-year graph and grouped donut');
 await p.locator('[data-keep="rank"] summary').click();await p.waitForTimeout(50);ok(await p.evaluate(()=>OPEN.rank),width+' rank disclosure persists');
 await p.locator('[data-owner-sort="out"]').click();ok(await p.evaluate(()=>ownerSort==='out'&&page==='reports'&&document.querySelector('[data-owner-sort="out"]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-keep="rank"]').open),width+' actual ranking sort');
 await p.locator('.rep-two [data-payf="in"]').click();ok(await p.evaluate(()=>page==='money'),width+' income opens payment screen');
 await seed('data','',false);await p.locator('.rep-two [data-p="calendar"]').click();ok(await p.evaluate(()=>page==='calendar'),width+' occupancy opens calendar');ok(!errs.length,width+' no errors');await p.close();
}
}finally{await br.close();srv.close()}console.log(n+' checks, failures '+fail);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
