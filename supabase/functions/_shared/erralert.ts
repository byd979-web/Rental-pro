// Янги хато ҳақида эгага хабар (27-иш). Ҳар 10 дақиқада чақирилади: фақат янги хато, бир хил хато кунига бир марта, 22:00–08:00 да хабар йўқ (эрталаб келади).
export type Row = { id: string; data: { msg?: string; page?: string; ver?: string; ts?: number; app?: string; code?: string } };
export type State = { day?: string; keys?: string[]; seen?: string[] };
const PG: Record<string, string> = { home: "Асосий", vehicles: "Машиналар", drivers: "Ҳайдовчилар", payments: "Тўловлар", menu: "Яна", fines: "Жарималар", debts: "Қарздорлик", contracts: "Шартномалар", gps: "GPS", investors: "Инвестор", documents: "Ҳужжатлар" };
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const tash = (ms: number) => new Date(ms + 5 * 36e5).toISOString();
export function pick(rows: Row[], st: State, now: number): { text: string; st: State } {
  const h = +tash(now).slice(11, 13), day = tash(now).slice(0, 10);
  if (h >= 22 || h < 8) return { text: "", st };
  const seen = new Set(st.seen || []), keys = new Set(st.day === day ? st.keys || [] : []);
  const g = new Map<string, { n: number; last: Row["data"]; id: string }>();
  for (const { id, data } of rows) {
    if (seen.has(id) || !(+(data?.ts || 0) > now - 864e5)) continue;
    const k = (data.app || "") + "|" + String(data.msg || "").slice(0, 150);
    if (keys.has(k)) continue;
    const x = g.get(k);
    if (!x) g.set(k, { n: 1, last: data, id }); else { x.n++; if (+(data.ts || 0) > +(x.last.ts || 0)) x.last = data; }
  }
  const next: State = { day, keys: [...keys, ...g.keys()].slice(-100), seen: rows.map((r) => r.id).slice(-1000) };
  if (!g.size) return { text: "", st: next };
  const L = [...g.values()].sort((a, b) => b.n - a.n), pg = (d: Row["data"]) => { const p = String(d.page || "").split(":")[0]; return PG[p] || p || "очилиш пайти"; };
  const line = ({ n, last: d }: { n: number; last: Row["data"] }) => `• <b>${esc(d.app ? "Бот: " + d.app : pg(d))}</b>, ${tash(+(d.ts || now)).slice(11, 16)}${d.app ? "" : ", v" + esc(d.ver || "?")}${n > 1 ? `, ${n} марта` : ""}\n<code>${esc(String(d.msg || "").slice(0, 150))}</code>`;
  return { st: next, text: `🛠 <b>Янги хато: ${L.length} та</b>\n${L.slice(0, 5).map(line).join("\n")}${L.length > 5 ? `\n… яна ${L.length - 5} та` : ""}\n\n<i>Тузатиш учун Claude'га «хатоларни тузат» деб ёзинг.</i>` };
}
