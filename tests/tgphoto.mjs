// 15.12: профиль расми Telegram'дан. Серверниng ҳақиқий коди (rp-tgphoto) сохта база ва сохта Telegram билан ишга туширилади.
// Ишга тушириш: node tests/tgphoto.mjs. Ҳамма исм, рақам ва ID ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) }; const SAFE_RE = /^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m; const SAFE_FN = (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };

const OWNER = '1000', S1 = '2001', S2 = '2002', S3 = '2003', OUID = 'u-owner', TOKEN = '123456:FAKE-token-for-tests-only-abcdefghijk';
const T = {
  rp_allowed: [{ tg_id: OWNER, role: 'owner' }, { tg_id: S1, role: 'user' }, { tg_id: S2, role: 'user' }, { tg_id: S3, role: 'user' }],
  rp_profiles: [{ tg_id: OWNER, photo: '' }, { tg_id: S1, photo: '' }, { tg_id: S2, photo: '' }, { tg_id: S3, photo: 'qolda1' }],
};
const uploads = [];
function q(t) {
  const f = []; let mode = 'select', upd = null;
  const rows = () => (T[t] ||= []).filter((r) => f.every(([k, v]) => r[k] === v));
  const b = {
    select() { return b; }, eq(k, v) { f.push([k, v]); return b; },
    maybeSingle() { return Promise.resolve({ data: rows()[0] ? { ...rows()[0] } : null }); },
    update(u) { mode = 'update'; upd = u; return b; },
    insert(r) { (T[t] ||= []).push({ ...r }); return Promise.resolve({ error: null }); },
    then(res, rej) {
      if (mode === 'update') { for (const r of rows()) Object.assign(r, upd); return Promise.resolve({ error: null }).then(res, rej); }
      return Promise.resolve({ data: rows().map((r) => ({ ...r })), error: null }).then(res, rej);
    },
  };
  return b;
}
globalThis.__mock = { createClient: () => ({
  from: q,
  rpc: async (n) => ({ data: n === 'rp_owner_uid' ? OUID : n === 'rp_get_bot_token' ? TOKEN : null }),
  auth: { getUser: async (jwt) => ({ data: { user: jwt === 'JWT-OWNER' ? { email: `tg${OWNER}@users.rentalpro.app` } : jwt === 'JWT-S1' ? { email: `tg${S1}@users.rentalpro.app` } : jwt === 'JWT-OUT' ? { email: 'tg9999@users.rentalpro.app' } : null } }) },
  storage: { from: (bk) => ({ upload: async (p, bytes, o) => { uploads.push({ bk, p, n: bytes.length, ct: o.contentType }); return { error: null }; } }) },
}) };
// сохта Telegram: S1 ва эганинг расми бор, S2 яширган, S3 нинг ҳам бор
let uniq = { [OWNER]: 'AQADown1', [S1]: 'AQADs1', [S3]: 'AQADs3' };
globalThis.fetch = async (url, o) => {
  const u = String(url); const body = o && o.body ? JSON.parse(o.body) : {};
  if (!u.includes(TOKEN)) return new Response('{}', { status: 401 });
  if (u.endsWith('/getUserProfilePhotos')) { const id = uniq[String(body.user_id)]; return Response.json({ ok: true, result: { total_count: id ? 1 : 0, photos: id ? [[{ file_id: 'small-' + body.user_id, file_unique_id: id + 's', width: 160, height: 160 }, { file_id: 'mid-' + body.user_id, file_unique_id: id, width: 640, height: 640 }, { file_id: 'big-' + body.user_id, file_unique_id: id + 'b', width: 1280, height: 1280 }]] : [] } }); }
  if (u.endsWith('/getFile')) return Response.json({ ok: true, result: { file_id: body.file_id, file_path: 'photos/' + body.file_id + '.jpg' } });
  if (u.includes('/file/bot')) return new Response(new Uint8Array([255, 216, 255, 224, 1, 2, 3]), { status: 200 });
  return Response.json({ ok: false });
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rptgp-'));
const src = fs.readFileSync(path.join(root, 'supabase/functions/rp-tgphoto/index.ts'), 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(SAFE_RE, SAFE_FN);
fs.writeFileSync(path.join(tmp, 'srv.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'srv.ts')]);
let h; globalThis.Deno = { env: { get: (k) => (k === 'SUPABASE_URL' ? 'https://test.supabase.co' : k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'svc' : '') }, serve: (fn) => { h = fn; } };
await import(pathToFileURL(path.join(tmp, 'srv.js')).href);
const call = async (jwt, body = {}) => { const r = await h(new Request('https://x/rp-tgphoto', { method: 'POST', headers: jwt ? { authorization: 'Bearer ' + jwt } : {}, body: JSON.stringify(body) })); const txt = await r.text(); return { s: r.status, j: JSON.parse(txt), txt }; };
const ph = (t) => T.rp_profiles.find((r) => r.tg_id === t).photo;

let r = await call('');
ok(r.s === 401, 'кирмаган одам: рад этилади');
r = await call('JWT-OUT');
ok(r.s === 403, 'рухсат рўйхатида йўқ одам: рад этилади');
r = await call('JWT-OWNER');
ok(r.s === 200 && r.j.set.includes(OWNER) && r.j.set.includes(S1), 'эга: ўзининг ва ходимнинг Telegram расми олинди');
ok(ph(S1) === 'tgp-' + S1 + '-AQADs1' && ph(OWNER) === 'tgp-' + OWNER + '-AQADown1', 'расм 640 ўлчамлиси танланди ва профилга ёзилди');
ok(r.j.none.includes(S2) && ph(S2) === '', 'Telegram расмини яширган ходим: бўш қолади');
ok(r.j.kept.includes(S3) && ph(S3) === 'qolda1', 'қўлда қўйилган расм ўзгармайди');
ok(uploads.length === 2 && uploads.every((u) => u.bk === 'rp-files' && u.p.startsWith(OUID + '/tgp-') && u.ct === 'image/jpeg' && u.n > 0), 'расм эганинг папкасига сақланди');
ok(!r.txt.includes(TOKEN) && !r.txt.includes('FAKE'), 'жавобда бот токени йўқ');
r = await call('JWT-OWNER');
ok(r.j.same.includes(S1) && uploads.length === 2, 'қайта чақирилса: расм ўзгармаган бўлса қайта юкланмайди');
uniq[S1] = 'AQADs1new';
r = await call('JWT-S1');
ok(r.s === 200 && r.j.set.length === 1 && r.j.set[0] === S1 && ph(S1) === 'tgp-' + S1 + '-AQADs1new', 'ходим: фақат ўзининг янги расми олинди');
r = await call('JWT-S1', { tg_id: S3 });
ok(r.s === 403 && ph(S3) === 'qolda1', 'ходим бошқанинг расмини ўзгартира олмайди');
r = await call('JWT-OWNER', { tg_id: S3, refresh: true });
ok(r.s === 200 && ph(S3) === 'tgp-' + S3 + '-AQADs3', `эга «Telegram'дан олиш»ни босса қўлда қўйилган расм ҳам алмашади`);
console.log(fails ? `\n${fails} та хато` : '\nҲаммаси ўтди');
process.exit(fails ? 1 : 0);
