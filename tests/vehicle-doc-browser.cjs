// Exercise the actual file-selection handler in both built pages using synthetic OCR only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch();let n=0;try{
 for(const [file,off] of [['index.html',false],['index.html',true],['legacy.html',false]]){
  const ctx=await browser.newContext({viewport:{width:360,height:780},serviceWorkers:'block'}),p=await ctx.newPage();
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test')return r.abort();
   if(u.pathname==='/mrz.js'&&(u.search==='?v391'||u.search==='?v403'))return r.fulfill({contentType:'application/javascript',body:'export async function remoteText(file,z,limit,rot){return rot===90?"01 A 777 AA BYD SONG PLUS YILI 2023 AAF 0000077":""}'});
   if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();
   return r.fulfill({path:f});
  });
  await p.goto('http://rental.test/'+file+(off?'?react=0':''));
  await p.waitForFunction(()=>window.RPR?.vehicleDocument);
  await p.evaluate(()=>{let a=RPR.vehicleDocument;window.__typedCalls=0;RPR.vehicleDocument={...a,parseVehicleDoc(v){window.__typedCalls++;return a.parseVehicleDoc(v)}};
   const f=document.createElement('form');f.id='test-document-upload';f.innerHTML='<input type="file" data-vscan><input name="name"><input name="plate"><input name="year"><input name="vin"><input name="techpass">';document.body.append(f);
  });
  await p.locator('#test-document-upload input[type=file]').setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:Buffer.from('synthetic document not a real image')});
  await p.waitForFunction(()=>document.querySelector('#test-document-upload input[name=plate]').value==='01 A 777 AA',null,{timeout:5000}).catch(async e=>{console.log(file,off,await p.evaluate(()=>({calls:window.__typedCalls,plate:document.querySelector('#test-document-upload input[name=plate]').value,body:document.body.innerText.slice(-600)})));throw e;});
  const data=await p.evaluate(()=>{const f=document.querySelector('#test-document-upload');return {plate:f.elements.plate.value,name:f.elements.name.value,tech:f.elements.techpass.value,year:f.elements.year.value,calls:window.__typedCalls}});
  assert.deepEqual(data,{plate:'01 A 777 AA',name:'Byd Song Plus',tech:'AAF 0000077',year:'2023',calls:off?0:2});n+=5;
  await ctx.close();
 }
 console.log(n+' app/website document scan assertions passed (synthetic OCR)');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
