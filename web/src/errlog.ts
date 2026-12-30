// Илованинг хато журнали (27-иш, 30.12). Хато чиқса, ўз базамиздаги rp_docs «errlog» га ёзилади, ташқарига ҳеч нарса кетмайди.
// Ушланган хатолар ҳам тушади: эски кодда улар console.error билан якунланади, шу ердан олинади.
// Кириш олдидан ёки интернетсиз чиққан хато телефонда навбатда туради ва база уланганда ёзилади.
import { SKIP, cleanErr, cleanStack, errCode } from '../../supabase/functions/_shared/errclean';

type Row = { msg: string; src: string; code?: string; ver: string; page: string; ts: number; date: string; ua: string };
type Db = { collection(p: string): { doc(id: string): { set(v: Row): Promise<unknown> } } };
declare const db: Db | null | undefined;
declare const base: string | undefined;
declare const page: string | undefined;
declare const vsel: string | undefined;
declare const dsel: string | undefined;

const KEY = 'rp_errq';
const MAX = 20;
type Q = [string, Row][];
const seen = new Set<string>();
let busy = false;

const load = (): Q => {
  try {
    const q = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(q) ? q : [];
  } catch {
    return [];
  }
};
const keep = (q: Q): void => {
  try {
    if (q.length) localStorage.setItem(KEY, JSON.stringify(q.slice(-MAX)));
    else localStorage.removeItem(KEY);
  } catch {
    /* жой йўқ бўлса ҳам илова ишлайверади */
  }
};
const where = (): string => {
  const p = typeof page === 'string' ? page : '';
  const id = (typeof vsel === 'string' && vsel) || (typeof dsel === 'string' && dsel) || '';
  return id ? p + ':' + id : p;
};
const version = (): string => /\?v(\w+)/.exec(document.querySelector<HTMLScriptElement>('script[src*="?v"]')?.src || '')?.[1] || '';

export async function flush(): Promise<void> {
  if (busy || typeof db === 'undefined' || !db || typeof base === 'undefined' || !base) return;
  busy = true;
  try {
    for (const [id, row] of load()) {
      await db.collection(base + 'errlog').doc(id).set(row);
      keep(load().filter(([k]) => k !== id));
    }
  } catch {
    /* ёзилмади: навбатда қолади, кейин яна уринилади */
  } finally {
    busy = false;
  }
}

export function report(e: unknown, stack?: string): void {
  try {
    const o = e as { message?: unknown; stack?: unknown } | null;
    const raw = String((o && typeof o === 'object' && o.message) || e || '');
    if (!raw || SKIP.test(raw)) return;
    const msg = cleanErr(raw);
    if (!msg || seen.has(msg) || seen.size >= MAX) return;
    seen.add(msg);
    const ts = Date.now();
    const code = errCode(e);
    const row: Row = { msg, src: cleanStack(stack ?? o?.stack), ver: version(), page: where(), ts, date: new Date(ts + 18e6).toISOString().slice(0, 10), ua: navigator.userAgent.slice(0, 160) };
    if (code) row.code = code;
    keep([...load(), ['e' + ts.toString(36) + Math.random().toString(36).slice(2, 5), row]]);
    void flush();
  } catch {
    /* журнал ҳеч қачон иловани тўхтатмайди */
  }
}

export function install(): void {
  const w = window as unknown as { rpLogErr?: (m: unknown, s?: string) => void; _rpErrQ?: [unknown, string?][] };
  w.rpLogErr = (m, s) => report(m, s);
  const old = console.error.bind(console);
  console.error = (...a: unknown[]) => {
    old(...a);
    const e = a.find((x) => x instanceof Error) || a.find((x) => !!x && typeof x === 'object' && typeof (x as { message?: unknown }).message === 'string');
    if (e) report(e);
  };
  for (const [m, s] of w._rpErrQ || []) report(m, s);
  w._rpErrQ = [];
  setInterval(() => void flush(), 20000);
  addEventListener('online', () => void flush());
}
