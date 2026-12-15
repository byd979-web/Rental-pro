let D,S=[];const save=async(c,i,v)=>{S.push([c,i,v]);D[c][i]=v};
// Қабул акти ижарани акт санаси билан ёпишини текширади (actRet). Ишга тушириш: node tests/actret.js
const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const m=src.match(/async function actRet\(rid,aid,d\)\{[\s\S]*?\}\n/);if(!m)throw new Error('actRet топилмади');
eval(m[0].replace('async function actRet','actRet=async function'));var actRet;
const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{
D={rentals:{a:{from:'2026-11-01',daily:400000}}};S=[];await actRet('a','x','2026-12-12');ok(D.rentals.a.end==='2026-12-12'&&D.rentals.a.endAct==='x','new return act closes rental');
S=[];await actRet('a','x','2026-12-12');ok(S.length===0,'same date no write');
await actRet('a','x','2026-12-13');ok(D.rentals.a.end==='2026-12-13','edit date moves end');
await actRet('a','y','2026-12-10');ok(D.rentals.a.end==='2026-12-13','other act does not move end');
D={rentals:{b:{from:'2026-11-01',end:'2026-12-01'}}};await actRet('b','x','2026-12-12');ok(D.rentals.b.end==='2026-12-01'&&!D.rentals.b.endAct,'already ended by button: unchanged');
D={rentals:{c:{from:'2026-12-05'}}};await actRet('c','x','2026-12-01');ok(!D.rentals.c.end,'date before start ignored');
D={rentals:{}};await actRet('z','x','2026-12-12');ok(true,'missing rental ignored');
})();