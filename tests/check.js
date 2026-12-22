// Иловани тўлиқ текшириш: ҳар саҳифа, ҳар машина/ҳайдовчи/шартнома, ҳар таҳрирлаш формаси ва ҳар тугма.
// Ишга тушириш: node tests/check.js   (Playwright + Chromium керак). Хато топилса exit code 1.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const IGN=/elegram|ResizeObserver|net::ERR|Failed to load resource|fetch|NetworkError|aborted|supabase|Load failed|404/i;
let fails=0;const bad=(...a)=>{fails++;console.log('✗',...a)};
require('node:child_process').execFileSync(process.execPath,['tests/graphite-ui.mjs'],{stdio:'inherit'});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});let errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('dialog',d=>d.dismiss());
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 const load=async v=>p.evaluate(([DATA,v])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;pickAt=0;pickWait=false;asel='';actNew=null;doc='';sel='';dsel='';vsel='';edit=null;fix='';q='';armed='';Object.assign(window,{open:()=>null,print:()=>{}});page=v.page;if(v.vsel)vsel=v.vsel;if(v.dsel)dsel=v.dsel;if(v.sel)sel=v.sel;if(v.edit)edit=v.edit;sig='';render();
  const h=document.querySelector('#app').innerHTML,w=[];for(const s of['undefined','NaN','[object Object]','>null<','Infinity'])if(h.includes(s)){const i=h.indexOf(s);w.push(s+' …'+h.slice(Math.max(0,i-80),i+30).replace(/\s+/g,' '))}return{len:h.length,w}},[DATA,v]);
 const pages=await p.evaluate(()=>Object.keys(pages));
 const views=[...pages.map(page=>({page})),...Object.keys(DATA.vehicles).map(vsel=>({page:'vehicles',vsel})),...Object.keys(DATA.drivers).map(dsel=>({page:'drivers',dsel})),...Object.keys(DATA.contracts).map(sel=>({page:'contracts',sel}))];
 for(const [k,coll] of [['vehicles','vehicles'],['rentals','rentals'],['drivers','drivers'],['contracts','contracts'],['properties','properties'],['tasks','tasks']])for(const id of Object.keys(DATA[coll]))views.push({page:k==='rentals'?'vehicles':k,edit:{k,id,ret:{}}});
 let nb=0;
 for(const v of views){errs=[];let r;try{r=await load(v)}catch(e){bad(JSON.stringify(v),'render',e.message);continue}
  if(r.w.length)bad(JSON.stringify(v),'матнда',r.w.join(' | '));
  const e0=errs.filter(x=>!IGN.test(x));if(e0.length)bad(JSON.stringify(v),'render хато',e0.join(' | '));
  const n=await p.evaluate(()=>document.querySelectorAll('#app button, #app summary').length);
  for(let i=0;i<n;i++){await load(v);errs=[];
   const t=await p.evaluate(i=>{const el=[...document.querySelectorAll('#app button, #app summary')][i];if(!el)return null;const t=(el.textContent||'').trim().slice(0,40);if(el.dataset.void||el.dataset.retry||el.type==='submit'||/Чиқиш|Ўчир|ўчир|Тозалаш|Тиклаш|юбориш|Юбориш/.test(t))return null;el.click();return t},i);
   if(t===null)continue;nb++;await p.waitForTimeout(100);
   const e=errs.filter(x=>!IGN.test(x));if(e.length)bad(JSON.stringify(v),'тугма «'+t+'»',e.join(' | ').slice(0,300));
   await p.evaluate(()=>{document.querySelectorAll('body>div[style*="position:fixed"]').forEach(x=>x.remove())});
  }
 }
 // ҳисоб-китоб текширувлари
 const calc=await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));const out=[];const eq=(n,a,b)=>out.push([n,a,b,a===b]);
  eq('offD бўш → 2',offD({offDays:''}),2);eq('offDates аниқ дам кунлари',rtotal({daily:100,from:'2026-11-01',end:'2026-11-11',offDates:['2026-11-03','2026-11-04','2026-11-20']}),800);eq('offDates календарда',rentDays({id:'zz',daily:100,from:'2026-11-01',end:'2026-11-05',offDates:['2026-11-03']}).st['2026-11-03'],'off');eq('offD 0 → 0',offD({offDays:0}),0);
  const d=depCalc({...D.rentals.r4,id:'r4'});eq('эрта қайтариш 3 кун',d.early,d.days<30?1200000:0);
  // v185: янги ҳайдовчи — 2-ойдан 50 000 кам, ижара битта
  eq('2-ой нархи: 1 ой 350 000, кейин 300 000',rtotal({daily:350000,daily2:300000,from:'2026-11-03',end:'2027-01-03',offDays:0}),30*350000+31*300000);
  eq('2-ой нархи йўқ бўлса аввалгидек',rtotal({daily:100,from:'2026-11-01',end:'2026-11-11',offDays:0}),1000);
  eq('2-ой нархи аниқ санадан',rtotal({daily:500000,daily2:450000,daily2From:'2026-11-06',from:'2026-11-01',end:'2026-11-11',offDays:0}),5*500000+5*450000);
  eq('2-ой нархи дам кунлари билан',rtotal({daily:350000,daily2:300000,from:'2026-11-03',end:'2027-01-03',offDates:['2026-11-10','2026-12-10']}),29*350000+30*300000);
  eq('ой охири 31 → 28 феврал',monAdd('2026-01-31'),'2026-02-28');
  eq('бугунги нарх 1-ойда',rdaily({daily:350000,daily2:300000,from:'2026-11-03'},'2026-12-02'),350000);
  eq('бугунги нарх 2-ойда',rdaily({daily:350000,daily2:300000,from:'2026-11-03'},'2026-12-03'),300000);
  {const vid=Object.keys(D.vehicles).find(k=>!D.vehicles[k].void);D.rentals.tA={driver:'dTT',tenant:'T T',vehicle:vid,from:'2026-10-03',end:'2026-11-03',daily:350000,offDays:0,deposit:2400000};D.rentals.tB={driver:'dTT',tenant:'T T',vehicle:vid,from:'2026-11-03',daily:300000,offDays:0,depositUsd:''};
   const c=depCalc({...D.rentals.tB,id:'tB'});eq('бўлинган ижара: «1 ойдан олдин» йўқ',c.early,0);eq('бўлинган ижара: залог биринчисидан',c.dep,2400000);
   eq('бўлинган ижара: қарз иккаласидан',c.debt,rdebt({...D.rentals.tA,id:'tA'})+rdebt({...D.rentals.tB,id:'tB'}));delete D.rentals.tA;delete D.rentals.tB}
  eq('шартнома 2 бет',contractPages({...D.rentals.r1,id:'r1'}).length,2);
  return out},DATA);
 for(const [n,a,b2,ok] of calc)ok?0:bad('ҳисоб',n,'кутилган',b2,'чиқди',a);
 await p.reload();await p.waitForFunction(()=>typeof render==="function");
 for(const width of [320,360,390,430]){
  await p.setViewportSize({width,height:800});
  await p.emulateMedia({reducedMotion:'reduce'});
  for(const name of ['home','vehicles','drivers','calendar']){
   if(name==='home')await p.evaluate(()=>localStorage.setItem('rp-hmv','all'));
   await load({page:name});
   const result=await p.evaluate(()=>{
    const tests=[!!document.querySelector('#app > *')&&!document.querySelector('#app .rp-skeleton'),rpTashkentDate(new Date('2024-02-28T19:00:00Z'))==='2024-02-29',calAdd('2024-02-29',1)==='2024-03-01',calAdd('2025-12-31',1)==='2026-01-01',rpReduce(),document.documentElement.scrollWidth<=innerWidth+1];
    if(page==='home')tests.push(!!document.querySelector('.rp-summary'),document.querySelectorAll('.rp-grid button').length===4);
    if(page==='calendar')for(const [mode,n] of [['w',7],['g',29]]){
      CALM='2024-02';CALV=mode;render();tests.push(document.querySelectorAll('.rp-timeline thead th').length===n+1);
    }
    CALV='m';CALM='';return tests;
   });
   if(!result.every(Boolean))bad('Responsive / calendar',name,width,result,await p.evaluate(()=>[page,picking(),document.getElementById('app')?.innerText.slice(0,140)]));
  }
 }
 await b.close();srv.close();
 console.log(fails?`\n❌ ${fails} та хато топилди (${views.length} кўриниш, ${nb} тугма)`:`\n✅ Ҳаммаси жойида: ${views.length} кўриниш, ${nb} тугма, ${calc.length} ҳисоб текширилди`);
 process.exit(fails?1:0)})();

