// 54-иш: чекдаги исмлардан ҳайдовчини таниш. Муҳаммадали чекни йўналтирмай, скриншот қилиб ташлаганда Telegram ID бўлмайди, фақат чекдаги ёзув бор.
// Фақат ҳисоб: базага ҳам, Telegram'га ҳам мурожаат қилмайди. Пул ёзмайди, тасдиқ доим одамда. Тест: node tests/drvname.mjs
// deno-lint-ignore no-explicit-any
type NmDoc = Record<string, any>;

const NM_FROM = /^(?:имя\s+|ф\.?\s?и\.?\s?о\.?\s+)?(?:отправител[ья]|от кого|юборувчи(?:нинг)?(?: исми)?|yuboruvchi(?:ning)?(?: ismi)?|jo['’‘ʻ`]?natuvchi(?:ning)?(?: ismi)?|sender(?: name)?)(?![a-zа-яёўқғҳ])[\s:：]*/i;
const NM_TO = /^(?:имя\s+|ф\.?\s?и\.?\s?о\.?\s+)?(?:получател[ья]|кому|на сч[её]т|олувчи|[қк]абул [қк]илувчи(?:нинг)?(?: исми)?|qabul qiluvchi(?:ning)?(?: ismi)?|oluvchi|recipient(?: name)?)(?![a-zа-яёўқғҳ])[\s:：]*/i;
// Исм эмас: чекдаги бошқа ёзувлар, банк ва тугма номлари
const NM_STEM = /^(?:карт[аыу]|karta|сумм|summa|комисс|komiss|перев[ео]|perev|o['’‘ʻ`]?tkaz|ўтказ|успеш|muvaffaq|муваффақ|номер|raqam|статус|status|ҳолат|holat|транзакц|tranzak|операц|детал|скача|сохран|подел|закры|зачисл|отправ|получ|исходящ|входящ|деньг|источник|сч[её]т|hisob|ҳисоб|баланс|balans|оплат|плат[её]ж|тўлов|to['’‘ʻ`]?lov|назначен|paynet|payme|apelsin|uzcard)/i;
const NM_WORD = /^(?:вид|тип|дата|sana|сана|чек|chek|время|vaqt|вақт|click|humo|visa|sum|сум|сўм|so['’‘ʻ`]?m|банк|bank|tbc|uzum|p2p|uzs|usd|fee|http|www|да|нет)$/i;
const nmIs = (s: string) => { const t = s.trim(); if (!t || t.length > 60 || !/^[\p{L}'’‘ʻ`.\- ]+$/u.test(t) ) return false; const w = t.split(/\s+/).filter((x) => /\p{L}/u.test(x)); if (w.some((x) => NM_STEM.test(x) || NM_WORD.test(x.replace(/\.$/, "")))) return false; return w.length >= 2 && w.length <= 5 && w.some((x) => x.replace(/[^\p{L}]/gu, "").length >= 3); };

// Ким юборган, ким олган. Ёрлиқ ва исм ёнма-ён, остма-ост ёки (аввал ҳамма ёрлиқ, кейин ҳамма қиймат) устун бўлиб ўқилган бўлиши мумкин.
// Устунда исмлар ёрлиқлардан кам бўлса, кимники экани аниқ эмас: бўш қолади.
export function partiesOf(text: string): { from: string; to: string } {
  const out = { from: "", to: "" }, E: { role?: "from" | "to"; name?: string }[] = [];
  for (const raw of String(text || "").replace(/\u00a0/g, " ").split("\n")) {
    const s = raw.replace(/^[•®©*\s]+(?=\p{L})/u, "").trim(); if (!s) continue;
    const role = NM_FROM.test(s) ? "from" : NM_TO.test(s) ? "to" : undefined;
    if (role) { E.push({ role }); const rest = s.replace(role === "from" ? NM_FROM : NM_TO, ""); if (nmIs(rest)) E.push({ name: rest.trim() }); }
    else if (nmIs(s)) E.push({ name: s });
  }
  let wait: ("from" | "to")[] = [];
  for (let i = 0; i < E.length; i++) {
    const r = E[i].role;
    if (r) { if (!out[r] && !wait.includes(r)) wait.push(r); continue; }
    if (!wait.length) continue;
    const L: string[] = []; for (let j = i; j < E.length && E[j].name; j++) L.push(E[j].name!);
    if (L.length >= wait.length) wait.forEach((w, k) => out[w] = L[k]);
    wait = []; i += L.length - 1;
  }
  return out;
}

// Кирилл ва лотинда, турли имлода ёзилган бир исм бир хил бўлсин: Мухаммадали = Muxammadali = Muhammadali
const NM_MAP: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "k", л: "l", м: "m", н: "n", о: "o", ў: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ҳ: "h", ц: "s", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya" };
export const nameKey = (w: string) => String(w || "").toLowerCase().replace(/[а-яёўқғҳ]/g, (c) => NM_MAP[c] ?? c).replace(/[^a-z]/g, "")
  .replace(/kh|x/g, "h").replace(/q/g, "k").replace(/dzh|zh|dj/g, "j").replace(/w/g, "v").replace(/ye/g, "e").replace(/iy|yi/g, "i").replace(/(.)\1+/g, "$1");
const nmWords = (s: string) => String(s || "").split(/[^\p{L}'’‘ʻ`]+/u).map(nameKey).filter(Boolean);
// Битта ҳарф фарқи (OCR ёки имло) фақат узун сўзда кечирилади
function nmNear(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}
// full: камида икки сўзи мос, биттаси ҳарфма-ҳарф. short: исми тўлиқ, фамилияси бош ҳарф («DAMIR M.»), одамдан сўралади.
export function nameFit(onReceipt: string, known: string): "full" | "short" | "" {
  const A = nmWords(onReceipt), K = nmWords(known), used = new Set<number>(); let hit = 0, exact = 0, ini = 0;
  for (const a of A.filter((x) => x.length >= 3)) { let k = K.findIndex((x, i) => !used.has(i) && x === a); if (k >= 0) exact++; else k = K.findIndex((x, i) => !used.has(i) && x.length >= 3 && nmNear(x, a)); if (k >= 0) { used.add(k); hit++; } }
  for (const a of A.filter((x) => x.length <= 2)) { const k = K.findIndex((x, i) => !used.has(i) && x.startsWith(a)); if (k >= 0) { used.add(k); ini++; } }
  const long = A.filter((x) => x.length >= 3).length;
  return hit >= 2 && exact ? "full" : hit === 1 && exact && long === 1 && ini ? "short" : "";
}
// Ходимнинг исми чекда кўпинча «MUXAMMADALI S» бўлади, рўйхатда эса фақат исми: узун битта сўз етади
export const isStaffName = (onReceipt: string, staff: string[]) => { const A = nmWords(onReceipt).filter((x) => x.length >= 6); return staff.some((s) => nmWords(s).some((k) => k.length >= 6 && A.some((a) => nmNear(a, k)))); };

// Натижа. drv: чекдаги жўнатувчи бизнинг ҳайдовчи. ask: пул ходимга тушган, лекин ким юборгани аниқ эмас, машинаси сўралади. null: ҳайдовчининг чеки деб бўлмайди.
export type NameHit = { drv: string; sure: boolean; from: string; to: string; toStaff: boolean; many: number };
export function driverByName(text: string, drivers: NmDoc[], onDuty: (id: string) => boolean, staff: string[], other: string[] = []): NameHit | null {
  const p = partiesOf(text), toStaff = !!p.to && isStaffName(p.to, staff);
  if (p.to && other.some((o) => nameFit(p.to, o) || isStaffName(p.to, [o]))) return null; // инвесторга ўтказилган
  const base = { from: p.from, to: p.to, toStaff };
  const F = p.from ? drivers.map((d) => ({ id: String(d.id), fit: nameFit(p.from, d.name) })).filter((x) => x.fit) : [];
  let L = F.filter((x) => x.fit === "full"); const sure = L.length > 0; if (!sure) L = F;
  if (L.length > 1) { const on = L.filter((x) => onDuty(x.id)); if (on.length) L = on; }
  if (!sure && p.from && isStaffName(p.from, staff)) return null; // ходимнинг ўзи бировга ўтказган
  if (L.length === 1 && !toStaff && p.to && nameFit(p.to, drivers.find((d) => String(d.id) === L[0].id)?.name)) return null; // ўзининг картасидан ўзиникига
  if (L.length === 1 && (sure || toStaff || onDuty(L[0].id))) return { ...base, drv: L[0].id, sure, many: 1 };
  return toStaff || L.length > 1 && sure ? { ...base, drv: "", sure: false, many: L.length } : null;
}

// Комиссия: чекдаги жами = ўтган сумма + комиссия бўлса ва иккаласи ҳам чекда турса, ҳайдовчининг тўлови ўтган сумма бўлади
export function creditOf(text: string, total: number | null): { sum: number; fee: number } | null {
  const t = String(text || "").replace(/\u00a0/g, " ");
  if (!total || !/комисс|komiss|fee/i.test(t)) return null;
  const V = [...new Set([...t.matchAll(/(?<![\d*•])(\d{1,3}(?: \d{3})+|\d{3,9})(?:[.,]\d{1,2})?\s*(?:сум|сўм|so['’‘ʻ`]?m|uzs)/gi)].map((m) => +m[1].replace(/ /g, "")))];
  const fee = V.find((f) => f > 0 && f <= total * 0.05 && V.includes(total - f));
  return fee ? { sum: total - fee, fee } : null;
}
// Устун бўлиб ўқилган чекда тўлов рақами ёрлиғидан узоқда туради: ёрлиқ бор ва мос қатор битта бўлсагина олинади
export function txnLine(text: string): string | null {
  if (!/номер (?:транзакци|операци|платеж|перевод)|tranzaksiya raqami|транзакция рақами/i.test(text)) return null;
  const L = [...new Set(String(text).split("\n").map((x) => x.trim()).filter((x) => /^\d{10,20}$/.test(x) && x.length !== 16 && !/^998\d{9}$/.test(x)))];
  return L.length === 1 ? L[0] : null;
}
