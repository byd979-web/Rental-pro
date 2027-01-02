// Existing receipt UI and API boundary. No financial or permission rule changes.
type ReceiptFlags={toCard?:string;toName?:string;note?:string;state?:string};
type InvestorReceipt={id:string;contract_id?:string;status:string;amount?:number|null;paid_date?:string;paid_time?:string;provider?:string;txn?:string;_maybe?:number;flags?:ReceiptFlags};
type InvestorRecord={id?:string;name:string;void?:boolean};
type InvestorAuto={on?:boolean;owner?:boolean};
type ReceiptResult={code?:string;ok?:boolean};
type ApiError={code?:string;message?:string};
type ApiResult<T>={data:T|null;error?:ApiError|null};
type StorageFile={name:string};
interface ReceiptSelect{select(s:string):ReceiptSelect;like(k:string,v:string):ReceiptSelect;order(k:string,o:{ascending:boolean}):ReceiptSelect;limit(n:number):Promise<ApiResult<InvestorReceipt[]>>}
interface ReceiptStorage{list(dir:string,o:{search:string;limit:number}):Promise<ApiResult<StorageFile[]>>;createSignedUrl(path:string,seconds:number):Promise<ApiResult<{signedUrl:string}>>}
interface ReceiptDB{from(t:string):ReceiptSelect;rpc(t:'rp_payout_auto',v:{p_on?:boolean}):Promise<ApiResult<InvestorAuto>>;rpc(t:'rp_payout_decide',v:{p_receipt:string;p_act:string;p_investor:string;p_force:boolean}):Promise<ApiResult<ReceiptResult>>;storage:{from(t:string):ReceiptStorage}}
interface Window{RPDB?:{uid:string;sb:ReceiptDB}}
declare const D:{investors:Record<string,InvestorRecord>;payouts:Record<string,{void?:boolean}>},page:string;
declare let armed:string;
declare function list(t:'investors'):(InvestorRecord&{id:string})[];declare function render():void;declare function msg(s:string,ok?:boolean):void;declare function esc(x:unknown):string;declare function num(n:number):string;declare function fdt(d:string):string;declare function empty(s:string):string;
// BEGIN PART fallback-invest-receipt-state
let INVR:InvestorReceipt[]=[],INVRS='',INVT='all',INVB='',INVAUTO:InvestorAuto|null=null,INVBOT=false;
const INVTS={all:'Барчаси',pending:'Кутилмоқда',error:'Сақланмаган',approved:'Тасдиқланган',rejected:'Рад этилган'};
const invOf=(r:InvestorReceipt)=>{const id=String(r.contract_id||'').slice(7);return D.investors[id]&&!D.investors[id].void?{...D.investors[id],id}:null};
const invNoFn=(e:ApiError|null|undefined)=>!!e&&/PGRST202|42883|not find the function/i.test((e.code||'')+' '+(e.message||''));
// END PART fallback-invest-receipt-state
// BEGIN PART fallback-invest-receipt-read
async function invLoad(){
 const db=window.RPDB;if(!db?.sb||!db.uid||INVRS==='load')return;
 const was=JSON.stringify([INVRS,INVR,INVAUTO]);INVRS='load';let st='ok';
 try{
  const {data,error}=await db.sb.from('rp_receipts').select('id,contract_id,status,amount,paid_date,paid_time,provider,txn,card,flags,created_at,decided_at').like('contract_id','payout:%').order('created_at',{ascending:false}).limit(500);
  if(error||!data)throw Error('receipts');INVR=data;
  const a=await db.sb.rpc('rp_payout_auto',{});INVAUTO=a.error?null:a.data;INVBOT=invNoFn(a.error)
 }catch{st='error'}
 INVRS=st;
 if(page==='investors'&&was!==JSON.stringify([st,INVR,INVAUTO])&&!document.activeElement?.closest?.('#app form')){const y=scrollY;render();scrollTo(0,y)}
}
function invRow(r:InvestorReceipt){
 const i=invOf(r),f=r.flags||{},open=r.status==='pending'||r.status==='error',half=open&&D.payouts['po_'+r.id]&&!D.payouts['po_'+r.id].void,act=open&&!INVBOT,busy=INVB===r.id,L=list('investors').filter(x=>!x.void);
 const st=({pending:'⏳ Кутилмоқда',error:'🔴 Сақланмаган',approved:'✅ Тасдиқланган',rejected:'❌ Рад этилган'} as Record<string,string>)[r.status]||'';
 return `<div class="inv-rc ${open?'wait':''}"><div class="row"><div><b>${esc(i?.name||'Кимга экани танланмаган')}</b><br><small>${esc([r.paid_date?fdt(r.paid_date):'санаси ўқилмаган',r.paid_time,r.provider,f.toCard?'карта …'+f.toCard:'',f.toName].filter(Boolean).join(' · '))}</small></div><div><b>${r.amount==null?'—':num(r.amount)+' сўм'}</b><br><small>${st}</small></div></div>${r.txn?`<small>Тўлов рақами: ${esc(r.txn)}</small>`:''}${f.note?`<small>Изоҳ: ${esc(f.note)}</small>`:''}${half?'<p class="y">Пул ҳисобга ёзилди, чек якунланмади. Ботда «Қайта уриниш»ни босинг, икки марта ёзилмайди.</p>':r.status==='error'?'<p class="r">Ҳисобга ёзилмади. Чек йўқолмаган, қайта уриниб кўринг.</p>':''}${open&&!half&&INVBOT?'<p>Тасдиқлаш ёки рад этиш учун Telegram ботдаги чек остидаги тугмани босинг.</p>':''}${open&&f.state==='bad'?'<p class="r">Чекка кўра тўлов ўтмаган, шунинг учун ёзиб бўлмайди.</p>':''}
 ${act&&!i&&f.state!=='bad'?`<label>Кимга берилган<select data-invsel="${esc(r.id)}"><option value="">Танланг</option>${L.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label>`:''}
 <p class="inv-b"><button type="button" data-rcpt="${esc(r.id)}">Асл чекни очиш</button>${act?(f.state==='bad'?'':`<button type="button" class="p" data-invok="${esc(r.id)}"${busy?' disabled':''}>${busy?'Ёзилмоқда…':r.status==='error'?'Қайта уриниш':r._maybe?'Бу бошқа тўлов, ёзилсин':i?esc(i.name)+'га ёзиш':'Ёзиш'}</button>`)+`<button type="button" data-invno="${esc(r.id)}"${busy?' disabled':''}>${armed==='rj:'+r.id?'Рад этилсинми?':'Рад этиш'}</button>`:''}</p></div>`
}
function invArchive(){
 if(!INVRS)setTimeout(invLoad,0);
 const L=INVR.filter(r=>INVT==='all'||r.status===INVT);
 return `<section class="c inv-arc"><h2>🧾 Инвестор чеклари</h2><small>Чек расми, скриншоти ёки PDF квитанцияни Telegram ботга юборинг. Бот пул ўтказмайди, фақат ҳисобга ёзади.</small><div class="cs-chips">${Object.entries(INVTS).map(([k,t])=>`<button type="button" data-invt="${k}" aria-pressed="${k===INVT}">${t} · ${k==='all'?INVR.length:INVR.filter(r=>r.status===k).length}</button>`).join('')}</div>${INVRS==='error'?'<p role="status">Чеклар юкланмади. <button type="button" data-invload="1">Қайта уриниш</button></p>':''}${L.map(invRow).join('')||empty(INVRS==='ok'?'Бу турда чек йўқ.':INVRS==='error'?'':'Юкланмоқда…')}
 ${INVAUTO?`<details><summary>Автоматик ёзиш: ${INVAUTO.on?'ёқилган':'ўчирилган'}</summary><p>Ёқилса, банк ёки тўлов тизими ўзи тасдиқлаган чек сўрамасдан ёзилади. Ҳозир банк билан бундай уланиш йўқ, шунинг учун ҳар бир чек барибир бир босишда тасдиқланади.</p>${INVAUTO.owner?`<button type="button" data-invauto="${INVAUTO.on?0:1}">${INVAUTO.on?'Ўчириш':'Ёқиш'}</button>`:''}</details>`:''}</section>`
}
const INVE:Record<string,string>={duplicate:'Бу тўлов рақами билан пул аввал ёзилган. Иккинчи марта ёзилмади.',already:'Бу чек аллақачон ёзилган.',rejected:'Бу чек аввал рад этилган.',forbidden:'Чекни тасдиқлаш ҳуқуқингиз йўқ.',no_investor:'Кимга берилганини танланг.',bad_amount:'Чекдаги сумма нотўғри. Қўлда киритинг.',currency:'Чек сўмда эмас. Қўлда киритинг.',not_paid:'Чекка кўра тўлов ўтмаган.',no_receipt:'Чек топилмади.'};
// END PART fallback-invest-receipt-read
// BEGIN PART fallback-invest-receipt-action
async function invDecide(id:string,actn:string){
 const r=INVR.find(x=>x.id===id),db=window.RPDB;if(!r||INVB||!db?.sb)return;
 const who=invOf(r)?.id||document.querySelector<HTMLSelectElement>('[data-invsel="'+id+'"]')?.value||'';
 if(actn==='ok'&&!who)return msg(INVE.no_investor);
 INVB=id;render();
 let x:ReceiptResult|null=null;
 try{const {data,error}=await db.sb.rpc('rp_payout_decide',{p_receipt:id,p_act:actn,p_investor:who,p_force:!!r._maybe});if(error)throw error;x=data}
 catch(e){INVB='';render();return msg(invNoFn(e as ApiError)?'Иловадан тасдиқлаш ҳали ёқилмаган. Чекни ботдаги тугма билан тасдиқланг.':'Сақланмади, ҳисобга ёзилмади. Интернетни текшириб, қайта уриниб кўринг.')}
 INVB='';
 if(x?.code==='maybe'){r._maybe=1;render();return msg('Шу инвесторга шу санада худди шу сумма ёзилган. Бошқа тўлов бўлса, тугмани яна босинг.')}
 msg(x?.ok?(actn==='no'?'Чек рад этилди, ҳисобга ёзилмади.':x.code==='already'?INVE.already:'Инвестор ҳисобига ёзилди.'):INVE[x?.code!]||'Ёзилмади.',!!x?.ok);
 await invLoad();render()
}
async function rcptOpen(id:string){
 const db=window.RPDB;const own=/^a:[\w-]+$/.test(id);if(!db?.sb||!own&&!/^[0-9a-z-]{6,40}$/i.test(id))return msg('Чек файли топилмади.');
 try{
  const st=db.sb.storage.from('rp-files'),dir=db.uid+(own?'':'/receipts'),{data,error}=own?({data:[{name:id.slice(2)}]} as ApiResult<StorageFile[]>):await st.list(dir,{search:id,limit:5});
  if(error)throw error;
  const f=(data||[]).filter(x=>own||x.name.startsWith(id));if(f.length!==1)return msg('Чек файли топилмади.');
  const u=await st.createSignedUrl(dir+'/'+f[0].name,600);if(u.error||!u.data)throw u.error;
  let b=document.getElementById('rcv');if(!b){b=document.createElement('div');b.id='rcv';document.body.appendChild(b);b.addEventListener('click',e=>{if(e.target===b||(e.target as HTMLElement).closest('[data-rcx]'))b!.remove()})}
  b.innerHTML='<div><button type="button" data-rcx="1" aria-label="Ёпиш">✕ Ёпиш</button>'+(/\.pdf$/i.test(f[0].name)?'<p>Чек PDF файлда.</p>':'<img alt="Асл чек" src="'+esc(u.data.signedUrl)+'">')+'<a class="btn" target="_blank" rel="noopener" href="'+esc(u.data.signedUrl)+'">Файлни очиш</a></div>'
 }catch{msg('Чек очилмади. Интернетни текшириб, қайта уриниб кўринг.')}
}
document.addEventListener('click',e=>{
 const b=(e.target as Element).closest?.('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.rcpt)return void rcptOpen(d.rcpt);
 if(d.invok)return void invDecide(d.invok,'ok');
 if(d.invno){if(armed!=='rj:'+d.invno){armed='rj:'+d.invno;const y=scrollY;render();scrollTo(0,y);return}armed='';return void invDecide(d.invno,'no')}
 if(d.invload)return void invLoad();
 if(d.invt){INVT=d.invt;const y=scrollY;render();scrollTo(0,y);return}
 if(d.invauto){b.disabled=true;window.RPDB!.sb.rpc('rp_payout_auto',{p_on:d.invauto==='1'}).then(({data,error})=>{if(error)msg('Сақланмади. Буни фақат админ ўзгартира олади.');else{INVAUTO=data;msg('Сақланди',true)}render()})}
});
// END PART fallback-invest-receipt-action
