// 49C draft runtime: no file/ledger/permission changes, only read evidence + private alert outbox.
import {backupHealth,sheetHealth,queueHealth,siteHealth,botHealth,gpsHealth,quotaHealth} from "../_shared/diagnostics.ts";
import {targetKey} from "../_shared/sheet-target.js";
type Ctx=Record<string,any>;
const APP="https://byd979-web.github.io/Rental-pro/";
const COLLS=["ops","payouts","vehicles","properties","contracts","investors","rentals"];
const unknown=(code:string)=>({status:"unknown",code});
const dayOK=(x:any)=>typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x);
const num=(x:any)=>Number.isSafeInteger(x)&&x>=0?x:null;
export function makeDiagnostics(X:Ctx){
 const {admin,tg,today}=X, now=X.now||Date.now;
 const request=X.fetch||fetch;
 async function cfg(key:string){const {data,error}=await admin.from("rp_config").select("value").eq("key",key).maybeSingle();if(error)throw Error("diag config read");return data?.value||"";}
 async function backup(uid:string){
   const b=admin.storage.from("rp-backups"),folder=uid+"/status";
   const {data,error}=await b.list(folder,{limit:1,sortBy:{column:"name",order:"desc"}});
   const name=data?.[0]?.name;
   if(error||!/^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z\.json$/.test(name||""))return unknown("backup_unknown");
   const x=await b.download(folder+"/"+name);
   if(x.error||!x.data||x.data.size>65536)return unknown("backup_unknown");
   return backupHealth(JSON.parse(await x.data.text()),now());
 }
 async function sheets(uid:string){
   const c=JSON.parse(await cfg("sheet_cfg")||"{}");
   const urls=Array.isArray(c.urls)?c.urls.filter((u:any)=>typeof u==="string"&&/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(u)):[];
   const targetCount=new Set(urls).size;
   if(c.uid!==uid||targetCount!==2||urls.length!==2||c.urls.length!==2)return unknown("sheet_config_unknown");
   const [latest,qty,log,sig]=await Promise.all([
     admin.from("rp_docs").select("updated_at").eq("user_id",uid).in("coll",COLLS).order("updated_at",{ascending:false}).limit(1),
     admin.from("rp_docs").select("id",{count:"exact",head:true}).eq("user_id",uid).in("coll",COLLS),
     cfg("sheet_log"),cfg("sheet_sig")
   ]);
   if(latest.error||qty.error||typeof qty.count!=="number")return unknown("sheet_signature_unknown");
   const current=`${qty.count}|${latest.data?.[0]?.updated_at||""}`;
   return sheetHealth({log:JSON.parse(log||"{}"),targetCount,ownerMatch:true,current,stored:sig,key:await targetKey(uid,urls)},now());
 }
 async function queue(uid:string){
   const ids=[...new Set(String(await cfg("receipt_approvers")).split(/[,\s]+/).filter(Boolean))];
   if(ids.length!==2||ids.some(id=>!/^\d{3,16}$/.test(id)))return unknown("queue_unknown");
   const a=await admin.from("rp_allowed").select("tg_id,role,shared,can_approve").in("tg_id",ids);
   if(a.error||!Array.isArray(a.data))return unknown("queue_unknown");
   const scope=a.data.filter((x:Ctx)=>ids.includes(String(x.tg_id))&&x.role==="user"&&x.shared===true&&x.can_approve===true).map((x:Ctx)=>String(x.tg_id));
   const e=await admin.from("rp_receipts").select("id",{head:true,count:"exact"}).eq("user_id",uid).eq("status","error");
   if(!scope.length)return queueHealth(null,e.error?null:num(e.count));
   const q=await admin.from("rp_inbox").select("id",{head:true,count:"exact"}).in("from_tg",scope).in("status",["new","work"]).lt("next_at",new Date(now()-5*60000).toISOString());
   return queueHealth(q.error?null:num(q.count),e.error?null:num(e.count));
 }
 async function gps(uid:string){
   const rs=await admin.from("rp_docs").select("id,vehicle:data->>vehicle,from:data->>from,end:data->>end,daily:data->>daily,void:data->>void").eq("user_id",uid).eq("coll","rentals").limit(1000);
   if(rs.error||!Array.isArray(rs.data)||rs.data.length>=1000)return unknown("gps_unknown");
   const d=today(),ids=[...new Set(rs.data.filter((r:Ctx)=>r.void!=="true"&&Number(r.daily)>0&&dayOK(r.from)&&r.from<=d&&(!r.end||r.end>d)).map((r:Ctx)=>r.vehicle).filter(Boolean))];
   if(!ids.length)return unknown("gps_unknown");
   const v=await admin.from("rp_docs").select("id,gpsTime:data->>gpsTime,void:data->>void").eq("user_id",uid).eq("coll","vehicles").in("id",ids);
   if(v.error||!Array.isArray(v.data)||v.data.length!==ids.length)return unknown("gps_unknown");
   return gpsHealth(v.data.filter((r:Ctx)=>r.void!=="true"),now());
 }
 async function site(){
   const r=await request(APP,{method:"HEAD",redirect:"manual",signal:AbortSignal.timeout(7000)});
   return siteHealth({ok:r.ok,url:r.url});
 }
 async function bot(){return botHealth(await tg("getMe",{},AbortSignal.timeout(7000)));}
 const safe=async(code:string,fn:()=>Promise<any>)=>{try{return await fn();}catch{return unknown(code);}};
 async function run(){
   if(await cfg("bot_diag_draft")!=="draft"||await cfg("bot_notice_draft")!=="draft")return {enabled:false,alerts:0};
   const o=await admin.rpc("rp_owner_uid");if(o.error||typeof o.data!=="string"||!o.data)return {enabled:true,alerts:0,blocked:"owner_unknown"};
   const uid=o.data;
   const check=await admin.from("rp_docs").select("id",{head:true,count:"exact"}).eq("user_id",uid);
   const entries=await Promise.all([
    ["backup",()=>backup(uid),"backup_unknown"],["sheets",()=>sheets(uid),"sheet_log_unknown"],
    ["queue",()=>queue(uid),"queue_unknown"],["gps",()=>gps(uid),"gps_unknown"],
    ["site",site,"site_unknown"],["bot",bot,"bot_unknown"]
   ].map(async([name,fn,code]:any[])=>[name,await safe(code,fn)]));
   entries.push(["backend",check.error||typeof check.count!=="number"?unknown("backend_unknown"):{status:"healthy",code:"backend_read_ok"}],
     ["quota",quotaHealth(null)],["ocr",unknown("ocr_unknown")],["miniapp",unknown("miniapp_unknown")]);
   let alerts=0,failed=0;
   for(const [component,v] of entries){
      const r=await admin.rpc("rp_diag_record",{p_uid:uid,p_component:component,p_status:v.status,p_code:v.code});
      if(r.error)failed++;else alerts+=Number(r.data)||0;
   }
   return {enabled:true,alerts,failed,status:entries.map(([component,v])=>({component,status:v.status,code:v.code}))};
 }
 return {run};
}
