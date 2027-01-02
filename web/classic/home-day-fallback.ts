
type HomeAlloc=[string,number];declare function rentDays(r:HomeRent):{st:Record<string,string>;al:Record<string,HomeAlloc[]>;pays:Record<string,number>};declare function rdaily(r:HomeRent,d:string):number;declare function offSet(r:HomeRent):Set<string>|null;declare function offD(r:HomeRent):number;declare function pauseMap(r:HomeRent,d:string):Set<string>;declare function calAdd(d:string,n:number):string;declare function iso(d:Date):string;declare let rpFrame:Record<string,HomeDayStats>|null;declare function cashData(a:string,b:string):HomeDayStats['cash'];

type HomeRent={id:string;vehicle:string;daily:number|string;from:string;end?:string};type HomeDriver={id:string;name?:string};type HomeFine={id:string;vehicle:string;paid?:boolean};type HomeReceipt={contract_id?:string};type HomeCarStatus=HomeDayStatus&{r:HomeRent;got:number};type HomeAptStatus=HomeDayStatus&{c:HomeDayContract;got:number};
type HomeDayStats={d:string;n:Record<string,number>;cars:HomeCarStatus[];apts:HomeAptStatus[];need:number;due:number;got:number;left:number;cash:{car:{sum:number}}};
type HomeOwnerDay={oldAll:number;rows:{old:number}[];closed:unknown[];due:number;covered:number;left:number;pct:number;pre:number;prepaid:number};type HomeMoney={inc:number;out:number;debt:number;debtU:number};type HomeInvestor={name:string;void?:boolean};type HomeFleet={id:string};type HomeHistory={at?:string|number;changed?:string;by?:string;amount?:number|string;after?:number|string;cancel?:boolean};type HomeOperation={history?:HomeHistory[];type?:string;amount?:number|string};
declare const D:{vehicles:Record<string,{name?:string;plate?:string;void?:boolean}>;fines:Record<string,HomeFine>;ops:Record<string,HomeOperation>},ncReceipts:HomeReceipt[],ncReceiptState:string,rpSections:Record<string,string>,CHN:Record<string,{d:unknown;h:string}>;
declare let chnN:number;declare function isPayRc(c:HomeReceipt):boolean;declare function isAptRc(c:HomeReceipt):boolean;declare function cashWho(r:HomeRent):{d?:HomeDriver;name:string};declare function dImg(d:HomeDriver,cls:string):string;declare function vImg(id:string,cls:string):string;declare function dPicI(d:HomeDriver):{src:string;stk?:boolean}|null;declare function vPicI(id:string):{src:string;stk?:boolean}|null;declare function dIni(d:HomeDriver):string;
declare function fineNow(x:HomeFine):{left:number};declare function fineOwes():HomeFine[];declare function fineWho(x:HomeFine):string;declare function fineOwe(x:HomeFine):number;declare function ncItems():{cat:string;key:string;n:number;who?:string}[];declare function ncAttr(k:string,v:unknown):string;
declare function num(n:number):string;declare function cents(n:number):number;declare function mDay(d:string):string;declare function plateH(p:string|undefined):string;
declare function ownerDay():HomeOwnerDay;declare function homeData():HomeMoney;declare function rpFleet():HomeFleet[];declare function rpInGroup(x:HomeFleet,k:string):boolean;declare function list(k:'rentals'):HomeRent[];declare function list(k:'contracts'):HomeDayContract[];declare function list(k:'investors'):HomeInvestor[];declare function state(c:HomeDayContract):{debt:number;paid:number};
declare function oBtn(a:string,t:string,c?:string):string;declare function oLink(k:string,t?:string):string;declare function holdTile(o:number):string;declare function ownerTotal(a:HomeOwnerDay,due:number):string;declare function hmMoneyData(h:HomeMoney):unknown;declare function hmMoneyH(h:HomeMoney):string;declare function hmVw(k:string):string;declare function MAINS():string[];declare function invCalc(i:HomeInvestor):{P:{date:string;amount:number|string}[];paid:number;kept:number};declare function aptOwe(c:HomeDayContract):number;declare function ledgerPart(k:string,d:unknown,h:string):string;
interface Window{RPR?:{has(k:string):boolean}}declare const RPR:{has(k:string):boolean};

type HomeDayKind='paid'|'adv'|'late'|'part'|'none'|'rest';
type HomeDayStatus={k:HomeDayKind;left:number;due:number};
type HomeDayContract={id:string;property:string;tenant?:string;start:string;end?:string;rent:number;day:number};
declare const today:string;
declare let page:string,CASHP:string,CASHD:string,CASHG:string,CASHV:string,CASHO:string,ncCat:string;
declare function day(n:number):string;declare function esc(x:unknown):string;declare function pname(id:string):string;declare function usdT(n:number):string;
declare function aptBtn(c:HomeDayContract):string;declare function render():void;declare function rpReduce():boolean;declare function ncOpen():void;
// BEGIN PART home-day-state
let HDO=0,BHD={k:'none',o:0},hdX:[number,number,number,number]|null=null,hdMoved=0; // BHD: «ким тўлади» рўйхати (hs_day) қайси кун ва қайси тури
const HDMIN=-365,HDMAX=60;
const HDK={paid:'Тўлади',adv:'Аванс билан ёпилган',late:'Кейин тўланган',part:'Қисман',none:'Тўламади',rest:'Дам ёки пауза'};
// END PART home-day-state
// BEGIN PART home-day-gesture
const hdWeek=['якшанба','душанба','сешанба','чоршанба','пайшанба','жума','шанба'];
const hdName=(o:number)=>o===0?'Бугун':o===-1?'Кеча':o===1?'Эртага':hdWeek[new Date(Date.parse(day(o)+'T00:00:00Z')).getUTCDay()];
const hdLbl=(k:HomeDayKind,d:string)=>d>today?({none:'Тўлаши кутилади',part:'Қисман аванс',adv:'Аванс бор'} as Partial<Record<HomeDayKind,string>>)[k]||HDK[k]:HDK[k];
const HDF={rent:()=>true,need:(x:HomeDayStatus)=>x.k!=='rest',paid:(x:HomeDayStatus)=>x.k==='paid'||x.k==='late',adv:(x:HomeDayStatus)=>x.k==='adv',none:(x:HomeDayStatus)=>x.k==='none'||x.k==='part'};
const hdSt=(x:HomeDayStatus,d:string,m:(n:number)=>string)=>'<span class="hd-r"><b class="'+({paid:'g',adv:'g',late:'y',part:'y',none:d>today?'':'r'} as Partial<Record<HomeDayKind,string>>)[x.k]+'">'+hdLbl(x.k,d)+'</b><small>'+(x.k==='rest'?'ҳақ ҳисобланмайди':x.left?(d>today?'тўлайди ':'қолдиқ ')+m(x.left):m(x.due))+'</small></span>';
const hdApt=(x:HomeDayStatus&{c:HomeDayContract},d:string)=>'<div class="hd-ap"><button type="button" class="hd-i" data-hopen="'+esc(x.c.id)+'"><span class="nh-car nh-hico">🏢</span><span class="hd-n"><strong>'+esc(pname(x.c.property))+'</strong><small>'+esc(x.c.tenant||'—')+'</small></span>'+hdSt(x,d,usdT)+'</button>'+(x.left?aptBtn(x.c):'')+'</div>';
function hdGo(n:number,dir:number){
 n=Math.max(HDMIN,Math.min(HDMAX,n));if(n===HDO)return hdPull(0);HDO=n;const y=scrollY;render();scrollTo(0,y);{const w=document.querySelector('#app .bh-ws');if(w)w.scrollLeft=0}
 if(dir&&!rpReduce())document.querySelector('#hd .hd-body')?.classList.add(dir>0?'hm-in-r':'hm-in-l')
}
const hdPull=(x:number)=>{const b=document.querySelector<HTMLElement>('#hd .hd-body');if(b)b.style.transform=x?'translateX('+x+'px)':''};
document.addEventListener('touchstart',e=>{hdX=null;const t=e.touches[0];if(page==='home'&&e.touches.length===1&&(e.target as HTMLElement).closest?.('#hd'))hdX=[t.clientX,t.clientY,0,0]},{passive:true});
document.addEventListener('touchmove',e=>{if(!hdX||e.touches.length!==1)return;const t=e.touches[0];hdX[2]=t.clientX-hdX[0];hdX[3]=t.clientY-hdX[1];if(Math.abs(hdX[2])>12&&Math.abs(hdX[2])>Math.abs(hdX[3]))hdPull(hdX[2]*.6)},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden||!HDO||page!=='home')return;HDO=0;render()}); // илова қайта очилса ҳам бугун
const hdEnd=()=>{if(!hdX)return;const[,,x,y]=hdX;hdX=null;if(Math.abs(x)<45||Math.abs(y)>Math.abs(x)*.75){hdPull(0);return}hdMoved=Date.now();hdGo(HDO+(x<0?1:-1),x<0?1:-1)};
document.addEventListener('touchend',hdEnd,{passive:true});document.addEventListener('touchcancel',hdEnd,{passive:true});
document.addEventListener('click',e=>{
 const b=(e.target as HTMLElement).closest?.<HTMLElement>('#hd button,#hd label,[data-bh]');if(!b)return;
 if(b.closest('#hd')&&Date.now()-hdMoved<350){e.preventDefault();e.stopImmediatePropagation();return}
 if(b.dataset.hd!=null){const n=+b.dataset.hd;e.stopImmediatePropagation();hdGo(n,n>HDO?1:-1);return}
 if(b.dataset.bh){e.stopImmediatePropagation();const[k,v]=b.dataset.bh.split(':'),y=scrollY;
  if(k==='list'){BHD={k:v,o:HDO};page='hs_day';render();scrollTo(0,0)}
  else if(k==='tab'){BHD.k=v;render();scrollTo(0,y)}
  else if(k==='eye'){try{localStorage.setItem('rp-eye',bhEye()?'1':'0')}catch{}render();scrollTo(0,y)}
  else if(k==='cat'){ncOpen();ncCat=v;render()}
  return}
 if(b.dataset.hdCash){e.stopImmediatePropagation();CASHP='date';CASHD=b.dataset.hdCash;CASHG='car';CASHV='cars';CASHO='';page='cash';render();scrollTo(0,0)}
},true);
document.addEventListener('change',e=>{const t=e.target as HTMLInputElement;if(!t.matches?.('[data-hd-date]')||!t.value)return;const n=Math.round((Date.parse(t.value)-Date.parse(today))/864e5);hdGo(n,n>HDO?1:-1)});
document.addEventListener('click',e=>{const t=e.target as HTMLInputElement;if(t.matches?.('[data-hd-date]'))try{t.showPicker?.()}catch{}});
// END PART home-day-gesture
// BEGIN PART home-owner-panels
const BHI={cal:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',off:'M3 3l18 18M10 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3 3.6M6 7.5A18 18 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4-.8',chek:'M5 3h14v18l-3.5-2.5L12 21l-3.5-2.5L5 21zM9 8h6M9 12h6',ins:'M12 2.5l8 3v6c0 5-3.3 8.5-8 10.5-4.7-2-8-5.5-8-10.5v-6zM8.5 12l2.5 2.5L15.5 10',resp:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c.6-4.5 4-6 8-6s7.4 1.5 8 6',insp:'M14.5 6.5a4 4 0 0 1 5-3.5l-2.5 2.5 1.5 1.5L21 4.5a4 4 0 0 1-5 5L8 17.5a2.1 2.1 0 0 1-3-3z',proxy:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',fine:'M12 3.5l9.5 17h-19zM12 10v4.5M12 17.5v.1',debt:'M3 7h18v11H3zM3 11h18M7 15h4',flat:'M4 21V9l8-6 8 6v12zM10 21v-6h4v6',in:'M3 7h18v11H3zM12 10v5M9.5 12.5L12 15l2.5-2.5',out:'M7 17L17 7M9 7h8v8',key:'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12l8-8M16 7l3 3',bell:'M5 17h14l-2-3V9.5a5 5 0 0 0-10 0V14zM10 20h4'};
const bhI=(k:string)=>'<svg class="bh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(BHI as Record<string,string>)[k]+'"/></svg>',bhGo='<svg class="bh-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const bhEye=()=>{try{return localStorage.getItem('rp-eye')!=='1'}catch{return true}},bhSum=(n:number)=>bhEye()?num(n)+' сўм':'••• •••';
const bhDay=(d:string)=>mDay(d).split(' ').slice(0,2).join(' '),bhCap=(o:number)=>hdName(o)[0].toUpperCase()+hdName(o).slice(1);
const bhOk=(x:HomeDayStatus)=>x.k!=='rest'&&!HDF.none(x),bhLeft=(n:number)=>n<0?-n+' кун ўтди':n?n+' кун қолди':'Бугун',bhFine=(x:HomeFine|undefined,n:number)=>{const l=x&&!x.paid?fineNow(x).left:0;return l>1?l+' кун қолди':l?'Бугун охирги кун':x&&!x.paid?'Чегирма тугаган':bhLeft(n)};
const bhPic=(h:string)=>h.replace(/ data-zoom="[^"]*"/g,''); // бу ерда расм катталашмайди, карточкани очади
const bhRcs=()=>ncReceipts.filter(c=>!isPayRc(c)&&!isAptRc(c)),bhRc=(r:HomeRent,o:number)=>o?null:bhRcs().find(c=>c.contract_id==='r:'+r.id);
const bhFace=(r:HomeRent)=>{const w=cashWho(r);return w.d?'<button type="button" class="bh-fc" data-dopen="'+esc(w.d.id)+'" aria-label="Ҳайдовчи: '+esc(w.name)+'">'+bhPic(dImg(w.d,'bh-fi'))+'</button>':''};
const bhName=(r:HomeRent)=>{const w=cashWho(r);return w.d?'<button type="button" class="bh-nm" data-dopen="'+esc(w.d.id)+'">'+esc(w.name)+'</button>':'<span class="bh-nm">'+esc(w.name)+'</span>'};
const bhRow=(at:string,k:string,t:string,mid:string,end:string,c:string)=>'<button type="button" class="bh-row '+c+'" '+at+'>'+bhI(k)+'<span class="m"><b>'+t+'</b><span>'+mid+'</span></span><em>'+end+'</em></button>';
function bhCard(x:HomeCarStatus,o:number){
 const v=D.vehicles[x.r.vehicle],c=bhRc(x.r,o);
 return '<article class="bh-w"><button type="button" class="bh-wc" data-vopen="'+esc(x.r.vehicle)+'" aria-label="'+esc(v.name||'Авто')+' карточкаси"><span class="t"><b>'+esc(v.name||'Авто')+'</b>'+plateH(v.plate)+'</span>'+bhPic(vImg(x.r.vehicle,'bh-wp'))+'</button>'+
 '<span class="st'+(c?' c':'')+'">'+(c?'Чек келди':x.k==='part'?'Қисман тўлади':'Ижарада')+'</span>'+bhFace(x.r)+'<div class="b">'+bhName(x.r)+'<b class="am">'+num(x.left)+' сўм</b></div></article>'
}
// v309: квартира тўлов куни шу кун блокида. Долларда, сўмдаги тушумга қўшилмайди. Бир нечта бўлса, битта қатор.
function bhApts(S:HomeDayStats,o:number){
 const L=S.apts,W=L.filter(x=>x.left),fut=o>0,sm=(n:number)=>bhEye()?usdT(n):'•••';if(!L.length)return'';
 if(L.length>1){const left=W.reduce((n,x)=>n+cents(x.left),0)/100;
  return '<div class="bh-ap"><button type="button" class="n" data-bh="list:'+(W.length?'none':'paid')+'">'+bhI('flat')+'<span><b>'+L.length+' та квартира</b><small>'+(W.length?W.length+(fut?' таси тўлайди':o?' таси тўламади':' таси бугун тўлайди'):'ҳаммаси тўлади')+'</small></span></button><strong>'+(W.length?sm(left):'✓')+'</strong></div>'}
 const x=L[0],st=!x.left?'✓ тўлади':x.got?'қолдиқ':fut?'тўлайди':o?'тўламади':'бугун';
 return '<div class="bh-ap"><button type="button" class="n" '+ncAttr('hopen',x.c.id)+'>'+bhI('flat')+'<span><b>'+esc(pname(x.c.property))+'</b><small>'+esc(x.c.tenant||'—')+'</small></span></button><strong>'+sm(x.left||x.due)+'<small>'+st+'</small></strong>'+(x.left&&!fut?'<button type="button" class="ok" data-aptpay="'+esc(x.c.id)+'">Тўланди</button>':'')+'</div>'
}
function ownerProblemRow(a:Record<string,string>,k:string,title:string,mid:string,end:string,cls:string,plate='',extra=0){return{a,path:(BHI as Record<string,string>)[k],title,mid,plate,extra,end,cls}}
function ownerProblemH(r:ReturnType<typeof ownerProblemRow>){const at=Object.entries(r.a).map(([k,v])=>k+'="'+esc(v)+'"').join(' ');return '<button type="button" class="bh-row '+r.cls+'" '+at+'><svg class="bh-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+r.path+'"/></svg><span class="m"><b>'+r.title+'</b><span>'+(r.plate?plateH(r.plate):esc(r.mid))+(r.extra?' <i class="n">+'+r.extra+'</i>':'')+'</span></span><em>'+r.end+'</em></button>'}
function ownerProblemsData(a:HomeOwnerDay,oldN:number,fD:number,h:HomeMoney){
 const before=[];if(a.oldAll)before.push(ownerProblemRow({'data-owner-day':'old'},'debt','Қарздорлик',oldN+' та ҳайдовчи',bhSum(a.oldAll),'r'));if(fD)before.push(ownerProblemRow({'data-p':'debts'},'flat','Квартира қарзи',fD+' та ижарачи',bhEye()?usdT(h.debtU):'•••','r'));
 const L=fineOwes(),fines=L.slice(0,3).map(x=>({id:x.id,path:BHI.fine,note:(fineWho(x)||'ҳайдовчи топилмади')+' · '+bhSum(fineOwe(x))})),more=L.length>3?ownerProblemRow({'data-p':'fines'},'fine','Яна жарима қарзи',(L.length-3)+' та',bhSum(L.slice(3).reduce((a,x)=>a+fineOwe(x),0)),'r'):null;
 const N=ncItems(),other=[['ins','Суғурта'],['resp','Жавобгарлик'],['insp','Техкўрик'],['fine','Жарима'],['proxy','Ишончнома']].map(([k,t])=>({k,t,L:N.filter(x=>x.cat===k&&!x.key.startsWith('fowe:')&&(k==='fine'||x.n<=30))})).filter(x=>x.L.length).sort((a,b)=>a.L[0].n-b.L[0].n).map(({k,t,L})=>{
  const c=L[0],id=c.key.split(':')[1],v=k==='fine'?D.fines[id]?.vehicle:id;
  return ownerProblemRow(L.length>1||!D.vehicles[v]?{'data-bh':'cat:'+k}:{'data-vopen':v},k,t,c.who||'',k==='fine'?bhFine(D.fines[id],c.n):bhLeft(c.n),c.n<7?'r':c.n<15?'o':'y',String(D.vehicles[v]?.plate||'').trim(),L.length-1)
 });
 return{before,fines,more,other}
}
function ownerProblemsH(d:ReturnType<typeof ownerProblemsData>){return '<div class="bh-t"><h2>Муаммолар ва эслатмалар</h2><button type="button" data-nc-period="all">Барчаси ›</button></div><div class="bh-ls">'+d.before.map(ownerProblemH).join('')+d.fines.map(x=>'<div class="bh-fo"><button type="button" class="n" data-p="fines">'+bhI('fine')+'<span><b>Жарима қарзини тўладими?</b><small>'+esc(x.note)+'</small></span></button><button type="button" class="ok" data-fone="back|'+esc(x.id)+'">Қарз тўланди</button></div>').join('')+(d.more?ownerProblemH(d.more):'')+d.other.map(ownerProblemH).join('')+(!d.before.length&&!d.fines.length&&!d.more&&!d.other.length?'<p class="bh-no">✓ Ҳозирча муаммо йўқ</p>':'')+'</div>'}
function ownerWaitingData(W:HomeCarStatus[],o:number,title:string,wait:number){
 return{title,wait,rows:W.map(x=>{const v=D.vehicles[x.r.vehicle],c=bhRc(x.r,o),vi=vPicI(x.r.vehicle),w=cashWho(x.r),di=w.d?dPicI(w.d):null;return{vid:x.r.vehicle,name:v.name||'Авто',plate:v.plate||'',car:vi?{src:vi.src,stk:!!vi.stk}:null,who:{id:w.d?w.d.id:'',name:w.name,pic:w.d?(di?{src:di.src,stk:!!di.stk}:{ini:dIni(w.d)}):null},status:c?'Чек келди':x.k==='part'?'Қисман тўлади':'Ижарада',receipt:!!c,amount:num(x.left)}})}
}
function ownerAptData(S:HomeDayStats,o:number){
 const L=S.apts,W=L.filter(x=>x.left),fut=o>0,sm=(n:number)=>bhEye()?usdT(n):'•••';if(!L.length)return null;
 if(L.length>1)return{a:{'data-bh':'list:'+(W.length?'none':'paid')},name:L.length+' та квартира',sub:W.length?W.length+(fut?' таси тўлайди':o?' таси тўламади':' таси бугун тўлайди'):'ҳаммаси тўлади',sum:W.length?sm(W.reduce((n,x)=>n+cents(x.left),0)/100):'✓',status:'',pay:''};
 const x=L[0];return{a:{'data-hopen':x.c.id},name:pname(x.c.property),sub:x.c.tenant||'—',sum:sm(x.left||x.due),status:!x.left?'✓ тўлади':x.got?'қолдиқ':fut?'тўлайди':o?'тўламади':'бугун',pay:x.left&&!fut?x.c.id:''}
}
function ownerPart(name:string,d:unknown,h:string,rootClass=''){if(!window.RPR?.has(name))return h;const k='ow'+(++chnN);CHN[k]={d,h};return '<div data-rpr="'+name+'" data-k="'+k+'" '+(rootClass?'class="'+rootClass+'"':'style="display:contents"')+'></div>'}
function ownerHome(){
 const o=HDO,d=day(o),S=dayStat(d),fut=d>today,W=S.cars.filter(HDF.none).sort((a,b)=>b.left-a.left),ok=S.cars.filter(bhOk),adv=ok.filter(HDF.adv).length,pct=S.due?Math.floor(S.got/S.due*100):0,rc=bhRcs().length,AW=S.apts.filter(x=>x.left).length,AP=S.apts.length-AW,wait=W.length+AW;
 const a=ownerDay(),h=homeData(),F=rpFleet(),oldN=a.rows.filter(x=>x.old).length+a.closed.length,fD=list('contracts').filter(c=>state(c).debt>0).length,I=list('investors').filter(i=>!i.void);
 const tab=(n:number,t:string)=>'<button type="button" data-hd="'+n+'" aria-pressed="'+(o===n)+'">'+t+'</button>',metric=(k:string,l:string,v:number)=>oBtn('data-rp-view="'+k+'"',l+'<strong>'+num(v)+'</strong>');
 const D0={o,date:d,min:day(HDMIN),max:day(HDMAX),label:bhDay(d),calPath:BHI.cal,eyePath:BHI[bhEye()?'eye':'off'],flatPath:BHI.flat,eye:bhEye(),sumAttr:fut?{'data-bh':'list:none'}:o?{'data-hd-cash':d}:{'data-cash':'today:car:cars'},sumLabel:fut?'Кутилади':'Тушум',sum:bhSum(fut?S.left:S.cash.car.sum),pct,cover:S.due?(o===0||o===-1?bhCap(o)+'ги ижара ҳақи':bhCap(o)+', ижара ҳақи')+(bhEye()?': '+num(S.got)+' / '+num(S.due):''):'Бу кун учун ижара ҳақи йўқ',paid:ok.length+AP,paidNote:adv||AP?(!AP?adv+' таси аванс билан':(adv?adv+' аванс, ':'')+AP+' квартира'):'',wait,waitNote:AW?AW+' квартира':'',apt:ownerAptData(S,o)};
 const M0={cover:o?null:{due:num(a.due),covered:num(a.covered),left:num(a.left),leftCls:a.left?'r':'g',pct:a.pct,message:a.due?'Бугунги ижара ҳақининг '+a.pct+'% қопланган':'Бугун ижара ҳақи ҳисобланмади',pre:a.due&&a.pre?'Шундан аввалги тўловлардан: '+num(a.pre)+' сўм':'',prepaid:a.due&&a.prepaid?'Эртадан бошлаб кунларга аванс: '+num(a.prepaid)+' сўм':''},fleet:['live','rent','free','idle'].map(k=>({k,title:rpSections[k],value:num(F.filter(x=>rpInGroup(x,k)).length)})),money:[{k:'received',title:'Кирим',value:num(h.inc)},{k:'spent',title:'Харажат',value:num(h.out)},{k:'net',title:'Соф пул оқими',value:num(h.inc-h.out)},{k:'debts',title:'Жами қарз',value:num(h.debt),link:true,extra:h.debtU?'🏢 + '+usdT(h.debtU):''}],hm:hmMoneyData(h)};
 const I0=I.map(i=>{const c=invCalc(i),l=[...c.P].sort((x,y)=>y.date.localeCompare(x.date))[0];return{name:i.name,paid:bhSum(c.paid),keptLabel:c.kept<0?'Ортиқча берилган':'Қолдиқ',cls:c.kept>0?'o':c.kept<0?'r':'g',kept:bhSum(Math.abs(c.kept)),last:l?'Охиргиси: '+bhDay(l.date)+', '+bhSum(+l.amount):''}});
 const dark=document.documentElement.dataset.theme==='dark',quick=!MAINS().includes('hs_add'),error=ncReceiptState==='error',title=W.length?o&&!fut?'Тўламаганлар':'Тўлов кутилмоқда':S.need?(AW?'Машиналар тўлади ✓':'Ҳамма тўлади ✓'):AW?'Квартира тўлови кутилмоқда':'Тўлов кутилмайди',P0=ownerProblemsData(a,oldN,fD,h);
 return '<div class="ow bh">'+ownerPart('ownerBrand',dark,'<div class="rp-brand">Rental Pro<button data-thm="1" aria-label="Режимни алмаштириш">'+(dark?'☾':'☀')+'</button></div>')+hmVw('all')+
 ownerPart('ownerDaily',D0,'<section id="hd" aria-label="Кунлик тўловлар"><div class="bh-tb">'+tab(0,'Бугун')+tab(-1,'Кеча')+'<label class="'+(o&&o!==-1?'on':'')+'">'+bhI('cal')+'<span>'+bhDay(d)+'</span><input type="date" data-hd-date value="'+d+'" min="'+day(HDMIN)+'" max="'+day(HDMAX)+'" aria-label="Кунни танлаш"></label></div>'+
 '<div class="hd-body bh-h"><div class="r1"><button type="button" class="sum" '+(fut?'data-bh="list:none"':o?'data-hd-cash="'+d+'"':'data-cash="today:car:cars"')+'><span>'+(fut?'Кутилади':'Тушум')+'</span><b>'+bhSum(fut?S.left:S.cash.car.sum)+'</b></button><button type="button" class="ey" data-bh="eye" aria-label="'+(bhEye()?'Суммани яшириш':'Суммани кўрсатиш')+'">'+bhI(bhEye()?'eye':'off')+'</button></div>'+
 '<div class="pr"><i><u style="width:'+pct+'%"></u></i><b>'+pct+'%</b></div><small>'+(S.due?(o===0||o===-1?bhCap(o)+'ги ижара ҳақи':bhCap(o)+', ижара ҳақи')+(bhEye()?': '+num(S.got)+' / '+num(S.due):''):'Бу кун учун ижара ҳақи йўқ')+'</small>'+
 '<div class="r2"><button type="button" data-bh="list:paid"><span><b>'+(ok.length+AP)+'</b> та тўлади'+(adv||AP?'<small>'+(!AP?adv+' таси аванс билан':(adv?adv+' аванс, ':'')+AP+' квартира')+'</small>':'')+'</span>'+bhGo+'</button><button type="button" data-bh="list:none"><span><b>'+wait+'</b> та кутилмоқда'+(AW?'<small>'+AW+' квартира</small>':'')+'</span>'+bhGo+'</button></div>'+bhApts(S,o)+'</div></section>')+holdTile(o)+
 ownerPart('ownerSummary',M0,'<section class="bh-mo"><h2>Автопарк ва шу ой ҳисоби</h2>'+(o?'':ownerTotal(a,1))+'<div class="ow-count">'+['live','rent','free','idle'].map(k=>metric(k,rpSections[k],F.filter(x=>rpInGroup(x,k)).length)).join('')+'</div>'+
 '<div class="rp-grid">'+metric('received','Кирим',h.inc)+metric('spent','Харажат',h.out)+metric('net','Соф пул оқими',h.inc-h.out)+oLink('debts','Жами қарз<strong>'+num(h.debt)+'</strong>'+(h.debtU?'<small>🏢 + '+usdT(h.debtU)+'</small>':''))+'</div>'+
 '<div class="ow-actions">'+oLink('find','Қидириш')+oLink('drivers','Ҳайдовчилар')+oBtn('data-rp-view="dates"','Муддатлар')+oLink('reports','Ҳисобот')+'</div>'+hmMoneyH(h)+'</section>')+
 ownerPart('ownerReceiptActions',{rc,path:BHI.chek,error},(rc?'<button type="button" class="bh-rc" data-nc-receipts="1">'+bhI('chek')+'<b>'+rc+' та чек текширувда</b>'+bhGo+'</button>':'')+(error?'<p role="status">Чеклар янгиланмади</p>':''))+(quick?ownerPart('ownerQuickActions',null,'<div class="ow-actions">'+oBtn('data-goform="vehicles:carpay"','💵 Пул олиш','ow-main')+oBtn('data-goform="money:out"','↗ Харажат')+'</div>','ow-actions'):'')+
 ownerPart('ownerWaiting',ownerWaitingData(W,o,title,wait),'<div class="bh-t"><h2>'+title+'</h2>'+(wait?'<button type="button" data-bh="list:none">Барчаси · '+wait+' ›</button>':'')+'</div>'+(W.length?'<div class="bh-ws'+(W.length>1?'':' one')+'">'+W.map(x=>bhCard(x,o)).join('')+'</div>':''))+
 ownerPart('ownerProblems',P0,ownerProblemsH(P0))+
 (I.length?ownerPart('ownerInvestors',I0,'<div class="bh-t"><h2>Инвесторлар</h2><button type="button" data-p="investors">Тўлов тарихи ›</button></div>'+I0.map(i=>'<button type="button" class="bh-in" data-p="investors"><b>'+esc(i.name)+'</b><span><small>Берилган</small><strong>'+i.paid+'</strong></span><span><small>'+i.keptLabel+'</small><strong class="'+i.cls+'">'+i.kept+'</strong></span>'+(i.last?'<small class="ls">'+i.last+'</small>':'')+'</button>').join('')):'')+'</div>'
}
// Шу куни ким тўлади, ким тўламади. Бош саҳифадаги сонлар билан бир хил рўйхат.
// 8-босқич 11-қадам (30.12): «Кунлик рўйхат» машина қаторлари React'да (web/src/screens/daylist.tsx). Ҳисоб шу ерда қолади.
// dayG — dayPage ва dayListData учун битта ҳисоб; dayRowsH — эски (захира) қаторлар, dayListData — React учун тайёр матнлар.
function dayG(){
 const {k,o}=BHD,d=day(o),fut=d>today,S=dayStat(d),G={paid:S.cars.filter(bhOk),none:S.cars.filter(HDF.none).sort((a,b)=>b.left-a.left)},L=(G as Record<string,HomeCarStatus[]>)[k],part=G.none.reduce((n,x)=>n+x.got,0),A=S.apts.filter(x=>k==='paid'?!x.left:x.left);
 return {k,o,d,fut,S,G,L,part,A}
}
function dayRowsH(g=dayG()){
 const {k,o,d,fut,L,A}=g;
 const item=(x:HomeCarStatus)=>{const v=D.vehicles[x.r.vehicle],c=bhRc(x.r,o);return '<div class="bh-r"><button type="button" class="cr" data-vopen="'+esc(x.r.vehicle)+'">'+bhPic(vImg(x.r.vehicle,'nh-car'))+'<span><b>'+esc(v.name||'Авто')+'</b>'+plateH(v.plate)+'</span></button>'+
  '<span class="mn"><b class="'+(x.left?'o':'g')+'">'+num(x.left||x.due)+'</b><small>'+(c?'Чек келди':hdLbl(x.k,d))+'</small></span><div class="dr">'+bhFace(x.r)+bhName(x.r)+
  (!x.left||fut?'':c?'<button type="button" class="py c" data-nc-receipts="1">Чекни кўриш</button>':'<button type="button" class="py" data-goform="vehicles:carpay:'+esc(x.r.id)+'">Пул олиш</button>')+'</div></div>'};
 return L.map(item).join('')||(A.length?'':'<p class="bh-no">'+(k==='paid'?'Ҳали ҳеч ким тўламаган':'✓ Кутилаётган тўлов йўқ')+'</p>')
}
function dayListData(g=dayG()){
 const {k,o,d,fut,L,A}=g;
 const rows=L.map(x=>{const v=D.vehicles[x.r.vehicle],c=bhRc(x.r,o),vi=vPicI(x.r.vehicle),w=cashWho(x.r),di=w.d?dPicI(w.d):null;
  return {vid:x.r.vehicle,name:v.name||'Авто',plate:v.plate||'',car:vi?{src:vi.src,stk:!!vi.stk}:null,amt:num(x.left||x.due),cls:x.left?'o':'g',lbl:c?'Чек келди':hdLbl(x.k,d),
   who:{id:w.d?w.d.id:'',name:w.name,pic:w.d?(di?{src:di.src,stk:!!di.stk}:{ini:dIni(w.d)}):null},btn:!x.left||fut?'':c?'rc':'pay',rid:x.r.id}});
 return {rows,msg:rows.length||A.length?'':k==='paid'?'Ҳали ҳеч ким тўламаган':'✓ Кутилаётган тўлов йўқ'}
}
// A8: typed whole daily page, sharing existing aggregates and apartment payment guard.
function dayPageData(){
 const g=dayG(),{k,o,d,fut,S,G,L,part,A}=g;
 return {...dayListData(g),title:bhCap(o)+', '+bhDay(d),
 tabs:[['paid','Тўлади'],['none',o<0?'Тўламади':'Кутилмоқда']].map(([q,t])=>({key:q,label:t+' · '+((G as Record<string,HomeCarStatus[]>)[q].length+S.apts.filter(x=>q==='paid'?!x.left:x.left).length),on:q===k})),
 total:L.length?{label:k==='paid'?'Ёпилган ижара ҳақи':fut?'Кутиладиган сумма':'Қолган сумма',sum:num(L.reduce((n,x)=>n+(k==='paid'?x.got:x.left),0))+' сўм'}:null,
 aptTotal:A.length?{label:k==='paid'?'Квартира тўлади':'Квартирадан қолган',sum:usdT(A.reduce((n,x)=>n+cents(k==='paid'?x.due:x.left),0)/100)}:null,
 apts:A.map(x=>({id:x.c.id,name:pname(x.c.property),tenant:x.c.tenant||'—',status:String(({paid:'g',adv:'g',late:'y',part:'y',none:d>today?'':'r'} as Partial<Record<HomeDayKind,string>>)[x.k]),label:hdLbl(x.k,d),amount:x.k==='rest'?'ҳақ ҳисобланмайди':x.left?(d>today?'тўлайди ':'қолдиқ ')+usdT(x.left):usdT(x.due),pay:!!(x.left&&aptOwe(x.c))})),
 partial:k==='paid'&&part?'Қисман тўлаганлардан яна '+num(part)+' сўм, улар «'+(o<0?'Тўламади':'Кутилмоқда')+'» рўйхатида':''}
}
function dayPage(){return window.RPR&&RPR.has('daylist')?'<div data-rpr="daylist" style="display:contents"></div>':dayPageH()}
function dayPageH(){
 const g=dayG(),{k,o,d,fut,S,G,L,part,A}=g;
 return '<div class="ow bh bh-d">'+oBtn('data-p="home"','‹ Бош саҳифа')+'<h1>'+bhCap(o)+', '+bhDay(d)+'</h1><div class="bh-sg">'+[['paid','Тўлади'],['none',o<0?'Тўламади':'Кутилмоқда']].map(([q,t])=>'<button type="button" data-bh="tab:'+q+'" aria-pressed="'+(q===k)+'">'+t+' · '+((G as Record<string,HomeCarStatus[]>)[q].length+S.apts.filter(x=>q==='paid'?!x.left:x.left).length)+'</button>').join('')+'</div>'+
 (L.length?'<p class="tt"><span>'+(k==='paid'?'Ёпилган ижара ҳақи':fut?'Кутиладиган сумма':'Қолган сумма')+'</span><b>'+num(L.reduce((n,x)=>n+(k==='paid'?x.got:x.left),0))+' сўм</b></p>':'')+(A.length?'<p class="tt"><span>'+(k==='paid'?'Квартира тўлади':'Квартирадан қолган')+'</span><b>'+usdT(A.reduce((n,x)=>n+cents(k==='paid'?x.due:x.left),0)/100)+'</b></p><div class="hd-box">'+A.map(x=>hdApt(x,d)).join('')+'</div>':'')+(k==='paid'&&part?'<p class="tt"><small>Қисман тўлаганлардан яна '+num(part)+' сўм, улар «'+(o<0?'Тўламади':'Кутилмоқда')+'» рўйхатида</small></p>':'')+
 dayRowsH(g)+'</div>'
}
// A8: Quick-add menu typed view; actions stay on the existing delegated handlers.
function addPageData(){return{rows:[
 ['form','vehicles:carpay','in','Пул олиш','Ҳайдовчидан ижара пули'],
 ['form','money:out','out','Харажат','Мой, шина, таъмирлаш'],
 ['form','vehicles:rentals','key','Ижарага бериш','Бўш машинани ҳайдовчига бериш'],
 ['form','calendar:tasks','bell','Эслатма','Сана ва вақт билан'],
 ['page','properties','flat','Квартира','Квартиралар ва тўловлари']
 ].map(([kind,target,k,title,subtitle])=>({kind,target,path:(BHI as Record<string,string>)[k],title,subtitle}))}}
function addPage(){return window.RPR&&RPR.has('addpage')?'<div data-rpr="addpage" style="display:contents"></div>':addPageH()}
function addPageH(){
 const b=(at:string,k:string,t:string,s:string)=>'<button type="button" class="bh-ad" '+at+'><i>'+bhI(k)+'</i><span><b>'+t+'</b><small>'+s+'</small></span>'+bhGo+'</button>';
 return '<div class="ow bh bh-d"><h1>Нима қўшамиз?</h1>'+b('data-goform="vehicles:carpay"','in','Пул олиш','Ҳайдовчидан ижара пули')+b('data-goform="money:out"','out','Харажат','Мой, шина, таъмирлаш')+b('data-goform="vehicles:rentals"','key','Ижарага бериш','Бўш машинани ҳайдовчига бериш')+b('data-goform="calendar:tasks"','bell','Эслатма','Сана ва вақт билан')+b('data-p="properties"','flat','Квартира','Квартиралар ва тўловлари')+'</div>'
}
function ownerAudit(){
 const entries=Object.values(D.ops||{}).flatMap(o=>(Array.isArray(o.history)?o.history:[]).filter(Boolean).map(h=>({h,o})));
 entries.sort((a,b)=>String(b.h.at||b.h.changed||'').localeCompare(String(a.h.at||a.h.changed||'')));
 const h='<details><summary>Тўлов ва харажат ўзгаришлари · '+entries.length+'</summary>'+entries.slice(0,100).map(({h,o})=>'<p>'+esc(h.changed||'')+' · '+esc(h.by||'—')+' · '+esc(o.type||'')+'<br>'+num(+h.amount!||0)+' → '+(h.cancel?'Бекор қилинди':num(+(h.after??o.amount)!||0)+' сўм')+'</p>').join('')+(entries.length>100?'Охирги 100 та ўзгариш':'')+'</details>';
 return ledgerPart('ledgerAudit',{count:entries.length,rows:entries.slice(0,100).map(({h,o})=>({date:h.changed||'',by:h.by||'—',type:o.type||'',before:num(+h.amount!||0),after:h.cancel?'Бекор қилинди':num(+(h.after??o.amount)!||0)+' сўм'}))},oBtn('data-owner-day="all"','‹ Кунлик тўловлар')+h)
}
// END PART home-owner-panels

// BEGIN PART home-day-calculation
function dayCar(r:HomeRent,d:string):HomeCarStatus{
 const x=rentDays(r),rate=rdaily(r,d);let k=(x.st[d]||'').split(' ')[0],al=x.al[d]||[];
 if(!x.st[d]){ // аванс етмаган келгуси кун: rentDays тўхтаган жойдан давом этамиз
  const OS=offSet(r),off=offD(r),PM=pauseMap(r,'9999-12-31');
  const rest=(q:string)=>OS?OS.has(q):off&&Math.round((Date.parse(q)-Date.parse(r.from))/864e5)%30>=30-off;
  if(rest(d)||PM.has(d))k='off';
  else{const P=Object.entries(x.pays).sort((a,b)=>a[0].localeCompare(b[0])),used=Object.values(x.al).flat().reduce((a,q)=>a+q[1],0);
   let q=calAdd(Object.keys(x.st).sort().pop()||calAdd(r.from,-1),1);while(q<d&&(rest(q)||PM.has(q)))q=calAdd(q,1);
   const left=P.reduce((a,q)=>a+q[1],0)-used;if(q===d&&left>0)al=[[P[P.length-1][0],left]]}
 }
 if(k==='off'||k==='pause')return{r,k:'rest',due:0,got:0,left:0};
 const got=Math.min(rate,al.reduce((a,q)=>a+q[1],0)),last=al.length?al[al.length-1][0]:'';
 return{r,due:rate,got,left:rate-got,k:!got?'none':got<rate?'part':last>d?'late':last<d?'adv':'paid'}
}
function dayApt(c:HomeDayContract,d:string):HomeAptStatus|null{
 if(!c.start||!(+c.rent>0)||d<c.start||c.end&&d>c.end)return null;
 const at=(y:number,m:number)=>iso(new Date(y,m-1,Math.min(+c.day,new Date(y,m,0).getDate())));let[y,m]=c.start.split('-').map(Number),n=0;
 for(let i=0;i<600;i++,m++){const q=at(y,m);if(q<c.start)continue;if(q>d)return null;n++;if(q===d)break}
 const R=cents(c.rent),got=Math.max(0,Math.min(R,cents(state(c).paid)-R*(n-1)));
 return{c,due:R/100,got:got/100,left:(R-got)/100,k:got>=R?'paid':got?'part':'none'}
}
function dayStat(d:string):HomeDayStats{
 const key='dayStat:'+d;if(rpFrame?.[key])return rpFrame[key];
 const cars=list('rentals').filter(r=>+r.daily>0&&r.from&&r.from<=d&&(!r.end||r.end>d)&&D.vehicles[r.vehicle]&&!D.vehicles[r.vehicle].void).map(r=>dayCar(r,d));
 const apts=list('contracts').map(c=>dayApt(c,d)).filter(Boolean) as HomeAptStatus[],t=(k:'due'|'got'|'left')=>cars.reduce((a,x)=>a+x[k],0),n={} as Record<string,number>;for(const k in HDK)n[k]=cars.filter(x=>x.k===k).length;
 const res={d,cars,apts,n,need:cars.length-n.rest,due:t('due'),got:t('got'),left:t('left'),cash:cashData(d,d)};
 if(rpFrame)rpFrame[key]=res;return res
}
// END PART home-day-calculation
