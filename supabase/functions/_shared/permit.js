// Ишончнома ва жавобгарлик (эга, 27.12: «Bot ochish kerak PDF faylni. Keyin o'zi avtomatik ravishda datasini kiritish kerak»).
// Бот ўқиган тугаш санаси машина карточкасига ёзилади: rp_docs coll='permits' (ҳайдовчи + машина, kind proxy|liab, until).
// Қоида (эга, 27.12: «Сўрамасдан ёзсин»): ёзуви йўқ бўлса ёки янги сана кейинги бўлса, сўрамасдан ёзилади, эскиси prevUntil ва history да қолади.
// Янги сана эскисидан олдинги бўлса ёки ичида бошқа ижарадаги ҳайдовчининг исми бўлса, ёзилмайди: «✅ Ҳа / ❌ Йўқ» сўралади (_shared/change.js).
// rp-hook (ботга шахсий) ва rp-group (гуруҳ) иккаласи ишлатади. Тест: node tests/permit.mjs
import { lat } from "./doctype.js";
import { askChange } from "./change.js";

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
export function permitPlan(D, vehicle, kind, till, text, T = today()) {
  const pk = PK[kind];
  if (!pk) return { act: "skip" };
  const R = live(D.rentals).filter((r) => on(r, T) && D.drivers?.[r.driver] && !D.drivers[r.driver].void);
  const mine = R.filter((r) => r.vehicle === vehicle).sort((a, b) => String(b.from).localeCompare(String(a.from)));
  if (!isD(till)) return { act: "nodate", pk };
  if (!mine.length) return { act: "free", pk };
  // Бир машинада икки ҳайдовчи бўлса (кетма-кет), матнда исми борига ёзилади
  const cur = mine.find((r) => text && named(text, D.drivers[r.driver].name)) || mine[0], d = cur.driver;
  const curNamed = !!text && named(text, D.drivers[d].name);
  const other = curNamed || !text ? null : R.find((r) => r.driver !== d && named(text, D.drivers[r.driver].name));
  const rows = live(D.permits).filter((p) => p.kind === pk && p.vehicle === vehicle && p.driver === d).sort((a, b) => String(b.until || "").localeCompare(String(a.until || "")));
  const row = rows[0] || null, old = row && isD(row.until) ? row.until : "";
  const base = { pk, driver: d, row, old, other: other ? other.driver : "" };
  if (old === till) return { ...base, act: "same" };
  if (till < T) return { ...base, act: "expired" };
  if (other) return { ...base, act: row ? "ask" : "other" };
  if (!old) return { ...base, act: row ? "fill" : "new" };
  return { ...base, act: till > old ? "later" : "ask" };
}
// Ёзади ва юборган одамга хабар беради. o: { uid, vehicle, car, kind, till, text, chat, by }. Қайтаради: plan.act
export async function applyPermit(admin, tg, o) {
  if (!PK[o.kind]) return "skip";
  const D = { rentals: {}, drivers: {}, permits: {} };
  const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", o.uid).in("coll", ["rentals", "drivers", "permits"]).limit(5000);
  if (error) throw error;
  for (const r of data || []) D[r.coll][r.id] = r.data;
  const T = today(), p = permitPlan(D, o.vehicle, o.kind, o.till, o.text || "", T), dn = (id) => esc(D.drivers[id]?.name || "—"), head = `<b>${esc(o.car)}</b> · ${esc(o.kind)}`;
  const say = (text) => o.chat ? tg("sendMessage", { chat_id: o.chat, parse_mode: "HTML", text }) : null;
  const by = String(o.by || "бот");
  if (p.act === "nodate") await say(`⚠️ ${head}: файл сақланди, лекин тугаш санасини ўқий олмадим. Санани иловада қўлда киритинг.`);
  else if (p.act === "free") await say(`ℹ️ ${head}: машина ҳозир ижарада эмас. Сана (${dmy(o.till)}) файл ёнида сақланди, карточкага ёзилмади.`);
  else if (p.act === "same") await say(`✅ ${head}: карточкада ҳам шу сана турибди, ${dmy(o.till)} гача (${dn(p.driver)}).`);
  else if (p.act === "expired") await say(`ℹ️ ${head}: ҳужжат муддати ${dmy(o.till)} да тугаган. Карточкадаги сана ўзгармади.`);
  else if (p.act === "other") await say(`⚠️ ${head}: ичида бошқа ҳайдовчининг исми бор (${dn(p.other)}), бу машинада эса ${dn(p.driver)}. Сана карточкага ёзилмади, текшириб иловада киритинг.`);
  else if (p.act === "ask") await askChange(admin, tg, { uid: o.uid, coll: "permits", id: p.row.id, title: `${o.car} · ${D.drivers[p.driver]?.name || ""} · ${o.kind}${p.other ? ` (ичида ${D.drivers[p.other]?.name || ""} исми бор)` : ""}`, chat: o.chat, by, cur: { until: p.old }, ask: { until: o.till } });
  else if (p.act === "new" || p.act === "fill" || p.act === "later") {
    const at = new Date().toISOString(), src = { by: "Бот (" + by + ")", set: T, src: "bot", ...(o.doc ? { doc: o.doc } : {}) };
    const id = p.row ? p.row.id : `pm_${p.pk}_${o.vehicle}_${Date.now().toString(36)}`;
    const cur = p.row ? (({ id: _i, ...x }) => x)(p.row) : { kind: p.pk, driver: p.driver, vehicle: o.vehicle, created: Date.now() };
    const next = { ...cur, ...src, until: o.till, ...(p.old ? { prevUntil: p.old, history: [...(Array.isArray(cur.history) ? cur.history : []), { by: src.by, before: { until: p.old }, changed: T, at, src: "bot" }] } : {}) };
    const { error: e2 } = await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "permits", id, data: next });
    if (e2) { await say(`⚠️ ${head}: санани карточкага ёза олмадим, иловада қўлда киритинг.`); throw e2; }
    await say(`✅ ${head}: ${p.old ? `${dmy(p.old)} → ` : ""}<b>${dmy(o.till)}</b> гача карточкага ёзилди (${dn(p.driver)}).${p.old ? " Эски сана тарихда." : ""}`);
  }
  return p.act;
}
