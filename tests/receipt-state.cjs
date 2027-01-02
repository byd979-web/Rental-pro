// A5. Browser with local assets and a synthetic DB; no outbound requests.
const assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs');
const { chromium } = require('playwright');
const root = path.resolve(__dirname,'..');
(async()=>{
 const b=await chromium.launch();
 try {
  const p=await b.newPage({viewport:{width:390,height:980},serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
    return u.origin==='http://rental.test' && file.startsWith(root+path.sep) && fs.statSync(file,{throwIfNoEntry:false})?.isFile()
      ?r.fulfill({path:file}):r.abort();
  });
  const mode=process.env.RP_RECEIPT_MODE||'index.html';
  await p.goto('http://rental.test/'+mode);
  await p.waitForFunction(()=>!!window.RPR?.receiptNotification);
  await p.evaluate(()=>{
    const N=RPR.receiptNotification;window.noticeCalls={info:0,merge:0};RPR.receiptNotification={...N,receiptInfo(...v){noticeCalls.info++;return N.receiptInfo(...v)},mergeNotices(...v){noticeCalls.merge++;return N.mergeNotices(...v)}};
    document.documentElement.classList.add('authed');
    document.documentElement.dataset.theme='light';
    document.getElementById('msg').textContent='';
    for(const key in D) D[key]={};
    D.vehicles.v={name:'BYD Song Plus',plate:'01 V 260 ED',status:'Ижарада'};
    D.drivers.d={name:'Синов'};
    D.rentals.r={from:today,daily:420000,offDays:0,vehicle:'v',driver:'d',tenant:'Синов'};
    D.ops.rc_b={kind:'in',rental:'r',vehicle:'v',amount:150000,date:today,type:'Автомобиль ижараси'};
    PROF={me:'demo',owner:true,list:[{tg_id:'demo',name:'Синовчи'}]};
    ready=true;page='vehicles';vsel='v';render();
    window.newSchema=true;window.actorReads=0;D.properties.h={name:'Синов уйи'};const item={contract_id:'r:r',created_at:'2026-12-28T19:00:00Z',amount:150000};
    const done={...item,decided_at:'2026-12-28T19:05:00Z'};
    window.items=[{...item,id:'a',status:'pending'},{...done,decided_by:'demo',id:'b',status:'approved'},
      {...done,id:'c',status:'rejected'},{...done,id:'d',status:'approved',contract_id:'apt:h',amount:500000}];
    window.RPDB={uid:'demo',sb:{
     channel:()=>({on:(type,q,fn)=>{window.refreshTest=fn;return {subscribe(){}}}}),
     from:()=>({select:fields=>({order(){return this},in(){return this},
      limit:()=>window.failed?{error:{code:'offline'}}:fields.includes('decided_by')&&(++window.actorReads)&&!window.newSchema?{error:{code:'42703'}}:{data:items.map(r=>fields.includes('decided_by')?r:{...r,decided_by:null})},
      range:()=>({data:items.filter(r=>['pending','error'].includes(r.status))})})})
    }};
    document.dispatchEvent(new Event('rp-authed'));
  });
  await p.waitForFunction(()=>document.querySelectorAll('#rcl .it').length===4,null,{timeout:4500});
  await p.evaluate(()=>ncShowReceipts());
  const row=i=>p.locator('#rcl .it').nth(i).innerText();
  assert.match(await row(0),/Муҳаммадали тасдиғини кутмоқда/);
  assert.match(await row(1),/Қисман тўланди/);
  assert.match(await row(1),/260 ED/);
  assert.match(await row(1),/29.12.2026.*00:05/);
  assert.match(await row(2),/Чек рад этилди/);
  assert.match(await row(3),/Тўлов тасдиқланди/);
  assert.equal(await p.evaluate(()=>ncReceipts.length),1);
  if(process.env.A5_SHOTS)await p.screenshot({path:process.env.A5_SHOTS+'/Rental-Pro-A5.png'});
  await p.evaluate(async()=>{
   window.newSchema=true;items[1].decided_by='demo';D.ops.rc_b.amount=420000;
   items[0].status='error';items[2].decided_by='missing';items[2].provider='<img src=x>';
   await refreshTest();
  });
  assert.match(await row(0),/Сақланмаган/);
  assert.match(await row(1),/Синовчи/);
  assert.doesNotMatch(await row(1),/Қисман/);
  assert.doesNotMatch(await row(2),/missing|Синовчи/);
  assert.equal(await p.locator('#rcl img').count(),0);
  await p.evaluate(async()=>{window.newSchema=false;await refreshTest();await refreshTest()});
  assert.match(await row(1),/Ходим кўрсатилмаган/);
  assert.equal(await p.evaluate(()=>actorReads),3);
  await p.evaluate(async()=>{window.failed=true;await refreshTest()});
  assert.match(await p.locator('#rcl').innerText(),/янгиланмади/);
  assert.equal(await p.locator('#rcl .it').count(),4);
  const calls=await p.evaluate(()=>noticeCalls);
  assert.ok(mode.includes('react=0')?calls.info===0&&calls.merge===0:calls.info>0&&calls.merge>0);
  assert.deepEqual(errors,[]);
  console.log('A5 OK');
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
