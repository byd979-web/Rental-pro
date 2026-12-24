// v243: rp-remind матни: 2 кун қолганда, кечикканда, тўланганда йўқ.
import { aptText, contractState, drvList, drvText, rtotal, fineText, fineNow } from "../supabase/functions/rp-remind/apt.js";
let bad = 0; const ok = (c, m) => { console.log((c ? "ok " : "FAIL ") + m); if (!c) bad++; };
const T = "2026-12-18";
const D = { properties: { p1: { name: "Уй 1" }, p2: { name: "Уй 2" }, p3: { name: "Уй 3" } }, ops: {}, contracts: {
  a: { tenant: "Али", property: "p1", rent: 1000, day: 20, start: "2026-10-20" },
  b: { tenant: "Вали", property: "p2", rent: 500, day: 10, start: "2026-11-10" },
  c: { tenant: "Гани", property: "p3", rent: 700, day: 25, start: "2026-11-25" },
  z: { tenant: "Ўчган", property: "p3", rent: 700, day: 19, start: "2026-11-19", void: true } } };
D.ops = { o1: { contract: "a", type: "Ижара", usd: 2000, amount: 24000000, date: "2026-11-01" }, o2: { contract: "c", type: "Ижара", amount: 8400000, usdRate: 12000, date: "2026-11-26" } };
const t = aptText(D, T);
ok(/Али/.test(t) && /20\.12\.2026 тўлов куни · 2 кун қолди/.test(t) && /<b>\$ 1\s000<\/b>/.test(t), "2 кун қолганда эслатади");
ok(/Вали/.test(t) && /Кечикди 38 кун/.test(t) && /қарз <b>\$ 1\s000<\/b>/.test(t), "кечикканни кўрсатади");
ok(!/Гани/.test(t) && !/Ўчган/.test(t), "узоқ ва ўчирилганлар йўқ");
ok(t.indexOf("Вали") < t.indexOf("Али"), "кечикканлар тепада");
ok(aptText({ ...D, contracts: { c: D.contracts.c } }, T) === "", "эслатадиган нарса бўлмаса бўш");
const s = contractState(D.contracts.b, 0, T); ok(s.debt === 1000 && s.days === 38 && s.since === "2026-11-10", "state иловадагидек");

// 2-босқич: ҳайдовчилар
const R = { properties: {}, contracts: {}, drivers: { d1: { name: "Ҳасан" }, d2: { name: "Ҳусан" }, d3: { name: "Эски" } }, vehicles: { v1: { name: "BYD", plate: "01A111AA" }, v2: { name: "Kia", plate: "01B222BB" }, v3: { name: "Chevy", plate: "01C333CC" } },
  rentals: { r1: { driver: "d1", vehicle: "v1", daily: 300000, from: "2026-12-14", offDates: [] }, r2: { driver: "d2", vehicle: "v2", daily: 400000, from: "2026-12-16", offDates: [] },
    r3: { driver: "d3", vehicle: "v3", daily: 300000, from: "2026-11-01", end: "2026-12-01", offDates: [] } },
  ops: { p1: { rental: "r1", amount: 600000 }, p2: { rental: "r2", amount: 800000 } } };
ok(rtotal(R.rentals.r1, T) === 1500000, "кунлик ҳисоб иловадагидек (5 кун)");
ok(rtotal({from:'2026-12-01',daily:100000,offDays:2},'2026-12-29')===2800000,'29-кун дам олиш');
const L = drvList(R, T);
ok(drvList({...R,ops:{...R.ops,dep:{kind:'in',type:'Депозит',amount:900000,rental:'r1'},cost:{kind:'out',amount:300000,rental:'r1'}}},T)[0]?.debt===900000,'депозит ва харажат эслатмада қарзни ёпмайди');
ok(L.length === 1 && L[0].name === "Ҳасан" && L[0].debt === 900000 && L[0].days === 3, "2 кундан кўп тўламаган битта ҳайдовчи " + JSON.stringify(L));
ok(!L.some((x) => x.name === "Ҳусан" || x.name === "Эски"), "1 кунлик қарз ва ёпилган ижара кирмайди");
const dt = drvText(R, T); ok(/Ҳасан/.test(dt) && /01A111AA/.test(dt) && /3 кунлик қарз/.test(dt) && /900\s000/.test(dt), "хабар матни");
ok(drvText({ ...R, ops: { ...R.ops, p3: { rental: "r1", amount: 900000 } } }, T) === "", "тўласа рўйхатдан чиқади");
// v265: тўланмаган жарималар: ҳозирги фоиз ва қолган кун
{const D={vehicles:{v1:{name:"Тест",plate:"01 T 100 TT"}},fines:{a:{vehicle:"v1",date:"2026-12-16",amount:440000,driverName:"Тест ҳайдовчи"},b:{vehicle:"v1",date:"2026-12-01",amount:100000,paid:true}}};
 const t=fineText(D,"2026-12-20");ok(/220\s000/.test(t)&&/11 кун қолди/.test(t)&&!/100\s000/.test(t),"жарима: 5-кунда 50% (220 000), бугун билан 11 кун қолди, тўланган кўринмайди");
 ok(fineNow(D.fines.a,"2026-12-31").pay===308000&&fineNow(D.fines.a,"2027-01-20").pay===440000,"жарима: 16-кундан 70%, 31-кундан 100%");
 ok(fineText({vehicles:{},fines:{}},"2026-12-20")==="","жарима йўқ бўлса бўлим чиқмайди");}
// v266: тўхтатилган кунлар ҳисобланмайди
{const r={from:"2026-12-10",daily:300000,offDays:0};ok(rtotal({...r,pauses:[{from:"2026-12-15",to:"",why:"Таъмир"}]},"2026-12-20")===5*300000&&rtotal({...r,pauses:[{from:"2026-12-15",to:"2026-12-16"}]},"2026-12-20")===9*300000,"тўхтатилган кунлар ҳайдовчига ҳисобланмайди");}
if (bad) { console.log(bad + " та хато"); process.exit(1); } console.log("Ҳаммаси ўтди");
