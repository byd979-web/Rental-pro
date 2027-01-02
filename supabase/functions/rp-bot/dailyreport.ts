// 49B draft: private end-of-day report, only read business records + durable text queue.
import { dailyCash, cashText } from "../_shared/dailycash.ts";
import { dailyFleet } from "../_shared/dailyfleet.ts";
type Ctx=Record<string,any>;
const fmt=(v:number|null)=>v===null?"аниқланмаган":Math.round(v).toLocaleString("ru-RU").replace(/\s/g," ");
const countVal=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0?v:null;
export function dailyReportText(c:ReturnType<typeof dailyCash>,f:Ctx,pending:number|null,errors:number|null,diag:string|null=null){
  const chunks=[cashText(c),"🚗 Авто ижараси",`Кутилаётган: ${fmt(f.expected)} · тушган: ${fmt(f.income)} сўм`,`Ижара қарзи: ${fmt(f.debt)} сўм`,`Тўлиқ: ${f.paid} · қисман: ${f.part} · тўламаган: ${f.due}`];
  if(f.unknown)chunks.push(`Текшириш керак машиналар: ${f.unknown}`);
  chunks.push(`Чеклар ҳозир: кутувда ${fmt(pending)} · хато ${fmt(errors)}`);
  chunks.push(diag||"Google жадваллари/диагностика: ҳали текширилмаган.");
  const cars=Object.values(f.cars||{}).filter((v:any)=>v.state==="due"||v.state==="part").map((v:any)=>v.label);
  for(let n=Math.min(cars.length,10);n>0;n--){
    const line="Тўлиқ тўламаган: "+cars.slice(0,n).join(", ")+(n<cars.length?` ва яна ${cars.length-n}`:"");
    if(chunks.join("\n").length+line.length+1<=1024){chunks.push(line);break;}
  }
  const result=chunks.join("\n");
  if(result.length>1024)throw Error("daily report too long");
  return result;
}
export function makeDailyReport(X:Ctx){
  const {admin,today,cashHold,ownOut,rtotal,rdailyNow,rentPayment,cashQ}=X;
  async function cfg(key:string){const {data,error}=await admin.from("rp_config").select("value").eq("key",key).maybeSingle();if(error)throw Error("report config read");return data?.value||"";}
  async function load(uid:string){
    const rows:Ctx[]=[];
    // Cash reports do not need raw document/driver files, passwords or unrelated settings.
    for(const zone of ["ops","payouts","vehicles","rentals","settings"]){
      for(let off=0;;off+=1000){
        let q=admin.from("rp_docs").select("coll,id,data").eq("user_id",uid).eq("coll",zone);
        if(zone==="settings")q=q.like("id","cash-%");
        const {data,error}=await q.order("id").range(off,off+999);
        if(error||!Array.isArray(data))throw Error("daily ledger read");
        rows.push(...data);
        if(data.length<1000)break;
      }
    }
    const by=(s:string)=>rows.filter(x=>x.coll===s&&!x.data?.void).map(x=>({...x.data,id:x.id}));
    return {all:rows,ops:by("ops"),vehicles:by("vehicles"),rentals:by("rentals"),settings:Object.fromEntries(rows.filter(x=>x.coll==="settings").map(x=>[x.id,x.data]))};
  }
  async function holders(){
    const ids=[...new Set(String(await cfg("receipt_approvers")).split(/[,\s]+/).filter(Boolean))];
    if(ids.length!==2||ids.some(id=>!/^\d{3,16}$/.test(id)))return new Set<string>();
    const {data,error}=await admin.from("rp_allowed").select("tg_id,role,shared,can_approve").in("tg_id",ids);
    if(error||!Array.isArray(data))return new Set<string>();
    return new Set<string>(data.filter((r:Ctx)=>ids.includes(String(r.tg_id))&&r.role==="user"&&r.shared===true&&r.can_approve===true).map((r:Ctx)=>String(r.tg_id)));
  }
  async function count(uid:string,status:string){
    try{const {count,error}=await admin.from("rp_receipts").select("id",{head:true,count:"exact"}).eq("user_id",uid).eq("status",status);return error?null:countVal(count);}catch{return null;}
  }
  async function diagLine(uid:string){
    try{
      if(await cfg("bot_diag_draft")!=="draft")return null;
      const {data,error}=await admin.from("rp_diag_state").select("component,status,code,checked_at").eq("user_id",uid).limit(20);
      if(error||!Array.isArray(data)||!data.length)return null;
      const recent:Ctx[]=data.map((v:Ctx)=>({...v,status:Date.now()-Date.parse(v.checked_at)>=0&&Date.now()-Date.parse(v.checked_at)<=30*60000?v.status:"unknown"}));
      const sheet=recent.find((v:Ctx)=>v.component==="sheets");
      const sl=sheet?.status==="healthy"&&sheet.code==="sheet_push_confirmed"?"охирги сервер юбориши 2/2":sheet?.status==="fault"?"текшириш керак":"аниқланмаган";
      return `Диагностика: ${recent.filter((v:Ctx)=>v.status==="healthy").length} текширилди, ${recent.filter((v:Ctx)=>v.status==="fault").length} муаммо, ${recent.filter((v:Ctx)=>v.status==="unknown").length} ноаниқ. Google жадваллари: ${sl}.`;
    }catch{return null;}
  }
  async function run(){
    if(await cfg("bot_daily_report_draft")!=="draft"||await cfg("bot_notice_draft")!=="draft")return {enabled:false,enqueued:0};
    const owner=await admin.rpc("rp_owner_uid");if(owner.error||typeof owner.data!=="string"||!owner.data)return {enabled:true,enqueued:0,blocked:"owner_unknown"};
    const uid=owner.data,day=new Date(Date.parse(today()+"T00:00:00Z")-864e5).toISOString().slice(0,10);
    const u=await load(uid);
    const eligibleActors=await holders();
    const q=await cashQ(uid,day).catch(()=>null);
    const c=dailyCash(u,day,{cashHold,ownOut,eligibleActors,confirmedActor:q?.done});
    let f:Ctx;
    try{f=dailyFleet(u,day,{rtotal,rdailyNow,rentPayment});}
    catch{f={cars:{},required:0,paid:0,part:0,due:0,unknown:u.vehicles.length,expected:null,income:null,debt:null};}
    const [pending,errors]=await Promise.all([count(uid,"pending"),count(uid,"error")]);
    const message=dailyReportText(c,f,pending,errors,await diagLine(uid));
    const e=await admin.rpc("rp_daily_report_enqueue",{p_uid:uid,p_day:day,p_text:message});
    if(e.error)throw Error("daily report enqueue");
    return {enabled:true,day,enqueued:Number(e.data)||0};
  }
  return {run};
}
