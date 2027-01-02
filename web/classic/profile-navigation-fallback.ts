
type ProfileId=string|number;type ProfileButtons={nav?:string[];home?:string[];row?:string[]};type ProfilePerson={tg_id:ProfileId;photo?:string;name?:string;position?:string;phone?:string;role?:string;buttons?:ProfileButtons};
type ProfileResponse={me:ProfileId;owner?:boolean;list:ProfilePerson[]};type ProfileDraft={tg:ProfileId;nav:string[];home:string[];row:string[]};type ProfileSave={tg_id?:ProfileId;buttons?:ProfileButtons;photo?:string;name?:string;position?:string;phone?:string};type ProfileError={message?:string};type ProfilePhotoResult={ok:boolean;error?:string;set:ProfileId[];same:ProfileId[];none:ProfileId[]};
type ProfileRpc={rpc(name:'rp_profiles_get'):Promise<{data:ProfileResponse|null;error:ProfileError|null}>;rpc(name:'rp_profile_save',args:{p:ProfileSave}):Promise<{data:ProfileResponse|null;error:ProfileError|null}>;functions:{invoke(name:'rp-tgphoto',args:{body:{tg_id?:ProfileId;refresh?:boolean}}):Promise<{data:ProfilePhotoResult|null;error:ProfileError|null}>}};
declare const RPDB:{sb:ProfileRpc},pages:Record<string,readonly string[]>,classic:boolean;declare function B(s:string):string;declare function esc(s:unknown):string;declare function render():void;declare function hxH(s:string):string;declare function empty(t:string):string;declare function card(t:string,h:string):string;declare function hmv():string;declare function msg(s:string,ok?:boolean):void;interface Window{RPDB?:typeof RPDB;RPR?:{has(k:string):boolean};claude?:{use(k:'assets'):Promise<{upload(f:Blob):Promise<{id:string}>}|null>}}declare const RPR:{has(k:string):boolean};
// BEGIN PART fallback-profile-display
var PROF:ProfileResponse|null=(()=>{try{return JSON.parse(localStorage.getItem('rp-prof')||'null')}catch{return null}})(),profBusy=false,profTried=false;
async function profLoad(){if(profBusy||!window.RPDB||!RPDB.sb)return;profBusy=true;profTried=true;
 try{const{data,error}=await RPDB.sb.rpc('rp_profiles_get');if(!error){PROF=data||null;try{localStorage.setItem('rp-prof',JSON.stringify(PROF))}catch{}render();tgAuto()}}catch{}finally{profBusy=false}}
// 15.12: профиль расми Telegram'даги расмдан олинади (rp-tgphoto). Расми йўқ одам бўлса, илова очилганда бир марта ўзи олади.
var tgAutoDone=false;
async function tgPhoto(body:{tg_id?:ProfileId;refresh?:boolean}){const{data,error}=await RPDB.sb.functions.invoke('rp-tgphoto',{body:body||{}});if(error||!data||!data.ok)throw new Error(error&&error.message||data&&data.error||'server');return data}
async function tgAuto(){if(tgAutoDone||!PROF||!Array.isArray(PROF.list)||document.documentElement.classList.contains('ro'))return;if(!PROF.list.some(p=>!p.photo))return;tgAutoDone=true;
 try{const r=await tgPhoto({});if(r.set&&r.set.length){profBusy=false;await profLoad()}}catch{}}
document.addEventListener('rp-authed',profLoad);
const profMe=()=>PROF&&Array.isArray(PROF.list)?PROF.list.find(p=>p.tg_id===PROF!.me):null;
const profAv=(p:ProfilePerson|null|undefined,cls:string)=>p&&p.photo?`<img src="${B(p.photo)}" alt="" class="${cls}">`:`<span class="${cls} pf-ph">${esc(String(p&&p.name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?')}</span>`;
// A8: typed profile page view; the existing RPC, permissions and event handlers remain authoritative.
function profPageData(){
 if(!PROF){if(!profBusy)profLoad();return{loading:true,owner:false,ro:false,rows:[]}}
 const str=(x:unknown)=>String(x||'');
 return{loading:false,owner:!!PROF.owner,ro:document.documentElement.classList.contains('ro'),rows:PROF.list.map(p=>({id:String(p.tg_id??''),name:str(p.name),position:str(p.position),phone:str(p.phone),me:p.tg_id===PROF!.me,ownerRole:p.role==='owner',photo:p.photo?B(p.photo):'',initials:String(p.name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?'}))}
}
function profPage(){return window.RPR&&RPR.has('profile')?'<div data-rpr="profile" style="display:contents"></div>':hxH(profPageH())}
function profPageH(){
 if(!PROF){if(!profBusy)profLoad();return `<h1>👤 Профиль</h1>`+empty('Профиль юкланмоқда… Интернет борлигини текширинг.')}
 const own=!!PROF.owner,ro=document.documentElement.classList.contains('ro');
 const box=(p:ProfilePerson)=>{const me=p.tg_id===PROF!.me,t=esc(p.tg_id);
  const inp=(k:string,l:string,v:string|undefined,ok:boolean,ph?:string)=>ok?`<label class="pf-f">${l}<input data-pf="${k}" data-tg="${t}" value="${esc(v||'')}" maxlength="${k==='phone'?30:60}" ${k==='phone'?'inputmode="tel" placeholder="+998 90 123 45 67"':ph?`placeholder="${ph}"`:''}></label>`:`<p class="pf-ro"><small>${l}</small><b>${esc(v||'—')}</b></p>`;
  return `<div class="c pf-card">${profAv(p,'pf-big')}<div class="pf-body"><p class="pf-who"><b>${esc(p.name||'—')}</b>${me?' <small>(сиз)</small>':''}${p.role==='owner'?' <small>· бош админ</small>':''}</p>`
  +inp('name','Исм',p.name,own,'Исми')+inp('position','Лавозим',p.position,own,'Масалан: Менежер')+inp('phone','Телефон',p.phone,own||me)
  +((own||me)&&!ro?`<p><button type="button" data-pftg="${t}">📷 Telegram'даги расмни олиш</button></p>`:'')
  +((own||me)?`<p><button type="button" class="p" data-pfsave="${t}">Сақлаш</button>${p.photo?` <button type="button" data-pfnophoto="${t}">Расмни олиб ташлаш</button>`:''}</p>`:'')+`</div></div>`};
 return `<h1>👤 Профиль</h1>`+(own?`<p class="m">Ҳамма ходимларнинг профили. Исм ва лавозимни фақат сиз ўзгартирасиз, телефон ва расмни ходимнинг ўзи ҳам ўзгартира олади.</p>`:`<p class="m">Телефонингизни ўзгартиришингиз мумкин, расм Telegram'дан олинади. Исм ва лавозимни бош админ ёзади.</p>`)
  +PROF.list.map(box).join('')}
const profErr=(e:unknown)=>{const s=String(e&&(e as ProfileError).message||e);return /owner_only/.test(s)?'Бу ўзгаришни фақат бош админ қила олади.':/bad_phone/.test(s)?'Телефон рақам нотўғри. Масалан: +998 90 123 45 67':/not_allowed/.test(s)?'Сизга рухсат йўқ.':'Сақланмади: '+s}
async function profSave(body:ProfileSave){const{data,error}=await RPDB.sb.rpc('rp_profile_save',{p:body});if(error)throw new Error(error.message);PROF=data;try{localStorage.setItem('rp-prof',JSON.stringify(PROF))}catch{}render()}
// END PART fallback-profile-display
// BEGIN PART fallback-profile-navigation
const NAVDEF=['objects','money','reports'],HSDEF=['hs_obj','hs_today','hs_late','hs_soon','hs_ops','hs_rem','hs_exp'];
const ROWALL=['hs_drv','hs_docs',...HSDEF],ROWDEF=['hs_drv','hs_docs'];
const NAVOK=(k:string)=>!!pages[k]&&!['home','menu','perm','mcpkeys','zalog'].includes(k)&&!k.startsWith('hs_');
function btnsOf(p:ProfilePerson|null|undefined){const b=p&&p.buttons||{};return{nav:Array.isArray(b.nav)?[...new Set(b.nav)].filter(NAVOK).slice(0,3):NAVDEF.slice(),home:Array.isArray(b.home)?[...new Set(b.home)].filter(k=>HSDEF.includes(k)):HSDEF.slice(),row:Array.isArray(b.row)?[...new Set(b.row)].filter(k=>ROWALL.includes(k)):ROWDEF.slice()}}
const MAINF=()=>['home',...btnsOf(profMe()).nav,'menu'];
// v262: пастки меню бўлимга қараб: 🚗 Машиналар бўлимида — машиналар, ҳайдовчилар, ҳисобот; 🏢 Квартиралар бўлимида — квартиралар, ижарачилар, ҳисобот; Умумийда — ҳозиргидек (Тугмаларим созламаси)
const MAINS=()=>{if(!classic)return ['home',...(Array.isArray(profMe()?.buttons?.nav)?btnsOf(profMe()).nav:['vehicles','money','control']),'menu'].reduce((L,k,i,A)=>{ // v308: «Назорат» ўрнида, ўртада «+». Назорат қўнғироқчада ва бош саҳифада қолади; фақат кўрадиганларга «+» керак эмас
  const add=A.includes('control')&&!document.documentElement.classList.contains('ro');if(!(add&&k==='control'))L.push(k);if(add&&A.filter(q=>q!=='control').indexOf(k)===1&&k!=='control')L.push('hs_add');return L},[] as string[]);const v=typeof hmv==='function'?hmv():'all';return v==='car'?['home','vehicles','drivers','reports','menu']:v==='apt'?['home','properties','contracts','reports','menu']:MAINF()};
const NAVL=()=>{if(!classic)return {home:'Асосий',vehicles:'Машиналар',money:'Тўловлар',drivers:'Ҳайдовчи',hs_add:'Қўшиш'};const v=typeof hmv==='function'?hmv():'all';return v==='all'?{}:{vehicles:'Машина',properties:'Квартира',contracts:'Ижарачи',drivers:'Ҳайдовчи',reports:'Ҳисобот'}};
var btnTg:ProfileId|null=null,btnEd:ProfileDraft|null=null;
// A8 typed button editor. Same btnEd initialization and allowed options, no new save path.
function btnPageData(){
 if(!PROF){if(!profBusy)profLoad();return{loading:true,people:[],selected:'',nav:[],home:[],navFree:[],homeFree:[],homeTotal:HSDEF.length}}
 const own=!!PROF.owner;if(!btnTg||!PROF.list.some(p=>p.tg_id===btnTg))btnTg=PROF.me;
 const who=PROF.list.find(p=>p.tg_id===btnTg);if(!btnEd||btnEd.tg!==btnTg)btnEd={tg:btnTg!,...btnsOf(who)};
 const T=(k:string)=>k==='control'?'＋ Қўшиш (Назорат қўнғироқчада)':String(pages[k]?pages[k][0]:k),items=(a:string[])=>a.map(id=>({id,label:T(id)}));
 return{loading:false,people:own&&PROF.list.length>1?PROF.list.map(p=>({id:String(p.tg_id),label:String(p.name||p.tg_id)+(p.tg_id===PROF!.me?' (сиз)':'')})):[],selected:String(btnTg),nav:items(btnEd.nav),home:items(btnEd.home),navFree:items(Object.keys(pages).filter(NAVOK).filter(k=>!btnEd!.nav.includes(k))),homeFree:items(HSDEF.filter(k=>!btnEd!.home.includes(k))),homeTotal:HSDEF.length}
}
function btnPage(){return window.RPR&&RPR.has('btns')?'<div data-rpr="btns" style="display:contents"></div>':hxH(btnPageH())}
function btnPageH(){
 if(!PROF){if(!profBusy)profLoad();return `<h1>🧩 Тугмаларим</h1>`+empty('Юкланмоқда… Интернет борлигини текширинг.')}
 const own=!!PROF.owner;if(!btnTg||!PROF.list.some(p=>p.tg_id===btnTg))btnTg=PROF.me;
 const who=PROF.list.find(p=>p.tg_id===btnTg);if(!btnEd||btnEd.tg!==btnTg)btnEd={tg:btnTg!,...btnsOf(who)};
 const T=(k:string)=>k==='control'?'＋ Қўшиш (Назорат қўнғироқчада)':esc(pages[k]?pages[k][0]:k);
 const rows=(l:string,arr:string[])=>arr.map((k,i)=>`<div class="bt-row"><b>${T(k)}</b><button type="button" data-bt="up" data-bl="${l}" data-bi="${i}" ${i===0?'disabled':''} aria-label="Юқорига">↑</button><button type="button" data-bt="dn" data-bl="${l}" data-bi="${i}" ${i===arr.length-1?'disabled':''} aria-label="Пастга">↓</button><button type="button" data-bt="del" data-bl="${l}" data-bi="${i}" aria-label="Яшириш">✕</button></div>`).join('');
 const adds=(l:string,keys:string[],full:boolean)=>keys.length?`<p class="bt-add"><small>Қўшиш:</small> ${keys.map(k=>`<button type="button" data-bt="add" data-bl="${l}" data-bk="${esc(k)}" ${full?'disabled':''}>+ ${T(k)}</button>`).join(' ')}</p>`:'';
 const navAll=Object.keys(pages).filter(NAVOK),navFree=navAll.filter(k=>!btnEd!.nav.includes(k)),homeFree=HSDEF.filter(k=>!btnEd!.home.includes(k));
 return `<h1>🧩 Тугмаларим</h1><p class="m">Ўзгартиринг ва «Сақлаш»ни босинг. Яширилган бўлим «Яна» ичида қолади.</p>`
 +(own&&PROF.list.length>1?`<label class="pf-f">Кимнинг тугмалари<select data-btntg>${PROF.list.map(p=>`<option value="${esc(p.tg_id)}" ${p.tg_id===btnTg?'selected':''}>${esc(p.name||p.tg_id)}${p.tg_id===PROF!.me?' (сиз)':''}</option>`).join('')}</select></label>`:'')
 +card(`Пастки қатор (${btnEd.nav.length}/3)`,`<p class="m"><small>«Бош саҳифа» ва «Яна» доим туради. Ўртада 3 тагача бўлим.</small></p>`+(rows('nav',btnEd.nav)||empty('Ўртада бўлим йўқ.'))+adds('nav',navFree,btnEd.nav.length>=3))
 +card(`Бош саҳифа тугмалари (${btnEd.home.length}/${HSDEF.length})`,(rows('home',btnEd.home)||empty('Ҳамма тугма яширилган.'))+adds('home',homeFree,false))
 +`<p><button type="button" class="p" data-bt="save">Сақлаш</button> <button type="button" data-bt="reset">Асл ҳолга қайтариш</button></p>`}
// END PART fallback-profile-navigation
// BEGIN PART fallback-profile-actions
document.addEventListener('click',async e=>{const b=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>('[data-bt]');if(!b||!btnEd)return;
 const k=b.dataset.bt,l=b.dataset.bl,i=+b.dataset.bi!,a=l?btnEd[l as keyof Pick<ProfileDraft,'nav'|'home'|'row'>]:null;
 try{
  if(k==='up'&&i>0)[a![i-1],a![i]]=[a![i],a![i-1]];
  else if(k==='dn'&&i<a!.length-1)[a![i+1],a![i]]=[a![i],a![i+1]];
  else if(k==='del')a!.splice(i,1);
  else if(k==='add'){if(!a!.includes(b.dataset.bk!)&&!(l==='nav'&&a!.length>=3))a!.push(b.dataset.bk!)}
  else if(k==='save'){await profSave({tg_id:btnEd.tg,buttons:{nav:btnEd.nav,home:btnEd.home}});btnEd=null;msg('Сақланди.',true);return}
  else if(k==='reset'){if(!confirm('Тугмалар асл ҳолига қайтсинми?'))return;await profSave({tg_id:btnEd.tg,buttons:{}});btnEd=null;msg('Асл ҳолига қайтди.',true);return}
  render()}catch(er){msg(/bad_buttons/.test(String(er&&(er as ProfileError).message))?'Тугмалар нотўғри танланган.':profErr(er))}});
document.addEventListener('change',e=>{const t=e.target as HTMLInputElement;if(t&&t.matches&&t.matches('[data-btntg]')){btnTg=t.value;btnEd=null;render()}});
document.addEventListener('click',async e=>{const b=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLButtonElement>('[data-pftg]');if(!b)return;const t=b.dataset.pftg!;b.disabled=true;msg("Telegram'дан расм олинмоқда…",true);
 try{const r=await tgPhoto({tg_id:t,refresh:true});if(r.set.includes(t)||r.same.includes(t)){profBusy=false;await profLoad();msg('Расм қўйилди.',true)}
  else if(r.none.includes(t))msg("Telegram'да расм йўқ ёки яширилган. Telegram → Созламалар → Махфийлик → Профиль расми: «Ҳамма» қилинг ва қайта босинг.");
  else msg('Расм олинмади. Бироздан кейин қайта босинг.')}
 catch(er){msg(/owner_only/.test(String(er&&(er as ProfileError).message))?'Бу ўзгаришни фақат бош админ қила олади.':'Расм олинмади. Интернетни текшириб, қайта босинг.')}finally{b.disabled=false}});
document.addEventListener('click',async e=>{const b=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>('[data-pfsave],[data-pfnophoto]');if(!b)return;
 try{if(b.dataset.pfnophoto){if(!confirm('Расм олиб ташлансинми?'))return;await profSave({tg_id:b.dataset.pfnophoto,photo:''});msg('Расм олиб ташланди.',true);return}
  const t=b.dataset.pfsave!,body:ProfileSave={tg_id:t};document.querySelectorAll<HTMLInputElement>('[data-pf][data-tg="'+CSS.escape(t)+'"]').forEach(i=>body[i.dataset.pf as keyof Pick<ProfileSave,'name'|'position'|'phone'>]=i.value.trim());
  await profSave(body);msg('Сақланди.',true)}catch(er){msg(profErr(er))}});
document.addEventListener('change',async e=>{const inp=e.target as HTMLInputElement;if(!inp||!inp.dataset||!inp.dataset.pfphoto)return;const f=inp.files&&inp.files[0];if(!f)return;
 if(!/^image\/(jpeg|png|webp)$/.test(f.type)){msg('Фақат JPG, PNG ёки WEBP расм юкланг.');inp.value='';return}
 msg('Расм юкланмоқда…',true);
 try{let blob:Blob=f;try{const bm=await createImageBitmap(f),k=Math.min(1,512/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d')!.drawImage(bm,0,0,c.width,c.height);const x=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.88));if(x)blob=x}catch{}
  const assets=await window.claude?.use('assets');if(!assets)throw new Error('файл омбори уланмаган');
  const a=await assets.upload(blob);await profSave({tg_id:inp.dataset.pfphoto,photo:a.id});msg('Расм сақланди.',true)}
 catch(er){msg(/row-level|policy|403/i.test(String(er&&(er as ProfileError).message))?'Расм юклаш учун ёзиш ҳуқуқи керак.':profErr(er))}});
// END PART fallback-profile-actions