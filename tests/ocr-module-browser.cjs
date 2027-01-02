// Real browser native OCR modules, synthetic canvas image and mocked OCR network/worker only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(process.env.RP_OCR_ROOT||path.join(__dirname,'..'));
const ver=process.env.RP_OCR_VERSION||'403';
(async()=>{const b=await chromium.launch();let n=0;const ok=(a,b,m)=>{assert.deepEqual(a,b,m);n++};
try{const p=await b.newPage();const requests=[];let replies=[];
await p.route('**/*',async r=>{
 const u=new URL(r.request().url());
 if(u.origin!=='http://rental.test')return r.abort();
 if(u.pathname==='/'){return r.fulfill({contentType:'text/html',body:'<!doctype html><title>synthetic OCR</title>'})}
 if(u.pathname==='/scan/functions/v1/rp-scan'){
   const req=r.request();const body=req.postDataJSON();requests.push({method:req.method(),authorization:req.headers().authorization,apikey:req.headers().apikey,image:typeof body.image==='string'&&body.image.length>100});
   const answer=replies.shift();if(answer===undefined)return r.fulfill({status:500,body:'synthetic unavailable'});
   return r.fulfill({json:{text:answer}});
 }
 const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();
 return r.fulfill({path:f,contentType:'application/javascript'});
});
await p.goto('http://rental.test/');
const pass='P<UZBTEST<<SAMPLE<<<<<<<<<<<<<<<<<<<<<<<<<<<\nAA00000010UZB9001011M3401013<<<<<<<<<<<<<<<<';
await p.evaluate(async ver=>{
 window.om=await import('/mrz.js?v'+ver);window.vm=await import('/vdoc.js?v'+ver);
 window.RP_CONFIG={url:'http://rental.test/scan',key:'SYNTHETIC_KEY'};
 window.RPDB={sb:{auth:{getSession:async()=>({data:{session:{access_token:'SYNTHETIC_TOKEN'}}})}}};
 const c=document.createElement('canvas');c.width=48;c.height=36;c.getContext('2d').fillRect(0,0,48,36);
 window.blob=await new Promise(r=>c.toBlob(r,'image/png'));
},ver);
ok(await p.evaluate(()=>[typeof RPIdentityDoc.scanDocument,typeof RPVehicleDoc.scanVehicleDoc]),['function','function'],'native module globals');
replies=[pass];let v=await p.evaluate(()=>om.scanDocument(blob));ok(v.number,'AA 0000001','remote passport');ok(v.surname,'TEST','remote name');
ok(requests.length,1,'single successful remote');ok(requests[0],{method:'POST',authorization:'Bearer SYNTHETIC_TOKEN',apikey:'SYNTHETIC_KEY',image:true},'synthetic transport contract');
replies=['','01 A 777 AA BYD SONG PLUS YILI 2023 AAF 0000077'];v=await p.evaluate(()=>vm.scanVehicleDoc(blob));ok(v.plate,'01 A 777 AA','vehicle retry matches');ok(v.techpass,'AAF 0000077','vehicle document number');ok(requests.length,3,'vehicle remote retry');
replies=['plain synthetic text'];ok(await p.evaluate(()=>om.remoteText(blob,0,100,270)),'plain synthetic text','direct remote OCR');
await p.evaluate(()=>{window.RPDB.sb.auth.getSession=async()=>({data:{session:null}})});
ok(await p.evaluate(()=>om.remoteText(blob)),null,'no session returns null');ok(requests.length,4,'no unauthorized call');
await p.evaluate(pass=>{
 window.__progress=[];window.__workerCalls={create:0,params:0,recognize:0};
 window.Tesseract={createWorker:async(_lang,_mode,opts)=>{__workerCalls.create++;opts.logger({status:'synthetic',progress:.5});return {setParameters:async()=>{__workerCalls.params++},recognize:async c=>{__workerCalls.recognize++;return {data:{text:pass}}}}}};
},pass);
v=await p.evaluate(()=>om.scanDocument(blob,(s,v)=>__progress.push([s,v])));
ok(v.number,'AA 0000001','local fallback on missing session');ok(await p.evaluate(()=>__progress),[['synthetic',.5]],'progress callback');
ok(await p.evaluate(()=>__workerCalls),{create:1,params:1,recognize:1},'local worker initialized once');
v=await p.evaluate(()=>om.scanDocument(blob));ok(v.number,'AA 0000001','local worker reuse');ok(await p.evaluate(()=>__workerCalls),{create:1,params:1,recognize:2},'local worker reused');
await p.evaluate(()=>{window.RPDB.sb.auth.getSession=async()=>({data:{session:{access_token:'SYNTHETIC_TOKEN'}}})});
replies=[];ok(await p.evaluate(()=>om.remoteText(blob)),null,'remote failure');v=await p.evaluate(()=>om.scanDocument(blob));ok(v.number,'AA 0000001','local recovery after remote failure');
ok(await p.evaluate(()=>vm.scanVehicleDoc(blob).then(()=>false,e=>e.message.includes('Сервер'))),true,'vehicle reports server failure');
console.log(n+' synthetic native OCR transport / retry / fallback assertions passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
