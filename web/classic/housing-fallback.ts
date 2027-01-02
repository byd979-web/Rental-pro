
type HomeOp={id:string;date:string;amount:number;type?:string;util?:string;property?:string;receipt?:string;note?:string;contract?:string};
type HomeProperty={id:string;name:string;status?:string;address?:string;void?:boolean};
type HomeContract={id:string;property:string;tenant?:string;phone?:string;phone2?:string;phone3?:string;phone4?:string;passport?:string;pinfl?:string;issuedBy?:string;issued?:string;birth?:string;home?:string;contractNo?:string;contractDate?:string;day:number|string;rent:number;start:string;end?:string;penPct?:number;penGrace?:number};
type HomeState={debt:number;left:number;next?:string;since?:string;days:number};
type HomeUtility=[string,string,string,string];type HomeUtilLine={u:HomeUtility;acc:string;L:HomeOp[]};type HomeTax={y:number;acc:string;done:boolean;L:HomeOp[]};type HomeMonth={d:string;left:number;from:[string,number][]};
type HomePaymentForm=HTMLFormElement&{readonly elements:HTMLFormControlsCollection&{amount:HTMLInputElement;usdRate:HTMLInputElement;cur:HTMLInputElement}};
declare const D:{properties:Record<string,HomeProperty>;contracts:Record<string,HomeContract>;ops:Record<string,HomeOp>},today:string,ym:string,HOLDER:string,UTILS:HomeUtility[],UTILM:HomeUtility[],methods:string[],RPR:{has(k:string):boolean;unmount(el:HTMLElement):void;mount(k:string,el:HTMLElement,d:unknown):boolean};
interface Window{RPR?:typeof RPR}
declare const CHN:Record<string,{d:unknown}>;
declare let fix:string,armed:string,q:string,page:string,doc:string,vsel:string,dsel:string,edit:unknown,sel:string,ledger:boolean;
declare function list(k:'contracts'):HomeContract[];declare function active(c:HomeContract):boolean;declare function state(c:HomeContract):HomeState;declare function utilOps(pid?:string):HomeOp[];declare function roomsOf(pid:string):HomeProperty[];declare function houses():HomeProperty[][];declare function utilNow(pid:string):HomeUtilLine[];declare function utilAll(pid:string):HomeUtilLine[];declare function taxNow(pid:string):HomeTax;declare function accOf(pid:string,k:string):string;
declare function sum(L:HomeOp[]):number;declare function esc(x:unknown):string;declare function homeLbl(id:string):string;declare function fdt(d:string):string;declare function dleft(d:string):number;declare function num(n:number):string;declare function usdT(n:number):string;declare function cents(n:number):number;declare function iso(d:Date):string;declare function aptC(o:HomeOp):number;
declare function card(a:string,b:string):string;declare function row(a:string,b:string,c:string,d?:string):string;declare function empty(s:string):string;declare function act(a:string,b:string,c:string):string;declare function formR(k:string,t:string,d:unknown):string;declare function FX(a:string,b:string,c?:string,d?:string):unknown;declare function SX(a:string,b:string,c:unknown):unknown;declare function F(a:string,b:string,c:string,d:string):string;declare function S_(a:string,b:string,c:unknown):string;
declare function hoDrawerData():unknown;declare function rpRelated(k:string,id:string):HomeOp[];declare function aptRate(f:HomePaymentForm,ev:string):Promise<unknown>;declare function render():void;declare function rpReduce():boolean;declare function msg(s:string):void;declare function penalty(c:HomeContract):{n:number;left:number;paid:number};declare function telD(p:string):string;declare function tel(p:string|undefined):string;declare function pname(k:string):string;declare function filesData(k:string):unknown;declare function ops():HomeOp[];declare function opRowD(o:HomeOp):unknown;declare function opRows(o:HomeOp[]):string;declare function docsCard(k:string,a:undefined,b:undefined,c:string,d:boolean):string;
// BEGIN PART housing-utility-list
const taxT=(t:HomeTax)=>t.done?'<b class="g">тўланди</b>, '+num(sum(t.L))+' сўм':t.L.length?'<b>қисман</b>, '+num(sum(t.L))+' сўм':'тўланмаган';
function utilCard(pid?:string){
 const O=utilOps(pid),M=O.filter(o=>String(o.date).startsWith(ym)),nm=(o:HomeOp)=>{const u=UTILS.find(u=>u[0]===o.util);return u?u[3]+' '+u[1]:'🧾 Коммунал'};
 const H=(pid?[roomsOf(pid)]:houses()).filter(L=>L.length&&(!pid||utilNow(L[0].id).length)).map(L=>row('🏠 '+esc(homeLbl(L[0].id))+(L.length>1?', '+L.length+' та хонага битта':''),utilNow(L[0].id).map(x=>x.u[3]+' '+x.u[1]+(x.acc?' № '+esc(x.acc):'')+': '+(x.L.length?'<b class="g">тўланди</b>, '+num(sum(x.L))+' сўм':'шу ой тўланмаган')).concat(pid?[]:['🏛️ Солиқ '+today.slice(0,4)+(accOf(L[0].id,'accNalog')?' № '+esc(accOf(L[0].id,'accNalog')):'')+': '+taxT(taxNow(L[0].id))]).join('<br>'),'')).join('');
 return card('💡 Коммунал тўловлар',H+(O.length?row('Шу ой',M.length+' та тўлов','<b class="r">'+num(sum(M))+' сўм</b>')+O.slice(0,12).map(o=>row(nm(o)+(pid?'':', '+esc(homeLbl(o.property!))),esc([fdt(o.date),o.receipt?'чекдан':o.note].filter(Boolean).join(', ')),num(o.amount)+' сўм')).join(''):empty(H?'Тўлов ҳали йўқ. Чекни ботга ташланг: бот тўловни шу уйга ўзи ёзади.':'Ҳали йўқ. Квартирага лицевой счёт ёзинг, кейин чекни ботга ташланг: бот тўловни шу уйга ўзи ёзади.')))
}
// A8: utility page typed read-only presentation. Same house, month and annual tax helpers.
function utilPageData(pid?:string){
 const O=utilOps(pid),M=O.filter(o=>String(o.date).startsWith(ym)),nm=(o:HomeOp)=>{const u=UTILS.find(u=>u[0]===o.util);return u?u[3]+' '+u[1]:'🧾 Коммунал'};
 const homes=(pid?[roomsOf(pid)]:houses()).filter(L=>L.length&&(!pid||utilNow(L[0].id).length)).map(L=>{const id=L[0].id,t=taxNow(id),acc=accOf(id,'accNalog');return{title:'🏠 '+homeLbl(id)+(L.length>1?', '+L.length+' та хонага битта':''),
 lines:[...utilNow(id).map(x=>({label:x.u[3]+' '+x.u[1]+(x.acc?' № '+x.acc:'')+': ',state:x.L.length?'тўланди':'',green:!!x.L.length,tail:x.L.length?', '+num(sum(x.L))+' сўм':'шу ой тўланмаган'})),
 ...(!pid?[{label:'🏛️ Солиқ '+today.slice(0,4)+(acc?' № '+acc:'')+': ',state:t.done?'тўланди':t.L.length?'қисман':'',green:t.done,tail:t.L.length?', '+num(sum(t.L))+' сўм':'тўланмаган'}]:[])]}})
 return{homes,summary:O.length?{count:M.length+' та тўлов',amount:num(sum(M))+' сўм'}:null,rows:O.slice(0,12).map(o=>({title:nm(o)+(pid?'':', '+homeLbl(o.property!)),note:[fdt(o.date),o.receipt?'чекдан':o.note].filter(Boolean).join(', '),amount:num(o.amount)+' сўм'})),
 empty:homes.length?'Тўлов ҳали йўқ. Чекни ботга ташланг: бот тўловни шу уйга ўзи ёзади.':'Ҳали йўқ. Квартирага лицевой счёт ёзинг, кейин чекни ботга ташланг: бот тўловни шу уйга ўзи ёзади.'}
}
function utilPageH(){return '<h1>Коммунал тўловлар</h1>'+utilCard()}
function utilPage(){return window.RPR&&RPR.has('util')?'<div data-rpr="util" style="display:contents"></div>':utilPageH()}
// v322 (эга, 24.12): «Квартиралар» битта экранда. Уй битта карточка, хоналари ичида плитка; босилса пастдан ойна. Фақат кўриниш: ҳисоб state(), utilNow().
// v323 (эга, 24.12): тўловга 3 кун қолганда хона сариқ бўлиб санайди, яшил хонада кейинги тўлов санаси. rp-remind APT_SOON билан бир хил.
const APT_SOON=3;
const hoCon=(pid:string)=>list('contracts').find(c=>c.property===pid&&active(c));
// 8-босқич 14-қадам (30.12): «Квартиралар» уй ва хона плиткалари React'да (web/src/screens/holist.tsx). Ҳисоб шу ерда қолади.
// hoListH — эски (захира) плиткалар; hoListData — React учун тайёр матн ва синфлар. Ойна (hoDraw) ва форма эски кодда.
function hoListH(H=houses()){return H.map(L=>{const u=utilNow(L[0].id),tx=taxNow(L[0].id),one=L.length===1;return `<section class="ho"><div class="ho-h"><b>${esc(homeLbl(L[0].id))}</b><button type="button" class="ho-u" data-ho="util|${esc(L[0].id)}">${u.length>3?`<span class="${u.every(x=>x.L.length)?'':'no'}">Коммунал ${u.filter(x=>x.L.length).length}/${u.length}</span>`:u.map(x=>`<span class="${x.L.length?'':'no'}">${x.u[0]==='oth'?'Бошқа':x.u[1]} ${x.L.length?'✓':'✕'}</span>`).join('')||'Коммунал ›'}<span class="${tx.done?'':'no'}">Солиқ ${tx.done?'✓':tx.L.length?'½':'✕'}</span></button></div><div class="ho-r${one?' one':''}" style="--n:${Math.min(5,L.length)}">${L.map(p=>hoRoom(p,one)).join('')}</div></section>`}).join('')}
const hoRoomD=(p:HomeProperty,one:boolean)=>{const c=hoCon(p.id),s=c&&state(c),st=p.status||'Бўш',
 n=s?.next&&s.left>0?dleft(s!.next):99,
 [k,t]=c?s!.debt>0?['ow','−'+usdT(s!.debt).replace(' ','')]:n<=APT_SOON?['fx',n<1?'бугун':n===1?'эртага':n+' кун']:['pd','тўлади']:st==='Таъмирда'?['fx','таъмир']:st==='Вақтинча банд'?['fx','банд']:['em','бўш'];
 const nx=k==='pd'&&s!.next?mDay(s!.next).slice(0,-5):'';return {id:p.id,k,t,nx,aria:p.name+', '+t+(nx?', кейинги тўлов '+nx:''),b:one?(c?c.tenant:'Ижарачи йўқ'):(String(p.name).match(/\d+$/)||[p.name])[0]}};
function hoListData(H=houses()){
 return {houses:H.map(L=>{const u=utilNow(L[0].id),tx=taxNow(L[0].id),one=L.length===1;
  return {id:L[0].id,lbl:homeLbl(L[0].id),util:u.length>3?[{c:u.every(x=>x.L.length)?'':'no',t:'Коммунал '+u.filter(x=>x.L.length).length+'/'+u.length}]:u.map(x=>({c:x.L.length?'':'no',t:(x.u[0]==='oth'?'Бошқа':x.u[1])+' '+(x.L.length?'✓':'✕')})),
   tax:{c:tx.done?'':'no',t:'Солиқ '+(tx.done?'✓':tx.L.length?'½':'✕')},one,n:Math.min(5,L.length),rooms:L.map(p=>hoRoomD(p,one))}})}
}
const hoRoom=(p:HomeProperty,one:boolean)=>{const c=hoCon(p.id),s=c&&state(c),st=p.status||'Бўш',
 n=s?.next&&s.left>0?dleft(s!.next):99,
 [k,t]=c?s!.debt>0?['ow','−'+usdT(s!.debt).replace(' ','')]:n<=APT_SOON?['fx',n<1?'бугун':n===1?'эртага':n+' кун']:['pd','тўлади']:st==='Таъмирда'?['fx','таъмир']:st==='Вақтинча банд'?['fx','банд']:['em','бўш'];
 const nx=k==='pd'&&s!.next?mDay(s!.next).slice(0,-5):'';return `<button type="button" class="rm ${k}" data-ho="room|${esc(p.id)}" aria-label="${esc(p.name+', '+t+(nx?', кейинги тўлов '+nx:''))}"><b>${one?esc(c?c.tenant:'Ижарачи йўқ'):esc((String(p.name).match(/\d+$/)||[p.name])[0])}</b><small>${t}</small>${nx?`<small class="nx">${nx}</small>`:''}</button>`};
function hoPageState(){
 const H=houses(),P=H.flat(),busy=P.filter(p=>hoCon(p.id)).length,S=list('contracts').map(state).filter(s=>s!.debt>0),debt=S.reduce((n,s)=>n+cents(s!.debt),0)/100;
 return {H,count:P.length,busy,free:P.length-busy,debt:debt?usdT(debt):'Йўқ',hasDebt:!!debt,debtor:debt?S.length+' та қарздор':'қарздор'};
}
const hoHeadH=()=>'<div class="ho-t"><h1>Квартиралар</h1><button type="button" class="p ho-add" data-openf="properties" aria-label="Янги объект қўшиш">+<span>&nbsp;Қўшиш</span></button></div>';
function hoSummaryH(d=hoPageState()){return d.count?`<div class="ho-s"><button type="button" data-p="contracts"><b>${d.busy}</b><small>ижарада</small></button><div><b>${d.free}</b><small>бўш хона</small></div><button type="button" class="${d.hasDebt?'r':''}" data-p="hs_late"><b>${d.debt}</b><small>${d.debtor}</small></button></div>`:empty('Ҳали квартира йўқ. «+» тугмасини босинг.')}
function hoPage(){
 const d=hoPageState(),typed=window.RPR&&RPR.has('hoHead')&&RPR.has('hoSummary');
 if(HOS&&HOS[0]!=='pay')queueMicrotask(hoDraw); // ёзилаётган форма ўчиб кетмасин
 if(typed)CHN.hoPage={d};
 return (typed?'<div data-rpr="hoHead" style="display:contents"></div>':hoHeadH())+'<div class="ho-f">'+formR('properties','Янги объект',HOF())+'</div>'+(typed?'<div data-rpr="hoSummary" style="display:contents"></div>':hoSummaryH(d))+(d.count?'<div class="ho-l">'+(window.RPR&&RPR.has('holist')?'<div data-rpr="holist" style="display:contents"></div>':hoListH(d.H))+'</div>':'');
}
let HOS:string[]|null=null;
const HOF=()=>[FX('Номи','name'),SX('Тури','type',['Квартира','Уй','Офис','Дўкон','Бошқа']),FX('Манзили','address'),SX('Ҳолати','status',['Бўш','Таъмирда','Вақтинча банд']),...UTILM.map(u=>FX(u[1]+' лицевой счёти',u[2],'text','inputmode="numeric" maxlength="30" placeholder="Бир марта ёзинг, ҳамма хонага ўтади"')),FX('Солиқ учун уйнинг кадастр рақами','accNalog','text','maxlength="40" placeholder="Масалан 10:01:02:03:04:0005"')];
// END PART housing-utility-list
// BEGIN PART housing-drawer-legacy
function hoDraw(){
 const w=document.getElementById('hosh');if(!w||!HOS)return;const p=D.properties[HOS[1]];if(!p||p.void)return hoClose();
 const box=w.querySelector<HTMLElement>('.hps-p')!;
 if(window.RPR&&RPR.has('hoDrawer')){try{if(box.dataset.rpr)RPR.unmount(box);box.dataset.rpr='hoDrawer';if(RPR.mount('hoDrawer',box,{d:hoDrawerData()})){w.classList.add('on');return}}catch(e){console.error(e)}}
 hoDrawH()
}
function hoDrawH(){
 const w=document.getElementById('hosh');if(!w||!HOS)return;const[k,id]=HOS,p=D.properties[id];if(!p||p.void)return hoClose();
 const l=(a:string,b:string,c='')=>`<div class="hl"><span>${a}</span><b class="${c}">${b}</b></div>`;let h;
 if(k==='util'){const T=taxNow(id),pay=(key:string,t='Тўланди')=>`<button type="button" class="hp-p" data-ho="pay|${esc(id)}|${key}">${t}</button>`,paid=(L:HomeOp[])=>`<button type="button" class="hp-e" data-ho="fix|${esc(L[0].id)}" aria-label="Тўловни очиш">${num(sum(L))} сўм ›<small>${fdt(L[0].date)}</small></button>`;
  const line=(a:string,sub:string,L:HomeOp[],b:string)=>`<div class="hl hu"><span>${a}${sub?`<small>${sub}</small>`:''}</span><span class="hv">${L.length?paid(L):''}${b}</span></div>`;
  h=`<h3>Бу йил</h3>`+line('Солиқ '+T.y,[T.acc?'№ '+esc(T.acc):'',T.done?'тўланди':T.L.length?'қисман тўланди':''].filter(Boolean).join(' · '),T.L,T.done?'':pay('nalog'))+`<h3>Шу ой</h3>`+utilAll(id).map(x=>line(x.u[1],x.acc?'№ '+esc(x.acc):'',x.L,x.L.length?'':pay(x.u[0]))).join('')+`<div class="hb">${act('edit','properties:'+id,'Счёт рақамлари')}<button type="button" data-p="hs_util">Ҳамма тўловлар</button></div>`}
 else if(k==='pay'){const u=UTILS.find(u=>u[0]===HOS![2])!,tax=u[0]==='nalog',y=+today.slice(0,4),nm=u[1];
  h=`<form data-k="out"><input type="hidden" name="type" value="Коммунал"><input type="hidden" name="property" value="${esc(roomsOf(id)[0].id)}"><input type="hidden" name="util" value="${u[0]}">${F('Сумма (сўм)','amount','number','required inputmode="numeric" min="1"')}<div class="h2">${tax?S_('Қайси йил учун','year',[[y,y],[y-1,y-1]])+S_('Қанчаси','part',[['','Тўлиқ'],['1','Бир қисми']]):''}${F('Қайси куни тўланди','date','date',`required value="${today}" max="${today}"`)}${S_('Усули','method',['Банк картаси',...methods.filter(m=>m!=='Банк картаси')])}</div>${F('Изоҳ','note','text',`required value="${esc(nm+', '+homeLbl(id))}"`)}<p><small>Уйга бир марта ёзилади${roomsOf(id).length>1?', ҳамма хонага битта':''}. ${HOLDER}даги пулдан айрилади.</small></p><button class="p">Сақлаш</button> <button type="button" data-ho="util|${esc(id)}">Орқага</button></form>`}
 else{const c=hoCon(id),s=c&&state(c);h=c?l('Ижарачи',esc(c.tenant))+(c.phone?l('Телефон',tel(c.phone)):'')+l('Ойлик',usdT(c.rent))+l('Қарзи',s!.debt?usdT(s!.debt):'йўқ',s!.debt?'bad':'fine')+(s!.debt?l('Қачондан',fdt(s!.since!)+', '+s!.days+' кун ўтди'):s!.next?l('Кейинги тўлов',s!.next===today?'бугун':fdt(s!.next!)):'')+`<div class="hb">${aptOwe(c)?`<button type="button" class="go" data-aptpay="${esc(c.id)}">Тўланди</button>`:''}${act('open',c.id,'Очиш')}${act('edit','properties:'+id,'Таҳрирлаш')}</div>`
  :l('Ҳолати',esc(p.status==='Ижарада'?'Бўш':p.status||'Бўш'))+(p.address?l('Манзили',esc(p.address)):'')+`<div class="hb"><button type="button" class="go" data-goform="contracts:contracts:${esc(id)}">Ижарага бериш</button>${act('edit','properties:'+id,'Таҳрирлаш')}</div>`}
 const box=w.querySelector<HTMLElement>('.hps-p')!;if(box.dataset.rpr){try{RPR.unmount(box)}catch{}delete box.dataset.rpr}box.innerHTML=`<div class="hh"><b>${k==='util'?esc(homeLbl(id)):k==='pay'?esc(homeLbl(id))+': '+esc(UTILS.find(u=>u[0]===HOS![2])![1].toLowerCase()):esc(p.name)}</b><button type="button" data-ho="" aria-label="Ёпиш">✕</button></div>`+h;w.classList.add('on')
}
function hoClose(){HOS=null;document.getElementById('hosh')?.classList.remove('on')}
document.addEventListener('click',e=>{
 const b=(e.target as HTMLElement).closest?.<HTMLElement>('[data-ho]');
 if(b){e.stopImmediatePropagation();if(!b.dataset.ho)return hoClose();if(b.dataset.ho.startsWith('fix|')){fix=b.dataset.ho.slice(4);if(!D.ops[fix])return void(fix='');edit=null;armed='';q='';page='money';ledger=true;render();scrollTo(0,0);setTimeout(hoClose);return}HOS=b.dataset.ho.split('|');let w=document.getElementById('hosh');if(!w){w=document.createElement('div');w.id='hosh';w.className='hps';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.innerHTML='<div class="hps-bg"></div><div class="hps-p"></div>';document.body.appendChild(w)}hoDraw();return}
 if(!(e.target as HTMLElement).closest?.('#hosh'))return;
 if((e.target as HTMLElement).classList.contains('hps-bg'))hoClose();else if((e.target as HTMLElement).closest('button')&&!(e.target as HTMLElement).closest('form'))setTimeout(hoClose) // аввал тугма ўз ишини қилади, акс ҳолда nav.js уни орқага қайтариб юборади
},true);
// END PART housing-drawer-legacy
// BEGIN PART housing-rent-payment
let APAY:string|null=null;
const MONTHS_=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const mDay=(d:string)=>+d.slice(8)+' '+MONTHS_[+d.slice(5,7)-1]+' '+d.slice(0,4);
function aptMonths(c:HomeContract){
 const R=cents(c.rent);if(!c.start||!(R>0))return[];
 const P=rpRelated('contract',c.id).filter(o=>o.type==='Ижара').sort((a,b)=>String(a.date).localeCompare(String(b.date))).map(o=>({d:o.date,c:aptC(o)})),L:HomeMonth[]=[];
 let[y,m]=c.start.split('-').map(Number),i=0;
 for(let k=0;k<600;k++,m++){
  const d=iso(new Date(y,m-1,Math.min(+c.day,new Date(y,m,0).getDate())));
  if(d<c.start)continue;if(c.end&&d>c.end)break;
  let left=R;const from:[string,number][]=[];
  while(left>0&&i<P.length){const x=Math.min(left,P[i].c);if(x>0){from.push([P[i].d,x/100]);left-=x;P[i].c-=x}if(P[i].c<=0)i++}
  L.push({d,left:left/100,from});
  if(d>=today&&left>0)break
 }
 return L
}
const aptOwe=(c:HomeContract)=>aptMonths(c).find(x=>x!.left>0);
const aptBtn=(c:HomeContract,cls='')=>aptOwe(c)?`<button type="button" class="apt-ok ${cls}" data-aptpay="${esc(c.id)}">✅ Тўланди</button>`:'';
function aptPay(c:HomeContract){
 const L=aptMonths(c),x=L.find(q=>q.left>0);if(!L.length)return'';
 const paid=L.filter(q=>!q.left),shown=[...paid.slice(-3),...L.filter(q=>q.left)],open=x&&APAY===c.id;
 const line=(q:HomeMonth)=>{const st=!q.left?['g','Тўланган']:q.from.length?['y','Қолди '+usdT(q.left)]:q.d<today?['r','Тўланмаган']:['',q.d===today?'Бугун тўлов куни':'Кутилади'];return `<div class="apt-m"><span><b>${mDay(q.d)}</b><small>${q.from.length?q.from.map(f=>usdT(f[1])+' — '+fdt(f[0])+' даги тўловдан').join('<br>'):usdT(c.rent)}</small></span><b class="${st[0]}">${st[1]}</b></div>`};
 const form=open?`<form data-k="in" class="apt-pay"><input type="hidden" name="type" value="Ижара"><input type="hidden" name="contract" value="${esc(c.id)}"><p><b>${mDay(x!.d)} учун</b><small>Кам ёзсангиз, қолгани қарз бўлиб туради. Кўп ёзсангиз, кейинги ойга ўтади.</small></p>${S_('Валюта','cur',[['USD','Доллар ($)'],['UZS','Сўм']])}${F('Сумма','amount','number',`required inputmode="decimal" value="${x!.left}" data-left="${x!.left}"`)}<div class="apt-rt">${F('1 USD курси','usdRate','number','')}</div>${F('Қайси куни тўлади','date','date',`required max="${today}" value="${x!.d<today?x!.d:today}"`)}${S_('Усули','method',methods)}${F('Изоҳ','note','text','')}<button class="p">Сақлаш</button> <button type="button" data-aptpay="">Бекор қилиш</button></form>`:x?`<button type="button" class="p apt-big" data-aptpay="${esc(c.id)}">✅ Тўланди</button>`:'';
 return `<section class="c" id="aptpay"><h2>Ойлик тўловлар</h2>${form}${shown.map(line).join('')}${paid.length>3?`<small>Олдинги ${paid.length-3} та ой тўлиқ тўланган.</small>`:''}</section>`
}
document.addEventListener('click',e=>{
 const b=(e.target as HTMLElement).closest?.<HTMLElement>('[data-aptpay]');if(!b)return;e.stopImmediatePropagation();
 const id=b.dataset.aptpay;if(id&&!D.contracts[id])return;
 if(id){doc='';fix='';vsel='';dsel='';edit=null;armed='';sel=id;page='contracts';msg('')}
 APAY=id||null;render();const f=document.querySelector<HomePaymentForm>('form.apt-pay');
 if(f){aptRate(f,'date');f.scrollIntoView({block:'start',behavior:rpReduce()?'auto':'smooth'})}
},true);
// Сумма қўлда ўзгартирилмаган бўлса, валюта, курс ёки сана алмашганда ўзи қайта ҳисобланади.
document.addEventListener('input',e=>{if((e.target as HTMLInputElement).name==='amount'&&(e.target as HTMLInputElement).dataset.left)delete (e.target as HTMLInputElement).dataset.left});
const aptAuto=(f:HomePaymentForm)=>{const A=f.elements.amount,R=+f.elements.usdRate.value,u=f.elements.cur.value==='USD';if(!A.dataset.left)return;A.value=u?A.dataset.left:R>0?Math.round((A.dataset.left as unknown as number)*R) as unknown as string:''};
function aptPayData(c:HomeContract){
 const L=aptMonths(c),x=L.find(q=>q.left>0);if(!L.length)return null;
 const paid=L.filter(q=>!q.left),shown=[...paid.slice(-3),...L.filter(q=>q.left)],open=!!(x&&APAY===c.id);
 return {id:c.id,shown:shown.map(q=>{const st=!q.left?['g','Тўланган']:q.from.length?['y','Қолди '+usdT(q.left)]:q.d<today?['r','Тўланмаган']:['',q.d===today?'Бугун тўлов куни':'Кутилади'];return {day:mDay(q.d),parts:q.from.length?q.from.map(f=>usdT(f[1])+' — '+fdt(f[0])+' даги тўловдан'):[usdT(c.rent)],cls:st[0],status:st[1]}}),
 earlier:paid.length>3?paid.length-3:0,canPay:!!x,form:open?{title:mDay(x!.d)+' учун',amount:x!.left,date:x!.d<today?x!.d:today,max:today,methods}:null};
}
function tenantData(){
 const c={...D.contracts[sel],id:sel},s=state(c),P=penalty(c),text=(v:unknown)=>String(v??'');
 const line=(name:string,info:string,value:string,cls='',tail='')=>({name,info,value,cls,tail});
 const contract=[line('Ойлик тўлов','Ҳар ойнинг '+text(c.day)+'-куни',usdT(c.rent)),line('Муддат',text(c.start),text(c.end||'Муддатсиз')),line('Қарздорлик',s!.since?s!.days+' кун кечиккан':'',usdT(s!.debt),s!.debt?'r':'g'),...(+c.penPct!?[line('Кечикиш жаримаси','кунига '+c.penPct!+'% · '+(+c.penGrace!||0)+' кун жаримасиз'+(P.n?' · '+P.n+' марта кечикди':''),usdT(P.left),P.left?'r':'g',P.paid?'тўланди: '+usdT(P.paid):'')]:[]),line('Кейинги тўлов','',s!.next||'—')];
 const identity=[['Ф.И.Ш.',c.tenant],['Телефон',c.phone],['Телефон 2',c.phone2],['Телефон 3',c.phone3],['Телефон 4',c.phone4],['Паспорт / ID',c.passport],['ЖШШИР (ПИНФЛ)',c.pinfl],['Ким берган',c.issuedBy],['Берилган сана',c.issued],['Туғилган сана',c.birth],['Прописка',c.home],['Шартнома рақами',c.contractNo],['Шартнома санаси',c.contractDate]].map(([name,value])=>({name,value:value?text(value):'',missing:!value}));
 const phones=[c.phone,c.phone2,c.phone3,c.phone4].filter(Boolean).map(p=>{const d=telD(p!);return {text:String(p),tel:d?'tel:+'+d:'tel:'+String(p).replace(/[^\d+]/g,''),tg:d?'https://t.me/+'+d:''}});
 return {id:sel,name:text(c.tenant),property:pname(c.property),phones,contract,identity,armed:armed===sel,pay:aptPayData(c),files:filesData('c:'+sel),utility:utilOps(c.property).length?utilPageData(c.property):null,history:ops().filter(o=>o.contract===sel).sort((a,b)=>b.date.localeCompare(a.date)).map(opRowD)};
}
function tenant(){return window.RPR&&RPR.has('tenantPage')?'<div data-rpr="tenantPage" style="display:contents"></div>':tenantH()}
function tenantH(){
 const c={...D.contracts[sel],id:sel},s=state(c);
 return `<h1>${esc(c.tenant)}</h1><small>${[c.phone,c.phone2,c.phone3,c.phone4].filter(Boolean).map(tel).join(' · ')}, ${esc(pname(c.property))}</small>${aptPay(c)}<div class="two">${card('Шартнома',row('Ойлик тўлов','Ҳар ойнинг '+esc(c.day)+'-куни',usdT(c.rent))+row('Муддат',esc(c.start),esc(c.end||'Муддатсиз'))+row('Қарздорлик',s!.since?s!.days+' кун кечиккан':'',`<span class="${s!.debt?'r':'g'}">${usdT(s!.debt)}</span>`)+(()=>{const P=penalty(c);return +c.penPct!?row('Кечикиш жаримаси',`кунига ${c.penPct}% · ${+c.penGrace!||0} кун жаримасиз`+(P.n?` · ${P.n} марта кечикди`:''),`<span class="${P.left?'r':'g'}">${usdT(P.left)}</span>`,P.paid?'тўланди: '+usdT(P.paid):''):''})()+row('Кейинги тўлов','',s!.next||'—')+act('edit','contracts:'+sel,'Таҳрирлаш')+' '+act('doc','c:'+sel,'Шартнома кўриниши')+` <button type="button" data-t="contracts" data-void="${esc(sel)}">${armed===sel?'Тасдиқлайсизми?':'🗑 Шартномани ўчириш'}</button>`)}${card('Кимлиги',[['Ф.И.Ш.',c.tenant],['Телефон',c.phone],['Телефон 2',c.phone2],['Телефон 3',c.phone3],['Телефон 4',c.phone4],['Паспорт / ID',c.passport],['ЖШШИР (ПИНФЛ)',c.pinfl],['Ким берган',c.issuedBy],['Берилган сана',c.issued],['Туғилган сана',c.birth],['Прописка',c.home],['Шартнома рақами',c.contractNo],['Шартнома санаси',c.contractDate]].map(([a,b])=>row(a!,'',b?esc(b):'<small>киритилмаган</small>')).join('')+act('edit','contracts:'+sel,'Маълумотларни киритиш'))}${docsCard('c:'+sel,undefined,undefined,'',true)}${utilOps(c.property).length?utilCard(c.property):''}${card('Тўловлар тарихи',opRows(ops().filter(o=>o.contract===sel).sort((a,b)=>b.date.localeCompare(a.date)))||empty('Ҳали тўлов йўқ.'))}</div>`;
}
// END PART housing-rent-payment