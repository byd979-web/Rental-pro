
type SwipeDriver={id:string;name?:string;void?:boolean};
type SwipeVehicle={id:string;name?:string;plate?:string;void?:boolean};
type SwipeRent={id:string;vehicle:string;from:string;void?:boolean};
type SwipeGesture={x:number;y:number;dx:number;dy:number;at:number;on:boolean;id:string;n:number;k:string;from:string;off?:()=>void};
type SwipeReact={has:(k:string)=>boolean;mount:(name:string,el:HTMLElement,p:unknown)=>boolean;unmount:(el:HTMLElement)=>void};
declare const RPR:SwipeReact;
interface Window{RPR?:SwipeReact|null;_subBusy?:boolean;navSame?:boolean}
declare let vsel:string,dsel:string,sel:string,doc:string,page:string,asel:string,actNew:unknown,edit:unknown,fix:string,armed:string,dnEdit:string,CVT:{R:SwipeRent[];v:SwipeVehicle}|null;
declare const D:{drivers:Record<string,SwipeDriver>;vehicles:Record<string,SwipeVehicle>},CARF:string[],CHN:Record<string,{d:unknown}>,RPRP:{cartop:()=>unknown};
declare function drvSort(L:SwipeDriver[]):{d:SwipeDriver;b:{R:SwipeRent[]}}[];
declare function drvLF():SwipeDriver[];declare function drvRowsH(L:SwipeDriver[]):string;
declare function assignedNow(r:SwipeRent):boolean;declare function dPicI(d:SwipeDriver):{src:string}|null;declare function vPicI(id:string):{src:string}|null;
declare function drvBlack(d:SwipeDriver):unknown;declare function dIni(d:SwipeDriver):string;declare function esc(s:unknown):string;
declare function search():string;declare function drvBar():string;declare function driverRootData(L:SwipeDriver[]):unknown;declare function formR(k:string,t:string,fields:unknown):string;declare function DFX():unknown;
declare function list(t:'drivers'):SwipeDriver[];declare function carSort():SwipeVehicle[];declare function driver():string;declare function carView():string;
declare function $(s:string):HTMLElement|null;declare function cvCompactOn():boolean;declare function picking():boolean;declare function rpBuild(draw:()=>string):string;
declare function cvActsData(r:SwipeRent|null,v:SwipeVehicle):Record<string,unknown>;declare function plateify(el:HTMLElement):void;declare function e3dDom(el:HTMLElement):void;
declare function render():void;declare function rpReduce():boolean;
// BEGIN PART fallback-driver-list-cards
function drvListScreen(L:SwipeDriver[]){return window.RPR&&RPR.has('drvlist')?'<div data-rpr="drvlist" style="display:contents"></div>':drvRowsH(L)}
function driverCards(L:SwipeDriver[]){
 const slides=drvSort(L).map(({d,b})=>{
  const cur=b.R.filter(assignedNow).sort((x,y)=>y.from.localeCompare(x.from))[0];
  const v=cur&&D.vehicles[cur.vehicle],car=v&&!v.void?v:null,photo=dPicI(d),pic=car&&vPicI(cur.vehicle),black=drvBlack(d);
  return `<article class="k1s dk-card">
   <button type="button" class="dk-person" data-dopen="${esc(d.id)}">
    <span class="k1sh"><span class="k1sst ${black?'fix':cur?'rent':''}">${black?'Қора рўйхат':cur?'● Фаол':'Фаол эмас'}</span><span class="dk-go">Профиль ›</span></span>
    ${photo?'<img class="dk-photo" alt="" loading="lazy" src="'+esc(photo.src)+'">':'<span class="dk-photo dk-ini">'+esc(dIni(d))+'</span>'}
    <strong>${esc(d.name||'Ҳайдовчи')}</strong>
   </button>
   ${car?`<button type="button" data-vopen="${esc(cur.vehicle)}" class="dk-car">
    ${pic?'<img src="'+esc(pic.src)+'" alt="" loading="lazy">':'<span aria-hidden="true">🚗</span>'}
    <span><b>${esc(car.name||'Автомобиль')}</b><small>${esc(car.plate||'Рақамсиз')}</small></span><b>›</b>
   </button>`:'<div class="dk-empty">'+(cur?'Автомобиль топилмади':'Фаол ижара йўқ')+'</div>'}
  </article>`;
 });
 return slides.length?'<div class="k1sw dk-sw" data-k1sw aria-label="Ҳайдовчилар">'+slides.join('')+'</div>'+(slides.length>1?'<div class="k1dots dk-dots">'+slides.map((_,i)=>'<i class="'+(i?'':'on')+'"></i>').join('')+'</div>':''):'';
}
function driverActions(){
 const items=[['t-gr','➕','Ҳайдовчи қўшиш','data-goform','drivers:drivers'],['t-bl','🔑','Ижарага бериш','data-goform','vehicles:rentals'],['t-te','💳','Тўловлар','data-p','money'],['t-am','📅','Календар','data-p','calendar'],['t-pu','📄','Ҳужжатлар','data-p','files'],['t-re','🚨','Жарималар','data-p','fines'],['t-or','📅','Муддатлар','data-p','remind'],['t-gy','🚗','Машиналар','data-p','vehicles']];
 return '<div class="k1tiles">'+items.map(([color,icon,label,key,value])=>`<button type="button" class="k1tl ${color}" ${key}="${value}"><span>${icon}</span><b>${label}</b></button>`).join('')+'</div>';
}
function driverRootH(L:SwipeDriver[]){return '<h1>Ҳайдовчилар</h1>'+search()+drvBar()+driverCards(L)+driverActions()}
// END PART fallback-driver-list-cards
// BEGIN PART fallback-driver-list-page
function driverRoot(L:SwipeDriver[]){if(window.RPR?.has('driverRoot')){CHN.driverRoot={d:driverRootData(L)};return '<div data-rpr="driverRoot" style="display:contents"></div>'}return driverRootH(L)}
function drivers(){
 const L=drvLF();
 return `${driverRoot(L)}<div class="two">${formR('drivers','Янги ҳайдовчи',DFX())}${`<section class="c">${window.RPR?.has('driverListHeading')?'<div data-rpr="driverListHeading" data-count="'+L.length+'" style="display:contents"></div>':'<h2>Рўйхат ('+L.length+')</h2>'}${drvListScreen(L)}</section>`}</div>`;
}
// END PART fallback-driver-list-page
// BEGIN PART card-swipe-navigation
const DSO:Record<string,string[]|null>={d:null,v:null};let dsT:SwipeGesture|null=null,dsEnd:(()=>void)|null=null;
const DSG=16; // икки карточка ораси, px
const DSK:Record<string,{coll:'drivers'|'vehicles';draw:()=>string;top:string;all:()=>string[]}>={d:{coll:'drivers',draw:()=>driver(),top:'.dhero,.kc,.k1wrap',all:()=>drvSort(list('drivers').filter(d=>!d.void)).map(x=>x.d.id)},
 v:{coll:'vehicles',draw:()=>carView(),top:'.k1wrap',all:()=>carSort().map(v=>v.id)}};
// Қайси карточка очиқ: 'd' ҳайдовчи, 'v' машина, '' бошқа саҳифа
const dsKind=()=>doc||asel||actNew||edit?'':vsel?(['vehicles','carlist'].includes(page)&&D.vehicles[vsel]?'v':''):page==='drivers'&&dsel&&D.drivers[dsel]?'d':'';
const dsId=()=>vsel||dsel;
const dsSet=(k:string,id:string)=>{if(k==='v')vsel=id;else dsel=id};
function dsFrom(k:string){ // карточка очилишидан олдин рўйхат тартибини эслаб қолади
 if(dsel||vsel||sel||doc||actNew||asel)return null;
 const ids=(a:string)=>[...new Set([...document.querySelectorAll('#app ['+a+']')].map(b=>b.getAttribute(a)!))];
 if(k==='v')return page==='vehicles'?CARF:page==='carlist'?ids('data-vopen2'):null;
 return page==='drivers'?drvSort(drvLF()).map(x=>x.d.id):page==='hs_drv'?ids('data-dopen'):null
}
function dsIds(k=dsKind()){
 const id=dsId(),K=DSK[k];if(!K)return [];
 if(!DSO[k]||!DSO[k]!.includes(id))DSO[k]=K.all();
 return DSO[k]!.filter(x=>x===id||D[K.coll][x]&&!D[K.coll][x].void)
}
const dsNext=(n:number)=>{const L=dsIds(),i=L.indexOf(dsId());return i<0?'':L[i+n]||''};
// Ёнга айланадиган жой (плиткалар қатори, календар жадвали) ва ёзилаётган форма устида суриш карточкани алмаштирмайди
function dsSkip(t:HTMLElement){
 if(!t.closest||!t.closest('#app')||t.closest('.cxs,.fsh')||t.closest('input,textarea,select,iframe,canvas'))return true;
 if(vsel&&cvCompactOn()&&t.closest('#cvcal .cal'))return true; // calendar owns its horizontal touch gesture
 for(let e:HTMLElement|null=t;e&&e.id!=='app';e=e.parentElement)if(e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;
 return [...document.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('#app form input,#app form textarea')].some(e=>e===document.activeElement||!/^(hidden|file|checkbox|radio|submit|button)$/.test(e.type)&&e.value!==e.defaultValue)
}
// v312: ёзилаётган ёки ҳали сақланмаган форма борми? Бўлса, янги версия чиққанда илова кутиб туради, қайта юкланмайди.
function formBusy(){return !!(picking()||window._subBusy||document.activeElement?.matches?.('input,textarea,select')||[...document.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('input,textarea')].some(e=>e.type==='file'?(e as HTMLInputElement).files!.length:!/^(hidden|checkbox|radio|submit|button)$/.test(e.type)&&e.value!==e.defaultValue))}
// Қўшни карточканинг юқори қисми: ўша driver() ёки carView() чизади, React'сиз; тўлиғи бармоқ қўйиб юборилганда render() билан очилади
function dsPane(id:string,n:number){
 const app=$('#app')!,k=dsKind(),K=DSK[k],was=dsId(),R=window.RPR,cv=CVT,box=document.createElement('div'),tpl=document.createElement('template');
 let compactPreview=false;
 try{dsSet(k,id);window.RPR=null;tpl.innerHTML=rpBuild(K.draw);
  // The neighboring car must display the same top as its final React card.
  window.RPR=R;
  if(k==='v'&&cvCompactOn()&&CVT){const w=tpl.content.querySelector('.cv'),hero=w?.querySelector(':scope>.cv-hero'),tiles=w?.querySelector(':scope>.cv-tiles'),acts=w?.querySelector(':scope>.cv-acts');
   const staticReact=(name:string,props:unknown)=>{const h=document.createElement('div');try{if(!R!.mount(name,h,props))throw Error(name);return [...h.childNodes].map(e=>e.cloneNode(true))}finally{R!.unmount(h)}};
   if(hero&&tiles&&acts){const top=staticReact('cartop',RPRP.cartop()),actions=staticReact('cvacts',{...cvActsData(CVT.R.find(assignedNow)||null,CVT.v),compact:true});hero.replaceWith(...top);tiles.remove();acts.replaceWith(...actions);const keep=w!.querySelector(':scope>.cv-acts');while(keep?.nextSibling)keep.nextSibling.remove();compactPreview=true}
  }
 }catch(e){console.error(e)}finally{dsSet(k,was);window.RPR=R;CVT=cv}
 if(k==='v'){if(!compactPreview){const w=tpl.content.querySelector('.cv'),m=w&&w.querySelector(':scope>'+K.top);while(m&&m.nextSibling)m.nextSibling.remove()}}
 else for(const e of [...tpl.content.children])if(!e.matches(K.top))e.remove();
 box.append(tpl.content);
 box.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 try{plateify(box);e3dDom(box)}catch(e){console.error(e)}
 box.className='ds-pane';box.inert=true;box.setAttribute('aria-hidden','true');
 const r=app.getBoundingClientRect();box.style.top=scrollY+'px';box.style.left=n*(r.width+DSG)+'px';box.style.width=r.width+'px';
 app.append(box)
}
const dsMove=(x:number,ms:number)=>{const s=$('#app')!.style;s.transition=ms?'transform '+ms+'ms cubic-bezier(.22,.68,.18,1)':'none';s.transform=x?'translateX('+x+'px)':ms?'translateX(0)':'none'};
function dsClear(){const a=$('#app')!;a.style.transition=a.style.transform='';a.querySelectorAll('.ds-pane').forEach(e=>e.remove());document.documentElement.classList.remove('ds-on')}
function dsGo(k:string,id:string){ // орқага қайтиш ҳамма кўрилган карточкадан эмас, тўғри рўйхатга олиб боради (nav.js: navSame)
 dsSet(k,id);fix=armed='';dnEdit='';window.navSame=true;try{render()}finally{window.navSame=false}
 dsClear();$('#app')!.classList.remove('pg-r','pg-l');scrollTo(0,0)
}
function dsSettle(k:string,id:string,x:number){
 const done=()=>{if(dsEnd!==done)return;clearTimeout(tm);dsEnd=null;if(id&&dsKind()===k&&D[DSK[k].coll][id])dsGo(k,id);else dsClear()};
 const ms=rpReduce()?0:200,tm=setTimeout(done,ms);dsEnd=done;if(ms)dsMove(x,ms)
}
document.addEventListener('touchstart',e=>{
 if(dsT){dsT.off!();dsT=null;dsClear();return} // иккинчи бармоқ: масштаб
 if(e.touches.length!==1||!dsKind()||picking())return;
 const el=e.target as HTMLElement,t=e.touches[0];if(t.clientX<20||document.querySelector('.zoomov')||dsSkip(el))return;
 if(dsEnd)dsEnd(); // тез-тез сурилса аввалгиси дарров тугайди
 const g:SwipeGesture=dsT={x:t.clientX,y:t.clientY,dx:0,dy:0,at:Date.now(),on:false,id:'',n:0,k:dsKind(),from:dsId()};
 const move=(ev:TouchEvent)=>{
  if(dsT!==g||ev.touches.length!==1)return;const p=ev.touches[0];g.dx=p.clientX-g.x;g.dy=p.clientY-g.y;
  if(!g.on){if(Math.abs(g.dx)<10&&Math.abs(g.dy)<10)return;if(Math.abs(g.dx)<Math.abs(g.dy)*1.3){stop();dsT=null;return}g.on=true;document.documentElement.classList.add('ds-on')}
  if(dsKind()!==g.k||dsId()!==g.from){stop();dsT=null;dsClear();return}
  const n=g.dx<0?1:-1;if(n!==g.n||g.id&&!document.querySelector('.ds-pane')){g.n=n;g.id=dsNext(n);document.querySelectorAll('.ds-pane').forEach(b=>b.remove());if(g.id)dsPane(g.id,n)}
  dsMove(g.id?g.dx:g.dx*.25,0)
 };
 const up=()=>{
  stop();if(dsT!==g)return;dsT=null;if(!g.on)return;
  const w=$('#app')!.getBoundingClientRect().width+DSG,a=Math.abs(g.dx),ok=g.id&&dsKind()===g.k&&dsId()===g.from&&(a>w*.25||a>35&&Date.now()-g.at<300);
  dsSettle(g.k,ok?g.id:'',ok?-g.n*w:0)
 };
 // Тингловчилар бармоқ теккан элементда: саҳифа қайта чизилса ҳам ҳаракат йўқолмайди
 const stop=g.off=()=>{el.removeEventListener('touchmove',move);el.removeEventListener('touchend',up);el.removeEventListener('touchcancel',up)};
 el.addEventListener('touchmove',move,{passive:true});el.addEventListener('touchend',up,{passive:true});el.addEventListener('touchcancel',up,{passive:true});
},{passive:true});
// END PART card-swipe-navigation