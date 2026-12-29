// Вақтинча диагностика: «Ҳайдовчи қўшиш» телефон ўлчамида. Сунъий маълумот.
const fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');fs.mkdirSync('/tmp/out',{recursive:true});
(async()=>{const b=await chromium.launch();
const one=async(W,H,cl,n,tg)=>{const tag=[W,cl?'classic':'yangi',n+'h',tg?'tg':'web'].join('-');
 const p=await b.newPage({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'});
 p.setDefaultTimeout(4000);const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html');
 await p.evaluate(([cl,n,tg])=>{for(const k in D)D[k]={};const add=x=>calAdd(today,x);
  for(let i=0;i<n;i++){D.vehicles['c'+i]={name:'Demo '+i,plate:'01 A 10'+i+' AA',year:'2023',price:300000,status:i<n-1?'Ижарада':'Бўш'};D.drivers['d'+i]={name:'Demo Driver '+i,phone:'+998 90 111 11 1'+(i%10)};if(i<n-1)D.rentals['r'+i]={vehicle:'c'+i,driver:'d'+i,tenant:'Demo Driver '+i,from:add(-10),daily:300000,offDays:0,offDates:[],prices:[],pauses:[]}}
  document.documentElement.classList.add('authed');if(tg)document.documentElement.classList.replace('web','tg');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';
  classic=cl;db={collection:()=>({doc:()=>({set:async()=>{}})}),setMany:async()=>{}};ready=true;base='';page='drivers';edit=null;render()},[cl,n,tg]);
 await p.waitForTimeout(500);
 const st=()=>p.evaluate(()=>{const f=document.querySelector('form[data-k=drivers]');if(!f)return{form:false};const i=f.elements.name,r=i.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),fr=f.closest('details').getBoundingClientRect();return{open:f.closest('details').open,visible:f.checkVisibility(),nameTop:Math.round(r.top),inView:r.top>=0&&r.bottom<=innerHeight,hit:h===i?'ok':h&&(h.tagName+'.'+h.className+'#'+h.id).slice(0,80),detTop:Math.round(fr.top),scrollY:Math.round(scrollY),opacity:getComputedStyle(f).opacity}});
 const sel='[data-goform="drivers:drivers"]',cnt=await p.locator(sel).count(),vis=await p.locator(sel+':visible').count();
 const out={tag,cnt,vis};
 if(vis){const l=p.locator(sel+':visible').first();await l.scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/out/'+tag+'-1.png'});
  try{await l.tap();out.t50=(await p.waitForTimeout(50),await st());await p.waitForTimeout(900);out.t950=await st();await p.screenshot({path:'/tmp/out/'+tag+'-2.png'});
   const nm=p.locator('form[data-k=drivers] [name=name]');await nm.tap();out.focus=await p.evaluate(()=>document.activeElement.name);await nm.fill('Yangi Haydovchi');
   const req=await p.evaluate(()=>[...document.querySelector('form[data-k=drivers]').elements].filter(e=>e.required).map(e=>e.name));out.req=req;
   for(const r of req)if(r!=='name'){const f=p.locator('form[data-k=drivers] [name="'+r+'"]');await f.fill('+998901234567').catch(e=>{out.fillErr=r})}
   const sv=p.locator('form[data-k=drivers] button.p');await sv.scrollIntoViewIfNeeded();await sv.tap();await p.waitForTimeout(700);
   out.after=await p.evaluate(()=>({n:Object.keys(D.drivers).length,page,dsel,flt:document.getElementById('flt')?.textContent||'',h1:document.querySelector('#app h1')?.textContent}));await p.screenshot({path:'/tmp/out/'+tag+'-3.png'});
  }catch(e){out.err=e.message.slice(0,500)}}
 out.errs=errs;console.log(JSON.stringify(out));await p.close()};
await Promise.all([[390,844,false,13,true],[360,640,false,13,true],[412,915,true,13,true],[390,844,false,13,false],[390,844,false,1,true]].map(a=>one(...a).catch(e=>console.log('XX',a.join(),e.message.slice(0,300)))));
await b.close()})();
