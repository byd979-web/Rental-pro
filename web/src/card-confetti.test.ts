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

import {createLoop} from './card-confetti';
function fixture() {
  let callback:FrameRequestCallback;
  let reduced=false;
  const doc={hidden:false};
  vi.stubGlobal('document',doc);
  vi.stubGlobal('window',{devicePixelRatio:1});
  vi.stubGlobal('requestAnimationFrame',vi.fn((f:FrameRequestCallback)=>{callback=f;return 0}));
  vi.stubGlobal('cancelAnimationFrame',vi.fn());
  const cv={isConnected:true,getBoundingClientRect:()=>({width:100,height:100})};
  const st={...state(),vis:true};
  const live=new Map([[cv as HTMLCanvasElement,st]]);
  const api=createLoop(live,c=>live.delete(c),()=>reduced);
  return {api,st,doc,cv,live,tick:(t:number)=>callback(t),reduce:(v:boolean)=>{reduced=v;api.kick()}};
}
it('stops immediately on reduced motion and resumes only once',()=>{
  const {api,tick,reduce,live}=fixture();
  api.kick();tick(100);expect(api.running()).toBe(true);
  reduce(true);expect(api.running()).toBe(false);
  expect(cancelAnimationFrame).toHaveBeenCalledWith(0);
  expect(live.size).toBe(1);
  reduce(false);api.kick();expect(requestAnimationFrame).toHaveBeenCalledTimes(3);
});
it('checks motion before drawing and suspends a hidden page',()=>{
  const {api,tick,doc,st}=fixture();api.kick();doc.hidden=true;tick(100);
  expect(st.ctx.clearRect).not.toHaveBeenCalled();expect(api.running()).toBe(false);
  doc.hidden=false;api.kick();tick(400);expect(st.ctx.clearRect).toHaveBeenCalledTimes(1);
});
it('throttles frames and releases disconnected cards',()=>{
  const {api,tick,cv,st,live}=fixture();api.kick();tick(100);tick(116);tick(133);
  expect(st.ctx.clearRect).toHaveBeenCalledTimes(2);
  st.vis=false;tick(170);expect(api.running()).toBe(false);
  cv.isConnected=false;api.kick();tick(200);expect(live.size).toBe(0);
});
