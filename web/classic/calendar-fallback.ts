// Strict fallback calendar renderer; same navigation and visual output.
type FbObject={k:string;kind:string;id:string;name:string};
type FbItem={k:string;kind:string;open:string;oid:string;name:string;who:string;from:string;to:string;dep:string;price:string;bron:boolean};
declare let CALM:string,CALV:string,CALD:string,CALO:string;
declare const today:string,HM_EMB:string,CAL_MN:string[];
declare const RPR:{has(k:string):boolean};interface Window{RPR?:typeof RPR}
declare function esc(s:unknown):string;declare function calMon(m:string,n:number):string;declare function calMname(m:string):string;declare function calAdd(s:string,n:number):string;
declare function calObjs():FbObject[];declare function calItems():FbItem[];declare function rpTimeline(O:FbObject[],I:FbItem[],start:string,days:number):string;
declare function empty(t:string):string;declare function events():unknown[][];declare function card(t:string,h:string):string;declare function evRows(e:unknown[][]):string;declare function formR(k:string,t:string,fields:unknown[]):string;declare function FX(l:string,k:string,t?:string):unknown;declare function SX(l:string,k:string,a:string[]):unknown;
// BEGIN PART calendar-classic-view
const CALENDAR_TASK_HEAD='<h2 class="cv-h" id="calold">⏰ Муддатлар ва эслатмалар</h2>';
function calendarPageH(){
 if(!['m','w','b'].includes(CALV))CALV='m'; // v320: «Гант» ва «Кун» олинди, ўрнига «Машиналар календари»
 const ini=(t:string)=>esc(String(t||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?'),dd=(d:string)=>d?d.slice(8,10)+'.'+d.slice(5,7)+(d.slice(0,4)!==today.slice(0,4)?'.'+d.slice(2,4):''):'';
 const m=CALM||today.slice(0,7),first=m+'-01',nextM=calMon(m,1),last=calAdd(nextM+'-01',-1),nDays=+last.slice(8,10);
 const O=calObjs(),A=calItems(),I=A.filter(x=>!CALO||x.k===CALO);
 const cover=(x:FbItem,a:string,b:string)=>x.from<=b&&(!x.to||x.to>=a);
 const cls=(x:FbItem)=>x.bron?'bron':x.kind;
 const B=A.filter(x=>x.bron).sort((a,b)=>a.from.localeCompare(b.from));
 const tab=(k:string,t:string)=>`<button type="button" class="cal-tab${CALV===k?' on':''}" data-calv="${k}">${t}</button>`;
 const head=`<section class="hm-head pay-head cal-head"><div class="hm-row"><div class="hm-logo">${HM_EMB}<div class="hm-lt"><h1 class="pay-h1">Ижара календари</h1><span class="rep-sub">Машина ва квартиралар бандлиги</span></div></div></div>
 <div class="cal-nav"><button type="button" class="cal-nb" data-calmo="${calMon(m,-1)}">← ${CAL_MN[+calMon(m,-1).slice(5,7)-1]}</button><button type="button" class="cal-now" data-calmo="${today.slice(0,7)}">📅 ${calMname(m)}</button><button type="button" class="cal-nb" data-calmo="${nextM}">${calMname(nextM)} →</button></div>
 <div class="cal-tabs">${tab('m','Ой')}${tab('w','Ҳафта')}${tab('b',`Келгуси ижаралар (${B.length})`)}</div></section>`;
 let body='';
 if(CALV==='w'){
  const baseDate=CALD&&CALD.startsWith(m)?CALD:today.startsWith(m)?today:first;
  const start=calAdd(baseDate,-((new Date(baseDate+'T00:00:00Z').getUTCDay()+6)%7));
  body=`<div class="rp-quick"><button type="button" data-rp-week="-7">‹ Аввалги ҳафта</button><button type="button" data-rp-week="7">Кейинги ҳафта ›</button></div>`+rpTimeline(O,I,start,7);
 }else if(CALV==='m'){
  const dow=(new Date(first+'T00:00:00Z').getUTCDay()+6)%7,ws0=calAdd(first,-dow),W=Math.ceil((dow+nDays)/7);let wk='';
  for(let w=0;w<W;w++){
   let cells='';
   for(let i=0;i<7;i++){
    const d=calAdd(ws0,w*7+i),inM=d.slice(0,7)===m;
    const active=I.filter(x=>cover(x,d,d)),count=new Set(active.map(x=>x.k)).size;
    const marks=['car','apt','bron'].filter(k=>active.some(x=>cls(x)===k)).map(k=>`<i class="${k}"></i>`).join('');
    cells+=`<button type="button" class="cal-d${inM?'':' out'}${d===today?' tod':''}${d===CALD?' sel':''}${i===6?' sun':''}${inM&&!count?' free':''}" data-cald="${d}" aria-label="${dd(d)}, ${count} та банд" aria-pressed="${d===CALD}"><span>${+d.slice(8,10)}</span><small>${count||'–'}</small><span class="rp-dots">${marks}</span></button>`;
   }
   wk+=`<div class="cal-wk">${cells}</div>`;
  }
  const monthLinks=I.filter(x=>cover(x,first,last)).map(x=>`<button type="button" class="cal-bar ${cls(x)}" data-${x.open}="${esc(x.oid)}">${esc(x.name)} · ${esc(x.who)}</button>`).join('');
  body=`<section class="c cal-box"><div class="cal-dn">${['Дш','Сш','Чш','Пш','Жм','Шн','Як'].map((x,i)=>`<b${i===6?' class="sun"':''}>${x}</b>`).join('')}</div>${wk}
  <div class="cal-lg"><span><i class="car"></i>Ижарада (Авто)</span><span><i class="apt"></i>Ижарада (Квартира)</span><span><i class="bron"></i>Келгуси ижара</span><span><i class="free"></i>Бўш кунлар</span></div><small>Пастки сон — банд объектлар. 7 кунни кўриш учун санани босинг.</small>${monthLinks?`<div class="rp-month-links" aria-label="Ойдаги ижаралар">${monthLinks}</div>`: ''}</section>`;
 }
 const chip=(k:string,t:string)=>`<button type="button" class="pay-chip${CALO===k?' on':''}" data-calo="${k||'all'}">${t}</button>`;
 const chips=`<div class="pay-chips cal-chips">${chip('',`Барчаси (${O.length})`)}${O.map(o=>chip(o.k,`${o.kind==='car'?'🚗':'🏠'} ${esc(o.name)}`)).join('')}</div>`;
 const badge=(x:FbItem)=>x.bron?'<em class="pay-bd go">Брон</em>':x.to&&x.to<today?'<em class="pay-bd">Тугаган</em>':x.to&&x.to<=calAdd(today,2)?'<em class="pay-bd go">Қайтариш яқин</em>':'<em class="pay-bd gr">Ижарада</em>';
 const row=(x:FbItem)=>`<button type="button" class="pay-row cal-row" data-${x.open}="${esc(x.oid)}"><span class="pay-av ${x.kind}">${x.kind==='car'?'🚗':'🏠'}<i class="go">${ini(x.who)}</i></span><span class="pay-m"><b>${esc(x.name)}</b><small>${x.bron?'Брон':'Ижарачи'}: ${esc(x.who)} • ${dd(x.from)} — ${x.to?dd(x.to):'очиқ'}</small><small>${x.bron?'Бошланади: '+dd(x.from):x.to?(x.to<today?'Тугади: ':'Қайтариш: ')+dd(x.to):'Очиқ ижара'}${x.price?' • '+x.price:''}${x.dep?' • Залог: '+esc(x.dep):''}</small></span><span class="pay-r">${badge(x)}</span></button>`;
 const d0=CALD||(today.startsWith(m)?today:first),d7=calAdd(d0,6);
 let list2,ttl,sub;
 if(CALV==='b'){const L=B.filter(x=>!CALO||x.k===CALO);list2=L.map(row).join('')||empty('Келгуси ижара йўқ. Келажакдаги санадан бошланадиган ижара брон бўлиб кўринади.');ttl='📌 Бронлар рўйхати';sub='Бошланиш санаси ҳали келмаган ижаралар';}
 else{const L=I.filter(x=>cover(x,d0,d7)).sort((a,b)=>((a.bron as unknown as number)-(b.bron as unknown as number))||String(a.to||'9').localeCompare(String(b.to||'9')));list2=L.map(row).join('')||empty('Бу кунларда бандлик йўқ.');ttl='Кунлик бандлик ва бронлар';sub=CALD?`${dd(d0)} дан 7 кун`+` <button type="button" class="cal-x" data-cald="">✕ Бугунга қайтиш</button>`:dd(d0)+' дан 7 кун';}
 const act0=I.filter(x=>cover(x,d0,d0)&&!x.bron).length;
 const newB=`<details class="cal-new"><summary>📅 Янги брон / Ижара очиш</summary><div class="cal-nw"><button type="button" class="p bigrent" data-goform="vehicles:rentals">🔑 Машина: ижара ёки брон</button><button type="button" class="p bigrent pu" data-goform="contracts:contracts">🏠 Квартира: ижара ёки брон</button><small>Брон учун бошланиш санасини келажакдаги кун қилиб ёзинг.</small></div></details>`;
 return head+body+chips+`<section class="c pay-list cal-list"><div class="cal-lh"><h2>${ttl}</h2><em class="pay-bd gr">${act0} та фаол</em></div><small class="cal-sub">${sub}</small>${list2}</section>${newB}`;
}
function calendar(){
 const typed=window.RPR&&RPR.has('calendarPage')&&RPR.has('calendarEvents');
 const main=typed?'<div data-rpr="calendarPage" style="display:contents"></div>':calendarPageH()+CALENDAR_TASK_HEAD;
 const dates=typed?'<div data-rpr="calendarEvents" style="display:contents"></div>':card('Муддатлар',evRows(events()));
 return main+`<div class="two">${dates}${formR('tasks','Янги эслатма',[FX('Номи','title'),SX('Тури','type',['Коммунал тўлов','Суғурта','Ишончнома','Жавобгарлик','Техник хизмат','Бошқа']),FX('Сана','date','date')])}</div>`;
}
// END PART calendar-classic-view
