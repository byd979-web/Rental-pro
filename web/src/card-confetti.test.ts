import {it, expect, vi, afterEach} from 'vitest';
import {size, seed, step, draw} from './card-confetti';

function state(w=100,h=100): Parameters<typeof seed>[0] {
  const ctx = {
    setTransform:vi.fn(),clearRect:vi.fn(),fillRect:vi.fn(),
    createRadialGradient:()=>({addColorStop:vi.fn()}),
    beginPath:vi.fn(),arc:vi.fn(),fill:vi.fn(),save:vi.fn(),
    translate:vi.fn(),rotate:vi.fn(),restore:vi.fn()
  } as unknown as CanvasRenderingContext2D;
  return {w,h,P:[],ctx};
}
afterEach(()=>{vi.unstubAllGlobals();vi.restoreAllMocks()});
it('bounds particle count on small, medium and large cards',()=>{
  for(const [w,h,count] of [[1,1,10],[260,200,20],[1200,800,28]]){
    const s=state(w,h); seed(s); expect(s.P).toHaveLength(count);
  }
});
it('caps pixel ratio, preserves particles on stable layout and resizes once',()=>{
  vi.stubGlobal('window',{devicePixelRatio:3});
  let width=360;
  const canvas={getBoundingClientRect:()=>({width,height:150})} as HTMLCanvasElement;
  const s=state(0,0);size(canvas,s);const p=s.P;
  expect([canvas.width,canvas.height]).toEqual([720,300]);
  size(canvas,s);expect(s.P).toBe(p);
  width=412;size(canvas,s);expect(s.P).not.toBe(p);
  expect(s.ctx.setTransform).toHaveBeenCalledTimes(2);
});
it('keeps the reduced-motion frame static and restores opacity',()=>{
  const s=state();seed(s);s.P[0].sq=true;s.P[1].sq=false;
  const initial=structuredClone(s.P);draw(s,0);
  expect(s.P).toEqual(initial);expect(s.ctx.globalAlpha).toBe(1);
  expect(s.ctx.arc).toHaveBeenCalled();expect(s.ctx.rotate).toHaveBeenCalled();
});
it('advances particles by elapsed time and wraps only past the bottom edge',()=>{
  const s=state();seed(s);const p=s.P[0];p.y=105;p.vy=10;
  step(s,100);expect(p.y).toBe(106);
  step(s,1);expect(p.y).toBe(-6);expect(p.x).toBeGreaterThanOrEqual(0);expect(p.x).toBeLessThan(s.w);
});
