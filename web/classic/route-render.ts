// Typed route table, view restoration and render scheduling, preserving operation order.
type RrState={id:string;key:string;back:{[key:string]:unknown}[];y:number};
type RrAudit={f:string;w:string;veh:string;drv:string;n:number};
type RrEdit={k:string;id:string;filled?:boolean};
type RrRow=Record<string,unknown>&{void?:boolean};
type RrField={name:string;type:string;value:string;disabled:boolean;required:boolean;dataset:DOMStringMap;tagName:string;options:HTMLOptionsCollection};
type RrForm=HTMLElement&{elements:Iterable<RrField>&Record<string,RrField>;dataset:DOMStringMap&{k:string}};
type RrKeep=Record<string,{open:boolean;vals:[string,string,string|undefined][]}>;
type RrProperty={id:string;name:string;void?:boolean};
type RrVehicle={id:string;void?:boolean};
type RrCategory={name:string};
declare let restoreVehicle:string|null,calM:Record<string,string>,calD:Record<string,string>,CVP:RrState,SECT:Record<string,string>,BHD:{k:string;o:number},rpFleetMax:number;
declare const AUD:RrAudit,OPEN:Record<string,boolean>,LF:Record<string,string>,CASHPS:Record<string,string>,CASHGS:Record<string,string>,OBJP:string[],ICON:Record<string,string>,ICON2:Record<string,string>,SHORT:Record<string,string>,SCAN:string,UTILS:string[][];
declare let CASHP:string,CASHG:string,CASHV:string,CASHD:string,CASH1:string,CASH2:string,CASHO:string,PAYF:string,PAYQ:string,PAYN:number,PAYD1:string,PAYD2:string,PAYSC:string,PAYAUTO:boolean,DEBTF:string,DEBTS:string,ncScope:string,ncPeriod:string,ncCat:string,rf:string,rt:string,scope:string,repPicked:string,CALM:string,CALV:string,CALO:string,CALD:string,q:string,rpSelection:string,invDay:string,INVT:string;
declare let page:string,doc:string,sel:string,dsel:string,vsel:string,asel:string,fix:string,armed:string,edit:RrEdit|null,actNew:unknown,classic:boolean,ledger:boolean,ready:boolean,HDO:number,APAY:string|null,pickWait:boolean,lastDraw:number,FSH:string,rsHold:number,rsWait:boolean,rsT:number;
declare const D:Record<string,Record<string,RrRow>>&{settings:{brand?:{name?:string};bot?:{digest?:boolean;autoRemind?:boolean}}};
declare const RPR:{has:(k:string)=>boolean};interface Window{RPR?:typeof RPR}
declare function fleetPosition():string|null;declare function restoreFleet(id:string|null):void;
declare function ncPanel():string;declare function rpDetail():string;declare function menuPage():string;declare function home():string;declare function facesPage():string;declare function gapsScreen():string;declare function auditScreen():string;declare function gpsWatchPage():string;declare function hsPage(k:string):string;declare function aptScreen(k:string):string;declare function opsScreen():string;declare function hoPage():string;declare function utilPage():string;declare function contractHeadH():string;declare function ctListH():string;
declare function list(k:'properties'):RrProperty[];declare function list(k:'vehicles'):RrVehicle[];declare function list(k:'categories'):RrCategory[];
declare function formR(k:string,t:string,fields:unknown[]):string;declare function HX(s:string):unknown;declare function FX(l:string,k:string,t?:string,a?:string):unknown;declare function SX(l:string,k:string,a:[string,string][]):unknown;declare function ONX(l:string,k:string,on:boolean):unknown;
declare function card(t:string,s:string):string;declare function empty(t:string):string;declare function payPage():string;declare function ownerAudit():string;declare function ownerPayments():string;declare function backupPage():string;declare function permPage():string;declare function mcpPage():string;declare function cashPage():string;declare function dayPage():string;declare function addPage():string;declare function holdPage():string;declare function monScreen():string;declare function debtsScreen():string;declare function find():string;declare function cars():string;declare function carlist():string;declare function ganttPage():string;declare function drivers():string;declare function remScreen():string;declare function fineBlock(v:RrVehicle[]):string;declare function calendar():string;declare function reports():string;declare function invAll():string;declare function files():string;declare function profPage():string;declare function btnPage():string;declare function zalogScreen():string;declare function settingsChunk(k:string):string;declare function esc(x:unknown):string;
declare function hmv():string;declare function picking():unknown;declare function MAINS():string[];declare function NAVL():Record<string,string>;declare function $(s:string):HTMLElement;
declare function cvPre():void;declare function calPre():void;declare function rprOut():void;declare function rpBuild(f:()=>string):string;declare function ncSync():void;declare function docView():string;declare function actForm():string;declare function actView():string;declare function carView():string;declare function driver():string;declare function tenant():string;declare function pgAnim():void;declare function act(k:string,id:string,t:string):string;declare function rprIn():void;declare function e3dDom(e:HTMLElement):void;declare function translate():void;declare function plateify(e:HTMLElement):void;declare function secTabs():void;declare function ops():{contract?:string}[];declare function accOf(id:string,k:string):unknown;declare function rbusyUpd(f:RrForm):void;declare function purchasePanel():void;declare function calPost():void;declare function fsDraw():void;declare function rpMotion():void;
type RrViewState={fleet:string|null;months:Record<string,string>;days:Record<string,string>;folds:Record<string,boolean>;sections:Record<string,string>;cvp:RrState;audit:RrAudit;cash:[string,string,string,string,string,string,string];pay:[string,string,number,string,string,string,boolean,string,string];nc:[string,string,string];rep:[string,string,string,string?];lf:Record<string,string>;cal:[string,string,string,string];q:string;rp:string;inv:[string,string];bh:{k:string;o:number};max:number};
// BEGIN PART restore-view-state
const viewState=():RrViewState=>({fleet:fleetPosition(),months:{...calM},days:{...calD},folds:{...OPEN},sections:{...SECT},cvp:{...CVP,back:CVP.back.map(x=>({...x}))},audit:{f:AUD.f,w:AUD.w,veh:AUD.veh,drv:AUD.drv,n:AUD.n},cash:[CASHP,CASHG,CASHV,CASHD,CASH1,CASH2,CASHO],pay:[PAYF,PAYQ,PAYN,PAYD1,PAYD2,PAYSC,PAYAUTO,DEBTF,DEBTS],nc:[ncScope,ncPeriod,ncCat],rep:[rf,rt,scope,repPicked],lf:{...LF},cal:[CALM,CALV,CALO,CALD],q,rp:rpSelection,inv:[invDay,INVT],bh:{...BHD},max:rpFleetMax});
function viewRestore(v:RrViewState|null|undefined){if(!v)return;try{if(v.cvp)CVP={...v.cvp,back:[...(v.cvp.back||[])]};
 restoreVehicle=v.fleet||null;
 if(v.months)calM={...v.months};
 if(v.days)calD={...v.days};
 if(v.sections)Object.assign(SECT,v.sections);
 if(v.audit)Object.assign(AUD,v.audit);
 if(v.folds){for(const k of Object.keys(OPEN))delete OPEN[k];Object.assign(OPEN,v.folds)}
 [CASHP,CASHG,CASHV,CASHD,CASH1,CASH2,CASHO]=v.cash;[PAYF,PAYQ,PAYN,PAYD1,PAYD2,PAYSC,PAYAUTO,DEBTF,DEBTS]=v.pay;[ncScope,ncPeriod,ncCat]=v.nc;[rf,rt,scope,repPicked='']=v.rep;Object.assign(LF,v.lf);[CALM,CALV,CALO,CALD]=v.cal;q=v.q;rpSelection=v.rp;[invDay,INVT]=v.inv;if(v.bh)BHD=v.bh;rpFleetMax=v.max
}catch(e){console.warn('view',e)}}
function cashOpen(v:string){const[p,g,w]=v.split(':');CASHP=CASHPS[p]?p:'today';CASHG=CASHGS[g]?g:'car';CASHV=w==='ops'?'ops':'cars';CASHD=CASH1=CASH2=CASHO='';PAYN=60;page='cash';doc=sel=dsel=vsel=asel=fix=armed=q='';edit=actNew=null;render();scrollTo(0,0)}
// END PART restore-view-state
// BEGIN PART route-page-table
const pages:Record<string,[string,()=>string]>={
 control:['Назорат',ncPanel],
 rpDetail:['Тафсилотлар',rpDetail],
 menu:['Яна',menuPage],
 home:['Бош саҳифа',home],
 faces:['👤 Ҳужжатдан юз расми',facesPage],
 gaps:['⚠️ Тўлдирилмаган',gapsScreen],
 audit:['🕓 Ким ўзгартирди',auditScreen],
 gpswatch:['📡 GPS кузатувчи',gpsWatchPage],
 hs_drv:['Ҳайдовчилар ва машиналар',()=>hsPage('drv')],hs_obj:['Ижарадаги объектлар',()=>hsPage('obj')],hs_today:['Бугунги тўловлар',()=>hsPage('today')],hs_late:['Квартира · кечиккан тўловлар',()=>aptScreen('late')],hs_soon:['Квартира · яқин тўловлар',()=>aptScreen('soon')],hs_ops:['Охирги операциялар',()=>opsScreen()],hs_rem:['Эслатмалар',()=>hsPage('rem')],hs_exp:['Харажатлар ва графиклар',()=>hsPage('exp')],
 properties:['Квартиралар',hoPage],hs_util:['Коммунал тўловлар',utilPage],
 contracts:['Шартномалар',()=>`${window.RPR&&RPR.has('contractHead')?'<div data-rpr="contractHead" style="display:contents"></div>':contractHeadH()}<div class="two">${window.RPR&&RPR.has('ctlist')?'<div data-rpr="ctlist" style="display:contents"></div>':ctListH()}${list('properties').length?formR('contracts','Янги шартнома',[HX(SCAN),FX('Ижарачи Ф.И.Ш.','tenant'),FX('Телефон','phone','tel'),FX('Қўшимча телефон 2 (шерик, қариндош)','phone2','tel',''),FX('Қўшимча телефон 3','phone3','tel',''),FX('Қўшимча телефон 4','phone4','tel',''),HX('<b>Паспорт маълумотлари</b>'),FX('Паспорт / ID карта серия ва рақами','passport','text','placeholder="AA 1234567"'),FX('ЖШШИР (ПИНФЛ)','pinfl','text','inputmode="numeric" maxlength="14"'),FX('Ким томонидан берилган','issuedBy','text',''),FX('Берилган сана','issued','date',''),FX('Туғилган сана','birth','date',''),FX('Доимий яшаш манзили (прописка)','home','text',''),HX('<b>Шартнома</b>'),FX('Шартнома рақами','contractNo','text',''),FX('Шартнома санаси','contractDate','date',''),SX('Объект','property',list('properties').map(p=>[p.id,p.name])),FX('Ойлик тўлов ($)','rent','number'),FX('Тўлов куни (1–31)','day','number','required max="31"'),FX('Бошланиш','start','date'),FX('Тугаш','end','date',''),FX('Кечикиш жаримаси: кунига ойлик тўловнинг неча % (0 = йўқ)','penPct','number','min="0" max="10" step="any" placeholder="масалан 0.5"'),FX('Жаримасиз кунлар (тўлов кунидан кейин)','penGrace','number','min="0" max="30" placeholder="3"')]):window.RPR&&RPR.has('contractEmpty')?'<div data-rpr="contractEmpty" style="display:contents"></div>':card('Янги шартнома',empty('Аввал объект қўшинг.'))}</div>`],
 money:['Тўловлар',()=>classic?payPage():ledger||fix||edit?'<div class="ow">'+ownerAudit()+'</div>'+payPage():ownerPayments()],
 backup:['Захира ва экспорт',backupPage],
 perm:['Рухсатлар',permPage],
 mcpkeys:['🔑 MCP ҳаволалар',mcpPage],
 cash:['Тушум',cashPage],
 hs_day:['Кунлик рўйхат',dayPage],
 hs_add:['Қўшиш',addPage],
 hs_cash:['Қўлдаги пул',holdPage],
 hs_month:['Ойлик ҳисобот',monScreen],
 debts:['Қарзлар',debtsScreen],
 find:['Қидирув',find],
 objects:['Объектлар',cars],
 vehicles:['Авто',cars],
 carlist:['Автомобиллар',carlist],
 gantt:['📅 Машиналар календари',ganttPage],
 drivers:['Ҳайдовчилар',drivers],
 remind:['📋 Ҳужжат муддатлари',()=>remScreen()],
 fines:['🚨 Жарималар',()=>fineBlock(list('vehicles').filter(v=>!v.void))],
 calendar:['Календар',calendar],
 reports:['Ҳисобот',reports],
 investors:['📈 Инвестор ҳисоби',invAll],
 invest:['📈 Инвестор ҳисоби',invAll],
 files:['Ҳужжатлар',files],
 profile:['Профиль',profPage],
 btns:['🧩 Тугмаларим',btnPage],
 zalog:['Залог баланси',()=>zalogScreen()],
 settings:['Созламалар',()=>`${settingsChunk('head')}<div class="two">${formR('brand','Илова номи',[FX('Номи','name','text',`required maxlength="40" value="${esc(D.settings.brand?.name||'Rental Pro')}"`)])}${formR('categories','Янги категория',[FX('Номи','name'),SX('Тури','kind',[['in','Кирим'],['out','Чиқим']]),HX(`<small>${list('categories').map(c=>esc(c.name)).join(', ')}</small>`)])}${settingsChunk('rates')}${settingsChunk('account')}${formR('bot','Telegram бот эслатмалари',[ONX('Ҳар куни эрталаб ҳисобот (09:00)','digest',D.settings.bot?.digest!==false),ONX('Қарздор ижарачига ботда автоматик эслатма','autoRemind',D.settings.bot?.autoRemind!==false),HX(`<small>Эслатма фақат ботни улаган ижарачиларга боради. Ижарачига бу ҳаволани юборинг: <b>t.me/manzul_rentbot?start=ijarachi</b>, у босиб телефон рақамини улайди.</small><a class="btn" href="https://t.me/share/url?url=https%3A%2F%2Ft.me%2Fmanzul_rentbot%3Fstart%3Dijarachi&text=${encodeURIComponent('Ижара эслатмалари учун ботни улаб қўйинг:')}" target="_blank" rel="noopener">Ҳаволани юбориш</a>`)])}${settingsChunk('pin')}${settingsChunk('install')}${settingsChunk('backup')}${settingsChunk('lang')}${settingsChunk('buttons')}${settingsChunk('profile')}${settingsChunk('mcp')}</div>`]
};
let sig='';
// END PART route-page-table
// BEGIN PART route-render-view
function render(){
 if(page!=='home'||hmv()!=='all')HDO=0;if(APAY&&(page!=='contracts'||sel!==APAY))APAY=null; // v299: бошқа бўлимдан қайтганда плитка яна бугунда
try{document.documentElement.classList.toggle('ow-on',!classic);document.documentElement.dataset.pg=page+(vsel||dsel||sel?'-one':'')}catch(e){}
 if(picking()){pickWait=true;return}
 const oldFleet=restoreVehicle||fleetPosition();
 const rpStrip=page==='home'?document.querySelector('#app .bh-ws')?.scrollLeft:0;
 const s=[page,sel,dsel,vsel,doc,fix,edit?.k||'',edit?.id||''].join('|'),keep:RrKeep={};
 // v230: бир хил номли формалар (масалан машина тарихи ва календардаги воқеа) ўз тартиби билан сақланади; яширин майдонлар (сана, машина, ҳайдовчи) ҳар доим янгидан ёзилади
 if(s===sig){const cnt:Record<string,number>={};document.querySelectorAll<RrForm>('#app form[data-k]').forEach(f=>{const n=cnt[f.dataset.k]=(cnt[f.dataset.k]||0)+1;keep[f.dataset.k+'#'+n]={open:!!f.closest<HTMLDetailsElement>('details')?.open&&!f.closest<HTMLDetailsElement>('details')!.dataset.ao,vals:[...f.elements].filter(el=>el.name&&el.type!=='file'&&el.type!=='hidden').map(el=>[el.name,el.value,el.dataset.derived])}})}
 const barW=()=>document.querySelector<HTMLElement>('#app .bh-h .pr u')?.style.width||'',bar0=s===sig?barW():'';lastDraw=Date.now();
 sig=s;
 const MAINN=MAINS(),NL=NAVL();$('#nav').classList.toggle('nav-sec',Object.keys(NL).length>0);$('#nav').innerHTML=MAINN.map((k):[string,[string,()=>string]]=>[k,pages[k]]).map(([k,v])=>`<button data-p="${k}" class="${k==='menu'?'mm':''} ${k===page||(k==='objects'&&OBJP.includes(page))||(k==='home'&&page.startsWith('hs_')&&page!=='hs_add')||(k==='menu'&&!MAINN.includes(page)&&!page.startsWith('hs_')&&!(MAINN.includes('objects')&&OBJP.includes(page)))?'on':''}">${ICON[k]||ICON2[k]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]||ICON2[k]}"/></svg>`:''}<span>${NL[k]||SHORT[k]||v[0]}</span></button>`).join('');
 cvPre();calPre();rprOut();
 try{$('#app').innerHTML=ready?rpBuild(()=>{try{ncSync()}catch(err){console.warn('control',err)}return (doc?docView():actNew?actForm():asel&&D.acts[asel]&&!D.acts[asel].void?actView():vsel&&D.vehicles[vsel]?carView():dsel&&D.drivers[dsel]?driver():sel?tenant():(pages[page]||pages.home)[1]())}):'<div class="rp-skeleton" role="status" aria-label="Юкланмоқда"></div>';pgAnim()}
 catch(err){console.error(err);$('#app').innerHTML=card('Бу саҳифани кўрсатиб бўлмади','<p class="m">Баъзи ёзувларда маълумот етишмаяпти. Бошқа бўлимни очиб кўринг.</p>'+act('p','home','Бош саҳифа'))}
 try{rprIn()}catch(e){console.error(e)}
 document.documentElement.toggleAttribute('data-still',!!bar0&&bar0===barW()); // 3-иш: ўзгармаган чизиқ қайта «ўсмайди»
 try{e3dDom($('#app'))}catch(e){console.error(e)}
 translate();
 try{plateify($('#app'))}catch(e){console.error(e)}
 try{secTabs()}catch(e){console.error(e)}
 try{e3dDom($('#app'))}catch(e){console.error(e)}
 const f=edit&&$(`form[data-k="${edit.k}"]`) as RrForm|null;
 if(f&&D[edit!.k]?.[edit!.id]){const paid=edit!.k==='contracts'&&ops().some(o=>o.contract===edit!.id);for(const el of f.elements)if(el.name){if(!edit!.filled)el.value=(edit!.k==='properties'&&UTILS.some(u=>u[2]===el.name)?accOf(edit!.id,el.name):D[edit!.k][edit!.id][el.name]) as string??'';el.disabled=paid&&['property','rent','day','start'].includes(el.name);if(edit!.k==='drivers'&&el.required&&el.name!=='name'&&!String(D.drivers[edit!.id][el.name]??'').trim())el.required=false}edit!.filled=true}
 for(const[kk,x]of Object.entries(keep)){const j=kk.lastIndexOf('#'),k=kk.slice(0,j),g=document.querySelectorAll<RrForm>(`#app form[data-k="${k}"]`)[+kk.slice(j+1)-1];if(!g)continue;const d=g.closest<HTMLDetailsElement>('details');if(d&&x.open)d.open=true;for(const[n,v,derived]of x.vals){const el=g.elements[n];if(!el||el.disabled||!('value' in el)||el instanceof RadioNodeList)continue;if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===v))continue;el.value=v;if(n==='buyPrice'&&derived)el.dataset.derived=derived}}
 document.querySelectorAll<RrForm>('#app form[data-k="rentals"]').forEach(rbusyUpd);
 try{restoreFleet(restoreVehicle||oldFleet)}catch(e){console.error(e)}restoreVehicle=null;
 if(rpStrip){const strip=document.querySelector('#app .bh-ws');if(strip)strip.scrollLeft=rpStrip}
 purchasePanel();
 try{calPost()}catch(e){console.error(e)}
 if(FSH)try{fsDraw()}catch(e){console.error(e)}
 try{rpMotion()}catch{}
}
// END PART route-render-view
// BEGIN PART route-scheduled-render
function renderSoon(t?:string){if(rsHold>0&&t==='vehicles'){rsWait=true;return}if(rsT)return;rsT=setTimeout(()=>{rsT=0;
 if(document.activeElement?.closest('form,[data-fbox],[data-fi-box]')){if(!rsWait){rsWait=true;document.addEventListener('focusout',()=>setTimeout(()=>{rsWait=false;renderSoon()},0),{once:true})}return}
 rsWait=false;render()},30)}
// END PART route-scheduled-render
