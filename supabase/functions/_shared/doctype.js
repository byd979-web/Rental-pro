// Ҳужжатнинг турини матнидаги НОМИГА қараб аниқлайди (rp-group, rp-hook, rp-hook2 учун битта қоида).
// Ишончнома ва лицензиянинг ичида машина рақами ва «техпаспорт серияси» ҳам ёзилган: шунга қараб техпаспорт деб олинмасин. Тест: node tests/pdf.mjs
const TR = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "s", ч: "ch", ш: "sh", э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h", ь: "", ъ: "", ы: "i" };
export const lat = (s) => String(s || "").toLowerCase().replace(/[а-яёўқғҳ]/g, (c) => TR[c] ?? "").replace(/[^a-z0-9]+/g, " ").trim();
export function docType(text) {
  const s = lat(text), has = (re) => re.test(s);
  if (s.length < 20) return "";
  if (has(/javobgarlik bos[h]?[qk]a shaxs|otvetstvennost\w* .{0,40}drugo\w* li[cs]/)) return "Жавобгарлик";
  if (has(/su[gq] ?u?rta polis|straxov\w* polis|osago|osgo/)) return "Суғурта";
  if (has(/litsenziya vara|licen[cs]e certificate|lit?senzionn\w* kartoch/)) return "Лицензия";
  if (has(/ishonchnoma|doverennost/) && has(/vositasi|sredstv/) && has(/bos[h]?[qk]arish|upravlen/)) return "Ишончнома";
  if (has(/oynalari tusi|tonirov/) && has(/ruxsatnoma|razreshen/)) return "Тонировка";
  return "";
}
// Фақат шу турдаги ҳужжатлар: ичидаги маълумот машинанинг техпаспорт майдонларига ёзилмайди, файлнинг ўзи сақланади
export const isPaper = (kind) => ["Жавобгарлик", "Лицензия", "Ишончнома", "Тонировка"].includes(kind);
// Ҳужжатда ёзилган тугаш санаси. Аниқ ёзилмаган бўлса бўш: тахмин қилинмайди
export function docUntil(text) {
  const s = String(text || "").toLowerCase().replace(/\s+/g, " "), D = "(\\d{2}\\.\\d{2}\\.\\d{4}|\\d{4}-\\d{2}-\\d{2})";
  const m = s.match(new RegExp(D + "(?: \\d{2}:\\d{2})? ?-? ?(?:sana)?gacha")) || s.match(new RegExp("(?:amal \\S{2,4}li\\S{1,3} muddati|амал [қк]илиш муддати|дата действительности документа|срок действия) ?:? ?" + D));
  if (!m) return "";
  const d = m[1].includes("-") ? m[1] : m[1].split(".").reverse().join("-"), t = Date.parse(d);
  return t > Date.parse("2020-01-01") && t < Date.parse("2045-01-01") ? d : "";
}
