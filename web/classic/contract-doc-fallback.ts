
type ContractRent={id?:string;vehicle:string;driver?:string;tenant?:string;passport?:string;license?:string;phone?:string;from:string;daily:number;depositNote?:string;sigOwner?:string;sigTenant?:string;sigAt?:string;signOk?:boolean;signSentAt?:string};
type ContractVehicle={brand?:string;model?:string;name?:string;plate?:string;year?:number|string;color?:string;vin?:string;techpass?:string};
type ContractDriver={name?:string;passport?:string;license?:string;phone?:string;cat?:string;home?:string};
type ContractDoc={void?:boolean;asset:string;link:string;kind?:string;name?:string;side?:string;ts?:number|string};
type ContractImage={src:string;w:number;h:number};type ContractPass={imgs:ContractImage[];note?:string};type ContractPage={title:string;sub:string;body:string};
declare const D:{vehicles:Record<string,ContractVehicle>;drivers:Record<string,ContractDriver>;rentals:Record<string,ContractRent>},today:string,vsel:string;
declare function cvCompactOn():boolean;declare function esc(x:unknown):string;declare function fdt(d:string):string;declare function num(n:number):string;declare function offA(r:ContractRent):number;declare function depTxt(r:ContractRent):string;declare function vname(id:string):string;
declare function list(k:'documents'):ContractDoc[];declare function save(t:'rentals',id:string,v:ContractRent):Promise<unknown>;declare function save(t:'documents',id:string,v:{link:string;kind:string;name:string;asset:string;date:string}):Promise<unknown>;declare function render():void;declare function msg(s:string,success?:boolean):void;
interface Window{assetData?:(id:string)=>Promise<string>;claude?:{use(k:'downloads'):Promise<{save(o:{filename:string;data:BlobPart}):Promise<{bot?:boolean}|null>}|null>;use(k:'assets'):Promise<{upload(f:File):Promise<{id:string}>}|null>}}
declare function loadPdfModule():Promise<{htmlPdf(pages:ContractPage[],day:string):Promise<BlobPart>}>;declare const RPDB:{sb:{auth:{getSession():Promise<{data:{session:{access_token:string}|null}}>}}};declare const RP_CONFIG:{url:string;key:string};
// BEGIN PART vehicle-calendar-gesture
let CVSW:{id:number;x:number;y:number;vid:string;g:Element}|null=null,CVSKIP=0;
document.addEventListener('pointerdown',e=>{if(!cvCompactOn()||!vsel||!e.isPrimary||e.button!==0)return;const g=(e.target as HTMLElement).closest('#cvcal .cal');if(g){CVSKIP=0;CVSW={id:e.pointerId,x:e.clientX,y:e.clientY,vid:vsel,g}}},true);
document.addEventListener('pointercancel',()=>{CVSW=null},true);
document.addEventListener('pointerup',e=>{const a=CVSW;CVSW=null;if(!a||a.id!==e.pointerId||vsel!==a.vid)return;const dx=e.clientX-a.x,dy=e.clientY-a.y;if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.4)return;CVSKIP=performance.now()+350;const nav=a.g.closest('.kc')?.querySelectorAll<HTMLElement>('[data-calm]');const b=nav?.[dx<0?1:0];if(b)b.click()},true);
document.addEventListener('click',e=>{if(CVSKIP>performance.now()&&(e.target as HTMLElement).closest('#cvcal .cal')){e.preventDefault();e.stopImmediatePropagation()}},true);
// END PART vehicle-calendar-gesture
// BEGIN PART rental-contract-document
function contractPages(r:ContractRent,pass:ContractPass){const v=D.vehicles[r.vehicle]||{},dr=(r.driver&&D.drivers[r.driver])||{},e=(x:unknown)=>esc(x||'—'),kv=(a:string,b:string)=>`<tr><td style="width:42%;color:#475569">${a}</td><td><b>${b}</b></td></tr>`;
 const veh=[v.brand,v.model].filter(Boolean).join(' ')||v.name||'',off=offA(r);
 const p1=`<div class="cmp"><p>Тошкент ш., ${fdt(r.from)}</p><p><b>Ижарага берувчи:</b> «Rent Manzul» (кейинги ўринларда «Ижарага берувчи»).<br><b>Ижарачи (ҳайдовчи):</b> ${e(r.tenant||dr.name)} (кейинги ўринларда «Ижарачи»).</p>
<div class="two"><div><h3>Ижарачи маълумотлари</h3><table>${kv('Ф.И.Ш.',e(r.tenant||dr.name))}${kv('Паспорт / ID',e(r.passport||dr.passport))}${kv('Ҳайдовчилик гувоҳномаси',e(r.license||dr.license)+(dr.cat?', тоифа '+esc(dr.cat):''))}${kv('Телефон',e(r.phone||dr.phone))}${kv('Яшаш манзили',e(dr.home))}</table></div>
<div><h3>Автомобиль</h3><table>${kv('Русуми',e(veh))}${kv('Давлат рақами',e(v.plate))}${kv('Ишлаб чиқарилган йили',e(v.year))}${kv('Ранги',e(v.color))}${kv('VIN / кузов',e(v.vin))}${kv('Техпаспорт',e(v.techpass))}</table></div></div>
<h3>Асосий шартлар</h3><table>${kv('Берилган сана',fdt(r.from))}${kv('Кунлик тўлов',r.daily?num(r.daily)+' сўм':'—')}${off?kv('Дам олиш кунлари','ҳар 30 кунда '+off+' кун (тўловсиз)'):''}${kv('Депозит (гаров)',depTxt(r)?esc(depTxt(r))+(r.depositNote?' ('+esc(r.depositNote)+')':''):'—')}</table>`;
 const T=['Ижарага берувчи автомобилни Ижарачига вақтинча фойдаланиш учун беради. Автомобиль Ижарага берувчининг мулки бўлиб қолади.',
 `Шартнома ${fdt(r.from)} дан кучга киради ва тарафлардан бири 3 кун олдин огоҳлантириб бекор қилгунча амал қилади.`,
 `Ижарачи кунлик тўловни${r.daily?' ('+num(r.daily)+' сўм)':''} ҳар куни соат 21:00 гача тўлайди. Тўлов чекини Telegram ботга (@manzul_rentbot) юборади.`,
 `Ҳар 30 кунлик ижара даврида Ижарачига ${offA(r)} кун дам олиш куни берилади. Дам олиш кунларини Ижарага берувчи белгилайди. Бу кунлар учун ижара тўлови олинмайди.`,
 `Автомобиль камида 1 ойга (30 кун) берилади. Ижарачи автомобилни 1 ойдан олдин қайтарса, 3 кунлик ижара тўлови${r.daily?' ('+num(3*r.daily)+' сўм)':''} депозитдан ушлаб қолинади.`,
 'Тўлов 3 кундан ортиқ кечикса, Ижарага берувчи автомобилни огоҳлантирмасдан қайтариб олишга ҳақли.',
 'Депозит автомобиль Ижарага берувчига топширилган кундан бошлаб 1 ой (30 кун) ўтгач қайтарилади, чунки ижара даврига тегишли йўл ҳаракати штрафлари шу муддат ичида келиб тушиши мумкин. Депозитдан тўланмаган ижара тўлови, штрафлар ва Ижарачи айби билан етказилган зарар суммаси ушлаб қолинади, қолган қисми Ижарачига тўлиқ қайтарилади.',
 'Ижара даврида келган йўл ҳаракати штрафларини Ижарачи ўз ҳисобидан тўлайди.',
 'Ижарачи айби билан бўлган ЙТҲ (ДТП) ёки автомобилга етказилган зарарни Ижарачи зудлик билан ўз ҳисобидан тузатиб беради ёки қоплайди. ЙТҲ бўлса дарҳол Ижарага берувчига ва ЙПХга хабар беради.',
 'Автомобилни бошқариш вақтида спиртли ичимликлар ва кучли таъсир қилувчи моддалар (наркотик) истеъмол қилиш қатъиян тақиқланади.',
 'Ижарачи автомобилнинг техник созлигини доимий кузатиб боради ва уни тоза, соз ҳолатда сақлайди.',
 'Ижарачи автомобилни Ижарага берувчининг рухсатисиз ўзбошимчалик билан устага (сервисга) кўрсатиши ёки таъмирлатиши мумкин эмас. Автомобилга оид ҳар бир ҳолат ҳақида Ижарага берувчини олдиндан хабардор қилади.',
 'Автомобилни бошқа шахсга бошқаришга бериш, қайта ижарага бериш ёки гаровга қўйиш тақиқланади.',
 'Автомобиль GPS орқали кузатилади. Тезликни 120 км/соатдан ошириш ва Ижарага берувчининг рухсатисиз Тошкентдан 45 км дан узоққа чиқиш тақиқланади.',
 'Мой алмаштириш ва режали техник хизмат Ижарага берувчи ҳисобидан. Ижарачи ҳар қандай носозлик ҳақида дарҳол хабар беради ва автомобилни белгиланган вақтда хизматга олиб келади.',
 'Автомобиль бериш ва қайтариб олишда расмли акт тузилади. Қайтаришда автомобиль топширилгандаги ҳолатда бўлиши керак (табиий эскиришдан ташқари).'];
 const sign='';
 const p2=`<h3>Шартнома шартлари</h3><ol>${T.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol>${sign}<div class="sig"><div>Ижарага берувчи: «Rent Manzul»<br>${r.sigOwner?`<img src="${esc(r.sigOwner)}" style="height:52px;display:block">`:'<br>имзо ________________'}</div><div>Ижарачи: ${e(r.tenant||dr.name)}<br>${r.sigTenant?`<img src="${esc(r.sigTenant)}" style="height:52px;display:block">`:'<br>имзо ________________'}</div></div>${r.sigAt?`<p style="font-size:11px;color:#64748b">Имзоланган: ${esc(fdt(r.sigAt.slice(0,10)))} ${esc(r.sigAt.slice(11,16))}</p>`:''}</div>`;
 const sub=(v.plate||'')+' · '+(r.tenant||dr.name||'');
 // орқа бет: ижарачи паспортининг нусхаси (битта варақнинг орқасига чоп этиш учун)
 const ps=(pass&&pass.imgs)||[],nm=e(r.tenant||dr.name);
 const p3=ps.length?`<div class="cpy"><p class="cpyh">Ижарачи: <b>${nm}</b> · паспорт / ID нусхаси · шартнома ${fdt(r.from)}</p>${ps.map(x=>`<div class="cpyi${ps.length>1?' two2':''}"><img src="${esc(x.src)}" data-hi="1" alt=""></div>`).join('')}</div>`
  :`<div class="cpy"><p class="cpyh">Ижарачи: <b>${nm}</b> · шартнома ${fdt(r.from)}</p><div class="cpyn">${esc((pass&&pass.note)||'Ҳайдовчининг паспорти иловага юкланмаган.')}<br><small>Паспорт нусхасини шу бетга қўлда илова қилинг ёки ҳайдовчи карточкасига паспорт расмини юклаб, PDF ни қайта олинг.</small></div></div>`;
 return[{title:'Автомобиль ижара шартномаси',sub,body:p1+p2},{title:'Ижарачи паспорти нусхаси',sub,body:p3}]}
function sigPad(rid:string){const r=D.rentals[rid];if(!r)return;const ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.85);overflow:auto;padding:14px;color:#fff;font:15px system-ui';
 const box=(k:string,t:string)=>`<div style="margin:10px 0"><b>${t}</b><canvas data-sk="${k}" width="600" height="220" style="display:block;width:100%;max-width:600px;height:auto;aspect-ratio:600/220;background:#fff;border-radius:10px;touch-action:none;margin-top:6px"></canvas><button type="button" data-sclr="${k}" style="margin-top:6px">🧹 Тозалаш</button></div>`;
 ov.innerHTML=`<h2 style="margin:0 0 4px">✍️ Шартномани имзолаш</h2><small>${esc(vname(r.vehicle))} · ${esc(r.tenant||'')}. Бармоқ билан оқ жойга имзо чизинг.</small>${box('o','Ижарага берувчи («Rent Manzul»)')}${box('t','Ижарачи: '+esc(r.tenant||''))}<div data-serr style="color:#fca5a5;margin-top:8px"></div><div style="display:flex;gap:10px;margin-top:12px"><button type="button" data-sok class="p">💾 Сақлаш</button><button type="button" data-sno>Бекор қилиш</button></div>`;
 document.body.appendChild(ov);const drawn:Record<string,boolean>={};
 ov.querySelectorAll('canvas').forEach(cv=>{const x=cv.getContext('2d')!;x.lineWidth=3.2;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#0b2a6f';let d=false;
  const pt=(e:PointerEvent)=>{const R=cv.getBoundingClientRect();return[(e.clientX-R.left)*cv.width/R.width,(e.clientY-R.top)*cv.height/R.height]};
  cv.onpointerdown=e=>{d=true;cv.setPointerCapture(e.pointerId);const[a,b]=pt(e);x.beginPath();x.moveTo(a,b);drawn[cv.dataset.sk!]=true};
  cv.onpointermove=e=>{if(!d)return;const[a,b]=pt(e);x.lineTo(a,b);x.stroke()};cv.onpointerup=cv.onpointercancel=()=>d=false});
 ov.addEventListener('click',async e=>{const t=e.target as HTMLElement;
  if(t.dataset.sclr){const cv=ov.querySelector<HTMLCanvasElement>(`canvas[data-sk="${t.dataset.sclr}"]`)!;cv.getContext('2d')!.clearRect(0,0,cv.width,cv.height);drawn[t.dataset.sclr]=false}
  if(t.hasAttribute('data-sno'))ov.remove();
  if(t.hasAttribute('data-sok')){if(!drawn.o||!drawn.t){ov.querySelector('[data-serr]')!.textContent='⚠️ Иккала томон ҳам имзо чизиши керак.';return}
   const img=(k:string)=>ov.querySelector<HTMLCanvasElement>(`canvas[data-sk="${k}"]`)!.toDataURL('image/png');
   const now=new Date(Date.now()+5*3600e3).toISOString();
   await save('rentals',rid,{...D.rentals[rid],sigOwner:img('o'),sigTenant:img('t'),sigAt:now});ov.remove();render();msg('✅ Имзолар сақланди. Энди «📄 Шартномани кўриш» имзоли бўлиб чиқади.',true)}});}
// шартноманинг орқа бети учун ҳайдовчи паспортининг расмлари: олди, MRZ томони, орқаси; ҳар томондан энг янгиси, кўпи билан 2 та
function passDocs(r:ContractRent){if(!r.driver)return{imgs:[],pdf:false};const SO:Record<string,number>={front:0,mrz:1,back:2};
 const all=list('documents').filter(d=>!d.void&&d.asset&&d.link==='d:'+r.driver&&/^Паспорт/.test(d.kind||''));
 const imgs=all.filter(d=>!/\.pdf$/i.test(d.name||'')).sort((a,b)=>((SO[a.side!]??3)-(SO[b.side!]??3))||((+b.ts!||0)-(+a.ts!||0)));
 const seen=new Set(),pick=[];for(const d of imgs){const k=d.side||('x'+pick.length);if(seen.has(k))continue;seen.add(k);pick.push(d);if(pick.length===2)break}
 return{imgs:pick,pdf:!pick.length&&all.length>0}}
// паспорт расми: асл ранги, юқори сифат (узун томони 2600px гача), хира бўлса контраст ўзи тўғриланади
const sharpImg=(src:string)=>new Promise<ContractImage|null>(ok=>{const im=new Image();im.onload=()=>{try{const k=Math.min(1,2600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d')!;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
 const d=x.getImageData(0,0,c.width,c.height),a=d.data,H=new Array(256).fill(0);let n=0;for(let i=0;i<a.length;i+=16){H[Math.round(.299*a[i]+.587*a[i+1]+.114*a[i+2])]++;n++}
 let lo=0,hi=255,t=0;for(;lo<255;lo++){t+=H[lo];if(t>n*.01)break}t=0;for(;hi>0;hi--){t+=H[hi];if(t>n*.01)break}
 if(hi-lo>20&&(lo>6||hi<249)){const f=255/(hi-lo);for(let i=0;i<a.length;i+=4){a[i]=(a[i]-lo)*f;a[i+1]=(a[i+1]-lo)*f;a[i+2]=(a[i+2]-lo)*f}x.putImageData(d,0,0)}
 ok({src:c.toDataURL('image/jpeg',.95),w:c.width,h:c.height})}catch{ok(null)}};im.onerror=()=>ok(null);im.src=src});
async function passPack(r:ContractRent){const P=passDocs(r),imgs=[];
 for(const d of P.imgs){const raw=window.assetData?await window.assetData(d.asset):'';const g=raw?await sharpImg(raw):null;if(g)imgs.push(g)}
 return{imgs,note:imgs.length?'':P.pdf?'Ҳайдовчининг паспорти иловага PDF файл бўлиб юкланган, уни бу бетга расм қилиб қўйиб бўлмади.':P.imgs.length?'Паспорт расмини очиб бўлмади.':'Ҳайдовчининг паспорти иловага юкланмаган.'}}
function rpContractPreview(pages:ContractPage[]){
 const dialog=document.createElement('dialog');dialog.className='rp-contract';
 dialog.setAttribute('aria-label','Шартномани кўриш');
 dialog.innerHTML='<div><button type="button">Ёпиш</button> <button type="button">Чоп этиш / PDF</button></div><p>PDF кутубхонаси юкланмади. Шартнома экранда очилди. Ҳеч кимга юборилмади.</p>';
 const frame=document.createElement('iframe');
 frame.title='Шартнома';frame.setAttribute('sandbox','allow-same-origin allow-modals');
 frame.srcdoc=`<!doctype html><html lang="uz-Cyrl"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'"><style>body{font:16px/1.45 system-ui;overflow-wrap:anywhere;margin:12px}h1{font-size:21px}img{max-width:100%}table{width:100%;border-collapse:collapse}td{padding:4px;border:1px solid #ddd}section+section{break-before:page}@media print{body{font-size:10pt}}</style><body>${pages.map(p=>'<section><h1>'+esc(p.title)+'</h1><p>'+esc(p.sub)+'</p>'+p.body+'</section>').join('')}</body></html>`;
 dialog.append(frame);document.body.append(dialog);
 dialog.querySelector('button')!.onclick=()=>dialog.close();
 dialog.querySelectorAll('button')[1].onclick=()=>frame.contentWindow?.print();
 dialog.onclose=()=>dialog.remove();dialog.showModal();msg('');
}
async function rentPdf(rid:string,send:boolean){const r={...D.rentals[rid],id:rid};if(!r.vehicle)return;
 try{msg('Шартнома PDF тайёрланмоқда…',true);const pages=contractPages(r,await passPack(r));let bytes:BlobPart;
  try{const{htmlPdf}=await loadPdfModule();bytes=await htmlPdf(pages,today)}
  catch(err){if(send){msg('PDF тайёрланмади. Шартнома юборилмади.');return}return rpContractPreview(pages)}
  if(!send){const dl=await window.claude?.use('downloads');const sv=await dl!.save({filename:`shartnoma-${String(D.vehicles[r.vehicle]?.plate||'').replace(/\s/g,'')}.pdf`,data:bytes});return msg(sv&&sv.bot?'✅ Шартнома PDF Telegram ботга (сизга) юборилди.':'Тайёр.',true)}
  const assets=await window.claude?.use('assets');const a=await assets!.upload(new File([bytes],'shartnoma.pdf',{type:'application/pdf'}));
  await save('documents',a.id,{link:'r:'+rid,kind:'Шартнома',name:'shartnoma_'+today+'.pdf',asset:a.id,date:today});
  msg('Ҳайдовчига юборилмоқда…',true);
  const{data:{session}}=await RPDB.sb.auth.getSession();const res=await fetch(RP_CONFIG.url+'/functions/v1/rp-hook2',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session!.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({job:'rentsend',id:rid,asset:a.id})});const j=await res.json().catch(()=>({}));
  if(j.ok)msg('Шартнома ҳайдовчига Telegram ботда юборилди.',true);else msg(j.error||'Юборилмади.')
 }catch(e){console.error(e);msg('Шартнома хато: '+((e&&(e as {message?:string}).message)||''))}}
const signTag=(c:ContractRent)=>c.signOk===true?'<b class="g">✅ шартномага рози</b>':c.signOk===false?'<b class="r">❌ шартномага рози эмас</b>':c.signSentAt?'<b class="y">📄 шартнома юборилган</b>':'';
// END PART rental-contract-document