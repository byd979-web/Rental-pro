// Гуруҳ карточкасининг тайёр саҳифалари (rp_config «grw:<хабар>:<тугма>»). rp-group тайёрлайди, rp-hook2 босилганда дарров кўрсатади.
// Сабаб: база Ҳиндистонда, функция эса Telegram ёнида ишлайди, базага ҳар сўров 0,15-0,5 сония. Шунинг учун босишда базага фақат бир марта борилади.
export const PRESS = /^gp:v:(m|\d{1,2}):(\d{1,3})$/;
export const rowKey = (mid, n) => `grw:${mid}:${n}`;
// Доим расм билан бирга ўзгартирилади: карточкада ҳозир қайси расм тургани муҳим эмас. Расм Telegram'нинг ўз нусхаси, қайта юкланмайди
export const showBody = (chat, mid, ph, p) => ({ chat_id: chat, message_id: mid, media: { type: p.f ? p.f.t : "photo", media: p.f ? p.f.fid : ph, caption: p.c, parse_mode: "HTML" }, reply_markup: p.kb });
export const shown = (r) => !!r?.ok || /not modified/i.test(String(r?.description));
// Тайёр саҳифани кўрсатади. false = тайёр эмас ёки чиқмади: аввалги (тўлиқ) йўл очади
export async function fastPress(cq, was, row, tg, put, drop) {
  const [, n, i] = String(cq.data).match(PRESS), mid = cq.message.message_id, m = cq.message;
  if (!row || String(row.chat) !== String(m.chat.id) || !row.ph) return false;
  const p = row.p[Math.min(+i, row.p.length - 1)]; if (!p || p.x) return false;
  const b = was ? was.b : m.caption ? { caption: m.caption, entities: m.caption_entities || [] } : undefined;
  const [r] = await Promise.all([tg("editMessageMedia", showBody(row.chat, mid, row.ph, p)), n === "m" ? null : put("grv:" + mid, { at: Date.now(), m: !!p.f, v: `${n}:${+i}`, ...(b ? { b } : {}) })]);
  if (!shown(r)) return false;
  if (n === "m") await drop("grv:" + mid);
  return true;
}
