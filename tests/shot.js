// Дизайнни кўриш учун расм олиш (сохта маълумот билан): node tests/shot.js home vehicles ...
// Расмлар shots/ папкасига, ёруғ ва қоронғи режимда, телефон эни 390px.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const RAW=require('./fixture.js');
// Расмга ҳақиқий исм, рақам ва ҳужжат тушмасин: ҳаммаси ўйлаб топилган қийматларга алмаштирилади
const DATA=(()=>{const D=JSON.parse(JSON.stringify(RAW)),FN=['Ali Valiyev','Sardor Karimov','Jasur Toshev','Bobur Aliyev','Dilshod Sobirov','Akmal Rahimov','Nodir Usmonov','Laylo Saidova','Malika Yusupova','Rustam Nazarov','Otabek Ergashev','Kamol Hasanov'],M={};let n=0,k=0;
 const nm=v=>v&&v!=='Void'?(M[v]=M[v]||FN[n++%FN.length]):v,pl=v=>v?(M['p'+v]=M['p'+v]||`01 A ${String(100+(k++)*111).slice(-3)} AA`):v;
 for(const id in D.vehicles||{}){const x=D.vehicles[id];x.plate=pl(x.plate);x.owner=x.owner?nm(x.owner):x.owner;if(x.vin)x.vin='TESTVIN0000000001';if(x.techpass)x.techpass='AAA0000000';delete x.ownerPinfl;delete x.ownerAddress}
 for(const id in D.drivers||{}){const x=D.drivers[id];x.name=nm(x.name);for(const f of['passport','license','pinfl','phone','phone2','address','issuedBy'])if(x[f])x[f]='—'}
 for(const c of['rentals','contracts'])for(const id in D[c]||{}){const x=D[c][id];x.tenant=nm(x.tenant);for(const f of['passport','pinfl','phone','phone2','phone3','phone4','home','issuedBy'])if(x[f])x[f]='—'}
 for(const id in D.properties||{}){const x=D.properties[id];x.name='Uy '+(++k);if(x.address)x.address='Toshkent'}
 for(const id in D.investors||{})D.investors[id].name='Investor';
 return D})();
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;fs.mkdirSync(path.join(ROOT,'shots'),{recursive:true});
 const b=await chromium.launch();
 const W=+process.env.W||390,TH=(process.env.TH||'light,dark').split(',');
 for(const theme of TH){const p=await b.newPage({viewport:{width:W,height:W>600?900:844},deviceScaleFactor:W>600?1:2,colorScheme:theme});
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  for(const a of process.argv.slice(2)){const [page,vsel]=a.split(':');
   await p.evaluate(([DATA,pg,vs,theme,pf])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');ready=true;doc='';sel='';dsel='';vsel='';edit=null;fix='';q='';armed='';page=pg;if(vs)vsel=vs;if(pf)window.PROF=JSON.parse(pf);render()},[DATA,page,vsel||'',theme,process.env.PF||'']);
   await p.waitForTimeout(600);await p.screenshot({path:path.join(ROOT,'shots',`${a.replace(':','-')}-${theme}${W>600?'-w'+W:''}.png`),fullPage:true});}
  await p.close();}
 await b.close();srv.close();console.log('ok',fs.readdirSync(path.join(ROOT,'shots')).join(' '));})();
