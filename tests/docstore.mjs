// 48B-1: actual shared storage helper; completely synthetic data, no network.
import { saveBotDocument } from '../supabase/functions/_shared/docname.js';
import assert from 'node:assert/strict';
const uid='test-workspace',link='v:car260',kind='Лицензия',mime='application/pdf';
let rows=[],files=new Map(),failWrite=false,failRead=false,failUpload=false,reads=0;
const b={upload:async(p,bytes)=>{if(failUpload)return {error:{message:'down'}};if(files.has(p))return {error:{message:'exists'}};files.set(p,new Uint8Array(bytes));return {error:null}},download:async p=>{reads++;return files.has(p)?{data:new Blob([files.get(p)]),error:null}:{data:null,error:{message:'missing'}}}};
const db={storage:{from:()=>b},from:()=>{let f=[];const a={select(){return a},eq(k,v){f.push(r=>r[k]===v);return a},contains(k,v){f.push(r=>Object.entries(v).every(([x,y])=>r[k]?.[x]===y));return a},maybeSingle:async()=>failRead?{data:null,error:{message:'read failed'}}:{data:rows.filter(r=>f.every(g=>g(r)))[0]||null,error:null},then(ok,bad){return Promise.resolve(failRead?{data:null,error:{message:'read failed'}}:{data:rows.filter(r=>f.every(g=>g(r))),error:null}).then(ok,bad)},insert:async r=>{if(failWrite)return {error:{message:'write failed'}};if(rows.some(x=>x.user_id===r.user_id&&x.coll===r.coll&&x.id===r.id))return {error:{code:'23505'}};rows.push(structuredClone(r));return {error:null}}};return a;}};
const bytes=(a)=>new Uint8Array(a);
const save=(v,k=kind,l=link)=>saveBotDocument(db,{uid,link:l,kind:k,bytes:bytes(v),mime,date:'2026-12-31'});
let x=await save([1,2,3]);assert.equal(x.status,'new');assert.equal(rows.length,1);assert.equal(files.size,1);
let y=await save([1,2,3]);assert.equal(y.status,'dup');assert.equal(x.id,y.id);assert.equal(rows.length,1);
y=await save([4,5,6]);assert.equal(y.status,'new');assert.equal(rows.length,2,'same size different content not duplicate');
y=await save([4,5,6],'Тилхат','d:driver1');assert.equal(y.status,'new');assert.equal(rows.length,3,'same content different target and kind independent');
failWrite=true;y=await save([7,8,9]);assert.equal(y.status,'error');assert.equal(rows.length,3,'row failure never reports saved');const n=files.size;failWrite=false;y=await save([7,8,9]);assert.equal(y.status,'new');assert.equal(files.size,n,'retry recovers orphan retained file');assert.equal(rows.length,4);
failRead=true;y=await save([2,3,4]);assert.equal(y.status,'error');failRead=false;
failUpload=true;y=await save([9,8,7]);assert.equal(y.status,'error');failUpload=false;
const old={user_id:uid,coll:'documents',id:'old-random',data:{asset:'old-random',link,kind,name:kind+'_3.pdf'}};rows.push(old);files.set(uid+'/old-random',bytes([10,11,12]));y=await save([10,11,12]);assert.equal(y.status,'dup');assert.equal(y.id,'old-random','legacy bytes proven, not guessed from length');
const before=rows.length;files.delete(uid+'/old-random');y=await save([13,14,15]);assert.equal(y.status,'error','unknown legacy object must not mark saved/duplicate');assert.equal(rows.length,before);
console.log('48B shared docstore assertions all passed');
