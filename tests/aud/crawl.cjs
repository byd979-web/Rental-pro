// Ҳар саҳифа, ҳар тугма: хато, жавобсиз тугма, ёпилиб қолган тугма, секин жавоб
const L=require('./lib.cjs');const cfg=JSON.parse(process.argv[2]||'{}'),[part,parts]=(process.argv[3]||'0/1').split('/').map(Number);
(async()=>{const {b,p,errs}=await L.open(390);const V=(await L.views(p)).filter((_,i)=>i%parts===part);let n=0;const seen=new Set(),out=[];
 for(const v0 of V){const v={...v0,...cfg};errs.length=0;
  const r=await p.evaluate(async([DATA,v,seen])=>{const S=new Set(seen),res=[],W=ms=>new Promise(r=>setTimeout(r,ms));
   const lab=e=>(e.textContent||e.getAttribute('aria-label')||'').replace(/\d[\d\s.,]*/g,'#').replace(/\s+/g,' ').trim().slice(0,60);
   const key=e=>v.page+(v.vsel?'/v':v.dsel?'/d':v.sel?'/c':'')+'|'+e.tagName+'|'+[...e.attributes].map(a=>a.name).filter(a=>a.startsWith('data-')).sort().join(',')+'|'+lab(e);
   const all=()=>{document.querySelectorAll('#app details').forEach(d=>d.open=true);return[...document.querySelectorAll('#app button,#app summary,#app a[href],#app [data-vopen],#app [data-dopen],#app [data-p]')].filter((e,i,a)=>a.indexOf(e)===i)};
   __load(DATA,v);await W(40);const N=all().length;
   for(let i=0;i<N;i++){__load(DATA,v);await W(10);const e=all()[i];if(!e)continue;const k=key(e);if(S.has(k))continue;S.add(k);
    const t=lab(e);if(/Чиқиш/.test(t)||e.disabled)continue;await W(20);
    const vis=e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';if(!vis)continue;
    e.scrollIntoView({block:'center',inline:'center'});const c=e.getBoundingClientRect(),h=document.elementFromPoint(Math.min(innerWidth-2,Math.max(1,c.left+c.width/2)),c.top+c.height/2);
    const cov=h&&(e.contains(h)||h.contains(e))?'':(h?h.tagName+'#'+h.id+'.'+String(h.className).slice(0,40):'none');const y=scrollY;__fx.length=0;__w.length=0;const st=()=>document.body.innerHTML.replace(/ open=""/g,'')+'|'+[...document.documentElement.attributes].map(a=>a.name+a.value).join()+'|'+page+vsel+dsel+sel+JSON.stringify(edit)+scrollY+(document.activeElement?.name||'')+[...document.querySelectorAll('details')].map(d=>+d.open).join('')+[...document.querySelectorAll('[aria-pressed],[aria-expanded],.on')].length+document.documentElement.className+(document.documentElement.dataset.theme||'')+[...document.querySelectorAll('input,select,textarea')].map(x=>x.value).join('~')+[...document.querySelectorAll('[style]')].map(x=>x.getAttribute('style')).join('');
    const s0=st();let er='';const f=e.form||e.closest('form');const inv=(e.type==='submit'||(!e.type&&f))&&f&&!f.checkValidity();const t0=performance.now();try{e.click()}catch(x){er=x.message}const ms=Math.round(performance.now()-t0);
    let eff=er||inv||e.tagName==='A';for(const w of [30,120,500]){if(eff)break;await W(w);eff=__fx.length||__w.length||st()!==s0}
    const bad=['undefined','NaN','[object Object]','Infinity'].filter(x=>document.querySelector('#app').innerText.includes(x));
    res.push({k,t,er,ms,dead:!eff,cov,bad});await W(10)}
   return{res,seen:[...S]}},[L.F,v,[...seen]]).catch(e=>({res:[{k:JSON.stringify(v),er:'CRASH '+e.message.slice(0,200)}],seen:[]}));
  r.seen.forEach(x=>seen.add(x));n+=r.res.length;const e=[...new Set(errs.filter(x=>!L.IGN.test(x)))];if(e.length)out.push('ERR '+JSON.stringify(v0)+' '+e.join(' || ').slice(0,400));
  for(const x of r.res){if(x.er)out.push('THROW '+x.k+' '+x.er);if(x.dead)out.push('DEAD '+x.k);if(x.cov)out.push('COVERED '+x.k+' BY '+x.cov);if(x.bad?.length)out.push('TEXT '+x.k+' '+x.bad);if(x.ms>250)out.push('SLOW '+x.ms+' '+x.k)}}
 console.log('CONFIG',JSON.stringify(cfg),'views',V.length,'buttons',n);out.forEach(x=>console.log('F|'+x));console.log('END');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
