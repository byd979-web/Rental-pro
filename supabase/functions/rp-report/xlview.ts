// Кунлик Excel (26.12): файл очилганда жорий ой варағи («Декабрь 26») кўринсин.
// Варақлар тартиби ўзгармайди: фақат workbook.xml даги activeTab ва варақдаги tabSelected белгиси алмашади.
type Zip = { unzipSync: (b: Uint8Array) => Record<string, Uint8Array>; zipSync: (f: Record<string, Uint8Array>) => Uint8Array; strFromU8: (b: Uint8Array) => string; strToU8: (s: string) => Uint8Array };
const MONTHS = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
// Google жадвалдаги ном: 2025 октябрь – 2026 сентябрь йил рақамисиз, қолганлари «Декабрь 26» каби
export function monthSheet(day: string): string {
  const y = +day.slice(0, 4), m = +day.slice(5, 7) - 1;
  if ((y === 2025 && m >= 9) || (y === 2026 && m <= 8)) return MONTHS[m];
  return MONTHS[m] + " " + String(y).slice(2);
}
const xmlName = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
export function openOn(bytes: Uint8Array, name: string, z: Zip): Uint8Array {
  const f = z.unzipSync(bytes);
  const wbX = f["xl/workbook.xml"], relX = f["xl/_rels/workbook.xml.rels"];
  if (!wbX || !relX) return bytes;
  let wb = z.strFromU8(wbX);
  const rels = z.strFromU8(relX);
  const sheets = [...wb.matchAll(/<sheet\b[^>]*>/g)].map((m) => m[0]);
  const idx = sheets.findIndex((t) => xmlName((t.match(/\bname="([^"]*)"/) || [])[1] || "") === name);
  if (idx < 0) return bytes;
  const rid = (sheets[idx].match(/\br:id="([^"]*)"/) || [])[1];
  const rel = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map((m) => m[0]).find((t) => (t.match(/\bId="([^"]*)"/) || [])[1] === rid);
  let target = rel ? (rel.match(/\bTarget="([^"]*)"/) || [])[1] || "" : "";
  if (!target) return bytes;
  target = target.startsWith("/") ? target.slice(1) : "xl/" + target;
  if (!f[target]) return bytes;
  // Google'дан келган файлда bookViews бўлмаслиги мумкин: унда <sheets> олдига қўшилади
  if (/<workbookView\b/.test(wb)) wb = wb.replace(/<workbookView\b([^>]*?)(\/?)>/, (_m, a: string, sl: string) => `<workbookView${a.replace(/\s(activeTab|firstSheet)="\d+"/g, "")} activeTab="${idx}"${sl}>`);
  else if (/<sheets>/.test(wb)) wb = wb.replace(/<sheets>/, `<bookViews><workbookView activeTab="${idx}"/></bookViews><sheets>`);
  else return bytes;
  f["xl/workbook.xml"] = z.strToU8(wb);
  for (const k of Object.keys(f)) {
    if (!/^xl\/worksheets\/[^/]+\.xml$/.test(k)) continue;
    let x = z.strFromU8(f[k]);
    const had = /\btabSelected="1"/.test(x);
    x = x.replace(/\s*tabSelected="1"/g, "");
    if (k === target) {
      if (/<sheetView\b/.test(x)) x = x.replace(/<sheetView\b/, '<sheetView tabSelected="1"');
      else x = x.replace(/<(sheetFormatPr|cols|sheetData)\b/, '<sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews><$1');
    }
    if (had || k === target) f[k] = z.strToU8(x);
  }
  return z.zipSync(f);
}
