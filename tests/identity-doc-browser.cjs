// Actual driver-document file input + remote parser with synthetic image and OCR; no network or real identity data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();let n=0;try{
 for(const [file,off] of [['index.html',false],['index.html',true],['legacy.html',false]]){
  const ctx=await b.newContext({viewport:{width:360,height:780},serviceWorkers:'block'}),p=await ctx.newPage();let requests=0;
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.pathname.endsWith('/functions/v1/rp-scan')){requests++;return r.fulfill({json:{text:'P<UZBTEST<<SAMPLE<<<<<<<<<<<<<<<<<<<<<<<<<<<\nAA00000010UZB9001011M3401013<<<<<<<<<<<<<<<<'}})}
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();
   return r.fulfill({path:f});
  });
  await p.goto('http://rental.test/'+file+(off?'?react=0':''));
  await p.waitForFunction(()=>!!window.RPR?.identityDocument);
  const png=await p.evaluate(()=>{const a=RPR.identityDocument;window.__typedCalls=0;RPR.identityDocument={...a,parseMRZ(v){window.__typedCalls++;return a.parseMRZ(v)}};
    window.RPDB={sb:{auth:{getSession:async()=>({data:{session:{access_token:'SYNTHETIC_ONLY'}}})}}};
    const f=document.createElement('form');f.id='test-identity-upload';f.innerHTML='<input type=file data-scan><input name=name value="Existing Name"><input name=tenant><input name=passport><input name=birth><input name=pinfl>';document.body.append(f);
    const c=document.createElement('canvas');c.width=c.height=20;c.getContext('2d').fillRect(0,0,20,20);return c.toDataURL().split(',')[1];
  });
  await p.locator('#test-identity-upload input[type=file]').setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await p.waitForFunction(()=>document.querySelector('#test-identity-upload input[name=passport]').value==='AA 0000001',null,{timeout:8000});
  const data=await p.evaluate(()=>{const f=document.querySelector('#test-identity-upload');return {name:f.elements.name.value,tenant:f.elements.tenant.value,passport:f.elements.passport.value,birth:f.elements.birth.value,pinfl:f.elements.pinfl.value,calls:window.__typedCalls}});
  assert.deepEqual(data,{name:'Existing Name',tenant:'Test Sample',passport:'AA 0000001',birth:'1990-01-01',pinfl:'',calls:off?0:1});assert.equal(requests,1);n+=7;
  await ctx.close();
 }
 console.log(n+' synthetic identity file-selection checks passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
