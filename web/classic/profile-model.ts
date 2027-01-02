type ProfileRent={id:string;vehicle:string;driver?:string;tenant?:string;from:string;deposit?:number|string};
type ProfileDriver={id:string;name?:string;phone?:string;passport?:string;licenseUntil?:string;passportUntil?:string;lastAt?:number|string;lastBy?:string;black?:{on?:boolean;reason?:string;date?:string}};
type ProfileVehicle={id:string;name?:string;plate?:string;price?:number|string;color?:string;year?:number|string;buyKm?:number|string;mileage?:number|string;oilKm?:number|string;oilLastKm?:number|string;fuel?:string;kmLog?:Record<string,number|string>;gpsTime?:string;gpsLat?:number;gpsLon?:number;gpsSpeed?:number|string};
type ProfilePhoto={asset:string;kind?:string;name?:string};
type ProfilePic={src:string;stk?:number|boolean;zoom?:string};
type ProfileBal={R:ProfileRent[];bal:number;fo:number};
type ProfileGo={edit?:string;scroll?:string;page?:string};
declare const D:{drivers:Record<string,ProfileDriver>;vehicles:Record<string,ProfileVehicle>};
declare const today:string,vsel:string,armed:string,OIL_STEP:number,REM_KM:number,GPSK:Record<string,unknown>,STK:Record<string,string>,VD:[string,string][],DKINDS:[string,string][];
declare function assignedNow(r:ProfileRent):boolean;
declare function depSom(r:ProfileRent,d:string):number;
declare function rdaily(r:ProfileRent,d:string):number;
declare function vehicleLabel(v:ProfileVehicle,r?:ProfileRent):string;
declare function dPicI(d:ProfileDriver):ProfilePic|null;
declare function vPicI(id:string):ProfilePic|null;
declare function carColor(s?:string):string;
declare function vkm(v:ProfileVehicle):number;
declare function dIni(d:ProfileDriver):string;
declare function fdt(s:string):string;
declare function rstart(r:ProfileRent):string;
declare function vname(id:string):string;
declare function ownerShort(v:ProfileVehicle):string;
declare function num(n:number|string):string;
declare function htx(s:string):string|null;
declare function gpsSince(v:ProfileVehicle):string;
declare function ltd(v:ProfileVehicle):string;
declare function yKm(v:ProfileVehicle):string;
declare function lastLine(v:ProfileVehicle):string;
declare function fsPill(k:string,id:string):unknown;
declare function actsOf(id:string):{id:string;type:string}[];
declare function k1c(n:number|null):string;
declare function k1n(v:ProfileVehicle,k:string):number|null;
declare function k1dt(n:number|null):string;
declare function depCalc(r:ProfileRent):{dep:number;ret:number};
declare function depU(r:ProfileRent):number;
declare function fusd(n:number):string;
declare function gpsT(s:string):string;
declare function fineChips(k:string,id:string):unknown[];
declare function fineLabel(n:number):string;
declare function vdv(v:ProfileVehicle,k:string):string;
declare function carKind(v:ProfileVehicle,R:ProfileRent[]):string;
declare function drvSort(L:ProfileDriver[]):{d:ProfileDriver;b:ProfileBal;on:boolean;left:boolean}[];
declare function drvScore(d:ProfileDriver):{sc:number;stars:number};
declare function dDays(b:ProfileBal):number;
declare function fileList(link:string):ProfilePhoto[];
declare function isImg(p:ProfilePhoto):boolean;
declare function dleft(d:string):number;
declare function dueCls(n:number):string;
declare function drvR(d:ProfileDriver):ProfileRent[];
declare function telD(p:string):string;
declare function stkWant(a:string):void;
declare function fsList(k:string,id:string):unknown[];
declare function drvBal(d:ProfileDriver):ProfileBal;
declare function B(a:string):string;
declare function drvBlack(d:ProfileDriver):{man?:boolean;reason?:string;debt:number}|null;
// BEGIN PART profile-car-top
function cvTopData(v:ProfileVehicle,R:ProfileRent[],photos:ProfilePhoto[]){
 const c=R.find(assignedNow),dp=c?depSom(c,today):0,day=(c&&rdaily(c,today))||+v.price!||0,st=vehicleLabel(v,c),ph=photos&&photos[0];
 const cd=c&&c.driver&&D.drivers[c.driver]?{...D.drivers[c.driver],id:c.driver}:null,av=cd?dPicI(cd):null,h=carColor(v.color);
 const m=vkm(v),b=+v.buyKm!||0;
 const T=(cl:string,ic:string,l:string,val:string,gk:string,gv:string,lkm='')=>({cl,ic,l,val,lkm,gk,gv});
 const vi=vPicI(v.id);return{st:String(st).toUpperCase(),on:!!c,img:vi?vi.src:'',imgStk:!!(vi&&vi.stk),imgZoom:vi?String(vi.zoom):'',rented:!!c,
  drv:cd?{id:cd.id,av:av?{src:av.src,stk:!!av.stk,zoom:''}:null,ini:dIni(cd),name:cd.name||''}:null,
  tenantIni:c?String(c.tenant||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?':'',tenant:c?String(c.tenant||''):'',since:c?fdt(rstart(c)):'',
  sw:h?{bg:h,title:String(v.color)}:null,title:String(v.plate?v.name:vname(vsel)),plate:String(v.plate||''),owner:ownerShort(v),
  odo:m>0?{id:String(v.id),km:num(m),buy:b>0&&m>=b?num(m-b):'',gps:htx(gpsSince(v)),ltd:htx(ltd(v)),y:htx(yKm(v))}:null,
  extra:[v.color&&'Ранги: '+v.color,v.year&&'Йили: '+v.year].filter(Boolean).join(' · '),last:htx(lastLine(v)),
  fine:fsPill('v',v.id),
  tiles:[ // 8-иш (эга 29.12): Залог, Пробег, Ёқилғи тугмалари олинди, маълумоти «Депозит», тепадаги «Умумий пробег» ва «Техпаспорт» қаторида
   T('hm-b','🚗','Кунига',day?num(day)+' сўм':'—','data-scroll','cvrent')]}
}
// END PART profile-car-top
// BEGIN PART profile-car-act
function cvActsData(c:ProfileRent|null|undefined,v:ProfileVehicle){const i=c?actsOf(c.id).find(x=>x.type==='in'):null;return{rid:c?String(c.id):'',vid:String(v.id),inAct:i?String(i.id):''}}
// END PART profile-car-act
// BEGIN PART profile-car-dash
function cvDashData(v:ProfileVehicle,R:ProfileRent[]){const c=R.find(assignedNow),ed={edit:'vehicles:'+v.id},C=2*Math.PI*19,L=Math.PI*32,ring=(icon:string,label:string,n:number|null)=>({icon,label,value:n==null?'—':n<0?'ўтди':n+' кун',sub:n==null?'киритилмаган':n<0?(-n)+' кун олдин':'қолди',cls:k1c(n),arc:((n==null?0:Math.max(.04,Math.min(1,n/365)))*C).toFixed(1)+' '+C.toFixed(1),go:ed}),gauge=(value:string,sub:string,label:string,p:number,cls:string,go:ProfileGo)=>({value,sub,label,cls,go,arc:(Math.max(.03,Math.min(1,p))*L).toFixed(1)+' '+L.toFixed(1)});
 let dep;if(c&&depSom(c,today)){const d=depCalc(c),p=d.dep?d.ret/d.dep:0,zs=+c.deposit!||0,dv=depU(c)?fusd(depU(c)).replace(/,00$/,''):zs>=1e6?String(Math.round(zs/1e5)/10).replace('.',',')+' млн':num(zs);dep=gauge(dv,Math.max(0,Math.round(p*100))+'% қолди','Депозит',p,(p>.5?'k1g':p>.2?'k1y':'k1r')+(dv.length>5?' k1lg':''),{scroll:'cvdep'})}else dep=gauge('—',c?'олинмаган':'ижара йўқ','Депозит',0,'k1n',c?{scroll:'cvdep'}:{page:'zalog'});
 const g=(k:string,l:string)=>{const n=k1n(v,k);return gauge(n==null?'—':n<0?'ўтди':String(n),n==null?'йўқ':n<0?(-n)+' кун олдин':'кун',l,n==null?0:n/365,k1c(n),ed)};
 const last=+v.oilLastKm!||0,oil=+v.oilKm!>0?+v.oilKm!:last>0?last+OIL_STEP:0,km=+v.mileage!>0?vkm(v):0,ol=oil&&km?Math.round(oil-km):null,on=ol==null?null:ol<=0?'k1r':ol<=REM_KM?'k1y':'k1g',pn=k1n(v,'proxyUntil'),ln=k1n(v,'licenseUntil');
 let gps:{on:boolean;title:string;time:string;speed:string;today:string;yesterday:string;href:string}|null=null;if(GPSK[v.id]){const km=v.kmLog||{},tk=km[today],yd=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10),yk=km[yd],t=v.gpsTime?new Date(v.gpsTime):null,age=t&&!isNaN(t as unknown as number)?Math.round((Date.now()-t.getTime())/6e4):null;gps={on:!!v.gpsLat,title:v.gpsLat?'Машина шу ерда':'GPS маълумоти ҳали олинмаган',time:v.gpsTime?(age!=null&&age>=0&&age<60?age+' дақиқа олдин':gpsT(v.gpsTime)):'',speed:+v.gpsSpeed!?v.gpsSpeed+' км/соат':'тўхтаган',today:tk!=null?'Бугун '+num(Math.round(+tk))+' км':'',yesterday:yk!=null?'Кеча '+num(Math.round(+yk))+' км':'',href:v.gpsLat?'https://yandex.com/maps/?pt='+v.gpsLon+','+v.gpsLat+'&z=16&l=map':''}}
 return{gps,rings:[ring('🛞','Суғурта',k1n(v,'insuranceUntil')),ring('🚨','Жавобгарлик',k1n(v,'liabilityUntil'))],gauges:[dep,g('inspectionUntil','Техкўрик'),g('tintUntil','Тонировка')],doc:[v.year&&v.year+' йил',v.color&&v.color+' ранг',v.fuel&&'Ёқилғи: '+v.fuel].filter(Boolean).join(' · ')||'маълумот киритилмаган',chips:[{icon:'📜',label:'Ишончнома',sub:k1dt(pn),cls:k1c(pn),go:ed},{icon:'⛽',label:'Мой',sub:ol==null?'киритилмаган':ol<=0?num(-ol)+' км ошди':num(ol)+' км қолди',cls:on||'k1n',go:{scroll:'exdet'}},...(ln!=null?[{icon:'📋',label:'Лицензия',sub:k1dt(ln),cls:k1c(ln),go:ed}]:[])]}
}
// END PART profile-car-dash
// BEGIN PART profile-car-row
function carLineData(v:ProfileVehicle,R:ProfileRent[]){
 const unpaid=fineChips('v',v.id).length,dd=(d:string)=>Math.round(((new Date(d) as unknown as number)-(new Date(today) as unknown as number))/864e5);
 const rn=R.find(r=>r.vehicle===v.id&&assignedNow(r)),rd=rn&&rn.driver&&D.drivers[rn.driver]?{...D.drivers[rn.driver],id:rn.driver}:null,dr=rn?(rd?.name||rn.tenant||''):'';
 const ex=VD.filter(([k])=>k!=='oilDate'&&vdv(v,k)).map(([k,l])=>[l,dd(vdv(v,k))] as [string,number]).sort((a,b)=>a[1]-b[1])[0],chips=[];
 if(ex&&ex[1]<=30)chips.push({c:ex[1]<0?'r':ex[1]<=14?'y':'g',text:ex[0]+': '+(ex[1]<0?'ўтган':ex[1]+' кун')});
 if(+v.oilKm!>0&&+v.mileage!>0){const d=(v.oilKm as number)-(v.mileage as number);if(d<=500)chips.push({c:d<=0?'r':'y',text:'Мой: '+(d<=0?num(-d)+' км ошди':num(d)+' км қолди')})}
 const yd=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10),yk=v.kmLog&&v.kmLog[yd],photo=vPicI(v.id),k=carKind(v,R),owner=ownerShort(v),status=vehicleLabel(v,rn);
 const details=[rn?.from?fdt(rn.from)+' дан':'',owner?'Эгаси: '+owner:'',+v.mileage!>0?num(v.mileage!)+' км':'',yk!=null?'Кеча '+num(Math.round(+yk))+' км':''].filter(Boolean);
 const avatar=rd&&dPicI(rd);
 return {id:String(v.id),name:String(v.name||'Машина'),editName:String(v.name??'')+' · таҳрирлаш',plate:String(v.plate||''),photo:photo?photo.src:'',status,kind:k,driver:rd?{id:String(rd.id),name:rd.name||dr||'Ҳайдовчи',photo:avatar?avatar.src:'',ini:dIni(rd)}:null,person:dr||'Ҳайдовчи йўқ',unpaid,fine:unpaid?fineLabel(unpaid):'',details,chips};
}
// END PART profile-car-row
// BEGIN PART profile-driver-row
function drvRowsData(L:ProfileDriver[]){return drvSort(L).map(({d,b,on,left})=>{const s=b.R.length?drvScore({...d}):null;return{id:d.id,name:String(d.name??''),on,left,debt:b.bal<0?num(-b.bal):'',days:dDays(b),black:d.black&&d.black.on?String(d.black.reason||'').slice(0,60):null,bal:b.R.length&&b.bal>=0?num(b.bal):'',hasR:!!b.R.length,score:s?{sc:s.sc,stars:s.stars}:null,sub:[d.phone,d.passport].filter(Boolean).join(', '),files:fileList('d:'+d.id).length,pic:(()=>{const p=dPicI(d);if(!p||p.stk)return p;const ph=fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0];return {...p,zoom:ph?String(ph.asset):''}})(),ini:dIni(d)}})}
// END PART profile-driver-row
// BEGIN PART profile-driver-due
function drvDueData(d:ProfileDriver){return ([['Гувоҳнома',d.licenseUntil],['Паспорт / ID',d.passportUntil]] as [string,string|undefined][]).map(([l,x])=>{if(!x)return{l,date:'',cls:'',tag:''};const n=dleft(x);return{l,date:fdt(x),cls:dueCls(n),tag:n<0?'Муддати ўтган ('+(-n)+' кун)':n===0?'Бугун тугайди':n+' кун қолди'}})}
// END PART profile-driver-due
// BEGIN PART profile-driver-hero
function driverMiniD(d:ProfileDriver){const i=dPicI(d),ph=i&&!i.stk?fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0]:null;return i?{src:i.src,stk:!!i.stk,zoom:i.stk?String(i.zoom):ph?String(ph.asset):''}:{src:'',stk:false,ini:dIni(d)}}
function driverHeroD(d:ProfileDriver){const R=drvR(d),cur=R.find(assignedNow),dcar=cur||R[0],v=dcar&&D.vehicles[dcar.vehicle],pi=dcar&&vPicI(dcar.vehicle),n=d.phone?telD(d.phone):'',phone=d.phone?{text:String(d.phone),href:'tel:'+(n?'+'+n:String(d.phone).replace(/[^\d+]/g,'')),tg:n?'https://t.me/+'+n:''}:null,at=new Date(+d.lastAt!),pad=(n:number)=>String(n).padStart(2,'0'),by=d.lastBy&&+d.lastAt!?'✏️ '+d.lastBy+', '+pad(at.getDate())+'.'+pad(at.getMonth()+1)+' '+pad(at.getHours())+':'+pad(at.getMinutes()):'';
 const ph=fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0];if(ph&&!STK[ph.asset])stkWant(ph.asset);
 const fo=fsList('d',d.id).length?drvBal(d).fo:0;return{id:String(d.id),name:String(d.name??''),car:dcar?{id:String(dcar.vehicle),name:v?.name||'—',plate:String(v?.plate||''),src:pi?.src||'',stk:!!pi?.stk,zoom:pi?.zoom||''}:null,active:!!cur,start:cur?fdt(rstart(cur))+' дан':'',phone,by,photo:ph?{src:STK[ph.asset]||B(ph.asset),stk:!!STK[ph.asset],zoom:String(ph.asset)}:null,black:!!drvBlack(d),fine:fo?num(fo):''}}
// END PART profile-driver-hero
// BEGIN PART profile-driver-doc
function driverDocsHeadD(d:ProfileDriver){return{link:'d:'+d.id,mini:driverMiniD(d),photoLabel:fileList('d:'+d.id).some(x=>x.kind==='Фото'&&isImg(x))?'🖼 Алмаштириш':'🖼 Юклаш',kinds:DKINDS}}
// END PART profile-driver-doc
// BEGIN PART profile-driver-black
function driverBlackD(d:ProfileDriver){const bl=drvBlack(d),manual=!!(d.black&&d.black.on),sub=bl?(bl.man?'Қора рўйхатда'+(bl.reason?': '+bl.reason.slice(0,60):''):'Ўзи тушган: қарзини бермасдан кетган, '+num(bl.debt)+' сўм'):'Рўйхатда йўқ';return{id:String(d.id),mini:driverMiniD(d),black:!!bl,manual,sub,reason:d.black?.reason||'—',date:fdt(d.black?.date||''),armed:armed==='bl'+d.id,auto:!!(bl&&!bl.man)}}
// END PART profile-driver-black
// BEGIN PART profile-driver-note
const driverNoteFormD=(d:ProfileDriver,n?:{id?:string;date?:string;text?:string}|null)=>({did:String(d.id),nid:String(n?.id||''),date:String(n?.date||today),text:String(n?.text||''),editing:!!n});
// END PART profile-driver-note
