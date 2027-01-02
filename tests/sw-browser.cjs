// Exercise the actual classic worker in Chromium on a synthetic local server.
// No real app data, Supabase, Telegram, writes or external network.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const src=fs.readFileSync(process.env.RP_SW_SOURCE||path.resolve(__dirname,'../sw.js'),'utf8');
const version=src.match(/const V\s*=\s*['"](rp-v\d+)['"]/)[1];
const script='report.js?v'+version.slice(4);
let rev=1,requests=[],checks=0,offline=false;
const srv=http.createServer((req,res)=>{
 const p=req.url;requests.push([req.method,p]);
 if(offline){req.socket.destroy();return}
 res.setHeader('Cache-Control','no-store');
 if(p==='/app/sw.js'){res.setHeader('Content-Type','application/javascript');return res.end(src)}
 if(p==='/app/'||p==='/app/index.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><title>Synthetic '+rev+'</title><p>Synthetic '+rev+'</p>')}
 if(p.endsWith('mcp-auth.html')||p.endsWith('other.html')){res.setHeader('Content-Type','text/html');return res.end('<title>Other page</title>not shell')}
 if(p.startsWith('/app/missing')){res.statusCode=404;return res.end('missing')}
 res.end('asset '+rev+':'+p);
});
const ok=(val,msg)=>{assert(val,msg);checks++;console.log('OK '+msg)};
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port+'/app/';
 const br=await chromium.launch();try{
 const ctx=await br.newContext({serviceWorkers:'allow'}),p=await ctx.newPage();
 await p.goto(base);
 await p.evaluate(async()=>{await caches.open('rp-synthetic-old');await caches.open('foreign-app');await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const keys=await p.evaluate(()=>caches.keys());ok(keys.includes(version)&&keys.includes('foreign-app')&&!keys.includes('rp-synthetic-old'),'activation removes only old Rental Pro cache');
 const cached=(url)=>p.evaluate(async u=>{let r=await caches.match(u);return r&&await r.text()},url);
 ok((await cached('index.html')).includes('Synthetic 1'),'shell installed');
 const docs=Number(version.slice(4))>=403?['mrz.js?v391','mrz.js?v403','vdoc.js?v391','vdoc.js?v403']:[];
 if(Number(version.slice(4))>=404)docs.push('lock.js?v138','lock.js?v404');
 if(Number(version.slice(4))>=405)docs.push('pdf.js?v405');
 if(Number(version.slice(4))>=406)docs.push('xl.js?v406');
 for(const asset of [script,...docs,'pdf.js?v233','pdf.js?v396','xl.js?v138','xl.js?v397','vendor/supabase.js'])ok((await cached(asset)).includes('asset 1:'),'cached '+asset);
 const read=(url,method='GET')=>p.evaluate(async([u,m])=>{try{const r=await fetch(u,{method:m});return {ok:r.ok,text:await r.text()}}catch{return {ok:false}}},[url,method]);
 rev=2;
 ok((await read(script)).text.includes('asset 1:'),'cached script immediately available');
 await p.waitForFunction(async u=>(await (await caches.match(u)).text()).includes('asset 2:'),script);
 ok((await read(script)).text.includes('asset 2:'),'updated script on next request');
 requests=[];ok((await read('vendor/supabase.js')).text.includes('asset 1:')&&!requests.some(x=>x[1].includes('vendor/supabase.js')),'vendor uses cache without network');
 ok((await read('mcp-auth.html')).text.includes('not shell')&&!(await cached('mcp-auth.html')),'auth page never cached');
 ok((await read('new-post','POST')).ok&&!(await cached('new-post')),'POST not cached');
 ok(!(await read('missing')).ok&&!(await cached('missing')),'404 not cached');
 await p.goto(base+'other.html');ok((await p.title())==='Other page','unrelated navigation not replaced by shell');
 ok((await cached('index.html')).includes('Synthetic 1'),'unrelated navigation cannot overwrite shell');
 await p.goto(base+'index.html');await p.waitForFunction(async()=> (await (await caches.match('index.html')).text()).includes('Synthetic 2'));
 ok((await cached('index.html')).includes('Synthetic 2'),'updated shell cached after navigation');
 offline=true;await ctx.setOffline(true);
 await p.reload();ok((await p.title())==='Synthetic 2','actual offline navigation opens latest shell');
 ok((await read(script)).text.includes('asset 2:'),'actual offline latest script');
 for(const asset of docs)ok((await read(asset)).ok,'offline '+asset);
 ok(!(await read('not-in-cache')).ok,'offline missing asset returns error');
 await ctx.close();
 }finally{await br.close();srv.close()}
 console.log(checks+' real Chromium service worker assertions');
})().catch(e=>{console.error(e);srv.close();process.exit(1)});
