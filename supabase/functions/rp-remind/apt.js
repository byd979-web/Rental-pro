// rp-remind ҳисоби (Deno ва Node тестлари учун оддий JS). Иловадаги state(c) билан бир хил.
const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export const sum = (a) => a.reduce((s, o) => s + (+o.amount || 0), 0);
const f = (n) => Math.round(n).toLocaleString("ru-RU");
const fd = (d) => d.slice(8, 10) + "." + d.slice(5, 7) + "." + d.slice(0, 4);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function contractState(c, paid, T) {
  let [y, m] = String(c.start).split("-").map(Number);
  const due = [];
  let next;
  for (let i = 0; i < 600; i++, m++) {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = new Date(Date.UTC(y, m - 1, Math.min(+c.day || 1, last))).toISOString().slice(0, 10);
    if (d < c.start) continue;
    if (c.end && d > c.end) break;
    if (d < T) due.push(d);
    const covered = paid >= c.rent * (due.length + (d >= T ? 1 : 0));
    if (d >= T) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < T);
  const debt = Math.max(0, past.length * c.rent - paid);
  const since = debt ? past[Math.floor(paid / c.rent)] : null;
  const days = since ? Math.round((Date.parse(T) - Date.parse(since)) / 864e5) : 0;
  const left = next ? Math.min(c.rent, c.rent * (due.length + 1) - paid) : 0;
  return { paid, debt, since, next, days, left };
}

// Квартиралар бўйича эслатма матни (бўш бўлса "").
export function aptText(D, T) {
  const live = (t) => Object.entries(D[t] || {}).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id }));
  const ops = live("ops"), lim = addDays(T, 2);
  const rows = live("contracts").filter((c) => c.start <= T && (!c.end || c.end >= T) && +c.rent > 0)
    .map((c) => ({ c, s: contractState(c, sum(ops.filter((o) => o.contract === c.id && o.type === "Ижара")), T) }))
    .filter((x) => x.s.debt > 0 || (x.s.next && x.s.next <= lim))
    .sort((a, b) => b.s.debt - a.s.debt || String(a.s.next).localeCompare(String(b.s.next)));
  if (!rows.length) return "";
  const pn = (id) => D.properties?.[id]?.name || "—";
  const L = rows.map(({ c, s }) => {
    const head = `🏠 <b>${esc(c.tenant || "—")}</b> · ${esc(pn(c.property))}`;
    if (s.debt > 0) return `${head}\n🔴 Кечикди ${s.days} кун · қарз <b>${f(s.debt)}</b> сўм`;
    const n = Math.round((Date.parse(s.next) - Date.parse(T)) / 864e5);
    return `${head}\n📅 ${n === 0 ? "Бугун тўлов куни" : fd(s.next) + " тўлов куни · " + n + " кун қолди"} · <b>${f(s.left)}</b> сўм`;
  });
  return `🔔 <b>Квартира тўловлари · ${fd(T)}</b>\n\n${L.join("\n\n")}`;
}

