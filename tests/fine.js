// Жарима чегирмаси (fineNow, v332): қарор санасидан кейин 15 кун ичида 50%, 30 кун ичида 70%, кейин 100%. Ишга тушириш: node tests/fine.js
const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
// This early CI test runs before npm install. Extract the actual declaration, bounded by the next declaration.
const parts=[...src.matchAll(/^const fineNow\s*=([\s\S]*?)(?=^const fineTxt\s*=)/gm)];
if(parts.length!==1)throw new Error('Expected exactly one fineNow declaration before fineTxt');
const declaration=parts[0][0].trim();
const today='2026-12-15';eval(declaration+';globalThis.fineNow=fineNow');
// Historical-date assertions must not change when the real clock reaches the tested date.
const realNow=Date.now;
Date.now=()=>Date.parse('2027-03-02T12:00:00+05:00');
const ok=(c,t)=>{console.log((c?'ok ':'FAIL ')+t);if(!c)process.exitCode=1};
const x={date:'2026-12-01',amount:220000};
const T=[['2026-12-01',50,110000,16,'2026-12-16'],['2026-12-11',50,110000,6,'2026-12-16'],['2026-12-15',50,110000,2,'2026-12-16'],['2026-12-16',50,110000,1,'2026-12-16'],['2026-12-17',70,154000,15,'2026-12-31'],['2026-12-31',70,154000,1,'2026-12-31'],['2027-01-01',100,220000,0,''],['2027-03-01',100,220000,0,'']];
// v332 (эга 29.12 «Ха»): жарима иловасидагидек, 16.12 қарор → 31.12 гача 50% (ҳақиқий 332 жаримаси)
ok((f=>f.pct===50&&f.last==='2026-12-31'&&f.left===1)(fineNow({date:'2026-12-16',amount:1320000},'2026-12-31')),'16.12 қарор: 31.12 охирги 50% куни');
ok(fineNow({date:'2026-12-16',amount:1320000},'2027-01-01').pct===70,'16.12 қарор: 01.01 дан 70%');
for(const [on,pct,pay,left,last] of T){const f=fineNow(x,on);ok(f.pct===pct&&f.pay===pay&&f.left===left&&f.last===last,`${on}: ${f.pct}% ${f.pay} сўм, ${f.left} кун, ${f.last}`)}
ok(fineNow({date:'2026-12-20',amount:100000},'2026-12-15').pct===50,'келажак санаси → 50%');
// v332: «тизимга келиб тушган вақти» (sysAt) бўлса, муддат шу пайтдан 15/30 сутка (332: 16.12 02:23:53 → 31.12 02:23:53)
{const y={date:'2026-12-16',sysAt:'2026-12-16T02:23:53+05:00',amount:1320000},e=Date.parse('2026-12-31T02:23:53+05:00');
 const a=fineNow(y,'2026-12-29');ok(a.pct===50&&a.pay===660000&&a.last==='2026-12-31'&&a.left===3&&a.endAt===e,`sysAt: 29.12 да 50%, 31.12 02:23 гача (${a.last}, ${a.left})`);
 ok(fineNow(y,'2026-12-31').pct===50,'sysAt: ўтган 31.12 кун боши ҳали 50%');
 const c=fineNow(y,'2027-01-01');ok(c.pct===70&&c.pay===924000&&c.endAt===Date.parse('2027-01-15T02:23:53+05:00')&&c.last==='2027-01-15',`sysAt: 01.01 дан 70%, 15.01 02:23 гача (${c.last})`);
 ok(fineNow(y,'2027-01-16').pct===100&&!fineNow(y,'2027-01-16').endAt,'sysAt: 16.01 дан 100%, таймер йўқ');
 ok(fineNow({...y,sysAt:'xato'},'2026-12-31').pct===50&&fineNow({...y,sysAt:'xato'},'2026-12-31').last==='2026-12-31','sysAt ўқилмаса қарор санаси + 15 кун');}
ok(fineNow({date:'2026-12-01',amount:1001},'2026-12-02').pay===501,'тоқ сумма бутун сўмга яхлитланади');
ok(Number.isInteger(fineNow({date:'2026-11-20',amount:333333}).pay),'тўлов бутун сон');
ok(fineNow({date:'',amount:5000}).pct===50,'санасиз жарима бузилмайди');

// Explicitly check the actual same-day sysAt deadline, without changing the production formula.
const y={date:'2026-12-16',sysAt:'2026-12-16T02:23:53+05:00',amount:1320000};
Date.now=()=>Date.parse('2026-12-31T02:23:52+05:00');ok(fineNow(y,'2026-12-31').pct===50,'sysAt same-day one second before deadline');
Date.now=()=>Date.parse('2026-12-31T02:23:53+05:00');ok(fineNow(y,'2026-12-31').pct===70,'sysAt same-day exact deadline');
Date.now=realNow;
