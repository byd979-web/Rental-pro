// Ҳар саҳифа турли кенгликда: ёнга чиқиш, кесилган матн, кичик тугма
const L=require('./lib.cjs');const w=+process.argv[2];(async()=>{const {b,p,errs}=await L.open(w);const V=await L.views(p);const out=new Set();
 for(const big of [0,1])for(const v of V){const r=await p.evaluate(async([DATA,v,big])=>{document.documentElement.style.fontSize=big?'125%':'';__load(DATA,v);await new Promise(r=>setTimeout(r,120));const o=[],T=v.page+(v.vsel?'/v':v.dsel?'/d':v.sel?'/c':'')+(big?' (125%)':'')+' ';
   const ov=document.documentElement.scrollWidth-innerWidth;if(ov>1){const e=[...document.querySelectorAll('#app *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1&&!x.closest('[class*=scroll],[class*=car],table')).slice(0,1)[0];o.push('OVER '+T+ov+' '+(e?e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,40):''))}
   document.querySelectorAll('#app details').forEach(d=>d.open=true);await new Promise(r=>setTimeout(r,60));
   const ov2=document.documentElement.scrollWidth-innerWidth;if(ov2>1&&ov<=1)o.push('OVER-OPEN '+T+ov2);
   for(const e of document.querySelectorAll('#app button,#app a.btn,#app summary')){const c=e.getBoundingClientRect(),s=getComputedStyle(e);if(!c.width)continue;const n=(e.textContent||e.getAttribute('aria-label')||'').replace(/\d[\d\s.,]*/g,'#').replace(/\s+/g,' ').trim().slice(0,40),id=[...e.attributes].map(a=>a.name).filter(a=>a.startsWith('data-'))[0]||e.className;
    if(!big&&(c.height<32||c.width<28))o.push('SMALL '+T+Math.round(c.width)+'x'+Math.round(c.height)+' '+id+' '+n);
    if(e.scrollWidth>e.clientWidth+2&&s.overflowX!=='visible'&&s.textOverflow!=='ellipsis')o.push('CLIP '+T+id+' '+n)}
   return o},[L.F,v,big]);r.forEach(x=>out.add(x))}
 console.log('LAYOUT',w,'views',V.length*2);[...out].forEach(x=>console.log('F|'+x));console.log('END');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
