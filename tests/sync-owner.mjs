import assert from 'node:assert/strict';
import {syncOwner} from '../supabase/functions/_shared/sync.mjs';
import {restoreSnapshot} from '../supabase/functions/_shared/financial.mjs';
const docs=[{coll:'ops',id:'a',data:{amount:42,kind:'in',note:'=2+3'}}];
class Zip{
 files={};
 file(k,v){this.files[k]=v}
 generateAsync(){return this.files['xl/worksheets/sheet1.xml']}
}
async function scenario({fail='',files=0,oversized=false,duplicate=false}={}){
 const stored=new Map(),removed=[],attempts={};
 const b={
  async list(k){assert(k==='test'||k==='test/files');return {data:k==='test'?Array.from({length:31},(_,i)=>({name:'2026-01-'+String(i+1).padStart(2,'0')+'.json'})):[]}},
  async upload(k,v){assert(k.startsWith('test/'));attempts[k]=(attempts[k]||0)+1;
   if((fail&&k.includes(fail))||attempts[k]===1)return {error:new Error('transient')};
   stored.set(k,await v.text());return {};
  },
  async remove(keys){removed.push(...keys);return {}}
 };
 const src={
  async list(k,{offset,limit}){assert.equal(k,'test');return {data:Array.from({length:files},(_,i)=>({id:String(i),name:'doc'+i,metadata:{size:oversized?7000000:1}})).slice(offset,offset+limit)}},
  async download(){return {data:new Blob(['x'])}}
 };
 const state=await syncOwner({uid:'test',today:'2026-02-01',load:async()=>duplicate?[...docs,...docs]:docs,zip:async()=>Zip,delay:async()=>{},storage:{from:k=>k==='rp-backups'?b:src}});
 return {state,stored,removed,attempts};
}
const pass=await scenario({files:1});
assert(pass.state.files&&pass.state.json&&pass.state.excel&&pass.state.history);
assert.equal(pass.state.retries,4);
assert.deepEqual(restoreSnapshot(pass.stored.get('test/2026-02-01.json')).get('ops').get('a'),docs[0].data);
assert(pass.stored.get('test/excel/2026-02-01.xlsx').includes('<v>42</v>'));
assert.deepEqual(pass.removed,['test/2026-01-01.json','test/excel/2026-01-01.xlsx']);
for(const options of [{fail:'excel/'},{fail:'sync/'},{fail:'files/',files:1},{fail:'02-01.json'},{duplicate:true},{files:1,oversized:true},{files:1001}]){
 const {state,removed,attempts}=await scenario(options);
 assert.equal(removed.length,0);
 assert(!state.files||!state.json||!state.excel||!state.history);
 if(options.fail==='excel/')assert(state.json&&!state.excel&&attempts['test/excel/2026-02-01.xlsx']===3);
 if(options.files===1001)assert(state.copied===40&&state.pending===961);
}
await assert.rejects(syncOwner({uid:'../other',today:'2026-02-01'}));
console.log('Backup retry, pagination, retention, failed uploads, cross-owner path, restore passed');
