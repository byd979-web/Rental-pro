// Offline storage and database doubles. No owner session, network or real financial data.
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import assert from "node:assert/strict";
const src = readFileSync("supabase/functions/rp-bot/index.ts", "utf8");
const code = stripTypeScriptTypes(src.slice(src.indexOf("async function loadUser"),src.indexOf("type Brief"))+
  src.split("// BACKUP_START")[1].split("// BACKUP_END")[0].replace(/^[^\n]*/, ""))
  .replace('"npm:exceljs@4.4.0"', '"exceljs"');
const rows = Array.from({length:1001},(_,i)=>({coll:"ops",id:"o"+i,data:{kind:"in",amount:101+i,phone:"SECRET",type:"=2+2"}}));
rows.push({coll:"settings",id:"auth",data:{token:"SECRET"}});
const store = new Map();
let retries=0, corrupt=false, removed=0;
const admin = {
 rpc:async()=>({data:["demo"]}),
 from(){return {select(){return this},eq(){return this},order(){return this},range:(a,b)=>({data:rows.slice(a,b+1)})}},
 storage:{from:bucket=>({
  list:async(prefix,{offset,limit})=>({data:(bucket==="rp-files"?Array.from({length:1001},(_,i)=>({id:i+1,name:"f"+i,metadata:{size:1}})):[]).slice(offset,offset+limit)}),
  upload:async(k,b)=>{if(!retries++)return {error:"temporary"};store.set(k,b);return {}},
  download:async k=>({data:corrupt&&k==="demo/2024-02-29.json"?new Blob(["wrong"]):store.get(k)||new Blob(["a"])}),
  remove:async()=>{removed++;return {}}
 })}
};
const {runBackup,storageFiles,financeWorkbook}=Function("admin","tashkentToday",code+";return {runBackup,storageFiles,financeWorkbook}")(admin,()=>"2024-02-29");
assert.equal((await storageFiles("rp-files","demo")).length,1001);
const result=await runBackup();
assert.equal(result.backed_up,1);
assert.equal(result.files,40);
assert.equal(result.incomplete,1);
const snap=JSON.parse(await store.get("demo/2024-02-29.json").text());
assert.equal(snap.version,1);
assert.deepEqual(snap.docs,rows);
const html=readFileSync("index.html","utf8");
const restored={ops:{},settings:{}};
const restore=Function("D",html.slice(html.indexOf("async function readBackup("),html.indexOf("// ===== Excel модули"))+";return readBackup")(restored);
const input=store.get("demo/2024-02-29.json");
const changes=await restore(input,false);
assert.equal(changes.length,1002);
for(const [coll,id,data] of changes) restored[coll][id]=data;
assert.deepEqual(await restore(input,false),[]);
await assert.rejects(restore(new Blob([JSON.stringify({docs:[rows[0],rows[0]]})]),true));
await assert.rejects(restore(new Blob([JSON.stringify({docs:[{coll:'ops',id:'__proto__',data:{}}]})]),true));

assert.equal(Object.values(restored.ops).reduce((n,v)=>n+v.amount,0),601601);
const audit=JSON.parse(await [...store].find(([k])=>k.startsWith("demo/status/"))[1].text());
assert.equal(audit.pending,961);
assert(retries>42);
if(!process.argv.includes("--json-only")){
 const Excel=(await import("exceljs")).default;
 const book=new Excel.Workbook();
 const blob=await financeWorkbook(rows);
 await book.xlsx.load(await blob.arrayBuffer());
 assert.equal(result.excel,1);
 assert.equal(store.get("demo/excel/2024-02-29.xlsx").type,blob.type);
 const sheet=book.getWorksheet("report_ops");
 assert.equal(sheet.rowCount,1002);
 assert.equal(sheet.getCell("D2").value,101);
 assert.equal(sheet.getCell("C2").value,"=2+2");
 assert(!JSON.stringify(sheet.getSheetValues()).includes("SECRET"));
 assert(!book.getWorksheet("report_settings"));
}
corrupt=true;
assert.equal((await runBackup()).backed_up,0);
assert.equal(removed,0);
console.log("Backup fixture: pagination, retry, restore, partial backlog, tamper detection passed");

const ownerCode=stripTypeScriptTypes(src.slice(src.indexOf("function clockSlots("),src.indexOf("// OWNER_CLOCK_END")));
const clockConfig={ownerClock:true,morning:"08:00",midday:"14:00",evening:"20:00",night:"22:00"};
const testUser={ops:[{kind:"in",amount:1000,date:"2024-02-29"},{kind:"out",amount:400,date:"2024-02-29"}],rentals:[],vehicles:[],all:[]};
let recipient="owner",calls=0;const reserved=new Set();
const testAdmin={from(){return{select(){return this},eq(){return this},maybeSingle(){return {data:{data:clockConfig}}}}},storage:{from:()=>({upload:(k,b,opt)=>{assert.equal(opt.upsert,false);if(reserved.has(k))return {error:{message:"duplicate"}};reserved.add(k);return {}}})}};
const {clockSlots,runOwnerClock}=Function("admin","brief","loadUser","activeUserIds","allowedRow","ownerChat","money","openKb","tg",ownerCode+";return {clockSlots,runOwnerClock}")(testAdmin,()=>({expiries:[],dueToday:[],debtors:[]}),()=>testUser,()=>["test"],()=>({role:recipient}),()=>"123",String,{},(method,body)=>{assert(body.text.includes("600 сўм"));calls++;return {ok:true}});
const now=new Date("2024-02-29T15:00:00Z");
assert.deepEqual(clockSlots({},now),[]);
assert.deepEqual(clockSlots(clockConfig,now),["evening"]);
assert.deepEqual(clockSlots(clockConfig,new Date("2024-02-29T15:15:00Z")),[]);
recipient="staff";await runOwnerClock(now);assert.equal(calls,0);
recipient="owner";await Promise.all([runOwnerClock(now),runOwnerClock(now)]);assert.equal(calls,1);
console.log("Owner clock: Tashkent, opt-in, owner role, concurrent delivery passed");
