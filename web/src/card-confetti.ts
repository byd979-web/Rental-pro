// Shared by car cards and the vehicle detail view. No access to payment records.
type Particle = {
  x: number; y: number; r: number; vy: number; ph: number; sw: number;
  c: string; sq: boolean; rot: number;
};
type State = { ctx: CanvasRenderingContext2D; w: number; h: number; P: Particle[] };
const COLORS = ['#22c55e', '#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#fb923c'];

export function seed(st: State) {
  const n = Math.max(10, Math.min(28, Math.round((st.w * st.h) / 2600)));
  st.P = Array.from({ length: n }, () => ({
    x: Math.random() * st.w, y: Math.random() * st.h, r: 1.6 + Math.random() * 2.2,
    vy: 8 + Math.random() * 14, ph: Math.random() * 6.28, sw: 6 + Math.random() * 10,
    c: COLORS[(Math.random() * COLORS.length) | 0], sq: Math.random() < 0.5, rot: Math.random() * 6.28,
  }));
}
export function size(cv: HTMLCanvasElement, st: State) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (w === st.w && h === st.h) return;
  st.w = w; st.h = h;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  seed(st);
}
export function draw(st: State, t: number) {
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
export function step(st: State, dt: number) {
  for (const p of st.P) { p.y += (p.vy * dt) / 1000; if (p.y > st.h + 6) { p.y = -6; p.x = Math.random() * st.w; } }
}


// One frame request for the entire fleet. Pause without losing the paid marker.
export function createLoop(
  live: Map<HTMLCanvasElement, State & {vis: boolean}>,
  drop: (canvas: HTMLCanvasElement) => void,
  reduced: () => boolean
) {
  let pending: number | null = null;
  let last: number | null = null;
  function kick() {
    if (document.hidden || reduced() || !live.size) {
      if (pending !== null) cancelAnimationFrame(pending);
      pending = last = null;
      return;
    }
    if (pending === null) pending = requestAnimationFrame(frame);
  }
  function frame(time: number) {
    pending = null;
    if (document.hidden || reduced()) { last = null; return; }
    if (last !== null && time - last < 1000 / 30 - 2) { kick(); return; }
    const elapsed = last === null ? 16 : Math.min(time - last, 100);
    let visible = false;
    for (const [canvas,state] of live) {
      if (!canvas.isConnected) { drop(canvas); continue; }
      if (!state.vis) continue;
      visible = true;
      size(canvas,state);
      step(state,elapsed);
      draw(state,time);
    }
    last = visible ? time : null;
    if (visible) kick();
  }
  return {kick, running: () => pending !== null};
}
