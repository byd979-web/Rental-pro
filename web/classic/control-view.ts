declare function empty(s:string):string;
declare function vImg(id:string,cl:string):string;
declare function plateH(p:string|undefined):string;
declare function esc(s:unknown):string;
declare function dImg(d:CmvDriver,cl:string):string;
declare function cashOp(o:CmvOp):string;
declare function oBtn(attr:string,txt:string,c?:string):string;
declare function oHead(title:string):string;
declare function card(t:string,body:string):string;
declare function swatch(v:CmvVehicle):string;
declare function row(...parts:string[]):string;
declare function aptBtn(c:CmvContract):string;
declare function act(k:string,id:string,label:string):string;
type CmvDriver={id:string;name:string;void?:boolean;licenseUntil?:string;passportUntil?:string};
type CmvVehicle={id:string;name?:string;plate?:string;vin?:string;void?:boolean;mileage:number|string;passiveUntil?:string;[k:string]:string|number|boolean|undefined};
type CmvRent={id:string;vehicle:string;from:string;to:string;contractUntil?:string;daily?:number;driver:string;tenant?:string};
type CmvProperty={id:string;name:string;status?:string;address?:string};
type CmvContract={id:string;property:string;start?:string;end?:string;phone:string;tenant?:string;rent:number};
type CmvOp={id:string;date:string;amount:number;kind:string;type?:string;method?:string;note?:string;usdRate:number|string;contract:string;property:string;vehicle?:string};
type CmvCashCar={v:string;key:string;ops:CmvOp[];who:{d:CmvDriver|null;name:string}[];sum:number;n:number;debt:number;known:boolean};
type CmvCashPack={ops:CmvOp[];sum:number;n:number;cars:number};
type CmvCashData={car:CmvCashPack;[k:string]:CmvCashPack};
type CmvFine={id:string;vehicle:string;void?:boolean;paid?:boolean};
type CmvTask={id:string;title:string;date:string;type?:string;void?:boolean};
type CmvInvestor={id:string;name:string;void?:boolean};
type CmvReceipt={id:string;contract_id:string;status:string;provider?:string;amount?:number};
type CmvItem={key:string;scope:string;title:string;who:string;n:number;attr:string;task:string;cat:string;period:string;badge:string};
type CmvPic={src:string;stk?:number|boolean;zoom?:string};
type CmvFile={kind:string;asset:string};
declare const D:{drivers:Record<string,CmvDriver>;vehicles:Record<string,CmvVehicle>;contracts:Record<string,CmvContract>;properties:Record<string,CmvProperty>;rentals:Record<string,CmvRent>;investors:Record<string,CmvInvestor>};
declare const today:string,armed:string,classic:boolean,ready:boolean,CASHG:string,CASHV:string,CASHO:string,PAYN:number,PKF:Record<string,string>,PKV:string[],VD:[string,string][],ncReceipts:CmvReceipt[],ncReceiptState:string,ncScope:string,ncCat:string,ncPeriod:string,ncPeriods:Record<string,string>,NCC:Record<string,string>,HOS:[string,string,string],UTILS:[string,string][],methods:string[],HOLDER:string;
declare let rpFrame:{nc?:CmvItem[]}|null;
declare function cashRange():[string,string];
declare function cashData(from:string,to:string):CmvCashData;
declare function cashCars(a:CmvOp[]):CmvCashCar[];
declare function fdt(d:string):string;
declare function vPicI(id:string):CmvPic|null;
declare function dPicI(d:CmvDriver):CmvPic|null;
declare function dIni(d:CmvDriver):string;
declare function fileList(id:string):CmvFile[];
declare function isImg(x:CmvFile):boolean;
declare function aptIn(o:CmvOp):boolean;
declare function usdT(n:number):string;
declare function aptC(o:CmvOp):number;
declare function num(n:number|string):string;
declare function rate(d:string):number;
declare function cashTime(o:CmvOp):string;
declare function cashRcpt(o:CmvOp):unknown;
declare function cashKind(o:CmvOp):string;
declare function cashVid(o:CmvOp):string;
declare function cashWho(r:CmvRent|null):{name:string};
declare function cashRent(o:CmvOp):CmvRent|null;
declare function pname(id:string):string;
declare function ncBucket(n:number):string;
declare function ncIn(x:CmvItem,p:string):boolean;
declare function ncAttr(k:string,v:string):string;
declare function isPayRc(c:CmvReceipt):boolean;
declare function isAptRc(c:CmvReceipt):boolean;
declare function rpFleet():{v:CmvVehicle;r?:CmvRent;pause?:{to?:string}}[];
declare function currentPermitRows():{vehicle:string;driver:string;kind:string;until:string}[];
declare function pkL(k:string):string;
declare function dleft(d:string):number;
declare function vname(id:string):string;
declare function remOf(k:string,id:string):{l:string;cls:string;t:string}[];
declare function list(t:'drivers'):CmvDriver[];
declare function list(t:'rentals'):CmvRent[];
declare function list(t:'contracts'):CmvContract[];
declare function list(t:'fines'):CmvFine[];
declare function list(t:'tasks'):CmvTask[];
declare function list(t:'investors'):CmvInvestor[];
declare function list(t:'vehicles'):CmvVehicle[];
declare function ownerDay():{rows:{r:CmvRent;old:number;left:number}[]};
declare function rdebt(r:CmvRent):number;
declare function state(c:CmvContract):{debt:number;left:number;next:string;since:string;days:number};
declare function active(c:CmvContract):boolean;
declare function fineNow(f:CmvFine):{last:string;pay:number};
declare function fineOwes():CmvFine[];
declare function fineWho(f:CmvFine):string;
declare function fineOwe(f:CmvFine):number;
declare function invCalc(i:CmvInvestor):{kept:number};
declare function owPhone(r:CmvRent|CmvContract):string;
declare function homeLbl(id:string):string;
declare function taxNow(id:string):{y:number;acc?:string;done:boolean;L:CmvOp[]};
declare function utilAll(id:string):{u:[string,string];acc?:string;L:CmvOp[]}[];
declare function sum(o:CmvOp[]):number;
declare function roomsOf(id:string):CmvProperty[];
declare function hoCon(id:string):CmvContract|null;
declare function telD(s:string):string;
declare function aptOwe(c:CmvContract):number;
declare function hit(q:string):boolean;
declare function assignedNow(r:CmvRent):boolean;
declare function vdv(v:CmvVehicle,k:string):string;
declare function ownerShort(v:CmvVehicle):string;
declare function vehicleLabel(v:CmvVehicle,r:CmvRent|undefined):string;
declare function vkm(v:CmvVehicle):number;
// BEGIN PART cash-view
function cashG(){
 const[from,to]=cashRange(),X=cashData(from,to),g=X[CASHG]||X.car,one=from===to,span=one?fdt(from):fdt(from)+' — '+fdt(to);
 const byCar=CASHG==='car'&&CASHV==='cars',N=byCar?cashCars(g.ops):g.ops,L=N.slice(0,PAYN);
 return {from,to,X,g,one,span,byCar,N,L}
}
// END PART cash-view

// BEGIN PART cash-list
const picV=(vid:string)=>{const i=vPicI(vid);return i?{src:i.src,stk:!!i.stk,zoom:i.zoom||''}:null};
const picD=(d:CmvDriver)=>{const i=dPicI(d);if(!i)return{ini:dIni(d)};if(i.stk)return{src:i.src,stk:true,zoom:i.zoom};const ph=fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0];return{src:i.src,stk:false,zoom:ph?ph.asset:''}};
function cashOpData(o:CmvOp){return{amount:'+'+(aptIn(o)?usdT(aptC(o)/100):num(o.amount)+' сўм'),usd:aptIn(o)?num(o.amount)+' сўм · курс '+(+o.usdRate||rate(o.date)).toLocaleString('ru-RU'):'',note:[fdt(o.date),cashTime(o),o.method,o.note].filter(Boolean).join(' · '),receipt:cashRcpt(o),id:o.id}}
function cashListData(G=cashG()){
 const rows=(G.L as (CmvCashCar|CmvOp)[]).map<{t:string;key:string;open:boolean;ops:ReturnType<typeof cashOpData>[]} & Record<string,unknown>>(G.byCar?(x:CmvCashCar|CmvOp)=>{const v=D.vehicles[(x as CmvCashCar).v],open=CASHO==='v:'+(x as CmvCashCar).key,meth=[...new Set((x as CmvCashCar).ops.map(o=>o.method).filter(Boolean))].join(', '),t=(x as CmvCashCar).ops.map(cashTime).find(Boolean)||'';
   return {t:'car',key:(x as CmvCashCar).key,vid:v?(x as CmvCashCar).v:'',img:picV((x as CmvCashCar).v),name:v?.name||'Машина кўрсатилмаган',plate:v?.plate||'',open,sum:num((x as CmvCashCar).sum),n:(x as CmvCashCar).n,
    who:(x as CmvCashCar).who.map(w=>w.d?{id:w.d.id,name:w.name,pic:picD(w.d)}:{id:'',name:w.name,pic:null}),meta:[meth,t].filter(Boolean).join(' · ')||'—',
    dc:(x as CmvCashCar).debt?'r':'g',dt:(x as CmvCashCar).known?(x as CmvCashCar).debt?num((x as CmvCashCar).debt)+' сўм':'йўқ':'—',ops:open?(x as CmvCashCar).ops.map(cashOpData):[]}}
   :(o:CmvCashCar|CmvOp)=>{const k=cashKind(o as CmvOp),open=CASHO==='o:'+(o as CmvOp).id,v=cashVid(o as CmvOp),w=k==='car'?cashWho(cashRent(o as CmvOp)):null,c=(o as CmvOp).contract&&D.contracts[(o as CmvOp).contract],pid=(o as CmvOp).property||(c as CmvContract|undefined)?.property;
   const go=k==='car'&&D.vehicles[v]?['data-vopen',v]:c?['data-hopen',(o as CmvOp).contract]:k==='apt'?['data-p','properties']:['data-cash-open','o:'+(o as CmvOp).id];
   return {t:'op',key:(o as CmvOp).id,go,img:k==='car'?picV(v):null,ph:k==='car'?'':k==='apt'?'🏢':'💵',title:k==='car'?(D.vehicles[v]?vname(v):'Машина кўрсатилмаган'):k==='apt'?pname(pid!):(o as CmvOp).type||'Кирим',sub:k==='car'?w!.name:(c as CmvContract|undefined)?.tenant||'',
    open,amt:aptIn(o as CmvOp)?usdT(aptC(o as CmvOp)/100):num((o as CmvOp).amount),time:cashTime(o as CmvOp)||fdt((o as CmvOp).date),ops:open?[cashOpData(o as CmvOp)]:[]}});
 return {rows,msg:rows.length?'':'Бу даврда тушум йўқ.'}
}
// END PART cash-list

// BEGIN PART control-kind
function ncKind(key:string,title:string){
 const t=String(title).toLowerCase(),k=key.split(':')[0];
 if(k==='daily'||k==='term'||k==='rent')return 'debt';
 if(k==='inv')return 'invest';
 if(k==='receipt'||k==='task'||k==='fine')return k;
 if(k==='fowe')return 'fine';
 if(k==='km'||/^мой( алмаштириш)?$/.test(t))return 'oil';
 if(k==='end'||/шартнома/.test(t))return 'contract';
 return /жавобгар/.test(t)?'resp':/суғурта|полис|осаго|каско/.test(t)?'ins':/ишончнома/.test(t)?'proxy':/диагност/.test(t)?'diag':/техкўрик|техник кўрик/.test(t)?'insp':/пассив/.test(t)?'passive':'service'
}
// END PART control-kind

// BEGIN PART control-items
function ncItems(){
 if(rpFrame?.nc)return rpFrame.nc;
 const out:CmvItem[]=[],seen=new Set<string>();
 function add(key:string,scope:string,title:string,who:string,n:number,attr:string,badge='',task=''){
  if(!Number.isFinite(n)||seen.has(key))return;
  seen.add(key);
  out.push({key,scope,title,who,n,attr,task,cat:ncKind(key,title),period:ncBucket(n),badge:badge||(n<0?-n+' кун ўтди':n>0?n+' кун қолди':'Бугун')})
 }
 const fleet=rpFleet(),permits=currentPermitRows().filter(p=>p.until&&PKF[p.kind]);
 const has=new Set(permits.filter(p=>!D.drivers[p.driver]?.void).map(p=>p.vehicle+'|'+PKF[p.kind]));
 for(const p of permits){
  const d=D.drivers[p.driver];if(d?.void)continue;
  add('permit:'+p.vehicle+':'+p.driver+':'+p.kind+':'+p.until,'driver',pkL(p.kind),[d?.name,D.vehicles[p.vehicle]?.plate].filter(Boolean).join(' · '),dleft(p.until),d?ncAttr('dopen',p.driver):'data-p="remind"')
 }
 for(const {v,r,pause} of fleet){
  const id=v.id,go=ncAttr('vopen',id),name=vname(id);
  const dates=[...VD,['diagnosticUntil','Диагностика'],['contractUntil','Шартнома'],['passiveUntil','Пассив']];
  for(const [k,label] of dates){
   if(has.has(id+'|'+k)||(!r&&PKV.includes(k)))continue;
   const date=k==='contractUntil'?r?.to||r?.contractUntil:k==='passiveUntil'?pause?.to||v.passiveUntil:v[k] as string|undefined;
   if(date)add('car:'+id+':'+k,'car',label,name,dleft(date),go)
  }
  const oil=remOf('v',id).find(x=>x.l==='Мой'&&x.cls!=='g');
  if(oil)add('km:'+id,'car','Мой алмаштириш',name,oil.cls==='r'?-1:0,go,oil.t);
 }
 for(const d of list('drivers').filter(x=>!x.void)){
  for(const [field,label] of [['licenseUntil','Гувоҳнома'],['passportUntil','Паспорт']]){
   if(d[field as 'licenseUntil'|'passportUntil'])add(field+':'+d.id,'driver',label,d.name,dleft(d[field as 'licenseUntil'|'passportUntil']!),ncAttr('dopen',d.id))
  }
 }
 for(const x of ownerDay().rows){
  const r=x.r;
  if(x.old||x.left)add('daily:'+r.id,'car',x.old?'Аввалги қарз':'Кунлик тўлов',vname(r.vehicle)+' · '+(D.drivers[r.driver]?.name||r.tenant||''),x.old?-1:0,ncAttr('vopen',r.vehicle),num(x.old||x.left)+' сўм'+(x.old&&x.left?' + бугун '+num(x.left):''))
 }
 for(const r of list('rentals').filter(r=>!r.daily&&r.from<=today&&r.to&&r.to<=today&&D.vehicles[r.vehicle]&&!D.vehicles[r.vehicle].void)){
  const debt=rdebt(r);if(debt>0)add('term:'+r.id,'car','Ижара қарзи',vname(r.vehicle),dleft(r.to),ncAttr('vopen',r.vehicle),num(debt)+' сўм')
 }
 for(const c of list('contracts')){
  if(!c.start||c.start>today)continue;
  const s=state(c),name=pname(c.property),go=ncAttr('hopen',c.id);
  if(active(c)&&c.end)add('end:'+c.id,'apt','Шартнома',name,dleft(c.end),go);
  if(s!.debt>0||active(c)&&s!.next&&s.left>0)add('rent:'+c.id,'apt',s!.debt?'Ижара қарзи':'Ижара тўлови',name,s!.debt?-1:dleft(s!.next),go,usdT(s!.debt||s.left))
 }
 for(const f of list('fines').filter(f=>!f.paid&&!f.void)){
  const x=fineNow(f);
  add('fine:'+f.id,'car','Жарима',vname(f.vehicle),x.last?dleft(x.last):0,'data-p="fines"',num(x.pay)+' сўм'+(x.last?' · '+fdt(x.last):''))
 }
 // Биз тўлаган жарима: ҳайдовчи қарзини ёпгунча ҳар куни сўралади.
 for(const x of fineOwes())add('fowe:'+x.id,'car','Жарима қарзини тўладими?',(fineWho(x)||'ҳайдовчи топилмади')+' · '+vname(x.vehicle),0,'data-p="fines"',num(fineOwe(x))+' сўм');
 for(const t of list('tasks').filter(t=>!t.void&&t.date))add('task:'+t.id,'task',t.title,t.type||'Эслатма',dleft(t.date),'data-p="calendar"',fdt(t.date),t.id);
 for(const c of ncReceipts){
  const inv=isPayRc(c),bad=c.status==='error';
  add('receipt:'+c.id,'receipt',inv?'Инвестор чеки · '+(D.investors[c.contract_id.slice(7)]?.name||'кимга экани танланмаган'):isAptRc(c)?'Коммунал чеки · '+(D.properties[c.contract_id.slice(4)]?homeLbl(c.contract_id.slice(4)):'қайси уй, ботда танланг'):'Чекни текшириш',bad?'Сақланмаган, қайта уриниш керак':c.provider||'Тасдиқ кутилмоқда',0,inv?ncAttr('invgo',bad?'error':'pending'):'data-nc-receipts="1"',c.amount==null?'Кўриш':num(c.amount)+' сўм')
 }
 // Инвестор қолдиғининг муддати йўқ: «Кейинроқ» гуруҳида туради, қўнғироқ сонини оширмайди.
 for(const i of list('investors').filter(i=>!i.void)){
  const k=invCalc(i).kept;if(k)add('inv:'+i.id,'invest',k>0?'Инвесторга берилиши керак':'Инвесторга ортиқча берилган',i.name,31,'data-invgo="all"',num(Math.abs(k))+' сўм')
 }
 out.sort((a,b)=>a.n-b.n);
 if(rpFrame)rpFrame.nc=out;
 return out
}
// END PART control-items

// BEGIN PART control-call
function ncCall(x:CmvItem){
 const i=x.key.indexOf(':'),id=x.key.slice(i+1);
 const r=x.key.startsWith('daily:')?D.rentals[id]:x.key.startsWith('rent:')?D.contracts[id]:null;
 const p=r&&owPhone(r);
 return p&&p.length<=15?'<a class="nc-call" href="tel:+'+p+'">Қўнғироқ қилиш</a>':''
}
// END PART control-call

// BEGIN PART control-panel
function ncPanelData(){const items=ncItems(),inS=items.filter(x=>ncScope==='all'||x.scope===ncScope),cats=Object.keys(NCC).filter(k=>k===ncCat||inS.some(x=>x.cat===k)),pool=inS.filter(x=>ncCat==='all'||x.cat===ncCat),un=(v:unknown)=>String(v).replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const groups=Object.entries(ncPeriods).map(([k,label])=>{const rows=pool.filter(x=>x.period===k&&ncIn(x,ncPeriod));if(!rows.length)return null;return{k,head:(ncPeriod==='tom'?'Эртага':label)+' · '+rows.length,fold:(k==='later'||k==='month')&&ncPeriod==='all',rows:rows.map(x=>{const m=/^data-([a-z-]+)="([^"]*)"$/.exec(String(x.attr)),call=ncCall(x),tel=/href="tel:\+([^"]*)"/.exec(call);return{an:m?m[1]:'',av:m?un(m[2]):'',title:String(x.title??''),who:String(x.who??''),badge:String(x.badge??''),tel:tel?tel[1]:'',fowe:x.key.startsWith('fowe:')?x.key.slice(5):'',task:x.task||'',arm:!!x.task&&armed===x.task,tom:!!x.task&&x.n<=0}})}}).filter(Boolean);
 return{groups,dark:document.documentElement.dataset.theme==='dark',date:fdt(today),summary:['late','now','week'].map(key=>({key,text:ncPeriods[key],count:pool.filter(x=>x.period===key).length,active:ncPeriod===key})),
 periods:[['tom','Эртага'],['d30','30 кун'],['all','Барчаси']].map(([key,t])=>({key,text:t+' · '+pool.filter(x=>ncIn(x,key)).length,active:ncPeriod===key})),
 scopes:Object.entries({all:'Барчаси',car:'Авто',apt:'Уйлар',driver:'Ҳайдовчи',task:'Шахсий',receipt:'Чеклар · '+(ncReceiptState==='ok'?ncReceipts.length:'…')}).map(([key,text])=>({key,text,active:ncScope===key})),
 cats:[{key:'all',text:'Барча турлар · '+inS.length},...cats.map(key=>({key,text:NCC[key]+' · '+inS.filter(x=>x.cat===key).length}))],category:ncCat,error:ncReceiptState==='error'}
}
// END PART control-panel

// BEGIN PART control-sync
function ncSync(){
 if(!ready)return;
 const b=document.getElementById('bell');if(!b)return;
 if(classic){
  b.classList.toggle('has',ncReceipts.length>0);b.querySelector('b')!.textContent=ncReceipts.length as unknown as string;b.setAttribute('aria-label','Тўлов чеклари');return
 }
 const n=ncItems().filter(x=>x.n<=7).length;
 b.classList.toggle('has',n>0);
 b.querySelector('b')!.textContent=n as unknown as string;
 b.setAttribute('aria-label','Назорат маркази · '+n+' та эслатма')
}
// END PART control-sync

// BEGIN PART property-drawer
function hoDrawerData(){
 const [k,id,uk]=HOS,p=D.properties[id],title=k==='util'?homeLbl(id):k==='pay'?homeLbl(id)+': '+UTILS.find(u=>u[0]===uk)![1].toLowerCase():p.name;
 if(k==='util'){
  const T=taxNow(id),line=(name:string,sub:string,L:CmvOp[],pay:string)=>({name,sub,paid:L.length?{id:L[0].id,amount:num(sum(L))+' сўм ›',date:fdt(L[0].date)}:null,pay});
  return {kind:k,id,title,year:line('Солиқ '+T.y,[T.acc?'№ '+T.acc:'',T.done?'тўланди':T.L.length?'қисман тўланди':''].filter(Boolean).join(' · '),T.L,T.done?'':'pay|'+id+'|nalog'),month:utilAll(id).map(x=>line(x.u[1],x.acc?'№ '+x.acc:'',x.L,x.L.length?'':'pay|'+id+'|'+x.u[0]))};
 }
 if(k==='pay'){
  const u=UTILS.find(u=>u[0]===uk)!,y=+today.slice(0,4);
  return {kind:k,id,title,pay:{key:u[0],property:roomsOf(id)[0].id,tax:u[0]==='nalog',year:y,date:today,methods:['Банк картаси',...methods.filter(m=>m!=='Банк картаси')],note:u[1]+', '+homeLbl(id),info:'Уйга бир марта ёзилади'+(roomsOf(id).length>1?', ҳамма хонага битта':'')+'. '+HOLDER+'даги пулдан айрилади.'}};
 }
 const c=hoCon(id),s=c&&state(c),line=(name:string,value:unknown,cls='')=>({name,value:String(value??''),cls});
 const phone=c?.phone?(()=>{const p=c.phone,d=telD(p);return {name:'Телефон',value:String(p),cls:'',tel:d?'tel:+'+d:'tel:'+String(p).replace(/[^\d+]/g,''),tg:d?'https://t.me/+'+d:''}})():null;
 const lines=c?[line('Ижарачи',c.tenant),...(phone?[phone]:[]),line('Ойлик',usdT(c.rent)),line('Қарзи',s!.debt?usdT(s!.debt):'йўқ',s!.debt?'bad':'fine'),...(s!.debt?[line('Қачондан',fdt(s!.since)+', '+s!.days+' кун ўтди')]:s!.next?[line('Кейинги тўлов',s!.next===today?'бугун':fdt(s!.next))]:[])]:[line('Ҳолати',p.status==='Ижарада'?'Бўш':p.status||'Бўш'),...(p.address?[line('Манзили',p.address)]:[])];
 return {kind:'room',id,title,lines,contract:c?String(c.id):'',owe:!!(c&&aptOwe(c))};
}
// END PART property-drawer

// BEGIN PART car-directory
function carlistData(){
 const R=list('rentals'),V=list('vehicles').filter(v=>!v.void&&hit([v.name,v.plate,v.vin].join(' '))).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 const dd=(d:string)=>Math.round(((new Date(d) as unknown as number)-(new Date(today) as unknown as number))/864e5);
 const av=(d:CmvDriver)=>{const i=dPicI(d);if(i&&i.stk)return{src:String(i.src),stk:true,zoom:String(i.zoom)};const ph=!i?null:fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0];return i?{src:String(i.src),stk:false,zoom:ph?String(ph.asset):''}:{ini:String(dIni(d))}};
 const rows=V.map(v=>{
  const rn=R.find(r=>r.vehicle===v.id&&assignedNow(r)),rd=rn&&rn.driver&&D.drivers[rn.driver]?{...D.drivers[rn.driver],id:rn.driver}:null,dr=rn?(rd?.name||rn.tenant||''):'';
  const ex=VD.filter(([k])=>k!=='oilDate'&&vdv(v,k)).map(([k,l]):[string,number]=>[l,dd(vdv(v,k))]).sort((a,b)=>a[1]-b[1])[0];
  return{id:String(v.id),name:String(v.name)+' '+String(v.plate),owner:ownerShort(v)?'👤 '+String(ownerShort(v))+' · ':'',busy:!!rn,lbl:String(vehicleLabel(v,rn)),dr:String(dr),av:rn&&dr&&rd?av(rd):null,from:rn&&rn.from?String(rn.from.slice(8,10)+'.'+rn.from.slice(5,7)+'.'+rn.from.slice(0,4)):'',
   km:+v.mileage>0?String(num(vkm(v))):'',ex:ex?{c:ex[1]<0?'r':ex[1]<=14?'y':'g',t:String(ex[0])+': '+(ex[1]<0?'муддати ўтган':ex[1]+' кун')}:null}});
 return{n:V.length,rows}}
// END PART car-directory

// BEGIN PART cash-fallback-list
function cashRowsH(G=cashG()){return (G.L as (CmvCashCar|CmvOp)[]).map((G.byCar?cashCarRow:cashOpRow) as (v:CmvCashCar|CmvOp)=>string).join('')||empty('Бу даврда тушум йўқ.')}
// END PART cash-fallback-list

// BEGIN PART cash-fallback-rows
function cashCarRow(x:CmvCashCar){
 const v=D.vehicles[x.v],open=CASHO==='v:'+x.key,meth=[...new Set(x.ops.map(o=>o.method).filter(Boolean))].join(', '),t=x.ops.map(cashTime).find(Boolean)||'';
 const car=vImg(x.v,'cs-img')+'<span><b>'+esc(v?.name||'Машина кўрсатилмаган')+'</b>'+plateH(v?.plate)+'</span>';
 return '<div class="cs-row"><div class="cs-top">'+(v?'<button type="button" class="cs-car" data-vopen="'+esc(x.v)+'">'+car+'</button>':'<div class="cs-car">'+car+'</div>')+
 '<button type="button" class="cs-sum" data-cash-open="v:'+esc(x.key)+'" aria-expanded="'+open+'"><b>'+num(x.sum)+'</b><small>'+x.n+' та тўлов '+(open?'▴':'▾')+'</small></button></div>'+
 x.who.map(w=>w.d?'<button type="button" class="cs-drv" data-dopen="'+esc(w.d.id)+'">'+dImg(w.d,'cs-dimg')+'<span>'+esc(w.name)+'</span></button>':'<div class="cs-drv"><span>👤 '+esc(w.name)+'</span></div>').join('')+
 '<div class="cs-meta"><span>'+esc([meth,t].filter(Boolean).join(' · ')||'—')+'</span><span>Қарзи: <b class="'+(x.debt?'r':'g')+'">'+(x.known?x.debt?num(x.debt)+' сўм':'йўқ':'—')+'</b></span></div>'+
 (open?'<div class="cs-ops">'+x.ops.map(cashOp).join('')+'</div>':'')+'</div>'
}
function cashOpRow(o:CmvOp){
 const k=cashKind(o),open=CASHO==='o:'+o.id,v=cashVid(o),w=k==='car'?cashWho(cashRent(o)):null,c=o.contract&&D.contracts[o.contract],pid=o.property||(c as CmvContract|undefined)?.property;
 const title=k==='car'?(D.vehicles[v]?vname(v):'Машина кўрсатилмаган'):k==='apt'?pname(pid!):o.type||'Кирим',sub=k==='car'?w!.name:(c as CmvContract|undefined)?.tenant||'';
 const go=k==='car'&&D.vehicles[v]?'data-vopen="'+esc(v)+'"':c?'data-hopen="'+esc(o.contract)+'"':k==='apt'?'data-p="properties"':'data-cash-open="o:'+esc(o.id)+'"';
 return '<div class="cs-row"><div class="cs-top"><button type="button" class="cs-car" '+go+'>'+(k==='car'?vImg(v,'cs-img'):'<span class="cs-img vimg-ph">'+(k==='apt'?'🏢':'💵')+'</span>')+'<span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span></button><button type="button" class="cs-sum" data-cash-open="o:'+esc(o.id)+'" aria-expanded="'+open+'"><b>'+(aptIn(o)?usdT(aptC(o)/100):num(o.amount))+'</b><small>'+esc(cashTime(o)||fdt(o.date))+' '+(open?'▴':'▾')+'</small></button></div>'+(open?'<div class="cs-ops">'+cashOp(o)+'</div>':'')+'</div>'
}
// END PART cash-fallback-rows

// BEGIN PART control-summary
function ncSummary(items:CmvItem[],full=false){
 return '<div class="nc-summary '+(full?'nc-hero':'')+'">'+['late','now','week'].map(k=>{
  const n=items.filter(x=>x.period===k).length;
  return oBtn(ncAttr('nc-period',k)+' aria-pressed="'+(full&&ncPeriod===k)+'"', '<b>'+n+'</b>'+ncPeriods[k],'nc-'+k)
 }).join('')+'</div>'
}
// END PART control-summary

// BEGIN PART control-fallback
function ncPanelH(){
 const items=ncItems(),inS=items.filter(x=>ncScope==='all'||x.scope===ncScope),cats=Object.keys(NCC).filter(k=>k===ncCat||inS.some(x=>x.cat===k)),pool=inS.filter(x=>ncCat==='all'||x.cat===ncCat);
 const tabs=(attr:string,obj:Record<string,string>,current:string)=>'<div class="nc-tabs">'+Object.entries(obj).map(([k,t])=>oBtn(ncAttr(attr,k)+' aria-pressed="'+(k===current)+'"',t)).join('')+'</div>';
 const groups=Object.entries(ncPeriods).map(([k,label])=>{
  const rows=pool.filter(x=>x.period===k&&ncIn(x,ncPeriod));
  if(!rows.length)return '';
  const html=rows.map(x=>'<div class="nc-entry nc-'+k+'">'+oBtn(x.attr,'<span><b>'+esc(x.title)+'</b><small>'+esc(x.who)+'</small></span><em>'+esc(x.badge)+'</em><span>›</span>','nc-row')+ncCall(x)+(x.key.startsWith('fowe:')?oBtn('data-fone="back|'+esc(x.key.slice(5))+'"','✅ Қарз тўланди'):'')+
  (x.task?oBtn('data-t="tasks" '+ncAttr('void',x.task),armed===x.task?'Тасдиқлайсизми?':'Бажарилди')+(x.n<=0?oBtn(ncAttr('nc-tomorrow',x.task),'Эртага'):''):'')+'</div>').join('');
  const head=(ncPeriod==='tom'?'Эртага':label)+' · '+rows.length;
  return (k==='later'||k==='month')&&ncPeriod==='all'?'<details><summary>'+head+'</summary>'+html+'</details>':'<h2>'+head+'</h2>'+html
 }).join('');
 return '<div class="ow nc-panel">'+oHead('Назорат маркази')+ncSummary(pool,true)+
 '<div class="nc-tabs nc-per">'+[['tom','Эртага'],['d30','30 кун'],['all','Барчаси']].map(([k,t])=>oBtn(ncAttr('nc-period',k)+' aria-pressed="'+(ncPeriod===k)+'"',t+' · '+pool.filter(x=>ncIn(x,k)).length)).join('')+'</div>'+
 tabs('nc-scope',{all:'Барчаси',car:'Авто',apt:'Уйлар',driver:'Ҳайдовчи',task:'Шахсий',receipt:'Чеклар · '+(ncReceiptState==='ok'?ncReceipts.length:'…')},ncScope)+
 '<label class="nc-cat">Тури<select data-f="nccat"><option value="all">Барча турлар · '+inS.length+'</option>'+cats.map(k=>'<option value="'+k+'"'+(k===ncCat?' selected':'')+'>'+NCC[k]+' · '+inS.filter(x=>x.cat===k).length+'</option>').join('')+'</select></label>'+
 (ncReceiptState==='error'?'<p role="status">Чеклар янгиланмади. Охирги маълумот кўрсатилмоқда.</p>':'')+
 (groups||empty('Бу гуруҳда эслатма йўқ.'))+
 '<div class="ow-actions">'+oBtn('data-goform="calendar:tasks"','＋ Эслатма қўшиш','ow-main')+oBtn('data-nc-receipts="1"','Тўлов чеклари')+'</div></div>'
}
// END PART control-fallback

// BEGIN PART directory-card-legacy
function carlistCard(){
 const R=list('rentals'),V=list('vehicles').filter(v=>!v.void&&hit([v.name,v.plate,v.vin].join(' '))).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 const dd=(d:string)=>Math.round(((new Date(d) as unknown as number)-(new Date(today) as unknown as number))/864e5);
 const rows=V.map(v=>{
  const rn=R.find(r=>r.vehicle===v.id&&assignedNow(r)),rd=rn&&rn.driver&&D.drivers[rn.driver]?{...D.drivers[rn.driver],id:rn.driver}:null,dr=rn?(rd?.name||rn.tenant||''):'';
  const ex=VD.filter(([k])=>k!=='oilDate'&&vdv(v,k)).map(([k,l]):[string,number]=>[l,dd(vdv(v,k))]).sort((a,b)=>a[1]-b[1])[0];
  const exs=ex?`<span class="${ex[1]<0?'r':ex[1]<=14?'y':'g'}">${esc(ex[0])}: ${ex[1]<0?'муддати ўтган':ex[1]+' кун'}</span>`:'';
  const st=rn?`<b class="y">${esc(vehicleLabel(v,rn))}</b>${dr?` · ${rd?dImg(rd,'cl-dav'):''}<b class="cl-dn">${esc(dr)}</b>`:''}${rn.from?' · <b>'+esc(rn.from.slice(8,10)+'.'+rn.from.slice(5,7)+'.'+rn.from.slice(0,4))+' дан</b>':''}`:`<b class="g">${esc(vehicleLabel(v,rn))}</b>`;
  return `<button type="button" class="rowb" data-vopen2="${esc(v.id)}"><div class="row"><div><b>${swatch(v)}${esc(v.name)} ${esc(v.plate)}</b><br><small>${ownerShort(v)?'👤 '+esc(ownerShort(v))+' · ':''}${st}</small></div><div>${+v.mileage>0?`<span data-lkm="${esc(v.id)}">${num(vkm(v))} км</span>`:'—'}<br><small>${exs}</small> ›</div></div></button>`}).join('');
 return card('Рўйхат ('+V.length+')',rows||empty('Ҳали автомобиль йўқ.'));
}
// END PART directory-card-legacy

// BEGIN PART contract-fallback
function ctListH(){return card('Рўйхат',list('contracts').filter(c=>hit([c.tenant,c.phone,pname(c.property)].join(' '))).map(c=>{const s=state(c);return row(esc(c.tenant),esc(c.phone+', '+pname(c.property)),usdT(c.rent),s.debt?`<span class="r">Қарз ${usdT(s.debt)}</span> `+aptBtn(c)+' '+act('open',c.id,'Очиш'):'Қарз йўқ '+act('open',c.id,'Очиш'))+` <button type="button" data-t="contracts" data-void="${esc(c.id)}">${armed===c.id?'Тасдиқлайсизми?':'🗑'}</button>`}).join('')||empty('Шартнома топилмади.'))}
// END PART contract-fallback

