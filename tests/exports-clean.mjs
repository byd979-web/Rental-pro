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
const badReads = new Set();
const altered = new Set();
let readCount = 0;
const admin = { storage: { from: (bucket) => ({
  list: async (prefix, { offset }) => ({ data: offset ? [] : (files[bucket][prefix] || []).map((f, i) => ({ id: i + 1, name: f.name, metadata: { size: f.size } })) }),
  download: async (path) => {
    readCount++;
    if (badReads.has(bucket + "/" + path)) return { data: null, error: Error("download failed") };
    const slash = path.lastIndexOf("/"), entry = (files[bucket][path.slice(0, slash)] || []).find(f => f.name === path.slice(slash + 1));
    if (!entry) return { data: null, error: Error("missing") };
    const bytes = new Uint8Array(entry.size);
    if (altered.has(bucket + "/" + path)) bytes[0] = 1;
    return { data: new Blob([bytes]), error: null };
  },
  remove: async (paths) => { assert.equal(bucket, "rp-files"); removed.push(...paths); return {}; },
}) } };
const { cleanExports } = Function("admin", code + ";return {cleanExports}")(admin);
assert.deepEqual(await cleanExports("u", NOW), { cleaned: 2, bad: 0 });
assert.deepEqual(removed.sort(), ["u/exports/" + t(10) + "-eski.pdf", "u/exports/" + t(8) + "-eski2.xlsx"].sort());
assert(removed.every((p) => p.startsWith("u/exports/")));
assert.equal(readCount, 4, "each eligible source and backup must be read");
removed.length = 0;
const candidate = "rp-backups/u/files/exports/" + t(8) + "-eski2.xlsx";
altered.add(candidate);
assert.equal((await cleanExports("u", NOW)).bad, 1);
assert(!removed.includes("u/exports/" + t(8) + "-eski2.xlsx"), "same-size corrupt backup must not permit deletion");
altered.clear();
badReads.add(candidate);
assert.equal((await cleanExports("u", NOW)).bad, 1);
assert(!removed.includes("u/exports/" + t(8) + "-eski2.xlsx"), "unreadable backup must not permit deletion");
badReads.clear();
assert.deepEqual(await cleanExports("u", NOW), { cleaned: 2, bad: 0 });
removed.length = 0;
// Ўчириш хатоси бўлса, хато ташланади (runBackup уни ушлаб, захирани давом эттиради)
const bad = { storage: { from: (b) => ({ ...admin.storage.from(b), remove: async () => ({ error: Error("x") }) }) } };
const { cleanExports: c2 } = Function("admin", code + ";return {cleanExports}")(bad);
await assert.rejects(c2("u", NOW));
assert(src.includes('try { const c = await cleanExports(uid); status.cleaned = c.cleaned; status.failed += c.bad; } catch'));
// Bounded reads per scheduled run: no more than 40 copies in one invocation.
files["rp-files"]["u/exports"] = Array.from({ length: 41 }, (_, i) => ({ name: t(10) + "-f" + i + ".pdf", size: 1 }));
files["rp-backups"]["u/files/exports"] = files["rp-files"]["u/exports"].map(f => ({ ...f }));
readCount = 0;
assert.deepEqual(await cleanExports("u", NOW), { cleaned: 40, bad: 0 });
assert.equal(readCount, 80);
assert.equal(removed.length, 40);
assert(src.includes('catch { status.failed++; console.error("exports cleanup failed"); }'));
assert(src.includes('!status.pending && !status.failed && status.excel && status.docs'));
// 30.12 (Claude): битта бузуқ нусха қолган файлларни тозалашга тўсқинлик қилмасин, ўзи эса ўчмасин
files["rp-files"]["u/exports"] = ["bad.pdf", "ok1.pdf", "ok2.pdf"].map(n => ({ name: t(10) + "-" + n, size: 3 }));
files["rp-backups"]["u/files/exports"] = files["rp-files"]["u/exports"].map(f => ({ ...f }));
altered.add("rp-backups/u/files/exports/" + t(10) + "-bad.pdf"); removed.length = 0;
const mixed = await cleanExports("u", NOW).catch(e => ({ e: String(e) }));
assert.deepEqual(removed, ["u/exports/" + t(10) + "-ok1.pdf", "u/exports/" + t(10) + "-ok2.pdf"], "bad copy must not block the others: " + JSON.stringify(mixed));
console.log("Exports cleanup: faqat 7 kundan eski va zaxirasi bor fayllar o'chdi, qolganlari qoldi");
