// PDF ичидаги тайёр матнни ўқиб беради. Ҳеч нарса сақламайди ва ёзмайди.
// Алоҳида функция: PDF кутубхонаси оғир, сервер уни баъзан ярим йўлда тўхтатади. Шунда бот эмас, фақат шу сўров узилади ва бот OCR билан ўқийди.
// Кириш: PDF файлнинг ўзи (webhook калити билан). Чиқиш: {text, locked}. locked: файл парол билан ёпилган. Матни йўқ (сканер қилинган) PDF да text бўш.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { extractText, getDocumentProxy } from "npm:unpdf@1.4.0";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
let sec = "";
Deno.serve(async (req: Request) => {
  const got = req.headers.get("x-telegram-bot-api-secret-token");
  if (!sec || got !== sec) sec = (await admin.from("rp_config").select("value").eq("key", "webhook_secret").maybeSingle()).data?.value || "";
  if (!sec || got !== sec) return new Response("forbidden", { status: 403 });
  try {
    const { text } = await extractText(await getDocumentProxy(new Uint8Array(await req.arrayBuffer())), { mergePages: true });
    return Response.json({ text: String(text || "").slice(0, 20000), locked: false });
  } catch (e) {
    const locked = (e as Error)?.name === "PasswordException";
    if (!locked) console.error("rp-pdf", String((e as Error)?.name || "error"));
    return Response.json({ text: "", locked });
  }
});
