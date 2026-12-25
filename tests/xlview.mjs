// Кунлик Excel (26.12): очилганда жорий ой варағи кўринсин, варақлар тартиби ўзгармасин. Ўйлаб топилган кичик .xlsx билан.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
const dir = mkdtempSync(join(tmpdir(), "rpxv-"));
execFileSync("npm", ["i", "--silent", "--no-audit", "--no-fund", "--prefix", dir, "fflate@0.8.2"], { stdio: "ignore" });
const fz = createRequire(join(dir, "x.js"))("fflate");
writeFileSync(join(dir, "v.ts"), readFileSync("supabase/functions/rp-report/xlview.ts", "utf8"));
execFileSync("tsc", ["--noCheck", "--skipLibCheck", "--target", "es2022", "--module", "esnext", "--outDir", dir, join(dir, "v.ts")]);
const { monthSheet, openOn } = await import(join(dir, "v.js"));
let fails = 0; const ok = (c, m) => { console.log((c ? "ok " : "FAIL ") + m); if (!c) fails++; };
const u = fz.strToU8, s = fz.strFromU8;
const names = ["Song Plus 008", "Октябрь", "Ноябрь 26", "Декабрь 26", "Расходы", "Год"];
const files = {
  "[Content_Types].xml": u("<Types/>"),
  "xl/workbook.xml": u(`<workbook><bookViews><workbookView activeTab="0" firstSheet="0"/></bookViews><sheets>${names.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 3}"/>`).join("")}</sheets></workbook>`),
  "xl/_rels/workbook.xml.rels": u(`<Relationships>${names.map((n, i) => `<Relationship Id="rId${i + 3}" Type="ws" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId1" Type="st" Target="styles.xml"/></Relationships>`),
};
names.forEach((n, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = u(`<worksheet><sheetViews><sheetView ${i === 0 ? 'tabSelected="1" ' : ""}workbookViewId="0"/></sheetViews><sheetData/></worksheet>`); });
const src = fz.zipSync(files);
ok(monthSheet("2026-12-26") === "Декабрь 26" && monthSheet("2026-03-05") === "Март" && monthSheet("2025-11-01") === "Ноябрь" && monthSheet("2027-01-02") === "Январь 27", "ой варағи номи Google жадвалдагидек");
const out = fz.unzipSync(openOn(src, "Декабрь 26", fz));
const wb = s(out["xl/workbook.xml"]);
ok(/activeTab="3"/.test(wb) && !/firstSheet/.test(wb), "очилганда «Декабрь 26» (4-варақ) кўринади");
ok([...wb.matchAll(/name="([^"]*)"/g)].map((m) => m[1]).join("|") === names.join("|"), "варақлар тартиби ўзгармади");
ok(/tabSelected="1"/.test(s(out["xl/worksheets/sheet4.xml"])) && !/tabSelected/.test(s(out["xl/worksheets/sheet1.xml"])), "белги биринчи варақдан декабрга ўтди");
ok(Object.keys(out).length === Object.keys(files).length, "файлдаги бошқа қисмлар жойида");
// Google'дан келган файл каби: bookViews ва sheetViews йўқ
const g = { ...files, "xl/workbook.xml": u(`<workbook><workbookPr/><sheets>${names.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 3}"/>`).join("")}</sheets></workbook>`) };
names.forEach((n, i) => { g[`xl/worksheets/sheet${i + 1}.xml`] = u(`<worksheet><dimension ref="A1"/><sheetFormatPr defaultRowHeight="15"/><sheetData/></worksheet>`); });
const gout = fz.unzipSync(openOn(fz.zipSync(g), "Декабрь 26", fz)), gwb = s(gout["xl/workbook.xml"]), gs4 = s(gout["xl/worksheets/sheet4.xml"]);
ok(/<bookViews><workbookView activeTab="3"\/><\/bookViews><sheets>/.test(gwb) && /<dimension ref="A1"\/><sheetViews><sheetView tabSelected="1" workbookViewId="0"\/><\/sheetViews><sheetFormatPr/.test(gs4), "Google файлида ҳам (белгилар бўлмаса) «Декабрь 26» очилади");
const same = openOn(src, "Январь 27", fz);
ok(same === src, "жорий ой варағи бўлмаса файл ўзгармайди");
console.log(fails ? `\n❌ ${fails} та хато` : "\n✅ Excel жорий ойда очилади: ҳаммаси жойида");
process.exit(fails ? 1 : 0);
