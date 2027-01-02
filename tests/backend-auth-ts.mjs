// Synthetic only. No network, production account, file or finance writes.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const code=fs.readFileSync(new URL('../backend.js',import.meta.url),'utf8');
const tick=()=>new Promise(r=>setTimeout(r,35));
let count=0;
const check=(v,label)=>{assert.ok(v,label);count++;console.log('ok '+label)};
function make({session=null,telegram=null,ws='owner',ro=false,failScope=false,offline=false,cached=null,authFailure=false}={}){
 const flags=new Set(),log=[],items=new Map(),msg={textContent:'',className:''},events={},writes=[],urls=[];
 if(cached)items.set('rp-auth',JSON.stringify(cached));
 const query={upsert:async x=>{writes.push(x);return{}},insert:async x=>{if(writes.some(y=>y.coll===x.coll&&y.id===x.id))return{error:{code:'23505'}};writes.push(x);return{}},select(){return this},in(){return this},order(){return this},range:async()=>({data:[],count:0})};
 const sessionNew={user:{id:'authenticated',user_metadata:{tg_id:42}},access_token:'fake'};
 const store={upload:async(path,blob,o)=>{writes.push({path,size:blob.size,options:o});return{}},download:async()=>({data:null}),createSignedUrls:async paths=>{urls.push(paths);return{data:paths.map(path=>({path,signedUrl:'mock:'+path}))}},createSignedUrl:async()=>({data:{signedUrl:'mock'}})};
 const client={auth:{getSession:async()=>({data:{session}}),verifyOtp:async p=>{log.push(['otp',p]);return{data:{session:sessionNew}}},signOut:async()=>{}},rpc:async k=>failScope?{data:null,error:Error('scope unavailable')}:{data:k==='rp_ws'?ws:ro},from:()=>query,channel:()=>({on(){return this},subscribe(){return this}}),storage:{from:()=>store}};
 const element={classList:{add:x=>flags.add(x),remove:x=>flags.delete(x)}};
 const window={RP_CONFIG:{url:'https://mock.invalid',key:'fake',bot:'fake_bot'},Telegram:telegram?{WebApp:telegram}:undefined,supabase:{createClient:()=>client}};
 const ctx={window,document:{readyState:'complete',documentElement:element,querySelector:s=>s==='#lmsg'?msg:null,dispatchEvent:e=>log.push(e.type),hidden:false,activeElement:null},navigator:{onLine:!offline},localStorage:{getItem:k=>items.get(k)||null,setItem:(k,v)=>items.set(k,String(v)),removeItem:k=>items.delete(k)},addEventListener:(k,f)=>events[k]=f,Event,Blob,crypto:globalThis.crypto,console,Date,setTimeout,clearTimeout,fetch:async(url,req)=>{log.push(['fetch',url,JSON.parse(req.body)]);return{ok:!authFailure,status:403,json:async()=>authFailure?{error:'not_allowed'}:{token_hash:'fake-otp'}}}};
 vm.runInNewContext(code,ctx);
 return {window,flags,log,msg,items,writes,urls,client};
}
const tg=()=>({initData:'fake-telegram',initDataUnsafe:{user:{id:42}},ready(){},expand(){},setHeaderColor(){},openLink(){}});
const session={user:{id:'staff',user_metadata:{tg_id:42}},access_token:'fake'};
{
 const e=make({session,ws:'owner',ro:false});await e.window.RP.ready;
 check(e.flags.has('authed')&&!e.flags.has('ro')&&e.window.RPDB.uid==='owner','authenticated operator maps to authorized workspace');
 const db=await e.window.claude.use('db');await db.collection('data/staff/ops').doc('synthetic').set({amount:20});
 check(e.writes.length===1&&e.writes[0].user_id==='owner'&&e.writes[0].coll==='ops','write targets resolved workspace');
 check(e.items.get('rp-ro-staff')==='0'&&e.log.includes('rp-authed'),'scope stored and auth event emitted');
 const assets=await e.window.claude.use('assets');
 await assert.rejects(assets.upload(new Blob(['INVALID'])),/PDF/);count++;
 check(e.writes.length===1,'invalid file rejected before storage');
 const f=await assets.upload(new Blob(['%PDF-1.7 synthetic']));check(!!f.id&&e.writes.length===2&&e.writes[1].options.upsert===false,'valid PDF upload uses unique non-overwrite path');
 e.window.B('a');e.window.B('b');e.window.B('a');await tick();
 check(e.urls.length===1&&e.urls[0].join(',')==='owner/a,owner/b','signed asset URLs batched and deduplicated');
 check(e.window.B('a')==='mock:owner/a','signed asset cache');
 check(!e.window.RPDB.paymentsReady,'payments not ready before all three collections load');
 for(const c of ['ops','rentals','vehicles'])db.collection(c).onSnapshot(()=>{});
 await tick();check(e.window.RPDB.paymentsReady,'payments ready only after all three collections loaded');
 await assert.rejects(db.collection('ops').doc('synthetic').create({amount:99}),e=>e.exists===true);
 check(e.writes.length===2,'duplicate create rejected without changing existing operation');
}
for(const opts of [{ro:true},{failScope:true},{offline:true,cached:session,session:null,failScope:true}]){
 const e=make({session,...opts});await e.window.RP.ready;
 check(e.flags.has('authed')&&e.flags.has('ro'),'read-only or failed scope stays read-only');
 const db=await e.window.claude.use('db');const assets=await e.window.claude.use('assets');
 await assert.rejects(db.collection('ops').doc('x').set({}),/кўриш/);
 await assert.rejects(db.collection('ops').doc('x').create({}),/кўриш/);
 await assert.rejects(db.setMany([['ops','x',{}]]),/кўриш/);
 await assert.rejects(assets.upload(new Blob(['%PDF'])),/кўриш/);
 check(!e.writes.length,'read-only blocks set, create, batch and upload');
}
{
 const e=make({session,telegram:tg()});await e.window.RP.ready;
 check(e.window.RP.inTG&&!e.log.some(x=>Array.isArray(x)&&x[0]==='fetch'),'matching Telegram session reused');
}
{
 const e=make({session:{user:{id:'wrong',user_metadata:{tg_id:99}}},telegram:tg()});await e.window.RP.ready;
 check(e.log.some(x=>x[0]==='fetch'&&x[2].initData==='fake-telegram')&&e.log.some(x=>x[0]==='otp'&&x[1].token_hash==='fake-otp'),'different Telegram identity requires fresh exchange');
 check(e.flags.has('authed')&&e.window.RPDB.uid==='owner','authorized exchange completes');
}
{
 const e=make({telegram:tg(),authFailure:true});await tick();
 check(!e.flags.has('authed')&&e.msg.className==='bad'&&e.msg.textContent.includes('рухсат'),'failed Telegram auth never opens database');
 check(!e.writes.length&&!e.log.some(x=>x[0]==='otp'),'denied auth does not verify OTP or write');
}
console.log(count+' synthetic backend authentication, access and storage checks');
