// Хато матнидан шахсий маълумотни олиб ташлайди (27-иш, 30.12). Илова (web/src/errlog.ts) ва бот функциялари (safe.ts) бир хил қоидада.
// Журналга тушмайди: исм, телефон, паспорт, рақам белгиси, сумма, қўштирноқ ичидаги матн, ҳавола параметрлари. Қолади: хато тури ва код жойи.
const HTTP = new Set(["Bad", "Request", "Not", "Found", "Internal", "Server", "Error", "Service", "Unavailable", "Gateway", "Timeout", "Too", "Many", "Requests", "Payload", "Large", "Conflict", "Failed", "Forbidden", "Unauthorized", "Type", "Invalid", "Date", "Load"]);
const ident = (q: string) => /^[a-z_$][\w$.-]{0,40}$/.test(q) && !/\d{4}/.test(q);
export function cleanErr(x: unknown, max = 300): string {
  let s = String(x ?? "").replace(/\s+/g, " ").trim();
  s = s.replace(/\d{6,}:[A-Za-z0-9_-]{25,}/g, "***").replace(/\beyJ[\w-]+\.[\w.-]+/g, "***");
  s = s.replace(/\b(https?:\/\/[^\s\/?#"')]+)[^\s"')]*/g, "$1/…").replace(/[^\s"'\/]+\.(pdf|jpe?g|png|heic|webp|xlsx?|docx?|zip)\b/gi, "файл.$1").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "#");
  s = s.replace(/"([^"]*)"/g, (_, q) => ident(q) ? `"${q}"` : '"…"').replace(/'([^']*)'/g, (_, q) => ident(q) ? `'${q}'` : "'…'").replace(/«[^»]*»/g, "«…»").replace(/=\([^)]*\)/g, "=(…)");
  s = s.replace(/[A-Z]{2} ?\d{7}\b/g, "#").replace(/\b\d{2} ?[A-Z] ?\d{3} ?[A-Z]{2}\b|\b\d{2} ?\d{3} ?[A-Z]{3}\b/g, "#");
  s = s.replace(/\+?\d(?:[ .,()\-\u00a0]{0,2}\d){3,}/g, "#");
  s = s.replace(/[А-ЯЁЎҚҒҲ][а-яёўқғҳ'ʼ’-]+(?: [А-ЯЁЎҚҒҲ][а-яёўқғҳ'ʼ’-]+)+/g, "…").replace(/[А-ЯЁЎҚҒҲ]{3,}(?: [А-ЯЁЎҚҒҲ]{3,})+/g, "…");
  s = s.replace(/\b[A-Z][a-z'‘’]+(?: [A-Z][a-z'‘’]+)+/g, (m) => m.split(" ").every((w) => HTTP.has(w)) ? m : "…").replace(/\b[A-Z'‘’]{3,}(?: [A-Z'‘’]{3,})+\b/g, "…");
  return s.slice(0, max);
}
// Хато чиққан жой: фақат функция номи, файл ва қатор
export function cleanStack(x: unknown, n = 8): string {
  const out: string[] = [];
  for (const l of String(x ?? "").split("\n")) {
    const m = /([\w.-]+\.(?:js|mjs|html|tsx?))(?:\?[^\s:)]*)?:(\d+)(?::(\d+))?/.exec(l);
    if (!m) continue;
    const f = /^\s*(?:at )?(?:async )?([A-Za-z_$][\w$.]{0,40})\s*[@(]/.exec(l);
    out.push((f ? f[1] + " " : "") + m[1] + ":" + m[2] + (m[3] ? ":" + m[3] : ""));
    if (out.length >= n) break;
  }
  return out.join(" < ");
}
// Базанинг ёки HTTP хато коди (масалан 42501, 500)
export const errCode = (e: unknown): string => {
  const c = String((e as { code?: unknown; status?: unknown } | null)?.code ?? (e as { status?: unknown } | null)?.status ?? "");
  return /^(?:[0-9A-Z]{5}|\d{3}|PGRST\d{3})$/.test(c) ? c : "";
};
// Хато эмас, оддий ҳолат: интернет йўқлиги, сессия муддати, одам ботни очмагани
export const SKIP = /fetch|network|Load failed|aborted|ResizeObserver|Script error|elegram|JWT expired|chat not found|blocked by the user|user is deactivated|message is not modified|query is too old|exists$/i;
