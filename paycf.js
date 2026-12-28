// Master update A2 (28.12, эга «Ха»): тўланган машина карточкасида кун бўйи майда конфетти ва енгил яшил нур.
// Дизайн ўзгармайди: карточканинг ўзига тегилмайди, фақат орқа фонга (контент остига) битта <canvas> қўйилади.
// Ҳолат paystatus.js дан (сервердаги ops, иловадаги rentDays/rdebt), localStorage ёки таймерга боғлиқ эмас.
// Тезлик: фақат экранда кўринган карточкалар ҳаракатланади (IntersectionObserver), битта requestAnimationFrame цикли,
// сониясига 30 кадр, орқа фонда тўхтайди; «ҳаракатни камайтириш» ёки кучсиз телефонда ҳаракатсиз битта расм.
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.RPPay) return;
  const MQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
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
  let memoKey = '', memo = null;
  function summary() {
    if (typeof today === 'undefined' || typeof list !== 'function' || typeof rentDays !== 'function' || typeof rdebt !== 'function') return null;
    const O = list('ops'), R = list('rentals'), V = list('vehicles');
    let s = 0, vd = 0;
    for (const o of O) { s += +o.amount || 0; if (o.void) vd++; }
    const key = today + '|' + O.length + '|' + s + '|' + vd + '|' + JSON.stringify(R).length + '|' + V.length;
    if (key === memoKey && memo) return memo;
    try {
      memo = RPPay.daySummary({ today, vehicles: V, rentals: R, ops: O, rentDays, rdebt });
    } catch (e) {
      memo = null;
    }
    memoKey = key;
    return memo;
  }

  // ---- зарралар
  const live = new Map(); // canvas -> {ctx,w,h,P,vis}
  function seed(st) {
    const n = Math.max(10, Math.min(28, Math.round((st.w * st.h) / 2600)));
    st.P = Array.from({ length: n }, () => ({
      x: Math.random() * st.w, y: Math.random() * st.h, r: 1.6 + Math.random() * 2.2,
      vy: 8 + Math.random() * 14, ph: Math.random() * 6.28, sw: 6 + Math.random() * 10,
      c: COLORS[(Math.random() * COLORS.length) | 0], sq: Math.random() < 0.5, rot: Math.random() * 6.28,
    }));
  }
  function size(cv, st) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === st.w && h === st.h) return;
    st.w = w; st.h = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed(st);
  }
  function draw(st, t) {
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
  function step(st, dt) {
    for (const p of st.P) { p.y += (p.vy * dt) / 1000; if (p.y > st.h + 6) { p.y = -6; p.x = Math.random() * st.w; } }
  }

  let raf = 0, last = 0;
  function loop(t) {
    raf = 0;
    if (document.hidden) return;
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
  const kick = () => { if (!raf && !weak() && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', kick);
  if (MQ && MQ.addEventListener) MQ.addEventListener('change', () => { for (const [cv, st] of live) { size(cv, st); draw(st, 0); } kick(); });

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((E) => {
        for (const e of E) { const st = live.get(e.target); if (st) st.vis = e.isIntersecting; }
        kick();
      })
    : null;
  function add(host) {
    const cv = document.createElement('canvas');
    cv.className = 'rp-cf';
    cv.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.classList.add('rp-paid');
    host.insertBefore(cv, host.firstChild);
    const st = { ctx: cv.getContext('2d'), w: 0, h: 0, P: [], vis: !io };
    live.set(cv, st);
    if (io) io.observe(cv);
    size(cv, st);
    draw(st, 0); // кучсиз телефонда шу биттаси қолади
    return cv;
  }
  function drop(cv) {
    if (io) io.unobserve(cv);
    live.delete(cv);
    const host = cv.parentElement;
    cv.remove();
    if (host) { host.classList.remove('rp-paid'); if (host.style.position === 'relative') host.style.position = ''; }
  }

  // ---- қайси элементлар: умумий рўйхат (катта расмлар ва қаторлар) ва очилган машина карточкаси
  function hosts() {
    const out = [];
    const app = document.getElementById('app');
    if (!app) return out;
    for (const b of app.querySelectorAll('article.k1s [data-vopen], article.rp-listing [data-vopen]')) {
      const a = b.closest('article');
      if (a) out.push([a, b.dataset.vopen]);
    }
    if (typeof page !== 'undefined' && page === 'vehicles' && typeof vsel !== 'undefined' && vsel) {
      for (const h of app.querySelectorAll('.cv-hero')) out.push([h, vsel]);
    }
    return out;
  }
  let busy = false, on = true;
  function refresh() {
    if (busy) return;
    busy = true;
    try {
      const S = summary();
      const want = new Set();
      for (const [h, vid] of hosts()) {
        const ok = on && !!(S && S.cars[vid] && S.cars[vid].state === 'paid');
        const cv = h.querySelector(':scope > canvas.rp-cf');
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
  let mo = null;
  function start() {
    const app = document.getElementById('app');
    if (!app) return setTimeout(start, 300);
    mo = new MutationObserver((M) => {
      if (busy) return;
      if (M.every((m) => [...m.addedNodes, ...m.removedNodes].every((n) => n.nodeType === 1 && n.classList && n.classList.contains('rp-cf')))) return;
      soon();
    });
    mo.observe(app, { childList: true, subtree: true });
    window.addEventListener('resize', () => { for (const [cv, st] of live) size(cv, st); });
    setInterval(soon, 60000); // 00:00 (Тошкент) да кун алмашса ҳам қайта ҳисобланади
    refresh();
  }
  window.RPCF = { refresh, set: (v) => { on = !!v; refresh(); }, enabled: () => on, summary: () => summary(), count: () => live.size, running: () => !!raf, visible: () => [...live.values()].filter((s) => s.vis).length };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
