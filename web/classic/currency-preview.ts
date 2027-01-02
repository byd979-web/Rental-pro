
type PurchaseQuote={r:number;date:string};
type PurchaseFields={buyUsd:HTMLInputElement;buyPrice:HTMLInputElement;buyDate:HTMLInputElement;usdRate:HTMLInputElement;amount:HTMLInputElement;date:HTMLInputElement;contract?:HTMLInputElement;cur?:HTMLInputElement};
type PurchaseForm=HTMLFormElement&{readonly elements:HTMLFormControlsCollection&PurchaseFields};
type PurchaseRateOp={date:string;usd?:number|string;usdRate?:number|string;amount:number;payCur?:string};
declare const D:{settings:Record<string,{rate?:number;auto?:boolean}>;vehicles:Record<string,{buyDate?:string;buyUsd?:number|string;buyPrice?:number|string}>;ops:Record<string,PurchaseRateOp>};
declare const today:string,vsel:string,edit:unknown,fix:string;
declare const RPDB:{sb:{auth:{getSession():Promise<{data:{session:{access_token:string}|null}}>}}};
declare const RP_CONFIG:{url:string;key:string};interface Window{RPDB?:typeof RPDB;RP_CONFIG?:typeof RP_CONFIG}
declare function num(n:number):string;declare function fdt(d:string):string;
declare function RATES():Record<string,number>;declare function rate(d:string):number;
declare function save(k:string,id:string,data:{rate:number;date:string;auto:boolean}):Promise<unknown>;declare function render():void;
declare function aptIn(o:PurchaseRateOp):boolean;declare function aptAuto(f:PurchaseForm):void;declare function aptC(o:{amount:number;usdRate:number}):number;declare function usdT(n:number):string;
// BEGIN PART purchase-rate-preview
const askedRates=new Set<string>();
// 9-иш: харид кунидаги Марказий банк курси. Сервердаги rp-rate орқали олинади (браузер cbu.uz га тўғридан-тўғри кира олмаслиги мумкин).
// Ҳеч нарса сақланмайди: касса ва кунлик курсларга тегмайди.
const purchaseQuotes=new Map<string,Promise<PurchaseQuote|null>>();
function purchaseDay(d:string){
 return /^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=today&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
}
async function purchaseQuote(day:string){
 if(!purchaseDay(day))return null;
 const own=+D.settings['rate-'+day]?.rate!;if(own>0)return {r:own,date:day};
 if(!purchaseQuotes.has(day)){
  const pending=(async()=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
   try{
    const{data:{session}}=await RPDB.sb.auth.getSession();if(!session)return null;
    const res=await fetch(RP_CONFIG.url+'/functions/v1/rp-rate',{method:'POST',signal:controller.signal,headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({dates:[day]})});
    if(!res.ok)return null;
    const r=+(await res.json())?.rates?.[day];
    return r>0&&Number.isFinite(r)?{r,date:day}:null;
   }catch{return null}finally{clearTimeout(timer)}
  })();
  purchaseQuotes.set(day,pending);
  pending.then(q=>{if(!q)purchaseQuotes.delete(day)});
 }
 return purchaseQuotes.get(day);
}
const purchaseFmt=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:2});
function purchaseShow(el:Element,amount:string,sub:string){
 const big=document.createElement('strong'),small=document.createElement('small');
 big.textContent=amount;small.textContent=sub;small.style.display='block';
 el.replaceChildren(big,small);
}
async function purchaseInput(f:PurchaseForm,manual=true){
 const {buyUsd:u,buyPrice:s,buyDate:d}=f.elements,info=f.querySelector('[data-buy-preview]');
 if(!info||!u||!s||!d)return;
 const stamp=String((+f.dataset.fxSeq!||0)+1);f.dataset.fxSeq=stamp;
 const day=d.value,amount=+u.value;
 if(s.dataset.derived&&s.value===s.dataset.derived){s.value="";manual=true}
 delete s.dataset.derived;delete s.dataset.buyRate;
 info.textContent='';
 if(!(amount>0))return;
 const line=(msg:string)=>purchaseShow(info,'$ '+purchaseFmt(amount),msg);
 if(!purchaseDay(day))return line('Харид санасини текширинг');
 line('Марказий банк курси олинмоқда…');
 const q=await purchaseQuote(day);
 if(!f.isConnected||stamp!==f.dataset.fxSeq||day!==d.value||amount!==+u.value)return;
 if(!q)return line('Курс олинмади. Санани текширинг ёки қайта урининг.');
 const sum=Math.round(amount*q.r);
 if(!Number.isSafeInteger(sum)||sum<=0)return line('Суммани текширинг');
 if(!s.value&&manual){s.value=String(sum);s.dataset.derived=s.value;s.dataset.buyRate=String(q.r)}
 line(num(sum)+' сўм · МБ '+fdt(q.date)+' · '+purchaseFmt(q.r)+(+s.value!==sum?' · Киритилган сумма сақланади':''));
}
document.addEventListener('input',e=>{
 const t=e.target as HTMLInputElement,f=t.form as PurchaseForm|null;
 if(f?.dataset.k!=='vehicles')return;
 if(t.name==='buyPrice'){delete t.dataset.derived;delete t.dataset.buyRate}
 if(['buyDate','buyUsd','buyPrice'].includes(t.name))purchaseInput(f);
});
async function purchasePanel(){
 const f=document.querySelector<PurchaseForm>('#app form[data-k="vehicles"]');
 if(f&&f.elements.buyUsd?.value)purchaseInput(f,!edit);
 const v=vsel&&D.vehicles[vsel],el=document.querySelector('#app [data-cv-purchase-amount]')||document.querySelector('#app [data-keep="cost"] .cv-cost-b .row > div:last-child');
 if(!v||!el||!(+v.buyUsd!>0||+v.buyPrice!>0))return;
 const dollars=+v.buyUsd!>0?'$ '+purchaseFmt(+v.buyUsd!):'',saved=+v.buyPrice!>0?num(+v.buyPrice!)+' сўм':'';
 const show=(msg:string)=>purchaseShow(el,dollars||saved,[dollars?saved:'',msg].filter(Boolean).join(' · '));
 show(purchaseDay(v.buyDate!)?'МБ курси…':'Харид санаси керак');
 if(!purchaseDay(v.buyDate!))return;
 const q=await purchaseQuote(v.buyDate!);
 if(!el.isConnected)return;
 if(!q)return show('МБ курси топилмади');
 const sum=Math.round(+v.buyUsd!*q.r);
 purchaseShow(el,dollars||'≈ $ '+purchaseFmt(+v.buyPrice!/q.r),
  (saved||num(sum)+' сўм')+' · МБ '+fdt(q.date)+' · '+purchaseFmt(q.r)+(dollars&&saved&&sum!==+v.buyPrice!?' · МБ бўйича '+num(sum)+' сўм':''));
}
// END PART purchase-rate-preview
// BEGIN PART apartment-rate-preview
async function ensureRates(dates:string[]){
 const need=[...new Set(dates)].filter(d=>d&&d<=today&&!D.settings['rate-'+d]?.auto&&!(D.settings['rate-'+d]&&+D.settings['rate-'+d].rate!>0)&&!askedRates.has(d)).slice(0,31);
 if(!need.length||!window.RPDB||!window.RP_CONFIG)return;
 need.forEach(d=>askedRates.add(d));
 try{
  const{data:{session}}=await RPDB.sb.auth.getSession();if(!session)return;
  const r=await fetch(RP_CONFIG.url+'/functions/v1/rp-rate',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({dates:need})});
  if(!r.ok)return;const{rates}=await r.json() as {rates:Record<string,number>};let n=0;
  for(const[d,v]of Object.entries(rates||{})){await save('settings','rate-'+d,{rate:v,date:d,auto:true});n++}
  if(n&&!document.activeElement?.closest('form'))render();
 }catch(e){console.warn('rate',e)}
}
const usdOf=(o:PurchaseRateOp)=>{const r=o.usd?+o.usdRate!:(RATES()[o.date]||+o.usdRate!||rate(o.date));return r>0?{r,v:o.usd?+o.usd:o.amount/r}:null};
// v300: квартира тўловида курс катаги ўзи тўлади (Марказий банк, тўлов куни), уни ўзгартирса бўлади; остида неча доллар бўлгани кўринади.
async function aptRate(f:PurchaseForm,ev:string){
 const R=f.elements.usdRate,A=f.elements.amount,dt=f.elements.date,fx=f.dataset.k==='fix',o=fx?D.ops[fix]:null;if(!R||!A||!dt)return;
 if(ev==='usdRate')delete R.dataset.auto;
 const apt=fx?!!o&&aptIn(o):!!f.elements.contract?.value;let h=f.querySelector('.apt-usd');
 if(!apt){if(R.dataset.auto){R.value='';delete R.dataset.auto}h?.remove();return}
 if(dt.value&&(R.dataset.auto?R.dataset.auto!==dt.value:!R.value||fx&&ev==='date')){const d=dt.value;await ensureRates([d]);if(!f.isConnected||dt.value!==d||f.elements.usdRate!==R)return;const r=RATES()[d];if(r>0){R.value=r as unknown as string;R.dataset.auto=d}else if(R.dataset.auto){R.value='';delete R.dataset.auto}}
 if(f.classList.contains('apt-pay'))aptAuto(f);
 h=f.querySelector('.apt-usd');if(!h){h=document.createElement('small');h.className='apt-usd';h.setAttribute('role','status');R.closest('label')!.after(h)}
 const a=+A.value,r=+R.value,us=fx?o!.payCur==='USD':f.elements.cur?.value==='USD';
 h.textContent=us?(a>0?usdT(a)+' ҳисобга ёзилади':''):!(r>0)?'Курсни ёзинг, акс ҳолда долларга ўтмайди':a>0?num(a)+' сўм ÷ '+r.toLocaleString('ru-RU')+' = '+usdT(aptC({amount:a,usdRate:r})/100)+(R.dataset.auto?' · Марказий банк курси':' · курс қўлда'):'1 $ = '+r.toLocaleString('ru-RU')+' сўм';
}
for(const ev of['input','change'])document.addEventListener(ev,e=>{const t=e.target as HTMLInputElement,f=t&&t.form as PurchaseForm|null;if(f&&['in','fix'].includes(f.dataset.k!)&&['contract','date','amount','usdRate','cur'].includes(t.name))aptRate(f,t.name)});
// END PART apartment-rate-preview