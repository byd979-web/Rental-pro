// Кунлик Excel (25.12, эганинг «1-йўл» танлови): 1-Google жадвалнинг ўзи Excel бўлиб келади.
// Жадвал скрипти махфий калит билан шу жадвални .xlsx қилиб қайтаради. Хато бўлса null, шунда эски Excel юборилади.
const OK_URL = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
export async function sheetXlsx(cfgJson: string, key: string, doFetch: typeof fetch = fetch, ms = 100000): Promise<{ bytes: Uint8Array; uid: string } | null> {
  let c: { uid?: string; urls?: unknown[] } = {};
  try { c = JSON.parse(cfgJson || "{}"); } catch { return null; }
  const url = Array.isArray(c.urls) ? String(c.urls[0] || "") : "";
  if (!c.uid || !key || key.length < 24 || !OK_URL.test(url)) return null;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await doFetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app: "rental-pro", export: true, key }), redirect: "follow", signal: ctl.signal });
    if (!r.ok) return null;
    const j = await r.json().catch(() => null);
    if (!j || j.ok !== true || typeof j.b64 !== "string") return null;
    const bin = atob(j.b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    // xlsx — zip файл: «PK» билан бошланади; 1 КБ дан кичик ёки 45 МБ дан катта бўлса ишонмаймиз
    if (bytes.length < 1024 || bytes.length > 45e6 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) return null;
    return { bytes, uid: c.uid };
  } catch { return null; } finally { clearTimeout(to); }
}
