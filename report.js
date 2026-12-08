// Rental Pro — тез ҳисоботлар (кунлик / ҳафталик / ойлик): чек (80 мм) ва A4 кўринишида чоп этиш, графиклар, печат.
// Классик скрипт: иловадаги ops(), list(), state(), num(), esc() ва бошқа умумий функциялардан фойдаланади.
const REPCSS=`
.rp-sheet{background:#fff;color:#000;font-family:'Courier New',ui-monospace,Menlo,monospace;font-size:12px;line-height:1.38;margin:0 auto}
.rp-sheet.rcpt{width:80mm;padding:3mm}
.rp-sheet.a4{width:210mm;max-width:100%;padding:14mm;font-family:system-ui,'Golos Text',Arial,sans-serif;font-size:13px}
.rp-sheet h3{margin:2px 0;text-align:center;font-size:16px;letter-spacing:.5px}
.rp-sheet .ctr{text-align:center}.rp-sheet .ln{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.rp-sheet .ln span:last-child{white-space:nowrap;font-weight:700}
.rp-sheet hr{border:0;border-top:1px dashed #000;margin:6px 0}.rp-sheet hr.d{border-top:2px solid #000}
.rp-sheet .big{font-size:15px;font-weight:800}.rp-sheet .sec{font-weight:800;margin-top:4px;text-transform:uppercase}.rp-sheet .m{color:#444;font-size:11px}
.rp-sheet .stamp{display:block;margin:4px auto;color:#1c3f9e;transform:rotate(-8deg);opacity:.92}
.rp-sheet.rcpt .stamp{color:#000}
.rp-sheet svg.chart{display:block;width:100%;height:auto;margin:4px 0}
.rp-sheet .sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:10px;gap:10px}
.rp-sheet table{width:100%;border-collapse:collapse;margin:6px 0}.rp-sheet th,.rp-sheet td{border-bottom:1px solid #ccc;padding:4px 6px;text-align:left}.rp-sheet td:last-child,.rp-sheet th:last-child{text-align:right}
.rp-sheet .cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}.rp-sheet .lg{display:flex;align-items:center;gap:6px;font-size:12px}.rp-sheet .lg i{width:10px;height:10px;border-radius:2px;display:inline-block}
.rp-sheet .kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.rp-sheet .kpi div{border:1px solid #ccc;border-radius:10px;padding:10px;text-align:center}.rp-sheet .kpi b{display:block;font-size:18px}
`;
const dmy=d=>d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'';
const addD=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const brandName=()=>{const n=D.settings.brand?.name;return n&&n!=='Rental Pro'?String(n):'Манзил Рент'};
let repMode='rcpt',repKind='d',repHTML={rcpt:'',a4:''},repTitle='';

function repRange(k){
 if(k==='d')return[today,today,'Кунлик ҳисобот'];
 if(k==='w')return[addD(today,-6),today,'Ҳафталик ҳисобот'];
 if(k==='m')return[today.slice(0,8)+'01',today,'1 ойлик ҳисобот'];
 const all=ops().map(o=>o.date).sort();return[rf||all[0]||today,rt||today,'Давр бўйича ҳисобот'];
}
function repData(from,to){
 const O=ops().filter(o=>o.date>=from&&o.date<=to);
 const inc=O.filter(isIn),dep=O.filter(o=>o.kind==='in'&&o.type==='Депозит'),out=O.filter(o=>o.kind==='out');
 const grp=(a,f)=>Object.entries(a.reduce((m,o)=>{const k=f(o)||'—';m[k]=(m[k]||0)+(+o.amount||0);return m},{})).sort((a,b)=>b[1]-a[1]);
 const where=o=>{const p=o.property||D.contracts[o.contract]?.property;if(p&&D.properties[p])return D.properties[p].name;
  const v=o.vehicle||D.rentals[o.rental]?.vehicle;return v&&D.vehicles[v]?vname(v):''};
 const debtors=[];for(const c of list('contracts')){try{const s=state(c);if(s.debt>0)debtors.push({c,s})}catch{}}
 debtors.sort((a,b)=>b.s.debt-a.s.debt);
 // давр бўйича қатор: ≤62 кун бўлса кунлик, акс ҳолда ойлик
 const days=Math.round((Date.parse(to)-Date.parse(from))/864e5)+1,series=[];
 if(days<=62){for(let i=0;i<days;i++){const d=addD(from,i);series.push({k:d,label:d.slice(8,10)+'.'+d.slice(5,7),in:0,out:0})}}
 else{let m=from.slice(0,7);while(m<=to.slice(0,7)){series.push({k:m,label:m.slice(5,7)+'.'+m.slice(2,4),in:0,out:0});const[y,mo]=m.split('-').map(Number);m=mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0')}}
 const idx=new Map(series.map((s,i)=>[s.k,i]));
 for(const o of O){const s=series[idx.get(days<=62?o.date:o.date.slice(0,7))];if(!s)continue;if(isIn(o))s.in+=+o.amount||0;else if(o.kind==='out')s.out+=+o.amount||0}
 return{O,inc,dep,out,tin:sum(inc),tout:sum(out),tdep:sum(dep),byIn:grp(inc,o=>o.type),byOut:grp(out,o=>o.type),byWhere:grp(inc,where),debtors,series,days};
}
const short=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace('.0','')+'M':n>=1e3?Math.round(n/1e3)+'k':String(Math.round(n));
function barSVG(series,mono){
 const w=640,h=190,L=34,T=10,B=26,max=Math.max(1,...series.flatMap(s=>[s.in,s.out])),n=series.length,gw=(w-L-6)/n,bw=Math.max(2.5,Math.min(16,gw/2.5)),ch=h-T-B;
 const cIn=mono?'#000':'var(--g,#138a5b)',cOut=mono?'#fff':'var(--r,#c9363e)',st=mono?' stroke="#000" stroke-width="1.2"':'';
 let g='';for(let i=0;i<=3;i++){const y=T+ch-ch*i/3;g+=`<line x1="${L}" x2="${w}" y1="${y}" y2="${y}" stroke="${mono?'#888':'#cfd6e2'}" stroke-width="${mono?.6:1}" ${mono?'stroke-dasharray="2 3"':''}/><text x="${L-4}" y="${y+3}" font-size="9" text-anchor="end" fill="${mono?'#000':'#667'}">${short(max*i/3)}</text>`}
 const every=Math.ceil(n/9);
 series.forEach((s,i)=>{const x=L+i*gw+gw/2,hi=ch*s.in/max,ho=ch*s.out/max;
  g+=`<rect x="${x-bw-.5}" y="${T+ch-hi}" width="${bw}" height="${hi}" rx="1.5" fill="${cIn}"/><rect x="${x+.5}" y="${T+ch-ho}" width="${bw}" height="${ho}" rx="1.5" fill="${cOut}"${st}/>`;
  if(i%every===0)g+=`<text x="${x}" y="${h-8}" font-size="9" text-anchor="middle" fill="${mono?'#000':'#667'}">${s.label}</text>`});
 return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Кирим ва чиқим графиги">${g}</svg>`;
}
const PAL=['#2f9be0','#d9ad58','#42c78f','#8a6cff','#ff7a8a','#5fe0e0','#9aa6bd'],GRAY=['#000','#444','#777','#999','#bbb','#ddd','#eee'];
function donutHTML(items,mono){
 if(!items.length)return '<p class="m">Маълумот йўқ.</p>';
 let top=items.slice(0,6);const rest=items.slice(6).reduce((s,x)=>s+x[1],0);if(rest)top.push(['Бошқа',rest]);
 const tot=top.reduce((s,x)=>s+x[1],0)||1,C=2*Math.PI*38,col=mono?GRAY:PAL;let off=0,segs='';
 top.forEach(([k,v],i)=>{const len=C*v/tot;segs+=`<circle cx="50" cy="50" r="38" fill="none" stroke="${col[i%col.length]}" stroke-width="16" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}"${mono?' stroke="#000"':''}/>`;off+=len});
 const lg=top.map(([k,v],i)=>`<div class="lg"><i style="background:${col[i%col.length]}${mono?';border:1px solid #000':''}"></i><span>${esc(k)}: <b>${num(v)}</b> (${Math.round(100*v/tot)}%)</span></div>`).join('');
 return `<div style="display:flex;gap:12px;align-items:center"><svg viewBox="0 0 100 100" width="110" height="110" style="transform:rotate(-90deg);flex:none">${segs}</svg><div>${lg}</div></div>`;
}
function stampSVG(size){
 const id='st'+Math.random().toString(36).slice(2,7),nm=esc(brandName().toUpperCase());
 return `<svg class="stamp" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><defs><path id="${id}t" d="M 24,60 A 36,36 0 0 1 96,60"/><path id="${id}b" d="M 16,60 A 44,44 0 0 0 104,60"/></defs>
 <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="60" cy="60" r="27" fill="none" stroke="currentColor" stroke-width="1.5"/>
 <text font-size="${nm.length>12?8.5:11}" font-weight="800" letter-spacing="1" fill="currentColor" text-anchor="middle"><textPath href="#${id}t" startOffset="50%">${nm}</textPath></text>
 <text font-size="8.5" font-weight="700" letter-spacing="1.5" fill="currentColor" text-anchor="middle"><textPath href="#${id}b" startOffset="50%">ИЖАРА БОШҚАРУВИ</textPath></text>
 <path d="M60 36 l3.2 6.6 7.2 1 -5.2 5 1.3 7.2 -6.5 -3.5 -6.5 3.5 1.3 -7.2 -5.2 -5 7.2 -1z" fill="currentColor"/><text x="60" y="76" font-size="17" font-weight="800" text-anchor="middle" fill="currentColor">${esc(brandName().trim().charAt(0).toUpperCase())}Р</text></svg>`;
}
const stamp=()=>new Date().toLocaleString('ru-RU',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const periodText=(a,b)=>a===b?dmy(a):dmy(a)+' — '+dmy(b);

function receiptHTML(title,from,to,d){
 const L=(a,b)=>`<div class="ln"><span>${a}</span><span>${b}</span></div>`;
 const blk=(t,arr,tot)=>arr.length?`<div class="sec">${t}</div>`+arr.map(([k,v])=>L(esc(k),num(v))).join('')+`<hr>`+L('Жами',num(tot))+'<hr>':'';
 return `<div class="ctr">${stampSVG(96)}<h3>${esc(brandName().toUpperCase())}</h3><div class="m">Ижара бошқаруви</div></div><hr class="d">
 <div class="ctr big">${esc(title.toUpperCase())}</div><div class="ctr">${periodText(from,to)}</div><div class="ctr m">Чоп этилди: ${stamp()}</div><hr class="d">
 ${blk('Кирим',d.byIn,d.tin)}${blk('Чиқим',d.byOut,d.tout)}
 ${d.byWhere.length?`<div class="sec">Объект/авто бўйича кирим</div>`+d.byWhere.slice(0,8).map(([k,v])=>L(esc(k),num(v))).join('')+'<hr>':''}
 ${L('<b>КИРИМ</b>',num(d.tin))}${L('<b>ЧИҚИМ</b>',num(d.tout))}<hr class="d">${L('<span class="big">СОФ ФОЙДА</span>',`<span class="big">${num(d.tin-d.tout)}</span>`)}<hr class="d">
 ${d.tdep?L('Депозит (ҳисобга кирмайди)',num(d.tdep)):''}${L('Операциялар сони',String(d.O.length))}
 ${d.days>1&&d.series.some(s=>s.in||s.out)?`<hr><div class="sec">Кирим / чиқим графиги</div>${barSVG(d.series,true)}<div class="m">■ кирим &nbsp; □ чиқим (сўм)</div>`:''}
 ${d.debtors.length?`<hr><div class="sec">Қарздорлар (${d.debtors.length})</div>`+d.debtors.slice(0,10).map(r=>L(esc(String(r.c.tenant).slice(0,22)),num(r.s.debt))).join('')+L('Жами қарз',num(d.debtors.reduce((s,r)=>s+r.s.debt,0))):''}
 <hr class="d"><div class="sign"><span>Кассир: ________</span>${stampSVG(70)}</div><div class="ctr m" style="margin-top:6px">Раҳмат! · ${esc(brandName())}</div>`;
}
function a4HTML(title,from,to,d){
 const rows=a=>a.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${num(v)} сўм</td></tr>`).join('')||'<tr><td colspan="2" class="m">Маълумот йўқ</td></tr>';
 const opsT=d.O.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,60).map(o=>`<tr><td>${dmy(o.date)}</td><td>${esc(o.type)}${o.note?' · '+esc(o.note):''}</td><td>${esc(D.contracts[o.contract]?.tenant||D.rentals[o.rental]?.tenant||'')}</td><td>${o.kind==='in'?'+':'−'}${num(o.amount)}</td></tr>`).join('');
 return `<div style="display:flex;justify-content:space-between;align-items:center;gap:14px"><div><h3 style="text-align:left;font-size:24px;margin:0">${esc(brandName())}</h3><div class="m" style="font-size:13px">${esc(title)} · ${periodText(from,to)}</div><div class="m">Чоп этилди: ${stamp()}</div></div>${stampSVG(110)}</div>
 <div class="kpi"><div>Кирим<b style="color:#138a5b">${num(d.tin)}</b></div><div>Чиқим<b style="color:#c9363e">${num(d.tout)}</b></div><div>Соф фойда<b>${num(d.tin-d.tout)}</b></div></div>
 ${d.days>1?`<h4>Кирим ва чиқим динамикаси</h4>${barSVG(d.series,false)}<div class="m"><span style="color:#138a5b">■</span> кирим &nbsp; <span style="color:#c9363e">■</span> чиқим (сўм)</div>`:''}
 <div class="cols"><div><h4>Кирим турлари</h4>${donutHTML(d.byIn,false)}<table>${rows(d.byIn)}</table></div><div><h4>Чиқим турлари</h4>${donutHTML(d.byOut,false)}<table>${rows(d.byOut)}</table></div></div>
 ${d.byWhere.length?`<h4>Объект / авто бўйича кирим</h4><table>${rows(d.byWhere.slice(0,12))}</table>`:''}
 ${d.debtors.length?`<h4>Қарздорлар (${d.debtors.length})</h4><table>${d.debtors.slice(0,20).map(r=>`<tr><td>${esc(r.c.tenant)} · ${esc(D.properties[r.c.property]?.name||'')}</td><td>${num(r.s.debt)} сўм · ${r.s.days} кун</td></tr>`).join('')}</table>`:''}
 <h4>Операциялар (${d.O.length})</h4><table><tr><th>Сана</th><th>Тури</th><th>Ким</th><th>Сумма</th></tr>${opsT||'<tr><td colspan="4" class="m">Операция йўқ</td></tr>'}</table>
 <div class="sign"><span>Раҳбар: ______________</span><span>Кассир: ______________</span></div>`;
}

// ---- Тўлиқ экран ва чоп этиш ----
function repEnsure(){
 let ov=document.getElementById('repov');if(ov)return ov;
 const st=document.createElement('style');st.textContent=REPCSS+`
 #repov{position:fixed;inset:0;z-index:90;background:#e4e9f2;overflow:auto;-webkit-overflow-scrolling:touch}#repov[hidden]{display:none}
 .rp-bar{position:sticky;top:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px;background:#ffffffee;backdrop-filter:blur(8px);border-bottom:1px solid #d5dbe8}
 .rp-bar button{background:#122a54;color:#fff;border:0;font-weight:700;padding:0 16px;min-height:44px}.rp-bar button.alt{background:#fff;color:#122a54;border:1px solid #b9c4da}
 #repov .rp-sheet{margin:16px auto 40px;box-shadow:0 12px 40px #0b1b3b33}
 html.repopen body{overflow:hidden}
 @media print{html.repopen body>*:not(#repov){display:none!important}html.repopen body{overflow:visible}#repov{position:static;background:#fff;overflow:visible}.rp-bar{display:none!important}#repov .rp-sheet{margin:0;box-shadow:none}}`;
 document.head.append(st);
 ov=document.createElement('div');ov.id='repov';ov.hidden=true;
 ov.innerHTML='<div class="rp-bar"><button type="button" data-rp="print">🖨 Чоп этиш</button><button type="button" class="alt" data-rp="mode"></button><button type="button" class="alt" data-rp="file">⬇ Файл (HTML)</button><button type="button" class="alt" data-rp="close">✕ Ёпиш</button></div><div id="repdoc" class="rp-sheet"></div>';
 document.body.append(ov);return ov;
}
function repShow(){
 const ov=repEnsure(),doc=ov.querySelector('#repdoc');
 doc.className='rp-sheet '+repMode;doc.innerHTML=repHTML[repMode];
 ov.querySelector('[data-rp=mode]').textContent=repMode==='rcpt'?'📄 A4 кўриниш':'🧾 Чек (80 мм)';
}
function openReport(k){
 const[from,to,title]=repRange(k),d=repData(from,to);
 repKind=k;repTitle=title;repHTML={rcpt:receiptHTML(title,from,to,d),a4:a4HTML(title,from,to,d)};repMode='rcpt';
 const ov=repEnsure();ov.hidden=false;document.documentElement.classList.add('repopen');repShow();ov.scrollTop=0;
}
function repPrint(){
 let st=document.getElementById('pgstyle');if(!st){st=document.createElement('style');st.id='pgstyle';document.head.append(st)}
 st.textContent=repMode==='rcpt'?'@page{size:80mm auto;margin:0}':'@page{size:A4;margin:10mm}';
 if(document.documentElement.classList.contains('tg'))return repFile();
 window.print();
}
async function repFile(){
 try{
  const dl=await window.claude?.use('downloads');if(!dl)throw 0;
  const page=repMode==='rcpt'?'@page{size:80mm auto;margin:0}':'@page{size:A4;margin:10mm}';
  const html=`<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(repTitle)}</title><style>:root{--g:#138a5b;--r:#c9363e}body{margin:0;background:#fff}${REPCSS}${page}@media screen{.rp-sheet{margin:12px auto}}</style></head><body><div class="rp-sheet ${repMode}">${repHTML[repMode]}</div><script>setTimeout(function(){print()},500)<\/script></body></html>`;
  await dl.save({filename:`hisobot-${repKind}-${today}.html`,data:html});
  msg('Файл тайёр. Очилган саҳифадан чоп этинг (Telegram’да браузерда очилади).',true);
 }catch{msg('Файлни сақлаб бўлмади.')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-rep],[data-rp]');if(!b)return;
 if(b.dataset.rep){openReport(b.dataset.rep);return}
 const a=b.dataset.rp;
 if(a==='close'){const ov=document.getElementById('repov');if(ov)ov.hidden=true;document.documentElement.classList.remove('repopen')}
 else if(a==='mode'){repMode=repMode==='rcpt'?'a4':'rcpt';repShow()}
 else if(a==='print')repPrint();
 else if(a==='file')repFile();
});
addEventListener('keydown',e=>{if(e.key==='Escape'){const ov=document.getElementById('repov');if(ov&&!ov.hidden){ov.hidden=true;document.documentElement.classList.remove('repopen')}}});

// Ҳисоботлар саҳифасидаги график (танланган давр бўйича)
function repCharts(){
 const[from,to]=repRange('c'),d=repData(from,to);
 if(!d.O.length)return '';
 return card('График ('+periodText(from,to)+')',(d.days>1?barSVG(d.series,false)+'<small><span class="g">■</span> кирим &nbsp; <span class="r">■</span> чиқим</small>':'')+'<h2 style="margin-top:12px">Кирим турлари</h2>'+donutHTML(d.byIn,false)+'<h2 style="margin-top:12px">Чиқим турлари</h2>'+donutHTML(d.byOut,false));
}
