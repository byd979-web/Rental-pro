// Бот калити журналга (log) ёки жавобга тушмаслиги учун. Ҳар функциянинг БИРИНЧИ import'и бўлиши керак.
// 1) console.* ичидаги калит кўринишидаги матнни *** қилади.
// 2) Deno.serve ишловчисидаги ушланмаган хатони ушлаб, калитсиз ёзади ва 500 қайтаради (олдин ҳам 500 эди).
// 3) Ушланмаган promise хатоси ва error ҳодисасини ҳам калитсиз ёзади.
const TOK_G = /\d{6,}:[A-Za-z0-9_-]{25,}/g;
const TOK = /\d{6,}:[A-Za-z0-9_-]{25,}/;
export const hideTok = (s: string) => s.replace(TOK_G, "***");
// 26.12: Error бўлмаган объект (масалан база хатоси {message, code}) журналда «[object Object]» эмас, мазмуни билан ёзилади
const objText = (e: unknown) => { if (e && typeof e === "object") { try { const s = JSON.stringify(e); if (s && s !== "{}") return s; } catch { /* айланма */ } } return String(e); };
export const errText = (e: unknown) => hideTok(e instanceof Error ? (e.stack || e.message || String(e)) : objText(e));
const clean = (x: unknown): unknown => {
  if (typeof x === "string") return hideTok(x);
  if (x instanceof Error) return errText(x);
  if (x && typeof x === "object") {
    try { const s = JSON.stringify(x); if (s && TOK.test(s)) return hideTok(s); } catch { /* айланма объект: ўзгармайди */ }
  }
  return x;
};
const g = globalThis as unknown as { __rpSafe?: boolean };
if (!g.__rpSafe) {
  g.__rpSafe = true;
  for (const k of ["log", "error", "warn", "info", "debug"] as const) {
    const o = console[k].bind(console);
    console[k] = (...a: unknown[]) => o(...a.map(clean));
  }
  if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener("unhandledrejection", (ev) => { ev.preventDefault(); console.error("unhandled rejection:", errText(ev.reason)); });
  globalThis.addEventListener("error", (ev) => { ev.preventDefault(); console.error("uncaught:", errText((ev as ErrorEvent).error ?? (ev as ErrorEvent).message)); });
  }
  // deno-lint-ignore no-explicit-any
  const serve0 = Deno.serve.bind(Deno) as (...a: any[]) => any;
  // deno-lint-ignore no-explicit-any
  const wrap = (h: any) => async (req: Request, info: unknown) => {
    try { return await h(req, info); } catch (e) {
      console.error("handler error:", errText(e));
      return new Response(JSON.stringify({ ok: false, error: "server" }), { status: 500, headers: { "content-type": "application/json", "access-control-allow-origin": "*" } });
    }
  };
  // deno-lint-ignore no-explicit-any
  (Deno as any).serve = (...a: any[]) => {
    if (typeof a[0] === "function") a[0] = wrap(a[0]);
    else if (typeof a[1] === "function") a[1] = wrap(a[1]);
    else if (a[0] && typeof a[0].handler === "function") a[0] = { ...a[0], handler: wrap(a[0].handler) };
    return serve0(...a);
  };
}
