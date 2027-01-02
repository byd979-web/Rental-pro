type DateValue=string|null|undefined;
interface PdfOp {date:DateValue;kind:string;type:string;amount:number|string;note?:unknown;capex?:unknown}
interface PdfVehicle {name:string;plate:string;busy:boolean;driver?:string;gps:boolean;km:number[];first:string[];last:string[];maxSp:number[];odo:number;oilKm:number;oilDate?:DateValue;ins?:DateValue;lia?:DateValue;proxy?:DateValue;insp?:DateValue;tint?:DateValue;lic?:DateValue;inc:number;out:number;ops:PdfOp[];buy:number;capex:number;cost:number;incAll:number;outAll:number;roi:number|null}
interface PdfDebt {who?:string;phone?:string;what?:string;amt:number;u?:unknown;days?:number}
interface PdfFine {date:DateValue;veh:string;who?:string;place?:string;amt:number}
interface PdfAlert {what:string;who:string;d:DateValue}
interface PdfReportData {from:string;to:string;days:string[];today:string;rate:number;props:number;vehicles:PdfVehicle[];debts:PdfDebt[];fines:PdfFine[];alerts:PdfAlert[]}
interface PdfPage {title:string;sub:string;body:string}

interface CanvasOptions {scale:number;backgroundColor:string;width:number;height:number;windowWidth:number;windowHeight:number;useCORS:boolean;logging:boolean}
interface PdfOptions {unit:string;format:number[];orientation:string;compress:boolean;hotfixes:string[]}
interface PdfDocument {addPage(format:number[],orientation:string):void;addImage(data:string,format:string,x:number,y:number,w:number,h:number,alias:undefined,compression:string):void;output(kind:'arraybuffer'):ArrayBuffer}
declare global {interface Window {
 html2canvas?:(el:HTMLElement,options:CanvasOptions)=>Promise<HTMLCanvasElement>;
 jspdf?:{jsPDF:new(options:PdfOptions)=>PdfDocument};
 RPR?:{off?:boolean;pdfReport?:{pages(data:PdfReportData):PdfPage[]}};
 RPPdfModule?:{makePdf:typeof makePdf;htmlPdf:typeof htmlPdf};
}}
// Чиройли PDF ҳисобот (A4): умумий саҳифа, ҳар бир машина учун алоҳида саҳифа, қарзлар.
// Саҳифалар HTML сифатида чизилади, html2canvas билан расм бўлади, jsPDF билан PDF га йиғилади (кирилл ҳарфлари тўғри чиқади).
const esc=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=(n:number|string|null|undefined)=>Math.round(+n!||0).toLocaleString('ru-RU');
const dm=(d:unknown)=>d?String(d).slice(8,10)+'.'+String(d).slice(5,7)+'.'+String(d).slice(0,4):'—';
const WD=['Як','Ду','Се','Чо','Па','Жу','Ша'];
const wd=(d:string)=>WD[new Date(d+'T00:00:00Z').getUTCDay()];
const load=(src:string)=>new Promise<Event>((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>no(new Error(src));document.head.appendChild(e)});
async function libs(){
 if(!window.html2canvas)await load('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
 if(!(window.jspdf&&window.jspdf.jsPDF))await load('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
}
const CSS=`.pg{width:794px;height:1123px;box-sizing:border-box;background:#fff;color:#0f172a;font:13px/1.35 Arial,Helvetica,sans-serif;position:relative;overflow:hidden}
.pg *{box-sizing:border-box}
.hd{background:#0f172a;color:#fff;padding:22px 32px 16px}.hd h1{margin:0;font-size:25px}.hd p{margin:4px 0 0;color:#f1a33c;font-size:13px}
.gl{height:5px;background:#f1a33c}
.bd{padding:18px 32px}
.ft{position:absolute;left:0;right:0;bottom:0;padding:8px 32px;font-size:10px;color:#64748b;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;background:#fff}
.kp{display:flex;gap:10px;margin-bottom:14px}.k{flex:1;border-radius:10px;padding:9px 12px;border-left:5px solid}.k b{display:block;font-size:19px;margin-top:2px}.k span{font-size:11px;color:#64748b;font-weight:bold}
.g{background:#dcfce7;border-color:#16a34a;color:#15803d}.r{background:#fee2e2;border-color:#dc2626;color:#b91c1c}.b{background:#dbeafe;border-color:#2563eb;color:#1d4ed8}.y{background:#fef3c7;border-color:#f1a33c;color:#b45309}.s{background:#f1f5f9;border-color:#475569;color:#1e293b}
h2{margin:14px 0 7px;font-size:14px;background:#fef3c7;padding:6px 10px;border-radius:6px}
table{width:100%;border-collapse:collapse;font-size:11.5px}th{background:#1e293b;color:#fff;padding:6px 5px;text-align:center}td{padding:5px;border-bottom:1px solid #e2e8f0}tr:nth-child(even) td{background:#f8fafc}
.n{text-align:right;white-space:nowrap}.c{text-align:center}.pos{color:#16a34a;font-weight:bold}.neg{color:#dc2626;font-weight:bold}.mut{color:#64748b}
.bar{display:inline-block;height:9px;border-radius:5px;background:#60a5fa;vertical-align:middle}
.two{display:flex;gap:14px}.two>div{flex:1}
.tag{display:inline-block;padding:2px 8px;border-radius:10px;font-weight:bold;font-size:11px}.tg{background:#dcfce7;color:#15803d}.ty{background:#fef9c3;color:#a16207}.tr{background:#fee2e2;color:#b91c1c}.tm{background:#e2e8f0;color:#475569}
.kv td:first-child{color:#64748b;width:42%}`;
const light=(d:DateValue,today:string)=>{if(!d)return'<span class="tag tm">—</span>';const l=Math.round((Date.parse(d)-Date.parse(today))/864e5);return l<0?`<span class="tag tr">🔴 ${-l} кун ўтган</span>`:l<=14?`<span class="tag ty">🟡 ${l} кун қолди</span>`:`<span class="tag tg">🟢 ${l} кун</span>`};
const sgn=(n:number)=>`<span class="${n>0?'pos':n<0?'neg':'mut'}">${n<0?'−':''}${num(Math.abs(n))}</span>`;

function pages(d:PdfReportData):PdfPage[]{
 const P:PdfPage[]=[];const total=()=>P.length;
 const add=(title:string,sub:string,body:string)=>P.push({title,sub,body});
 const ds=d.days,many=ds.length>1,gps=d.vehicles.some(v=>v.gps);
 const sumKm=(v:PdfVehicle)=>v.km.reduce((s,x)=>s+(x||0),0);
 const T={inc:0,out:0,km:0};d.vehicles.forEach(v=>{T.inc+=v.inc;T.out+=v.out;T.km+=sumKm(v)});
 const debt=d.debts.filter(x=>!x.u).reduce((s,x)=>s+x.amt,0),debtU=d.debts.filter(x=>x.u).reduce((s,x)=>s+Math.round(x.amt*100),0)/100,uT=(n:number)=>'$ '+n.toLocaleString('ru-RU'); // квартира қарзи долларда
 // 1. Умумий саҳифа
 add('🏠 Rent Manzul — Ҳисобот',`Давр: ${dm(d.from)}${many?' — '+dm(d.to):''}  ·  1 $ = ${num(d.rate)} сўм`,
 `<div class="kp"><div class="k g"><span>💰 КИРИМ</span><b>${num(T.inc)}</b></div><div class="k r"><span>💸 ЧИҚИМ</span><b>${num(T.out)}</b></div><div class="k b"><span>📈 СОФ ФОЙДА</span><b>${num(T.inc-T.out)}</b></div><div class="k ${debt||debtU?'r':'g'}"><span>⚠️ ҚАРЗДОРЛИК</span><b>${num(debt)}${debtU?' + '+uT(debtU):''}</b></div></div>
 <div class="kp"><div class="k s"><span>🚗 АВТОЛАР</span><b>${d.vehicles.length}</b></div><div class="k g"><span>🔑 ИЖАРАДА</span><b>${d.vehicles.filter(v=>v.busy).length}</b></div><div class="k y"><span>🛣 ЮРГАН МАСОФА</span><b>${gps?num(T.km)+' км':'—'}</b></div><div class="k s"><span>🏢 КВАРТИРАЛАР</span><b>${d.props}</b></div></div>
 <h2>🚗 Автолар хулосаси</h2>
 <table><tr><th>Авто</th><th>Рақами</th><th>Ҳолат</th><th>Юрган, км</th><th>Даромад</th><th>Харажат</th><th>Соф</th><th>Умумий пробег</th></tr>${d.vehicles.map(v=>`<tr><td><b>${esc(v.name)}</b></td><td class="c">${esc(v.plate)}</td><td class="c">${v.busy?'🟢 Ижарада':'⚪ Бўш'}</td><td class="n"><b>${v.gps?num(sumKm(v)):'—'}</b></td><td class="n">${num(v.inc)}</td><td class="n">${num(v.out)}</td><td class="n">${sgn(v.inc-v.out)}</td><td class="n">${v.odo?num(v.odo):'—'}</td></tr>`).join('')||'<tr><td colspan="8" class="c mut">Автомобиль йўқ</td></tr>'}</table>
 ${many&&gps&&ds.length<=14?`<h2>📅 Кунлар бўйича юрган масофа (км)</h2><table><tr><th>Сана</th>${d.vehicles.map(v=>`<th>${esc(v.plate||v.name)}</th>`).join('')}<th>Жами</th></tr>${ds.slice(0,31).map((x,i)=>{const s=d.vehicles.reduce((a,v)=>a+(v.km[i]||0),0);return`<tr><td>${dm(x)} <span class="mut">${wd(x)}</span></td>${d.vehicles.map(v=>`<td class="n">${v.km[i]?num(v.km[i]):'–'}</td>`).join('')}<td class="n"><b>${s?num(s):'–'}</b></td></tr>`}).join('')}</table>`:''}`);
 // 2. Ҳар бир машина
 for(const v of d.vehicles){
  const km=sumKm(v),mx=Math.max(1,...v.km.map(x=>x||0));
  const dayRows=ds.map((x,i)=>`<tr><td>${dm(x).slice(0,5)} <span class="mut">${wd(x)}</span></td><td class="n"><b>${v.km[i]?v.km[i].toFixed(0):'–'}</b></td><td class="c">${v.first[i]||'–'}</td><td class="c">${v.last[i]||'–'}</td><td class="n">${v.maxSp[i]?Math.round(v.maxSp[i]):'–'}</td><td><span class="bar" style="width:${Math.round((v.km[i]||0)/mx*60)}px"></span></td></tr>`);
  const half=Math.ceil(dayRows.length/2),th='<tr><th>Сана</th><th>км</th><th>Чиқди</th><th>Тўхтади</th><th>Макс км/с</th><th></th></tr>';
  const dayTbl=!v.gps?'<p class="mut">GPS маълумоти йўқ.</p>':dayRows.length>12?`<div class="two"><div><table>${th}${dayRows.slice(0,half).join('')}</table></div><div><table>${th}${dayRows.slice(half).join('')}</table></div></div>`:`<table>${th}${dayRows.join('')}</table>`;
  const oil=v.oilKm>0&&v.odo>0?(()=>{const l=v.oilKm-v.odo;return l<=0?'<span class="tag tr">🔴 Вақти ўтди</span>':l<=500?`<span class="tag ty">🟡 ${num(l)} км қолди</span>`:`<span class="tag tg">🟢 ${num(l)} км қолди</span>`})():'<span class="tag tm">—</span>';
  const kv=(a:string,b:string)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
  const ops=v.ops,PER=26,chunks:PdfOp[][]=[],lim=ds.length<=7?10:ds.length<=12?4:0;if(ops.length<=lim)chunks.push(ops);else for(let i=0;i<ops.length;i+=PER)chunks.push(ops.slice(i,i+PER));
  const opsTbl=(c:PdfOp[])=>c.length?`<table><tr><th>Сана</th><th>Тури</th><th>Тоифа</th><th>Сумма, сўм</th><th>Изоҳ</th></tr>${c.map(o=>`<tr><td>${dm(o.date)}</td><td class="c">${o.kind==='in'?'⬆️':'⬇️'}</td><td>${esc(o.type)}</td><td class="n">${sgn((o.kind==='in'&&o.type!=='Депозит'?1:-1)*(o.amount as number))}</td><td>${esc(String(o.note||'').slice(0,60))}${o.capex?' <span class="mut">[таннархга]</span>':''}</td></tr>`).join('')}</table>`:'<p class="mut">Бу даврда ёзув йўқ.</p>';
  add('🚗 '+v.name+' · '+v.plate,(v.busy?'🟢 Ижарада':'⚪ Бўш')+(v.driver?'  ·  Ҳайдовчи: '+v.driver:''),
  `<div class="kp"><div class="k y"><span>🛣 ЮРГАН (давр)</span><b>${v.gps?num(km)+' км':'—'}</b></div><div class="k g"><span>💰 ДАРОМАД</span><b>${num(v.inc)}</b></div><div class="k r"><span>💸 ХАРАЖАТ</span><b>${num(v.out)}</b></div><div class="k b"><span>📈 СОФ</span><b>${num(v.inc-v.out)}</b></div></div>
  <div class="two"><div><h2>🔧 Хизмат ва ҳужжатлар</h2><table class="kv">${kv('Умумий пробег (GPS)',v.odo?num(v.odo)+' км':'—')}${kv('Мой алмаштириш (км)',v.oilKm?num(v.oilKm)+' км да<br>'+oil:'—')}${kv('Мой санаси',light(v.oilDate,d.today))}${kv('Суғурта',light(v.ins,d.today))}${kv('Жавобгарлик',light(v.lia,d.today))}${kv('Ишончнома',light(v.proxy,d.today))}${kv('Техкўрик',light(v.insp,d.today))}${kv('Тонировка',light(v.tint,d.today))}${kv('Лицензия',light(v.lic,d.today))}</table></div>
  <div><h2>🏷 Молиявий кўрсаткичлар</h2><table class="kv">${kv('Сотиб олинган нарх',v.buy?num(v.buy)+' сўм':'—')}${kv('Қўшимча сарф (таннарх)',num(v.capex)+' сўм')}${kv('Жами таннарх',v.cost?num(v.cost)+' сўм':'—')}${kv('Бутун давр даромади',num(v.incAll)+' сўм')}${kv('Бутун давр харажати',num(v.outAll)+' сўм')}${kv('Таннарх қопланиши',v.roi==null?'—':Math.round(v.roi*100)+'%')}</table></div></div>
  <h2>🛣 Кунлик масофа (GPS)</h2>${dayTbl}
  ${chunks.length===1?`<h2>💰 Кирим-чиқимлар (${ops.length})</h2>`+opsTbl(chunks[0]):''}`);
  if(chunks.length>1)chunks.forEach((c,i)=>add('🚗 '+v.name+' · '+v.plate,`Кирим-чиқимлар (${i+1}/${chunks.length})`,`<h2>💰 Кирим-чиқимлар (${ops.length})</h2>`+opsTbl(c)));
 }
 // 3. Қарзлар
 add('⚠️ Қарздорлик','Тўланмаган ижаралар ва яқин муддатлар',
  `${d.debts.length?`<table><tr><th>Ижарачи</th><th>Телефон</th><th>Объект / авто</th><th>Қарз</th><th>Кун</th></tr>${d.debts.map(x=>`<tr><td><b>${esc(x.who)}</b></td><td>${esc(x.phone||'')}</td><td>${esc(x.what)}</td><td class="n neg">${x.u?uT(x.amt):num(x.amt)+' сўм'}</td><td class="c">${x.days||'–'}</td></tr>`).join('')}</table>`:'<p class="pos">✅ Қарздор йўқ</p>'}
  ${(d.fines||[]).length?`<h2>🚨 Тўланмаган штрафлар (${d.fines.length} та, ${num(d.fines.reduce((a,x)=>a+x.amt,0))} сўм)</h2><table><tr><th>Сана</th><th>Авто</th><th>Ҳайдовчи</th><th>Қаерда</th><th>Сумма, сўм</th></tr>${d.fines.map(x=>`<tr><td>${dm(x.date)}</td><td>${esc(x.veh)}</td><td>${esc(x.who||'—')}</td><td>${esc(x.place)}</td><td class="n neg">${num(x.amt)}</td></tr>`).join('')}</table>`:''}
  <h2>⏰ Яқин муддатлар</h2>${d.alerts.length?`<table><tr><th>Нима</th><th>Қайси</th><th>Сана</th><th>Ҳолат</th></tr>${d.alerts.map(a=>`<tr><td>${esc(a.what)}</td><td>${esc(a.who)}</td><td class="c">${dm(a.d)}</td><td class="c">${light(a.d,d.today)}</td></tr>`).join('')}</table>`:'<p class="mut">Муддатлар киритилмаган.</p>'}`);
 return P;
}

export async function makePdf(d:PdfReportData,progress?:(page:number,total:number)=>void){
 await libs();
 const typed=window.RPR&&!window.RPR.off&&window.RPR.pdfReport;
 const P=typed?typed.pages(d):pages(d),W=794,H=1123;
 // алоҳида тоза iframe: илованинг замонавий CSS ranglari (color()) html2canvas ни бузмасин
 const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(fr);
 const doc=fr.contentDocument!;doc.open();doc.write(`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#fff}${CSS}</style></head><body></body></html>`);doc.close();
 const{jsPDF}=window.jspdf!;const pdf=new jsPDF({unit:'px',format:[W,H],orientation:'portrait',compress:true,hotfixes:['px_scaling']});
 try{
  for(let i=0;i<P.length;i++){
   progress&&progress(i+1,P.length);
   const el=doc.createElement('div');el.className='pg';
   el.innerHTML=`<div class="hd"><h1>${esc(P[i].title)}</h1><p>${esc(P[i].sub)}</p></div><div class="gl"></div><div class="bd">${P[i].body}</div><div class="ft"><span>Rent Manzul</span><span>Тайёрланган: ${dm(d.today)}</span><span>${i+1} / ${P.length}</span></div>`;
   doc.body.appendChild(el);
   const cv=await window.html2canvas!(el,{scale:2,backgroundColor:'#ffffff',width:W,height:H,windowWidth:W,windowHeight:H,useCORS:true,logging:false});
   if(i)pdf.addPage([W,H],'portrait');
   pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,W,H,undefined,'FAST');
   doc.body.removeChild(el);
  }
 }finally{fr.remove()}
 return new Uint8Array(pdf.output('arraybuffer'));
}
// Ихтиёрий саҳифалар (шартнома ва ҳ.к.): pages=[{title,sub,body}] → PDF байтлари
// шартнома: 1-бет ихчам (битта бетга сиғади), 2-бет паспорт нусхаси (варақнинг орқаси)
export const PAGECSS=`html,body{margin:0;background:#fff}${CSS}.bd ol{margin:4px 0 0 18px;padding:0}.bd li{margin:0 0 7px}.sig{display:flex;gap:40px;margin-top:26px}.sig>div{flex:1;border-top:1px solid #94a3b8;padding-top:6px;font-size:12px;color:#475569}.ok{margin-top:14px;padding:8px 10px;border:2px solid #16a34a;border-radius:8px;color:#166534;font-weight:bold}
.cmp{font-size:11px;line-height:1.3}.cmp p{margin:0 0 6px}.cmp h3{margin:8px 0 4px;font-size:12.5px}.cmp table{font-size:10.5px}.cmp td{padding:2.5px 4px}.cmp .two{gap:16px}
.cmp ol{margin:2px 0 0 16px}.cmp li{margin:0 0 3px}.cmp .sig{margin-top:12px}.cmp .sig>div{font-size:11px}
.cpy{height:960px;display:flex;flex-direction:column;gap:12px}.cpyh{margin:0;font-size:12px;color:#334155}
.cpyi{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;border:1px dashed #94a3b8;border-radius:6px;padding:8px;overflow:hidden}.cpyi img{max-width:100%;max-height:100%;object-fit:contain}
.cpyn{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:2px dashed #94a3b8;border-radius:8px;font-size:16px;color:#475569;padding:30px;gap:10px}`;
export async function htmlPdf(P:PdfPage[],today:string){
 await libs();
 const W=794,H=1123;
 const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(fr);
 const doc=fr.contentDocument!;doc.open();doc.write(`<!doctype html><html><head><meta charset="utf-8"><style>${PAGECSS}</style></head><body></body></html>`);doc.close();
 const{jsPDF}=window.jspdf!;const pdf=new jsPDF({unit:'px',format:[W,H],orientation:'portrait',compress:true,hotfixes:['px_scaling']});
 try{
  for(let i=0;i<P.length;i++){
   const el=doc.createElement('div');el.className='pg';
   el.innerHTML=`<div class="hd"><h1>${esc(P[i].title)}</h1><p>${esc(P[i].sub||'')}</p></div><div class="gl"></div><div class="bd">${P[i].body}</div><div class="ft"><span>Rent Manzul</span><span>Тайёрланган: ${dm(today)}</span><span>${i+1} / ${P.length}</span></div>`;
   doc.body.appendChild(el);
   // паспорт расмлари саҳифа расмига қўшилмайди: PDF га асл сифатида алоҳида қўйилади (тиниқ чиқади)
   const hi=[];for(const im of el.querySelectorAll<HTMLImageElement>('img[data-hi]')){try{await im.decode()}catch{}const nw=im.naturalWidth,nh=im.naturalHeight;if(!nw||!nh)continue;
    const R=im.parentElement!.getBoundingClientRect(),E=el.getBoundingClientRect(),cs=getComputedStyle(im.parentElement!),pl=parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth),pt=parseFloat(cs.paddingTop)+parseFloat(cs.borderTopWidth);
    const bw=R.width-2*pl,bh=R.height-2*pt,k=Math.min(bw/nw,bh/nh),w=nw*k,h=nh*k;hi.push({src:im.src,x:R.left-E.left+pl+(bw-w)/2,y:R.top-E.top+pt+(bh-h)/2,w,h});im.style.visibility='hidden'}
   const cv=await window.html2canvas!(el,{scale:2,backgroundColor:'#ffffff',width:W,height:H,windowWidth:W,windowHeight:H,useCORS:true,logging:false});
   if(i)pdf.addPage([W,H],'portrait');
   pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,W,H,undefined,'FAST');
   for(const m of hi)pdf.addImage(m.src,'JPEG',m.x,m.y,m.w,m.h,undefined,'NONE');
   doc.body.removeChild(el);
  }
 }finally{fr.remove()}
 return new Uint8Array(pdf.output('arraybuffer'));
}
if(typeof window!=='undefined')window.RPPdfModule={makePdf,htmlPdf};
