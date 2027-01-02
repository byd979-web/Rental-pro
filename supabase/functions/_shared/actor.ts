// 🕓 Ким ўзгартирди (2-босқич): функциялар базага ёзганда «ким қилди» белгиси.
// Ҳар Telegram сўрови ўз контекстида (AsyncLocalStorage) юради, бир вақтдаги икки сўров аралашмайди.
// Базага кетадиган ҳар сўровга x-rp-tg (Telegram id), x-rp-by (исм, base64) ва x-rp-src сарлавҳаси қўшилади.
// rp_docs триггери (rp_audit_fn) шуларни ўқиб, ходим ёки ижарачининг исмини топади. Белги бўлмаса «🤖 Бот».
import { AsyncLocalStorage } from "node:async_hooks";
export interface ActorContext {tg?:string;by?:string;src?:string}
type TelegramFrom={id?: string|number;is_bot?:boolean};
type TelegramEvent={from?:TelegramFrom};
type TelegramUpdate={message?:TelegramEvent;edited_message?:TelegramEvent;callback_query?:TelegramEvent;inline_query?:TelegramEvent;my_chat_member?:TelegramEvent};
type RequestLike={method?:string;headers?:Headers;clone?:()=>Request};
type Fetcher=(input:RequestInfo|URL,init?:RequestInit)=>Promise<Response>;
type Serve=((h:unknown,...rest:unknown[])=>unknown)&{__rpActor?:boolean};
export const ACTOR = new AsyncLocalStorage<ActorContext>();
// Telegram янгилашидан ким юборгани (хабар, тугма, таҳрир)
export function tgFrom(u:TelegramUpdate|null|undefined) {
  const f = u?.message?.from || u?.edited_message?.from || u?.callback_query?.from || u?.inline_query?.from || u?.my_chat_member?.from;
  return f && /^\d{3,15}$/.test(String(f.id)) && !f.is_bot ? String(f.id) : "";
}
const b64 = (s:unknown) => { const b = new TextEncoder().encode(String(s)); let t = ""; for (const x of b) t += String.fromCharCode(x); return btoa(t); };
// createClient(..., { global: { fetch: actorFetch() } })
export function actorFetch(base:Fetcher = (...a) => fetch(...a)) {
  return (input:RequestInfo|URL,init:RequestInit = {}) => {
    const a = ACTOR.getStore();
    if (!a || !(a.tg || a.by || a.src)) return base(input, init);
    const h = new Headers(init.headers ?? (input instanceof Request ? input.headers : undefined));
    if (a.tg) h.set("x-rp-tg", a.tg);
    if (a.by) h.set("x-rp-by", b64(String(a.by).slice(0, 60)));
    if (a.src) h.set("x-rp-src", a.src);
    return base(input, { ...init, headers: h });
  };
}
// Telegram сўрови бўлса, юборган одам контекстида ишлатади. Cron ва бошқа сўровлар контекстсиз («🤖 Бот»).
export async function asActor<T>(req:RequestLike|null|undefined,fn:()=>T|Promise<T>) {
  let tg = "";
  try { if (req?.method === "POST" && !req.headers?.get?.("x-cron-secret")) tg = tgFrom(await req.clone!().json()); } catch { tg = ""; }
  return tg ? ACTOR.run({ tg, src: "bot" }, fn) : fn();
}
// Deno.serve(handler) ни ўраб қўяди: ҳар функцияда битта қатор, handler ичи ўзгармайди
export function wrapServe() {
  const D = (globalThis as typeof globalThis&{Deno?:{serve?:Serve}}).Deno;
  if (!D?.serve || D.serve.__rpActor) return;
  const s0 = D.serve.bind(D);
  const w:Serve = (h:unknown,...rest:unknown[]) => typeof h === "function" ? s0((req:Request,info:unknown) => asActor(req, () => h(req, info)), ...rest) : s0(h, ...rest);
  w.__rpActor = true;
  D.serve = w;
}
