// Илованинг ўз камераси: Telegram ойнасида capture ишламаса, getUserMedia билан расм олади.
function shoot(){return new Promise(async(res)=>{
 let stream;
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false})}catch(e){return res({err:e})}
 const w=document.createElement('div');
 w.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column';
 w.innerHTML='<video playsinline autoplay muted style="flex:1;min-height:0;width:100%;object-fit:contain"></video><div style="display:flex;gap:12px;justify-content:center;padding:14px;background:#000"><button type="button" id="cx" style="padding:14px 22px;border-radius:12px;border:0;font-size:16px">Бекор</button><button type="button" id="cs" style="padding:14px 28px;border-radius:12px;border:0;font-size:16px;background:#e8c46a;font-weight:700">📸 Суратга олиш</button></div>';
 document.body.appendChild(w);
 const v=w.querySelector('video');v.srcObject=stream;
 const done=(f)=>{stream.getTracks().forEach(t=>t.stop());w.remove();res(f)};
 w.querySelector('#cx').onclick=()=>done(null);
 w.querySelector('#cs').onclick=()=>{
  if(!v.videoWidth)return;
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
  c.toBlob(b=>done(b?new File([b],'camera-'+Date.now()+'.jpg',{type:'image/jpeg'}):null),'image/jpeg',.92)};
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
