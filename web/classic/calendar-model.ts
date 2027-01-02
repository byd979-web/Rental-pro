type CalObject={k:string;kind:string;id:string;name:string};
type CalItem={k:string;kind:string;open:string;oid:string;name:string;who:string;from:string;to:string;dep:string;price:string;bron?:boolean};
type CalRent={void?:boolean;id:string;vehicle:string;from:string;end?:string;to?:string;daily?:number;tenant?:string;deposit?:number;contractUntil?:string;pauses?:{from:string;to?:string}[]};
type CalVehicle={id?:string;name?:string;plate?:string;void?:boolean};
type CalContract={id:string;property:string;start?:string;end?:string;tenant?:string};
type CalProperty={id:string;name?:string};
type CalOp={date:string;rental:string;vehicle:string;kind?:string;fine?:string};
type CalEvent={date:string;vehicle:string;type?:string};
type CalAllocation=[string,number];
type CalPay={dl:number;al:CalAllocation[];pd:Record<string,number>;sm:number;out?:CalAllocation[]};
declare const today:string,armed:string,VD:string[][];
declare let CALO:string,CALM:string,CALV:string,CALD:string;
declare const D:{vehicles:Record<string,CalVehicle>,drivers:Record<string,{name?:string;passport?:string}>,properties:Record<string,CalProperty>,fines:Record<string,{void?:boolean;paidDate?:string}>};
declare function list(t:'vehicles'): (CalVehicle & {id:string})[];
declare function list(t:'properties'):CalProperty[];
declare function list(t:'contracts'):CalContract[];
declare function list(t:'rentals'):CalRent[];
declare function drvRents(d:{id:string;name?:string;passport?:string}):CalRent[];
declare function rentDays(r:CalRent):{st:Record<string,string>};
declare function rentPayment(o:CalOp):boolean;
declare function vdv(v:CalVehicle|null,k:string,id:string):string|undefined;
declare function calAdd(d:string,n:number):string;
declare function fdt(d:string):string;
declare function num(n:number):string;
declare function esc(t:string):string;
declare function kfmt(n:number):string;
declare function dLong(d:string):string;
declare function rchains(r:CalRent[]):{last:CalRent;open:boolean;from:string;e?:string}[];
declare function depLbl(r:CalRent):string;
declare function pname(id:string):string;
declare function events():[string,string,string,string?][];
// BEGIN PART timeline-model
function rpTimelineData(O:CalObject[],I:CalItem[],start:string,n:number){
 const dates=Array.from({length:n},(_,i)=>calAdd(start,i));
 const labels={paid:'Тўланган',part:'Қисман',due:'Тўланмаган',pause:'Пассив',off:'Дам',busy:'Ижарада',free:'Бўш'};
 const rows=O.filter(o=>!CALO||o.k===CALO).map(o=>{
  const X=I.filter(x=>x.k===o.k),car=o.kind==='car',v=car?D.vehicles[o.id]:null;
  const S:Record<string,string>={},R=car?calRents(o.id):[];
  R.forEach(r=>Object.assign(S,rentDays(r).st));
  return {name:o.name,cells:dates.map(d=>{
   const x=X.find(a=>a.from<=d&&(!a.to||a.to>=d)),pause=R.some(r=>r.pauses?.some?.(p=>p.from<=d&&(!p.to||p.to>=d)&&(!r.end||d<r.end)));
   const st=pause?'pause':S[d]?.split(' ')[0]||(x?'busy':'free');
   const exp=car?[...VD,['diagnosticUntil','Диагностика'],['passiveUntil','Пассив']].filter(([k])=>vdv(v,k,o.id)===d).map(([,l])=>l):[];
   if(x?.to===d||R.some(r=>r.contractUntil===d))exp.push('Шартнома');
   return {st,label:[o.name,fdt(d),labels[st as keyof typeof labels],...exp].join(' · '),open:car?'vopen':x?'hopen':'p',id:car?o.id:x?x.oid:'properties',text:exp.length?'◆':String(({paid:'✓',part:'◐',due:'!',pause:'Ⅱ',off:'○',busy:'━',free:'·'})[st as keyof typeof labels])};
  })};
 });
 return {title:fdt(start)+' — '+fdt(dates[n-1]),days:dates.map(d=>d.slice(8)),rows};
}
// END PART timeline-model
// BEGIN PART calendar-rents
function calRents(key:string){if(key.startsWith('d:')){const id=key.slice(2);return drvRents({...D.drivers[id],id}).filter(r=>r.daily&&r.from)}return list('rentals').filter(r=>!r.void&&r.vehicle===key&&r.daily&&r.from)}
// END PART calendar-rents
// BEGIN PART calendar-payment
function calDay(key:string,R:CalRent[],d:string,O:CalOp[],HH:CalEvent[],FF:CalEvent[]){const ids=new Set(R.map(r=>r.id)),act=R.filter(r=>r.from<=d&&(!r.end||r.end>d)),vids=key.startsWith('d:')?new Set(act.map(r=>r.vehicle)):new Set([key]);
 const pay=O.filter(o=>o.date===d&&ids.has(o.rental)&&rentPayment(o)),ex=O.filter(o=>o.date===d&&o.kind==='out'&&!(o.fine&&D.fines[o.fine]&&!D.fines[o.fine].void&&D.fines[o.fine].paidDate===d)&&vids.has(o.vehicle)),H=HH.filter(h=>h.date===d&&vids.has(h.vehicle)),Fi=FF.filter(x=>x.date===d&&vids.has(x.vehicle));
 return{act,vids,pay,ex,H,Fi,dtp:H.some(h=>h.type==='ДТП')}}
const payWhy=(d:string,c:string,z:CalPay)=>{const s=c.split(' ')[0];if(!['paid','part','due'].includes(s)||!z.dl)return'';const got=z.al.reduce((a,x)=>a+x[1],0);
 const ln=z.al.map(([pd,a])=>{const n=z.pd[pd]||1,w=pd===d?'шу куни':pd>d?'кейин, '+fdt(pd)+' да':'олдиндан, '+fdt(pd)+' да';return `<li>${esc(w)} <b>${num(a)}</b> сўм тўланган${n>1?` <small>(${fdt(pd)} даги тўлов ${n} кунга бўлинди)</small>`:''}</li>`}).join('');
 const head=s==='paid'?(z.al.length===1&&z.al[0][0]===d?'✅ Шу кун учун шу куни тўланган':z.al.every(x=>x[0]>d)?'✅ Шу куни тўламаган, кейинроқ тўлаган':'✅ Тўлиқ тўланган'):s==='part'?`🟠 Қисман: ${num(got)} / ${num(z.dl)} сўм, қолди ${num(z.dl-got)} сўм`:`❌ Шу кун учун ҳали тўланмаган: ${num(z.dl)} сўм`;
 return `<div class="paywhy"><b>${head}</b>${ln?'<ul>'+ln+'</ul>':''}${z.out&&dayOut(d,z.sm,z.out)?'<p>'+dayOut(d,z.sm,z.out)+'</p>':''}<small>Кунлик нарх ${num(z.dl)} сўм. Тўловлар энг эски тўланмаган кундан бошлаб ёпилади.</small></div>`};
// v296: кун ҳақи қайси тўловдан ёпилгани. Фақат кўрсатади, тақсимот rentDays'дан. al: [[тўлов санаси, сумма]…]
const dayTag=(d:string,c:string,al:CalAllocation[],dl:number)=>{const s=c.split(' ')[0];if(s==='part')return '−'+kfmt(dl-al.reduce((a,x)=>a+x[1],0));if(s!=='paid')return '';return al.some(x=>x[0]>d)?'кейин':al.some(x=>x[0]<d)?'аванс':''};
// Шу куни тушган пул қайси кунларга кетгани. out: [[кун, сумма]…]
const dayOutData=(d:string,sm:number,out:CalAllocation[])=>{if(!sm)return null;const old=out.filter(x=>x[0]<d),own=out.filter(x=>x[0]===d),next=out.filter(x=>x[0]>d),t=(L:CalAllocation[])=>L.reduce((a,x)=>a+x[1],0),free=sm-t(out),rg=(L:CalAllocation[])=>L.length>1?fdt(L[0][0])+' – '+fdt(L[L.length-1][0]):fdt(L[0][0]);
 return {amount:num(sm)+' сўм',tail:[own.length?`${num(t(own))} шу кунга`:'',old.length?`${num(t(old))} эски қарзга (${rg(old)})`:'',next.length?`${num(t(next))} кейинги кунларга (${rg(next)})`:'',free>0?`${num(free)} аванс бўлиб турибди`:''].filter(Boolean).join(', ')+'.'};};
const dayOut=(d:string,sm:number,out:CalAllocation[])=>{const x=dayOutData(d,sm,out);return x?'💵 Шу куни тушди: <b>'+x.amount+'</b>. '+x.tail:''};
// END PART calendar-payment
// BEGIN PART calendar-source
const daySrc=(d:string,al:CalAllocation[])=>al.map(([pd,a])=>(al.length>1?num(a)+' сўм: ':'')+(pd===d?'шу куни берган':pd<d?'олдиндан, '+dLong(pd)+' куни берган':'кейин, '+dLong(pd)+' куни берган')).map(t=>t[0].toUpperCase()+t.slice(1));
const dayMore=(d:string,al:CalAllocation[],sm:number,out:CalAllocation[])=>al.length===1&&al[0][0]===d&&sm===al[0][1]?'':dayOut(d,sm,out);
// END PART calendar-source
// BEGIN PART calendar-page-model
const calMon=(m:string,n:number)=>{let [y,mo]=m.split('-').map(Number);mo+=n;while(mo>12){mo-=12;y++}while(mo<1){mo+=12;y--}return y+'-'+String(mo).padStart(2,'0')};
const CAL_MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const calMname=(m:string)=>CAL_MN[+m.slice(5,7)-1]+' '+m.slice(0,4);
function calObjs():CalObject[]{return [...list('vehicles').map(v=>({k:'v:'+v.id,kind:'car',id:v.id,name:(v.name||'')+' '+(v.plate||'')})),...list('properties').map(p=>({k:'p:'+p.id,kind:'apt',id:p.id,name:p.name||'—'}))]}
function calItems(){const T:CalItem[]=[];
 for(const c of rchains(list('rentals'))){const r=c.last,v=D.vehicles[r.vehicle];if(!v||v.void)continue;const to=c.open?(r.daily?'':(r.to||'')):(c.e||'');T.push({k:'v:'+r.vehicle,kind:'car',open:'vopen',oid:r.vehicle,name:(v.name||'')+' • '+(v.plate||''),who:r.tenant||'—',from:c.from,to,dep:r.deposit?depLbl(r):'',price:r.daily?num(r.daily)+' сўм/кун':''})}
 for(const c of list('contracts')){if(!c.start||!D.properties[c.property])continue;T.push({k:'p:'+c.property,kind:'apt',open:'hopen',oid:c.id,name:pname(c.property),who:c.tenant||'—',from:c.start,to:c.end||'',dep:'',price:''})}
 for(const x of T)x.bron=x.from>today;return T}
function calendarPageData(){
 if(!['m','w','b'].includes(CALV))CALV='m';
 const ini=(t:string)=>String(t||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?',dd=(d:string)=>d?d.slice(8,10)+'.'+d.slice(5,7)+(d.slice(0,4)!==today.slice(0,4)?'.'+d.slice(2,4):''):'';
 const m=CALM||today.slice(0,7),first=m+'-01',nextM=calMon(m,1),last=calAdd(nextM+'-01',-1),nDays=+last.slice(8,10);
 const O=calObjs(),A=calItems(),I=A.filter(x=>!CALO||x.k===CALO),cover=(x:CalItem,a:string,b:string)=>x.from<=b&&(!x.to||x.to>=a),cls=(x:CalItem)=>x.bron?'bron':x.kind,B=A.filter(x=>x.bron).sort((a,b)=>a.from.localeCompare(b.from));
 let weeks:{d:string;selected:boolean;cls:string;title:string;day:number;count:number|string;marks:string[]}[][]=[],links:{cls:string;open:string;id:string;text:string}[]=[],timeline:null|ReturnType<typeof rpTimelineData>=null;
 if(CALV==='w'){
  const baseDate=CALD&&CALD.startsWith(m)?CALD:today.startsWith(m)?today:first,start=calAdd(baseDate,-((new Date(baseDate+'T00:00:00Z').getUTCDay()+6)%7));timeline=rpTimelineData(O,I,start,7);
 }else if(CALV==='m'){
  const dow=(new Date(first+'T00:00:00Z').getUTCDay()+6)%7,ws0=calAdd(first,-dow),W=Math.ceil((dow+nDays)/7);
  weeks=Array.from({length:W},(_,w)=>Array.from({length:7},(_,i)=>{const d=calAdd(ws0,w*7+i),inM=d.slice(0,7)===m,active=I.filter(x=>cover(x,d,d)),count=new Set(active.map(x=>x.k)).size;
   return {d,selected:d===CALD,cls:'cal-d'+(inM?'':' out')+(d===today?' tod':'')+(d===CALD?' sel':'')+(i===6?' sun':'')+(inM&&!count?' free':''),title:dd(d)+', '+count+' та банд',day:+d.slice(8,10),count:count||'–',marks:['car','apt','bron'].filter(k=>active.some(x=>cls(x)===k))};}));
  links=I.filter(x=>cover(x,first,last)).map(x=>({cls:cls(x),open:x.open,id:x.oid,text:x.name+' · '+x.who}));
 }
 const d0=CALD||(today.startsWith(m)?today:first),d7=calAdd(d0,6),book=CALV==='b';
 const L=book?B.filter(x=>!CALO||x.k===CALO):I.filter(x=>cover(x,d0,d7)).sort((a,b)=>((a.bron as unknown as number)-(b.bron as unknown as number))||String(a.to||'9').localeCompare(String(b.to||'9')));
 const rows=L.map(x=>({open:x.open,id:x.oid,kind:x.kind,ini:ini(x.who),name:x.name,info:(x.bron?'Брон':'Ижарачи')+': '+x.who+' • '+dd(x.from)+' — '+(x.to?dd(x.to):'очиқ'),sub:(x.bron?'Бошланади: '+dd(x.from):x.to?(x.to<today?'Тугади: ':'Қайтариш: ')+dd(x.to):'Очиқ ижара')+(x.price?' • '+x.price:'')+(x.dep?' • Залог: '+x.dep:''),badge:x.bron?['go','Брон']:x.to&&x.to<today?['','Тугаган']:x.to&&x.to<=calAdd(today,2)?['go','Қайтариш яқин']:['gr','Ижарада']}));
 return {view:CALV,prev:calMon(m,-1),prevLabel:'← '+CAL_MN[+calMon(m,-1).slice(5,7)-1],current:today.slice(0,7),currentLabel:'📅 '+calMname(m),next:nextM,nextLabel:calMname(nextM)+' →',bookCount:B.length,weeks,links,timeline,filters:[{k:'all',text:'Барчаси ('+O.length+')',on:!CALO},...O.map(o=>({k:o.k,text:(o.kind==='car'?'🚗':'🏠')+' '+o.name,on:CALO===o.k}))],rows,title:book?'📌 Бронлар рўйхати':'Кунлик бандлик ва бронлар',sub:book?'Бошланиш санаси ҳали келмаган ижаралар':dd(d0)+' дан 7 кун',clear:!book&&!!CALD,active:I.filter(x=>cover(x,d0,d0)&&!x.bron).length,empty:book?'Келгуси ижара йўқ. Келажакдаги санадан бошланадиган ижара брон бўлиб кўринади.':'Бу кунларда бандлик йўқ.'};
}
function calendarEventsData(){return {rows:events().map(([d,n,t,id])=>({date:String(d??''),name:String(n??''),info:String(t??''),late:d<today,id:id?String(id):'',armed:armed===id}))}}
// END PART calendar-page-model
