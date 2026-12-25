// 1-босқич (25.12): эски ҳисобот файлларини (exports/) тозалаш. Тармоқсиз, сохта сақлагич билан.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
// Node 20 да TypeScript'ни тушириш учун CI даги tsc ишлатилади (бошқа бот синовлари каби)
function stripTypeScriptTypes(ts) {
  const dir = mkdtempSync(join(tmpdir(), "rpex-"));
  writeFileSync(join(dir, "b.ts"), ts);
  execFileSync("tsc", ["--noCheck", "--skipLibCheck", "--target", "es2022", "--module", "esnext", "--outDir", dir, join(dir, "b.ts")]);
  return readFileSync(join(dir, "b.js"), "utf8");
}
const src = readFileSync("supabase/functions/rp-bot/index.ts", "utf8");
const block = src.split("// BACKUP_START")[1].split("// BACKUP_END")[0].replace(/^[^\n]*/, "");
const code = stripTypeScriptTypes(block.slice(0, block.indexOf("type Snapshot")));
const NOW = Date.UTC(2026, 11, 25), day = 864e5, t = (d) => String(NOW - d * day);
const files = {
  "rp-files": {
    "u/exports": [
      { name: t(10) + "-eski.pdf", size: 500 },        // эски, захирада бор → ўчади
      { name: t(8) + "-eski2.xlsx", size: 300 },       // эски, захирада бор → ўчади
      { name: t(9) + "-zaxirasiz.pdf", size: 400 },    // эски, захирада йўқ → қолади
      { name: t(12) + "-boshqa-olcham.csv", size: 200 }, // захирадаги ўлчами бошқа → қолади
      { name: t(3) + "-yangi.pdf", size: 100 },        // 7 кундан янги → қолади
      { name: "nomsiz.pdf", size: 100 },               // вақт белгиси йўқ → қолади
      { name: t(30) + "-bosh.pdf", size: 0 },          // бўш файл → қолади
    ],
  },
  "rp-backups": {
    "u/files/exports": [
      { name: t(10) + "-eski.pdf", size: 500 },
      { name: t(8) + "-eski2.xlsx", size: 300 },
      { name: t(12) + "-boshqa-olcham.csv", size: 999 },
      { name: t(30) + "-bosh.pdf", size: 0 },
    ],
  },
};
const removed = [];
const admin = { storage: { from: (bucket) => ({
  list: async (prefix, { offset }) => ({ data: offset ? [] : (files[bucket][prefix] || []).map((f, i) => ({ id: i + 1, name: f.name, metadata: { size: f.size } })) }),
  remove: async (paths) => { assert.equal(bucket, "rp-files"); removed.push(...paths); return {}; },
}) } };
const { cleanExports } = Function("admin", code + ";return {cleanExports}")(admin);
assert.equal(await cleanExports("u", NOW), 2);
assert.deepEqual(removed.sort(), ["u/exports/" + t(10) + "-eski.pdf", "u/exports/" + t(8) + "-eski2.xlsx"].sort());
assert(removed.every((p) => p.startsWith("u/exports/")));
// Ўчириш хатоси бўлса, хато ташланади (runBackup уни ушлаб, захирани давом эттиради)
const bad = { storage: { from: (b) => ({ ...admin.storage.from(b), remove: async () => ({ error: Error("x") }) }) } };
const { cleanExports: c2 } = Function("admin", code + ";return {cleanExports}")(bad);
await assert.rejects(c2("u", NOW));
assert(src.includes('try { status.cleaned = await cleanExports(uid); } catch'));
console.log("Exports cleanup: faqat 7 kundan eski va zaxirasi bor fayllar o'chdi, qolganlari qoldi");
