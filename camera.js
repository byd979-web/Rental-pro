// Илованинг ўз камераси: Telegram ойнасида capture ишламаса, getUserMedia билан расм олади.
function shoot(){return new Promise(async(res)=>{
 let stream;
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:3840},height:{ideal:2160}},audio:false})}catch(e){return res({err:e})}
 const w=document.createElement('div');
 w.id='camov';w.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column';
 w.innerHTML='<video playsinline autoplay muted style="flex:1;min-height:0;width:100%;object-fit:contain"></video><div style="display:flex;gap:12px;justify-content:center;padding:14px;background:#000"><button type="button" id="cx" style="padding:14px 22px;border-radius:12px;border:0;font-size:16px">Бекор</button><button type="button" id="cs" style="padding:18px 34px;border-radius:14px;border:0;font-size:18px;background:#e8c46a;font-weight:700;touch-action:manipulation">📸 Суратга олиш</button></div>';
 document.body.appendChild(w);
 const v=w.querySelector('video');v.srcObject=stream;
 try{const tr=stream.getVideoTracks()[0],cp=tr.getCapabilities&&tr.getCapabilities();if(cp&&cp.focusMode&&cp.focusMode.includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]})}catch{}
 const hint=document.createElement('div');hint.style.cssText='position:absolute;left:0;right:0;top:12px;text-align:center;color:#fff;font:14px sans-serif;text-shadow:0 1px 3px #000;padding:0 16px';hint.textContent='Ҳужжатни горизонтал тутинг, пастки машина қаторлари (<<<<) ёруғда, равшан кўринсин';w.appendChild(hint);
 const done=(f)=>{stream.getTracks().forEach(t=>t.stop());w.remove();res(f)};
 w.querySelector('#cx').onclick=()=>done(null);
 let busy=false;
 const snap=async(ev)=>{
  if(ev)ev.preventDefault();if(busy)return;
  for(let i=0;i<20&&!v.videoWidth;i++)await new Promise(r=>setTimeout(r,100));
  if(!v.videoWidth)return;busy=true;
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
  c.toBlob(b=>done(b?new File([b],'camera-'+Date.now()+'.jpg',{type:'image/jpeg'}):null),'image/jpeg',.92)};
 const cs=w.querySelector('#cs');cs.addEventListener('pointerup',snap);cs.addEventListener('click',snap);w.addEventListener('contextmenu',e=>e.preventDefault());
});}
document.addEventListener('click',async e=>{
 const inp=e.target;if(!(inp instanceof HTMLInputElement)||inp.type!=='file'||!inp.hasAttribute('capture')||inp._cam)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
 e.preventDefault();
 const r=await shoot();
 if(r&&r.err){inp._cam=1;inp.click();setTimeout(()=>{inp._cam=0},500);return}
 if(!r)return;
 const dt=new DataTransfer();dt.items.add(r);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));
},true);
