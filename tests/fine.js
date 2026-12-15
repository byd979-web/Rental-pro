// Жарима чегирмаси (fineNow): 1–15-кун 50%, 16–30-кун 70%, кейин 100%. Ишга тушириш: node tests/fine.js
const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const m=src.match(/const fineNow=.*?\};/);if(!m)throw new Error('fineNow топилмади');
const today='2026-12-15';eval(m[0]+';globalThis.fineNow=fineNow');
const ok=(c,t)=>{console.log((c?'ok ':'FAIL ')+t);if(!c)process.exitCode=1};
const x={date:'2026-12-01',amount:220000};
const T=[['2026-12-01',50,110000,15,'2026-12-15'],['2026-12-11',50,110000,5,'2026-12-15'],['2026-12-15',50,110000,1,'2026-12-15'],['2026-12-16',70,154000,15,'2026-12-30'],['2026-12-30',70,154000,1,'2026-12-30'],['2026-12-31',100,220000,0,''],['2027-03-01',100,220000,0,'']];
for(const [on,pct,pay,left,last] of T){const f=fineNow(x,on);ok(f.pct===pct&&f.pay===pay&&f.left===left&&f.last===last,`${on}: ${f.pct}% ${f.pay} сўм, ${f.left} кун, ${f.last}`)}
ok(fineNow({date:'2026-12-20',amount:100000},'2026-12-15').pct===50,'келажак санаси → 50%');
ok(fineNow({date:'2026-12-01',amount:1001},'2026-12-02').pay===501,'тоқ сумма бутун сўмга яхлитланади');
ok(Number.isInteger(fineNow({date:'2026-11-20',amount:333333}).pay),'тўлов бутун сон');
ok(fineNow({date:'',amount:5000}).pct===50,'санасиз жарима бузилмайди');
