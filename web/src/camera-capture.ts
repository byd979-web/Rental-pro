// Typed camera interaction controller. The legacy browser retains its original fallback.
import type {CameraStep} from './camera-geometry';
type CameraCapabilities=MediaTrackCapabilities & {focusMode?:string[];zoom?:{min?:number;max?:number}};
type CameraConstraint=MediaTrackConstraintSet & {focusMode?:string;zoom?:number};
export type CameraResult=File[]|null|{err:unknown};
export function shoot(steps:CameraStep[],geometry:typeof import("./camera-geometry")):Promise<CameraResult>{return new Promise<CameraResult>(async(res)=>{
 let stream:MediaStream;
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1920}},audio:false})}catch(e){return res({err:e})}
 const w=document.createElement('div');w.id='camov';
 w.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;touch-action:manipulation;user-select:none';
 w.innerHTML='<video playsinline autoplay muted style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>'
  +'<div id="cfr" style="position:absolute;border:3px solid #e8c46a;border-radius:14px;box-shadow:0 0 0 100vmax rgba(0,0,0,.55);pointer-events:none"></div>'
  +'<div id="cti" style="position:absolute;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 10px;text-align:center;color:#fff;font:600 16px sans-serif;text-shadow:0 1px 3px #000;background:linear-gradient(#000a,transparent)"></div>'
  +'<div style="position:absolute;left:0;right:0;bottom:0;display:flex;gap:12px;justify-content:center;align-items:center;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,#000b)"><button type="button" id="cx" style="white-space:nowrap;padding:14px 18px;border-radius:12px;border:0;font-size:15px">Бекор</button><button type="button" id="cs" style="padding:18px 30px;border-radius:14px;border:0;font-size:18px;background:#e8c46a;font-weight:700;touch-action:manipulation;white-space:nowrap">📸 Олиш</button><button type="button" id="ck" style="white-space:nowrap;padding:14px 18px;border-radius:12px;border:0;font-size:15px;display:none">Ўтказиш</button></div>';
 document.body.appendChild(w);
 const v=w.querySelector<HTMLVideoElement>('video')!,fr=w.querySelector<HTMLElement>('#cfr')!,ti=w.querySelector<HTMLElement>('#cti')!,cs=w.querySelector<HTMLButtonElement>('#cs')!,ck=w.querySelector<HTMLButtonElement>('#ck')!;
 v.srcObject=stream;
 const tr=stream.getVideoTracks()[0];
 try{const cp=tr.getCapabilities&&tr.getCapabilities() as CameraCapabilities;
  if(cp&&cp.focusMode&&cp.focusMode.includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'} as CameraConstraint]}).catch(()=>{});
  if(cp&&cp.zoom){const mn=cp.zoom.min||1,mx=cp.zoom.max||1,z0=Math.min(mx,Math.max(mn,1.6));
   tr.applyConstraints({advanced:[{zoom:z0} as CameraConstraint]}).catch(()=>{});
   const zr=document.createElement('input');zr.type='range';zr.min=String(mn);zr.max=String(mx);zr.step=String((mx-mn)/50||.1);zr.value=String(z0);
   zr.style.cssText='position:absolute;left:8%;right:8%;bottom:calc(92px + env(safe-area-inset-bottom,0px));width:84%';
   zr.oninput=()=>tr.applyConstraints({advanced:[{zoom:+zr.value} as CameraConstraint]}).catch(()=>{});w.appendChild(zr)}}catch{}
 const shots:Promise<File>[]=[];let i=0,busy=false,closed=false;
 const finish=async(val?:null)=>{if(closed)return;closed=true;tr.stop&&stream.getTracks().forEach(t=>t.stop());w.remove();res(val===null?null:await Promise.all(shots))};
 const rect=()=>geometry.cameraFrame(w.clientWidth,w.clientHeight,steps[i].r);
 const show=()=>{const s=steps[i],R=rect();
  ti.innerHTML=(steps.length>1?`${i+1}/${steps.length} · `:'')+(s.t||'Суратга олинг')+(R.none?'':'<div style="font:400 13px sans-serif;margin-top:4px">Ҳужжатни рамкага сиғдиринг</div>');
  fr.style.display=R.none?'none':'block';
  if(!R.none){fr.style.left=R.x+'px';fr.style.top=R.y+'px';fr.style.width=R.w+'px';fr.style.height=R.h+'px'}
  ck.style.display=(i>0&&s.skip!==false&&steps.length>1)?'block':'none';
  cs.textContent="📸 Олиш";busy=false;try{v.play()?.catch?.(()=>{})}catch{}};
 const crop=()=>{const C=geometry.cameraCrop(rect(),w.clientWidth,w.clientHeight,v.videoWidth,v.videoHeight),c=document.createElement('canvas');c.width=C.width;c.height=C.height;c.getContext('2d')!.drawImage(v,C.sx,C.sy,C.sw,C.sh,0,0,c.width,c.height);return c};
 const snap=(ev:Event)=>{
  if(ev)ev.preventDefault();if(busy||!v.videoWidth)return;busy=true;
  const c=crop();v.pause();cs.textContent='✔';
  shots.push(new Promise<File>(r=>c.toBlob(b=>r(new File([b!],'camera-'+Date.now()+'-'+(shots.length+1)+'.jpg',{type:'image/jpeg'})),'image/jpeg',.92)));
  setTimeout(()=>{if(i>=steps.length-1)finish();else{i++;show()}},350)};
 cs.addEventListener('pointerdown',snap);cs.addEventListener('click',snap);
 ck.onclick=()=>finish();
 w.querySelector<HTMLButtonElement>('#cx')!.onclick=()=>{shots.length=0;finish(null)};
 w.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('resize',()=>{if(!closed)show()});
 show();
});}
