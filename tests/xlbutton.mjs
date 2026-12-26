// 26.12: «📊 Excel ҳозир» тугмаси фақат ходимларда (рухсат берилганлар). Ҳайдовчи/ижарачи менюсига тегилмаган.
import { readFileSync } from "node:fs";
const s = readFileSync("supabase/functions/rp-bot/index.ts", "utf8");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok " : "FAIL ") + m); if (!c) fails++; };
const DKB = (s.match(/const DKB = \{[^\n]*/) || [""])[0];
ok(!!DKB && !/Excel|xl:/.test(DKB), "ҳайдовчи тугмалари (DKB) ўзгармаган");
ok(/const staffKb = \{ inline_keyboard: \[\[\{ text: "📱 Иловани очиш"[^\n]*\{ text: "📊 Excel ҳозир", callback_data: "xl:now" \}/.test(s), "ходимлар менюсида «📊 Excel ҳозир» бор");
const onMsg = s.slice(s.indexOf("async function onMessage"), s.indexOf("async function allow("));
const noRl = onMsg.indexOf('if (!rl) return tg("sendMessage", { chat_id: chat, text: "Бу бот ёпиқ.');
ok(noRl > 0 && onMsg.indexOf('if (text === "/excel")') > noRl, "/excel фақат рухсат берилганларда ишлайди");
ok(!/reply_markup: staffKb/.test(onMsg.slice(0, noRl).replace(/if \(rl\) return tg\("sendMessage", \{ chat_id: chat, text: HELP, parse_mode: "HTML", reply_markup: staffKb \}\);/, "")), "рухсатсизларга (ҳайдовчи, ижарачи) тугма кўрсатилмайди");
const onCb = s.slice(s.indexOf("async function onCallback"));
ok(onCb.indexOf('if (!rl) return tg("answerCallbackQuery"') < onCb.indexOf('data === "xl:now"'), "тугма босилганда аввал рухсат текширилади");
ok(/sheetXlsx\(await cfg\("sheet_cfg"\), await cfg\("sheet_export_key"\)\)/.test(s) && /openOn\(sheet\.bytes, monthSheet\(T\)/.test(s), "кунлик Excel билан бир хил: калит билан олинади, жорий ойда очилади");
ok(/Date\.now\(\) - last < 60000/.test(s), "бир дақиқада бир марта (кетма-кет босилса такрорламайди)");
console.log(fails ? `\n❌ ${fails} та хато` : "\n✅ «📊 Excel ҳозир» тугмаси: ҳаммаси жойида");
process.exit(fails ? 1 : 0);
