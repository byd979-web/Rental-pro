require('./rental-finance.cjs');
// React 2-босқич: янги ҳисоблар (web/src/calc.ts → RPR.calc) эски формулалар билан бир хил чиқадими.
// Фақат синов маълумоти: tests/fixture.js ва тасодифий ўйлаб топилган ижаралар (ҳақиқий мижоз йўқ).
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(path.join(__dirname,'..'));const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
// Тасодифий, лекин ҳар сафар бир хил (seed) синов маълумоти
function gen(seed){let x=seed;const rnd=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648};const pick=a=>a[Math.floor(rnd()*a.length)];
 const day=(base,n)=>new Date(Date.parse(base+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
 const D={vehicles:{},drivers:{},rentals:{},ops:{},fines:{},acts:{},contracts:{},properties:{},settings:{'rate-2026-11-01':{rate:11900},'rate-2026-12-10':{rate:12050}}};
 for(let v=0;v<6;v++)D.vehicles['tv'+v]={name:'Тест машина '+v,plate:'01 T '+(100+v)+' TT'};
 for(let d=0;d<8;d++)D.drivers['td'+d]={name:'Тест ҳайдовчи '+d};
 let k=0;for(let i=0;i<40;i++){const from=day('2026-08-01',Math.floor(rnd()*150)),daily=pick([300000,350000,400000,450000,500000]),id='tr'+i;
  const r={vehicle:'tv'+Math.floor(rnd()*6),driver:'td'+Math.floor(rnd()*8),tenant:'Тест ҳайдовчи',from,daily,deposit:pick([0,0,1000000,2000000]),depositUsd:pick([0,0,200,300])};
  if(rnd()<0.5)r.end=day(from,5+Math.floor(rnd()*90));
  if(rnd()<0.4){r.daily2=daily-50000;if(rnd()<0.3)r.daily2From=day(from,20+Math.floor(rnd()*20))}
  const oc=rnd();if(oc<0.3)r.offDates=Array.from({length:Math.floor(rnd()*6)},()=>day(from,Math.floor(rnd()*60))).sort();else if(oc<0.5)r.offDays=pick(['',0,1,2,3,4]);
  if(rnd()<0.1){r.daily=0;r.total=pick([1000000,5000000]);r.to=day(from,30);delete r.end}
  if(rnd()<0.25)r.pauses=[{from:day(from,8+Math.floor(rnd()*20)),to:rnd()<0.5?'':day(from,30+Math.floor(rnd()*10)),why:pick(['Таъмир','Бошқа'])}];
  if(rnd()<0.05)r.void=true;
  D.rentals[id]=r;
  for(let j=0;j<Math.floor(rnd()*8);j++)D.ops['to'+(k++)]={kind:'in',type:pick(['Автомобиль ижараси','Депозит']),rental:id,amount:pick([300000,350000,1000000]),date:day(from,j*7)};
  if(rnd()<0.3)D.fines['tf'+i]={vehicle:r.vehicle,date:day(from,3),amount:pick([100000,250000]),paid:rnd()<0.3};
  if(rnd()<0.2)D.acts['ta'+i]={rental:id,type:'in',date:day(from,25),damageSum:pick([0,500000])};}
 for(let c=0;c<4;c++){D.properties['tp'+c]={name:'Тест уй '+c};D.contracts['tc'+c]={property:'tp'+c,tenant:'Тест ижарачи',start:day('2026-06-01',c*20),day:1+c*7,rent:pick([150,275.5,400]),end:c===3?'2026-11-30':''};
  for(let j=0;j<c+2;j++)D.ops['tco'+c+'_'+j]={kind:'in',type:'Ижара',contract:'tc'+c,amount:pick([1815000,3000000]),...(rnd()<.5?{usd:pick([150,99.99]),usdRate:12000}:rnd()<.5?{usdRate:12345.67}:{}),date:day('2026-06-05',j*30)}}
 for(let j=0;j<10;j++)D.ops['tx'+j]={kind:pick(['in','out']),type:pick(['Бошқа','Депозит']),amount:pick([100000,200000]),date:day('2026-12-01',j)};
 return D}
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);let bad=0,n=0;
 const sets=[['fixture',DATA],...[1,2,3,4,5].map(s=>['тасодифий '+s,gen(s)])];
 for(const[name,DT]of sets)for(const td of ['2026-11-15','2026-12-17','2027-01-05','2027-02-20']){
  const r=await p.evaluate(([DT,td])=>{for(const k in D)D[k]={};for(const k in DT)D[k]=JSON.parse(JSON.stringify(DT[k]));const keep=today,wasOff=RPR.off;today=td;ym=td.slice(0,7);
   try{const C=RPR.calc(D,td),diff=[];let n=0;const same=(what,a,b)=>{n++;const A=JSON.stringify(a),B=JSON.stringify(b);if(A!==B)diff.push(what+': эски '+A.slice(0,200)+' янги '+B.slice(0,200))};
    const R=list('rentals');
    // First exercise the linked bundle, then disable it for all original reference comparisons.
    RPR.off=false;
    if(!RPR.rentalRates||typedRates()!==RPR.rentalRates(td))throw Error('Rental pricing bridge missing');
    const sample=r=>[rtotal(r),rdaily(r),plist(r),ropen(r),offD(r),offA(r),[...(offSet(r)||[])],d2From(r),rdebt(r)];
    const linked=R.map(sample);
    RPR.off=true;
    R.forEach((r,i)=>same('linked rental '+r.id,sample(r),linked[i]));
    for(const r of R){same('rtotal '+r.id,rtotal(r),C.rtotal(r));same('rdebt '+r.id,rdebt(r),C.rdebt(r));same('ropen '+r.id,ropen(r),C.ropen(r));same('rdaily '+r.id,rdaily(r),C.rdaily(r));same('d2From '+r.id,d2From(r),C.d2From(r));same('offA '+r.id,offA(r),C.offA(r));
     if(r.vehicle){const o=depCalc(r),c=C.depCalc(r);same('depCalc '+r.id,{...o,Fi:o.Fi.map(x=>x.id)},{...c,Fi:c.Fi.map(x=>x.id)})}}
    same('rchains',rchains(R).map(c=>[c.k,c.from,c.e,c.open,c.days,c.R.map(x=>x.id)]),C.rchains(C.list('rentals')).map(c=>[c.k,c.from,c.e,c.open,c.days,c.R.map(x=>x.id)]));
    for(const c of list('contracts')){same('state '+c.id,state(c),C.state(c));same('active '+c.id,active(c),C.active(c))}
    for(const d of [td,'2026-11-20','2026-12-12'])same('rate '+d,rate(d),C.rate(d));
    const P=list('properties'),CC=list('contracts'),O=ops(),M=O.filter(o=>o.date.startsWith(ym));const inc=sum(M.filter(isIn)),out=sum(M.filter(o=>o.kind==='out'));
    const busy=P.filter(p=>CC.some(c=>c.property===p.id&&active(c))).length,S=CC.map(c=>({c,...state(c)})),debtU=S.reduce((s,x)=>s+cents(x.debt),0)/100,debt=list('rentals').filter(r=>r.daily||r.to<today).reduce((s,r)=>s+rdebt(r),0);
    const V=list('vehicles'),oR=list('rentals').filter(r=>r.from<=today&&ropen(r)),dep=oR.reduce((a,r)=>a+depSom(r,today),0),tot=V.length+P.length,occ=tot?Math.round((oR.length+busy)/tot*100):0;
    same('6 та ҳисоб',{daromad:inc,xarajat:out,sof_foyda:inc-out,zalog:dep,qarz:debt,qarz_usd:debtU,bandlik:occ},C.totals6());
    return{n,diff,t6:C.totals6()}}finally{RPR.off=wasOff;today=keep;ym=keep.slice(0,7)}},[DT,td]);
  n+=r.n;if(r.diff.length){bad+=r.diff.length;console.log('FAIL '+name+' '+td+':\n  '+r.diff.slice(0,8).join('\n  '))}else console.log('ok '+name+' '+td+': '+r.n+' та ҳисоб бир хил, 6 та ҳисоб '+JSON.stringify(r.t6))}
 if(errs.length){bad++;console.log('FAIL саҳифада хато: '+errs.join(' | '))}
 await b.close();srv.close();if(bad){console.log(bad+' та фарқ');process.exit(1)}console.log('Ҳаммаси ўтди: '+n+' та ҳисоб эски ва янгида бир хил')})().catch(e=>{console.error(e);process.exit(1)});
