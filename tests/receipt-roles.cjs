// A6. Browser with local assets and a synthetic DB; no outbound requests.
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
  await p.goto('http://rental.test/index.html');
  const result=await p.evaluate(async()=>{
    D.investors={i:{name:'Demo'}};
    D.payouts={};
    const r={id:'demo',contract_id:'payout:i',status:'pending',amount:300000};
    INVR=[r];INVBOT=false;
    let calls=0;
    window.RPDB={sb:{rpc:async()=>{calls++;return {error:{message:'Test'}}}}};
    const actions=()=>{const box=document.createElement('div');box.innerHTML=invRow(r);return [...box.querySelectorAll('button')].map(x=>Object.keys(x.dataset)[0])};
    INVAUTO={owner:true,receipt_approver:false};
    const owner=actions();await invDecide(r.id,'ok');
    INVAUTO=null;
    const unknown=actions();await invDecide(r.id,'no');
    INVAUTO={owner:false,receipt_approver:true};
    const reviewer=actions();
    r.status='approved';
    return {owner,unknown,reviewer,closed:actions(),calls};
  });
  assert.deepEqual(result,{owner:['rcpt'],unknown:['rcpt'],reviewer:['rcpt','invok','invno'],closed:['rcpt'],calls:0});
  assert.deepEqual(errors,[]);
  console.log('A6 browser OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
