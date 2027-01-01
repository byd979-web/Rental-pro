// Synthetic canvas stream; actual camera UI and file capture (no device camera or network).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();let n=0;try{
 for(const [file,off,width,height] of [['index.html',false,360,780],['index.html',true,412,915],['legacy.html',false,780,360]]){
  const ctx=await b.newContext({viewport:{width,height},serviceWorkers:'block'}),p=await ctx.newPage();
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f});});
  await p.goto('http://rental.test/'+file+(off?'?react=0':''));await p.waitForFunction(()=>!!window.RPR?.cameraGeometry&&!!window.RPCam);
  await p.evaluate(()=>{const a=RPR.cameraGeometry;
    window.__cam={calls:{frame:0,crop:0,steps:0},stopped:[],fail:false};
    RPR.cameraGeometry={cameraFrame(...v){__cam.calls.frame++;return a.cameraFrame(...v)},cameraCrop(...v){__cam.calls.crop++;return a.cameraCrop(...v)},cameraSteps(...v){__cam.calls.steps++;return a.cameraSteps(...v)}};
    Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{if(__cam.fail)throw Error('synthetic denied');const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');x.fillStyle='#123456';x.fillRect(0,0,640,480);const s=c.captureStream(15);__cam.stopped.push(s);setTimeout(()=>x.fillRect(0,0,640,480),50);return s}}});
    window.__result=null;RPCam.shoot([{t:'Test front',r:1.42},{t:'Test back',r:1.42}]).then(v=>__result=v);
  });
  await p.waitForFunction(()=>document.querySelector('#camov video')?.videoWidth===640);
  assert.match(await p.locator('#cti').textContent(),/1\/2 · Test front/);assert.equal(await p.locator('#ck').isVisible(),false);n+=2;
  await p.locator('#cs').click();await p.waitForFunction(()=>document.querySelector('#cti')?.textContent.includes('2/2'));
  assert.equal(await p.locator('#ck').isVisible(),true);n++;
  await p.locator('#cs').click();await p.waitForFunction(()=>Array.isArray(__result));
  const result=await p.evaluate(async()=>({files:await Promise.all(__result.map(async f=>{let x=await createImageBitmap(f);return [f.type,x.width,x.height,f.size>0]})),calls:__cam.calls,stopped:__cam.stopped.every(s=>s.getTracks().every(t=>t.readyState==='ended'))}));
  assert.equal(result.files.length,2);assert.ok(result.files.every(f=>f[0]==='image/jpeg'&&f[1]>0&&f[2]>0&&f[3]));assert.deepEqual(result.files[0],result.files[1]);assert.equal(result.calls.crop,off?0:2);assert.ok(off?result.calls.frame===0:result.calls.frame>=4);assert.ok(result.stopped);n+=6;
  await p.evaluate(()=>{window.__result='pending';RPCam.shoot([{t:'Cancel',r:0}]).then(v=>__result=v)});
  await p.locator('#cx').click();await p.waitForFunction(()=>__result===null);assert.equal(await p.locator('#camov').count(),0);n++;
  await p.evaluate(()=>{__cam.fail=true;RPCam.shoot([{t:'Denied',r:0}]).then(v=>__result=v)});
  await p.waitForFunction(()=>__result?.err);assert.equal(await p.locator('#camov').count(),0);n++;
  await ctx.close();
 }
 console.log(n+' synthetic camera browser assertions passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
