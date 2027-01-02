// Browser motion state and input events; preserve existing runtime paths.
type MotionOrigin={r:DOMRect|undefined;id:string|undefined;driver:boolean;back:boolean;box:DOMRect;url:string};
type MotionFlight={ghost:HTMLImageElement;dest:Element;anim:Animation};
type MotionTap={t:number;x:number;y:number;moved:string;origin:string;settled:boolean};
declare const classic:boolean,page:string,sel:string,dsel:string,vsel:string,doc:string,asel:string,actNew:unknown;
declare function MAINS():string[];
declare function render():void;
declare function renderSoon():void;
interface Window {RPTheme?:{pref?:()=>string};Telegram?:{WebApp?:{isVersionAtLeast?:(v:string)=>boolean;HapticFeedback?:{impactOccurred:(style:string)=>void}}}}
// BEGIN PART motion-style
function rpPal(){try{const v=localStorage.getItem('rp-pal');return ['emerald','sea','clean'].includes(v as string)?v:'emerald'}catch{return 'emerald'}}
// END PART motion-style
// BEGIN PART motion-prefs
function rpModes(){
 const current=window.RPTheme?.pref?.()||'auto';
 return '<section class="c rp-modes"><h2>Кўриниш</h2><button type="button" data-layout="toggle">'+(classic?'Янги кўринишга ўтиш':'Аввалги кўринишга ўтиш')+'</button>'+[['light','Кундуз'],['dark','Тун'],['auto','Тизим']].map(([v,l])=>`<button type="button" aria-pressed="${v===current}" data-rp-mode="${v}">${l}</button>`).join('')+`<div class="rp-pals"><small>Кундузги ранг</small>${[['emerald','🌿 Зумрад'],['sea','🌊 Денгиз'],['clean','☀️ Оқ-тоза']].map(([v,l])=>`<button type="button" aria-pressed="${v===rpPal()}" data-rp-pal="${v}"><i class="pal-${v}"></i>${l}</button>`).join('')}</div><button type="button" data-rp-quiet="1" aria-pressed="${rpReduce()}" ${matchMedia('(prefers-reduced-motion: reduce)').matches?'disabled':''}>Кам ҳаракат · ${rpReduce()?'ёқилган':'ўчиқ'}</button><small class="rp-motion-info">${matchMedia('(prefers-reduced-motion: reduce)').matches?'Телефон созламаси анимацияларни чеклаган.':rpReduce()?'Ўтишларни кўриш учун «Кам ҳаракат»ни ўчиринг.':'Саҳифа ва карточка анимациялари ёқилган.'}</small></section>`;
}
// END PART motion-prefs
// BEGIN PART motion-flight
const rpReduce=()=>document.documentElement.classList.contains('rp-quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let rpSource:MotionOrigin|null=null,rpNavX:number|null=null,rpTrigger='',rpLastNumbers:(string|null)[]=[],rpMotionTimer=0,rpMotionSeq=0;
// v276. Animate the visible surface. Never delay routing, data or focus.
const rpEase='cubic-bezier(.22,.68,.18,1)';
let rpFlight:MotionFlight|null=null,rpBack=false;
const rpPic='img,.k1sav,.rp-thumb,.dk-photo,.dphoto,.cv-img,.k1si,.cv-dav,.cl-dav';
const rpRectVisible=(r:DOMRect|undefined|null):r is DOMRect=>(r&&r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth) as boolean;
function rpStopFlight(){
 const move=rpFlight;rpFlight=null;
 if(move){move.anim.cancel();move.ghost.remove();move.dest.classList.remove('rp-inflight')}
}
function rpRemember(el:HTMLElement|null,back=false){
 if(!el||rpReduce())return;
 const driver=back?el.matches('.dhero'):!!el.dataset.dopen;
 const pic=back?el.querySelector<HTMLImageElement>(driver?'.dphoto':'.cv-img'):el.querySelector<HTMLImageElement>(rpPic);
 const r=pic?.getBoundingClientRect();
 const frame=el.closest('.k1s,.cv-hero,.dhero')||el;
 rpSource={r,id:back?(driver?dsel:vsel):(el.dataset.dopen||el.dataset.vopen),driver,back,box:frame.getBoundingClientRect(),
  url:pic?.tagName==='IMG'&&pic.complete&&pic.naturalWidth?pic.currentSrc:''};
}
function rpReveal(from:MotionOrigin){
 if(rpReduce())return;
 const {driver,back,id,box}=from;
 const hero=document.querySelector(driver?'.dhero':'.cv-hero');
 const key=driver?'dopen':'vopen';
 const target=back?[...document.querySelectorAll<HTMLElement>('#app [data-'+key+']')].find(el=>el.dataset[key]===id&&rpRectVisible(el.getBoundingClientRect())):null;
 const dest=back?target?.querySelector<HTMLImageElement>(rpPic):hero?.querySelector<HTMLImageElement>(driver?'.dphoto':'.cv-img');
 const panel=back?(target?.closest('.k1s')||target):hero;
 const r=dest?.getBoundingClientRect(),a=from.r;
 if(panel&&rpRectVisible(panel.getBoundingClientRect())){
  const p=panel.getBoundingClientRect();
  const dy=rpRectVisible(box)?Math.min(145,Math.max(42,box.top-p.top)):72;
  panel.animate([{opacity:.18,transform:'translateY('+(back?-40:dy)+'px) scale(.86)',borderRadius:'38px'},
   {opacity:1,transform:'translateY(0) scale(1)',borderRadius:getComputedStyle(panel).borderRadius}],{duration:410,easing:rpEase});
 }
 const tiles=back?'.k1tiles>.k1tl':driver?'.dhero~.k1wrap .cv-a,.dhero~.k1wrap .k1c':'.cv-tiles .cv-t,.cv-acts .cv-a';
 [...document.querySelectorAll('#app '+tiles)].slice(0,8).forEach((el,i)=>{
  if(rpRectVisible(el.getBoundingClientRect()))el.animate([{opacity:0,transform:'translateY(36px) scale(.95)'},{opacity:1,transform:'none'}],{delay:65+22*i,duration:305,easing:rpEase,fill:'backwards'});
 });
 if(!dest||!rpRectVisible(r))return;
 const url=from.url||(dest.tagName==='IMG'&&dest.complete&&dest.naturalWidth?dest.currentSrc:'');
 if(!rpRectVisible(a)||!url){
  dest.animate([{transform:'scale(.68) translateY(28px)',opacity:.12},{transform:'scale(1.04)',opacity:1,offset:.76},{transform:'none'}],{duration:390,easing:rpEase});
  return;
 }
 // A separate, inert image keeps the photo out of clipping and sliding ancestors.
 const ghost=document.createElement('img');
 ghost.className='rp-flight';ghost.alt='';ghost.setAttribute('aria-hidden','true');ghost.src=url;
 Object.assign(ghost.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',objectFit:driver?'cover':'contain',borderRadius:driver?'50%':'16px'});
 const dx=a.left-r.left+(a.width-r.width)/2,dy=a.top-r.top+(a.height-r.height)/2;
 const scale=Math.max(.08,Math.min(10,a.width/r.width,a.height/r.height));
 document.body.append(ghost);
 let anim;
 try{
  anim=ghost.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},
    {transform:'translate('+dx*.22+'px,'+(dy*.22-28)+'px) scale('+(scale*.22+.89)+')',offset:.54},
    {transform:'none'}],{duration:440,easing:"cubic-bezier(.28,.55,.28,1)"});
 }catch{ghost.remove();return}
 dest.classList.add('rp-inflight');rpFlight={ghost,dest,anim};
 const finish=()=>{if(rpFlight?.ghost===ghost)rpStopFlight()};
 anim.onfinish=anim.oncancel=finish;
 setTimeout(finish,650);
}
window.addEventListener('scroll',()=>{if(rpFlight&&scrollY>1)rpStopFlight()},{passive:true});
window.addEventListener('resize',rpStopFlight);
document.addEventListener('click',e=>{
 const b=(e.target as HTMLElement).closest?.('button');if(!b||b.disabled)return;
 clearTimeout(rpMotionTimer);rpStopFlight();rpBack=false;rpSource=null;
 rpTrigger=b.dataset.lf?'filter':b.dataset.calmo||b.dataset.calv||b.dataset.rpWeek?'month':b.dataset.goform||b.dataset.openf?'form':'';
 if(b.dataset.vopen||b.dataset.dopen)rpRemember(b);
 if(!rpReduce()&&!b.dataset.rpQuiet)try{const web=window.Telegram?.WebApp;if(web?.isVersionAtLeast?.('6.1'))web.HapticFeedback?.impactOccurred('light')}catch{}
 rpMotionTimer=setTimeout(()=>{rpTrigger='';rpSource=null},500);
},true);
window.addEventListener('popstate',e=>{
 if(!e.state?.s)return;
 rpStopFlight();clearTimeout(rpMotionTimer);rpSource=null;rpBack=true;
 if(vsel||dsel)rpRemember(document.querySelector<HTMLElement>(vsel?'.cv-hero':'.dhero'),true);
 rpMotionTimer=setTimeout(()=>{rpBack=false;rpSource=null},500);
},true);
function rpMotion(){
 const nav=document.querySelector('#nav button.on'),x=nav?.getBoundingClientRect().left;
 const seq=++rpMotionSeq,trigger=rpTrigger,from=rpSource;rpSource=null;rpTrigger='';
 if(rpReduce()||!Element.prototype.animate)return;
 const ease='cubic-bezier(.2,.75,.2,1)',pop=(el:Element|null,d=300)=>el?.animate([{opacity:.45,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:d,easing:ease});
 if(x!=null&&rpNavX!=null&&x!==rpNavX)try{nav!.animate([{transform:'translateX('+(rpNavX-x)+'px)'},{transform:'none'}],{pseudoElement:'::after',duration:290,easing:ease})}catch{}
 if(x!=null)rpNavX=x;
 if(trigger==='month'){
 const cal=document.querySelector('.rp-timeline,.cal-box,.cal-list');
 cal?.animate([{opacity:.15,transform:'translateX(18vw)'},{opacity:1,transform:'none'}],{duration:330,easing:ease})
 }
 if(trigger==='filter'){
  pop(document.querySelector('.k1sw'),380);
  [...document.querySelectorAll('.rp-model')].slice(0,6).forEach((el,i)=>el.parentElement?.animate([{opacity:.55,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,delay:i*16,easing:ease}));
 }
 const numbers=[...document.querySelectorAll('[data-rp-number]')];
 if(numbers.length){numbers.forEach((n,i)=>{if(n.textContent!==rpLastNumbers[i])pop(n)});rpLastNumbers=numbers.map(n=>n.textContent)}
 if(from)requestAnimationFrame(()=>{
  if(seq===rpMotionSeq&&!rpReduce())rpReveal(from);
 });
}
// END PART motion-flight
// BEGIN PART motion-page
let pgLast='',pgDepth=0;
// 3-иш (эга 29.12): экран алмашган заҳоти айнан шу жойга тушган иккинчи босиш янги экрандаги бошқа тугмани босиб юбормасин (0,4 сония, 30 нуқта ичида)
let tapWas:MotionTap|null=null;
window.addEventListener('click',e=>{
 if(!e.isTrusted||(!e.clientX&&!e.clientY))return;
 const key=()=>[page,sel,dsel,vsel,doc,asel,actNew?1:0].join('|'),t=performance.now(),w=tapWas;
 if(w&&((w.moved&&w.moved===key())||(!w.settled&&w.origin!==key()))&&t-w.t<400&&Math.hypot(e.clientX-w.x,e.clientY-w.y)<30){w.t=t;e.preventDefault();e.stopImmediatePropagation();return}
 const k=key(),n:MotionTap=tapWas={t,x:e.clientX,y:e.clientY,moved:'',origin:k,settled:false};setTimeout(()=>{const z=key();n.moved=z!==k?z:'';n.settled=true},0)},true);
function pgAnim(){const k=[page,sel,dsel,vsel,doc,asel,actNew?1:0].join('|');if(k===pgLast)return;const dep=(doc||actNew||asel?2:0)+(sel||dsel||vsel?1:0),M=MAINS(),i0=M.indexOf(pgLast.split('|')[0]),i1=M.indexOf(page);
 const fwd=pgLast===''?null:dep!==pgDepth?dep>pgDepth:(i0>=0&&i1>=0?i1>=i0:true);pgLast=k;pgDepth=dep;if(fwd===null)return;
 const a=document.getElementById('app');if(!a||rpReduce())return;
 a.classList.remove('pg-r','pg-l');
 const backward=rpBack||!fwd;rpBack=false;
 if(rpSource&&(Element.prototype as {animate?:Element["animate"]}).animate)return;
 void a.offsetWidth;a.classList.add(backward?'pg-l':'pg-r')}
// END PART motion-page
// BEGIN PART motion-picker
let pickAt=0,pickWait=false;
const picking=()=>pickAt&&Date.now()-pickAt<120000;
const pickDone=()=>{if(!pickAt)return;pickAt=0;if(pickWait){pickWait=false;setTimeout(render,0)}};
// 29.12 (14-иш): файл ойнаси ёпилгани ҳақида сигнал келмаса, бутун илова 2 дақиқагача қотарди. Энди эга саҳифани ўзи босса ёки орқага қайтса, кутиш тугайди. Фақат фондаги қайта чизиш кутади.
document.addEventListener('click',e=>{const t=e.target as HTMLInputElement|null;if(t&&t.matches&&t.matches('input[type=file]')){pickAt=Date.now();return}
 if(pickAt&&!(t&&t.closest&&t.closest('#camov,label'))){pickAt=0;if(pickWait){pickWait=false;renderSoon()}}},true);
window.addEventListener('popstate',()=>{pickAt=0;pickWait=false},true);
document.addEventListener('change',e=>{const t=e.target as HTMLInputElement|null;if(t&&t.type==='file')setTimeout(pickDone,0)},true);
document.addEventListener('cancel',e=>{const t=e.target as HTMLInputElement|null;if(t&&t.type==='file')pickDone()},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pickAt)setTimeout(()=>{if(pickAt&&Date.now()-pickAt>4000)pickDone()},4000)});
// END PART motion-picker
