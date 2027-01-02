// Local-only browser test: actual PDF module loading and DOM page composition.
// Canvas/PDF writer replaced by deterministic synthetic stubs; no file upload/download or GPS.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();let n=0;try{
 let original;
 for(const [file,off] of [['index.html',false],['index.html',true],['legacy.html',false]]){
  const ctx=await b.newContext({viewport:{width:390,height:780},serviceWorkers:'block'}),p=await ctx.newPage();let requested=0;
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.pathname==='/pdf.js')requested++;
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f});});
  await p.goto('http://rental.test/'+file+(off?'?react=0':''));await p.waitForFunction(()=>!!window.RPR?.pdfReport);
  assert.equal(requested,0);n++;
  const got=await p.evaluate(async()=>{
   const R=RPR.pdfReport;let typed=0;
   RPR.pdfReport={pages(d){typed++;return R.pages(d)}};
   const html=[],calls=[],progress=[];
   window.html2canvas=async(el)=>{html.push(el.innerHTML);return {toDataURL:()=> 'data:image/jpeg;base64,TEST'}};
   window.jspdf={jsPDF:class{constructor(opts){calls.push(['new',opts.format])}addPage(...v){calls.push(['page',...v])}addImage(...v){calls.push(['image',...v])}output(){return new Uint8Array([37,80,68,70]).buffer}}};
   const [m,m2]=await Promise.all([loadPdfModule(),loadPdfModule()]);
   const d={from:'2027-01-01',to:'2027-01-02',days:['2027-01-01','2027-01-02'],today:'2027-01-02',rate:12345,props:1,vehicles:[],debts:[{who:'Synthetic <tenant>',what:'Test home',amt:13.21,u:1,days:2}],fines:[],alerts:[]};
   const bytes=await m.makePdf(d,(i,t)=>progress.push([i,t]));
   const contract=await m.htmlPdf([{title:'Synthetic contract',sub:'Test',body:'<p>Test content</p>'}],d.today);
   return {typed,html,calls,progress,bytes:[...bytes],contract:[...contract],same:m===m2,frames:document.querySelectorAll('iframe').length};
  });
  assert.equal(requested,1);assert.equal(got.same,true);assert.equal(got.typed,off?0:1);assert.equal(got.html.length,3);
  assert.deepEqual(got.progress,[[1,2],[2,2]]);assert.deepEqual(got.bytes,[37,80,68,70]);assert.deepEqual(got.contract,[37,80,68,70]);
  assert.match(got.html[1],/13,21/);assert.ok(got.html[1].includes('Synthetic &lt;tenant&gt;')||got.html[1].includes('Synthetic &#60;tenant&#62;'));
  assert.match(got.html[2],/Synthetic contract/);assert.equal(got.frames,0);assert.deepEqual(errors,[]);n+=12;
  if(!original)original={html:got.html,calls:got.calls};else assert.deepEqual({html:got.html,calls:got.calls},original);n++;
  await ctx.close();
 }
 console.log(n+' synthetic PDF module/browser assertions passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
