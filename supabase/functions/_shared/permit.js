// Ишончнома ва жавобгарлик (эга, 27.12: «Bot ochish kerak PDF faylni. Keyin o'zi avtomatik ravishda datasini kiritish kerak»).
// Бот ўқиган тугаш санаси машина карточкасига ёзилади: rp_docs coll='permits' (ҳайдовчи + машина, kind proxy|liab, until).
// Эга (27.12, «Сўрамасдан ёзсин», «подтверждение qilishim shart bo'lishi kerak emas»): ҳеч қачон сўралмайди.
// - ёзуви йўқ ёки янги сана кейинги: ўзи ёзади, эскиси prevUntil ва history да қолади;
// - муддати ўтган ёки карточкадагидан эски ҳужжат: ёзилмайди, юборганга «сиз эски ишончнома ташладингиз»;
// - ичида бошқа ижарадаги ҳайдовчининг исми бўлса (эга: «o'sha haydovchini topib, o'sha haydovchiga qo'yish kerak»):
//   файл ва санаси ўша ҳайдовчига ва унинг машинасига ўтади, юборганга айтилади. Бир нечта исм бўлса, тахмин қилинмайди.
// rp-hook (ботга шахсий) ва rp-group (гуруҳ) иккаласи ишлатади. Тест: node tests/permit.mjs
import { lat } from "./doctype.js";

export const PK = { "Ишончнома": "proxy", "Жавобгарлик": "liab" };
const isD = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const dmy = (s) => isD(s) ? String(s).split("-").reverse().join(".") : String(s || "");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const live = (M) => Object.entries(M || {}).filter(([, v]) => v && !v.void).map(([id, v]) => ({ ...v, id }));
// rp-remind/apt.js ropen билан бир хил: кунлик ижара тугатилмаган, бошқаси муддати ўтмаган
const ropen = (r, T) => r.daily ? !r.end : String(r.to || "") >= T;
const on = (r, T) => r.from && r.from <= T && ropen(r, T) && r.driver;
// Ҳайдовчининг исми матнда борми: фамилия (5 ҳарфдан узун) ва исми, иккаласи ҳам
const toks = (name) => lat(name).replace(/\b(o g li|qizi|ogli)\b/g, " ").split(" ").filter((w) => w.length >= 4);
export function named(text, name) {
  const s = " " + lat(text) + " ", t = toks(name);
  if (!t.length || t[0].length < 5) return false;
  return s.includes(" " + t[0]) && (t.length < 2 || s.includes(" " + t[1]));
}
// Нима қилиш кераклигини ҳисоблайди, ҳеч нарса ёзмайди. D: { rentals, drivers, permits } (id → data)
// Қайтаради: { act, pk, vehicle, driver, row, old, moved, names }
export function permitPlan(D, vehicle, kind, till, text, T = today()) {
  const pk = PK[kind];
  if (!pk) return { act: "skip" };
  if (!isD(till)) return { act: "nodate", pk, vehicle };
  const R = live(D.rentals).filter((r) => on(r, T) && D.drivers?.[r.driver] && !D.drivers[r.driver].void).sort((a, b) => String(b.from).localeCompare(String(a.from)));
  const mine = R.filter((r) => r.vehicle === vehicle), nm = (d) => !!text && named(text, D.drivers[d].name);
  // Ҳужжатдаги барча фаол исмлар аввал текширилади: мавзу машинасига устунлик берилмайди.
  const matched = R.filter((r) => nm(r.driver));
  const names = [...new Set(matched.map((r) => r.driver))];
  if (names.length > 1) return { act: "unclear", pk, vehicle, names, reason: "names" };
  const current = [...new Set(mine.map((r) => r.driver))];
  if (!names.length && current.length > 1) return { act: "unclear", pk, vehicle, names: current, reason: "occupancy" };
  // Исм ўқилмаган оддий сканда эганинг аввалги қоидаси сақланади: битта жорий ҳайдовчи.
  const driver = names[0] || current[0];
  const candidates = R.filter((r) => r.driver === driver);
  const cars = [...new Set(candidates.map((r) => r.vehicle))];
  if (cars.length > 1) return { act: "unclear", pk, vehicle, names: [driver], reason: "vehicles" };
  const cur = candidates[0], moved = !!cur && cur.vehicle !== vehicle;
  if (!cur) return { act: "free", pk, vehicle };
  const v = cur.vehicle, d = cur.driver;
  const rows = live(D.permits).filter((p) => p.kind === pk && p.vehicle === v && p.driver === d).sort((a, b) => String(b.until || "").localeCompare(String(a.until || "")));
  const row = rows[0] || null, old = row && isD(row.until) ? row.until : "";
  const base = { pk, vehicle: v, driver: d, row, old, moved };
  if (till < T) return { ...base, act: "expired" };
  if (old === till) return { ...base, act: "same" };
  if (!old) return { ...base, act: row ? "fill" : "new" };
  return { ...base, act: till > old ? "later" : "older" };
}
const KL = { "Ишончнома": "ишончнома", "Жавобгарлик": "жавобгарлик" };
// Ёзади ва юборган одамга хабар беради. o: { uid, vehicle, car, kind, till, text, chat, by, doc }. Қайтаради: plan.act
export async function applyPermit(admin, tg, o) {
  if (!PK[o.kind]) return "skip";
  const D = { rentals: {}, drivers: {}, permits: {}, vehicles: {} };
  const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", o.uid).in("coll", ["rentals", "drivers", "permits", "vehicles"]).limit(5000);
  if (error) throw error;
  for (const r of data || []) D[r.coll][r.id] = r.data;
  const T = today(), p = permitPlan(D, o.vehicle, o.kind, o.till, o.text || "", T), dn = (id) => esc(D.drivers[id]?.name || "—");
  const carOf = (id) => id === o.vehicle ? o.car : `${D.vehicles[id]?.name || ""} ${D.vehicles[id]?.plate || ""}`.trim();
  const head = `<b>${esc(carOf(p.vehicle || o.vehicle))}</b> · ${esc(o.kind)}`, kl = KL[o.kind];
  const say = (text) => o.chat ? tg("sendMessage", { chat_id: o.chat, parse_mode: "HTML", text }) : null;
  const by = String(o.by || "бот");
  // Бошқа ҳайдовчиники бўлса: файл ўша ҳайдовчининг машинасига ўтади (аввалги жойи linkOld да)
  let pre = "";
  if (p.moved) {
    if (o.doc) {
      const { data: dr } = await admin.from("rp_docs").select("id,data").eq("user_id", o.uid).eq("coll", "documents").eq("id", o.doc).maybeSingle();
      if (dr?.data && dr.data.link === "v:" + o.vehicle) { const { error: e1 } = await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "documents", id: o.doc, data: { ...dr.data, link: "v:" + p.vehicle, linkOld: dr.data.link, movedBy: "Бот (" + by + ")" } }); if (e1) throw e1; }
    }
    pre = `↪️ Бу ${kl} <b>${esc(o.car)}</b> ники эмас, <b>${dn(p.driver)}</b> (<b>${esc(carOf(p.vehicle))}</b>) ники экан. Файли ўшанга қўйилди.\n`;
  }
  if (p.act === "nodate") await say(`⚠️ <b>${esc(o.car)}</b> · ${esc(o.kind)}: файл сақланди, лекин тугаш санасини ўқий олмадим. Санани иловада қўлда киритинг.`);
  else if (p.act === "free") await say(`ℹ️ <b>${esc(o.car)}</b> · ${esc(o.kind)}: машина ҳозир ижарада эмас. Сана (${dmy(o.till)}) файл ёнида сақланди, карточкага ёзилмади.`);
  else if (p.act === "unclear") {
    const why = p.reason === "vehicles" ? "Ҳайдовчи бир нечта фаол машинага боғланган"
      : p.reason === "occupancy" ? "Машинага бир нечта фаол ҳайдовчи боғланган"
      : "Ичида бир нечта фаол ҳайдовчининг исми бор";
    await say(`⚠️ <b>${esc(o.car)}</b> · ${esc(o.kind)}: ${why} (${p.names.map(dn).join(", ")}). Кимники эканини аниқлай олмадим, файл кўчирилмади ва карточкага ёзилмади.`);
  }
  else if (p.act === "expired") await say(`${pre}⚠️ ${head}: сиз эски ${kl} ташладингиз. Муддати ${dmy(o.till)} да тугаган. Карточкага ёзилмади.`);
  else if (p.act === "older") await say(`${pre}⚠️ ${head}: сиз эски ${kl} ташладингиз. Бу ҳужжат ${dmy(o.till)} гача, карточкада янгиси турибди: ${dmy(p.old)} гача. Карточка ўзгармади.`);
  else if (p.act === "same") {
    // Муддат ўзгармайди. Аниқ мос келган PDF учун аввал бўш бўлган файл боғланишини тўлдирамиз.
    if (o.doc && p.row && !p.row.doc && named(o.text, D.drivers[p.driver]?.name)) {
      const { data: dr, error: de } = await admin.from("rp_docs").select("id,data").eq("user_id",o.uid).eq("coll","documents").eq("id",o.doc).maybeSingle();
      const f = dr?.data;
      if (!de && f && !f.void && f.kind === o.kind && f.link === "v:" + p.vehicle && f.until === o.till && /^[\w-]+$/.test(f.asset || "")) {
        const { id, ...next } = p.row;
        const { error } = await admin.from("rp_docs").upsert({user_id:o.uid,coll:"permits",id,data:{...next,doc:o.doc}});
        if (error) { await say(`${pre}⚠️ ${head}: файлни карточкага боғлаб бўлмади.`); throw error; }
      }
    }
    await say(`${pre}✅ ${head}: карточкада ҳам шу сана турибди, ${dmy(o.till)} гача (${dn(p.driver)}).`);
  }
  else if (p.act === "new" || p.act === "fill" || p.act === "later") {
    const at = new Date().toISOString(), src = { by: "Бот (" + by + ")", set: T, src: "bot", ...(o.doc ? { doc: o.doc } : {}) };
    const id = p.row ? p.row.id : `pm_${p.pk}_${p.vehicle}_${Date.now().toString(36)}`;
    const cur = p.row ? (({ id: _i, ...x }) => x)(p.row) : { kind: p.pk, driver: p.driver, vehicle: p.vehicle, created: Date.now() };
    const next = { ...cur, ...src, until: o.till, ...(p.old ? { prevUntil: p.old, history: [...(Array.isArray(cur.history) ? cur.history : []), { by: src.by, before: { until: p.old }, changed: T, at, src: "bot" }] } : {}) };
    const { error: e2 } = await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "permits", id, data: next });
    if (e2) { await say(`${pre}⚠️ ${head}: санани карточкага ёза олмадим, иловада қўлда киритинг.`); throw e2; }
    await say(`${pre}✅ ${head}: ${p.old ? `${dmy(p.old)} → ` : ""}<b>${dmy(o.till)}</b> гача карточкага ёзилди (${dn(p.driver)}).${p.old ? " Эски сана тарихда." : ""}`);
  }
  return p.act;
}
