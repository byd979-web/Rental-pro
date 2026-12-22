// Шартнома PDF: олдида шартнома (битта бетга сиғади), орқасида ҳайдовчи паспортининг нусхаси. Фақат ўйлаб топилган маълумот.
// Ишга тушириш: node tests/contract.js   (Playwright + Chromium). PDFLIBS=папка берилса html2canvas/jspdf шу ердан олинади.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const LIBS=process.env.PDFLIBS;
let fails=0;const ok=(n,c,x='')=>{if(c)console.log('ok',n);else{fails++;console.log('✗',n,x)}};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`,BASE=URL.replace('/index.html','');
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(BASE))return r.continue();
  if(/cdn\.jsdelivr\.net\/npm\/(html2canvas|jspdf)@/.test(u)){if(LIBS){const f=/html2canvas/.test(u)?'html2canvas/dist/html2canvas.min.js':'jspdf/dist/jspdf.umd.min.js';return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(LIBS,f))})}return r.continue()}
  return r.abort()});
 await p.goto(URL);await p.waitForTimeout(1500);
 const R=await p.evaluate(async DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
  // сохта паспорт расмлари: d1 да олди + MRZ + эски олди + PDF + ўчирилган; d2 да фақат PDF
  const fake=(t,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='40px Arial';x.fillText(t,20,60);return c.toDataURL('image/png')};
  const ASSET={pf:fake('TEST FRONT',900,560),pm:fake('TEST MRZ',900,560),po:fake('OLD',900,560)};
  Object.assign(D.documents,{x1:{link:'d:d1',kind:'Паспорт',name:'a.jpg',asset:'pf',side:'front',ts:3},x2:{link:'d:d1',kind:'Паспорт',name:'b.jpg',asset:'pm',side:'mrz',ts:2},x3:{link:'d:d1',kind:'Паспорт',name:'c.jpg',asset:'po',side:'front',ts:1},x4:{link:'d:d1',kind:'Паспорт',name:'d.pdf',asset:'pp',ts:9},x5:{link:'d:d1',kind:'Паспорт',name:'e.jpg',asset:'pv',ts:9,void:true},x6:{link:'d:d2',kind:'Паспорт',name:'p.pdf',asset:'q',ts:1},x7:{link:'d:d1',kind:'Гувоҳнома',name:'g.jpg',asset:'pg',ts:9}});
  window.assetData=async id=>ASSET[id]||'';
  const out={};const r={...D.rentals.r1,id:'r1',tenant:'Абдураҳмонов Абдулазиз Абдуқодир ўғли',sigOwner:fake('S',300,110),sigTenant:fake('S',300,110),sigAt:'2026-11-03T10:00:00'};
  const pd=passDocs(r);out.pick=pd.imgs.map(d=>d.asset);
  out.pdfOnly=passDocs({driver:'d2'});out.none=passDocs({driver:'d3'});out.noDrv=passDocs({});
  const pk=await passPack(r);out.packN=pk.imgs.length;
  const g=await new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const a=x.getImageData(5,5,1,1).data;ok([a[0],a[1],a[2]])};im.src=pk.imgs[0].src});out.gray=g;out.res=pk.imgs.map(x=>x.w+'x'+x.h);
  const P=contractPages(r,pk);out.n=P.length;out.t2=P[1].title;out.img2=(P[1].body.match(/<img /g)||[]).length;
  out.terms=(P[0].body.match(/<li>/g)||[]).length;out.sig=P[0].body.includes('Ижарачи: ');
  out.noPass=contractPages({...D.rentals.r1,id:'r1'},await passPack({...D.rentals.r1,id:'r1',driver:'d3'}))[1].body;
  out.pdfPass=(await passPack({driver:'d2'})).note;
  // 1-бет ҳақиқатан битта бетга сиғадими: худди PDF даги каби чизиб, матн пастки ёзувдан юқорида тугашини текшириш
  const{PAGECSS}=await import('./pdf.js?v154');const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(fr);
  const doc=fr.contentDocument;doc.open();doc.write(`<!doctype html><html><head><meta charset="utf-8"><style>${PAGECSS}</style></head><body></body></html>`);doc.close();
  const fit=[];for(const pg of P){const el=doc.createElement('div');el.className='pg';el.innerHTML=`<div class="hd"><h1>${pg.title}</h1><p>${pg.sub}</p></div><div class="gl"></div><div class="bd">${pg.body}</div><div class="ft"><span>Rent Manzul</span><span>1</span><span>1 / 2</span></div>`;doc.body.appendChild(el);
   await new Promise(r=>setTimeout(r,300));const bd=el.querySelector('.bd'),ft=el.querySelector('.ft');const last=[...bd.querySelectorAll('*')].reduce((m,x)=>Math.max(m,x.getBoundingClientRect().bottom),0);fit.push([Math.round(last),Math.round(ft.getBoundingClientRect().top)]);doc.body.removeChild(el)}
  fr.remove();out.fit=fit;
  try{const{htmlPdf}=await import('./pdf.js?v154');const by=await htmlPdf(P,'2026-12-15');out.pdfHead=String.fromCharCode(...by.slice(0,5));const txt=new TextDecoder('latin1').decode(by);out.pages=(txt.match(/\/Type \/Page[^s]/g)||[]).length;out.hiImg=(txt.match(/\/Width 900\b/g)||[]).length}catch(e){out.pdfErr=String(e&&e.message||e)}
  return out},DATA);
 ok('2 та энг керакли паспорт расми танланди (олди, кейин MRZ)',JSON.stringify(R.pick)==='["pf","pm"]',JSON.stringify(R.pick));
 ok('фақат PDF бўлса расм қўйилмайди',R.pdfOnly.imgs.length===0&&R.pdfOnly.pdf===true);
 ok('паспорт йўқ ҳайдовчи',R.none.imgs.length===0&&R.none.pdf===false);
 ok('ҳайдовчисиз ижара',R.noDrv.imgs.length===0);
 ok('2 та расм юкланди',R.packN===2,R.packN);
 ok('расм асл рангида (хира эмас)',R.gray[0]>200&&R.gray[1]<80&&R.gray[2]<80,JSON.stringify(R.gray));
 ok('расм асл ўлчамида (кичрайтирилмаган)',JSON.stringify(R.res)==='["900x560","900x560"]',JSON.stringify(R.res));
 ok('PDF 2 бет: шартнома + паспорт',R.n===2&&R.t2==='Ижарачи паспорти нусхаси');
 ok('орқа бетда 2 та расм',R.img2===2,R.img2);
 ok('шартнома шартлари тўлиқ (16 банд, аввалгидек)',R.terms===16,R.terms);
 ok('имзолар 1-бетда',R.sig);
 ok('паспорт йўқ бўлса орқа бетда изоҳ',/юкланмаган/.test(R.noPass)&&!/<img /.test(R.noPass));
 ok('PDF паспорт учун изоҳ',/PDF/.test(R.pdfPass));
 ok('1-бет битта бетга сиғди',R.fit[0][0]<=R.fit[0][1],JSON.stringify(R.fit));
 ok('2-бет битта бетга сиғди',R.fit[1][0]<=R.fit[1][1],JSON.stringify(R.fit));
 if(R.pdfErr)ok('PDF файл ясалди',false,R.pdfErr);else{ok('PDF файл ясалди',R.pdfHead==='%PDF-',R.pdfHead);ok('PDF да 2 бет (битта варақ, икки томон)',R.pages===2,R.pages);ok('PDF да паспорт расмлари асл сифатида (900px)',R.hiImg===2,R.hiImg)}
 await b.close();srv.close();console.log(fails?`\n❌ ${fails} та хато`:'\nҲаммаси ўтди');process.exit(fails?1:0)})();
