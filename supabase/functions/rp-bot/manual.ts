// 44-иш (docs/BOT-PLAN.md 3.5): ўқилмаган чек йўқолмайди. Расми сақланади, сумма ва сана қўлда сўралади.
// Чек кутилаётган ҳолатда, contract_id «fwd:» билан туради: илова, ҳисоб ва гуруҳ уни кўрсатмайди. Сумма ва сана айтилгач, у одатдаги карточкага ўтади (flags.next).
// Пул бу ерда ёзилмайди. Тест: node tests/inbox.mjs
import { isDay, saidOf } from "../_shared/drvtg.ts";

// deno-lint-ignore no-explicit-any
type ManDoc = Record<string, any>;

// Бир хабарда иккаласи ҳам бўлиши мумкин: «500000 29.12», «29.12 500 000 сўм», «500000»
export function sumDay(text: string, today: string): { sum?: number; day?: string } {
  const t = String(text || "").trim(), d = /(?<![\d.])\d{1,2}[./-]\d{1,2}(?:[./-]\d{4})?(?![\d.])/.exec(t);
  const one = saidOf(t, today);
  if (one.sum || !d) return one.sum ? { sum: one.sum } : {};
  const day = saidOf(d[0], today).day, rest = (t.slice(0, d.index) + " " + t.slice(d.index + d[0].length)).replace(/^[\s,;]+|[\s,;]+$/g, "");
  if (!day) return {};
  if (!rest) return { day };
  const sum = saidOf(rest, today).sum;
  return sum ? { sum, day } : {};
}

// deno-lint-ignore no-explicit-any
export function makeManual(X: any) {
  const { admin, tg, esc, money, dmy } = X;
  const must = (x: ManDoc) => { if (x.error) throw new Error(x.error.message || "база хатоси"); return x.data; };
  const dayOk = (r: ManDoc) => isDay(r.paid_date) && r.paid_date <= X.today();
  const open = (r: ManDoc | null | undefined) => !!r?.flags?.manual && r.contract_id === "fwd:";
  async function save(r: ManDoc, p: ManDoc): Promise<boolean> {
    const w = must(await admin.from("rp_receipts").update(p).eq("id", r.id).eq("status", "pending").eq("contract_id", "fwd:").select("id"));
    if (w?.length) Object.assign(r, p);
    return !!w?.length;
  }
  const view = (r: ManDoc) => {
    const sum = Number(r.amount) > 0, day = dayOk(r), B = (text: string, act: string) => ({ text, callback_data: `mn:${act}:${r.id}` });
    return {
      caption: [`🧾 <b>${r.ocr ? "Чекнинг суммаси ўқилмади" : "Файлни ўқиб бўлмади"}</b>`, sum ? `💰 ${money(Number(r.amount))} сўм` : "💰 ❌ Сумма керак", day ? `📅 ${dmy(r.paid_date)}` : "📅 ❌ Сана керак", r.flags.note ? `Изоҳ: «${esc(r.flags.note)}»` : "", "",
        `✍️ Шу хабарга «Жавоб» қилиб ${!sum && !day ? "сумма ва санани ёзинг. Масалан: 500000 29.12" : !sum ? "суммани ёзинг. Масалан: 500000" : "санани ёзинг. Масалан: 29.12"}`, "Файл сақланди. Тўлов ҳали ёзилмади."].filter((x, i) => x || i === 4).join("\n").slice(0, 1000),
      reply_markup: { inline_keyboard: [...(sum && !day ? [[B("Бугун", "t0"), B("Кеча", "t1")]] : []), [B("📄 Бу чек эмас, ҳужжат", "d")], [B("❌ Бекор қилиш", "n")]] },
    };
  };
  async function show(r: ManDoc): Promise<void> {
    const pdf = r.flags.ext === "pdf", v = view(r), body = { chat_id: r.chat_id, parse_mode: "HTML", ...v };
    let x = await tg(pdf ? "sendDocument" : "sendPhoto", { ...body, [pdf ? "document" : "photo"]: r.tg_file_id });
    if (!x?.ok && !pdf) x = await tg("sendDocument", { ...body, document: r.tg_file_id }); // «Файл» қилиб юборилган расм
    const mid = Number(x?.result?.message_id) || 0;
    if (!mid) throw new Error("manual card");
    await save(r, { flags: { ...r.flags, cardMid: mid } });
  }
  const edit = (r: ManDoc, chat: number, mid: number, done = "") => tg("editMessageCaption", { chat_id: chat, message_id: mid, parse_mode: "HTML", ...(done ? { caption: done, reply_markup: { inline_keyboard: [] } } : view(r)) });
  // Сумма ва сана тўлиқ бўлса, одатдаги карточкага ўтади. Шу сумма ва санада бошқа чек бўлса, огоҳлантириш чиқади.
  async function step(r: ManDoc, from: string, chat: number, mid: number): Promise<void> {
    if (!(Number(r.amount) > 0) || !dayOk(r)) { await edit(r, chat, mid); return; }
    const same = await X.findSame(r.user_id, { amount: Number(r.amount), date: r.paid_date, time: r.paid_time || null, txn: r.txn || null }, r.id);
    const { manual: _m, next, cardMid: _c, ...f } = r.flags;
    if (!(await save(r, { contract_id: next || "payout:", fingerprint: [r.amount, r.paid_date, r.paid_time || "", r.card || ""].join("|"), flags: { ...f, hand: from, noteSum: false, ...(same ? { maybe: same.hit.id } : {}) } }))) return;
    await edit(r, chat, mid, `✅ ${money(Number(r.amount))} сўм, ${dmy(r.paid_date)}. Карточкаси пастда.`);
    await X.proceed(r, from, chat);
  }
  const mine = async (r: ManDoc, from: string) => (await X.userIdByTg(from)) === r.user_id && await X.canApprove(from);

  async function said(m: ManDoc): Promise<boolean> {
    const mid = m.reply_to_message?.message_id, from = String(m.from.id);
    if (!mid || String(m.text || "").startsWith("/")) return false;
    const r = must(await admin.from("rp_receipts").select("*").eq("chat_id", m.chat.id).contains("flags", { manual: true, cardMid: mid }).limit(1))?.[0] as ManDoc | undefined;
    if (!r || !open(r) || !(await mine(r, from))) return false;
    const say = (t: string) => tg("sendMessage", { chat_id: m.chat.id, text: t, reply_to_message_id: m.message_id });
    if (r.status !== "pending") { await say("Бу чек аллақачон кўриб чиқилган."); return true; }
    const s = sumDay(m.text, X.today()), p: ManDoc = {};
    if (s.sum && !(Number(r.amount) > 0)) p.amount = s.sum;
    if (s.day && !dayOk(r)) p.paid_date = s.day;
    if (!Object.keys(p).length) { await say("Тушунмадим. Сумма ва санани шундай ёзинг: 500000 29.12"); return true; }
    try {
      if (!(await save(r, { ...p, flags: { ...r.flags, hand: from } }))) await say("Бу чек аллақачон кўриб чиқилган.");
      else await step(r, from, m.chat.id, mid);
    } catch (e) { console.error("manual said", String(e).slice(0, 200)); await say("⚠️ Сақланмади, яна уриниб кўринг."); }
    return true;
  }
  async function press(q: ManDoc, data: string): Promise<unknown> {
    const [, act, id] = data.split(":"), from = String(q.from.id), chat = q.message.chat.id, mid = q.message.message_id;
    const ans = (t = "", show_alert = false) => tg("answerCallbackQuery", { callback_query_id: q.id, ...(t ? { text: t, show_alert } : {}) });
    const r = must(await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle()) as ManDoc | null;
    if (!r?.flags || !(r.flags.manual || r.flags.hand)) return ans("Чек топилмади");
    if (!(await mine(r, from))) return ans("Фақат тасдиқлаш ҳуқуқи борлар", true);
    if (r.status !== "pending" || !open(r)) return ans("Аллақачон кўриб чиқилган");
    try {
      if (act === "t0" || act === "t1") {
        if (!dayOk(r) && !(await save(r, { paid_date: act === "t0" ? X.today() : X.addDays(X.today(), -1), flags: { ...r.flags, hand: from } }))) return ans("Аллақачон кўриб чиқилган");
        await ans(); return await step(r, from, chat, mid);
      }
      if (act === "n" || act === "d") {
        if (!(await save(r, { status: "rejected", decided_at: new Date().toISOString(), flags: { ...r.flags, by: from, ...(act === "d" ? { auto: "notcheck", why: "doc" } : {}) } }))) return ans("Аллақачон кўриб чиқилган");
        await ans(act === "n" ? "Бекор қилинди" : "Ҳужжат деб олинди");
        await edit(r, chat, mid, act === "n" ? "❌ Бекор қилинди. Тўлов ёзилмади." : "📄 Ҳужжат деб олинди. Тўлов ёзилмади.");
        return act === "d" ? await X.asDoc(r, from, chat) : undefined;
      }
      return ans();
    } catch (e) { console.error("manual", String(e).slice(0, 200)); return ans("⚠️ Сақланмади. Бироздан кейин яна босинг.", true); }
  }
  return { show, said, press };
}
