type LcfDriver={id:string;name?:string;phone?:string;void?:boolean};
type LcfVehicle={id:string;name?:string;plate?:string;vin?:string;void?:boolean;price:number|string};
type LcfRental={id:string;vehicle:string;driver:string;tenant:string;from:string;end?:string;to?:string;daily:number;void?:boolean};
type LcfContract={id:string;tenant?:string;phone?:string;property:string;rent:number;void?:boolean};
type LcfFine={id:string;vehicle:string;driver:string;amount:number;date:string;vdate?:string;paidDate?:string;paidAmount:number;paidPct?:number;paid?:boolean;payer?:string;void?:boolean;needsCheck?:boolean;place?:string;note?:string};
type LcfPic={src:string;stk?:boolean|number;zoom?:string};
type LcfAlloc=[string,number];
type LcfRentDays={st:Record<string,string>;pays:Record<string,number>;al:Record<string,LcfAlloc[]>};
type LcfFineDraft={date?:string;amount?:number|string;auto?:number|string;method?:string;exp?:boolean};
type LcfFinePay={id:string;k:string;draft?:LcfFineDraft};
type LcfSelected={d:string;c:string;al:LcfAlloc[];dl:number;sm:number;out:LcfAlloc[];rent:boolean;who:string;driver:string;nm:string|undefined;selected:string};
type LcfChip={id:string|number;text:string|number;n:string|number;on:boolean};
type LcfListApi={driverGroups(a:LcfDriver[],filter:string,classic:boolean,kind:(d:LcfDriver)=>string):{chips:LcfChip[];visible:LcfDriver[]};fleet(a:LcfVehicle[],q:string,filter:string,kind:(v:LcfVehicle)=>string):{visible:LcfVehicle[];chips:LcfChip[];total:number}};
declare const D:{vehicles:Record<string,LcfVehicle>;drivers:Record<string,LcfDriver>;settings:Record<string,{rate:number|string}>};
declare const LF:{drv:string;car:string},today:string,q:string,classic:boolean,GM:string,GD:string,armed:string,rpFleetMax:number,DAY_WD:string[],methods:string[],FEDIT:{id:string;date:string}|null,FPAY:LcfFinePay|null;
declare let CARF:string[];
interface Window{RP?:{inTG?:boolean}}
declare function drvLF():LcfDriver[];
declare function drvL():LcfDriver[];
declare function typedLists():LcfListApi|undefined;
declare function drvKind(d:LcfDriver):string;
declare function drvSort(a:LcfDriver[]):{d:LcfDriver;b:{R:LcfRental[]}}[];
declare function assignedNow(r:LcfRental):boolean;
declare function dPicI(d:LcfDriver):LcfPic|null;
declare function vPicI(id:string):LcfPic|null;
declare function dIni(d:{name?:string}):string;
declare function drvBlack(d:LcfDriver):boolean;
declare function calAdd(d:string,n:number):string;
declare function list(t:'vehicles'):LcfVehicle[];
declare function list(t:'drivers'):LcfDriver[];
declare function list(t:'rentals'):LcfRental[];
declare function list(t:'contracts'):LcfContract[];
declare function list(t:'fines'):LcfFine[];
declare function rentDays(r:LcfRental):LcfRentDays;
declare function ropen(r:LcfRental):boolean;
declare function carKind(v:LcfVehicle,r:LcfRental[]):string;
declare function vname(id:string):string;
declare function fdt(d:string):string;
declare function rdaily(r:LcfRental,d?:string):number;
declare function dLong(d:string):string;
declare function num(n:number|string):string;
declare function daySrc(d:string,al:LcfAlloc[]):string[];
declare function dayOutData(d:string,sm:number,out:LcfAlloc[]):unknown;
declare function hit(q:string):boolean;
declare function fineChips(k:string,id:string):{pay:number;l:string}[];
declare function rdebt(r:LcfRental):number;
declare function dayItem(r:LcfRental):{state:string;label:string;left:number;old:number}|null;
declare function fineLabel(n:number):string;
declare function rpTerm(r:LcfRental|undefined):string;
declare function carLineData(v:LcfVehicle,r:LcfRental[]):unknown;
declare function pname(id:string):string;
declare function state(c:LcfContract):{debt:number};
declare function usdT(n:number):string;
declare function aptOwe(c:LcfContract):number;
declare function appRelease():string;
declare function releaseHistory():unknown;
declare function fineWho(x:LcfFine):string;
declare function fineOwe(x:LcfFine):number;
declare function fineCost(x:LcfFine):number;
declare function fineNow(x:LcfFine,d?:string):{pay:number;base:number;pct:number;left:number;last:string};
declare function fineExp(x:LcfFine,a:number,d:string):{amount:number;date:string}|null;
declare function canFineIncident():boolean;
declare function fineBack(id:string):number;
declare function fileList(id:string):{kind:string;asset:string}[];
declare function isImg(x:{kind:string;asset:string}):boolean;
declare function drvAt(id:string,date:string):LcfDriver|null;
declare function fineSt(x:LcfFine):string;
// BEGIN PART driver-root
function driverRootData(L=drvLF()){
 const A=drvL(),api=typedLists(),K=api?[]:A.map(drvKind),c=(x:string)=>K.filter(k=>k===x).length,chips=api?api.driverGroups(A,LF.drv,classic,drvKind).chips:[['all','Барчаси',A.length],['on','Фаол',c('on')],['off',classic?'Фаол эмас':'Пассив',c('off')],['black','⛔ Қора рўйхат',c('black')]].map(([id,text,n])=>({id,text,n,on:LF.drv===id}));
 const slides=drvSort(L).map(({d,b})=>{const cur=b.R.filter(assignedNow).sort((x,y)=>y.from.localeCompare(x.from))[0],v=cur&&D.vehicles[cur.vehicle],car=v&&!v.void?v:null,photo=dPicI(d),pic=car&&vPicI(cur!.vehicle);return{id:String(d.id),name:String(d.name||'Ҳайдовчи'),photo:photo?.src||'',ini:dIni(d),black:!!drvBlack(d),active:!!cur,car:car?{id:String(cur!.vehicle),name:String(car.name||'Автомобиль'),plate:String(car.plate||'Рақамсиз'),photo:pic?.src||''}:null}});
 return{query:q,chips,slides}
}
// END PART driver-root

// BEGIN PART gantt-state
function ganttG(){const m=GM||today.slice(0,7),[y,mo]=m.split('-').map(Number),n=new Date(y,mo,0).getDate(),MN=['Январ','Феврал','Март','Апрел','Май','Июн','Июл','Август','Сентябр','Октябр','Ноябр','Декабр'];
 const prev=calAdd(m+'-01',-1).slice(0,7),next=calAdd(m+'-'+String(n).padStart(2,'0'),1).slice(0,7),R0=list('rentals').filter(r=>!r.void);
 const rented=(v:LcfVehicle)=>R0.some(r=>r.vehicle===v.id&&assignedNow(r)),V=list('vehicles').filter(v=>!v.void).sort((a,b)=>((rented(b) as unknown as number)-(rented(a) as unknown as number))||String(a.plate||'').localeCompare(String(b.plate||'')));
 const days=[...Array(n)].map((_,i)=>m+'-'+String(i+1).padStart(2,'0'));
 const RD=new Map<string,LcfRentDays>(),rdOf=(r:LcfRental)=>{if(!RD.has(r.id))RD.set(r.id,rentDays(r));return RD.get(r.id)!};
 const cnt={rent:0,free:0,fix:0};for(const v of V){const k=carKind(v,R0);if(k==='rent')cnt.rent++;else if(k==='free')cnt.free++;else cnt.fix++}
 const inR=(r:LcfRental,d:string)=>r.from<=d&&(!r.end||d<r.end)&&(r.end||ropen(r));
 return {m,y,mo,n,MN,prev,next,R0,rented,V,days,RD,rdOf,cnt,inR}
}
// END PART gantt-state

// BEGIN PART gantt-grid
function ganttData(g=ganttG()){
 const {n,R0,V,days,rdOf,inR}=g;
 return {n,rows:V.map(v=>{const R=R0.filter(r=>r.vehicle===v.id),cur=R.find(r=>inR(r,today))||R.filter(r=>r.from<=days[n-1]).sort((a,b)=>String(b.from).localeCompare(String(a.from)))[0],cn=cur?String((cur.driver&&D.drivers[cur.driver]?.name)||cur.tenant||'').trim().split(/\s+/).slice(0,2).map((w,i)=>i?(w[0]||'')+'.':w).join(' '):'';
  return {vid:v.id,name:v.name||vname(v.id),plate:v.plate||'',cn,cells:days.map(d=>{const r=R.find(r=>inR(r,d));let c='gx-no';
   if(r){const st=rdOf(r).st[d]||'';c=st.startsWith('pause')?(/\brep\b/.test(st)?'gx-fix':'gx-pau'):st.startsWith('off')?'gx-off':st==='part'?'gx-part':st==='due'?'gx-due':d>today?(st==='paid'?'gx-fut':'gx-up'):'gx-ok';}
   return {d,k:'gx '+c+(d===today?' gx-td':'')+(GD===v.id+'|'+d?' gx-sel':''),t:fdt(d)}})}})}
}
function ganttHeadData(g=ganttG()){const {MN,y,mo,prev,next,cnt}=g;return{title:MN[mo-1]+' '+y,prev,next,cnt}}
function ganttDaysData(g=ganttG()){return{n:g.n,days:g.days.map(d=>({key:d,num:+d.slice(8),today:d===today}))}}
// END PART gantt-grid

// BEGIN PART gantt-selected
function ganttSelected(g:ReturnType<typeof ganttG>){
 const {R0,rdOf,inR}=g;if(!GD)return null;const[vid,d]=GD.split('|'),v=D.vehicles[vid],r=R0.find(r=>r.vehicle===vid&&inR(r,d));if(!v)return null;
 const x=r?rdOf(r):null,st=x?x.st[d]||'':'',paid=x?x.pays[d]||0:0,dr=r&&r.driver&&D.drivers[r.driver];
 const al=x&&x.al[d]||[],out:LcfAlloc[]=[];if(x)for(const[k,A]of Object.entries(x.al))for(const[pd,a]of A)if(pd===d)out.push([k,a]);const nm=dr?dr.name:r&&r.tenant||'';
 return {d,c:st,al,dl:r&&r.daily?rdaily(r,d):0,sm:paid,out,rent:!!r,who:v.name||vname(vid),driver:dr?r!.driver:'',nm,selected:GD};
}
// END PART gantt-selected

// BEGIN PART gantt-panel
function ganttPanelData(o:LcfSelected|null){
 if(!o)return null;
 const {d,c,al,dl,sm,out,rent,who,driver,nm,selected}=o,s=c.split(' ')[0],bon=/\bbon\b/.test(c),got=al.reduce((a,x)=>a+x[1],0);
 let kind='non',label='',amount='',word='',why='',progress:number|null=null,foot:string[]=[],source=daySrc(d,al);
 if(s==='part'){kind='part';label='Қисман берди';amount=num(got);progress=Math.max(2,Math.min(100,Math.floor(got/dl*100)));foot=['Кунлик '+num(dl),'Қолди '+num(dl-got)]}
 else if(s==='paid'){kind='paid';label='Тўлиқ берди';amount=num(got)}
 else if(s==='due'){kind='due';label='Бермади';amount=num(0);foot=['Қолди '+num(dl)+' сўм']}
 else if(bon){kind='bon';word='Бонус кун';why='Совға кун, пул олинмайди'}
 else if(s==='off'){kind='off';word='Дам куни';why='Бу кунга пул олинмайди'}
 else if(s==='pause'){word=/\brep\b/.test(c)?'Таъмирда':'Тўхтатилган';why='Бу кун ҳисобланмайди'}
 else if(rent){word=d>today?'Ҳали келмаган кун':'Ижарада';why=d>today&&dl?'Кунлик '+num(dl)+' сўм':''}
 else{word='Ижара йўқ';why='Бу куни ҳеч ким минмаган'}
 return {kind,label,amount,word,why,progress,foot,source,more:al.length===1&&al[0][0]===d&&sm===al[0][1]?null:dayOutData(d,sm,out),title:dLong(d)+', '+DAY_WD[new Date(d+'T00:00:00Z').getUTCDay()]+(who?' · '+who:''),driver,nm,selected};
}
function ganttPageData(g=ganttG()){return {head:ganttHeadData(g),days:ganttDaysData(g),grid:ganttData(g),banner:ganttPanelData(ganttSelected(g))}}
// END PART gantt-panel

// BEGIN PART fleet-root
function fleetRootData(V:LcfVehicle[],R0:LcfRental[],R:LcfRental[]){
 const api=typedLists();
 const {visible:F,chips,total:matched}=api?api.fleet(V,q,LF.car,v=>carKind(v,R0)):(()=>{
 const VV=V.filter(v=>!v.void&&hit([v.name,v.plate,v.vin].join(' '))),K=VV.map(v=>carKind(v,R0)),c=(x:string)=>K.filter(k=>k===x).length,F=LF.car==='all'?VV:VV.filter((v,i)=>K[i]===LF.car);
 const chips=[['all','Барчаси',VV.length],['rent','Ижарада',c('rent')],['free','Бўш',c('free')],['fix','Таъмирда',c('fix')],['off','Фаол эмас',c('off')]].map(([id,text,n])=>({id,text,n,on:LF.car===id}));
 return{visible:F,chips,total:VV.length}
 })();
 CARF=F.map(v=>v.id);
 const slides=F.map(v=>{const c=R0.find(r=>r.vehicle===v.id&&assignedNow(r)),cd=c&&c.driver&&D.drivers[c.driver]?{...D.drivers[c.driver],id:c.driver}:null,k=carKind(v,R0),st=k==='rent'?'ИЖАРАДА':k==='fix'?'ТАЪМИРДА':k==='off'?'ФАОЛ ЭМАС':'БЎШ',pi=vPicI(v.id),fi=fineChips('v',v.id),d=c?rdebt(c):0,photo=cd&&dPicI(cd),item=!classic&&c?.daily?dayItem(c):null;
 return{id:String(v.id),name:String(v.name||vname(v.id)).replace(/^byd\s+byd\s+/i,'BYD '),kind:k,status:item?.state==='pause'?'ПАССИВ':st,photo:pi?.src||'',stk:!!pi?.stk,driver:cd?{id:String(cd.id),name:String(cd.name??''),photo:photo?.src||'',ini:dIni(cd)}:null,unlinked:!cd&&c?.tenant?dIni({name:c.tenant}):'',person:item?cd?.name||c!.tenant||'':c?c.tenant||cd?.name||'':'',showPerson:!!item,fine:fi.length?fineLabel(fi.length)+' · ҳозир '+num(fi.reduce((a,x)=>a+x.pay,0))+' сўм':'',fineTitle:fi.map(x=>x.l).join(' · '),plate:String(v.plate||''),rate:c?.daily?num(rdaily(c))+' сўм/кун':!c&&+v.price?num(v.price)+' сўм/кун':'',term:rpTerm(c),summary:item?['Бугун · '+item.label,item.left?'Қолдиқ '+num(item.left):'',item.old?'Аввалги қарз '+num(item.old)+' сўм':'',rpTerm(c)].filter(Boolean).join(' · '):'',debt:d>0?num(d):'',hasRental:!!c,aria:'Машина профили · '+vname(v.id)}});
 return{dark:document.documentElement.dataset.theme==='dark',classic,query:q,chips,slides,count:F.length,total:V.length,rows:F.slice(0,rpFleetMax).map(v=>carLineData(v,R)),more:Math.max(0,F.length-rpFleetMax),empty:matched?'Бу бўлимда машина йўқ.':'Автомобиль қўшинг.'}
}
// END PART fleet-root

// BEGIN PART contract-list
function ctListD(){return{rows:list('contracts').filter(c=>hit([c.tenant,c.phone,pname(c.property)].join(' '))).map(c=>{const s=state(c);return{id:String(c.id),tenant:String(c.tenant??''),info:c.phone+', '+pname(c.property),rent:usdT(c.rent),debt:s.debt?usdT(s.debt):'',apt:!!(s.debt&&aptOwe(c)),arm:armed===c.id}})}}
// END PART contract-list

// BEGIN PART settings-model
function settingsChunkD(kind:string){return{kind,release:kind==='backup'?appRelease():undefined,history:kind==='backup'?releaseHistory():undefined,rates:kind==='rates'?Object.entries(D.settings).filter(([id,v])=>id.startsWith('rate-')&&+v.rate>0).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,10).map(([id,v])=>({day:id.slice(5),value:'1 $ = '+(+v.rate).toLocaleString('ru-RU')+' сўм'})):[],account:!!window.RP,inTG:!!window.RP?.inTG,pin:kind==='pin'&&!!localStorage.getItem('rp-pin'),tg:document.documentElement.classList.contains('tg')}}
// END PART settings-model

// BEGIN PART fine-payment
function finePayData(x:LcfFine){
 const k=FPAY!.k,back=k==='back',own=k==='owner',choose=k==='sel',who=fineWho(x),baseDate=x.paid&&!back?x.paidDate||today:today,draft=FPAY!.draft||{},d=draft.date??baseDate,auto=back?fineOwe(x):x.paid?fineCost(x):fineNow(x,d||baseDate).pay,a=draft.amount??auto,old=own&&!x.paid?fineExp(x,+a,d):null;
 return {id:String(x.id),mode:k,title:choose?'✏️ Бошқа сумма ёки сана':back?'💵 Ҳайдовчи жарима пулини қайтарди':own?'💳 Мен тўладим':'👤 Ҳайдовчи ўзи тўлади',who:who||'Ҳайдовчи топилмади',vehicle:vname(x.vehicle),amount:String(a),date:d,min:x.date||'',max:today,auto:String(draft.auto??auto),methods,method:draft.method??methods[0],exp:draft.exp??(!x.paid&&!old),old:old?'Шу чиқим аввал ёзилган: '+num(old.amount)+' сўм, '+fdt(old.date)+'. Икки марта ёзмаслик учун харажат белгисини текширинг.':x.paid?'Бу жарима аввал «тўланган» қилинган. Чиқими ёзилмаган бўлсагина белгиланг.':'',note:choose?'Аввал сана ва суммани киритинг, сўнг ким тўлаганини танланг.':back?'Пул ижарага қўшилмайди, фақат жарима қарзини ёпади.':own?(who?who+' шу сумма сиздан қарз бўлади.':'Ҳайдовчи топилмагани учун қарз ҳеч кимга ёзилмайди.'):'Ҳайдовчи қарз бўлмайди, харажат ёзилмайди.'}
}
// END PART fine-payment

// BEGIN PART fine-event
function fineIncidentData(x:LcfFine){const ed=FEDIT&&FEDIT.id===x.id;return {id:String(x.id),eventDate:ed?FEDIT!.date:String(x.vdate||''),decision:String(x.date||''),paid:String(x.paidDate||''),editable:canFineIncident(),editing:!!ed,max:x.date&&x.date<today?x.date:today,note:'Фақат қоидабузарлик санаси ўзгаради. Ҳайдовчи, қарор санаси, жарима суммаси ва тўлов ўзгармайди. Янги кунда ким ҳайдаганини алоҳида текширинг.'}}
// END PART fine-event

// BEGIN PART fine-list
function fineListData(){
 const rank=(x:LcfFine)=>!x.paid?0:!x.payer?1:fineOwe(x)?1:2,F_=list('fines').filter(x=>!x.void).sort((a,b)=>rank(a)-rank(b)||b.date.localeCompare(a.date)),open=F_.filter(x=>!x.paid),tot=open.reduce((a,x)=>a+(+x.amount||0),0),owe=F_.reduce((a,x)=>a+fineOwe(x),0);
 const avatar=(d:LcfDriver|null)=>{if(!d)return null;const i=dPicI(d);if(i&&i.stk)return{ini:'',src:i.src,stk:true,zoom:i.zoom};const ph=!i?null:fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0];return i?{ini:'',src:i.src,zoom:ph?String(ph.asset):''}:{ini:dIni(d)}};
 const check=(x:LcfFine)=>{const R=list('rentals').filter(r=>!r.void&&r.vehicle===x.vehicle&&r.from<=x.date&&(r.end||(r.daily?'9':r.to||'9'))>=x.date),seen=new Set(),options=[];
 for(const r of R){const v=r.driver&&D.drivers[r.driver]?r.driver:'n:'+(r.tenant||'');if(!r.tenant&&!r.driver||seen.has(v))continue;seen.add(v);options.push({id:String(v),text:(r.driver&&D.drivers[r.driver]?D.drivers[r.driver].name:r.tenant)+' (шу санада ижарада)'})}for(const d of list('drivers').filter(d=>!d.void).sort((a,b)=>String(a.name).localeCompare(String(b.name)))){if(seen.has(d.id))continue;options.push({id:String(d.id),text:String(d.name)})}return{id:String(x.id),options}};
 const rows=F_.map(x=>{const o=fineOwe(x),back=x.payer==='owner'?fineBack(x.id):0,f=fineNow(x);return{id:String(x.id),avatar:x.needsCheck?null:avatar(D.drivers[x.driver]?{...D.drivers[x.driver],id:x.driver}:drvAt(x.vehicle,x.date)),name:String(vname(x.vehicle)),date:String(x.date),info:[fineWho(x)||(x.needsCheck?'':'ҳайдовчи топилмади'),x.place,x.note].filter(Boolean).join(', '),check:x.needsCheck?check(x):null,discount:x.paid?null:{base:num(f.base),pay:num(f.pay),pct:f.pct,left:f.left,last:fdt(f.last)},amount:num(x.amount),red:!x.paid||!!o,paid:x.paid?{cls:o?'r':x.payer?'g':'y',status:fineSt(x),date:x.paidDate?fdt(x.paidDate):'',amount:+x.paidAmount?', '+num(x.paidAmount)+' сўм ('+String(x.paidPct??'')+'%)':'',back:back?num(back):''}:null,incident:fineIncidentData(x),actions:{id:String(x.id),check:!!(x.needsCheck&&!x.paid),pay:FPAY&&FPAY.id===x.id?finePayData(x):null,paid:!!x.paid,payer:!!x.payer,owed:o?num(o):'',undo:armed==='fu'+x.id?'Ростдан бекор қиласизми?':fineBack(x.id)?'↩️ Хато, қарз тўланмаган':'↩️ Хато, қайта белгилаш',armed:armed===x.id}}});
 return{title:'Штрафлар'+(open.length?' · тўланмаган '+open.length+' та, '+num(tot)+' сўм':''),owe:owe?num(owe):'',rows}
}
// END PART fine-list

