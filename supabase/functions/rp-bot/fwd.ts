// 43-иш (docs/BOT-PLAN.md 3.1–3.4): Муҳаммадали йўналтирган ҳайдовчи чеки.
// Бот асл жўнатувчини Telegram ID'сидан танийди (rp_driver_tg), машинани операция санасидан топади. Ноаниқ бўлса тахмин қилмайди, сўрайди.
// Пул бу ерда ёзилмайди: тасдиқлаш, такрор ва жарима қоидалари аввалгидек decideReceipt'да (rc:ok, rc:no, rc:fine).
// Ёқиш калити: rp_config «bot_fwd» = approvers (фақат receipt_approvers) ёки all (тасдиқ ҳуқуқи бор ҳамма). Калит йўқ бўлса, бот эски йўлда ишлайди.
// Тест: node tests/tgid.mjs
// 54-иш: чек йўналтирилмаган бўлса (скриншот), ҳайдовчи чекдаги исмидан танилади (_shared/drvname.ts), кейинги қадамлар бир хил. Калити алоҳида: «bot_drvname», тест: node tests/drvname.mjs
import { driversOf, driversOn, isDay, originOf, rentAt, saidOf } from "../_shared/drvtg.ts";
import { creditOf, driverByName, type NameHit, txnLine } from "../_shared/drvname.ts";

// deno-lint-ignore no-explicit-any
type FwdDoc = Record<string, any>;
type FwdBtn = { text: string; callback_data: string };
type FwdScreen = { text: string; kb: { inline_keyboard: FwdBtn[][] } };
export type FwdFrom = { type: string; id: string; name: string };

// deno-lint-ignore no-explicit-any
export function makeFwd(X: any) {
  const { admin, tg, esc, money, dmy, tag } = X;
  const must = (x: FwdDoc) => { if (x.error) throw new Error(x.error.message || "база хатоси"); return x.data; };
  const num3 = (v: FwdDoc | undefined) => /(?<!\d)\d{3}(?!\d)/.exec(String(v?.plate || ""))?.[0] || String(v?.plate || v?.name || "рақамсиз").slice(0, 20);
  const pairs = (B: FwdBtn[], n = 2) => B.reduce((a: FwdBtn[][], b, i) => { if (i % n) a[a.length - 1].push(b); else a.push([b]); return a; }, []);
  const btn = (text: string, act: string, r: FwdDoc): FwdBtn => ({ text: text.slice(0, 60), callback_data: `fw:${act}:${r.id}` });
  const drvOf = (u: FwdDoc, id: string) => u.drivers.find((d: FwdDoc) => d.id === id);
  const vehOf = (u: FwdDoc, id: string) => u.vehicles.find((v: FwdDoc) => v.id === id);
  const dayOk = (r: FwdDoc) => isDay(r.paid_date) && r.paid_date <= X.today();
  const byTag = async (L: FwdDoc[], t: string) => { for (const x of L) if ((await tag(String(x.id))) === t) return x; return undefined; };
  const rejectBtn = (r: FwdDoc): FwdBtn => ({ text: "❌ Бекор қилиш", callback_data: `rc:no:${r.id}` });

  // Калит кешланмайди: ўчирилса, эски йўл дарров қайтади
  async function on(from: string, key = "bot_fwd"): Promise<boolean> {
    const { data, error } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
    const v = error ? "" : String(data?.value || "").trim();
    return v === "all" || (v === "approvers" && await X.canDecide(from));
  }
  async function origin(m: FwdDoc, from: string, choiceText=false): Promise<FwdFrom | null> {
    const o = originOf(m);
    if (!o || m.chat?.type !== "private" || !(await on(from)) && !(choiceText && await X.canDecide(from))) return null;
    return o.id && await X.role(o.id) ? { type: "staff", id: "", name: o.name } : o;
  }
  // 54-иш: чекдаги жўнатувчи ва олувчи исми. Калит ўчиқ бўлса null, аввалги йўл.
  async function named(m: FwdDoc, from: string, ocr: string, u: FwdDoc, day: string | null, other: string[]): Promise<NameHit | null> {
    if (m.chat?.type !== "private" || !(await on(from, "bot_drvname"))) return null;
    const ap = await X.approvers(), W = must(await admin.from("rp_allowed").select("tg_id,note")) || [], d = isDay(day) && day! <= X.today() ? day! : X.today();
    return driverByName(ocr, u.drivers, (id) => rentAt(u.rentals, id, d).how !== "none", W.filter((x: FwdDoc) => ap.includes(String(x.tg_id))).map((x: FwdDoc) => String(x.note || "")), other);
  }
  // Ёзувга қўшиладиган майдонлар: жўнатувчи исми, комиссиясиз сумма. Танилган бўлса, кейинги қадамлар «fwd:» чеклариники билан бир хил
  const nameRow = (row: FwdDoc, h: NameHit, by: string, inv: string, ocr: string): FwdDoc => {
    const c = row.flags.noteSum ? null : creditOf(ocr, row.amount);
    return { contract_id: "fwd:", origin_tg: null, origin_type: "name", amount: c ? c.sum : row.amount,
      flags: { ...row.flags, fwd: true, by0: by, inv, oname: h.from, toName2: h.to, toStaff: h.toStaff, nameDrv: h.drv, nameSure: h.sure, nameMany: h.many, ...(c ? { gross: row.amount, fee: c.fee } : {}) } };
  };
  const active = async (r: FwdDoc): Promise<FwdDoc | null> => !r.origin_tg ? null
    : must(await admin.from("rp_driver_tg").select("*").eq("user_id", r.user_id).eq("tg_id", r.origin_tg).is("unlinked_at", null).maybeSingle()) || null;
  // Фақат ҳали тасдиқланмаган чек ўзгаради
  async function save(r: FwdDoc, p: FwdDoc): Promise<void> {
    const w = must(await admin.from("rp_receipts").update(p).eq("id", r.id).eq("status", "pending").select("id"));
    if (!w?.length) throw Object.assign(new Error("decided"), { decided: true });
    Object.assign(r, p);
  }

  // ---- матнлар ----
  // Telegram чегараси 1024 белги. Узун матн <b> ўртасидан кесилса, хабар умуман бормайди: тегларсиз қисқартирилади
  const fit = (t: string) => t.length <= 1020 ? t : t.replace(/<[^>]+>/g, "").slice(0, 1000).replace(/&[a-z]{0,4}$/, "") + "…";
  const head = (r: FwdDoc) => {
    const f = r.flags || {};
    return [`🧾 <b>${r.origin_type === "name" ? "Ҳайдовчининг чеки" : "Йўналтирилган чек"}</b>${r.provider ? " · " + esc(r.provider) : ""}`,
      Number(r.amount) > 0 ? `💰 <b>${money(Number(r.amount))} сўм</b>${f.low ? " ⚠️ аниқ ўқилмади, расмга қаранг" : f.noteSum ? " (изоҳдан олинди)" : ""}` : "💰 ❌ Сумма ўқилмади",
      f.fee ? `➖ Комиссия ${money(Number(f.fee))} сўм қўшилмади (чекда жами ${money(Number(f.gross))})` : "",
      f.clash ? `⚠️ Иккинчи ўқишда бошқа сумма чиқди: ${money(f.clash)} сўм` : "",
      isDay(r.paid_date) ? `📅 ${dmy(r.paid_date)}${r.paid_time ? " " + String(r.paid_time).slice(0, 5) : ""}${dayOk(r) ? "" : " ⚠️ келажакдаги сана"}` : "📅 ❌ Сана ўқилмади",
      r.txn ? `🔢 Операция: <code>${esc(r.txn)}</code>` : ""].filter(Boolean);
  };
  const sender = (r: FwdDoc) => {
    if (r.origin_type === "name") return [`💳 Чекда жўнатувчи: ${r.flags?.oname ? `«${esc(r.flags.oname)}»` : "ўқилмади"}`, r.flags?.toName2 ? `➡️ Олувчи: «${esc(r.flags.toName2)}»` : "", !r.flags?.toStaff ? "⚠️ Пул Муҳаммадалига тушгани чекдан кўринмаяпти. Текширинг" : ""].filter(Boolean).join("\n");
    const n = r.flags?.oname ? ` («${esc(r.flags.oname)}»)` : "";
    return r.origin_type === "user" ? `✈️ Telegram${n || " (исмсиз)"}` : r.origin_type === "hidden" ? `🙈 Жўнатувчи Telegram'да яширилган${n}` : r.origin_type === "bot" ? `🤖 Чекни бот юборган${n}`
      : r.origin_type === "staff" ? "👥 Чек ўз ходимимизнинг аккаунтидан" : `📢 Чек ${r.origin_type === "channel" ? "каналдан" : "гуруҳдан"}${n}`;
  };
  const text = (r: FwdDoc, L: string[]) => [...head(r), "", ...L].join("\n");

  // ---- саволлар ----
  async function askCar(r: FwdDoc, u: FwdDoc, all = false, why = ""): Promise<FwdScreen> {
    const T = X.today(), open = new Set(u.rentals.filter((x: FwdDoc) => isDay(x.from) && x.from <= T && !x.end).map((x: FwdDoc) => x.vehicle));
    const had = new Set(u.rentals.map((x: FwdDoc) => x.vehicle));
    const V = u.vehicles.filter((v: FwdDoc) => all ? had.has(v.id) : open.has(v.id)).sort((a: FwdDoc, b: FwdDoc) => num3(a).localeCompare(num3(b)));
    const B: FwdBtn[] = [];
    for (const v of V.slice(0, 60)) B.push(btn(`🚗 ${num3(v)}`, "c" + await tag(String(v.id)), r));
    return { text: text(r, [sender(r), why, r.origin_type === "user" ? "❓ <b>Бу Telegram аккаунт ҳали танилмаган. Қайси машинанинг ҳайдовчиси?</b>" : "❓ <b>Қайси машинанинг ҳайдовчиси тўлаган?</b>", "Машинани босинг ёки шу хабарга «Жавоб» қилиб рақамини ёзинг (масалан, 260)."].filter(Boolean)),
      kb: { inline_keyboard: [...pairs(B, 3), ...(all ? [] : [[btn("🚗 Бошқа машиналар", "m", r)]]), [btn("👤 Ҳайдовчининг чеки эмас", "n", r)], [rejectBtn(r)]] } };
  }
  async function askDriver(r: FwdDoc, u: FwdDoc, veh: string, L: string[]): Promise<FwdScreen> {
    const rows: FwdBtn[][] = [];
    for (const d of L.slice(0, 8)) if (drvOf(u, d)) rows.push([btn(`👤 ${drvOf(u, d).name || "исмсиз"}`, "d" + await tag(d), r)]);
    return { text: text(r, [sender(r), `❓ <b>${esc(num3(vehOf(u, veh)))}-машина. Қайси ҳайдовчиси?</b>`]), kb: { inline_keyboard: [...rows, [btn("🔄 Бошқа машина", "b", r)], [rejectBtn(r)]] } };
  }
  async function confirm(r: FwdDoc, u: FwdDoc, d: FwdDoc): Promise<FwdScreen> {
    const cur = await active(r);
    if (cur?.driver === d.id) return await settle(r, u, d.id, "tg"); // шу ҳайдовчига аллақачон боғланган
    const t = await tag(String(d.id)), veh = r.flags?.veh || rentAt(u.rentals, d.id, dayOk(r) ? r.paid_date : X.today()).list[0]?.vehicle, v = vehOf(u, veh);
    const was = cur ? drvOf(u, cur.driver) : null, L = [sender(r), `🚗 ${v ? `<b>${esc(num3(v))}</b>-машина. ` : ""}Ҳайдовчиси: <b>${esc(d.name || "исмсиз")}</b>`], K: FwdBtn[][] = [];
    if (r.origin_type !== "user") {
      L.push("❓ <b>Шу ҳайдовчи тўлаганми?</b>", r.origin_type === "name" ? "Чекда исми қисқа ёзилган." : "Жўнатувчи аниқ эмас, шунинг учун Telegram аккаунт боғланмайди.");
      K.push([btn("✅ Ҳа, шу ҳайдовчи", "j" + t, r)]);
    } else if (cur) {
      L.push(`ℹ️ Бу Telegram ҳозир <b>${esc(was?.name || "ўчирилган ҳайдовчи")}</b>га боғланган.`, "❓ <b>Фақат шу чек учунми ёки боғланиш ҳам ўзгарсинми?</b>");
      K.push([btn("📄 Фақат шу чек учун", "j" + t, r)], [btn(`🔁 Боғланишни ўзгартириш`, `k${t}.${(await tag(String(cur.driver))).slice(0, 6)}`, r)]);
    } else {
      L.push("❓ <b>Шу одамнинг Telegram'ими?</b>", "Боғласангиз, кейинги чекларини бот ўзи танийди.");
      K.push([btn("✅ Ҳа, боғла", "l" + t, r)], [btn("📄 Фақат шу чек учун", "j" + t, r)]);
    }
    if (veh && driversOf(u.rentals, veh).length > 1) K.push([btn("👥 Шу машинанинг бошқа ҳайдовчиси", "v" + await tag(String(veh)), r)]);
    K.push([btn("🔄 Бошқа машина", "b", r)], [rejectBtn(r)]);
    return { text: text(r, L), kb: { inline_keyboard: K } };
  }
  const askDay = (r: FwdDoc, u: FwdDoc): FwdScreen => ({
    text: text(r, [`👤 Ҳайдовчи: <b>${esc(drvOf(u, r.flags.drv)?.name || "")}</b>`, "❓ <b>Тўлов қайси куни қилинган?</b>", "Чекдаги санани кўриб танланг ёки шу хабарга «Жавоб» қилиб ёзинг (масалан, 29.12)."]),
    kb: { inline_keyboard: [[btn("Бугун", "t0", r), btn("Кеча", "t1", r)], [btn("🔄 Бошқа ҳайдовчи", "x", r)], [rejectBtn(r)]] },
  });
  async function askRental(r: FwdDoc, u: FwdDoc, how: string, L: FwdDoc[]): Promise<FwdScreen> {
    const day = dmy(r.paid_date), K: FwdBtn[][] = [];
    for (const x of L) K.push([btn(`🚗 ${num3(vehOf(u, x.vehicle))} · ${dmy(x.from).slice(0, 5)}–${x.end ? dmy(x.end).slice(0, 5) : "ҳозир"}`, "r" + await tag(String(x.id)), r)]);
    return { text: text(r, [`👤 Ҳайдовчи: <b>${esc(drvOf(u, r.flags.drv)?.name || "")}</b>`, how === "pick" ? `❓ <b>${day} куни машина алмашган. Пул қайси машина учун?</b>` : L.length ? `⚠️ ${day} куни бу ҳайдовчининг ижараси йўқ эди.\n❓ <b>Қайси ижарасига ёзилсин?</b>` : "⚠️ Бу ҳайдовчининг ижараси топилмади. Бошқа ҳайдовчини танланг."]),
      kb: { inline_keyboard: [...K, [btn("🔄 Бошқа ҳайдовчи", "x", r)], [rejectBtn(r)]] } };
  }
  // Тасдиқлаш тугмаси айнан кўрилган ижара, сумма ва санага тегишли: орада ўзгарса, эски карточка билан тасдиқлаб бўлмайди
  const chk = async (r: FwdDoc) => (await tag([r.contract_id, Number(r.amount) || 0, r.paid_date || ""].join("|"))).slice(0, 6);
  async function final(r: FwdDoc, u: FwdDoc): Promise<FwdScreen> {
    const T = X.today(), f = r.flags || {}, W = X.targetsFor(u, T, null).filter((t: FwdDoc) => t.kind === "r"), t = W.find((x: FwdDoc) => x.key === r.contract_id);
    if (!t) return { text: text(r, ["⚠️ Танланган ижара топилмади. Ҳайдовчини қайта танланг."]), kb: { inline_keyboard: [[btn("🔄 Бошқа ҳайдовчи", "x", r)], [rejectBtn(r)]] } };
    const d = drvOf(u, t.doc.driver), v = vehOf(u, t.doc.vehicle), at = rentAt(u.rentals, t.doc.driver, r.paid_date), day = dmy(r.paid_date).slice(0, 5), rode = t.doc.from <= r.paid_date && (!t.doc.end || r.paid_date <= t.doc.end);
    const bal = X.driverDebt(u, T, [], t), a = Number(r.amount), inApp = a > 0 ? X.opAlready(u, bal.rentals, "r", a, r.paid_date) : undefined, near = !inApp && a > 0 ? X.fineNear(u, bal.rentals, "r", a, r.paid_date) : undefined, failed = f.state === "bad";
    const L = [`👤 Ҳайдовчи: <b>${esc(d?.name || t.tenant || "")}</b>${f.how === "tg" ? " (Telegram орқали танилди)" : f.how === "name" ? " (чекдаги исмидан танилди)" : " (сиз танладингиз)"}`,
      `🚗 Машина: <b>${esc(num3(v))}</b>${v?.name ? " " + esc(v.name) : ""}${rode ? ` (${day} да шу машинани минган)` : ""}`, "📂 Ижара пули", bal.debt > 0 ? `Қарзи: ${money(bal.debt)} сўм${bal.fine > 0 ? ` (шундан жарима: ${money(bal.fine)})` : ""}` : "Қарзи йўқ, бу олдиндан тўлов бўлади"];
    if (!rode) L.push(`⚠️ ${day} куни бу ижара очиқ эмас эди. Текширинг`);
    if (f.veh && at.how === "one" && at.list[0].id === t.id && f.veh !== t.doc.vehicle) L.push(`ℹ️ Сиз ${esc(num3(vehOf(u, f.veh)))} ни босгансиз, лекин ${day} куни у ${esc(num3(v))} ни минган`);
    if (r.origin_type === "name") L.unshift(sender(r));
    if (failed) L.push("❌ Чекда тўлов ўтмагани ёки кутилаётгани ёзилган");
    else if (f.state !== "ok") L.push("⚠️ Чекда «муваффақиятли» ёзуви аниқ эмас");
    if (f.maybe) L.push("⚠️ Шу сана ва суммада ўхшаш чек бор. Бошқа тўлов эканини текширинг");
    if (inApp) L.push(`🔴 <b>Бу тўлов иловада аввал ёзилган</b>: ${money(a)} сўм, ${dmy(inApp.date)}`);
    if (near) L.push(`🔴 <b>Шу сумма жарима қарзи учун аввал ёзилган бўлиши мумкин</b> (${dmy(near.date)})`);
    if (!(a > 0)) L.push("✍️ Суммани шу хабарга «Жавоб» қилиб ёзинг (масалан, 300000)");
    // Бошқа ижараси: эски қарзи бўлса ёки ҳозир эскиси танланган бўлса, қайтиш тугмаси
    const other = W.filter((x: FwdDoc) => x.doc.driver === t.doc.driver && x.key !== t.key && (x.debt > 0 || (at.how === "one" && at.list[0].id === x.id))).slice(0, 3), O: FwdBtn[][] = [];
    for (const x of other) {
      const n = num3(vehOf(u, x.doc.vehicle)), main = at.how === "one" && at.list[0].id === x.id, same = x.doc.vehicle === t.doc.vehicle;
      if (x.debt > 0 && !main) L.push(same ? `⚠️ Шу машинанинг олдинги даврида қарзи бор: ${money(x.debt)} сўм` : `⚠️ Эски машинада қарзи бор: ${esc(n)}, ${money(x.debt)} сўм`);
      O.push([btn(main ? `🚗 ${n} (${day} даги ижараси)га` : same ? `🕓 Олдинги давр қарзига (${money(x.debt)})` : `🚗 Эски машина қарзига: ${n} (${money(x.debt)})`, "r" + await tag(String(x.id)), r)]);
    }
    const c = await chk(r), rc = (tx: string, act: string): FwdBtn => ({ text: tx, callback_data: `rc:${act}:${r.id}:${c}` }), K: FwdBtn[][] = [];
    if (a > 0 && !failed) {
      if (inApp || near) K.push([rc("✅ Аввал ёзилган, такрор ёзилмасин", "was")], [rc("➕ Бу бошқа тўлов, қўшилсин", "add")]);
      else K.push([rc("✅ Тасдиқлаш", "ok")], ...(bal.fo > 0 ? [[rc(`🚓 Жарима пули (қарзи ${money(bal.fo)})`, "fine")]] : []), ...O);
    }
    K.push([btn("🔄 Бошқа ҳайдовчи", "x", r), rejectBtn(r)]);
    return { text: text(r, [...L, "", "Пулнинг картангизга тушганини банк иловасида текширинг. Бу бот ўқиган маълумот, банк тасдиғи эмас."]), kb: { inline_keyboard: K } };
  }
  // «Бошқа ҳайдовчи»: боғланиш тарихи ва машиналар рўйхати
  async function change(r: FwdDoc, u: FwdDoc): Promise<FwdScreen> {
    const s = await askCar(r, u), cur = await active(r);
    if (!r.origin_tg) return s;
    const H = must(await admin.from("rp_driver_tg").select("*").eq("user_id", r.user_id).eq("tg_id", r.origin_tg).order("linked_at", { ascending: false }).limit(4)) || [];
    if (!H.length) return s;
    const W = must(await admin.from("rp_allowed").select("tg_id,note")) || [], by = (id: string) => esc(String(W.find((x: FwdDoc) => String(x.tg_id) === String(id))?.note || "ходим").slice(0, 25));
    const when = (x: string) => { const z = new Date(Date.parse(x) + 5 * 3600e3).toISOString(); return `${dmy(z)} ${z.slice(11, 16)}`; }, dn = (id: string) => esc(String(drvOf(u, id)?.name || "ўчирилган").slice(0, 40));
    const L = [sender(r), cur ? `🔗 Ҳозир боғланган: <b>${dn(cur.driver)}</b>` : "🔗 Ҳозир ҳеч кимга боғланмаган", "🕓 <b>Боғланиш тарихи:</b>",
      ...H.map((h: FwdDoc) => `• ${dn(h.driver)}: ${when(h.linked_at)}, ${by(h.linked_by)}${h.unlinked_at ? ` → ${when(h.unlinked_at)} узилган, ${by(h.unlinked_by)}` : ""}`), "", "❓ <b>Қайси машинанинг ҳайдовчиси?</b>"];
    return { text: text(r, L), kb: { inline_keyboard: [...s.kb.inline_keyboard.slice(0, -2), ...(cur ? [[btn("✂️ Боғланишни узиш", "u" + (await tag(String(cur.driver))).slice(0, 6), r)]] : []), ...s.kb.inline_keyboard.slice(-2)] } };
  }

  // ---- қадамлар ----
  // Ҳайдовчи маълум бўлгач: сана, кейин шу санадаги ижара. Ҳаммаси аниқ бўлса, тайёр карточка.
  async function step(r: FwdDoc, u: FwdDoc): Promise<FwdScreen> {
    const f = r.flags || {};
    if (String(r.contract_id).startsWith("r:")) return final(r, u);
    if (!f.drv || !drvOf(u, f.drv)) return await askCar(r, u);
    if (!dayOk(r)) return askDay(r, u);
    const at = rentAt(u.rentals, f.drv, r.paid_date), hit = at.how === "one" ? at.list[0] : at.list.find((x) => x.vehicle === f.veh);
    if (!hit) return await askRental(r, u, at.how, at.list);
    await save(r, { contract_id: "r:" + hit.id });
    return final(r, u);
  }
  async function settle(r: FwdDoc, u: FwdDoc, drv: string, how: "tg" | "pick" | "name"): Promise<FwdScreen> {
    await save(r, { contract_id: "fwd:", flags: { ...r.flags, drv, how } });
    return await step(r, u);
  }
  const editCard = (chat: number | string, mid: number, s: FwdScreen) => tg("editMessageCaption", { chat_id: chat, message_id: mid, caption: fit(s.text), parse_mode: "HTML", reply_markup: s.kb });
  // Карточка чекнинг расми билан боради. Йўналтирган одам тасдиқлай олмаса, Муҳаммадали ва Manzul'га.
  async function show(r: FwdDoc, s: FwdScreen): Promise<void> {
    const own = await X.canDecide(String(r.flags.by0)), to: string[] = own ? [String(r.chat_id)] : await X.approvers(), pdf = r.flags.ext === "pdf";
    let mid = 0;
    for (const c of to) {
      const x = await tg(pdf ? "sendDocument" : "sendPhoto", { chat_id: c, [pdf ? "document" : "photo"]: r.tg_file_id, caption: fit(s.text), parse_mode: "HTML", reply_markup: s.kb });
      if (x?.ok && !mid) mid = Number(x.result?.message_id) || 0;
    }
    if (mid) await save(r, { flags: { ...r.flags, cardMid: mid, cardChat: own ? r.chat_id : Number(to[0]) } });
    else await tg("sendMessage", { chat_id: r.chat_id, text: "⚠️ Чек сақланди, лекин карточкаси юборилмади. Шу чекни яна бир марта йўналтиринг, карточка қайта чиқади." });
  }
  const pendings = async (r: FwdDoc): Promise<FwdDoc[]> => (must(await admin.from("rp_receipts").select("*").eq("user_id", r.user_id).eq("origin_tg", r.origin_tg).eq("status", "pending")) || [])
    .filter((x: FwdDoc) => x.flags?.fwd && /^(fwd|r):/.test(String(x.contract_id))).sort((a: FwdDoc, b: FwdDoc) => String(a.created_at).localeCompare(String(b.created_at)) || String(a.id).localeCompare(String(b.id)));
  const asking = (x: FwdDoc) => x.contract_id === "fwd:" && !x.flags?.drv;

  async function start(r: FwdDoc, u: FwdDoc): Promise<void> {
    const f = r.flags, own = await X.canDecide(String(f.by0)), say = (t: string) => tg("sendMessage", { chat_id: r.chat_id, text: t, parse_mode: "HTML" });
    if (!own) await say("⏳ Чек сақланди. Муҳаммадали тасдиғини кутяпти.");
    let why = "";
    if (r.origin_type === "name") {
      const d = drvOf(u, f.nameDrv);
      if (d) return show(r, f.nameSure ? await settle(r, u, d.id, "name") : await confirm(r, u, d));
      return show(r, await askCar(r, u, false, f.nameMany > 1 ? `⚠️ Бу исмга ${f.nameMany} та ҳайдовчи мос келади.` : ""));
    }
    if (r.origin_type === "user" && r.origin_tg) {
      const cur = await active(r);
      if (cur && drvOf(u, cur.driver)) return show(r, await settle(r, u, cur.driver, "tg"));
      if (cur) why = "⚠️ Бу Telegram аввал боғланган ҳайдовчи рўйхатдан ўчирилган.";
      // Бир йўла келган чеклар: савол битта, жавоб ҳаммасига
      const Q = (await pendings(r)).filter((x) => asking(x) && Date.now() - Date.parse(x.created_at) < 6e5), i = Q.findIndex((x) => x.id === r.id);
      if (i < 0) return; // шу орада жавоб берилган, карточкаси чиқди
      if (i > 0) { if (own) await say(`📥 Яна бир чек сақланди${Number(r.amount) > 0 ? `: ${money(Number(r.amount))} сўм` : ""}. Юқоридаги саволга жавоб беринг, бу чекка ҳам қўлланади.`); return; }
      // Ҳайдовчи ботга ўзи уланган бўлса, ўша таклиф қилинади (барибир тасдиқланади)
      if (!why) {
        const P = (must(await admin.from("rp_tenant_chats").select("phone9").eq("user_id", r.user_id).eq("chat_id", r.origin_tg)) || []).map((x: FwdDoc) => String(x.phone9)), D = u.drivers.filter((d: FwdDoc) => P.includes(X.last9(d.phone)));
        if (D.length === 1) return show(r, await confirm(r, u, D[0]));
      }
    }
    return show(r, await askCar(r, u, false, why));
  }
  // Саволга фақат битта чек учун жавоб берилди ёки у бекор қилинди: навбатдаги чек ўз саволи билан чиқади
  async function next(r: FwdDoc): Promise<void> {
    if (!r.origin_tg) return;
    const x = (await pendings(r)).find((y) => y.id !== r.id && asking(y) && !y.flags.cardMid);
    if (x) { const u = await X.loadUser(x.user_id), cur = await active(x); await show(x, cur && drvOf(u, cur.driver) ? await settle(x, u, cur.driver, "tg") : await askCar(x, u)); }
  }
  // Кутилаётган чек яна йўналтирилса, карточкаси қайта чиқади (масалан, биринчисида узилган бўлса)
  async function again(r: FwdDoc): Promise<void> {
    const u = await X.loadUser(r.user_id), cur = asking(r) ? await active(r) : null, nd = r.origin_type === "name" && asking(r) ? drvOf(u, r.flags.nameDrv) : null;
    if (nd) return show(r, r.flags.nameSure ? await settle(r, u, nd.id, "name") : await confirm(r, u, nd));
    await show(r, cur && drvOf(u, cur.driver) ? await settle(r, u, cur.driver, "tg") : await step(r, u));
  }

  // ---- тугмалар ----
  const LINK_NO: Record<string, string> = { forbidden: "Ҳайдовчини фақат Муҳаммадали боғлай олади", staff: "Бу ходимнинг аккаунти, ҳайдовчига боғланмайди", no_driver: "Ҳайдовчи топилмади", bad_tg: "Telegram аккаунти аниқ эмас" };
  async function link(r: FwdDoc, drv: string, expect: string, actor: string, reason = ""): Promise<string> {
    const x = await admin.rpc("rp_driver_tg_set", { p_user: r.user_id, p_tg: r.origin_tg, p_driver: drv, p_expect: expect, p_actor: actor, p_name: r.flags?.oname || null, p_receipt: r.id, p_reason: reason || null });
    if (x.error) throw new Error(x.error.message);
    return x.data?.ok ? "" : String(x.data?.code || "error");
  }
  async function press(q: FwdDoc, data: string): Promise<unknown> {
    const [, act, id] = data.split(":"), from = String(q.from.id), a = act[0], arg = act.slice(1);
    const ans = (t = "", show_alert = false) => tg("answerCallbackQuery", { callback_query_id: q.id, ...(t ? { text: t, show_alert } : {}) });
    const r = must(await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle()) as FwdDoc | null;
    if (!r || !r.flags?.fwd) return ans("Чек топилмади");
    if ((await X.userIdByTg(from)) !== r.user_id || !(await X.canDecide(from))) return ans("Чекни фақат Муҳаммадали тасдиқлайди", true);
    if (r.status !== "pending") return ans("Аллақачон кўриб чиқилган");
    if (!/^(fwd|r):/.test(String(r.contract_id))) return ans("Бу чек инвестор карточкасига ўтган");
    const u = await X.loadUser(r.user_id), edit = (s: FwdScreen) => editCard(q.message.chat.id, q.message.message_id, s);
    try {
      if (act === "b") { await ans(); return edit(await askCar(r, u)); }
      if (act === "m") { await ans(); return edit(await askCar(r, u, true)); }
      if (act === "x") { await ans(); return edit(await change(r, u)); }
      if (a === "c" || a === "v") {
        const v = await byTag(u.vehicles, arg); if (!v) return ans("Машина топилмади", true);
        return edit(await car(r, u, v, a === "v", ans));
      }
      if (/^[dljk]/.test(a)) {
        const [t, old] = arg.split("."), d = await byTag(u.drivers, t); if (!d) return ans("Ҳайдовчи топилмади", true);
        if (a === "d") { await ans(); return edit(await confirm(r, u, d)); }
        if (a === "j") { const s = await settle(r, u, d.id, "pick"); await ans("Фақат шу чек учун"); await edit(s); return next(r); }
        if (r.origin_type !== "user") return ans("Жўнатувчи аниқ эмас, боғлаб бўлмайди", true);
        const cur = await active(r);
        if (a === "k" ? !cur || (await tag(String(cur.driver))).slice(0, 6) !== old : cur && cur.driver !== d.id) { await ans("Боғланиш шу орада ўзгарган, қайта танланг", true); return edit(await confirm(r, u, d)); }
        const no = await link(r, d.id, cur?.driver || "", from, a === "k" ? "ходим ўзгартирди" : "");
        if (no === "changed") { await ans("Боғланиш шу орада ўзгарган, қайта танланг", true); return edit(await confirm(r, u, d)); }
        if (no) return ans(LINK_NO[no] || "Боғланмади, яна уриниб кўринг", true);
        const s = await settle(r, u, d.id, "tg");
        await ans(a === "k" ? "Боғланиш ўзгарди. Аввал тасдиқланган чеклар ўзгармади" : "Боғланди. Кейинги чекларини ўзим танийман");
        await edit(s);
        // Шу аккаунтнинг кутиб турган бошқа чеклари ҳам: одам фақат ўша чек учун танлаганларига тегилмайди
        for (const x of (await pendings(r)).filter((y) => y.id !== r.id && y.flags.how !== "pick")) try {
          const sx = await settle(x, u, d.id, "tg");
          if (x.flags.cardMid) await editCard(x.flags.cardChat, x.flags.cardMid, sx); else await show(x, sx);
        } catch (e) { if (!(e as FwdDoc).decided) throw e; }
        return;
      }
      if (a === "u") {
        const cur = await active(r); if (!cur) { await ans("Боғланиш йўқ"); return edit(await askCar(r, u)); }
        if ((await tag(String(cur.driver))).slice(0, 6) !== arg) { await ans("Боғланиш шу орада ўзгарган", true); return edit(await change(r, u)); }
        const no = await link(r, "", cur.driver, from, "ходим узди"); if (no) return ans(LINK_NO[no] || "Узилмади, яна уриниб кўринг", true);
        await save(r, { contract_id: "fwd:", flags: { ...r.flags, drv: "", how: "" } });
        await ans("Боғланиш узилди. Тарихи сақланди");
        return edit(await change(r, u));
      }
      if (a === "r") {
        const x = await byTag(u.rentals, arg), drv = r.flags.drv || "";
        if (!x || x.driver !== drv) return ans("Ижара топилмади", true);
        if (!dayOk(r)) { await ans(); return edit(askDay(r, u)); }
        await save(r, { contract_id: "r:" + x.id }); await ans(); return edit(await final(r, u));
      }
      if (act === "t0" || act === "t1") {
        if (!dayOk(r)) await save(r, { paid_date: act === "t0" ? X.today() : X.addDays(X.today(), -1), flags: { ...r.flags, dayBy: from } });
        await ans(); return edit(await step(r, u));
      }
      if (act === "n") {
        if (!(Number(r.amount) > 0)) return ans("Аввал суммани шу хабарга «Жавоб» қилиб ёзинг", true);
        const { gross, fee: _fee, ...f0 } = r.flags; // инвестор йўлида чекдаги жами сумма қолади, аввалгидек
        await save(r, { contract_id: "payout:" + (r.flags.inv || ""), ...(gross ? { amount: gross } : {}), flags: { ...f0, drv: "", how: "" } });
        await ans("Инвестор карточкаси пастда");
        await editCard(q.message.chat.id, q.message.message_id, { text: text(r, ["👤 Ҳайдовчининг чеки эмас. Карточкаси пастда."]), kb: { inline_keyboard: [] } });
        await X.ownerCard(r, u, q.message.chat.id);
        return next(r);
      }
      return ans();
    } catch (e) {
      if ((e as FwdDoc).decided) return ans("Аллақачон кўриб чиқилган");
      console.error("fwd", String(e).slice(0, 200));
      return ans("⚠️ Сақланмади. Бироздан кейин шу тугмани яна босинг.", true);
    }
  }
  async function car(r: FwdDoc, u: FwdDoc, v: FwdDoc, others: boolean, ans: (t?: string, a?: boolean) => unknown): Promise<FwdScreen> {
    const L = (others ? driversOf(u.rentals, v.id) : driversOn(u.rentals, v.id, dayOk(r) ? r.paid_date : X.today())).filter((d) => drvOf(u, d));
    if (!L.length) { await ans("Бу машинада ҳали ҳайдовчи бўлмаган", true); return askCar(r, u, true); }
    await save(r, { flags: { ...r.flags, veh: v.id } }); await ans();
    return !others && L.length === 1 ? await confirm(r, u, drvOf(u, L[0])) : await askDriver(r, u, v.id, L);
  }
  // Карточкага «Жавоб»: 260, 29.12 ёки сумма. Ўқилган сумма ва сана бу ерда алмаштирилмайди (45-иш).
  async function said(m: FwdDoc): Promise<boolean> {
    const mid = m.reply_to_message?.message_id, from = String(m.from.id);
    if (!mid || String(m.text || "").startsWith("/")) return false;
    const L = must(await admin.from("rp_receipts").select("*").contains("flags", { fwd: true, cardMid: mid, cardChat: m.chat.id }).limit(1)), r = L?.[0] as FwdDoc | undefined;
    if (!r || !/^(fwd|r):/.test(String(r.contract_id)) || (await X.userIdByTg(from)) !== r.user_id || !(await X.canDecide(from))) return false;
    const say = (t: string) => tg("sendMessage", { chat_id: m.chat.id, text: t, reply_to_message_id: m.message_id });
    if (r.status !== "pending") { await say("Бу чек аллақачон кўриб чиқилган."); return true; }
    const s = saidOf(m.text, X.today()), u = await X.loadUser(r.user_id), edit = (x: FwdScreen) => editCard(m.chat.id, mid, x);
    try {
      if (s.sum && !(Number(r.amount) > 0)) { await save(r, { amount: s.sum, flags: { ...r.flags, sumBy: from } }); await edit(asking(r) ? await askCar(r, u) : await step(r, u)); await say(`✅ Сумма: ${money(s.sum)} сўм. Карточка янгиланди.`); }
      else if (s.day && !dayOk(r)) { await save(r, { paid_date: s.day, flags: { ...r.flags, dayBy: from } }); await edit(await step(r, u)); await say(`✅ Сана: ${dmy(s.day)}. Карточка янгиланди.`); }
      else if (s.car) {
        const V = u.vehicles.filter((v: FwdDoc) => num3(v) === s.car);
        if (V.length !== 1) await say(V.length ? `${s.car} рақамли бир нечта машина бор. Карточкадаги тугмадан танланг.` : `${s.car} рақамли машина топилмади.`);
        else { let bad = ""; await edit(await car(r, u, V[0], false, (t = "") => { bad = t; })); await say(bad || `✅ ${s.car} танланди. Карточкани кўриб жавоб беринг.`); }
      } else await say("Тушунмадим. Машина рақамини (260) ёзинг. Сана ёки сумма ўқилмаган бўлса, уларни ҳам шундай ёзса бўлади (29.12 ёки 300000).");
    } catch (e) {
      if (!(e as FwdDoc).decided) console.error("fwd said", String(e).slice(0, 200));
      await say((e as FwdDoc).decided ? "Бу чек аллақачон кўриб чиқилган." : "⚠️ Сақланмади, яна уриниб кўринг.");
    }
    return true;
  }
  return { origin, named, nameRow, txnLine, start, next, again, press, said, chk, refresh: async (q: FwdDoc, r: FwdDoc) => editCard(q.message.chat.id, q.message.message_id, await step(r, await X.loadUser(r.user_id))) };
}
