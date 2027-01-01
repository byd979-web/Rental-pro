// Pure report page composition. Existing financial inputs and layouts preserved.
type DateValue=string|null|undefined;
interface PdfOp {date:DateValue;kind:string;type:string;amount:number|string;note?:unknown;capex?:unknown}
interface PdfVehicle {name:string;plate:string;busy:boolean;driver?:string;gps:boolean;km:number[];first:string[];last:string[];maxSp:number[];odo:number;oilKm:number;oilDate?:DateValue;ins?:DateValue;lia?:DateValue;proxy?:DateValue;insp?:DateValue;tint?:DateValue;lic?:DateValue;inc:number;out:number;ops:PdfOp[];buy:number;capex:number;cost:number;incAll:number;outAll:number;roi:number|null}
interface PdfDebt {who?:string;phone?:string;what?:string;amt:number;u?:unknown;days?:number}
interface PdfFine {date:DateValue;veh:string;who?:string;place?:string;amt:number}
interface PdfAlert {what:string;who:string;d:DateValue}
export interface PdfReportData {from:string;to:string;days:string[];today:string;rate:number;props:number;vehicles:PdfVehicle[];debts:PdfDebt[];fines:PdfFine[];alerts:PdfAlert[]}
export interface PdfPage {title:string;sub:string;body:string}
const esc=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=(n:unknown)=>Math.round(Number(n)||0).toLocaleString('ru-RU');
const dm=(d:unknown)=>d?String(d).slice(8,10)+'.'+String(d).slice(5,7)+'.'+String(d).slice(0,4):'—';
const WD=['Як','Ду','Се','Чо','Па','Жу','Ша'];
const wd=(d:string)=>WD[new Date(d+'T00:00:00Z').getUTCDay()];
const light=(d:string|null|undefined,today:string)=>{if(!d)return'<span class="tag tm">—</span>';const l=Math.round((Date.parse(d)-Date.parse(today))/864e5);return l<0?`<span class="tag tr">🔴 ${-l} кун ўтган</span>`:l<=14?`<span class="tag ty">🟡 ${l} кун қолди</span>`:`<span class="tag tg">🟢 ${l} кун</span>`};
const sgn=(n:number)=>`<span class="${n>0?'pos':n<0?'neg':'mut'}">${n<0?'−':''}${num(Math.abs(n))}</span>`;

export function pages(d:PdfReportData):PdfPage[]{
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
  const opsTbl=(c:PdfOp[])=>c.length?`<table><tr><th>Сана</th><th>Тури</th><th>Тоифа</th><th>Сумма, сўм</th><th>Изоҳ</th></tr>${c.map(o=>`<tr><td>${dm(o.date)}</td><td class="c">${o.kind==='in'?'⬆️':'⬇️'}</td><td>${esc(o.type)}</td><td class="n">${sgn((o.kind==='in'&&o.type!=='Депозит'?1:-1)*Number(o.amount))}</td><td>${esc(String(o.note||'').slice(0,60))}${o.capex?' <span class="mut">[таннархга]</span>':''}</td></tr>`).join('')}</table>`:'<p class="mut">Бу даврда ёзув йўқ.</p>';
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
