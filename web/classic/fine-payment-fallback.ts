
type FineLog={payer?:string;date?:string;amount?:number|string;by:string;undoneBy:string;at:string};
type FineRecord={id:string;vehicle:string;driver:string;date:string;amount:number|string;void?:boolean;needsCheck?:boolean;paid?:boolean;payer?:string;paidDate?:string;paidAmount?:number|string;paidPct?:number;payOp?:string;payBy?:string;wasPaid?:boolean;payLog?:FineLog[];place?:string;note?:string};
type FineOp={id?:string;fine?:string;vehicle?:string;kind:string;type?:string;amount:number|string;date?:string;method?:string;note?:string;usdRate?:number;ts?:number|string;by?:string;capex?:boolean;void?:boolean;receipt?:string};
type FineDraftValue=string|number|boolean;type FineDraft=Record<string,FineDraftValue>;type FinePayState={k:string;id:string;draft?:FineDraft};type FineEditState={id:string;date:string};type FineBox=HTMLElement&{_twin?:string|null};type FineWriteArgs={a:number;d:string;m:string;exp:boolean;box?:FineBox};
type FinePayView={id:string;mode:string;title:string;who:string;vehicle:string;amount:number|string;date:string;min:string;max:string;auto:number|string;method:string;methods:string[];exp:boolean;old?:string;note:string};type FineIncidentView={id:string;eventDate:string;decision:string;paid:string;editable:boolean;editing:boolean;max:string;note:string};type FineDriver={id?:string;name?:string};type FineFleet={id:string};
declare const D:{fines:Record<string,FineRecord>;ops:Record<string,FineOp>;drivers:Record<string,FineDriver>},today:string,armed:string,PROF:{owner?:boolean}|null,db:unknown;
declare function finePayData(x:FineRecord):FinePayView;declare function fineIncidentData(x:FineRecord):FineIncidentView;declare function esc(x:unknown):string;declare function fdt(d:string):string;declare function num(n:number|string):string;declare function msg(t:string,ok?:boolean):void;declare function fineOwe(x:FineRecord):number;declare function fineBack(id:string):number;declare function fineWho(x:FineRecord):string;declare function fineCost(x:FineRecord):number;declare function fineNow(x:FineRecord,d:string):{pay:number;pct:number};declare function fineExp(x:FineRecord,a:number,d:string):unknown;declare function paidTwin(a:number,d:string,n:number):{id:string;date:string;what?:string}|null;declare function expenseSaved(a:number,t:string):void;declare function myName():string;declare function RATES():Record<string,number>;declare function list(k:'ops',all?:boolean):(FineOp&{id:string})[];declare function list(k:'fines'):FineRecord[];declare function save(t:'ops',id:string,v:FineOp):Promise<unknown>;declare function save(t:'fines',id:string,v:Omit<FineRecord,'id'>):Promise<unknown>;declare function saveNew(t:'ops',id:string,v:FineOp):Promise<unknown>;declare function isIn(o:FineOp):boolean;declare function lstAv(x:FineDriver|null|undefined):string;declare function drvAt(id:string,date:string):FineDriver|null;declare function vname(id:string):string;declare function fchk(x:FineRecord):string;declare function fineTxt(x:FineRecord):string;declare function fineSt(x:FineRecord):string;declare function row(a:string,b:string,c:string,d?:string):string;declare function card(a:string,b:string):string;declare function empty(t:string):string;declare function formR(t:string,a:string,b:unknown[]):string;declare function SX(a:string,b:string,c:string[][]):unknown;declare function FX(a:string,b:string,c:string,d?:string):unknown;
type FineRPR={has(n:string):boolean;fineDraftPatch?(d:FineDraft|undefined,n:string,v:FineDraftValue):FineDraft};interface Window{RPR?:FineRPR}declare const RPR:FineRPR;
// BEGIN PART fallback-fine-pay-state
let FPAY:FinePayState|null=null;
// END PART fallback-fine-pay-state
// BEGIN PART fallback-fine-pay-form
const fineDateControls=(name:string,value:string,min:string,max:string,extra='')=>`<div class="rp-fine-date-field"><button type="button" data-fstep="-1" aria-label="Олдинги кун">‹</button><input type="date" name="${name}" min="${esc(min||'')}" max="${esc(max)}" value="${esc(value)}"${extra}><button type="button" data-fstep="1" aria-label="Кейинги кун">›</button><small data-fdate-label="1">${esc(value?fdt(value):'Санани танланг')}</small></div>`;
function finePayHtml(x:FineRecord){
 const d=finePayData(x),k=d.mode,back=k==='back',own=k==='owner',choose=k==='sel';
 return `<div class="qp-ask fn-box rp-fine-form" data-fbox="${esc(d.id)}" data-fmode="${esc(k)}"><b>${esc(d.title)}</b><span>${esc(d.who)} · ${esc(d.vehicle)}</span><label>${back?'Қайтарган суммаси':'Тўланган сумма'} (сўм)<input type="number" name="amount" min="1" step="1" inputmode="numeric" value="${esc(d.amount)}"></label><label>Тўлов қилинган сана${fineDateControls('date',d.date,d.min,d.max,back?'':` data-fpd="${esc(d.id)}" data-auto="${esc(d.auto)}"`)}</label>`+
 (choose?`<b>Ким тўлади?</b><span class="fn-b"><button type="button" data-fpay="driver|${esc(d.id)}">👤 Ҳайдовчи</button><button type="button" data-fpay="owner|${esc(d.id)}">💳 Мен</button></span>`:'')+
 (back||own?`<label>Усули<select name="method">${d.methods.map(m=>`<option${d.method===m?' selected':''}>${esc(m)}</option>`).join('')}</select></label>`:'')+
 (own?`<label class="fn-ck"><input type="checkbox" name="exp"${d.exp?' checked':''}> Харажатга ҳам ёзилсин</label>${d.old?`<span class="y">${esc(d.old)}</span>`:''}`:'')+
 `<span class="${choose?'m':own?'r':'g'}">${esc(d.note)}</span><span class="fn-b">${choose?'':`<button type="button" class="p" data-fpok="1">✅ Тасдиқлаш</button>`}<button type="button" data-fpno="1">Йўқ</button></span></div>`
}
function finePayBox(x:FineRecord,lite=false){return !lite&&window.RPR?.has('finepay')?`<div data-rpr="finepay" data-fid="${esc(x.id)}" style="display:contents"></div>`:finePayHtml(x)}
// Incident date is a separate metadata field. Decision date/payment/driver/ledger stay intact.
let FEDIT:FineEditState|null=null;
const canFineIncident=()=>!!PROF?.owner&&!document.documentElement.classList.contains('ro');
// END PART fallback-fine-pay-form
// BEGIN PART fallback-fine-actions
function fineIncidentHtml(x:FineRecord){const d=fineIncidentData(x);return `<div class="rp-fine-incident" data-fi-id="${esc(d.id)}"><div class="rp-fi-dates"><span>Қоидабузарлик куни: <b>${esc(d.eventDate?fdt(d.eventDate):'Киритилмаган')}</b></span><span>Қарор санаси: <b>${esc(d.decision?fdt(d.decision):'Киритилмаган')}</b></span>${d.paid?`<span>Тўлов санаси: <b>${esc(fdt(d.paid))}</b></span>`:''}</div>${d.editable&&!d.editing?`<button type="button" class="fn-s" data-fincident="${esc(d.id)}">✏️ Қоидабузарлик кунини таҳрирлаш</button>`:''}${d.editable&&d.editing?`<div class="qp-ask fn-box" data-fi-box="${esc(d.id)}"><label>Қоидабузарлик бўлган сана${fineDateControls('vdate',d.eventDate,'',d.max)}</label><small>${esc(d.note)}</small><span class="fn-b"><button type="button" class="p" data-fi-save="${esc(d.id)}">✅ Санани сақлаш</button><button type="button" data-fi-cancel="1">Йўқ</button></span></div>`:''}</div>`}
function fineIncidentBox(x:FineRecord){return window.RPR?.has('fineincident')?`<div data-rpr="fineincident" data-fid="${esc(x.id)}" style="display:contents"></div>`:fineIncidentHtml(x)}
// Карточкаларда ҳам, рўйхатда ҳам бир хил тугмалар. Бир босиш: сумма ва сана ўзи ёзилади (fineOne), «✏️» бошқа сумма ёки сана учун.
function fineBtns(x:FineRecord,lite:boolean,forceLegacy=false){
 if(x.needsCheck&&!x.paid)return lite?`<div class="fn-b"><button type="button" data-p="fines">Аввал ҳайдовчини тасдиқланг ›</button></div>`:`<div class="fn-b"><small>Аввал юқорида ҳайдовчини тасдиқланг.</small> <button type="button" data-t="fines" data-void="${esc(x.id)}">${armed===x.id?'Тасдиқлайсизми?':'Ўчириш'}</button></div>`;
 if(FPAY&&FPAY.id===x.id)return forceLegacy?finePayHtml(x):finePayBox(x,!!lite);
 const b=(k:string,t:string)=>`<button type="button" data-fpay="${k}|${esc(x.id)}">${t}</button>`,one=(k:string,t:string,c='')=>`<button type="button" class="${c}" data-fone="${k}|${esc(x.id)}">${t}</button>`,sm=(k:string,t:string)=>`<button type="button" class="fn-s" data-fpay="${k}|${esc(x.id)}">${t}</button>`;

 if(!x.paid||!x.payer)return `<div class="fn-b">${x.paid?'<small class="y">Ким тўлаган?</small>':''}${one('driver','👤 Ҳайдовчи тўлади')}${one('owner','💳 Мен тўладим')}${x.paid?'':sm('sel','✏️ Бошқа сумма ёки сана')}${x.paid||lite?'':`<button type="button" class="fn-s" data-t="fines" data-void="${esc(x.id)}">${armed===x.id?'Тасдиқлайсизми?':'Ўчириш'}</button>`}</div>`;
 const o=fineOwe(x);
 return `<div class="fn-b">${o?one('back','✅ Қарз тўланди · '+num(o),'p')+sm('back','✏️ Қисман тўлади'):''}<button type="button" class="fn-s" data-fundo="${esc(x.id)}">${armed==='fu'+x.id?'Ростдан бекор қиласизми?':fineBack(x.id)?'↩️ Хато, қарз тўланмаган':'↩️ Хато, қайта белгилаш'}</button></div>`}
// Бир босишда ёзиш. Аниқ бўлмаган ҳолатда (ҳайдовчи йўқ, шу пул аввал ёзилган бўлиши мумкин) ўзи ёзмайди, форма очилади.
async function fineOne(k:string,id:string){
 const x=D.fines[id]&&{...D.fines[id],id};if(!x||x.void)return;
 if(x.needsCheck&&!x.paid){msg('Аввал «Жарималар»да ҳайдовчини тасдиқланг.');return}
 const who=fineWho(x),d=x.paid&&k!=='back'?x.paidDate||today:today,a=k==='back'?fineOwe(x):x.paid?fineCost(x):fineNow(x,d).pay;
 if(k==='owner'&&(x.paid||!who||fineExp(x,a,d)||paidTwin(a,d,1))){FPAY={k,id};msg('Текшириб тасдиқланг.');return}
 if(!await fineWrite(x,k,{a,d,m:'Банк картаси',exp:true}))return;
 if(db&&k==='owner')return expenseSaved(a,who+'га қарз ёзилди.');
 msg(k==='driver'?'Жарима ёпилди: ҳайдовчи ўзи тўлаган, қарз йўқ.':k==='owner'?`Ижара пулидан ${num(a)} сўм айрилди, ${who}га қарз ёзилди.`:`Қарз тўланди: ${num(a)} сўм ижара пулига қайтди.`,true)}
async function finePaySave(box:FineBox){
 const id=box.dataset.fbox!,k=FPAY&&FPAY.id===id?FPAY.k:'',x=D.fines[id]&&{...D.fines[id],id},g=(n:string)=>box.querySelector<HTMLInputElement>('[name="'+n+'"]');if(!x||x.void||!k)return;
 return fineWrite(x,k,{a:Number(g('amount')!.value),d:g('date')!.value,m:g('method')?g('method')!.value:'',exp:!!(g('exp')&&g('exp')!.checked),box})}
async function fineWrite(x:FineRecord,k:string,{a,d,m,exp,box}:FineWriteArgs){
 const id=x.id,base=Math.round(+x.amount||0),by=myName();
 const bad=(t:string)=>{msg(t);return false};
 if(!Number.isSafeInteger(a)||a<=0)return bad('Суммани бутун сонда ёзинг.');
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today)return bad('Санани тўғри танланг.');
 if(d<x.date)return bad('Сана жарима санасидан олдин бўлмасин.');
 if(k==='back'){
  const left=fineOwe(x);if(!left)return bad('Бу жарима бўйича қарз йўқ.');if(a>left)return bad('Жарима қарзи '+num(left)+' сўм. Ортиғини ижара тўлови қилиб ёзинг.');
  const n=list('ops',true).filter(o=>o.fine===id&&o.kind==='in').length;
  await saveNew('ops','fineb_'+id+'_'+n,{kind:'in',type:'Жарима қайтими',vehicle:x.vehicle,fine:id,amount:a,date:d,method:m,note:'Ҳайдовчи қайтарган жарима пули: '+(fineWho(x)||'—')+', жарима '+fdt(x.date),usdRate:RATES()[d]||0,ts:Date.now(),by});
  return true}
 if(x.paid&&x.payer)return bad('Бу жарима аллақачон белгиланган.');
 if(a>Math.round(base*1.05))return bad('Сумма жаримадан катта: жарима '+num(base)+' сўм.');
 let payOp='';
 // v316: олдинги «Мен тўладим» ярмида узилган: харажат ёзилиб, жарима очиқ қолган. Ҳайдовчи тўлаган бўлса, у бекор қилинади.
 if(k==='driver'&&!x.paid)for(const o of list('ops',true).filter(o=>!o.void&&o.kind==='out'&&o.id.startsWith('finex_'+id+'_'))){
  if(o.receipt)return bad('Бу жарима учун ботдаги чек билан харажат ёзилган. «Мен тўладим»ни босинг.');
  const{id:oi,...y}=o;await save('ops',oi,{...y,void:true})}
 if(k==='owner'&&exp){
  const tw=paidTwin(a,d,1),k2=tw&&tw.id+'|'+a;if(tw&&box&&box._twin!==k2){box._twin=k2;return bad('Шу сумма инвесторга берилган деб ёзилган ('+fdt(tw.date)+(tw.what?', '+tw.what:'')+'). Бошқа пул бўлса, яна босинг.')}
  let n=0;while(D.ops['finex_'+id+'_'+n]?.void)n++;payOp='finex_'+id+'_'+n;
  const v={kind:'out',type:'Жарима',capex:false,vehicle:x.vehicle,fine:id,amount:a,date:d,method:m,note:'Жарима тўланди: '+(fineWho(x)||'—')+', '+fdt(x.date),usdRate:RATES()[d]||0,ts:Date.now(),by};
  if(D.ops[payOp])await save('ops',payOp,D.ops[payOp].receipt?{...D.ops[payOp]}:v);else await saveNew('ops',payOp,v)}
 const f=fineNow(x,d),{id:_i,...y}=x;
 await save('fines',id,{...y,paid:true,payer:k,payBy:by,paidDate:d,paidAmount:a,paidPct:a===f.pay?f.pct:base?Math.round(a/base*100):100,payOp,...(x.paid?{wasPaid:true}:{})});
 return true}
async function fineUndo(id:string){
 const x=D.fines[id];if(!x||!x.paid||!x.payer)return;
 // Аввал охирги «Қарз тўланди» бекор қилинади (ёзув ўчмайди). Ботдаги чек орқали қайтган пул шу ерда бекор қилинмайди.
 if(fineBack(id)>0){const L=list('ops',true).filter(o=>o.fine===id&&!o.void&&isIn(o)).sort((a,b)=>(+b.ts!||0)-(+a.ts!||0)),o=L[0];if(!o||!o.id.startsWith('fineb_')){msg('Пул ботдаги чек орқали қайтган. Аввал «Тўловлар»да ўша ёзувни бекор қилинг.');return}const{id:_o,...y}=o;await save('ops',o.id,{...y,void:true});msg('Бекор қилинди: '+num(o.amount)+' сўм яна қарз бўлиб турибди.',true);return}
 if(x.payOp&&D.ops[x.payOp]&&!D.ops[x.payOp].void)await save('ops',x.payOp,{...D.ops[x.payOp],void:true});
 const v={...x,payer:'',payOp:'',payLog:[...(x.payLog||[]),{payer:x.payer,date:x.paidDate,amount:x.paidAmount,by:x.payBy||'',undoneBy:myName(),at:new Date().toISOString()}]};
 if(!x.wasPaid){v.paid=false;v.paidDate='';v.paidAmount=0;v.paidPct=0}
 await save('fines',id,v)}
// Keep a draft only for this fine/mode through realtime redraws; no business records are changed.
function fineDraftSet(box:HTMLElement,name:string,value:FineDraftValue){if(!FPAY||FPAY.id!==box.dataset.fbox||FPAY.k!==box.dataset.fmode)return;
 FPAY.draft=window.RPR?.fineDraftPatch?RPR.fineDraftPatch!(FPAY.draft,name,value):{...(FPAY.draft||{}),[name]:value}}
function fineDraftInput(e:Event){const t=e.target as HTMLInputElement,b=t.closest?.<HTMLElement>('[data-fbox]');if(!b||!['date','amount','method','exp'].includes(t.name))return;
 if(t.name==='date'&&e.type==='change'&&t.dataset.fpd){const x=D.fines[t.dataset.fpd],i=b.querySelector<HTMLInputElement>('[name="amount"]')!;if(x&&!x.paid&&t.value&&+i.value===(+t.dataset.auto!||fineNow(x,today).pay)){i.value=t.dataset.auto=fineNow(x,t.value).pay as unknown as string;fineDraftSet(b,'amount',i.value);fineDraftSet(b,'auto',t.dataset.auto)}}
 fineDraftSet(b,t.name,t.name==='exp'?t.checked:t.value)}
document.addEventListener('input',fineDraftInput);document.addEventListener('change',fineDraftInput);
function fineDateLabel(e:Event){const t=e.target as HTMLInputElement,z=t.closest?.('.rp-fine-date-field')?.querySelector('[data-fdate-label]');if(z&&t.type==='date')z.textContent=t.value?fdt(t.value):'Санани танланг'}document.addEventListener('input',fineDateLabel);document.addEventListener('change',fineDateLabel);
function fineIncidentInput(e:Event){const t=e.target as HTMLInputElement,b=t.closest?.<HTMLElement>('[data-fi-box]');if(b&&t.name==='vdate'&&FEDIT?.id===b.dataset.fiBox)FEDIT!.date=t.value}document.addEventListener('input',fineIncidentInput);document.addEventListener('change',fineIncidentInput);

function fineListH(){
 const rank=(x:FineRecord)=>!x.paid?0:!x.payer?1:fineOwe(x)?1:2,F_=list('fines').filter(x=>!x.void).sort((a,b)=>rank(a)-rank(b)||b.date.localeCompare(a.date)),open=F_.filter(x=>!x.paid),tot=open.reduce((a,x)=>a+(+x.amount||0),0),owe=F_.reduce((a,x)=>a+fineOwe(x),0);
 const rows=F_.map(x=>{const o=fineOwe(x),back=x.payer==='owner'?fineBack(x.id):0;return row((x.needsCheck?'':lstAv(D.drivers[x.driver]?{...D.drivers[x.driver],id:x.driver}:drvAt(x.vehicle,x.date)))+esc(vname(x.vehicle))+' · '+esc(x.date),(x.needsCheck?fchk(x)+'<br>':'')+esc([fineWho(x)||(x.needsCheck?'':'ҳайдовчи топилмади'),x.place,x.note].filter(Boolean).join(', '))+(x.paid?'':'<br>'+fineTxt(x)),`<span class="${!x.paid||o?'r':'g'}">${num(x.amount)} сўм</span>`,x.paid?`<b class="${o?'r':x.payer?'g':'y'}">${esc(fineSt(x))}</b>`+(x.paidDate?'<br>'+esc(fdt(x.paidDate)):'')+(+x.paidAmount!?', '+num(x.paidAmount!)+' сўм ('+esc(x.paidPct)+'%)':'')+(back?'<br>қайтарди: '+num(back)+' сўм':''):'')+fineIncidentHtml(x)+fineBtns(x,false,true)}).join('');
 return card('Штрафлар'+(open.length?` · тўланмаган ${open.length} та, ${num(tot)} сўм`:''),(owe?`<p>Биз тўлаб берган жарималар учун ҳайдовчилар қарзи: <b class="r">${num(owe)} сўм</b></p>`:'')+rows||empty('Штраф йўқ.'));
}
// END PART fallback-fine-actions
// BEGIN PART fallback-fine-list-head
const fineListHeadH=()=>'<h1>🚨 Жарималар</h1>';
function fineBlock(V:FineFleet[]){return (window.RPR?.has('fineListHead')?'<div data-rpr="fineListHead" style="display:contents"></div>':fineListHeadH())+formR('fines','Штраф қўшиш',[SX('Автомобиль','vehicle',V.map(v=>[v.id,vname(v.id)])),FX('Штраф санаси','date','date',`required value="${today}"`),FX('Сумма (сўм)','amount','number'),FX('Қаерда / нима учун','place','text',''),FX('Изоҳ (қарор рақами)','note','text','')])+(window.RPR?.has('fineList')?'<div data-rpr="fineList" style="display:contents"></div>':fineListH())}
// END PART fallback-fine-list-head