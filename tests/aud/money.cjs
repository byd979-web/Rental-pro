// 11-иш, 2-қисм: пул ҳисобини мустақил иккинчи усулда (кунма-кун санаб) қайта ҳисоблаш. Маълумот тасодифий ва ўйлаб топилган.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');const root=process.argv[2]||process.cwd();
const ts=require(root+'/web/node_modules/typescript');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const script='const $='+read('index.html').split('<script>\nconst $=')[1].split('render();(window.RP?RP.ready')[0];
const stub=new Proxy(function(){return stub},{get:(o,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:stub});
const env={Element:class{},history:stub,MutationObserver:stub,requestAnimationFrame(){},Image:stub,document:stub,window:{addEventListener(){},matchMedia:stub},location:{search:'',href:'http://localhost'},navigator:{userAgent:''},matchMedia:stub,localStorage:{getItem:()=>null},sessionStorage:stub,console,URLSearchParams,URL,setTimeout(){},setInterval(){},clearTimeout(){},addEventListener(){},Intl,Date,crypto:{}};
const app=vm.runInNewContext(script+'\n;({D,rtotal,rdebt,dayItem,rentDays,drvBal,homeData,ownerDay,cashData,monCalc,holdCalc,invCalc,carEcon,opInv,setDay:d=>{today=d;ym=d.slice(0,7)}})',env,{timeout:9000});
const {makeCalc}=vm.runInNewContext(ts.transpileModule(read('web/src/calc.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText+';exports',{exports:{}});
const {D}=app;let seed=+process.argv[3]||1;const R=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff,I=(a,b)=>a+Math.floor(R()*(b-a+1)),P=a=>a[I(0,a.length-1)],C=p=>R()<p;
const add=(d,n)=>new Date(Date.parse(d)+864e5*n).toISOString().slice(0,10),diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const bad={};let N=0,K=0;const eq=(n,a,b,ctx)=>{N++;if(Math.abs((+a||0)-(+b||0))>0.5||Number.isNaN(+a)){(bad[n]=bad[n]||[]).push({app:a,mine:b,...ctx})}};
const price=(r,d)=>{let v=r.daily;const L=(r.prices||[]).slice().sort((a,b)=>a.from<b.from?-1:1);if(L.length){for(const p of L)if(p.from<=d)v=p.daily}else if(r.daily2&&r.daily2From&&d>=r.daily2From)v=r.daily2;return v};
function model(r,T){let t=0;const S={};for(let i=0,d=r.from;r.end?d<r.end&&d<=T:d<=T;i++,d=add(d,1)){ // кунма-кун
  const off=(r.offDates||[]).length?r.offDates.includes(d):i%30>=30-(r.offDays===''?2:+r.offDays);const ps=(r.pauses||[]).some(p=>p.from<=d&&(!p.to||p.to>=d));S[d]=off?'off':ps?'pause':'due';if(!off&&!ps)t+=price(r,d)}return{t,S}}
for(let it=0;it<1500;it++){for(const k in D)D[k]={};const T=add('2026-06-01',I(0,300));app.setDay(T);const ds=[];
 const nv=I(1,3),nd=I(1,3);for(let i=0;i<nd;i++)D.drivers['d'+i]={name:'Синов '+'АБВ'[i]};let n=0,k=0;const rents=[];
 for(let v=0;v<nv;v++){D.vehicles['v'+v]={name:'М'+v,plate:'0'+v,price:300000,...(C(.6)?{buyPrice:I(5,20)*1e7,buyDate:add(T,-I(5,400))}:{})};let d=add(T,-I(0,120));
  while(d<=T&&C(.85)){const id='r'+n++,r={vehicle:'v'+v,driver:'d'+I(0,nd-1),from:d,daily:I(2,5)*50000,offDays:P(['',0,2,4])};r.tenant=D.drivers[r.driver].name;
   if(C(.3))r.prices=Array.from({length:I(1,3)},()=>({from:add(d,I(0,60)),daily:I(2,6)*50000}));else if(C(.2)){r.daily2=100000;r.daily2From=add(d,I(5,40))}
   if(r.prices){const s=new Set();r.prices=r.prices.filter(p=>!s.has(p.from)&&s.add(p.from))}
   if(C(.25))r.offDates=[...new Set(Array.from({length:I(1,5)},()=>add(d,I(0,50))))];if(C(.3))r.pauses=Array.from({length:I(1,2)},()=>{const f=add(d,I(0,40));return{from:f,to:C(.2)?'':add(f,I(0,8)),why:P(['Таъмир','Бошқа'])}});
   const len=I(1,70);if(C(.6)){r.end=add(d,len);if(r.end>T)delete r.end}D.rentals[id]=r;rents.push({...r,id});if(!r.end)break;d=r.end}
 }
 for(const r of rents)for(let j=I(0,12);j>0;j--){const a=I(1,20)*50000+(C(.1)?I(1,999):0);D.ops['p'+k]={kind:'in',type:C(.1)?'Депозит':'Автомобиль ижараси',rental:r.id,vehicle:r.vehicle,amount:a,date:add(r.from,I(0,Math.max(0,diff(r.from,T)))),ts:k,...(C(.08)?{void:true}:{})};k++}
 for(let j=I(0,10);j>0;j--)D.ops['x'+k++]={kind:'out',type:P(['Мой','Суғурта','Таъмир']),vehicle:'v'+I(0,nv-1),amount:I(1,40)*25000,date:add(T,-I(0,90)),ts:k,capex:C(.25),...(C(.15)?{payer:'investor'}:{}),...(C(.08)?{void:true}:{})};
 D.investors.i={name:'И',share:P([100,60]),since:add(T,-60),basis:P(['net','gross'])};for(let j=I(0,4);j>0;j--)D.payouts['y'+k++]={investor:'i',amount:I(1,30)*100000,date:add(T,-I(0,60)),ts:k,...(C(.1)?{void:true}:{})};
 const c0=add(T,-I(1,40));if(C(.7))D.settings['cash-1']={amount:I(0,50)*100000,date:c0,time:'12:00',ts:Date.parse(c0+'T12:00:00+05:00')};
 K++;const ctx={it,T};const O=Object.values(D.ops).filter(o=>!o.void),inR=o=>o.kind==='in'&&o.type!=='Депозит',S=a=>a.reduce((s,o)=>s+o.amount,0);let debt=0;const M=makeCalc(D,T);
 for(const r of rents){const m=model(r,T),paid=S(O.filter(o=>o.rental===r.id&&inR(o))),dd=Math.max(0,m.t-paid);debt+=dd;const x={...ctx,r:JSON.stringify(r).slice(0,400)};
  eq('ижара ҳақи (илова)',app.rtotal(r),m.t,x);eq('ижара ҳақи (React)',M.rtotal(r),m.t,x);eq('қарз (илова)',app.rdebt(r),dd,x);eq('қарз (React)',M.rdebt(r),dd,x);
  const st=app.rentDays(r).st;let left=paid;for(const d of Object.keys(m.S)){const want=m.S[d]!=='due'?m.S[d]:left>=price(r,d)?(left-=price(r,d),'paid'):left>0?(left=0,'part'):'due';if((st[d]||'').split(' ')[0]!==want){eq('календар куни',NaN,0,{...x,d,app2:st[d],want});break}}
  if(!r.end){const di=app.dayItem(r),due=m.S[T]==='due'?price(r,T):0;eq('бугунги ҳақ',di.due,due,x);eq('бугун қолди + аввалги = қарз',di.left+di.old,dd,x)}}
 eq('бош саҳифа жами қарз',app.homeData().debt,debt,ctx);eq('React жами қарз',M.totals6().qarz,debt,ctx);const od=app.ownerDay();eq('Тўловлар: қолди+аввалги',od.left+od.oldAll,debt,ctx);
 eq('машиналар қарзи йиғиндиси',Object.keys(D.vehicles).reduce((a,v)=>a+app.carEcon({...D.vehicles[v],id:v}).debt,0),debt,ctx);
 for(const d of [T,add(T,-1)])eq('кунлик тушум',app.cashData(d,d).all.sum,S(O.filter(o=>inR(o)&&o.date===d)),ctx);
 for(const m of [T.slice(0,7),add(T.slice(0,7)+'-01',-1).slice(0,7)]){const mc=app.monCalc(m),L=O.filter(o=>o.date.startsWith(m)&&o.date<=T),inv=o=>o.kind==='out'&&o.payer==='investor',pay=S(Object.values(D.payouts).filter(p=>!p.void&&p.date.startsWith(m)));
  eq('ойлик кирим',mc.inc,S(L.filter(inR)),ctx);eq('ойлик харажат',mc.out,S(L.filter(o=>o.kind==='out'&&!inv(o))),ctx);eq('ойлик қолди',mc.left,S(L.filter(inR))-S(L.filter(o=>o.kind==='out'&&!inv(o)))-pay,ctx);
  eq('машиналар кирими = ойлик',mc.cars.reduce((a,c)=>a+c.inc,0),S(L.filter(inR)),ctx);eq('машиналар харажати',mc.cars.reduce((a,c)=>a+c.out,0),S(L.filter(o=>o.kind==='out'&&!o.capex)),ctx)}
 const hc=app.holdCalc();if(hc){const af=o=>o.date>c0||(o.date===c0&&!o.time&&o.ts>D.settings['cash-1'].ts);eq('Мухаммадалидаги пул',hc.sum,D.settings['cash-1'].amount+S(O.filter(o=>inR(o)&&af(o)))-S(O.filter(o=>o.kind==='out'&&o.payer!=='investor'&&af(o)))-S(Object.values(D.payouts).filter(p=>!p.void&&af(p))),ctx)}
 const iv=D.investors.i,L=O.filter(o=>o.date>=iv.since&&!(o.kind==='out'&&o.payer==='investor')),e=Math.max(0,Math.round((S(L.filter(inR))-(iv.basis==='gross'?0:S(L.filter(o=>o.kind==='out'))))*iv.share/100));eq('инвестор улуши',app.invCalc({...iv,id:'i'}).kept,e-S(Object.values(D.payouts).filter(p=>!p.void)),ctx);
 const dn=Object.keys(D.drivers);for(const d of dn){const RR=rents.filter(r=>r.driver===d),b=app.drvBal({...D.drivers[d],id:d});eq('ҳайдовчи баланси',b.bal,S(O.filter(o=>RR.some(r=>r.id===o.rental)&&inR(o)))-RR.reduce((a,r)=>a+model(r,T).t,0),ctx)}}
console.log('MONEY',K,'та тасодифий автопарк,',N,'та солиштириш');for(const k in bad){console.log('F|',k,bad[k].length,JSON.stringify(bad[k][0]).slice(0,900))}console.log('END');
