// Original discount, fine debt, payer, date badge and calendar logic, typed at host boundaries.
type FineRow={id?:string;date:string;sysAt?:string;amount?:number|string;paidAmount?:number|string;paidDate?:string;vehicle?:string;driver?:string;driverName?:string;needsCheck?:boolean;void?:boolean;paid?:boolean;payer?:string};
type FineOp={date:string;amount:number;kind?:string;type?:string;note?:string;fine?:string;vehicle?:string;void?:boolean};
type FineRent={vehicle?:string;from:string;end?:string;to?:string;daily?:number|string;tenant:string;void?:boolean};
type FineDay={c:string;a:number;t:string;s:string};
declare const today:string,D:{drivers:Record<string,{name?:string}>};
declare function list(k:'fines'):FineRow[];
declare function list(k:'rentals'):FineRent[];
declare function num(n:number):string;
declare function esc(v:string):string;
declare function fdt(v:string):string;
declare function norm(v?:string):string;
declare function rpRelated(k:'fine',id:string|undefined):FineOp[];
declare function sum(a:FineOp[]):number;
declare function isIn(o:FineOp):boolean;
declare function ops():FineOp[];
// BEGIN PART fine-chips
function fineChips(kind:string,id:string){const nm=kind==='d'?norm(D.drivers[id]?.name):'';return list('fines').filter(x=>!x.void&&!x.paid&&(kind==='v'?x.vehicle===id:(x.driver===id||(nm&&norm(fineWho(x))===nm)))).map(x=>{const f=fineNow(x),n=f.pct<100?f.left:-(f.day-30);
 const tm=f.endAt&&f.endAt>Date.now()&&f.endAt-Date.now()<=3*864e5?f.endAt:0;
 return{kind,id,fine:x.id,pay:f.pay,end:tm,l:f.pct<100?'🚓 Жарима: ҳозир '+num(f.pay)+' ('+f.pct+'%)':'🚓 Жарима: '+num(f.pay)+' (тўлиқ)',n,cls:f.pct===50&&n>3?'y':'r',t:f.pct<100?(n<=1?'бугун охирги кун':n+' кун қолди'):'чегирма тугаган'}})}
// v332 (эга 29.12): чегирма тугашига 3 кун ва ундан кам қолса, машина карточкасидаги жарима белгисида таймер (50% ва 70% учун). Ҳар 20 сонияда янгиланади.
const fineCd=(ms:number)=>{const v=Math.max(0,ms-Date.now()),d=Math.floor(v/864e5),h=Math.floor(v%864e5/36e5),m=Math.floor(v%36e5/6e4);return (d?d+' кун : ':'')+h+' соат : '+m+' дақиқа'};
// Қисқа кўриниш (ҳайдовчи карточкаси): «1 кун 4 соат», охирги суткада «4 соат 59 дақиқа»
const fineCdS=(ms:number)=>{const v=Math.max(0,ms-Date.now()),d=Math.floor(v/864e5),h=Math.floor(v%864e5/36e5),m=Math.floor(v%36e5/6e4);return d?d+' кун '+h+' соат':h+' соат '+m+' дақиқа'};
// END PART fine-chips
// BEGIN PART fine-time
const dleft=(d:string)=>Math.round(((new Date(d) as unknown as number)-(new Date(today) as unknown as number))/864e5);
const dueCls=(n:number)=>n<0?'r':n<7?'due-rb':n<15?'due-o':n<=30?'y':'g';
const dueTag=(d:string)=>{const n=dleft(d);return `<b class="${dueCls(n)}">${n<0?'Муддати ўтган ('+(-n)+' кун)':n===0?'Бугун тугайди':n+' кун қолди'}</b>`};
// Жарима чегирмаси (v332, эга 29.12 «Ха», жарима иловасидагидек): қарор санасидан кейин 15 кун ичида 50%, 30 кун ичида 70%, кейин 100% (16.12 қарор → 31.12 гача 50%). Ҳайдовчи балансида тўлиқ сумма қолади.
// v332 (эга 29.12): чегирма PDF'даги «тизимга келиб тушган вақти»дан (sysAt, кун ва соат) 15 сутка 50%, 30 сутка 70%. sysAt бўлмаса: қарор санаси + 15/30 кун (кун охиригача).
// endAt — шу чегирма тугайдиган пайт (мс), таймер учун. Бугун учун ҳозирги вақт, ўтган кун учун ўша кун боши олинади.
const fineNow=(x:FineRow,on?:string)=>{const t0=on||today,D=864e5,base=Math.round(+x.amount!||0),d0=Date.parse((x.date||t0)+'T00:00:00+05:00'),s=x.sysAt?Date.parse(x.sysAt):NaN,an=!isNaN(s)?s:isNaN(d0)?NaN:d0+D-1000,tk=(ms:number)=>new Date(ms+5*36e5).toISOString().slice(0,10),now=!isNaN(s)&&t0===tk(Date.now())?Date.now():Date.parse(t0+'T00:00:00+05:00'),r=Math.round((Date.parse(t0)-Date.parse(x.date||t0))/D),day=r>0?r:0,ok=!isNaN(an),e50=an+15*D,e70=an+30*D,pct=!ok||now<e50?50:now<e70?70:100,endAt=!ok?0:pct===50?e50:pct===70?e70:0,last=endAt?tk(endAt):'',left=endAt?Math.round((Date.parse(last)-Date.parse(t0))/D)+1:0;return{base,day,pct,pay:Math.round(base*pct/100),last,left,endAt}};
const fineTxt=(x:FineRow)=>{const f=fineNow(x);return `${num(f.base)} → ҳозир <b>${num(f.pay)} сўм</b> (${f.pct}%)`+(f.left?` · <b class="${f.left<=3?'due-o':'y'}">${f.pct}% га ${f.left===1?'бугун охирги кун':f.left+' кун қолди'}</b> (${esc(fdt(f.last))} гача)`:' · <b class="r">чегирма муддати ўтган</b>')};
// END PART fine-time
// BEGIN PART fine-calendar
function fineDays(key:string){const E:Record<string,FineDay[]>={},dr=key.startsWith('d:')?key.slice(2):'',nm=dr?norm(D.drivers[dr]?.name):'',add=(d:string|undefined,o:FineDay)=>{if(d)(E[d]=E[d]||[]).push(o)};
 for(const x of list('fines')){if(x.void||x.needsCheck&&!x.paid||!(dr?x.driver===dr||nm&&norm(fineWho(x))===nm:x.vehicle===key))continue;
  if(x.paid)add(x.paidDate,{c:x.payer==='owner'?'r':'g',a:fineCost(x),t:x.payer==='driver'?'Ҳайдовчи жаримани ўзи тўлади':x.payer==='owner'?'Жаримани биз тўладик, ҳайдовчига қарз ёзилди':'Жарима тўланган',s:'жарима '+fdt(x.date)});
  for(const o of rpRelated('fine',x.id))if(isIn(o)&&!o.void)add(o.date,{c:'g',a:+o.amount||0,t:'Ҳайдовчи жарима қарзини тўлади',s:'жарима '+fdt(x.date)})}
 return E}
const fineDayT=(L:FineDay[]|undefined)=>(L||[]).map(e=>`<small class="fn-d">🚓 ${esc(e.t)}: <b class="${e.c}">${num(e.a)} сўм</b> (${esc(e.s)})</small>`).join('');
// END PART fine-calendar
// BEGIN PART fine-identity
function fineDriver(vid:string|undefined,date:string){const r=list('rentals').find(r=>!r.void&&r.vehicle===vid&&r.from<=date&&(r.end||(r.daily?'9':r.to||'9'))>=date);return r?r.tenant:''}
// Бот ҳайдовчини аниқ топа олмаган штраф (needsCheck): ҳеч кимнинг балансига ёзилмайди, эгаси ҳайдовчини танлайди
function fineWho(x:FineRow){return x.needsCheck?'':(x.driverName||fineDriver(x.vehicle,x.date))}
// END PART fine-identity
// BEGIN PART fine-ledger
const fineBack=(id:string)=>sum(rpRelated('fine',id).filter(isIn));
const fineCost=(x:FineRow)=>+x.paidAmount!>0?+x.paidAmount!:fineNow(x,x.paidDate||today).pay;
const fineOwe=(x:FineRow)=>x.void||!x.paid||x.payer!=='owner'?0:Math.max(0,fineCost(x)-fineBack(x.id!));
const fineOwes=()=>list('fines').filter(x=>fineOwe(x)>0).sort((a,b)=>String(a.paidDate||'').localeCompare(String(b.paidDate||'')));
const fineDue=(x:FineRow)=>x.void?0:x.paid?fineOwe(x):+fineNow(x).pay||0;
const fineSt=(x:FineRow)=>!x.paid?'тўланмаган':x.payer==='driver'?'ҳайдовчи ўзи тўлаган':x.payer==='owner'?(fineOwe(x)?'биз тўлаганмиз, қарзи '+num(fineOwe(x))+' сўм':'биз тўлаганмиз, пули қайтган'):'тўланган, ким тўлагани белгиланмаган';
// Шу жарима учун аввал ёзилган чиқим (Hisobchi, Excel): иккинчи марта ёзилмасин
const fineExp=(x:FineRow,a:number,d:string)=>ops().find(o=>o.kind==='out'&&!o.fine&&o.vehicle===x.vehicle&&+o.amount===a&&Math.abs(Date.parse(o.date)-Date.parse(d))<=3*864e5&&/жарима|штраф|jarima/i.test((o.type||'')+' '+(o.note||'')));
// END PART fine-ledger
