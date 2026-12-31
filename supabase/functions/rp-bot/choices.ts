// 45A: isolated, opt-in selection draft. No ledger writes. Do not enable bot_choice_draft on production.
// The atomic confirmation step is deliberately separate (45B).
type ChoiceKind = "rent" | "payout" | "expense";
type ChoiceDoc = Record<string, any>;
type ChoiceBtn = { text: string; callback_data: string };
const choiceLabels: Record<ChoiceKind, string> = { rent: "🚗 Ижара пули", payout: "👤 Инвестор ҳисобидан чиқим", expense: "🔧 Машина харажати" };
export function makeChoiceDraft(X: ChoiceDoc) {
  const { admin, tg, esc, money, dmy, loadUser, tag, userIdByTg, receiptApprovers } = X;
  const must = (res: ChoiceDoc) => { if (res.error) throw new Error("choice storage"); return res.data; };
  async function allowed(from: string) { return (await receiptApprovers() || []).includes(from); }
  async function enabled() {
    const r = await admin.from("rp_config").select("value").eq("key", "bot_choice_draft").maybeSingle();
    return !r.error && r.data?.value === "draft";
  }
  const rev = (r: ChoiceDoc) => Number(r.flags?.choiceRev || 0);
  const button = (r: ChoiceDoc, act: string, text: string): ChoiceBtn => ({
    text: text.slice(0, 60), callback_data: `bc:${act}:${r.id}:${rev(r)}`,
  });
  function choices(r: ChoiceDoc) { return (Object.keys(choiceLabels) as ChoiceKind[]).map(k => [button(r, k, choiceLabels[k])]); }
  function candidates(u: ChoiceDoc, r: ChoiceDoc, kind: ChoiceKind) {
    if (kind === "payout") return u.all.filter((x: ChoiceDoc) => x.coll === "investors" && !x.data?.void)
      .map((x: ChoiceDoc) => ({ id: x.id, name: x.data.name || "Инвестор" }));
    if (kind === "expense") return u.vehicles.filter((x: ChoiceDoc) => !x.void)
      .map((x: ChoiceDoc) => ({ id: x.id, name: x.plate || x.name || "Машина" }));
    // An explicitly chosen rental, not a guessed current vehicle. Same-day handovers remain distinct.
    const day = r.paid_date;
    if (!day || day > X.today()) return [];
    return u.rentals.filter((x: ChoiceDoc) => !x.void && x.from <= day && (!x.end || x.end >= day))
      .map((x: ChoiceDoc) => ({ id: x.id, name: [u.vehicles.find((v: ChoiceDoc) => v.id === x.vehicle)?.plate, u.drivers.find((d: ChoiceDoc) => d.id === x.driver)?.name || x.tenant, x.from].filter(Boolean).join(" · ") }));
  }
  async function screen(r: ChoiceDoc, u: ChoiceDoc) {
    const f = r.flags || {}, kind = f.choiceKind as ChoiceKind | undefined;
    const L = ["🧾 <b>Чек — тоифани танлаш</b>", Number(r.amount)>0 ? `Сумма: <b>${money(Number(r.amount))} сўм</b>` : "⚠️ Сумма ўқилмаган", r.paid_date ? `Сана: ${esc(dmy(r.paid_date))}` : "⚠️ Сана ўқилмаган"];
    const K: ChoiceBtn[][] = choices(r);
    if (kind && choiceLabels[kind]) {
      const targets = candidates(u, r, kind), selected = targets.find((x: ChoiceDoc) => x.id === f.choiceTarget);
      L.push(`Тури: ${choiceLabels[kind]}`, selected ? `Танланган: <b>${esc(String(selected.name).slice(0, 100))}</b>${f.choiceAuto ? " (Telegram ID)" : ""}` : targets.length ? "Тегишли ҳисобни танланг." : "Мос ҳисоб топилмади. Текшириш керак.");
      if (kind === "payout" && f.toName) L.push(`Олувчи: ${esc(String(f.toName).slice(0, 80))}`);
      if (f.note) L.push(`Изоҳ: ${esc(String(f.note).slice(0, 80))}`);
      for (const x of targets.slice(0, 36)) K.push([button(r, "t" + await tag(String(x.id)), x.name)]);
    } else L.push("Пул нима учун? Танланг.");
    L.push("⚠️ Синов қораламаси. Ҳисобга пул ёзилмади.");
    K.push([button(r, "cancel", "❌ Бекор қилиш")]);
    return { text: L.join("\n"), kb: { inline_keyboard: K } };
  }
  async function show(r: ChoiceDoc, u: ChoiceDoc, from: string) {
    const to = await allowed(from) ? [from] : (await receiptApprovers() || []);
    const s = await screen(r, u), pdf = r.flags.ext === "pdf";
    for (const chat of [...new Set<string>(to)]) await tg(pdf ? "sendDocument" : "sendPhoto", {
      chat_id: chat, [pdf ? "document" : "photo"]: r.tg_file_id, caption: s.text, parse_mode: "HTML", reply_markup: s.kb,
    });
    if (!(await allowed(from))) await tg("sendMessage", { chat_id: r.chat_id, text: "⏳ Чек сақланди. Муҳаммадали тасдиғини кутяпти." });
  }
  async function press(q: ChoiceDoc, data: string) {
    const [, act, id, v] = data.split(":"), from = String(q.from.id);
    const ans = (text: string) => tg("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
    const r = must(await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle()) as ChoiceDoc | null;
    if (!r?.flags?.choiceDraft || r.contract_id !== "choice:" || r.user_id !== await userIdByTg(from) || !await allowed(from)) return ans("Рухсат йўқ");
    if (r.status !== "pending") return ans("Аллақачон кўриб чиқилган");
    if (String(rev(r)) !== v) return ans("Карточка ўзгарган. Янги карточкани очинг.");
    const u = await loadUser(r.user_id), flags = { ...r.flags, choiceRev: rev(r)+1 };
    let status = "pending";
    if (Object.hasOwn(choiceLabels, act)) {
      flags.choiceKind = act; flags.choiceTarget = ""; flags.choiceAuto = false;
      if (act === "rent" && r.origin_type === "user" && r.origin_tg) {
        const link = must(await admin.from("rp_driver_tg").select("*").eq("user_id", r.user_id).eq("tg_id", r.origin_tg).is("unlinked_at", null).maybeSingle());
        if (link && u.drivers.some((d: ChoiceDoc) => d.id === link.driver && !d.void)) {
          const ids = candidates(u, r, "rent").map((x: ChoiceDoc) => x.id);
          const matches = u.rentals.filter((x: ChoiceDoc) => x.driver === link.driver && ids.includes(x.id));
          if (matches.length === 1) { flags.choiceTarget = matches[0].id; flags.choiceAuto = true; }
        }
      }
    }
    else if (act.startsWith("t") && Object.hasOwn(choiceLabels, flags.choiceKind || "")) {
      const matches = [];
      for (const x of candidates(u, r, flags.choiceKind)) if (await tag(String(x.id)) === act.slice(1)) matches.push(x);
      if (matches.length !== 1) return ans("Ҳисоб топилмади ёки ноаниқ");
      flags.choiceTarget = matches[0].id; flags.choiceAuto = false;
    } else if (act === "cancel") status = "rejected";
    else return ans("Номаълум амал");
    flags.choiceBy = from;
    // CAS stops concurrent old-button changes. No operations or payouts can be written here.
    const res = must(await admin.from("rp_receipts").update({ flags, status }).eq("id", id).eq("user_id", r.user_id).eq("status", "pending").contains("flags", { choiceRev: rev(r) }).select("id"));
    if (!res?.length) return ans("Карточка ўзгарган. Қайта очинг.");
    await ans(status === "rejected" ? "Бекор қилинди. Пул ёзилмади." : "Танлов сақланди. Пул ёзилмади.");
    const s = status === "rejected" ? { text: "❌ Бекор қилинди. Пул ёзилмади.", kb: { inline_keyboard: [] } } : await screen({ ...r, flags }, u);
    return tg("editMessageCaption", { chat_id: q.message.chat.id, message_id: q.message.message_id, caption: s.text, parse_mode: "HTML", reply_markup: s.kb });
  }
  return { enabled, show, press };
}
