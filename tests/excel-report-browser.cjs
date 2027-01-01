// Isolated browser test: real ExcelJS synthetic workbook, mock SheetJS CDN response,
// no real upload, download, account or database.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const excelPath=process.env.RP_EXCELJS_BROWSER||require.resolve('exceljs/dist/exceljs.min.js');
(async()=>{const b=await chromium.launch();let n=0;try{
 for(const [file,off] of [['index.html',false],['index.html',true],['legacy.html',false]]){
  const ctx=await b.newContext({viewport:{width:390,height:780},serviceWorkers:'block'}),p=await ctx.newPage();let xl=0,sheet=0;
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.href==='https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs'){sheet++;return r.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:`export function read(){return {SheetNames:['data_ops'],Sheets:{data_ops:[{id:'example',amount:12345,kind:'in',note:'Synthetic only'}]}}} export const utils={sheet_to_json:r=>r};`})}
   if(u.pathname==='/xl.js')xl++;
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f});});
  await p.goto('http://rental.test/'+file+(off?'?react=0':''));await p.waitForFunction(()=>!!window.RPR?.excelReport);
  assert.equal(xl,0);assert.equal(sheet,0);n+=2;
  await p.addScriptTag({path:excelPath});
  const result=await p.evaluate(async()=>{
   for(const key in D)D[key]={};
   D.ops.o={kind:'in',type:'Test',amount:300000,date:today,note:'Synthetic only'};
   const H=RPR.excelReport;let typed=0;
   RPR.excelReport={createExcelReportHelpers(...v){typed++;return H.createExcelReportHelpers(...v)}};
   let saved;
   Object.defineProperty(window,'claude',{configurable:true,value:{use:async key=> key==='downloads'?{save:async d=>{saved=d;return{bot:false}}}:null}});
   const [m,m2]=await Promise.all([loadExcelModule(),loadExcelModule()]);
   // Actual export entry point, but the download bridge only captures synthetic bytes in memory.
   await exportXlsx();
   const book=new ExcelJS.Workbook();await book.xlsx.load(saved.data);
   const ws=book.getWorksheet('data_ops'),head=ws.getRow(1).values.slice(1),row=ws.getRow(2).values.slice(1);
   const changes=await readXlsx(new Blob(['synthetic only']),false);
   return {typed,same:m===m2,filename:saved.filename,zip:[...saved.data.slice(0,2)],hidden:ws.state,
    row:Object.fromEntries(head.map((k,i)=>[k,row[i]])),changes,unchanged:D.ops.o.amount,example:D.ops.example===undefined};
  });
  assert.equal(xl,1);assert.equal(sheet,1);assert.equal(result.same,true);assert.equal(result.typed,off?0:1);
  assert.match(result.filename,/rent-manzul-.*\.xlsx/);assert.deepEqual(result.zip,[80,75]);assert.equal(result.hidden,'hidden');
  assert.equal(result.row.amount,300000);assert.equal(result.row.note,'Synthetic only');assert.equal(result.row.id,'o');
  assert.deepEqual(result.changes,[['ops','example',{amount:12345,kind:'in',note:'Synthetic only'}]]);assert.equal(result.unchanged,300000);assert.equal(result.example,true);assert.deepEqual(errors,[]);n+=14;
  await ctx.close();
 }
 console.log(n+' synthetic workbook export and read-preview browser assertions passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
