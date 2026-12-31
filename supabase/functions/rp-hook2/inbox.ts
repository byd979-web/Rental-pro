// 44-иш (docs/BOT-PLAN.md 3.5, 4.2): ходим шахсий чатда ташлаган расм ва PDF навбати (rp_inbox).
// Хабар аввал базага ёзилади, одамга дарров «олдим» дейилади, ўқиш алоҳида сўровда кетади. Узилса ёки OCR жавоб бермаса, ҳар дақиқалик иш қайта уринади.
// 3 уринишдан кейин ҳам ўқилмаса, чек расми билан «суммани ёзинг» карточкаси чиқади (rp-bot/manual.ts). Пул бу ерда ёзилмайди.
// Ёқиш калити: rp_config «bot_inbox» = approvers (фақат receipt_approvers) ёки all (тасдиқ ҳуқуқи бор ходимлар). Калит йўқ бўлса ёки база ёзмаса, эски йўл ишлайди.
// Тест: node tests/inbox.mjs

// deno-lint-ignore no-explicit-any
type InDoc = Record<string, any>;
export type InRead = { orig: Uint8Array; mime: string; t2: string; one: () => Promise<string> };
// Ишланаётган хабар: файл бир марта ўқилади, матни кейинги функцияларга (rp-hook, rp-bot) тайёр берилади
export type InBox = { id: string; read: (fid: string, mime: string) => Promise<InRead>; wrap: (upd: InDoc) => string };
export class InRetry extends Error {}

const IN_MAX = 3, IN_STOP = 8, IN_LOCK = 5 * 60e3, IN_WAIT = [60e3, 120e3];
// Тўлов чекими: PDF нинг ўз матни фақат шунда OCR ўрнига олинади. Ҳужжатлар (паспорт, полис, жарима) аввалгидек OCR билан ўқилади.
export const inPay = (t: string) => /\d[\d\s.,]*\s?(сум|сўм|so['’‘ʻ`]?m|uzs)/i.test(t) && /успешн|muvaffaqiyat|муваффақ|выполнен|(?<!не )оплачен|исполнен|тўланди|to['’‘ʻ`]?landi|o['’‘ʻ`]?tkazildi/i.test(t)
  && !/<<<|паспорт|pasport|passport|гувоҳнома|guvohnoma|полис|polis|постановлени|жарима|jarima|штраф|не ?оплачен|тўланмаган|to['’‘ʻ`]?lanmagan/i.test(t);

// deno-lint-ignore no-explicit-any
export function makeInbox(X: any) {
  const { admin, tg } = X;
  const now = () => Date.now(), iso = (ms: number) => new Date(ms).toISOString();
  const must = (x: InDoc) => { if (x.error) throw new Error(x.error.message || "база хатоси"); return x.data; };
  const fileOf = (m: InDoc): InDoc | null => {
    if (m.photo?.length) { const p = [...m.photo].sort((a: InDoc, b: InDoc) => (a.file_size || 0) - (b.file_size || 0)).pop(); return { id: p.file_id, mime: "image/jpeg", size: p.file_size || 0 }; }
    const d = m.document; if (!d) return null;
    const pdf = d.mime_type === "application/pdf" || /\.pdf$/i.test(d.file_name || "");
    return pdf || /^image\//.test(d.mime_type || "") ? { id: d.file_id, mime: pdf ? "application/pdf" : d.mime_type, size: d.file_size || 0 } : null;
  };
  const extOf = (mime: string) => /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
  const wake = (p: Promise<unknown>): Promise<unknown> | void => {
    // deno-lint-ignore no-explicit-any
    const E = (globalThis as any).EdgeRuntime, q = p.catch((e) => console.error("inbox", String(e).slice(0, 200)));
    if (E?.waitUntil) E.waitUntil(q); else return q;
  };
  const kick = (id: string, secret: string) => fetch(X.self, { method: "POST", headers: { "x-inbox": id, "x-region": X.region, "x-telegram-bot-api-secret-token": secret }, body: "{}" }).then((r) => r.body?.cancel());

  // Калит кешланмайди: ўчирилса, эски йўл дарров қайтади
  async function on(from: string): Promise<boolean> {
    const { data, error } = await admin.from("rp_config").select("key,value").in("key", ["bot_inbox", "receipt_approvers"]);
    const v = (k: string) => String((data || []).find((x: InDoc) => x.key === k)?.value || "").trim(), mode = error ? "" : v("bot_inbox");
    if (mode !== "all" && mode !== "approvers") return false;
    const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", from).maybeSingle();
    if (!al || !(al.role === "owner" || al.can_approve)) return false;
    return mode === "all" || (v("receipt_approvers") ? v("receipt_approvers").split(/[,\s]+/).includes(from) : al.role === "owner");
  }
  // true = хабар навбатда, Telegram'га жавоб бериш мумкин. false = эски йўл
  async function take(upd: InDoc, secret: string): Promise<boolean> {
    const m = upd.message, f = m && fileOf(m), from = String(m?.from?.id || "");
    if (!f || !from || m.chat?.type !== "private") return false;
    let id = "";
    try {
      if (!(await on(from))) return false;
      id = crypto.randomUUID();
      const ins = await admin.from("rp_inbox").insert({ id, chat_id: m.chat.id, message_id: m.message_id, from_tg: from, grp: m.media_group_id || null, file: f, upd, status: "new", tries: 0, next_at: iso(now() + 60e3) });
      if (ins.error) {
        if (/duplicate|23505/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`)) return true; // Telegram шу хабарни қайта етказди: у навбатда бор
        console.error("inbox insert", String(ins.error.message || "").slice(0, 200)); return false;
      }
    } catch (e) { console.error("inbox take", String(e).slice(0, 200)); return false; }
    // Шу ердан бошлаб хабар базада: қуйидаги қадам узилса ҳам дақиқалик иш уни ишлайди
    try {
      const L = m.media_group_id ? (await admin.from("rp_inbox").select("id").eq("chat_id", m.chat.id).eq("grp", m.media_group_id).limit(2)).data || [] : [];
      if (L.length < 2) { // бир йўла ташланган расмларга битта жавоб
        const a = await tg("sendMessage", { chat_id: m.chat.id, text: m.media_group_id ? "📥 Файлларни олдим. Ҳар бирининг жавоби алоҳида чиқади." : "⏳ Олдим, ўқияпман…", reply_to_message_id: m.message_id });
        if (a?.result?.message_id && !m.media_group_id) await admin.from("rp_inbox").update({ ack: a.result.message_id }).eq("id", id);
      }
    } catch { /* жавоб бормаса ҳам иш давом этади */ }
    await wake(kick(id, secret));
    return true;
  }

  async function download(fid: string): Promise<Uint8Array> {
    const path = (await tg("getFile", { file_id: fid }))?.result?.file_path as string | undefined;
    if (!path) throw new InRetry("telegram-file");
    const r = await fetch(`https://api.telegram.org/file/bot${await X.token()}/${path}`);
    if (!r.ok) { await r.body?.cancel(); throw new InRetry("telegram-file"); }
    const b = new Uint8Array(await r.arrayBuffer());
    if (!b.length) throw new InRetry("telegram-file");
    return b;
  }
  function boxOf(row: InDoc, secret: string): InBox {
    const rp: InDoc = { id: row.id };
    let got: InRead | null = null;
    async function read(fid: string, mime: string): Promise<InRead> {
      if (got) return got;
      const orig = await download(fid), pdf = /pdf/.test(mime);
      let nt = "", locked = false;
      if (pdf) {
        const p = String.fromCharCode(...orig.subarray(0, 1024)).includes("%PDF-") ? await X.pdfText(orig, secret) : {}; nt = String(p.text || ""); locked = !!p.locked;
        Object.assign(rp, { nt: nt.slice(0, 20000), locked });
      }
      const small = !pdf || orig.length <= 1000000;
      let p2: InDoc | null = null;
      const shrunk = async () => p2 ||= await X.prep(orig, mime);
      const ocr = async (engine: string): Promise<{ text: string; err: string }> => {
        const s = await shrunk(); if (s.bytes.length > 1000000) return { text: "", err: "too-big" };
        const a = await X.ocr(s.bytes, s.mime, engine);
        return { text: String(a.text || ""), err: String(a.err || "") };
      };
      let t2 = "", one: Promise<string> | null = null;
      if (pdf && (nt.trim().length >= 40 && inPay(nt) || !small || locked)) t2 = nt;
      else {
        const a = await ocr("2"); t2 = a.text;
        if (!t2.trim() && a.err) { // биринчи ўқувчи ишламади: иккинчиси, у ҳам ишламаса кейинроқ қайта
          const b = await ocr("1"); one = Promise.resolve(b.text); rp.t1 = b.text;
          if (!b.text.trim() && b.err && nt.trim().length < 40) {
            // Файлнинг ўзи ҳам сақлаб қўйилади: одам хабарни ўчирса ёки Telegram бермаса ҳам йўқолмайди
            if (!row.file?.path) { const path = `${await X.uid(row.from_tg)}/receipts/${row.id}.${extOf(mime)}`, up = await admin.storage.from("rp-files").upload(path, orig, { contentType: mime, upsert: true }); if (!up?.error) row.file = { ...row.file, path }; }
            throw new InRetry("ocr");
          }
          t2 = b.text || nt;
        }
      }
      rp.t2 = t2; rp.big = orig.length > 1000000;
      return got = { orig, mime, t2, one: () => one ||= small ? ocr("1").then((x) => { if (!x.err) rp.t1 = x.text; return x.text; }) : Promise.resolve("") };
    }
    return { id: row.id, read, wrap: (upd) => JSON.stringify({ ...upd, rp }) };
  }

  const set = async (row: InDoc, p: InDoc) => must(await admin.from("rp_inbox").update(p).eq("id", row.id).eq("tries", row.tries).eq("status", "work").select("id"));
  const ack = async (row: InDoc, text: string) => { if (row.ack) await tg("editMessageText", { chat_id: row.chat_id, message_id: row.ack, text }).catch(() => null); };
  // Битта хабарни ишлаш. Бир вақтда икки ишловчи олса, биттасига тегади (tries ва status шарти билан).
  async function run(id: string, secret: string): Promise<string> {
    const r0 = must(await admin.from("rp_inbox").select("*").eq("id", id).maybeSingle()) as InDoc | null;
    if (!r0 || r0.status === "done" || r0.status === "manual" || !r0.upd) return "skip";
    if (r0.status === "work" && Date.parse(r0.next_at) > now()) return "busy";
    const row: InDoc = { ...r0, status: "work", tries: r0.tries + 1 };
    if (!must(await admin.from("rp_inbox").update({ status: "work", tries: row.tries, next_at: iso(now() + IN_LOCK) }).eq("id", id).eq("tries", r0.tries).eq("status", r0.status).select("id"))?.length) return "busy";
    const end = async (status: string, error: string | null, text: string) => { await set(row, { status, error, upd: null, done_at: iso(now()) }); await ack(row, text); return status; };
    const byHand = async (error: string): Promise<string> => {
      const r = await X.bot(JSON.stringify({ ...row.upd, rp: { id: row.id, fail: true, path: row.file?.path || "" } }), secret);
      if (!r.ok) throw new Error("manual " + r.status);
      return end("manual", error, "✍️ Ўқиб бўлмади. Чек карточкаси пастда, суммасини ёзинг.");
    };
    let err = "stopped"; // 3 мартадан кўп бошланган, лекин тугамаган: ўқишда сервер узилган
    try {
      if (row.tries > IN_STOP) { console.error("inbox give up", row.id); return end("manual", row.error || err, "⚠️ Бу файлни ўқиб ҳам, карточкасини чиқариб ҳам бўлмади. Уни қайта ташланг ёки иловада қўлда киритинг."); }
      if (row.tries > IN_MAX) return await byHand(row.error || err);
      const res = await X.route(row.upd, boxOf(row, secret), secret);
      if (res.ok) return end("done", null, "✅ Ўқилди, жавоби пастда.");
      err = "http " + res.status;
    } catch (e) { err = e instanceof InRetry ? e.message : "error"; if (!(e instanceof InRetry)) console.error("inbox run", String(e).slice(0, 200)); }
    try {
      if (row.tries === IN_MAX) return await byHand(err);
    } catch (e) { console.error("inbox manual", String(e).slice(0, 200)); }
    await set(row, { status: "new", error: err, file: row.file, next_at: iso(now() + (IN_WAIT[row.tries - 1] || 120e3)) });
    if (row.tries === 1) await ack(row, err === "ocr" ? "⏳ Ўқиш хизмати жавоб бермаяпти. Файл йўқолмайди, бир оздан кейин ўзим яна уринаман." : "⏳ Ҳозирча ўқилмади. Файл йўқолмайди, ўзим яна уринаман.");
    return "retry";
  }
  // Навбат сўрови: дарров жавоб, иш орқада. EdgeRuntime бўлмаса (тест) кутилади
  const accept = async (id: string, secret: string): Promise<Response> => { if (/^[0-9a-f-]{36}$/.test(id)) await wake(X.scope(() => run(id, secret))); return new Response("queued", { status: 202 }); };
  // Ҳар дақиқада: узилган ёки қайта уриниши керак бўлганлар
  async function due(secret: string): Promise<{ due: number }> {
    const L = must(await admin.from("rp_inbox").select("id").in("status", ["new", "work"]).lte("next_at", iso(now())).order("next_at", { ascending: true }).limit(5)) || [];
    await Promise.all(L.map((x: InDoc) => kick(x.id, secret).catch((e) => console.error("inbox kick", String(e).slice(0, 200)))));
    return { due: L.length };
  }
  return { take, accept, due, run };
}
