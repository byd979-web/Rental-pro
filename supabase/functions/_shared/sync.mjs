import {restoreSnapshot,retry,workbook} from './financial.mjs';

// Storage paths come only from the owner's server-side listing.
async function listing(bucket,prefix,run){
 const rows=[];
 for(let offset=0;;offset+=1000){
  const batch=await run(async()=>{
   const {data,error}=await bucket.list(prefix,{offset,limit:1000,sortBy:{column:'name',order:'asc'}});
   if(error||!Array.isArray(data))throw Error('Listing unavailable');
   return data;
  });
  rows.push(...batch);
  if(batch.length<1000)return rows;
 }
}
async function inventory(bucket,prefix,run,depth=0){
 if(depth>8)throw Error('Nested path limit');
 const out=new Map();
 for(const f of await listing(bucket,prefix,run)){
  if(!f.name||f.name.includes('/')||['.','..'].includes(f.name))throw Error('Invalid path');
  if(f.id)out.set(f.name,f.metadata?.size);
  else for(const [k,size] of await inventory(bucket,prefix+'/'+f.name,run,depth+1))out.set(f.name+'/'+k,size);
 }
 return out;
}
export async function syncOwner({uid,today,storage,load,zip,delay}){
 if(!/^[a-zA-Z0-9_-]+$/.test(uid)||!/^\d{4}-\d\d-\d\d$/.test(today))throw Error('Invalid backup key');
 const b=storage.from('rp-backups'),src=storage.from('rp-files');
 const state={time:new Date().toISOString(),json:false,excel:false,files:false,rows:0,copied:0,pending:0,oversized:0,retries:0,history:false};
 const run=fn=>retry(attempt=>{if(attempt>1)state.retries++;return fn()},delay);
 const put=(name,blob)=>run(async()=>{
  const {error}=await b.upload(uid+'/'+name,blob,{upsert:true,contentType:blob.type||'application/octet-stream'});
  if(error)throw error;
 });
 const json=body=>new Blob([body],{type:'application/json'});
 let groups;
 try{
  const docs=await run(load);
  const body=JSON.stringify({app:'rental-pro',version:1,exported:state.time,docs});
  groups=restoreSnapshot(body);
  state.rows=docs.length;
  await put(today+'.json',json(body));
  state.json=true;
 }catch{state.snapshotError=true}
 if(state.json){
  try{
   const bytes=await workbook(groups,await zip());
   await put('excel/'+today+'.xlsx',new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
   state.excel=true;
  }catch{state.excelError=true}
  try{
   const have=await inventory(b,uid+'/files',run);
   for(const [path,size] of await inventory(src,uid,run)){
    if(have.has(path)&&size!=null&&have.get(path)===size)continue;
    if(size>6000000){state.oversized++;continue}
    if(state.copied>=40){state.pending++;continue}
    const file=await run(async()=>{
     const {data,error}=await src.download(uid+'/'+path);
     if(error||!data||(size!=null&&size!==data.size))throw Error('Incomplete file');
     return data;
    });
    await put('files/'+path,file);
    state.copied++;
   }
   state.files=!state.pending&&!state.oversized;
  }catch{state.fileError=true}
 }
 const history='sync/'+state.time.replace(/:/g,'-')+'.json';
 try{
  await put(history,json(JSON.stringify({...state,history:true})));
  state.history=true;
 }catch{return state}
 if(state.json&&state.excel&&state.files){
  try{
   const rows=await listing(b,uid,run);
   const old=rows.map(f=>f.name).filter(n=>/^\d{4}-\d\d-\d\d\.json$/.test(n)&&n<=today+'.json').sort().slice(0,-30);
   if(old.length){
    const {error}=await b.remove(old.flatMap(n=>[uid+'/'+n,uid+'/excel/'+n.slice(0,10)+'.xlsx']));
    if(error)throw error;
   }
  }catch{state.cleanupError=true;try{await put(history,json(JSON.stringify(state)))}catch{state.history=false}}
 }
 return state;
}
