// Strict source for existing PDF extraction; JS compatibility artifact is generated.
declare const Deno:{env:{get:(key:string)=>string|undefined}};
// PDF ни ўқиш: аввал ичидаги тайёр матн (rp-pdf), сканер қилинган бўлса ичидаги энг катта расм олинади. Тест: node tests/pdf.mjs
export async function pdfText(b:Uint8Array<ArrayBuffer>, secret:string) {
  for (let i = 0; i < 2; i++) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/rp-pdf`, { method: "POST", headers: { "content-type": "application/pdf", "x-telegram-bot-api-secret-token": secret }, body: b, signal: ctl.signal });
      const j = await r.json().catch(() => null);
      if (r.ok && j) return { text: String(j.text || ""), locked: !!j.locked };
    } catch { /* қайта уринилади */ } finally { clearTimeout(to); }
  }
  return { text: "", locked: false };
}
// Сканер қилинган PDF: ҳар бет битта JPEG. Энг каттаси қайтади, бўлмаса null
export function pdfJpeg(b:Uint8Array) {
  const find = (s:string, from:number) => { const c = [...s].map((x) => x.charCodeAt(0)); for (let i = b.indexOf(c[0], from); i >= 0 && i <= b.length - c.length; i = b.indexOf(c[0], i + 1)) if (c.every((v, k) => b[i + k] === v)) return i; return -1; };
  let best:Uint8Array|null = null;
  for (let i = find("/DCTDecode", 0); i >= 0;) {
    const s = find("stream", i), e = s < 0 ? -1 : find("endstream", s);
    if (e < 0) break;
    let a = s + 6; while (b[a] === 13 || b[a] === 10) a++;
    const x = b.subarray(a, e); if (x[0] === 0xff && x[1] === 0xd8 && (!best || x.length > best.length)) best = x;
    i = find("/DCTDecode", e);
  }
  return best && best.length > 20000 ? best : null; // кичкина расм (логотип, QR) ҳужжат бети эмас
}
