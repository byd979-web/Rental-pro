// 27-иш: илова хатоси журналга тушади (сохта база, сунъий маълумот). Ташқарига сўров йўқ.
const fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
let bad=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)bad++};
(async()=>{const b=await chromium.launch();
for(const react of [true,false]){
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage(),out=[];p.setDefaultTimeout(4000);
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'){out.push(u.origin);return r.abort()}if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html'+(react?'':'?react=0'));out.length=0;
 const T=react?'React':'?react=0';
 await p.evaluate(()=>{for(const k in D)D[k]={};D.vehicles.c0={name:'Demo',plate:'01 A 101 AA'};D.drivers.d0={name:'Алишер Намунов'};document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};localStorage.removeItem('rp_errq');db=null;base='';ready=true;page='home';vsel='';render();
  window.W=[];window.fail=false;window.fake={collection:x=>({doc:id=>({set:async v=>{if(window.fail)throw new Error('denied');W.push([x,id,v])}})})}});
 const wait=ms=>p.waitForTimeout(ms),Q=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rp_errq')||'[]').length),W=()=>p.evaluate(()=>W);
 // Кириш олдидан чиққан хато навбатда туради, база уланганда ёзилади
 await p.evaluate(()=>{setTimeout(()=>{null.early},0)});await wait(150);
 ok(await Q()===1&&(await W()).length===0,T+': кириш олдидаги хато телефонда навбатда турди');
 await p.evaluate(()=>{db=window.fake;base='data/users/u1/rp/';page='vehicles';vsel='c0'});
 // Саҳифа чизилмай қолса (олдин фақат экранда ёзув чиқарди)
 await p.evaluate(()=>{const o=pages.debts;const f=o[1];o[1]=()=>{throw new TypeError("Cannot read properties of undefined (reading 'daily') Алишер Намунов 901234567")};vsel='';page='debts';render();o[1]=f});await wait(250);
 ok(/кўрсатиб бўлмади/.test(await p.locator('#app').innerText()),T+': экрандаги ёзув аввалгидек');
 let w=await W();const row=w.map(x=>x[2]).find(x=>/daily/.test(x.msg));
 ok(w.length===2&&w.every(x=>x[0]==='data/users/u1/rp/errlog')&&await Q()===0,T+': иккала хато ҳам журналга тушди, навбат бўшади ('+w.length+')');
 ok(row&&row.page==='debts'&&/^\d+$/.test(row.ver)&&row.ts>0&&/^20\d\d-\d\d-\d\d$/.test(row.date)&&/index\.html:\d+|<anonymous>/.test(row.src+'<anonymous>'),T+': саҳифа, версия ва вақти бор');
 ok(!/Алишер|Намунов|901234567|Demo|101/.test(JSON.stringify(w.map(x=>[x[2].msg,x[2].src]))),T+': исм ва рақам йўқ: '+(row&&row.msg));
 ok(JSON.stringify(Object.keys(row).sort())===JSON.stringify(['date','msg','page','src','ts','ua','ver']),T+': журналда бошқа маълумот йўқ');
 // Бир хил хато ва интернет узилиши қайта ёзилмайди
 await p.evaluate(()=>{console.error(new TypeError("Cannot read properties of undefined (reading 'daily') Алишер Намунов 901234567"));console.error(new TypeError('Failed to fetch'));console.error('оддий матн')});await wait(100);
 ok((await W()).length===2,T+': бир хил хато, интернет узилиши ва оддий ёзув тушмайди');
 // База рад этса навбатда қолади, илова ишлайверади
 await p.evaluate(()=>{window.fail=true;console.error(Object.assign(new Error('permission denied for table rp_docs'),{code:'42501'}))});await wait(150);
 ok(await Q()===1,T+': ёзилмаса навбатда қолади');
 await p.evaluate(()=>{window.fail=false;dispatchEvent(new Event('online'))});await wait(150);
 w=await W();ok(w.length===3&&w[2][2].code==='42501'&&await Q()===0,T+': кейин ўзи ёзилади, база коди билан');
 await p.evaluate(()=>{page='home';render()});ok((await p.locator('#app').innerText()).length>50&&out.length===0,T+': илова ишлаяпти, ташқарига сўров йўқ');
 await c.close();
}
await b.close();console.log(bad?'FAIL: '+bad:'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
