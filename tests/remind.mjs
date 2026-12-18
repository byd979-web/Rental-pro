// v243: rp-remind матни: 2 кун қолганда, кечикканда, тўланганда йўқ.
import { aptText, contractState } from "../supabase/functions/rp-remind/apt.js";
let bad = 0; const ok = (c, m) => { console.log((c ? "ok " : "FAIL ") + m); if (!c) bad++; };
const T = "2026-12-18";
const D = { properties: { p1: { name: "Уй 1" }, p2: { name: "Уй 2" }, p3: { name: "Уй 3" } }, ops: {}, contracts: {
  a: { tenant: "Али", property: "p1", rent: 1000, day: 20, start: "2026-10-20" },
  b: { tenant: "Вали", property: "p2", rent: 500, day: 10, start: "2026-11-10" },
  c: { tenant: "Гани", property: "p3", rent: 700, day: 25, start: "2026-11-25" },
  z: { tenant: "Ўчган", property: "p3", rent: 700, day: 19, start: "2026-11-19", void: true } } };
D.ops = { o1: { contract: "a", type: "Ижара", amount: 2000 }, o2: { contract: "c", type: "Ижара", amount: 700 } };
const t = aptText(D, T);
ok(/Али/.test(t) && /20\.12\.2026 тўлов куни · 2 кун қолди/.test(t) && /1\s000/.test(t), "2 кун қолганда эслатади");
ok(/Вали/.test(t) && /Кечикди 38 кун/.test(t) && /қарз <b>1\s000<\/b>/.test(t), "кечикканни кўрсатади");
ok(!/Гани/.test(t) && !/Ўчган/.test(t), "узоқ ва ўчирилганлар йўқ");
ok(t.indexOf("Вали") < t.indexOf("Али"), "кечикканлар тепада");
ok(aptText({ ...D, contracts: { c: D.contracts.c } }, T) === "", "эслатадиган нарса бўлмаса бўш");
const s = contractState(D.contracts.b, 0, T); ok(s.debt === 1000 && s.days === 38 && s.since === "2026-11-10", "state иловадагидек");
if (bad) { console.log(bad + " та хато"); process.exit(1); } console.log("Ҳаммаси ўтди");
