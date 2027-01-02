type Driver={id:string;name:string;passport?:string;void?:boolean};type Rental={id:string;driver?:string;tenant?:string;from:string;vehicle:string;void?:boolean};type Vehicle={id:string;price:number|string};type Doc={id?:string;void?:boolean;link:string;kind:string;name:string;asset:string;date:string;ts:number};type RentalForm=HTMLFormElement&{elements:HTMLFormControlsCollection&{daily?:HTMLInputElement;vehicle?:HTMLInputElement}};type UploadWindow=Window&{claude?:{use(x:string):Promise<{upload(b:Blob):Promise<{id:string}>}|null>}};
declare const D:{drivers:Record<string,Driver>;rentals:Record<string,Rental>;vehicles:Record<string,Vehicle>},today:string;declare let edit:{k:string;id:string}|null;
declare function msg(x:string):void;declare function list(k:'documents'):Doc[];declare function list(k:'drivers'):Driver[];declare function list(k:'rentals'):Rental[];declare function save(c:string,id:string,o:Doc):Promise<unknown>;declare function render():void;declare function esc(x:unknown):string;declare function drvBlack(d:Driver):unknown;declare function assignedNow(r:Rental):boolean;declare function vname(id:string):string;declare function actsOf(id:string):{id:string;type:string}[];declare function B(id:string):string;
// BEGIN PART fallback-document-upload
async function upDoc(inp:HTMLInputElement){const fs=[...inp.files!];for(const f of fs)await upOne(inp,f)}
async function upOne(inp:HTMLInputElement,file:File|undefined){
 const link=inp.dataset.up!,kind=inp.dataset.kind||'Бошқа',say=(t:string)=>msg(t);if(!file)return;
 if(file.size>15728640)return say('Файл 15 МБ дан катта бўлмасин.');
 const h12=[...new Uint8Array(await file.slice(0,12).arrayBuffer())].map(b=>b.toString(16).padStart(2,'0')).join(''),h=h12.slice(0,8);
 const pdf=h==='25504446',webp=h==='52494646'&&h12.slice(16,24)==='57454250';
 if(!pdf&&!webp&&!/^(89504e47|ffd8ff)/.test(h))return say(kind==='Расм'||kind==='Фото'?'Фақат JPG, PNG ёки WEBP расм юкланг.':'Фақат PDF, JPG, PNG ёки WEBP файл юкланг.');
 if((kind==='Расм'||kind==='Фото')&&pdf)return say('Фақат расм юкланг.');
 if(list('documents').some(d=>!d.void&&d.link===link&&(d.kind||'')===(kind||'')&&d.name&&d.name===file.name&&Date.now()-(+d.ts||0)<10*60e3))return say('Бу файл ('+file.name+') яқинда юкланган, такрор юкланмайди.');
 const lab=inp.closest<HTMLElement>('label');if(lab)lab.style.opacity=.5 as unknown as string;say('Юкланмоқда…');
 try{
  let blob:Blob=file,name=pdf?file.name.replace(/[^\w.\- ()А-Яа-яЁёЎўҚқҒғҲҳ]/g,'_').slice(-80):(file.name.replace(/\.\w+$/,'')||'rasm').slice(0,60)+'.jpg';
  if(!pdf)try{const bm=await createImageBitmap(file),k=Math.min(1,(kind==='Расм'||kind==='Фото'?1600:2200)/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d')!.drawImage(bm,0,0,c.width,c.height);const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.88));if(b)blob=b;else name=file.name}catch{name=file.name}
  if(pdf&&!/\.pdf$/i.test(name))name+='.pdf';
  const assets=await (window as UploadWindow).claude?.use('assets');if(!assets)throw 0;
  const a=await assets.upload(blob);
  await save('documents',a.id,{link,kind,name,asset:a.id,date:today,ts:Date.now()});
  say('');render();
 }catch(e){console.error(e);if(lab)lab.style.opacity='';say('Файл юкланмади. Қайта уриниб кўринг.')}
}
// END PART fallback-document-upload
// BEGIN PART fallback-rental-form-guards
function rentDrv(){const cur=edit&&edit.k==='rentals'&&D.rentals[edit.id]?D.rentals[edit.id].driver:'';
 const L=list('drivers').filter(d=>!d.void||d.id===cur).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
 return `<label>Ҳайдовчи<select name="driver" required><option value="">${L.length?'— ҳайдовчини танланг —':'— аввал «+ Янги ҳайдовчи» орқали қўшинг —'}</option>${L.map(d=>`<option value="${esc(d.id)}">${esc(d.name+(d.passport?', '+d.passport:'')+(d.id!==cur&&drvBlack(d)?' ⛔':''))}</option>`).join('')}</select></label>`}
document.addEventListener('change',e=>{const t=e.target as HTMLInputElement;if(!t||t.name!=='vehicle'||!t.form||t.form.dataset.k!=='rentals'||(edit&&edit.k==='rentals'))return;
 const d=t.form.querySelector<HTMLInputElement>('[name="daily"][data-autoprice]'),v=D.vehicles[t.value];if(d&&v&&+v.price>0){d.value=(+v.price) as unknown as string;d2auto(t.form as RentalForm)}});
const d2auto=(f:RentalForm|null)=>{const a=f&&f.querySelector<HTMLInputElement>('[name="daily2"][data-auto2]'),d=f&&f.elements.daily;if(!a||!d||a.dataset.hand||(edit&&edit.k==='rentals'))return;const x=+d.value;a.value=(x>50000?x-50000:'') as string};
document.addEventListener('input',e=>{const t=e.target as HTMLInputElement;if(!t||!t.form||t.form.dataset.k!=='rentals')return;if(t.name==='daily2')t.dataset.hand='1';else if(t.name==='daily')d2auto(t.form as RentalForm)});
const rHold=(vid:string)=>list('rentals').find(r=>!r.void&&r.vehicle===vid&&assignedNow(r));
const rpick=(V:Vehicle[])=>{const eid=edit&&edit.k==='rentals'?edit.id:'';return V.map(v=>({v,h:rHold(v.id)})).map(x=>({...x,h:x.h&&x.h.id!==eid?x.h:null})).sort((a,b)=>((!!a.h) as unknown as number)-((!!b.h) as unknown as number)).map(({v,h})=>[v.id,vname(v.id)+(h?' — банд: '+(h.tenant||'ҳайдовчи'):'')])};
function rbusyUpd(f:RentalForm|null){if(!f||f.dataset.k!=='rentals')return;const el=f.querySelector<HTMLElement>('#rbusy');if(!el)return;const eid=edit&&edit.k==='rentals'?edit.id:'',h=f.elements.vehicle&&rHold(f.elements.vehicle.value);
 if(!h||h.id===eid){el.innerHTML='';el.hidden=true;return}
 const i=actsOf(h.id).find(x=>x.type==='in');el.hidden=false;
 el.innerHTML=`⚠️ Бу машинада ҳозир <b>${esc(h.tenant||'ҳайдовчи')}</b> бор (${esc(h.from||'')} дан). Янги ҳайдовчига беришдан олдин машинани қайтариб олинг.<br>${i?`<button type="button" data-aopen="${esc(i.id)}">🔑 Қайтариб олиш акти</button>`:`<button type="button" data-actnew="in:${esc(h.id)}">🔑 Машинани қайтариб олиш</button>`}`}
document.addEventListener('change',e=>{const t=e.target as HTMLInputElement;if(t&&t.name==='vehicle'&&t.form&&t.form.dataset.k==='rentals')rbusyUpd(t.form as RentalForm)});
// END PART fallback-rental-form-guards
// BEGIN PART fallback-driver-row-and-image-gestures
const drowGo=(r:HTMLElement|null)=>{const id=r&&r.dataset.drow;if(!id||!D.drivers[id])return;const t=document.createElement('button');t.type='button';t.hidden=true;t.dataset.dopen=id;r.appendChild(t);t.click();t.remove()};
document.addEventListener('click',e=>{const r=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>('[data-drow]');if(!r||(e.target as HTMLElement).closest('button,a,input,select,textarea,label,summary'))return;drowGo(r)});
const zAsset=(im:HTMLImageElement|null)=>im&&(im.dataset.zoom||(/\/rp-files\/[^/]+\/([\w-]+)(?:\?|$)/.exec(im.currentSrc||im.src||'')||[])[1])||'';
const zoomOpen=(a:string)=>{if(a&&a.startsWith('c:'))a=a.slice(2);if(!a||document.querySelector('.zoomov'))return;const o=document.createElement('div');o.className='zoomov';o.setAttribute('role','dialog');o.dataset.asset=a;o.innerHTML='<img alt=""><button type="button" class="zx" aria-label="Ёпиш">✕</button>';const im=o.querySelector('img')!;let n=0;const set=()=>{const u=a.startsWith('u:')?a.slice(2):B(a.startsWith('c:')?a.slice(2):a);if(u&&!/^data:image\/gif/.test(u)){im.src=u;return}im.src=u||'';if(++n<40&&o.isConnected)setTimeout(set,300)};set();o.addEventListener('click',ev=>{ev.stopPropagation();o.remove()});document.body.appendChild(o)};
let LP:{x:number;y:number;t:number}|null=null,LPfired=false;
const lpStop=()=>{if(LP){clearTimeout(LP.t);LP=null}};
document.addEventListener('click',e=>{const im=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLImageElement>('img[data-zoom]');if(!im||im.closest('.zoomov')||!im.dataset.zoom)return;e.preventDefault();e.stopPropagation();zoomOpen(im.dataset.zoom)},true);
document.addEventListener('pointerdown',e=>{LPfired=false;lpStop();const im=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLImageElement>('img');if(!im||im.closest('.zoomov'))return;const a=zAsset(im);if(!a)return;LP={x:e.clientX,y:e.clientY,t:setTimeout(()=>{LP=null;LPfired=true;zoomOpen(a)},1000)}},{passive:true,capture:true});
document.addEventListener('pointermove',e=>{if(LP&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>10)lpStop()},{passive:true,capture:true});
['pointerup','pointercancel','scroll'].forEach(n=>document.addEventListener(n,lpStop,{passive:true,capture:true}));
document.addEventListener('click',e=>{if(LPfired){LPfired=false;e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('contextmenu',e=>{const im=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLImageElement>('img');if(im&&!im.closest('.zoomov')&&zAsset(im))e.preventDefault()},true);
document.addEventListener('keydown',e=>{const o=document.querySelector('.zoomov');if(o&&e.key==='Escape')o.remove()});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const r=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>('[data-drow]');if(!r||e.target!==r)return;e.preventDefault();drowGo(r)});
// END PART fallback-driver-row-and-image-gestures