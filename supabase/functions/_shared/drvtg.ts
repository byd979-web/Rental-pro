// 43-иш (docs/BOT-PLAN.md 3.1–3.4): йўналтирилган чекдан ҳайдовчини таниш ва операция санасидаги ижарани топиш.
// Фақат ҳисоб: базага ҳам, Telegram'га ҳам мурожаат қилмайди. Тест: node tests/tgid.mjs
// deno-lint-ignore no-explicit-any
type DrvDoc = Record<string, any>;

// Йўналтирилган хабарнинг асл жўнатувчиси. id фақат ҳақиқий одам бўлса бор; яширилган, бот, канал ва гуруҳда бўш.
export type FwdOrigin = { type: "user" | "hidden" | "bot" | "channel" | "chat"; id: string; name: string };
export function originOf(m: DrvDoc): FwdOrigin | null {
  const nm = (u: DrvDoc) => [u?.first_name, u?.last_name].filter(Boolean).join(" ").trim().slice(0, 60);
  const user = (u: DrvDoc): FwdOrigin => u.is_bot || !/^[1-9]\d{2,15}$/.test(String(u.id ?? "")) ? { type: "bot", id: "", name: nm(u) } : { type: "user", id: String(u.id), name: nm(u) };
  const o = m?.forward_origin;
  if (o?.type === "user" && o.sender_user) return user(o.sender_user);
  if (o?.type === "hidden_user") return { type: "hidden", id: "", name: String(o.sender_user_name || "").trim().slice(0, 60) };
  if (o?.type === "channel") return { type: "channel", id: "", name: String(o.chat?.title || "").slice(0, 60) };
  if (o?.type === "chat") return { type: "chat", id: "", name: String(o.sender_chat?.title || "").slice(0, 60) };
  if (o) return { type: "hidden", id: "", name: "" }; // янги, номаълум тур: тахмин қилинмайди
  // Telegram'нинг эски майдонлари
  if (m?.forward_from) return user(m.forward_from);
  if (m?.forward_sender_name) return { type: "hidden", id: "", name: String(m.forward_sender_name).trim().slice(0, 60) };
  if (m?.forward_from_chat) return { type: m.forward_from_chat.type === "channel" ? "channel" : "chat", id: "", name: String(m.forward_from_chat.title || "").slice(0, 60) };
  return null;
}

export const isDay = (d: unknown) => /^\d{4}-\d{2}-\d{2}$/.test(String(d ?? "")) && !isNaN(Date.parse(String(d))) && new Date(String(d)).toISOString().slice(0, 10) === String(d);
const newest = (a: DrvDoc, b: DrvDoc) => String(b.from).localeCompare(String(a.from)) || String(b.id).localeCompare(String(a.id));
const onDay = (r: DrvDoc, d: string) => r.from <= d && (!r.end || d <= r.end);
const real = (r: DrvDoc) => !r.void && isDay(r.from);

// Шу ҳайдовчининг операция санасидаги ижараси. Топширган куни ҳам ўша машина ҳисобланади, шунинг учун алмашган кунда иккита чиқади.
// one: аниқ битта (ўша машинада янги давр очилган бўлса, янгиси). pick: машиналар ҳар хил, одам танлайди. none: шу санада ижараси йўқ, охиргилари берилади.
export type RentAt = { how: "one" | "pick" | "none"; list: DrvDoc[] };
export function rentAt(rentals: DrvDoc[], driver: string, day: string): RentAt {
  const all = rentals.filter((r) => real(r) && r.driver === driver).sort(newest), hit = all.filter((r) => onDay(r, day));
  if (!hit.length) return { how: "none", list: all.slice(0, 3) };
  if (new Set(hit.map((r) => r.vehicle)).size === 1) return { how: "one", list: hit.slice(0, 1) };
  const seen = new Set<string>();
  return { how: "pick", list: hit.filter((r) => !seen.has(r.vehicle) && !!seen.add(r.vehicle)) };
}
// Шу машинани шу куни ким минган. Ҳеч ким минмаган бўлса, олдинги охирги ҳайдовчи.
export function driversOn(rentals: DrvDoc[], vehicle: string, day: string): string[] {
  const all = rentals.filter((r) => real(r) && r.vehicle === vehicle && r.driver).sort(newest), hit = all.filter((r) => onDay(r, day));
  const L = hit.length ? hit : all.filter((r) => r.from <= day).slice(0, 1);
  return [...new Set((L.length ? L : all.slice(0, 1)).map((r) => String(r.driver)))];
}
// Машинанинг ҳамма ҳайдовчилари, охиргисидан бошлаб
export const driversOf = (rentals: DrvDoc[], vehicle: string): string[] => [...new Set(rentals.filter((r) => real(r) && r.vehicle === vehicle && r.driver).sort(newest).map((r) => String(r.driver)))];

// Чекка «Жавоб» қилиб ёзилган матн: 260 (машина), 29.12 ёки 29.12.2026 (сана), 300 000 (сумма)
export function saidOf(text: string, today: string): { car?: string; day?: string; sum?: number } {
  const t = String(text || "").trim();
  const d = /^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}))?$/.exec(t);
  if (d) {
    const p = (n: string) => n.padStart(2, "0");
    let day = `${d[3] || today.slice(0, 4)}-${p(d[2])}-${p(d[1])}`;
    if (!d[3] && day > today) day = `${+today.slice(0, 4) - 1}${day.slice(4)}`; // январда «29.12» деб ёзилса, ўтган йил
    return isDay(day) && day <= today ? { day } : {};
  }
  if (/^\d{3}$/.test(t)) return { car: t };
  const s = t.replace(/(?:сўм|сум|so['’‘ʻ`]?m|sum)\.?$/i, "").trim();
  if (/^\d{1,3}(?:[ .,\u00a0]\d{3})+$|^\d{4,9}$/.test(s)) { const n = +s.replace(/\D/g, ""); if (n >= 1000) return { sum: n }; }
  return {};
}
