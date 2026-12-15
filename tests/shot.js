// Дизайнни кўриш учун расм олиш (сохта маълумот билан): node tests/shot.js home vehicles ...
// Расмлар shots/ папкасига, ёруғ ва қоронғи режимда, телефон эни 390px.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;fs.mkdirSync(path.join(ROOT,'shots'),{recursive:true});
 const b=await chromium.launch();
 for(const theme of ['light','dark']){const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme:theme});
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  for(const a of process.argv.slice(2)){const [page,vsel]=a.split(':');
   await p.evaluate(([DATA,pg,vs,theme])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');ready=true;doc='';sel='';dsel='';vsel='';edit=null;fix='';q='';armed='';page=pg;if(vs)vsel=vs;render()},[DATA,page,vsel||'',theme]);
   await p.waitForTimeout(600);await p.screenshot({path:path.join(ROOT,'shots',`${a.replace(':','-')}-${theme}.png`),fullPage:true});}
  await p.close();}
 await b.close();srv.close();console.log('ok',fs.readdirSync(path.join(ROOT,'shots')).join(' '));})();
