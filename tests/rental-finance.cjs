// Run after npm ci in web/. Evaluate the actual calculators without network or real records.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ts=require('../web/node_modules/typescript');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText;
const html=read('index.html');
const script='const $='+html.split('<script>\nconst $=')[1].split('render();(window.RP?RP.ready')[0];
const stub=new Proxy(function(){return stub},{get:(o,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:stub});
const env={Element:class {},history:stub,MutationObserver:stub,requestAnimationFrame(){},Image:stub,document:stub,window:{addEventListener(){},matchMedia:stub},location:{search:'',href:'http://localhost'},navigator:{userAgent:''},matchMedia:stub,localStorage:{getItem:()=>null},sessionStorage:stub,console,URLSearchParams,URL,setTimeout(){},setInterval(){},assert};
const app=vm.runInNewContext(script+'\n;({D,rtotal,rdebt,dayItem,rentDays,drvBal,dPrice,dDays,drvScore,ncForecast,nhTodayRows,setDay:d=>today=d})',env,{timeout:5000});
const {makeCalc,makeRentalRates}=vm.runInNewContext(compile(read('web/src/calc.ts'))+';exports',{exports:{}});
const services=['rp-bot','rp-hook2','rp-mcp'].map(name=>{
  const src=read('supabase/functions/'+name+'/index.ts');
  const start=src.indexOf('const autoOff =');
  const end=src.indexOf('\n',src.indexOf('d2Less(r,',src.indexOf('rtotal0',start)));
  assert(start>=0&&end>start,name);
  const block=src.slice(start,end)+(name==='rp-bot'?'':'\n}');
  return {name,...vm.runInNewContext(compile(block)+';({rtotal,rentPayment})',{})};
});
const {D}=app;
const r={id:'r',vehicle:'v',driver:'d',from:'2026-12-01',daily:100000,offDays:2};
D.rentals.r=r;D.vehicles.v={name:'test'};
app.setDay(r.from);
for(const [op,paid] of [
  [{kind:'in',type:'Депозит'},0],[{kind:'out'},0],[{kind:'in',void:true},0],
  [{kind:'in',amount:40000},40000],[{kind:'in'},100000],[{},100000],[{kind:'in',amount:250000},250000]
]){
  D.ops.a={date:r.from,rental:r.id,amount:100000,...op};
  const debt=Math.max(0,r.daily-paid);
  assert.equal(app.rdebt(r),debt);
  assert.equal(app.drvBal({id:'d',name:'test'}).paid,paid);
  assert.equal(app.dayItem(r).state,app.rentDays(r).st[r.from]);
  assert.equal(app.ncForecast(2).cars,200000-Math.max(0,paid-r.daily));
  assert.equal(makeCalc(D,r.from).rdebt(r),debt);
  for(const s of services)assert.equal(s.rentPayment(D.ops.a),paid>0,s.name);
}
D.ops={};
const date=(d,i)=>new Date(Date.parse(d)+864e5*i).toISOString().slice(0,10);
let checks=0;
function check(lease,t,amount){
  app.setDay(t);
  assert.equal(app.rtotal(lease),amount,'mini '+t);
  env.window.RPR=env.RPR={off:false,rentalRates:makeRentalRates};
  try {assert.equal(app.rtotal(lease),amount,'typed app '+t)}
  finally {delete env.window.RPR;delete env.RPR}
  assert.equal(makeCalc(D,t).rtotal(lease),amount,'react '+t);
  for(const s of services)assert.equal(s.rtotal(lease,t),amount,s.name+' '+t);
  checks++;
}
for(const opts of [{},{offDays:0},{offDays:''},{offDays:4},{offDays:30},
  {daily2:75000,daily2From:'2026-12-30'},
  {daily2:125000,from:'2024-01-31'},
  {offDates:['2026-12-02','2026-12-02','2026-12-29']},
  {pauses:[{from:'2026-12-28',to:'2027-01-01'},{from:'2026-12-31',to:'2027-01-02'}]},
  // v333: ходим киритган нарх рўйхати (арзонлаш, қимматлаш, тартибсиз, эски daily2 билан бирга)
  {prices:[{from:'2027-01-10',daily:150000},{from:'2026-12-20',daily:80000}]},
  {prices:[{from:'2026-12-01',daily:90000}],offDays:4},
  {prices:[{from:'2026-12-15',daily:70000}],daily2:50000,daily2From:'2026-12-05',pauses:[{from:'2026-12-14',to:'2026-12-16'}]},
  {prices:[{from:'2026-12-10',daily:60000}],offDates:['2026-12-09','2026-12-10','2026-12-30']}]){
  const lease={...r,...opts};
  app.setDay(date(lease.from,64));
  const calendar=app.rentDays(lease).st;
  let amount=0;
  for(let i=0;i<65;i++){
    const d=date(lease.from,i);
    const P=(lease.prices||[]).slice().sort((a,b)=>a.from.localeCompare(b.from)),px=P.length?P.filter(p=>p.from<=d).reduce((v,p)=>p.daily,lease.daily):lease.daily2&&d>=(lease.daily2From||'2024-02-29')?lease.daily2:lease.daily;
    if(calendar[d]==='due')amount+=px;
    check(lease,d,amount);
    if(i===28||i===29)check({...lease,end:date(d,1)},date(d,10),amount);
  }
}
check(r,'2026-12-29',2800000);
check(r,'2026-12-30',2800000);
check(r,'2026-12-31',2900000);
check(r,'2026-11-30',0);
check({...r,daily:0,total:456000},r.from,456000);
const fixed={...r,daily:0,total:456000};
assert.equal(app.nhTodayRows({C:[{r:fixed,dd:0,debt:456000}]})[0].off,false);
app.setDay('2026-12-29');
assert.equal(app.nhTodayRows({C:[{r,dd:r.daily,debt:2800000}]})[0].off,true);
console.log('Rental finance:',checks,'dates across 5 calculators and 7 payment scenarios passed (with staff price lists)');

// Compare the application bridge with its original implementation on isolated records.
{
  const metrics=vm.runInNewContext(compile(read('web/src/driver-metrics.ts'))+';exports',{exports:{}});
  const driver={name:'Test',id:'d'};
  const readMetrics=()=>{
    const b=app.drvBal(driver);
    return JSON.stringify([b,app.dPrice(b),app.dDays(b),app.drvScore(driver)]);
  };
  let comparisons=0;
  const snapshot=JSON.stringify(D);
  try {
    for(const k of Object.keys(D))D[k]={};
    D.vehicles.v={name:'Test'};D.drivers.d=driver;
    app.setDay('2027-01-02');
    for(const opts of [{},{end:'2027-01-01'},{daily:250000,prices:[{from:'2027-01-02',daily:350000}]},
      {pauses:[{from:'2026-12-28',to:'2027-01-01'}]},{offDates:['2026-12-30']}]){
      D.rentals.r={...r,...opts};
      for(const amount of [0,110000,5000000])for(const paid of [false,true])for(const damage of [0,200000]){
        D.ops={a:{rental:'r',amount,kind:'in',date:'2027-01-01'},b:{rental:'r',amount:77777,kind:'in',type:'Депозит'}};
        D.fines={a:{driver:'d',paid,payer:'owner',date:'2026-12-25',amount:110000,paidAmount:90000}};
        D.acts={a:{rental:'r',type:'in',damageSum:damage}};
        const original=JSON.stringify(D);
        env.window.RPR=env.RPR={off:true,driverMetrics:metrics,rentalRates:makeRentalRates};
        const expected=readMetrics();
        env.RPR.off=false;
        assert.equal(readMetrics(),expected,'driver totals and rating '+comparisons);
        assert.equal(JSON.stringify(D),original,'metrics cannot write to records');
        comparisons++;
      }
    }
  } finally {
    delete env.window.RPR;delete env.RPR;
    Object.assign(D,JSON.parse(snapshot));
  }
  assert.equal(comparisons,60);
  console.log('Driver calculation parity:',comparisons);
}
