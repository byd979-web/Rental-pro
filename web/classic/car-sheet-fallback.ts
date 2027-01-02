
type CarSheetV={id:string;name?:string;plate?:string;void?:boolean};
type CarSheetR={id:string;vehicle:string;tenant?:string;void?:boolean};
type CarSheetDeadline={l:string;n:number};
declare const D:{vehicles:Record<string,CarSheetV>},vsel:string,doc:string,CAL_UNUSED:unknown,calS:unknown,dsel:string,fix:unknown,edit:{k:string}|null;
declare let FSH:string,FSQ:string;
declare const RPR:{has(k:string):boolean;mount(k:string,el:HTMLElement,data:unknown):boolean;unmount(el:HTMLElement):void};
interface Window{RPR?:typeof RPR}
declare const OPEN:Record<string,boolean>,rpEase:string;
declare function $(s:string):HTMLElement|null;declare function esc(v:unknown):string;declare function num(v:number):string;declare function vname(id:string):string;
declare function list(t:'rentals'):CarSheetR[];declare function list(t:'fines'):{void?:boolean;vehicle?:string}[];
declare function assignedNow(r:CarSheetR):boolean;declare function fileList(k:string):unknown[];
declare function oilCardReadout(v:CarSheetV):{value:string;status:string;lastDate:string;lastKm:string;lastCost:string};
declare function row(t:string,s:string,h:string):string;declare function rpReduce():boolean;
declare function cvGpsStreet():unknown;declare function remOf(k:string,id:string):CarSheetDeadline[];
declare function ops():{vehicle?:string;kind:string}[];declare function hist(id:string):unknown[];
declare function carEcon(v:CarSheetV):{occ:number};declare function carProfData(v:CarSheetV):{e:{cost:number;left:number};leftM:number;net:number};declare function gTodayKm(v:CarSheetV):number|null|undefined;
declare function permitsOf(k:string,id:string):{kind:string;until?:string}[];declare function pkL(k:string):string;declare function dleft(d:string):number;
declare function remSub(a:CarSheetDeadline[]):string;declare function remSoon(a:CarSheetDeadline[]):CarSheetDeadline[];declare function fsDraw(k:string):void;
// BEGIN PART car-sheet-navigation
const SECT_V=[['docs','📁','Ҳужжатлар','t-am'],['ex','🔧','Харажатлар','t-co'],['buy','💰','Сотиб олиш','t-gr'],['prof','📈','Соф фойда','t-te'],['gps','🛰','GPS','t-bl'],['rents','🚗','Ижаралар','t-pi'],['hist','📜','Тарих','t-pu'],['set','⚙️','Созламалар','t-gy']];
let SECT:Record<string,string>={v:'',d:''};
let CVP:{id:string;key:string;back:{key:string;y:number}[];y:number}={id:'',key:'',back:[],y:0},CVDAY='';
const cvCompactOn=()=>!!(window.RPR&&RPR.has('carpanel')&&!/[?&]carcard=0\b/.test(location.search));
const CVLABEL:Record<string,string>={rent:'Жорий ижара маълумотлари',control:'Муддатлар ва назорат',docs:'Ҳужжатлар',finance:'Молия',buy:'Сотиб олиш тафсилотлари',history:'Тарих ва ижаралар',set:'Созламалар',ex:'Харажатлар ва сервис',gps:'GPS ва пробег',oil:'Мой алмаштириш',calendar:'Машина календари',fines:'Жарималар'};
function cvPanelEl(key=CVP.key){return [...document.querySelectorAll<HTMLElement>('#app>.rp-cv-group')].find(x=>x.dataset.cvGroup===key)}
function cvPre(){if(CVDAY&&!CVDAY.startsWith(String(vsel)+'|'))CVDAY='';if(CVP.id!==vsel||!cvCompactOn()||doc){CVP={id:'',key:'',back:[],y:0};return}const b=cvPanelEl()?.querySelector('.cxs-b');if(b&&!cvPanelEl()!.hidden)CVP.y=b.scrollTop}
function cvPanelDraw(anim=false){if(!CVP.key||CVP.id!==vsel)return;const active=cvPanelEl();if(!active){CVP={id:'',key:'',back:[],y:0};return}
 document.querySelectorAll<HTMLElement>('#app>.rp-cv-group').forEach(x=>{x.hidden=x!==active||(CVP.key==='calendar'&&!!calS);x.classList.remove('in','out')});
 // All pre-existing controls are retained; open only the principal block of this group.
 const main=({rent:'#cvrent',ex:'#exdet',gps:'#cvgps',finance:'[data-keep="cost"]',buy:'[data-keep="buy"]',history:'[data-keep="hist"]',set:'[data-keep="set"]'} as Record<string,string>)[CVP.key];const dt=main&&active.querySelector<HTMLDetailsElement>(main);if(dt&&dt.tagName==='DETAILS')dt.open=true;
 document.documentElement.classList.add('cs-on');const b=active.querySelector('.cxs-b');if(b)b.scrollTop=CVP.y||0;if(CVP.key==='gps')cvGpsStreet();
 if(anim&&!rpReduce()){active.classList.add('in');setTimeout(()=>active.classList.remove('in'),300)}
}
function cvPanelOpen(key:string,to='',push=true){if(!cvCompactOn()||!vsel||!cvPanelEl(key))return false;if(CVP.id!==vsel)CVP={id:vsel,key:'',back:[],y:0};
 if(CVP.key!==key){if(push&&CVP.key)CVP.back.push({key:CVP.key,y:cvPanelEl()?.querySelector('.cxs-b')?.scrollTop||0});CVP.key=key;CVP.y=0}
 cvPanelDraw(true);if(to){const e=document.getElementById(to);if(e&&cvPanelEl()?.contains(e)){const dt=e.closest('details');if(dt)dt.open=true;e.scrollIntoView({block:'start',behavior:'auto'})}}return true}
function cvPanelClose(all=false){const active=cvPanelEl();if(!active)return false;if(!all&&CVP.back.length){const b=CVP.back.pop()!;CVP.key=b.key;CVP.y=b.y;cvPanelDraw();return true}
 CVP={id:'',key:'',back:[],y:0};active.hidden=true;if(!calS&&!FSH)document.documentElement.classList.remove('cs-on');return true}
function cvPanels(cv:HTMLElement){
 const app=$('#app')!,v={...D.vehicles[vsel],id:vsel},I=secInfo('v'),c=list('rentals').find(r=>r.vehicle===vsel&&assignedNow(r)),n=fileList('v:'+vsel).length;
 const groups:Record<string,HTMLDivElement>={};for(const key of Object.keys(CVLABEL)){const g=document.createElement('div');g.className='cxs rp-cv-group';g.dataset.cvGroup=key;g.hidden=true;g.innerHTML='<button type="button" class="cxs-bg" data-cv-close="1" aria-label="Ёпиш"></button><div class="cxs-p" role="dialog" aria-modal="true" aria-label="'+esc(CVLABEL[key])+'"><div class="cxs-t"><b>'+esc(CVLABEL[key])+'<small>'+esc(v.name||vname(vsel))+'</small></b><button type="button" data-cv-close="1" aria-label="Ойнани ёпиш">✕</button></div><div class="cxs-b"></div></div>';groups[key]=g;app.append(g)}
 const add=(key:string,node:Element|null|undefined)=>{if(node)groups[key].querySelector('.cxs-b')!.append(node)};
 const main=[...cv.children] as HTMLElement[],inner=cv.querySelector(':scope>.two');
 const section=(node:HTMLElement)=>node.dataset.rpr&&node.firstElementChild?node.firstElementChild as HTMLElement:node;
 for(const node of main){if(node===inner)continue;const e=section(node),k=secOf(e,'v');
  if(e.classList.contains('rp-quick')||e.id==='cvrent'||e.id==='cvdep'||e.classList.contains('cv-h'))add('rent',node);
  else if(e.classList.contains('k1wrap')||e.id==='cvdocs')add('control',node);
  else if(e.id==='cvfines')add('fines',node);
  else if(k==='ex')add('ex',node);
  else if(k==='buy'||k==='prof'||e.querySelector(':scope>[data-p="investors"]'))add('finance',node);
  else if(k==='docs')add('docs',node);
 }
 if(inner){for(const node of [...inner.children] as HTMLElement[]){const e=section(node),k=secOf(e,'v');if(e.id==='cvcal'){const wrap=document.createElement('div');wrap.id='cvcal';const summary=e.querySelector(':scope>summary');if(summary)summary.remove();while(e.firstChild)wrap.append(e.firstChild);const day=wrap.querySelector('.cxs[data-cs]');if(day)app.append(day);add('calendar',wrap)}else if(k==='gps')add('gps',node);else if(k==='buy')add('buy',node);else if(k==='hist'||k==='rents')add('history',node);else if(k==='set')add('set',node);else if(k==='docs'||e.querySelector('.carimg'))add('docs',node);else add('history',node)}inner.remove()}
 const extra=(key:string,html:string)=>groups[key].querySelector('.cxs-b')!.insertAdjacentHTML('afterbegin',html);
 extra('ex','<button type="button" class="p rp-cv-wide" data-openf="carex">＋ Харажат қўшиш</button>');
 extra('control','<button type="button" class="p rp-cv-wide" data-cv-open="fines">🚓 Жарималар</button>');
 const oil=oilCardReadout(v),oilPh=document.createElement('div');oilPh.style.display='contents';oilPh.dataset.rpr='carpanel';add('oil',oilPh);
 try{if(!RPR.mount('carpanel',oilPh,{oil}))throw Error('oil mount')}catch{delete oilPh.dataset.rpr;oilPh.innerHTML='<section class="c"><h2>'+esc(oil.value+' '+oil.status)+'</h2>'+row('Охирги сана','',esc(oil.lastDate))+row('Алмаштирилган пробег','',esc(oil.lastKm))+row('Охирги санадаги харажат','',esc(oil.lastCost))+'<button type="button" data-cv-open="history">Тарих</button></section>'}
 
 const tiles=[{key:'rent',label:'Жорий ижара',sub:c?(c.tenant||''):'Бўш машина',icon:'rent',tone:'green'},{key:'control',label:'Муддатлар',sub:'Техкўрик · жавобгарлик',icon:'shield',tone:'teal',count:I.docs?.[1]||0},{key:'docs',label:'Ҳужжатлар',sub:n+' та файл',icon:'doc',tone:'purple'},{key:'finance',label:'Молия',sub:'Нарх · фойда · инвестор',icon:'finance',tone:'gold'},{key:'history',label:'Тарих',sub:(I.hist?.[0]||'')+' · ижара',icon:'history',tone:'navy'},{key:'set',label:'Созламалар',sub:'Таҳрир · ҳолат',icon:'settings',tone:'blue'}];
 const ph=document.createElement('div');ph.dataset.rpr='carpanel';ph.style.display='contents';const cal=cv.querySelector('#cvcal');if(cal)cv.insertBefore(ph,cal);else cv.append(ph);
 try{if(!RPR.mount('carpanel',ph,{tiles}))throw Error('carpanel mount')}catch(e){console.error(e);try{RPR.unmount(ph)}catch{}delete ph.dataset.rpr;ph.innerHTML='<div class="rp-cv-grid">'+tiles.map(t=>'<button type="button" class="rp-cv-tile" data-cv-open="'+esc(t.key)+'"><span><b>'+esc(t.label)+'</b><small>'+esc(t.sub)+'</small></span></button>').join('')+'</div>'}
 if(fix&&!CVP.key)cvPanelOpen('ex','exdet',false);else cvPanelDraw();
}
// END PART car-sheet-navigation
// BEGIN PART car-section-tabs
function secInfo(kind:string){const o:Record<string,[string,number]>={};try{
 if(kind==='v'){const v={...D.vehicles[vsel],id:vsel},rm=remOf('v',vsel),ex=ops().filter(x=>x.vehicle===vsel&&x.kind==='out'),fn=list('fines').filter(f=>!f.void&&f.vehicle===vsel),R=list('rentals').filter(r=>r.vehicle===vsel&&!r.void),H=hist(vsel),E=carEcon(v),P=carProfData(v),gk=gTodayKm(v);
  const dp=permitsOf('vehicle',vsel).filter(p=>p.until).map(p=>({l:pkL(p.kind),n:dleft(p.until!)}));const deadlines=[...rm,...dp];o.docs=[remSub(deadlines),remSoon(deadlines).length];o.ex=[ex.length+' та ёзув'+(fn.length?' · '+fn.length+' жарима':''),0];o.buy=['бандлик '+E.occ+'%',0];
  o.prof=[P.e.cost?(P.e.left<=0?'✅ қопланди':P.leftM>0?'~'+String(P.leftM).replace('.',',')+' ой қолди':num(P.net)+' сўм'):num(P.net)+' сўм',0];
  o.gps=[gk!=null?'бугун '+num(Math.round(gk))+' км':'жойи ва юриши',0];o.rents=[R.length+' та ижара',0];o.hist=[H.length+' та ёзув',0];o.set=['таҳрир, ўчириш',0];}
 }catch(e){console.error(e)}return o}
function secOf(el:HTMLElement|null,kind:string){if(!el||el.nodeType!==1)return'';
 const k=el.dataset.keep||'',id=el.id,h=el.querySelector(':scope>h2,:scope>summary,:scope>small,:scope>div>h2'),t=h?h.textContent! :'';
 if(kind==='v'){
  if(id==='cvrent'||id==='cvdep'||id==='cvcal'||el.classList.contains('cv-h'))return'';
  if(id==='exdet'||id==='cvfines')return'ex';if(id==='cvdocs'||k==='pm-vehicle'||el.querySelector(':scope>.carimg'))return'docs';if(id==='cvgps')return'gps';
  if(k==='buy'||k==='cost')return'buy';if(k==='prof')return'prof';if(k==='hist')return'hist';if(k==='set')return'set';
  if(/ижаралар тарихи/i.test(t))return'rents';if(/Жарима|ЙҲХХ|Эҳтиёт|Шина/i.test(t))return'ex';if(/Ҳужжат/.test(t))return'docs';return''}
 return''}
function secApply(kind:string,key:string){const root=$('#app');if(!root)return;SECT[kind]=key;
 root.querySelectorAll<HTMLElement>('[data-sec]').forEach(el=>el.classList.toggle('sec-off',key!=='all'&&el.dataset.sec!==key));
 root.querySelectorAll<HTMLElement>('.sec-bar [data-sect]').forEach(b=>b.classList.toggle('on',b.dataset.sect===key));if(key&&key!=='all')root.querySelectorAll<HTMLDetailsElement>('details[data-sec="'+key+'"]').forEach(dt=>{if(!dt.open&&(dt.id==='exdet'||dt.id==='cvgps'||['buy','prof','hist','set','dnotes','dblack'].includes(dt.dataset.keep!))){dt.dataset.auto='1';dt.dataset.ao='1';dt.open=true}});if(key==='ex'){const d=root.querySelector<HTMLDetailsElement>('#exdet');if(d&&!d.open){d.open=true;OPEN.ex=true}}}
function secReveal(el:Element|null){const cv=el&&el.closest&&el.closest<HTMLElement>('.rp-cv-group');if(cv&&cv.hidden){cvPanelOpen(cv.dataset.cvGroup!,'',false);return}const g=el&&el.closest&&el.closest<HTMLElement>('.drv-bag:not(.all)');if(g&&dsel){FSH=g.dataset.bag+'|'+dsel;FSQ='';fsDraw('in');return}const s=el&&el.closest&&el.closest<HTMLElement>('[data-sec]');if(!s||!s.classList.contains('sec-off'))return;secApply('v',s.dataset.sec!)}
function secTabs(){const app=$('#app');if(!app||doc)return;const cv=app.querySelector<HTMLElement>('.cv');if(!cv)return;if(cvCompactOn()&&vsel){cvPanels(cv);return} // ҳайдовчи карточкасида бўлимлар пастдан чиқади (29-иш, DRB)
 const kind='v',root=cv,els=([...root.children] as HTMLElement[]).flatMap(e=>e.dataset&&e.dataset.rpr?[...e.children] as HTMLElement[]:[e]);
 for(const w of root.querySelectorAll(':scope>.two'))for(const c of w.children as unknown as HTMLElement[])els.push(...(c.dataset&&c.dataset.rpr?c.children as unknown as HTMLElement[]:[c]));
 const used=new Set<string>();for(const el of els){if(el.classList.contains('two'))continue;const s=secOf(el,kind);if(s){el.dataset.sec=s;used.add(s)}}
 if(used.size<2)return;
 const I=secInfo(kind),L=SECT_V.filter(([k])=>used.has(k));
 const bar=document.createElement('div');bar.className='sec-bar sec-tiles';bar.innerHTML=L.map(([k,ic,l,cl])=>{const[sub,n]=I[k]||['',0];return `<button type="button" class="sec-t ${cl}" data-sect="${k}">${n>0?`<span class="sec-n">${n}</span>`:''}<span class="sec-i">${ic}</span><b>${esc(l)}</b><small>${esc(sub)}</small></button>`}).join('');
 const top=(x:Element|null)=>x&&x.parentElement&&x.parentElement.dataset.rpr?x.parentElement:x,after=top(cv.querySelector(':scope>.k1wrap,:scope>[data-rpr]>.k1wrap')||cv.querySelector(':scope>.cv-acts,:scope>[data-rpr]>.cv-acts')||cv.querySelector(':scope>.cv-hero,:scope>[data-rpr]>.cv-hero'));after!.after(bar);
 let key=SECT[kind];if(key&&key!=='all'&&!used.has(key))key='';
 secApply(kind,key);
 if(edit){const f=app.querySelector(`form[data-k="${edit.k}"]`);if(f)secReveal(f)}
 if(fix)secReveal(app.querySelector('#exdet'))}
document.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>('.sec-bar [data-sect]');if(!b||((e.target as HTMLElement).closest&&(e.target as HTMLElement).closest('.hp')))return;const kind='v',k=b.dataset.sect!,nk=SECT[kind]===k?'':k;secApply(kind,nk);if(!nk)return;
 const S=[...document.querySelectorAll<HTMLElement>('#app [data-sec="'+k+'"]')];
 const f=S.find(el=>el.offsetParent!==null);if(f){if(!rpReduce()&&f.animate)f.animate([{opacity:.1,transform:'translateY(32px) scale(.97)'},{opacity:1,transform:'none'}],{duration:320,easing:rpEase});const y=f.getBoundingClientRect().top;if(y<0||y>innerHeight*0.8)f.scrollIntoView({behavior:'smooth',block:'start'})}});
{const _siv=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(this:Element,...a:Parameters<Element["scrollIntoView"]>){try{secReveal(this)}catch(e){}return _siv.apply(this,a)}}
// END PART car-section-tabs