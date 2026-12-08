// Rental Pro — паспорт / ID карта MRZ (икки ёки уч қаторли ICAO 9303) ўқувчи.
// Расмдан ўқилган матндан Ф.И.Ш., ҳужжат рақами, ЖШШИР, туғилган сана ва муддатни ажратиб олади. Назорат рақамлари текширилади.
const W=[7,3,1];
const val=c=>c==='<'?0:/[0-9]/.test(c)?+c:c.charCodeAt(0)-55;
export const check=s=>[...s].reduce((a,c,i)=>a+val(c)*W[i%3],0)%10;
const fixDigits=s=>s.replace(/O/g,'0').replace(/[IL]/g,'1').replace(/Z/g,'2').replace(/S/g,'5').replace(/B/g,'8').replace(/G/g,'6').replace(/Q/g,'0');
const fixAlpha=s=>s.replace(/0/g,'O').replace(/1/g,'I').replace(/5/g,'S').replace(/8/g,'B').replace(/2/g,'Z');
const okChk=(s,d)=>String(check(fixDigits(s)))===fixDigits(d);
function ymd(s,kind){s=fixDigits(s);if(!/^\d{6}$/.test(s))return'';const yy=+s.slice(0,2),mm=s.slice(2,4),dd=s.slice(4,6);
  if(+mm<1||+mm>12||+dd<1||+dd>31)return'';const cur=new Date().getFullYear()%100;
  const y=kind==='exp'?2000+yy:(yy>cur?1900+yy:2000+yy);return `${y}-${mm}-${dd}`}
function names(f){const [sur,...rest]=f.replace(/<+$/,'').split('<<');return{surname:(sur||'').replace(/</g,' ').trim(),given:rest.join(' ').replace(/</g,' ').trim()}}
function docNo(s){const n=s.replace(/</g,'');const m=n.match(/^([A-Z]{2})(\d{7})$/);return m?m[1]+' '+m[2]:n}
const pinfl=(...ss)=>{for(const s of ss){const m=fixDigits(s.replace(/</g,'')).match(/\d{14}/);if(m)return m[0]}return''};

// Матндан MRZ қаторларини топиш: узун, фақат A-Z 0-9 < белгили қаторлар
export function parseMRZ(text){
  const lines=String(text||'').toUpperCase().split(/\r?\n/).map(l=>l.replace(/[^A-Z0-9<]/g,'').replace(/([LKCSI])\1{3,}/g,m=>'<'.repeat(m.length))).filter(l=>l.length>=26);
  // TD3 (паспорт): 2 қатор x 44
  for(let i=0;i+1<lines.length;i++){
    const a=lines[i],b=lines[i+1];
    if(a.length>=40&&b.length>=40&&/^[P][A-Z<]/.test(a)){
      const A=a.slice(0,44).padEnd(44,'<'),B=b.slice(0,44).padEnd(44,'<');
      const nm=names(A.slice(5));
      const r={type:'passport',country:A.slice(2,5),...nm,number:docNo(B.slice(0,9).replace(/</g,'')),
        birth:ymd(B.slice(13,19),'birth'),sex:B[20],expiry:ymd(B.slice(21,27),'exp'),pinfl:pinfl(B.slice(28,42),B)};
      r.valid=okChk(B.slice(0,9),B[9])&&okChk(B.slice(13,19),B[19])&&okChk(B.slice(21,27),B[27]);
      if(r.number||r.surname)return r;
    }
  }
  // TD1 (ID карта): 3 қатор x 30
  for(let i=0;i+2<lines.length;i++){
    const a=lines[i],b=lines[i+1],c=lines[i+2];
    if(a.length>=28&&b.length>=28&&c.length>=20&&/^[IAC][A-Z<]/.test(a)){
      const A=a.slice(0,30).padEnd(30,'<'),B=b.slice(0,30).padEnd(30,'<'),C=c.slice(0,30).padEnd(30,'<');
      const nm=names(C);
      const r={type:'id',country:A.slice(2,5),...nm,number:docNo(A.slice(5,14).replace(/</g,'')),
        birth:ymd(B.slice(0,6),'birth'),sex:B[7],expiry:ymd(B.slice(8,14),'exp'),pinfl:pinfl(A.slice(15),B.slice(18),A+B)};
      r.valid=okChk(A.slice(5,14),A[14])&&okChk(B.slice(0,6),B[6])&&okChk(B.slice(8,14),B[14]);
      if(r.number||r.surname)return r;
    }
  }
  return null;
}
const cap=s=>s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
export const fullName=r=>cap([r.surname,r.given].filter(Boolean).join(' '));

// ---- Расмни тайёрлаш ва OCR ----
let worker=null,loading=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('OCR юкланмади'));document.head.append(s)})}
async function getWorker(progress){
  if(worker)return worker;
  if(!loading)loading=(async()=>{
    const base=new URL('vendor/tess/',document.baseURI).href;
    if(!window.Tesseract)await loadScript(base+'tesseract.min.js');
    const w=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base,gzip:true,workerBlobURL:false,
      logger:m=>{if(m.status&&progress)progress(m.status,m.progress||0)}});
    await w.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<',tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
    worker=w;return w})();
  return loading;
}
async function toCanvas(file,crop,width){
  const bmp=await createImageBitmap(file);
  const sy=Math.floor(bmp.height*crop),sh=bmp.height-sy;
  const sc=width/bmp.width,c=document.createElement('canvas');c.width=width;c.height=Math.round(sh*sc);
  const g=c.getContext('2d');g.drawImage(bmp,0,sy,bmp.width,sh,0,0,c.width,c.height);
  const im=g.getImageData(0,0,c.width,c.height),d=im.data;let lo=255,hi=0;
  for(let i=0;i<d.length;i+=4){const y=.299*d[i]+.587*d[i+1]+.114*d[i+2];d[i]=y;if(y<lo)lo=y;if(y>hi)hi=y}
  const k=255/Math.max(40,hi-lo);
  for(let i=0;i<d.length;i+=4){const y=Math.max(0,Math.min(255,(d[i]-lo)*k));d[i]=d[i+1]=d[i+2]=y>150?255:y<90?0:y;d[i+3]=255}
  g.putImageData(im,0,0);return c;
}
// Расм фayлидан MRZ ўқиш. Бир нечта кесим ва ўлчамни синайди.
export async function scanDocument(file,progress){
  const w=await getWorker(progress);
  for(const[crop,width]of[[.55,1800],[.4,1800],[.0,2000],[.55,1300]]){
    const c=await toCanvas(file,crop,width);
    const{data}=await w.recognize(c);
    const r=parseMRZ(data.text);
    if(r&&(r.valid||r.number))return{...r,raw:data.text};
  }
  return null;
}
