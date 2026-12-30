// Захирадан тиклаш: JSON сақлаш → ёзувларни йўқотиш/бузиш → файлдан тиклаш → асл нусха билан таққослаш
const L=require('./lib.cjs');(async()=>{const {b,p,errs}=await L.open(390);
 const r=await p.evaluate(async DATA=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),out={};let file=null;const u=window.claude.use;window.claude={use:async k=>k==='downloads'?{save:async o=>{file=o;return{}}}:u(k)};
  const cmp=(A,B)=>{const d=[];const S=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort((a,b)=>a[0]<b[0]?-1:1)):v);for(const t of new Set([...Object.keys(A),...Object.keys(B)]))for(const id of new Set([...Object.keys(A[t]||{}),...Object.keys(B[t]||{})])){const a=S(A[t]?.[id]),b=S(B[t]?.[id]);if(a!==b){const X=A[t]?.[id]||{},Y=B[t]?.[id]||{};d.push(t+'/'+id+' '+[...new Set([...Object.keys(X),...Object.keys(Y)])].filter(k=>S(X[k])!==S(Y[k])).map(k=>k+': '+S(X[k])+' → '+S(Y[k])).join('; ').slice(0,200))}}return d};
  for(const mode of ['missing','full']){__load(DATA,{page:'backup',db:1});await exportFile('json');const orig=JSON.parse(JSON.stringify(D)),blob=new File([file.data],file.filename);
   for(const t of ['ops','rentals','vehicles','drivers','fines','documents','acts','contracts']){const ids=Object.keys(D[t]||{});ids.slice(0,2).forEach(i=>delete D[t][i]);if(mode==='full'&&ids[2])D[t][ids[2]]={...D[t][ids[2]],note:'бузилган',amount:1}}
   const lost=cmp(orig,D).length;const L0=await readBackup(blob,mode==='full');let e='';try{for(const x of L0)await save(...x,true)}catch(x){e=x.message}
   const d=cmp(orig,D);out[mode]={size:file.data.length,lost,restored:L0.length,left:d.length,ex:d.slice(0,8),e};
   const L2=await readBackup(blob,mode==='full');out[mode].again=L2.length}
  try{await readBackup(new File(['{"docs":[{"coll":"ops","id":"a","data":{}},{"coll":"ops","id":"a","data":{}}]}'],'x'));out.dup='қабул қилинди'}catch(e){out.dup=e.message}
  try{await readBackup(new File(['ярим файл {'],'x'));out.broken='қабул қилинди'}catch(e){out.broken='рад: '+e.message.slice(0,60)}
  return out},L.F);
 console.log('RESTORE');console.log('F|'+JSON.stringify(r));console.log('F|errs '+errs.filter(x=>!L.IGN.test(x)).join('|'));console.log('END');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
