// Тезлик ўлчови (фақат ўлчайди, ҳеч нарсани ўзгартирмайди).
// Синов маълумоти ҳақиқий базага яқин ҳажмга кўпайтирилади (ўйлаб топилган маълумот), телефон 4 баробар секин деб олинади.
// node tests/perf.js [папка]  -> JSON
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const F=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.woff2':'font/woff2','.mjs':'text/javascript'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
// катта синов маълумоти
const K=5,D=JSON.parse(JSON.stringify(F));
for(const c of ['vehicles','drivers','rentals','history'])for(const[id,v]of Object.entries(F[c]))for(let i=1;i<K;i++){const x=JSON.parse(JSON.stringify(v));for(const f of ['vehicle','driver'])if(x[f])x[f]=x[f]+'_'+i;if(x.plate)x.plate=x.plate.replace(/\d{3}/,m=>String((+m+i*7)%1000).padStart(3,'0'));D[c][id+'_'+i]=x}
let n=0;const day=s=>new Date(s+'T00:00:00Z');
for(const[rid,r]of Object.entries(D.rentals)){const a=day(r.from<'2026-10-01'?'2026-10-01':r.from),b=day(r.end||'2026-12-15');for(let t=a;t<=b;t=new Date(+t+864e5)){D.ops['po'+(n++)]={date:t.toISOString().slice(0,10),kind:'in',type:'Автомобиль ижараси',amount:+r.daily||350000,method:'Нақд',rental:rid,vehicle:r.vehicle}}}
for(let i=0;i<150;i++)D.ops['px'+i]={date:'2026-'+String(10+i%3).padStart(2,'0')+'-'+String(1+i%27).padStart(2,'0'),kind:'out',type:'Эҳтиёт қисмлар',amount:100000+i*1000,method:'Нақд',vehicle:Object.keys(D.vehicles)[i%Object.keys(D.vehicles).length],note:'x'};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(String(e.message||e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(m.text().slice(0,200))});
 const cdp=await p.context().newCDPSession(p);
 const t0=Date.now();await p.goto(URL,{waitUntil:'load'});const load=Date.now()-t0;await p.waitForTimeout(1200);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const r=await p.evaluate(async DATA=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  // сохта база: ҳар бир бўлим алоҳида келади (ҳақиқий иловадагидек)
  const cbs={};let renders=0,rms=0;const R0=render;window.render=function(){const a=performance.now();renders++;try{return R0.apply(this,arguments)}finally{rms+=performance.now()-a}};
  const fakeDb={collection:p=>{const c=p.split('/').pop();return{doc:()=>({set:async()=>{}}),onSnapshot:(f)=>{cbs[c]=f;setTimeout(()=>f({docs:Object.entries(DATA[c]||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}))}),5);return()=>{}}}}};
  window.claude={use:async k=>k==='db'?fakeDb:{id:async()=>'u1'}};
  document.documentElement.classList.add('authed');window.PROF={list:[],me:0};
  for(const k in D)D[k]={};db=null;ready=false;got.clear();
  const s0=performance.now();renders=0;rms=0;await start();for(let i=0;i<200&&!(ready&&got.size===ALL);i++)await sleep(20);await sleep(400);
  const first={ms:Math.round(performance.now()-s0),renders,render_ms:Math.round(rms)};
  // иловага қайтилганда: ҳамма бўлим қайта келади
  // 3-иш: айнан ўша маълумот келса умуман чизилмайди, битта ёзув ўзгарган бўлса бир марта чизилади
  const change=()=>{const k=Object.keys(DATA.ops)[0];DATA.ops[k]={...DATA.ops[k],note:'n'+Math.random()}};
  renders=0;for(const c in cbs)cbs[c]({docs:Object.entries(DATA[c]||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}))});await sleep(400);const same=renders;
  change();renders=0;rms=0;const s1=performance.now();for(const c in cbs)cbs[c]({docs:Object.entries(DATA[c]||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}))});await sleep(400);
  const back={ms:Math.round(performance.now()-s1-400),renders,render_ms:Math.round(rms)};
  // форма тўлдирилаётганда маълумот келса, экран чизилмаслиги, формадан чиқилганда чизилиши
  let hold=null;{page='drivers';dsel='';vsel='';sig='';R0();const inp=document.querySelector('#app form input:not([type=hidden]):not([type=file])');
   if(inp){const dt=inp.closest('details');if(dt)dt.open=true;inp.focus();change();renders=0;for(const c in cbs)cbs[c]({docs:Object.entries(DATA[c]||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}))});await sleep(300);const held=renders;inp.blur();await sleep(300);hold={held,after:renders}}}
  // ҳар бир саҳифа битта чизилиши
  const pg={};const one=async(name,set)=>{set();sig='';const a=performance.now();R0();pg[name]=Math.round(performance.now()-a);await sleep(30)};
  const reset=()=>{doc='';sel='';dsel='';vsel='';edit=null;fix='';q='';asel='';actNew=null};
  for(const k of Object.keys(pages))await one(k,()=>{reset();page=k});
  const v1=Object.keys(D.vehicles)[0],d1=Object.keys(D.drivers)[0];
  await one('car_card',()=>{reset();page='vehicles';vsel=v1});await one('driver_card',()=>{reset();page='drivers';dsel=d1});
  const tot=Object.values(pg).reduce((a,b)=>a+b,0);
  return{hold,same,data:Object.fromEntries(Object.entries(DATA).map(([k,v])=>[k,Object.keys(v).length]).filter(x=>x[1])),first,back,pages:pg,pages_total:tot}},D);
 r.file_load_ms=load;r.errors=[...new Set(errs)].slice(0,15);console.log(JSON.stringify(r));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
