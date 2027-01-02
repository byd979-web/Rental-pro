// 4-босқич (25.12): иловада катта JPEG расм сақлашдан олдин кичраяди, кичиги ва PNG ўзгармайди. Браузерда (Chromium) текширилади.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const {chromium}=require('playwright');
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
const src=fs.readFileSync(path.resolve(__dirname,'../backend.js'),'utf8');
const fn=src.slice(src.indexOf('async function shrinkJpeg'),src.search(/const assets\s*=\s*\{\s*upload\s*:/));
assert(fn.length>100,'shrinkJpeg топилмади');
assert(/if\s*\(type\s*===\s*'image\/jpeg'\)\s*blob\s*=\s*await shrinkJpeg\(blob\);/.test(src),'upload ичида фақат JPEG кичраяди');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage();await p.setContent('<html><body></body></html>');
 const r=await p.evaluate(async fn=>{
  const shrinkJpeg=new Function(fn+';return shrinkJpeg')();
  const make=async(w,h,q,type='image/jpeg')=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
   for(let i=0;i<4000;i++){x.fillStyle=`hsl(${i*37%360},70%,${30+i%40}%)`;x.fillRect((i*97)%w,(i*53)%h,40,30)}
   x.fillStyle='#000';x.font='60px sans-serif';x.fillText('AB 1234567 · 01.02.2030',40,120);
   return await new Promise(r=>c.toBlob(r,type,q))};
  const dims=async bl=>{const bm=await createImageBitmap(bl);return [bm.width,bm.height]};
  const big=await make(4000,3000,0.95),out=await shrinkJpeg(big);
  const small=await make(600,400,0.7),out2=await shrinkJpeg(small);
  const mid=await make(1600,1200,1),out3=await shrinkJpeg(mid);
  const bad=new Blob([new Uint8Array(400000).fill(255)],{type:'image/jpeg'}),out4=await shrinkJpeg(bad);
  return {big:big.size,out:out.size,outType:out.type,d:await dims(out),small:small.size,same2:out2===small,mid:mid.size,out3:out3.size,d3:await dims(out3),same4:out4===bad};
 },fn);
 console.log(JSON.stringify(r));
 ok(r.big>307200&&r.out<r.big/2,'катта расм камида 2 баравар кичрайди ('+Math.round(r.big/1024)+' КБ → '+Math.round(r.out/1024)+' КБ)');
 ok(Math.max(...r.d)===1800&&r.outType==='image/jpeg','узун томони 1800 пиксел, JPEG');
 ok(r.same2,'300 КБ дан кичик расм ўзгармайди');
 ok(r.out3<=r.mid&&Math.max(...r.d3)===1600,'1800 дан кичик, лекин оғир расм ўлчами сақланиб, фақат сиқилади');
 ok(r.same4,'бузуқ файл бўлса асл ҳолича қолади');
 console.log('✅ Расм сиқиш: ҳаммаси жойида');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
