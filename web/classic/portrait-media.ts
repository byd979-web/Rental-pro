
type PortraitMask={width:number;height:number;getAsFloat32Array():Float32Array;close?:()=>void};
type PortraitSegmenter={segment(c:HTMLCanvasElement):{confidenceMasks?:PortraitMask[]}};
type PortraitDetector={detect(c:HTMLCanvasElement):{detections?:{boundingBox?:{originX:number;originY:number;width:number;height:number};categories?:{score:number}[];keypoints?:{x:number;y:number}[]}[]}};
type VisionFiles={forVisionTasks(base:string):Promise<unknown>};
type PortraitVisionSegment={FilesetResolver:VisionFiles;ImageSegmenter:{createFromOptions(fs:unknown,opt:unknown):Promise<PortraitSegmenter>}};
type PortraitVisionFace={FilesetResolver:VisionFiles;FaceDetector:{createFromOptions(fs:unknown,opt:unknown):Promise<PortraitDetector>}};
type PortraitBox={x:number;y:number;w:number;h:number;s:number};
type PortraitResult={url:string;score:number;c:HTMLCanvasElement;d:PortraitBox;deg:number;from:string};
type PortraitCandidate=PortraitResult&{on:boolean;had:boolean};
type PortraitDocument={kind?:string;side?:string;asset:string;fixedFrom?:string;void?:boolean};
declare const page:string,today:string;
declare function fileList(k:string):PortraitDocument[];declare function isImg(d:PortraitDocument):boolean;declare function list(k:'drivers'):{id:string;name?:string;void?:boolean}[];declare function list(k:'documents'):PortraitDocument[];
declare function render():void;declare function msg(s:string,success?:boolean):void;
declare function save(k:string,id:string,v:{link:string;kind:string;name:string;asset:string;date:string;ts:number;fixedFrom?:string;turned?:number}):Promise<unknown>;
interface Window{assetData?:(id:string)=>Promise<string>;FCO_TEST?:boolean;claude?:{use(k:'assets'):Promise<{upload(blob:Blob):Promise<{id:string}>}|null>}}
// BEGIN PART portrait-sticker-cache
const STK:Record<string,string>={},STKF:Record<string,number>={},stkQ:string[]=[];let stkBusy=false,stkSeg:PortraitSegmenter|null=null,stkRT=0;
const stkDB=()=>new Promise<IDBDatabase>((ok,no)=>{try{const q=indexedDB.open('rp-stk2',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});
async function stkLoad(){try{const db=await stkDB();await new Promise<void>(ok=>{const tx=db.transaction('s','readonly'),st=tx.objectStore('s'),c=st.openCursor();c.onsuccess=()=>{const r=c.result;if(r){STK[r.key as string]=r.value;r.continue()}else ok()};c.onerror=()=>ok()});if(Object.keys(STK).length&&typeof render==='function')render()}catch(e){}}
async function stkPut(id:string,v:string){try{const db=await stkDB();db.transaction('s','readwrite').objectStore('s').put(v,id)}catch(e){}}
function stkWant(id:string){if(!id||STK[id]||STKF[id]||stkQ.includes(id)||!window.assetData||!window.indexedDB||navigator.webdriver)return;stkQ.push(id);setTimeout(stkRun,1500)}
async function stkModel(){if(stkSeg)return stkSeg;const base=new URL('vendor/mp/',location.href).href;const{FilesetResolver,ImageSegmenter}=await import(base+'vision_bundle.mjs') as PortraitVisionSegment;
 const fs=await FilesetResolver.forVisionTasks(base+'wasm');stkSeg=await ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:base+'selfie_segmenter.tflite',delegate:'CPU'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});return stkSeg!}
const stkImg=(src:string)=>new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
// Расмдан одамни кесиб олади. Ишончсиз бўлса null қайтаради (асл расм қолади).
async function stkCut(img:HTMLImageElement,seg:PortraitSegmenter){const M=1024,k=Math.min(1,M/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height)),w=Math.max(1,Math.round((img.naturalWidth||img.width)*k)),h=Math.max(1,Math.round((img.naturalHeight||img.height)*k));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(img,0,0,w,h);
 const res=seg.segment(c),ms=res.confidenceMasks||[];if(!ms.length)return null;const m=ms[ms.length-1],mw=m.width,mh=m.height,a=m.getAsFloat32Array();
 const at=(px:number,py:number)=>a[Math.min(mh-1,Math.floor(py*mh/h))*mw+Math.min(mw-1,Math.floor(px*mw/w))];
 const edge=(at(1,1)+at(w-2,1)+at(1,h-2)+at(w-2,h-2))/4,mid=at(w/2,h/2),inv=edge>mid;
 const D_=x.getImageData(0,0,w,h),p=D_.data;let n=0,x0=w,y0=h,x1=0,y1=0;
 for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){let v=at(xx,yy);if(inv)v=1-v;const al=v<=.35?0:v>=.65?255:Math.round((v-.35)/.3*255);p[(yy*w+xx)*4+3]=al;if(al>127){n++;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}}
 ms.forEach(q=>q.close&&q.close());const f=n/(w*h);if(f<.06||f>.96)return null;
 x.putImageData(D_,0,0);const pad=Math.round(Math.max(x1-x0,y1-y0)*.04),cx=Math.max(0,x0-pad),cy=Math.max(0,y0-pad),cw=Math.min(w,x1+pad+1)-cx,ch=Math.min(h,y1+pad+1)-cy;
 const S=640,s=Math.min(1,S/Math.max(cw,ch)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*s));o.height=Math.max(1,Math.round(ch*s));o.getContext('2d')!.drawImage(c,cx,cy,cw,ch,0,0,o.width,o.height);
 return o.toDataURL('image/png')}
function stkPre(img:HTMLImageElement){try{const M=512,k=Math.min(1,M/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height)),w=Math.max(1,Math.round((img.naturalWidth||img.width)*k)),h=Math.max(1,Math.round((img.naturalHeight||img.height)*k));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(img,0,0,w,h);const p=x.getImageData(0,0,w,h).data;
 let t=0,n=0,x0=w,y0=h,x1=0,y1=0;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const al=p[(yy*w+xx)*4+3];if(al<20)t++;if(al>127){n++;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}}
 if(t/(w*h)<.03||n/(w*h)<.06)return null;const cw=x1-x0+1,ch=y1-y0+1,S=256,s=Math.min(1,S/Math.max(cw,ch)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*s));o.height=Math.max(1,Math.round(ch*s));o.getContext('2d')!.drawImage(c,x0,y0,cw,ch,0,0,o.width,o.height);return o.toDataURL('image/png')}catch(e){return null}}
async function stkRun(){if(stkBusy)return;stkBusy=true;try{while(stkQ.length){const id=stkQ.shift()!;try{const src=await window.assetData!(id);if(!src){STKF[id]=1;continue}const im=await stkImg(src);const out=stkPre(im)||await stkCut(im,await stkModel());if(out){STK[id]=out;stkPut(id,out);clearTimeout(stkRT);stkRT=setTimeout(()=>{if(typeof render==='function'&&!(document.activeElement&&document.activeElement.closest('form')))render()},300)}else STKF[id]=1}catch(e){STKF[id]=1;console.warn('stk',e)}}}finally{stkBusy=false}}
if(window.indexedDB)stkLoad();
// END PART portrait-sticker-cache
// BEGIN PART portrait-face-crop
let fcDet:PortraitDetector|null=null;const FC:{busy:boolean;done:number;total:number;res:Record<string,PortraitCandidate>;none:(string|undefined)[];nodoc:(string|undefined)[];saved:number;ran:boolean}={busy:false,done:0,total:0,res:{},none:[],nodoc:[],saved:0,ran:false};
async function fcModel(){if(fcDet)return fcDet;const base=new URL('vendor/mp/',location.href).href;const{FilesetResolver,FaceDetector}=await import(base+'vision_bundle.mjs') as PortraitVisionFace;
 const fs=await FilesetResolver.forVisionTasks(base+'wasm');fcDet=await FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:base+'blaze_face_short_range.tflite',delegate:'CPU'},runningMode:'IMAGE',minDetectionConfidence:.7});return fcDet!}
const fcDocs=(id:string)=>fileList('d:'+id).filter(x=>isImg(x)&&['Паспорт','Гувоҳнома','Бошқа',''].includes(x.kind||'')&&x.side!=='back').slice(0,6);
function fcRot(img:HTMLImageElement,deg:number){const W0=img.naturalWidth||img.width,H0=img.naturalHeight||img.height,k=Math.min(1,1400/Math.max(W0,H0)),w=Math.round(W0*k),h=Math.round(H0*k),sw=deg%180!==0;
 const c=document.createElement('canvas');c.width=sw?h:w;c.height=sw?w:h;const x=c.getContext('2d',{willReadFrequently:true})!;x.translate(c.width/2,c.height/2);x.rotate(deg*Math.PI/180);x.drawImage(img,-w/2,-h/2,w,h);return c}
function fcFind(det:PortraitDetector,c:HTMLCanvasElement){const out:PortraitBox[]=[],W=c.width,H=c.height;
 const run=(sx:number,sy:number,sw:number,sh:number)=>{const t=document.createElement('canvas'),k=Math.min(1,640/Math.max(sw,sh));t.width=Math.round(sw*k);t.height=Math.round(sh*k);t.getContext('2d')!.drawImage(c,sx,sy,sw,sh,0,0,t.width,t.height);
  for(const d of (det.detect(t).detections||[])){const b=d.boundingBox!,s=(d.categories&&d.categories[0]&&d.categories[0].score)||0,kp=d.keypoints||[];
   // юз тик турибдими: кўзлар ёнма-ён, оғиз кўздан пастда (ёнбош ётган юз олинмайди)
   if(kp.length<4)continue;const P=(i:number)=>({x:kp[i].x*t.width,y:kp[i].y*t.height}),e0=P(0),e1=P(1),mo=P(3),dx=Math.abs(e0.x-e1.x),dy=Math.abs(e0.y-e1.y);
   if(!(dx>4&&dy<.45*dx&&mo.y-(e0.y+e1.y)/2>.4*dx))continue;
   const bw=b.width/k,bh=b.height/k;if(bw>.8*Math.min(W,H)||bh>.8*Math.min(W,H))continue;
   out.push({x:sx+b.originX/k,y:sy+b.originY/k,w:bw,h:bh,s})}};
 run(0,0,W,H);const f=.55;for(const ox of[0,1-f])for(const oy of[0,1-f])run(Math.round(W*ox),Math.round(H*oy),Math.round(W*f),Math.round(H*f));
 return out.filter(d=>d.w>=24&&d.h>=24).sort((a,b)=>b.s-a.s)[0]||null}
function fcCrop(c:HTMLCanvasElement,d:PortraitBox){const OW=480,OH=600,cw=Math.min(c.width,d.w*1.5),ch=Math.min(c.height,cw*OH/OW);let sx=d.x+d.w/2-cw/2,sy=d.y+d.h*.42-ch*.45;
 sx=Math.max(0,Math.min(c.width-cw,sx));sy=Math.max(0,Math.min(c.height-ch,sy));
 const o=document.createElement('canvas');o.width=OW;o.height=OH;const x=o.getContext('2d',{willReadFrequently:true})!;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(c,sx,sy,cw,ch,0,0,OW,OH);
 const I=x.getImageData(0,0,OW,OH),p=I.data,n=OW*OH,g=new Float32Array(n);for(let i=0;i<n;i++)g[i]=.299*p[i*4]+.587*p[i*4+1]+.114*p[i*4+2];
 let m=0,q=0,cnt=0;for(let yy=1;yy<OH-1;yy++)for(let xx=1;xx<OW-1;xx++){const i=yy*OW+xx,l=4*g[i]-g[i-1]-g[i+1]-g[i-OW]-g[i+OW];m+=l;q+=l*l;cnt++}const sharp=q/cnt-(m/cnt)**2;
 const H=new Uint32Array(256);for(let i=0;i<n;i++)H[Math.max(0,Math.min(255,g[i]|0))]++;let lo=0,hi=255,acc=0;for(let v=0;v<256;v++){acc+=H[v];if(acc>n*.005){lo=v;break}}acc=0;for(let v=255;v>=0;v--){acc+=H[v];if(acc>n*.005){hi=v;break}}
 const sc=hi-lo>40?255/(hi-lo):1,src=new Float32Array(p.length);for(let i=0;i<p.length;i++)src[i]=p[i];
 // кучли тиниқлаштириш: 5 нуқтали хиралаштиришдан фарқни икки баравар қўшиш (unsharp mask), кейин ёруғлик ва контраст
 const K=[1,4,6,4,1],tmp=new Float32Array(p.length),bl=new Float32Array(p.length),cl=(v:number,a:number,b:number)=>v<a?a:v>b?b:v;
 for(let yy=0;yy<OH;yy++)for(let xx=0;xx<OW;xx++)for(let k=0;k<3;k++){let t=0;for(let r=-2;r<=2;r++)t+=K[r+2]*src[(yy*OW+cl(xx+r,0,OW-1))*4+k];tmp[(yy*OW+xx)*4+k]=t/16}
 for(let yy=0;yy<OH;yy++)for(let xx=0;xx<OW;xx++)for(let k=0;k<3;k++){let t=0;for(let r=-2;r<=2;r++)t+=K[r+2]*tmp[(cl(yy+r,0,OH-1)*OW+xx)*4+k];bl[(yy*OW+xx)*4+k]=t/16}
 const A=1.6;for(let i=0;i<n;i++)for(let k=0;k<3;k++){const j=i*4+k,v=src[j]+A*(src[j]-bl[j]);p[j]=(v-lo)*sc}
 x.putImageData(I,0,0);return{url:o.toDataURL('image/jpeg',.92),score:sharp*Math.min(1,d.w/140)*(.5+d.s/2)}}
// юзни 90° соат милли бўйича айлантириш (асл ҳужжат расмидан қайта кесилади, сифат йўқолмайди)
function fcTurn(r:PortraitCandidate){const c=r.c,d=r.d,o=document.createElement('canvas');o.width=c.height;o.height=c.width;const x=o.getContext('2d')!;x.translate(o.width,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);
 const nd={x:c.height-d.y-d.h,y:d.x,w:d.h,h:d.w,s:d.s},k=fcCrop(o,nd);return{...r,url:k.url,c:o,d:nd}}
async function fcDriver(det:PortraitDetector,id:string){let best:PortraitResult|null=null;
 for(const doc of fcDocs(id)){let src='';try{src=await window.assetData!(doc.asset)}catch{}if(!src)continue;let img;try{img=await stkImg(src)}catch{continue}
  let got:{c:HTMLCanvasElement;d:PortraitBox;deg:number}|null=null;for(const deg of[0,90,180,270]){const c=fcRot(img,deg),d=fcFind(det,c);if(d&&(!got||d.s>got.d.s+.02))got={c,d,deg};await new Promise(r=>setTimeout(r,0))}
  if(!got)continue;const r=fcCrop(got.c,got.d);if(!best||r.score>best.score)best={...r,c:got.c,d:got.d,deg:got.deg,from:doc.kind||'Ҳужжат'}}
 return best}
async function fcStart(){if(FC.busy)return;if(!window.assetData){msg('Ҳужжат расмларини очиб бўлмади. Иловани қайта очинг.');return}
 Object.assign(FC,{busy:true,done:0,res:{},none:[],nodoc:[],saved:0,ran:true});const ds=list('drivers').filter(d=>!d.void).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 const todo=ds.filter(d=>fcDocs(d.id).length);FC.nodoc=ds.filter(d=>!fcDocs(d.id).length).map(d=>d.name);FC.total=todo.length;render();
 try{const det=await fcModel();for(const d of todo){let r=null;try{r=await fcDriver(det,d.id)}catch(e){console.warn('fc',e)}
   const had=fileList('d:'+d.id).some(x=>x.kind==='Фото'&&isImg(x));if(r)FC.res[d.id]={...r,on:!had,had};else FC.none.push(d.name);FC.done++;if(page==='faces')render()}}
 catch(e){console.warn('fc',e);msg('Юзни топиш дастури очилмади. Интернетни текшириб, қайта босинг.')}finally{FC.busy=false;render()}}
async function fcSave(){const ids=Object.keys(FC.res).filter(i=>FC.res[i].on);if(!ids.length){msg('Ҳеч бир расм танланмаган.');return}
 const assets=await window.claude?.use('assets');if(!assets){msg('Файл омбори уланмаган. Иловани қайта очинг.');return}FC.busy=true;render();let ok=0;
 try{for(const id of ids){const r=FC.res[id];const blob=await (await fetch(r.url)).blob();const a=await assets.upload(blob);
   await save('documents',a.id,{link:'d:'+id,kind:'Фото',name:'yuz_'+today+'.jpg',asset:a.id,date:today,ts:Date.now()});ok++;delete FC.res[id]}
  msg(ok+' та ҳайдовчига расм қўйилди.',true)}catch(e){console.warn('fc',e);msg(ok+' таси сақланди, қолгани сақланмади. Қайта босинг.')}finally{FC.saved+=ok;FC.busy=false;render()}}
// END PART portrait-face-crop
// BEGIN PART portrait-review-rotation
document.addEventListener('click',e=>{const t=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest<HTMLElement>('[data-fcgo],[data-fcon],[data-fcsave],[data-fcrot],[data-fcall]');if(!t)return;
 if(t.dataset.fcgo){fcStart();return}if(t.dataset.fcsave){fcSave();return}
 if(t.dataset.fcall){const all=Object.values(FC.res).every(r=>r.on);Object.values(FC.res).forEach(r=>r.on=!all);render();return}
 if(t.dataset.fcrot){const r=FC.res[t.dataset.fcrot];if(r&&r.c){FC.res[t.dataset.fcrot]={...fcTurn(r),on:true};render()}return}
 const r=FC.res[t.dataset.fcon!];if(r){r.on=!r.on;render()}});
// v284: профил расми тескари ёки ёнбош турса, илова ўзи тик қилиб қўяди. Юз 4 томондан текширилади;
// бошқа томонда юз аниқ кўринса, расм бурилиб янги «Фото» бўлиб сақланади (эскиси ўчмайди). Ҳар расм бир марта текширилади.
const FCO:Record<string,number>={},fcoQ:[string,PortraitDocument][]=[];let fcoBusy=false;
const fcoSeen=(a:string)=>{try{return localStorage.getItem('fco:'+a)}catch{return null}},fcoMark=(a:string,v:string)=>{try{localStorage.setItem('fco:'+a,v)}catch{}};
function fcoWant(id:string,ph:PortraitDocument|null){if(!ph||ph.fixedFrom||FCO[ph.asset]||!window.assetData||(navigator.webdriver&&!window.FCO_TEST)||fcoSeen(ph.asset)||list('documents').some(x=>!x.void&&x.fixedFrom===ph.asset))return;FCO[ph.asset]=1;fcoQ.push([id,ph]);setTimeout(fcoRun,2500)}
async function fcoRun(){if(fcoBusy)return;fcoBusy=true;try{while(fcoQ.length){const[id,ph]=fcoQ.shift()!;try{await fcoFix(id,ph)}catch(e){console.warn('fco',e)}}}finally{fcoBusy=false}}
async function fcoFix(id:string,ph:PortraitDocument){const src=await window.assetData!(ph.asset);if(!src)return;const img=await stkImg(src),det=await fcModel(),sc:Record<number,number>={};
 for(const deg of[0,90,180,270]){const d=fcFind(det,fcRot(img,deg));sc[deg]=d?d.s:0;await new Promise(r=>setTimeout(r,0))}
 let best=0;for(const deg of[90,180,270])if(sc[deg]>sc[best]+.05)best=deg;
 if(best===0||sc[best]<.75){fcoMark(ph.asset,'ok');return}
 const W0=img.naturalWidth||img.width,H0=img.naturalHeight||img.height,sw=best%180!==0,c=document.createElement('canvas');c.width=sw?H0:W0;c.height=sw?W0:H0;
 const x=c.getContext('2d')!;x.translate(c.width/2,c.height/2);x.rotate(best*Math.PI/180);x.drawImage(img,-W0/2,-H0/2);
 const blob=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.93)),assets=await window.claude?.use('assets');if(!blob||!assets)return;
 const cur=fileList('d:'+id).filter(x=>x.kind==='Фото'&&isImg(x))[0];if(!cur||cur.asset!==ph.asset||list('documents').some(x=>!x.void&&x.fixedFrom===ph.asset)){fcoMark(ph.asset,'ok');return}
 const a=await assets.upload(blob);await save('documents',a.id,{link:'d:'+id,kind:'Фото',name:'yuz_'+today+'.jpg',asset:a.id,date:today,ts:Date.now(),fixedFrom:ph.asset,turned:best});fcoMark(ph.asset,'fixed');
 if(typeof render==='function'&&!(document.activeElement&&document.activeElement.closest('form')))render()}
// END PART portrait-review-rotation