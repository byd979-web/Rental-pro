// Билдиришнома: ижарачилардан келган тўлов чеклари (қўнғироқча + рўйхат)
(function(){
const $=s=>document.querySelector(s);
const css=document.createElement('style');
css.textContent=`#bell{position:fixed;z-index:20;top:calc(12px + env(safe-area-inset-top,0px));right:calc(max(14px,env(safe-area-inset-right,0px)) + 54px);width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;font-size:20px;display:none;place-items:center;cursor:pointer;color:var(--ink);background:var(--card);border:1px solid var(--line);box-shadow:0 4px 14px #0003}
html.authed #bell{display:grid}#bell b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#e5484d;color:#fff;font-size:12px;line-height:20px;text-align:center;padding:0 5px;display:none}#bell.has b{display:block}#bell.has{animation:bellring 2.4s ease-in-out infinite}
@keyframes bellring{0%,86%,100%{transform:rotate(0)}88%{transform:rotate(14deg)}90%{transform:rotate(-12deg)}92%{transform:rotate(9deg)}94%{transform:rotate(-6deg)}96%{transform:rotate(0)}}
#rcp{position:fixed;inset:0;z-index:60;background:#0008;display:none;align-items:flex-start;justify-content:center;padding:calc(64px + env(safe-area-inset-top,0px)) 12px 12px;overflow:auto}#rcp.on{display:flex}
#rcp .box{width:min(560px,100%);background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:0 20px 60px #0006}
#rcp h3{margin:0 0 10px;display:flex;justify-content:space-between;align-items:center}#rcp .it{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0}
#rcp .it.p{color:var(--ink)!important;border-color:#e5a50a;background:color-mix(in srgb,#e5a50a 10%,transparent)}#rcp small{color:var(--mut);display:block;margin-top:3px;line-height:1.45}`;
document.head.appendChild(css);
const bell=document.createElement('button');bell.id='bell';bell.type='button';bell.setAttribute('aria-label','Билдиришнома');bell.innerHTML='🔔<b>0</b>';document.body.appendChild(bell);
const pop=document.createElement('div');pop.id='rcp';pop.innerHTML='<div class="box"><h3><span>🔔 Хабарлар</span><button type="button" id="rcx" style="min-height:36px">✕</button></h3><div id="owner-alerts"></div><h4>Тўлов чеклари</h4><div id="rcl"></div></div>';document.body.appendChild(pop);
let rows=[],seen=0;
const stt={pending:'⏳ Тасдиқ кутилмоқда',error:'🔴 Сақланмаган, қайта уриниш керак',approved:'✅ Тасдиқланган',rejected:'❌ Рад этилган'};
// D — index.html даги умумий маълумот (const, шунинг учун window.D эмас)
const isPay=r=>String(r.contract_id||'').startsWith('payout:'),isApt=r=>String(r.contract_id||'').startsWith('apt:');
const who=r=>{const k=String(r.contract_id||''),d=typeof D==='undefined'?{}:D;
 if(isPay(r))return d.investors?.[k.slice(7)]?.name||'Инвестор (танланмаган)';
 if(isApt(r))return d.properties?.[k.slice(4)]?(typeof homeLbl==='function'?homeLbl(k.slice(4)):d.properties[k.slice(4)].name):'Уй танланмаган';
 return (k.startsWith('r:')?d.rentals?.[k.slice(2)]:d.contracts?.[k])?.tenant||'Ижарачи'};
const waits=r=>r.status==='pending'||r.status==='error';
const money=n=>String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const e=s=>String(s==null?'':s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function paint(){
 const p=rows.filter(waits);
 if(classic){bell.classList.toggle('has',p.length>0);bell.querySelector('b').textContent=p.length}
 else if(ready)rpBuild(ncSync);
 $('#rcl').innerHTML=(rows.length?rows.map(r=>`<div class="it ${waits(r)?'p':''}"><b>${e(who(r))}</b> · ${r.amount!=null?money(r.amount)+' сўм':'сумма ўқилмаган'} <span style="float:right">${stt[r.status]||''}</span><small>${isPay(r)?'Инвесторга берилган пул':isApt(r)?'Коммунал тўлов':'Ижара тўлови'} · ${e(r.provider||'Чек')} · ${r.paid_date?r.paid_date.split('-').reverse().join('.'):''} ${e(r.paid_time||'')} · юборилди: ${new Date(r.created_at).toLocaleString('ru-RU',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}${r.txn?'<br>Тўлов №: '+e(r.txn):''}${waits(r)&&isPay(r)?'<br>Ботдаги тугма билан ёки «Акага ҳисоб» бўлимида тасдиқланг.':r.status==='pending'?'<br>Пулнинг тушганини текшириб, Telegram ботда «Тасдиқлаш» ёки «Рад этиш» тугмасини босинг.':''}</small></div>`).join(''):'<p style="color:var(--mut)">Ҳозирча чек келмаган.</p>')+'<p style="margin:12px 0 0"><a href="https://t.me/manzul_rentbot" target="_blank" rel="noopener" class="lgo" style="display:inline-block;padding:10px 14px;border-radius:12px;background:var(--sky);color:#fff;text-decoration:none">Ботни очиш</a></p>';
}
let loading=false;
async function load(){
 const db=window.RPDB;if(!db||!db.sb||!db.uid||loading)return;
 loading=true;
 const before=JSON.stringify(ncReceipts),status=ncReceiptState;
 try{
 const fields='id,contract_id,status,amount,paid_date,paid_time,provider,txn,created_at';
 const recent=await db.sb.from('rp_receipts').select(fields).order('created_at',{ascending:false}).limit(25);
 if(recent.error||!recent.data)throw Error('receipts');
 const pending=[];
 for(let i=0;;i+=250){
  const {data,error}=await db.sb.from('rp_receipts').select(fields).in('status',['pending','error']).order('created_at',{ascending:false}).order('id').range(i,i+249);
  if(error||!data)throw Error('pending');
  pending.push(...data);
  if(data.length<250)break
 }
 const had=rows.filter(waits).length;
 const unique=new Map(pending.map(r=>[r.id,r]));
 ncReceipts=[...unique.values()];ncReceiptState='ok';
 rows=ncReceipts.concat(recent.data.filter(r=>!waits(r)&&!unique.has(r.id)));
 paint();
 if(typeof page!=='undefined'&&page==='investors'&&typeof invLoad==='function'&&before!==JSON.stringify(ncReceipts))invLoad();
 const now=rows.filter(waits).length;
 if(now>had&&seen){if(typeof msg==='function')msg('🔔 Янги тўлов чеки келди',true)}
 seen=1;
 }catch{ncReceiptState='error'}
 finally{
  loading=false;
  if(ready&&!classic&&(status!==ncReceiptState||before!==JSON.stringify(ncReceipts))&&(page==='control'||page==='home'&&!vsel&&!dsel&&!sel)&&!document.activeElement?.closest('form'))render()
 }
}
bell.onclick=()=>{if(classic)window.ncShowReceipts();else ncOpen()};
window.ncShowReceipts=()=>{paint();
 const alerts=$('#owner-alerts');alerts.textContent='';
 try{
  const a=ownerDay(),dates=rpDates(rpFleet()).filter(d=>d.n<=30);
  alerts.innerHTML='<p>Кунлик авто · бугунги қолдиқ <b>'+money(a.left)+'</b> сўм<br>Аввалги қарз <b>'+money(a.old)+'</b> сўм</p><details><summary>Ўтган ва яқин муддатлар · '+dates.length+'</summary>'+dates.map(d=>'<p>'+e(d.label)+' · '+e(d.name)+' · '+e(d.date)+'</p>').join('')+'</details>'
 }catch{}pop.classList.add('on')};$('#rcx').onclick=()=>pop.classList.remove('on');pop.addEventListener('click',ev=>{if(ev.target===pop)pop.classList.remove('on')});
function start(){load();setInterval(()=>{if(!document.hidden)load()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
 try{const db=window.RPDB;db.sb.channel('rp-rcpt').on('postgres_changes',{event:'*',schema:'public',table:'rp_receipts'},load).subscribe()}catch{}}
document.addEventListener('rp-authed',()=>setTimeout(start,800),{once:true});
if(document.documentElement.classList.contains('authed'))setTimeout(start,800);
})();
