// Canonical TypeScript source; generated as a classic browser script.
type CBRow={name?:string;plate?:string;phone?:string;[key:string]:unknown};
type CBRent={id:string;vehicle:string;driver?:string;void?:unknown;from:string;[key:string]:unknown};
type CBRender=(this:unknown,...args:unknown[])=>unknown;
type CBMeasure={e:HTMLElement;x0:number;y0:number;x:number;y:number;k:number;z?:number};
type CBMeasures=CBMeasure[]&{p?:number};
interface CBHost {state():{page:string;vsel:string;dsel:string;today:string;ready:boolean};vehicle(id:string):CBRow|undefined;driver(id:string):CBRow|undefined;rentals():CBRent[];open(r:CBRent):boolean;debt(r:CBRent):number;reduce():boolean;esc(v:unknown):string;getRender():CBRender;setRender(r:CBRender):void}
interface Window {RPR?:{off?:boolean;cardBar?:{installCardBar(host:CBHost):void}};render:CBRender}
declare const page:string,vsel:string,dsel:string,today:string,ready:boolean,D:{vehicles:Record<string,CBRow>;drivers:Record<string,CBRow>};
declare function list(name:'rentals'):CBRent[];
declare function ropen(r:CBRent):boolean;
declare function rdebt(r:CBRent):number;
declare function rpReduce():boolean;
declare function esc(v:unknown):string;
// v314: машина ва ҳайдовчи карточкаси пастга сурилганда ўзи кичрайиб тепада қолади (қайси карточка очиқлиги доим кўринади),
// машина очилганда фараси бир марта ёниб ўчади. Фақат кўриниш: ҳисоб ҳам, базага ёзиш ҳам йўқ.
(() => {
  if(window.RPR&&!window.RPR.off&&window.RPR.cardBar){
    window.RPR.cardBar.installCardBar({
      state:()=>({page,vsel,dsel,today,ready}),vehicle:id=>D.vehicles[id],driver:id=>D.drivers[id],
      rentals:()=>list('rentals'),open:r=>ropen(r),debt:r=>rdebt(r),reduce:()=>rpReduce(),esc:v=>esc(v),
      getRender:()=>window.render,setRender:r=>{window.render=r}
    });document.documentElement.dataset.cardbar='typed';return
  }
  document.documentElement.dataset.cardbar='legacy';
  const el = (h:string) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild as HTMLElement }, root = document.documentElement, still = () => rpReduce();

  /* ---------- фара: жойи ҳар расм учун [чапдан %, тепадан %, эни %, бурчаги]. Янги машина расмига қўлда қўшилади ---------- */
  const LAMP:Record<string,number[][]> = { "01B497GD": [[50.5, 48, 21, -12], [2.5, 42, 6, -60]], "01A188UB": [[41, 45.5, 20, -12], [3.5, 42.5, 7, 30]], "01Y358ED": [[47, 41.5, 15, -16], [46, 60, 9, -20], [2, 42, 6, -60]], "01A332QC": [[43, 42.5, 15, -18], [7, 43, 8, 10]], "01Z056QY": [[47, 45.5, 21, -14], [2.5, 42, 6, -60]], "01V260ED": [[38, 44.5, 18, -14], [2, 46, 5, 20]], "01B509GD": [[44.5, 46.5, 18, -13], [3.5, 47, 6, 20]], "01E808RB": [[42.5, 43.5, 16, -14], [7.5, 43.5, 8, 20]], "01T008PB": [[43.5, 46.5, 14, -22], [7, 47.5, 7, 25]], "01X738FD": [[44.5, 46.5, 18, -13], [3.5, 47, 6, 20]], "01X821FD": [[43, 49, 16, -14], [3, 51, 6, -50]], "01Y285ED": [[46, 43.5, 17, -14], [46, 61, 9, -20], [2.5, 44, 5, -55]], "01Y889KC": [[46, 43.5, 17, -14], [46, 60, 9, -20], [2.5, 44, 5, -55]] };
  let lit = '';
  function lamp(h:HTMLElement) {
    const v = D.vehicles[vsel], im = h.querySelector<HTMLImageElement>('img.cv-img'), L = LAMP[String(v?.plate || '').replace(/\s/g, '')];
    if (lit === vsel) return; if (!im || !L || still()) { lit = vsel; return }
    const run = () => {
      if (!im.isConnected || !im.offsetWidth || lit === vsel) return; lit = vsel;
      const w = im.offsetWidth, hh = im.offsetHeight, s = Math.min(w / im.naturalWidth, hh / im.naturalHeight), W = im.naturalWidth * s, H = im.naturalHeight * s;
      const o = el(`<span class="cb-l" aria-hidden="true" style="left:${im.offsetLeft + (w - W) / 2}px;top:${im.offsetTop + (hh - H) / 2}px;width:${W}px;height:${H}px">${L.map(([x, y, w, r]) => `<i class="L" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg"></i><i class="F" style="left:${x}%;top:${y}%;width:${w * 2.7}%"></i>`).join('')}</span>`);
      h.append(o); setTimeout(() => o.remove(), 1700)
    };
    im.complete && im.naturalWidth ? run() : im.addEventListener('load', run, { once: true })
  }

  /* ---------- кичрайиш ---------- */
  const SLIM = 60; let mH:HTMLElement|null = null, mB = 0, mN:CBMeasures = [], mT = 0, mY = 0;
  const pin = () => parseFloat(getComputedStyle(root).getPropertyValue('--cb-pin')) || 6;
  const hero = () => page === 'vehicles' && vsel || page === 'drivers' && dsel ? [...document.querySelectorAll<HTMLElement>('#app .cv-hero,#app .dhero')].find(h => !h.closest('.ds-pane') && h.offsetWidth) : null;
  // «Пул олиш» қайси ижарага: ҳозирги ижара, ҳайдовчида бўлмаса қарзи бор охиргиси
  const rentOf = (car:boolean) => { const L = list('rentals').filter(r => !r.void && (car ? r.vehicle === vsel : r.driver === dsel)); return L.find(r => r.from <= today && ropen(r)) || (car ? null : L.find(r => rdebt(r) > 0)) };
  function bar() {
    const h = hero(); root.classList.toggle('cb-on', !!h);
    if (!h) { mH = null; mN = []; document.body.classList.remove('cb-sl'); if (!vsel) lit = ''; return }
    const car = h.matches('.cv-hero'), o = D[car ? 'vehicles' : 'drivers'][car ? vsel : dsel]; if (!o) return;
    mH = h; h.classList.add('cb');
    const r = rentOf(car), v = r && D.vehicles[r.vehicle], key = [car ? vsel : dsel, r?.id, v?.name, v?.plate].join('|');
    if (h.dataset.cb !== key || !h.querySelector(':scope>.cb-py')) {
      h.dataset.cb = key; h.querySelectorAll(':scope>.cb-py,:scope>.cb-s').forEach(e => e.remove());
      h.append(el(r ? `<button type="button" class="cb-py" data-goform="vehicles:carpay:${esc(r.id)}">Пул олиш</button>` : '<i class="cb-py" hidden></i>'));
      if (!car) h.append(el(`<small class="cb-s">${esc(v ? v.name + (v.plate ? ', ' + v.plate : '') : o.phone || '')}</small>`))
    }
    if (car) lamp(h); measure(); put()
  }
  // Ҳар бир бўлакнинг очиқ ва йиғилган жойини ўлчайди
  function measure() {
    const h = mH; if (!h || !h.isConnected) return;
    mN.forEach(x => x.e.style.removeProperty('transform')); mN = []; h.style.removeProperty('transform'); mY = 0; h.classList.remove('mv', 'nw', 'slim'); h.style.clipPath = ''; h.style.position = 'relative'; h.style.top = 'auto'; mB = h.getBoundingClientRect().top + scrollY;
    const car = h.matches('.cv-hero'), W = h.clientWidth, q = (s:string) => h.querySelector<HTMLElement>(s), py = q(':scope>.cb-py')!, rx = py.hidden ? W - 8 : W - 8 - py.offsetWidth, A:CBMeasures = [], hr = h.getBoundingClientRect();
    const place = (e:HTMLElement, x:number, y:number, k:number):CBMeasure => { const b = e.getBoundingClientRect(); return { e, x0: b.left - hr.left - h.clientLeft, y0: b.top - hr.top - h.clientTop, x, y, k } };
    const im = q(car ? '.cv-img' : '.dphoto'), iw = car ? Math.min(78, W * .21) : 46, tx = car ? 12 : 61, end = car ? rx - (im ? iw + 10 : 0) : rx;
    if (im && im.offsetWidth) { const k = car ? iw / im.offsetWidth : Math.min(iw / im.offsetWidth, 46 / im.offsetHeight); A.push(place(im, car ? rx - iw - 7 : 7, (SLIM - im.offsetHeight * k) / 2 - 1, k)) }
    const n = q('h1');
    if (n) { const g = document.createRange(); n.style.height = ''; n.style.setProperty('height', n.offsetHeight + 'px', 'important'); n.style.setProperty('white-space', 'nowrap', 'important'); g.selectNodeContents(n); const t = g.getBoundingClientRect(), b = n.getBoundingClientRect(), k = Math.min(17 / parseFloat(getComputedStyle(n).fontSize), (end - tx - 4) / (t.width || 1)); A.push(place(n, tx - (t.left - b.left) * k, 9, k)); n.style.whiteSpace = '' }
    const pl = car && q(':scope>.plate'); if (pl) { const z = +getComputedStyle(pl).zoom || 1; A.push({ ...place(pl, tx, 33, Math.min(.64, (end - tx - 4) / pl.getBoundingClientRect().width)), z }) }
    const s = q(':scope>.cb-s'); if (s) { s.style.left = tx + 'px'; s.style.width = end - tx - 5 + 'px' }
    h.style.position = h.style.top = ''; mN = A; mN.p = -1
  }
  function put() {
    const h = mH; if (!h) return; if (!h.isConnected) return bar();
    // A compact card (calendar moved into a sheet) can have less scroll room than its open hero height.
    // Reach the same 60px header at the real bottom, without padding or changing ordinary long pages.
    const R = h.offsetHeight - SLIM, travel = Math.max(0, scrollY + pin() - mB);
    const room = Math.max(0, (document.scrollingElement?.scrollHeight || root.scrollHeight) - innerHeight + pin() - mB);
    const range = Math.min(R, room), p = R > 0 && range > 0 ? Math.min(1, travel / range) : 0, s = Math.max(0, R * p);
    // Sticky's full-height box is constrained by its parent at the very end of short desktop cards.
    // Offset only the visible clipped header back to its 6px top; leave normal layout unchanged.
    const dy = p > 0 ? Math.max(0, pin() - (h.getBoundingClientRect().top - mY)) : 0;
    if (Math.abs(dy - mY) > .1) { mY = dy; if (dy) h.style.setProperty('transform', 'translateY(' + dy.toFixed(2) + 'px)', 'important'); else h.style.removeProperty('transform') }
    if (mN.p === p) return; mN.p = p;
    h.style.setProperty('--p', p.toFixed(3)); h.style.clipPath = p ? `inset(0 0 ${s.toFixed(1)}px 0 round 20px)` : '';
    h.classList.toggle('mv', p > 0); h.classList.toggle('nw', p > .3); h.classList.toggle('slim', p > .55); document.body.classList.toggle('cb-sl', p > .55);
    mN.forEach(({ e, x0, y0, x, y, k, z = 1 }) => { if (p) e.style.setProperty('transform', `translate(${((x - x0) * p / z).toFixed(2)}px,${((y - y0) * p / z).toFixed(2)}px) scale(${(1 - (1 - k) * p).toFixed(4)})`, 'important'); else e.style.removeProperty('transform') })
  }
  const again = () => { if (mH) { measure(); put() } };
  addEventListener('scroll', () => { if (!mH || mT) return; mT = requestAnimationFrame(() => { mT = 0; put() }) }, { passive: true });
  document.fonts?.ready.then(again); addEventListener('resize', again);
  addEventListener('load', e => { if (mH && (e.target as Node).nodeType === 1 && mH.contains(e.target as Node)) again() }, true);
  // Йиғилган қатор босилса саҳифа бошига қайтади, «Пул олиш» ўз ишини қилади
  addEventListener('click', e => { if (!mH || !mH.classList.contains('slim') || !mH.contains(e.target as Node) || (e.target as Element).closest('.cb-py')) return; e.preventDefault(); e.stopImmediatePropagation(); scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }) }, true);

  const safe = () => { if (!ready) return; try { bar() } catch (e) { console.error(e) } };
  const base = window.render; window.render = function (this:unknown,...a:unknown[]) { const r = base.apply(this, a); safe(); return r };
  // React карточкани кейинроқ чизса ҳам
  let dT = 0; new MutationObserver(() => { if (dT) return; dT = requestAnimationFrame(() => { dT = 0; const h = hero(); if (h && !h.classList.contains('cb')) safe() }) }).observe(document.getElementById('app')!, { childList: true, subtree: true });
  safe()
})();
