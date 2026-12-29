// Синхронизация (backend.js): сохта база билан. Маълумот ўйлаб топилган.
// Бирлашган юклаш, бўлаклар орасида қўшилган ёзув, жонли ёзув, интернет узилиши, жонли алоқа қайта уланиши.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../backend.js',import.meta.url),'utf8');
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
const tick=(ms=15)=>new Promise(r=>setTimeout(r,ms));
function make(rows,ls={}){
 const events={},state=new Set(),map=new Map(Object.entries(ls)),S={rows,reads:[],down:false,gate:null,onRead:null};
 const key=r=>r.coll+'\u0000'+r.id;
 const q=()=>{let cs=null,cnt=false;return{select(_,o){cnt=!!(o&&o.count);return this},in(_,l){cs=l;return this},order(){return this},
  async range(a,b){const n=S.reads.push([a,b]);const snap=()=>S.rows.filter(r=>cs.includes(r.coll)).sort((x,y)=>key(x)<key(y)?-1:1);
   if(S.down)return{error:new Error('offline')};
   let L=snap();if(S.onRead){const x=S.onRead(n,a,snap);if(x)L=x}
   if(S.gate)await S.gate;
   if(cnt&&a>L.length)return{error:{code:'PGRST103'}};
   return{data:L.slice(a,Math.min(b,a+999)+1).map(r=>JSON.parse(JSON.stringify(r))),count:cnt?L.length:null}},upsert:async r=>{S.rows=[...S.rows.filter(x=>x.coll!==r.coll||x.id!==r.id),{coll:r.coll,id:r.id,data:r.data}];return{}}}};
 const mock={channel(){return{on(_,o,fn){S.live=fn;return this},subscribe(f){S.status=f;return this}}},from:q};
 const env={window:{},document:{hidden:false,documentElement:{classList:{add:c=>state.add(c),remove:c=>state.delete(c)}}},localStorage:{getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v))},console,setTimeout,addEventListener:(k,f)=>events[k]=f,mock};
 vm.runInNewContext(source.slice(0,source.indexOf('  // ---- файллар:'))+"sb=mock;uid='s';ro=false;window.db=db})();",env);
 return{S,events,state,map,db:env.window.db}}
const C=['ops','rentals','vehicles','drivers','fines','history','documents','settings','permits','contracts','properties','tasks'];
const data=(n=2100)=>[...Array.from({length:n},(_,i)=>({coll:'ops',id:'o'+String(i).padStart(5,'0'),data:{amount:1000+i}})),...C.slice(1).flatMap(c=>Array.from({length:70},(_,i)=>({coll:c,id:c+i,data:{n:i}})))];
const watch=e=>{const got={};for(const c of C)e.db.collection('data/x/'+c).onSnapshot(s=>got[c]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()])));return got};
const same=(e,got)=>C.every(c=>{const w=e.S.rows.filter(r=>r.coll===c);return Object.keys(got[c]).length===w.length&&w.every(r=>JSON.stringify(got[c][r.id])===JSON.stringify(r.data))});
{ // 1. ҳамма бўлим битта йиғма сўров билан
 const e=make(data()),got=watch(e);await tick();
 ok(e.S.reads.length===3&&same(e,got),'биринчи очилиш: 12 бўлим, 2870 ёзув, 3 та сўров, ҳаммаси тўлиқ');
 e.S.reads.length=0;let open;e.S.gate=new Promise(r=>open=r);e.events.visibilitychange();e.events.online();await tick();
 ok(e.S.reads.length===3,'иловага қайтганда 3 та сўров бирданига кетади, такрорланмайди');
 // юкланаётганда жонли ёзув ва ўз ёзувимиз йўқолмайди
 e.S.live({new:{coll:'ops',id:'o00000',data:{amount:111}}});await e.db.collection('ops').doc('yangi').set({amount:200});open();e.S.gate=null;await tick();
 ok(got.ops.o00000.amount===111&&got.ops.yangi.amount===200,'юкланиш пайтида келган тўлов йўқолмайди');
}
{ // 2. бўлаклар орасида ёзув қўшилди: сатр сурилади, лекин ҳеч бири тушиб қолмайди
 const e=make(data(),{'rp-total':'2870'});const old=e.S.rows;
 // 1-бўлак янги ёзувни кўради (бошига қўшилган), 2- ва 3-бўлак эски ҳолатни
 e.S.onRead=(n,a,snap)=>{if(n===1){e.S.rows=[{coll:'contracts',id:'aaa',data:{n:1}},...old];return snap()}if(n<=3){const now=e.S.rows;e.S.rows=old;const L=snap();e.S.rows=now;return L}};
 const got=watch(e);await tick();
 ok(e.S.reads.length>3&&same(e,got),'юкланаётганда янги ёзув қўшилса, ҳаммаси қайта ўқилади ва бирор ёзув тушиб қолмайди');
}
{ // 3. телефонда эслаб қолинган сон ҳақиқийдан катта бўлса ҳам юкланади; роппа-роса 1000 лик сон
 let e=make(data(),{'rp-total':'9000'}),got=watch(e);await tick();ok(same(e,got),'эслаб қолинган сон нотўғри бўлса ҳам тўлиқ юкланади');
 e=make(data(1230));got=watch(e);await tick();ok(e.S.rows.length===2000&&same(e,got),'роппа-роса 2000 та ёзув тўлиқ юкланади');
}
{ // 4. интернет йўқ: телефондаги нусха қолади, қайтганда янгиланади
 const e=make(data()),got=watch(e);await tick();e.S.down=true;e.events.visibilitychange();await tick();
 ok(e.state.has('offline')&&same(e,got),'интернет узилса охирги маълумот қолади');
 e.S.down=false;e.S.rows=e.S.rows.map(r=>r.id==='o00001'?{...r,data:{amount:150}}:r);e.events.online();await tick();
 ok(!e.state.has('offline')&&got.ops.o00001.amount===150,'интернет қайтса ўзи янгиланади');
}
{ // 5. жонли алоқа узилиб қайта уланди: орада келган тўлов ўзи чиқади
 const e=make(data()),got=watch(e);e.S.status('SUBSCRIBED');await tick();e.S.reads.length=0;
 e.S.rows=[...e.S.rows,{coll:'ops',id:'zz1',data:{amount:5}}];e.S.status('CLOSED');await tick();ok(!got.ops.zz1&&!e.S.reads.length,'узилган пайтда тўлов ҳали кўринмайди');
 e.S.status('SUBSCRIBED');await tick();ok(got.ops.zz1.amount===5,'қайта уланганда орада келган тўлов ўзи чиқади');
}
console.log('✅ синхронизация');
{
 const e=make(data(2)),got=watch(e);await tick();
 e.S.rows.push({coll:'documents',id:'missed',data:{name:'new'}});
 e.S.status('SUBSCRIBED');await tick();
 ok(got.documents.missed?.name==='new','first subscription catches up after snapshot');
 for(const coll of ['documents','tasks','ops','vehicles']){
  e.S.live({new:{user_id:'other',coll,id:'wrong',data:{name:'foreign'}}});
  ok(!got[coll].wrong,'ignore another workspace '+coll);
  e.S.live({new:{user_id:'s',coll,id:'fresh',data:{name:'updated'}}});
  ok(got[coll].fresh.name==='updated','live '+coll);
 }
 await tick(120);
 const offline=make([],Object.fromEntries(e.map));offline.S.down=true;
 const cached=watch(offline);await tick();
 ok(cached.documents.fresh?.name==='updated'&&cached.tasks.fresh?.name==='updated','offline after realtime');
 e.S.live({eventType:'DELETE',old:{user_id:'s',coll:'tasks',id:'fresh'}});
 await tick();ok(!got.tasks.fresh,'removed tasks reconciled');
}
