// Strict classic celebration bridge; global dependencies are provided by the existing app.
type ConfettiVehicle={id:string;void?:boolean};
type ConfettiRental={id:string;vehicle:string;from:string;end?:string;daily?:number|string;driver?:string;tenant?:string;void?:boolean};
type ConfettiPayment={rental?:string;date:string;amount?:number|string;type?:string;kind?:string;void?:boolean};
type ConfettiSummary={today:string;required:number;paid:number;part:number;due:number;income:number;allPaid:boolean;cars:Record<string,{state:'paid'|'part'|'due'|'free'}>};
type ConfettiContext={today:string;vehicles:ConfettiVehicle[];rentals:ConfettiRental[];ops:ConfettiPayment[];rentDays:(r:ConfettiRental)=>{st?:Record<string,string>}|null;rdebt:(r:ConfettiRental)=>number};
type Particle={x:number;y:number;r:number;vy:number;ph:number;sw:number;c:string;sq:boolean;rot:number};
type CardState={ctx:CanvasRenderingContext2D;w:number;h:number;P:Particle[];vis:boolean};
type ClaimResult={data?:unknown;error?:unknown};
type DayDeps={eligible:(s:ConfettiSummary|null)=>boolean|number|undefined|null;party:()=>DOMStringMap|null;clear:()=>void;summary:()=>ConfettiSummary|null;claim:(day:string)=>Promise<ClaimResult>;show:(s:ConfettiSummary)=>void;now:()=>number};
interface ConfettiAPI {daySummary(ctx:ConfettiContext):ConfettiSummary}
interface ConfettiDB {paymentsReady?:boolean;sb:{rpc(name:string,args:{p_day:string}):Promise<ClaimResult>}}
interface ConfettiLoop {kick():void;running():boolean}
interface CardFX {size(cv:HTMLCanvasElement,st:CardState):void;draw(st:CardState,t:number):void;step(st:CardState,dt:number):void;createLoop?(live:Map<HTMLCanvasElement,CardState>,drop:(cv:HTMLCanvasElement)=>void,weak:()=>boolean):ConfettiLoop}
interface ConfettiReact {off?:boolean;unmount(el:HTMLElement):void;has?(name:string):boolean;mount(name:string,el:HTMLElement,props:{paid:number;income:string;motion:boolean}):boolean;fleetCelebration?:{createController(d:DayDeps):{check(s:ConfettiSummary|null):Promise<void>;resetRetry?():void}};cardConfetti?:CardFX}
interface ConfettiBridge {typedDay():boolean;refresh():void;set(v:unknown):void;enabled():boolean;summary():ConfettiSummary|null;count():number;running():boolean;visible():number}
interface Window {RPPay?:ConfettiAPI;RPDB?:ConfettiDB;RPR?:ConfettiReact;RPCF?:ConfettiBridge}
interface Navigator {deviceMemory?:number}
declare const today:string,page:string,vsel:string;
declare function list(t:'ops'):ConfettiPayment[];
declare function list(t:'rentals'):ConfettiRental[];
declare function list(t:'vehicles'):ConfettiVehicle[];
declare function rentDays(r:ConfettiRental):{st?:Record<string,string>}|null;
declare function rdebt(r:ConfettiRental):number;
declare function rpBuild<T>(f:()=>T):T;
declare function rpTashkentDate():string;
declare function num(n:number):string;
declare const RPPay:ConfettiAPI,RPDB:ConfettiDB;
// Master update A2 (28.12, эга «Ха»): тўланган машина карточкасида кун бўйи майда конфетти ва енгил яшил нур.
// Дизайн ўзгармайди: карточканинг ўзига тегилмайди, фақат орқа фонга (контент остига) битта <canvas> қўйилади.
// Ҳолат paystatus.js дан (сервердаги ops, иловадаги rentDays/rdebt), localStorage ёки таймерга боғлиқ эмас.
// Тезлик: фақат экранда кўринган карточкалар ҳаракатланади (IntersectionObserver), битта requestAnimationFrame цикли,
// сониясига 30 кадр, орқа фонда тўхтайди; «ҳаракатни камайтириш» ёки кучсиз телефонда ҳаракатсиз битта расм.
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.RPPay) return;
  const MQ = (window as {matchMedia?:typeof matchMedia}).matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const weak = () =>
    (MQ && MQ.matches) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 2) || (navigator.deviceMemory && navigator.deviceMemory <= 1);
  const COLORS = ['#22c55e', '#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#fb923c'];
  const FPS = 30;

  // ---- услуб (фақат янги синфлар, мавжуд синфларга тегилмайди)
  const css = document.createElement('style');
  css.id = 'rp-cf-css';
  css.textContent =
    '.rp-paid{isolation:isolate}' +
    '.rp-cf{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit;display:block}';
  document.head.appendChild(css);

  // ---- ҳолат (кеш: маълумот ёки кун ўзгармаса қайта ҳисобланмайди)
  let memoKey = '', memo:ConfettiSummary|null = null;
  function summary() {
    if (typeof today === 'undefined' || typeof list !== 'function' || typeof rentDays !== 'function' || typeof rdebt !== 'function') return null;
    const O = list('ops'), R = list('rentals'), V = list('vehicles');
    // A reassignment or correction can keep the same sum and record count.
    const key = JSON.stringify([today, O.map(o=>[o.rental,o.kind,o.type,o.amount,o.date,o.void]),R,V.map(v=>v.id)]);
    if (key === memoKey && memo) return memo;
    try {
      memo = rpBuild(() => RPPay.daySummary({ today, vehicles: V, rentals: R, ops: O, rentDays, rdebt }));
    } catch (e) {
      memo = null;
    }
    memoKey = key;
    return memo;
  }

  // A3: use the same accounting as A2. Only the winner of the server claim displays it.
  let doneDay = '', requesting = false, party:HTMLElement|null = null, expiry = 0, retryAt = 0;
  function clearParty() {
    clearTimeout(expiry);
    if (party) {
      if (party.dataset.reactParty) window.RPR?.unmount(party);
      party.remove();
    }
    party = null;
  }
  function eligible(s:ConfettiSummary|null) {
    return on && s?.allPaid && s.required > 0 && s!.today === rpTashkentDate() &&
      !document.hidden && navigator.onLine && document.documentElement.matches('html.authed:not(.locked):not(.offline)') &&
      window.RPDB?.paymentsReady && !document.activeElement?.closest('form');
  }
  function celebrate(s:ConfettiSummary) {
    const box = party = document.createElement('aside');
    box.className = 'rp-party';
    box.setAttribute('role','status');
    const react = window.RPR?.has?.('paymentCelebration') &&
      window.RPR.mount('paymentCelebration', box, {paid:s!.paid, income:num(s!.income), motion:!weak()});
    if (react) box.dataset.reactParty = '1';
    else {
      box.innerHTML = '<div class="rp-win"><span>🏆</span><strong>Барча машиналар бугунги тўловни амалга оширди!</strong><div></div><b></b></div>';
      box.querySelector('.rp-win div')!.textContent = s!.paid + ' та машина · Бугунги тушум';
      box.querySelector('b')!.textContent = num(s!.income) + ' сўм';
      if (!weak()) {
        for (let i=0; i<96; i++) {
          const paper = document.createElement('i');
          paper.style.cssText = 'left:'+Math.random()*100+'%;background:'+COLORS[i%COLORS.length];
          box.append(paper);
          const drift = Math.random()*150-75;
          paper.animate?.([
            {transform:'translateY(-16px) rotate(0deg)'},
            {transform:'translate('+drift+'px,105vh) rotate(880deg)'}
          ],{duration:2600+Math.random()*1400,delay:Math.random()*1200});
        }
      }
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Ёпиш';
      close.onclick = clearParty;
      box.querySelector('.rp-win')!.append(close);
    }
    box.addEventListener('click', e => { e.stopPropagation(); clearParty(); });
    document.body.append(box);
    expiry = setTimeout(clearParty,6500);
  }
  // Select one controller at startup; toggling React cannot reset an in-flight server claim.
  const dayControl = window.RPR && !window.RPR.off && window.RPR.fleetCelebration?.createController({
    eligible, party: () => party?.dataset || null, clear: clearParty, summary,
    claim: day => RPDB.sb.rpc('rp_claim_fleet_day', {p_day:day}),
    show: now => { celebrate(now!); party!.dataset.total=String(now!.income); party!.dataset.count=String(now!.paid); },
    now: () => Date.now(),
  });
  async function checkDay(s:ConfettiSummary|null) {
    if (dayControl) return dayControl.check(s);
    if (party && (!eligible(s) || doneDay !== s!.today || party!.dataset.total !== String(s!.income) ||
      party!.dataset.count !== String(s!.paid))) clearParty();
    if (!eligible(s) || doneDay === s!.today || requesting || Date.now()<retryAt) return;
    requesting = true;
    try {
      const {data,error} = await RPDB.sb.rpc('rp_claim_fleet_day',{p_day:s!.today});
      if (error || typeof data !== 'boolean') throw new Error('claim');
      doneDay = s!.today;
      if (!data) return;
      const now = summary();
      if (!eligible(now) || now!.today !== doneDay) return;
      celebrate(now!);
      party!.dataset.total = String(now!.income);
      party!.dataset.count = String(now!.paid);
    } catch {
      retryAt = Date.now()+30000;
    } finally { requesting = false; }
  }
  css.textContent += `
    .rp-party{position:fixed;inset:0;z-index:9998;pointer-events:auto;overflow:hidden;display:grid;place-items:center;background:#032b323d;overscroll-behavior:contain;overflow-y:auto}
    .rp-party button{margin-top:16px;border:1px solid #ffffff59;border-radius:22px;background:#ffffff14;color:white;padding:10px 30px;min-height:44px;font:inherit}
    .rp-party i{pointer-events:none;position:absolute;top:-12px;width:7px;height:13px;border-radius:2px}
    .rp-party .rp-win{position:relative;z-index:1;width:min(86%,365px);border:1px solid #ffffff52;border-radius:28px;
      background:radial-gradient(ellipse at 50% 0,#107762,#073038 80%);box-shadow:0 20px 60px #001c2870;
      text-align:center;color:white;padding:22px 18px 26px;line-height:1.25}
    .rp-win span{font-size:46px;line-height:1.3}
    .rp-win strong{display:block;font-size:21px;text-wrap:balance;margin:10px auto 18px}
    .rp-win div{font-size:14px;color:#d1ede3;border-top:1px solid #ffffff36;padding-top:16px}
    .rp-win b{display:block;margin-top:5px;color:#93ffd2;font-size:clamp(20px,6.5vw,28px);overflow-wrap:anywhere}
    @media(prefers-reduced-motion:no-preference){.rp-win{animation:rp-win-in .42s ease-out}}
    @keyframes rp-win-in{from{opacity:0;transform:translateY(12px) scale(.96)}}
    html.locked .rp-party,html:not(.authed) .rp-party{display:none}
  `;

  // ---- зарралар
  const live = new Map<HTMLCanvasElement,CardState>(); // canvas -> {ctx,w,h,P,vis}
  const cardFX = () => window.RPR && !window.RPR.off && window.RPR.cardConfetti;
  function seed(st:CardState) {
    const n = Math.max(10, Math.min(28, Math.round((st.w * st.h) / 2600)));
    st.P = Array.from({ length: n }, () => ({
      x: Math.random() * st.w, y: Math.random() * st.h, r: 1.6 + Math.random() * 2.2,
      vy: 8 + Math.random() * 14, ph: Math.random() * 6.28, sw: 6 + Math.random() * 10,
      c: COLORS[(Math.random() * COLORS.length) | 0], sq: Math.random() < 0.5, rot: Math.random() * 6.28,
    }));
  }
  function size(cv:HTMLCanvasElement, st:CardState) {
    const fx = cardFX(); if (fx) return fx.size(cv, st);
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === st.w && h === st.h) return;
    st.w = w; st.h = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed(st);
  }
  function draw(st:CardState, t:number) {
    const fx = cardFX(); if (fx) return fx.draw(st, t);
    const { ctx, w, h } = st;
    ctx.clearRect(0, 0, w, h);
    const a = 0.12 + 0.08 * Math.sin(t / 380); // енгил яшил нур (pulse)
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
    g.addColorStop(0, 'rgba(34,197,94,' + a.toFixed(3) + ')');
    g.addColorStop(1, 'rgba(34,197,94,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (const p of st.P) {
      const x = p.x + Math.sin(t / 900 + p.ph) * p.sw;
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 0.85;
      if (p.sq) {
        ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot + t / 1200);
        ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore();
      } else { ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function step(st:CardState, dt:number) {
    const fx = cardFX(); if (fx) return fx.step(st, dt);
    for (const p of st.P) { p.y += (p.vy * dt) / 1000; if (p.y > st.h + 6) { p.y = -6; p.x = Math.random() * st.w; } }
  }

  const motionLoop = (cardFX() as CardFX|undefined)?.createLoop?.(live, drop, () => !!weak());
  let raf = 0, last = 0;
  function loop(t:number) {
    raf = 0;
    if (document.hidden || weak()) return;
    let any = false;
    if (t - last >= 1000 / FPS - 2) {
      const dt = Math.min(100, last ? t - last : 16);
      last = t;
      for (const [cv, st] of live) {
        if (!cv.isConnected) { drop(cv); continue; }
        if (!st.vis) continue;
        any = true; size(cv, st); step(st, dt); draw(st, t);
      }
    } else any = [...live.values()].some((s) => s.vis);
    if (any) raf = requestAnimationFrame(loop);
  }
  const kick = () => {
    if (motionLoop) return motionLoop.kick();
    if (weak() || document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  };
  document.addEventListener('visibilitychange', kick);
  if (MQ && MQ.addEventListener) MQ.addEventListener('change', () => { for (const [cv, st] of live) { size(cv, st); draw(st, 0); } kick(); });

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((E) => {
        for (const e of E) { const st = live.get(e.target as HTMLCanvasElement); if (st) st.vis = e.isIntersecting; }
        kick();
      })
    : null;
  function add(host:HTMLElement) {
    const cv = document.createElement('canvas');
    cv.className = 'rp-cf';
    cv.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.classList.add('rp-paid');
    host.insertBefore(cv, host.firstChild);
    const st = { ctx: cv.getContext('2d')!, w: 0, h: 0, P: [], vis: !io };
    live.set(cv, st);
    if (io) io.observe(cv);
    size(cv, st);
    draw(st, 0); // кучсиз телефонда шу биттаси қолади
    return cv;
  }
  function drop(cv:HTMLCanvasElement) {
    if (io) io.unobserve(cv);
    live.delete(cv);
    const host = cv.parentElement;
    cv.remove();
    if (host) { host.classList.remove('rp-paid'); if (host.style.position === 'relative') host.style.position = ''; }
  }

  // ---- қайси элементлар: умумий рўйхат (катта расмлар ва қаторлар) ва очилган машина карточкаси
  function hosts() {
    const out:[HTMLElement,string|undefined][] = [];
    const app = document.getElementById('app');
    if (!app) return out;
    for (const b of app.querySelectorAll<HTMLElement>('article.k1s [data-vopen], article.rp-listing [data-vopen]')) {
      const a = b.closest('article');
      if (a) out.push([a, b.dataset.vopen]);
    }
    if (typeof page !== 'undefined' && page === 'vehicles' && typeof vsel !== 'undefined' && vsel) {
      for (const h of app.querySelectorAll<HTMLElement>('.cv-hero')) out.push([h, vsel]);
    }
    return out;
  }
  let busy = false, on = true;
  function refresh() {
    if (busy) return;
    busy = true;
    try {
      const S = summary();
      checkDay(S);
      const want = new Set();
      for (const [h, vid] of hosts()) {
        const ok = on && !!(S && S.cars[vid!] && S.cars[vid!].state === 'paid');
        const cv = h.querySelector<HTMLCanvasElement>(':scope > canvas.rp-cf');
        if (ok) { want.add(cv || add(h)); }
        else if (cv) drop(cv);
      }
      for (const cv of [...live.keys()]) if (!want.has(cv)) drop(cv);
      kick();
    } finally {
      busy = false;
      if (mo) mo.takeRecords();
    }
  }
  let pend = 0;
  const soon = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; refresh(); }); };
  let mo:MutationObserver|null = null;
  function start() {
    const app = document.getElementById('app');
    if (!app) return setTimeout(start, 300);
    mo = new MutationObserver((M) => {
      if (busy) return;
      if (M.every((m) => [...m.addedNodes, ...m.removedNodes].every((n) => n.nodeType === 1 && (n as Element).classList && (n as Element).classList.contains('rp-cf')))) return;
      soon();
    });
    mo.observe(app, { childList: true, subtree: true });
    window.addEventListener('resize', () => { for (const [cv, st] of live) size(cv, st); });
    new MutationObserver(soon).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clearParty();else soon()});
    window.addEventListener('online',()=>{retryAt=0;(dayControl as {resetRetry?():void}|undefined)?.resetRetry?.();soon()});
    document.addEventListener('focusout',soon);
    setInterval(soon, 60000); // 00:00 (Тошкент) да кун алмашса ҳам қайта ҳисобланади
    refresh();
  }
  window.RPCF = { typedDay: () => !!dayControl, refresh, set: (v:unknown) => { on = !!v; refresh(); }, enabled: () => on, summary: () => summary(), count: () => live.size, running: () => motionLoop ? motionLoop.running() : !!raf, visible: () => [...live.values()].filter((s) => s.vis).length };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
