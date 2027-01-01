// 45A/B: opt-in draft and separately gated atomic confirmation. Never enable flags on live without owner approval.
type ChoiceKind = "rent" | "payout" | "expense" | "home";
type ChoiceDoc = Record<string, any>;
type ChoiceBtn = { text: string; callback_data: string };
const choiceLabels: Record<ChoiceKind, string> = { rent: "🚗 Ижара пули", payout: "👤 Инвестор ҳисобидан чиқим", expense: "🔧 Машина харажати", home: "🏠 Квартира ижараси" };
// Read-only projection of additional rent coverage. Same FIFO calendar rule
// (dated rates, explicit off-days, fallback 30-day rest and pauses), no ledger write.
export function choiceRentProjection(r:ChoiceDoc,ops:ChoiceDoc[],date:string,amount:number,today:string,rate:(r:ChoiceDoc,d:string)=>number,eligible:(o:ChoiceDoc)=>boolean){
  if(!r?.from||!r.daily||!/^\d{4}-\d{2}-\d{2}$/.test(r.from)||!Number.isFinite(amount)||amount<=0)return null;
  const add=(d:string,n:number)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
  const off=Array.isArray(r.offDates)&&r.offDates.length?new Set<string>(r.offDates):null, offDays=r.offDays===''||r.offDays==null?2:Number(r.offDays)||0;
  const pays=ops.filter(o=>o.rental===r.id&&eligible(o)&&Number(o.amount)>0);
  const sum=pays.reduce((n,o)=>n+Number(o.amount),0);let old=sum,extra=amount,total=0;const allocations:{day:string;amount:number;remaining:number}[]=[];let status:{day:string;need:number;paid:number;paidAfter:number;reason:string}|null=null;
  let d=r.from,i=0;
  for(;i<1500&&d<=today&&(!r.end||d<r.end);i++,d=add(d,1)){
    const free=off?off.has(d):offDays&&i%30>=30-offDays;
    const paused=Array.isArray(r.pauses)&&r.pauses.some((p:ChoiceDoc)=>p?.from&&p.from<=d&&(!p.to||p.to>=d));
    if(free||paused){if(d===date)status={day:d,need:0,paid:0,paidAfter:0,reason:free?(r.bonusDates?.includes(d)?"бонусли кун":"дам куни"):"танаффус"};continue;}
    const need=rate(r,d);if(!Number.isFinite(need)||need<=0)return null;total+=need;
    const was=Math.min(old,need);old-=was;const next=Math.min(extra,need-was);extra-=next;if(next>0)allocations.push({day:d,amount:next,remaining:Math.max(0,need-was-next)});
    if(d===date)status={day:d,need,paid:was,paidAfter:was+next,reason:""};
  }
  if(i===1500&&d<=today&&(!r.end||d<r.end))return null;
  return {status,allocations,advance:extra,existingDebt:Math.max(0,total-sum),total};
}
export function makeChoiceDraft(X: ChoiceDoc) {
  const { admin, tg, esc, money, dmy, loadUser, tag, userIdByTg, receiptApprovers } = X;
  const must = (res: ChoiceDoc) => { if (res.error) throw new Error("choice storage"); return res.data; };
  async function allowed(from: string) {
    if(!(await receiptApprovers() || []).includes(from)) return false;
    const r=await admin.from("rp_allowed").select("role,shared,can_approve").eq("tg_id",from).maybeSingle();
    return !r.error && r.data?.shared===true && (r.data.can_approve===true || r.data.role==="owner");
  }
  async function enabled() {
    const r = await admin.from("rp_config").select("value").eq("key", "bot_choice_draft").maybeSingle();
    return !r.error && r.data?.value === "draft";
  }
  async function commitEnabled() {
    const r=await admin.from("rp_config").select("value").eq("key","bot_choice_commit").maybeSingle();
    return !r.error && r.data?.value === "draft";
  }
  async function textEnabled(){
    const r=await admin.from("rp_config").select("value").eq("key","bot_choice_text_draft").maybeSingle();
    return !r.error && r.data?.value==="draft" && await enabled();
  }
  async function homeEnabled(){
    const r=await admin.from("rp_config").select("value").eq("key","bot_choice_home_draft").maybeSingle();
    return !r.error&&r.data?.value==="draft"&&await textEnabled();
  }
  async function strictEnabled(){
    const r=await admin.from("rp_config").select("value").eq("key","bot_choice_text_only_draft").maybeSingle();
    return !r.error&&r.data?.value==="draft"&&await textEnabled();
  }
  const rev = (r: ChoiceDoc) => Number(r.flags?.choiceRev || 0);
  const button = (r: ChoiceDoc, act: string, text: string): ChoiceBtn => ({
    text: text.slice(0, 60), callback_data: `bc:${act}:${r.id}:${rev(r)}`,
  });
  function choices(r: ChoiceDoc,home:boolean) { return (Object.keys(choiceLabels) as ChoiceKind[]).filter(k=>k!=="home"||home).map(k => [button(r, k, choiceLabels[k])]); }
  function candidates(u: ChoiceDoc, r: ChoiceDoc, kind: ChoiceKind) {
    if (kind === "payout") return u.all.filter((x: ChoiceDoc) => x.coll === "investors" && !x.data?.void)
      .map((x: ChoiceDoc) => ({ id: x.id, name: x.data.name || "Инвестор" }));
    if (kind === "expense") return u.vehicles.filter((x: ChoiceDoc) => !x.void)
      .map((x: ChoiceDoc) => ({ id: x.id, name: x.plate || x.name || "Машина" }));
    if(kind==="home"){
      const day=String(r.paid_date||"");if(!validDay(day))return [];
      return (u.contracts||[]).filter((c:ChoiceDoc)=>!c.void&&c.start&&c.start<=day&&(!c.end||c.end>=day)&&Number(c.rent)>0&&(u.properties||[]).some((p:ChoiceDoc)=>p.id===c.property&&!p.void))
        .map((c:ChoiceDoc)=>({id:c.id,name:[u.properties.find((p:ChoiceDoc)=>p.id===c.property)?.name,c.tenant,c.start].filter(Boolean).join(" · ")}));
    }
    // An explicitly chosen rental, not a guessed current vehicle. Same-day handovers remain distinct.
    const day = r.paid_date;
    if (!day || day > X.today()) return [];
    return u.rentals.filter((x: ChoiceDoc) => !x.void && x.from <= day && (!x.end || x.end >= day))
      .map((x: ChoiceDoc) => ({ id: x.id, name: [u.vehicles.find((v: ChoiceDoc) => v.id === x.vehicle)?.plate, u.drivers.find((d: ChoiceDoc) => d.id === x.driver)?.name || x.tenant, x.from].filter(Boolean).join(" · ") }));
  }
  async function suggest(r: ChoiceDoc,u: ChoiceDoc){
    if(r.origin_type!=="user" || !r.origin_tg || !validDay(String(r.paid_date||"")))return {};
    const link=await admin.from("rp_driver_tg").select("*").eq("user_id",r.user_id).eq("tg_id",r.origin_tg).is("unlinked_at",null).maybeSingle();
    if(link.error||!link.data||!u.drivers.some((d:ChoiceDoc)=>d.id===link.data.driver&&!d.void))return {};
    const ids=candidates(u,r,"rent").map((x:ChoiceDoc)=>x.id), found=u.rentals.filter((x:ChoiceDoc)=>x.driver===link.data.driver&&ids.includes(x.id));
    return found.length===1&&(!found[0].end||found[0].end>r.paid_date)?{choiceKind:"rent",choiceTarget:found[0].id,choiceAuto:true,choiceLinked:true}:{};
  }
  function validDay(s: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s > X.today()) return false;
    const d = new Date(s+"T00:00:00Z"); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0,10)===s;
  }
  function ready(r: ChoiceDoc, u: ChoiceDoc) {
    const f=r.flags || {}, kind=f.choiceKind as ChoiceKind;
    if (!Object.hasOwn(choiceLabels,kind || "") || !Number.isSafeInteger(Number(r.amount)) || Number(r.amount)<=0 || !validDay(String(r.paid_date||"")) || String(r.txn||"").replace(/[^a-z0-9]/gi,"").length<4 || f.state==="bad" || (f.currency||"UZS")!=="UZS") return false;
    if((f.clash || f.low) && !f.choiceAmountVerified) return false;
    if (!candidates(u,r,kind).some((x: ChoiceDoc)=>x.id===f.choiceTarget)) return false;
    if(kind==="home")return f.choiceHomeExact===true&&f.choiceHomeRateDate===r.paid_date&&Number.isFinite(Number(f.choiceHomeRate))&&Number(f.choiceHomeRate)>0;
    if(kind==="payout") return !!String(f.choiceRecipient||"").trim() && !!String(f.choicePurpose||"").trim();
    if(kind==="expense") return ["owner","investor"].includes(f.choicePayer) && !!String(f.choiceExpenseType||"").trim() && !!String(f.choicePurpose||"").trim();
    return true;
  }
  // Match the ledger independently of the receipt date. A moved app entry still
  // has the same receipt/transaction ID. Amount-only proximity is never proof.
  function priorPayment(r:ChoiceDoc,u:ChoiceDoc){
    const norm=(v:unknown)=>String(v||"").toLowerCase().replace(/[^a-z0-9]/g,"").replace(/[lio]/g,c=>c==="o"?"0":"1");
    const tx=norm(r.txn),f=r.flags||{},all=(u.all||[]).filter((x:ChoiceDoc)=>["ops","payouts"].includes(x.coll)&&x.data&&!x.data.void);
    const exact=all.filter((x:ChoiceDoc)=>x.data.receipt===r.id||["rc_"+r.id,"cx_"+r.id,"po_"+r.id].includes(x.id)||String(x.id).startsWith("rc_"+r.id+"_")||(tx.length>=4&&norm(x.data.txn)===tx));
    const maybe=exact.length?[]:all.filter((x:ChoiceDoc)=>{const d=x.data;const sameTarget=f.choiceKind==="home"?x.coll==="ops"&&d.kind==="in"&&d.contract===f.choiceTarget:f.choiceKind==="rent"?x.coll==="ops"&&d.kind==="in"&&d.rental===f.choiceTarget:f.choiceKind==="expense"?x.coll==="ops"&&d.kind==="out"&&d.vehicle===f.choiceTarget:f.choiceKind==="payout"?x.coll==="payouts"&&d.investor===f.choiceTarget:false;
      return !!f.choiceTarget&&sameTarget&&!norm(d.txn)&&Number(d.amount)===Number(r.amount)&&Number(r.amount)>0&&Math.abs(Date.parse(String(d.date))-Date.parse(String(r.paid_date)))<=3*864e5;
    });
    return {exact,maybe};
  }
  function paymentLine(x:ChoiceDoc){const d=x.data||{};return `📅 ${esc(d.date?dmy(d.date):"Сана аниқ эмас")} · ${money(Number(d.amount)||0)} сўм · ${d.src==="bot"?"Telegram бот":d.src==="claude"?"Иловадаги ҳисоб ёзуви":d.receipt?"Чек билан боғланган ҳисоб ёзуви":"Иловада сақланган ёзув (манба аниқ эмас)"}`;}
  function priorWarning(r:ChoiceDoc,u:ChoiceDoc){const p=priorPayment(r,u);return p.exact.length?"⚠️ Бу тўлов аввал ҳисобга киритилган. Иккинчи марта пул ёзилмайди.\n"+p.exact.slice(0,4).map(paymentLine).join("\n"):"";}
  const reviewKey=(r:ChoiceDoc,p:ReturnType<typeof priorPayment>)=>JSON.stringify([r.paid_date,r.amount,r.txn,r.flags?.choiceKind,r.flags?.choiceTarget,p.maybe.map((x:ChoiceDoc)=>[x.id,x.data.date,x.data.amount]).sort()]);
  async function screen(r: ChoiceDoc, u: ChoiceDoc,limit=1020) {
    const f = r.flags || {}, kind = f.choiceKind as ChoiceKind | undefined;
    const strict=f.textFlow===true&&await strictEnabled();
    if(strict&&(!kind||!f.choiceTarget)){
      return {text:"Нима учун тўлов?",kb:{inline_keyboard:[]}};
    }
    const L = [strict?"🧾 <b>Чек маълумоти</b>":"🧾 <b>Чек — тоифани танлаш</b>", Number(r.amount)>0 ? `Сумма: <b>${money(Number(r.amount))} сўм</b>` : "⚠️ Сумма ўқилмаган", r.paid_date ? `Сана: ${esc(dmy(r.paid_date))}` : "⚠️ Сана ўқилмаган",r.txn ? "Операция: "+esc(String(r.txn).slice(0,60)):"⚠️ Операция рақами ўқилмаган"];
    if((f.clash||f.low)&&!f.choiceAmountVerified) L.push("⚠️ Суммани чекдан текшириб, «сумма …» деб ёзинг.");
    const compact=f.textFlow===true,prior=compact?priorPayment(r,u):{exact:[],maybe:[]},seen=prior.maybe.length&&f.choicePossibleReviewed===reviewKey(r,prior);
    const home=await homeEnabled();
    const K: ChoiceBtn[][] = !strict&&(!compact || f.choiceMenu)?choices(r,home):[];
    if (kind && choiceLabels[kind]) {
      const targets = candidates(u, r, kind), selected = targets.find((x: ChoiceDoc) => x.id === f.choiceTarget);
      L.push(`Тури: ${choiceLabels[kind]}`, selected ? `Танланган: <b>${esc(String(selected.name).slice(0, 100))}</b>${f.choiceAuto ? " (Telegram ID)" : ""}` : targets.length ? "Тегишли ҳисобни танланг." : "Мос ҳисоб топилмади. Текшириш керак.");
      if(kind==="payout"){ L.push("Олувчи: "+esc(String(f.choiceRecipient||"❗ ёзинг").slice(0,80))); if(strict&&f.choiceInstruction)L.push("Асл изоҳ: "+esc(String(f.choiceInstruction).slice(0,300))); }
      if(kind==="expense") L.push("Харажат: "+esc(String(f.choiceExpenseType||"❗ ёзинг").slice(0,60)), "Тўловчи: "+(f.choicePayer==="owner"?"Муҳаммадали":f.choicePayer==="investor"?"Инвестор":"❗ танланг"));
      if(kind!=="rent"&&kind!=="home") L.push("Сабаб: "+esc(String(f.choicePurpose||"❗ ёзинг").slice(0,80)));
      if(kind==="home"&&selected){
        if(ready(r,u)&&X.contractState&&X.aptPaid){const c=u.contracts.find((a:ChoiceDoc)=>a.id===f.choiceTarget), rate=Number(f.choiceHomeRate), usd=Math.round(Number(r.amount)*100/rate)/100;
          const after=X.contractState(c,X.aptPaid(u.ops,c.id,u.settings)+usd,X.today());
          L.push(`Курс: ${money(rate)} сўм · $ ${usd.toFixed(2)}`,`Тасдиқланса қолган ижара қарзи: $ ${Number(after.debt).toFixed(2)}`);
        }else if(!f.choiceHomeExact||f.choiceHomeRateDate!==r.paid_date){L.push("⚠️ Чек санасининг аниқ курси топилмади. Ҳисобга ёзилмайди.");if(strict)L.push("«курс» деб ёзиб қайта текширинг.");else K.push([button(r,"home-rate","Курсни қайта текшириш")]);}
      }
      if(compact&&kind==="rent"&&selected){
        const rent=u.rentals.find((a:ChoiceDoc)=>a.id===f.choiceTarget);
        const a=rent&&X.rdailyNow&&X.rentPayment?choiceRentProjection(rent,u.ops||[],String(r.paid_date||""),Number(r.amount),X.today(),X.rdailyNow,X.rentPayment):null;
        if(a&&(!X.rtotal||Math.abs(X.rtotal(rent,X.today())-a.total)<0.01)){
          if(a.status){const d=a.status;L.push(d.reason?`📅 ${esc(dmy(d.day))}: ${d.reason}, тўлов талаб қилинмайди.`:d.paid>=d.need?`✅ ${esc(dmy(d.day))} кун ҳақи аввал тўланган.`:`📅 ${esc(dmy(d.day))}: аввал қопланган ${money(d.paid)}, қолдиқ ${money(d.need-d.paid)} сўм.`);}
          if(a.allocations.length)L.push("Чек қўшилса қопланади:",...a.allocations.slice(0,5).map(p=>`• ${esc(dmy(p.day))}: ${money(p.amount)} сўм`));
          if(a.allocations.length>5)L.push(`• Яна ${a.allocations.length-5} кун: ${money(a.allocations.slice(5).reduce((n,p)=>n+p.amount,0))} сўм`);
          if(a.advance>0)L.push(`Аванс: ${money(a.advance)} сўм`);
        }else L.push("Календар тақсимотини аниқлаб бўлмади. Иловада текширинг.");
      }
      if (kind==="rent" && selected && r.origin_type==="user" && r.origin_tg && !f.choiceAuto && !f.choiceLinked){if(strict)L.push("Тасдиқланса, асл жўнатувчи Telegram ID’си шу ҳайдовчига боғланади.");else K.push([button(r,"bind","🔗 Шу чек ҳайдовчисининг Telegram ID’сини боғлаш")]);}
      if(kind==="expense"){if(!strict)K.push([button(r,"payer-owner","Муҳаммадали тўлади"),button(r,"payer-investor","Инвестор тўлади")]);else if(!["owner","investor"].includes(f.choicePayer))L.push("«тўловчи Муҳаммадали» ёки «тўловчи инвестор» деб ёзинг.");}
      K.push([button(r,"edit","✏️ Тузатиш")]);
      if(!strict&&(!compact || !selected || f.choiceMenu))for (const x of targets.slice(0,36)) K.push([button(r,"t"+await tag(String(x.id)),x.name)]);
    } else L.push(compact?(home?"Нима учун? Масалан, 260 ёки Глинки 1 деб ёзинг, ёхуд тоифани танланг.":"Нима учун? Масалан, 260 деб ёзинг ёки тоифани танланг."):"Пул нима учун? Танланг.");
    if(!strict&&compact&&!f.choiceMenu)K.push([button(r,"menu","Турини танлаш")]);
    if(compact&&prior.exact.length)L.push(priorWarning(r,u));
    if(compact&&prior.maybe.length){L.push("⚠️ Иловада шу суммадаги ўхшаш тўлов бор. Чекни солиштиринг.",...prior.maybe.slice(0,3).map(paymentLine));if(!seen){if(strict)L.push("Агар бошқа тўлов эканини текширган бўлсангиз, «бошқа тўлов» деб ёзинг.");else K.push([button(r,"otherpay","Бу бошқа тўлов")]);}}
    if(!prior.exact.length&&(!prior.maybe.length||seen)&&await commitEnabled() && (kind!=="home"||home) && ready(r,u) && !(compact&&!strict&&kind==="rent"&&r.origin_type==="user"&&r.origin_tg&&!f.choiceAuto&&!f.choiceLinked)) K.push([button(r,"confirm","✅ Тасдиқлаш")]);
    if(strict&&!r.txn)L.push("Операция рақамини чекдан топиб «операция …» деб ёзинг.");
    L.push("Пул тушганини банк иловасида текширинг. Бот банк тасдиғи эмас.", compact?"Ҳисобга ҳали пул ёзилмади.":"⚠️ Синов қораламаси. Ҳисобга пул ёзилмади.");
    K.push([button(r, "cancel", "❌ Бекор қилиш")]);
    const full=L.join("\n"); return { text: full.length<=limit?full:full.replace(/<[^>]+>/g,"").slice(0,limit-20).replace(/&[^; ]*$/,"")+"…", kb: { inline_keyboard: K } };
  }
  async function show(r: ChoiceDoc, u: ChoiceDoc, from: string, incomingMid?: number) {
    const fromCan=await allowed(from) && await userIdByTg(from)===r.user_id;
    const to = fromCan ? [from] : (await receiptApprovers() || []);
    const recipients: string[]=[];
    for(const x of [...new Set<string>(to)]) if(await allowed(x) && await userIdByTg(x)===r.user_id) recipients.push(x);
    const pdf = r.flags.ext === "pdf";
    const cards: Record<string,number> = {...r.flags.choiceCards}, cardRevs: Record<string,number> = {...r.flags.choiceCardRevs}, textCards:Record<string,boolean>={...r.flags.choiceTextCards}, promptMids:Record<string,number>={...r.flags.choicePromptMids};
    const strict=r.flags.textFlow===true&&await strictEnabled();
    for (const chat of recipients) {
      const asText=strict&&fromCan;
      const replyMid=incomingMid || (String(chat)===String(r.chat_id)?Number(r.flags.mid):0);
      if(asText&&incomingMid&&promptMids[String(chat)]===incomingMid&&cards[String(chat)])continue;
      const s=await screen(r,u,asText?3800:1020);
      const sent=asText?await tg("sendMessage",{chat_id:chat,text:s.text,parse_mode:"HTML",reply_markup:s.kb,...(replyMid?{reply_parameters:{message_id:replyMid,allow_sending_without_reply:true}}:{})}):await tg(pdf ? "sendDocument" : "sendPhoto", {
        chat_id: chat, [pdf ? "document" : "photo"]: r.tg_file_id, caption: s.text, parse_mode: "HTML", reply_markup: s.kb,
      });
      if(sent?.ok && sent.result?.message_id) { cards[String(chat)]=Number(sent.result.message_id); cardRevs[String(chat)]=rev(r);textCards[String(chat)]=asText; if(asText&&replyMid)promptMids[String(chat)]=replyMid; }
    }
    // A later button has a new revision; never overwrite its edits with card metadata.
    await admin.from("rp_receipts").update({flags:{...r.flags,choiceCards:cards,choiceCardRevs:cardRevs,choiceTextCards:textCards,choicePromptMids:promptMids}}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)});
    if (!fromCan || !recipients.length) await tg("sendMessage", { chat_id: r.chat_id, text: "⏳ Чек сақланди. Муҳаммадали тасдиғини кутяпти." });
  }
  async function editCard(r:ChoiceDoc,chat:string|number,mid:number,content:string,kb:ChoiceDoc,html=false){
    const asText=r.flags?.choiceTextCards?.[String(chat)]===true;
    return tg(asText?"editMessageText":"editMessageCaption",{chat_id:chat,message_id:mid,[asText?"text":"caption"]:content, ...(html?{parse_mode:"HTML"}:{}),reply_markup:kb});
  }
  async function refreshCard(r: ChoiceDoc, chat: string|number, mid: number, u: ChoiceDoc) {
    const s=await screen(r,u,r.flags?.choiceTextCards?.[String(chat)]===true?3800:1020);
    const sent=await editCard(r,chat,mid,s.text,s.kb,true);
    if(sent?.ok) await admin.from("rp_receipts").update({flags:{...r.flags,choiceCards:{...r.flags.choiceCards,[String(chat)]:mid},choiceCardRevs:{...r.flags.choiceCardRevs,[String(chat)]:rev(r)}}}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)});
    return sent;
  }
  // The exact rejected receipt remains in history; an authorized reviewer can
  // explicitly request the same row, never create a new receipt or ledger.
  // Re-read the actual committed rental ledger, not the preview or an OCR guess.
  async function confirmedRentDetails(receiptId:string,uid:string){
    try{
      const r=must(await admin.from("rp_receipts").select("*").eq("id",receiptId).eq("user_id",uid).maybeSingle());
      if(!r||r.status!=="approved"||!r.flags?.choiceDraft||r.flags?.choiceKind!=="rent"||!r.flags?.textFlow)return "";
      const u=await loadUser(uid), target=r.flags.choiceTarget, rent=u.rentals.find((x:ChoiceDoc)=>x.id===target), ledger=u.ops.filter((o:ChoiceDoc)=>o.id==="rc_"+r.id&&o.receipt===r.id&&o.rental===target&&o.kind==="in"&&!o.void&&Number(o.amount)===Number(r.amount));
      if(!rent||ledger.length!==1||!validDay(String(ledger[0].date||""))||!X.rdailyNow||!X.rentPayment)return "Кунлар тақсимотини қайта текшириш керак.";
      const a=choiceRentProjection(rent,u.ops.filter((o:ChoiceDoc)=>o.id!==ledger[0].id),ledger[0].date,Number(ledger[0].amount),X.today(),X.rdailyNow,X.rentPayment);
      if(!a||(X.rtotal&&Math.abs(X.rtotal(rent,X.today())-a.total)>=0.01))return "Кунлар тақсимотини қайта текшириш керак.";
      const plate=String(u.vehicles.find((v:ChoiceDoc)=>v.id===rent.vehicle)?.plate||"Машина").slice(0,40);
      const L=[`🚗 ${plate} · ${money(Number(ledger[0].amount))} сўм`,`Тўлов санаси: ${dmy(ledger[0].date)}`];
      if(a.allocations.length)L.push("Қопланган кунлар:",...a.allocations.slice(0,5).map(p=>`• ${dmy(p.day)}: ${money(p.amount)} сўм${p.remaining>0?` · қолди ${money(p.remaining)} сўм`:" · тўлиқ"}`));
      if(a.allocations.length>5)L.push(`• Яна ${a.allocations.length-5} кун: ${money(a.allocations.slice(5).reduce((n,p)=>n+p.amount,0))} сўм`);
      if(a.advance>0)L.push(`Аванс: ${money(a.advance)} сўм`);
      if(a.status&&!a.status.reason)L.push(`${dmy(a.status.day)} кун қолдиғи: ${money(Math.max(0,a.status.need-a.status.paidAfter))} сўм`);
      let totalDebt=Math.max(0,a.existingDebt-Number(ledger[0].amount));
      if(X.driverDebt&&X.rtotal&&X.rentPayment){const b=X.driverDebt(u,X.today(),[],{id:rent.id,doc:rent,kind:"r"});const rents=u.rentals.filter((x:ChoiceDoc)=>b.rentals.has(x.id));const ids=new Set(rents.map((x:ChoiceDoc)=>x.id));const accrued=rents.reduce((sum:number,x:ChoiceDoc)=>sum+X.rtotal(x,X.today()),0);const paid=u.ops.filter((o:ChoiceDoc)=>ids.has(o.rental)&&X.rentPayment(o)).reduce((sum:number,o:ChoiceDoc)=>sum+Number(o.amount||0),0);totalDebt=Math.max(0,accrued-paid);if(Number(b.fine)>0)L.push(`Жарима қарзи (алоҳида): ${money(Number(b.fine))} сўм`);}
      L.push(`Ҳайдовчининг қолган жами ижара қарзи: ${money(totalDebt)} сўм`);
      return L.join("\n");
    }catch{return "Кунлар тақсимотини қайта текшириш керак.";}
  }
  async function confirmedHomeDetails(id:string,uid:string){
    try{
      const r=must(await admin.from("rp_receipts").select("*").eq("id",id).eq("user_id",uid).maybeSingle());
      if(!r||r.status!=="approved"||r.flags?.choiceKind!=="home")return "";
      const u=await loadUser(uid), c=u.contracts.find((x:ChoiceDoc)=>x.id===r.flags.choiceTarget);
      const ops=u.ops.filter((x:ChoiceDoc)=>x.id==="rc_"+r.id&&x.receipt===r.id&&x.contract===c?.id&&x.type==="Ижара"&&!x.void);
      if(!c||ops.length!==1||!X.contractState||!X.aptPaid)return "Квартира ҳисобини қайта текширинг.";
      const t=ops[0], a=X.contractState(c,X.aptPaid(u.ops,c.id,u.settings),X.today()), p=u.properties.find((x:ChoiceDoc)=>x.id===c.property);
      return [`🏠 ${p?.name||"Квартира"} · ${c.tenant||""}`,`Сана: ${dmy(t.date)} · ${money(Number(t.amount))} сўм = $ ${Number(t.usd).toFixed(2)}`,`Қолган ижара қарзи: $ ${Number(a.debt).toFixed(2)}`,a.next?`Кейинги тўлов: ${dmy(a.next)} · $ ${Number(a.left).toFixed(2)}`:""].filter(Boolean).join("\n");
    }catch{return "Квартира ҳисобини қайта текширинг.";}
  }
  async function noticeDetails(n:ChoiceDoc){
    if(n.event!=="approved")return "";
    try{const x=must(await admin.from("rp_receipt_notices").select("receipt_id").eq("id",n.id).eq("user_id",n.user).eq("status","sending").eq("claim_token",n.claim).maybeSingle());
      return x?.receipt_id?(await confirmedRentDetails(x.receipt_id,n.user)||await confirmedHomeDetails(x.receipt_id,n.user)):"";
    }catch{return "";}
  }
  async function offerReview(r: ChoiceDoc, from: string, chat: number|string, incomingMid?: number) {
    if(!await enabled() || !await allowed(from) || await userIdByTg(from)!==r.user_id ||
       !["pending","error","rejected"].includes(r.status) || r.flags?.auto || r.flags?.choiceLedger ||
       !(String(r.contract_id).startsWith("payout:") || (r.status==="rejected" && r.flags?.choiceDraft))) return false;
    // In strict mode a new physical resend by an authorized operator is the
    // explicit request to review that same unbooked row. No extra button/photo.
    if(incomingMid && String(chat)===from && await strictEnabled()){
      const x=await admin.rpc("rp_choice_resend_review",{p_receipt:r.id,p_actor:from,p_rev:rev(r)});
      if(x.error || !x.data?.ok){
        await tg("sendMessage",{chat_id:chat,text:"Бу чекни қайта очиб бўлмади. Аввалги ҳисобни текширинг. Янги тўлов ёзилмади."});
        return true;
      }
      const renewed=must(await admin.from("rp_receipts").select("*").eq("id",r.id).eq("user_id",r.user_id).maybeSingle());
      if(!renewed || renewed.status!=="pending" || renewed.contract_id!=="choice:"){
        await tg("sendMessage",{chat_id:chat,text:"Чек ҳолати ўзгарган. Янги тўлов ёзилмади."});return true;
      }
      await show(renewed,await loadUser(r.user_id),from,incomingMid);
      return true;
    }
    await tg("sendMessage",{chat_id:chat,text:"Бу чек аввал сақланган. Агар ҳисобга ёзилмаган бўлса, шу чекни қайта кўриб чиқиш мумкин. Янги тўлов яратилмайди.",reply_markup:{inline_keyboard:[[button(r,"review","🔄 Чекни қайта кўриб чиқиш")]]}});
    return true;
  }
  async function press(q: ChoiceDoc, data: string) {
    const [, act, id, v] = data.split(":"), from = String(q.from.id);
    const ans = (text: string) => tg("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: true });
    const r = must(await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle()) as ChoiceDoc | null;
    if(act==="review"){
      if(!r || !await enabled() || !await allowed(from) || r.user_id!==await userIdByTg(from) || String(rev(r))!==v || String(q.message?.chat?.id)!==from) return ans("Рухсат йўқ ёки карточка эскирган");
      const x=await admin.rpc("rp_choice_review",{p_receipt:r.id,p_actor:from,p_rev:rev(r)});
      if(x.error || !x.data?.ok) return ans("Қайта очилмади. Чек тарихини текширинг.");
      const renewed=must(await admin.from("rp_receipts").select("*").eq("id",r.id).eq("user_id",r.user_id).maybeSingle());
      if(!renewed || renewed.status!=="pending" || renewed.contract_id!=="choice:")return ans("Қайта очилмади");
      await ans("Шу чек қайта очилди. Пул ёзилмади.");
      return show(renewed,await loadUser(r.user_id),from);
    }
    if (!r?.flags?.choiceDraft || r.contract_id !== "choice:" || r.user_id !== await userIdByTg(from) || !await allowed(from)) return ans("Рухсат йўқ");
    if (r.status !== "pending") return ans("Аллақачон кўриб чиқилган");
    if (String(rev(r)) !== v) { await ans("Карточка ўзгарган. Янги карточкани очинг."); return refreshCard(r,q.message.chat.id,q.message.message_id,await loadUser(r.user_id)); }
    const u = await loadUser(r.user_id), flags = { ...r.flags, choiceRev: rev(r)+1 };
    const strict=r.flags.textFlow===true&&await strictEnabled();
    if(strict&&(act==="menu"||Object.hasOwn(choiceLabels,act)||act.startsWith("t")||act==="bind"||act.startsWith("payer-"))){await ans("Машина ёки уй номини матн билан ёзинг.");return refreshCard(r,q.message.chat.id,q.message.message_id,u);}
    if(act==="confirm") {
      if(r.flags.textFlow){const p=priorPayment(r,u);if(p.exact.length)return ans("Бу чек аввал ҳисобга киритилган. Иккинчи марта ёзилмайди.");if(p.maybe.length&&r.flags.choicePossibleReviewed!==reviewKey(r,p))return ans("Иловада ўхшаш тўлов бор. Текширинг.");}
      if(!await commitEnabled() || (r.flags.choiceKind==="home"&&!await homeEnabled()) || !ready(r,u) || (r.flags.textFlow&&!strict&&r.flags.choiceKind==="rent"&&r.origin_type==="user"&&r.origin_tg&&!r.flags.choiceAuto&&!r.flags.choiceLinked)) return ans("Маълумот тўлиқ эмас ёки синов ёқилмаган");
      const res=await admin.rpc("rp_choice_commit",{p_receipt:r.id,p_actor:from,p_rev:rev(r)});
      if(res.error || !res.data?.ok) return ans(res.data?.code==="link_conflict"?"Telegram ID бошқа ҳайдовчига боғланган. Ҳисобга пул ёзилмади.": "Ёзилмади. Текширинг: "+String(res.data?.code||"storage"));
      const details=r.flags.textFlow&&r.flags.choiceKind==="rent"?await confirmedRentDetails(r.id,r.user_id):r.flags.choiceKind==="home"?await confirmedHomeDetails(r.id,r.user_id):"";
      await ans("Тасдиқланди");
      return editCard(r,q.message.chat.id,q.message.message_id,("✅ ТАСДИҚЛАНДИ. Ҳисобга бир марта ёзилди."+(details?"\n"+details:"")).slice(0,1020),{inline_keyboard:[]});
    }
    if(act==="edit") {
      await ans("Шу чекка Жавоб қилиб: сумма 300000, сана 2026-12-31, операция ..., олувчи ..., сабаб ..., харажат ... ёзинг.");
      return;
    }
    if(act==="bind") {
      if(flags.choiceKind!=="rent" || r.origin_type!=="user" || !r.origin_tg) return ans("Асл Telegram ID аниқ эмас");
      const rental=u.rentals.find((x: ChoiceDoc)=>x.id===flags.choiceTarget && candidates(u,r,"rent").some((c:ChoiceDoc)=>c.id===x.id));
      if(!rental || !u.drivers.some((d: ChoiceDoc)=>d.id===rental.driver && !d.void)) return ans("Ҳайдовчи топилмади");
      const prior=must(await admin.from("rp_driver_tg").select("*").eq("user_id",r.user_id).eq("tg_id",r.origin_tg).is("unlinked_at",null).maybeSingle());
      if(prior && prior.driver!==rental.driver) return ans("Бошқа ҳайдовчига боғланган. 43-иш боғланиш тарихида тузатинг.");
      const linked=await admin.rpc("rp_driver_tg_set",{p_user:r.user_id,p_tg:r.origin_tg,p_driver:rental.driver,p_expect:prior?.driver||"",p_actor:from,p_name:r.flags.oname||null,p_receipt:r.id,p_reason:"45B"});
      if(linked.error || !linked.data?.ok) return ans("Боғланмади");
      flags.choiceLinked=true;
      if(flags.textFlow)flags.choiceAuto=true;
    }
    let status = "pending";
    if(act==="otherpay"){
      const p=priorPayment(r,u);if(!flags.textFlow||p.exact.length||!p.maybe.length)return ans("Текшириш керак");flags.choicePossibleReviewed=reviewKey(r,p);
    }else if(act==="home-rate"){
      if(flags.choiceKind!=="home"||!await homeEnabled())return ans("Рухсат йўқ");
      await setHomeRate(r,u,flags);
    }else if(act==="menu") flags.choiceMenu=true;
    else if (Object.hasOwn(choiceLabels, act)) {
      if(act==="home"&&!await homeEnabled())return ans("Рухсат йўқ");
      flags.choiceMenu=false;
      flags.choiceKind = act; flags.choiceTarget = ""; flags.choiceAuto = false; flags.choiceLinked = false;
      if(act==="payout") { flags.choiceRecipient=flags.choiceRecipient||String(flags.toName||""); flags.choicePurpose=flags.choicePurpose||String(flags.note||""); }
      if (act === "rent" && r.origin_type === "user" && r.origin_tg) {
        const link = must(await admin.from("rp_driver_tg").select("*").eq("user_id", r.user_id).eq("tg_id", r.origin_tg).is("unlinked_at", null).maybeSingle());
        if (link && u.drivers.some((d: ChoiceDoc) => d.id === link.driver && !d.void)) {
          const ids = candidates(u, r, "rent").map((x: ChoiceDoc) => x.id);
          const matches = u.rentals.filter((x: ChoiceDoc) => x.driver === link.driver && ids.includes(x.id));
          if (matches.length === 1) { flags.choiceTarget = matches[0].id; flags.choiceAuto = true; }
        }
      }
    }
    else if (act.startsWith("t") && Object.hasOwn(choiceLabels, flags.choiceKind || "")) {
      const matches = [];
      for (const x of candidates(u, r, flags.choiceKind)) if (await tag(String(x.id)) === act.slice(1)) matches.push(x);
      if (matches.length !== 1) return ans("Ҳисоб топилмади ёки ноаниқ");
      flags.choiceTarget = matches[0].id; flags.choiceAuto = false; flags.choiceLinked = false;
      if(flags.choiceKind==="home"){if(!await homeEnabled())return ans("Рухсат йўқ");await setHomeRate(r,u,flags);}
    } else if (act === "cancel") status = "rejected";
    else if (act==="payer-owner" || act==="payer-investor") { if(flags.choiceKind!=="expense") return ans("Харажатни танланг"); flags.choicePayer=act.slice(6); }
    else if (act!=="bind" && act!=="menu") return ans("Номаълум амал");
    flags.choiceBy = from;
    // CAS stops concurrent old-button changes. No operations or payouts can be written here.
    const res = must(await admin.from("rp_receipts").update({ flags, status, ...(status==="rejected"?{decided_by:from,decided_at:new Date().toISOString()}: {}) }).eq("id", id).eq("user_id", r.user_id).eq("status", "pending").contains("flags", { choiceRev: rev(r) }).select("id"));
    if (!res?.length) return ans("Карточка ўзгарган. Қайта очинг.");
    await ans(status === "rejected" ? "Бекор қилинди. Пул ёзилмади." : "Танлов сақланди. Пул ёзилмади.");
    if(status==="pending") return refreshCard({...r,flags},q.message.chat.id,q.message.message_id,u);
    return editCard(r,q.message.chat.id,q.message.message_id,"❌ Бекор қилинди. Пул ёзилмади.",{inline_keyboard:[]});
  }
  // Only clear, bounded phrases are accepted. No guessed investor or payer.
  function textHint(input:string){
    const t=input.trim();
    const car=/^(\d{3})(?:\s+(.{1,120}))?$/.exec(t);
    if(car){if(!car[2])return {kind:"rent",plate:car[1]};
      const x=car[2];const type=/мой|moy|oil/i.test(x)?"Мой алмаштириш":/шина|баллон|balon|shina/i.test(x)?"Шина":/таъмир|таъмирлаш|tamir|ta'mir|remont|ремонт/i.test(x)?"Таъмир":/ёқилғи|бензин|yoqilgi|benzin/i.test(x)?"Ёқилғи":"";
      if(type)return {kind:"expense",plate:car[1],purpose:x,type};return null;}
    const inv=/^(.{1,50}?)\s+(?:айтди|aytdi|деди|dedi)[,:]?\s*(.{1,100}?)\s+(?:учун|uchun)\s+(.{1,80}?)\s+(?:ўтказдим|o['’ʻ]?tkazdim|бердим|berdim)[.!]?$/i.exec(t);
    if(inv)return {kind:"payout",investor:inv[1],purpose:inv[2],recipient:inv[3]};
    const inv2=/^(.{1,50}?)\s+(?:айтди|aytdi|деди|dedi)[,:]?\s*(.{1,80}?(?:га|ка|қа|ga|ka|qa))\s+(.{1,120}?)\s+(?:учун|uchun)[.!]?$/i.exec(t);
    return inv2?{kind:"payout",investor:inv2[1],recipient:inv2[2],purpose:inv2[3]}:null;
  }
  function nameKey(t:string){const map:Record<string,string>={а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"j",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"x",ҳ:"h",ц:"ts",ч:"ch",ш:"sh",ъ:"",ь:"",э:"e",ю:"yu",я:"ya",ў:"o",қ:"q",ғ:"g"};return [...t.toLowerCase()].map(c=>map[c]??c).join("").replace(/[^a-z0-9]/g,"")}
  function homeKey(t:string){
    let k=nameKey(t.replace(/^(?:квартира|kvartira|уй|uy)\s+/i,"").replace(/^(?:sakkizinchi|саккизинчи|восьмое)\s+mart/i,"8 mart").replace(/^саккизинчи\s+март/i,"8 март"));
    k=k.replace(/^(?:linki?|glink)(?=\d|$)/,"glinki");return k;
  }
  function homeMatches(u:ChoiceDoc,input:string){
    const k=homeKey(input);if(!k||/^\d+$/.test(k))return [];
    const props=(u.properties||[]).filter((p:ChoiceDoc)=>!p.void&&p.name), exact=props.filter((p:ChoiceDoc)=>homeKey(p.name)===k);
    return exact.length?exact:props.filter((p:ChoiceDoc)=>new RegExp("^"+k+"[0-9]+$").test(homeKey(p.name)));
  }
  async function setHomeRate(r:ChoiceDoc,u:ChoiceDoc,f:ChoiceDoc){
    f.choiceHomeExact=false;f.choiceHomeRate=null;f.choiceHomeRateDate=null;
    if(!validDay(String(r.paid_date||""))||!X.dayRate)return;
    try {const rate=await X.dayRate(u.settings,r.paid_date);if(rate?.exact===true&&Number.isFinite(Number(rate.r))&&Number(rate.r)>0){f.choiceHomeRate=Number(rate.r);f.choiceHomeRateDate=r.paid_date;f.choiceHomeExact=true;}}catch{/* fail closed */}
  }
  async function said(m: ChoiceDoc): Promise<boolean> {
    const from=String(m.from.id), chat=String(m.chat.id);let mid=Number(m.reply_to_message?.message_id||0);
    const inputText=String(m.text||"").trim(),hint=textHint(inputText);
    const strictText=await strictEnabled(), a0=/^(сумма|сана|операция|олувчи|сабаб|харажат|тўловчи|инвестор)\s+(.+)$/i.exec(inputText);
    const simpleCommand=strictText&&(/^(бекор|бошқа тўлов|курс)$/i.test(inputText)||!!a0);
    const namedCar=strictText&&!hint?/^(\d{3})\s+(.{2,100})$/.exec(inputText):null;
    if(m.chat?.type!=="private"||(!mid&&!await textEnabled())||!await allowed(from))return false;
    const uid=await userIdByTg(from);
    if(!uid)return false;
    let homeU:ChoiceDoc|null=null, homes:ChoiceDoc[]=[];
    const homeFlag=!hint&&!simpleCommand&&!namedCar&&inputText.length<=100&&await homeEnabled();
    if(!mid&&!hint&&!homeFlag&&!simpleCommand&&!namedCar)return false;
    let query=admin.from("rp_receipts").select("*").eq("user_id",uid).eq("status","pending").eq("contract_id","choice:");
    const rows=must(await (mid?query.contains("flags",{choiceCards:{[chat]:mid}}).limit(2):query.contains("flags",{textFlow:true}).limit(100)))||[];
    const mine=mid?rows:rows.filter((x:ChoiceDoc)=>Number(x.flags?.choiceCards?.[chat])>0);
    if(!mine.length&&rows.length<100)return false;
    if(homeFlag){const u:ChoiceDoc=await loadUser(uid);homeU=u;homes=homeMatches(u,inputText);}
    if(!mid&&!hint&&!homes.length&&!simpleCommand&&!namedCar)return false;
    if(!mid&&(mine.length>1||rows.length>=100)){await tg("sendMessage",{chat_id:m.chat.id,text:"Бир нечта чек кутяпти. Машина ёки уй номини айнан керакли чекка Жавоб қилиб юборинг."});return true;}
    if(!mid&&mine.length===1)mid=Number(mine[0].flags.choiceCards[chat]);
    const r=mine.length===1?mine[0]:null;
    if(!r)return false;
    const a=strictText?a0:/^(сумма|сана|операция|олувчи|сабаб|харажат)\s+(.+)$/i.exec(inputText);
    const say=(text:string)=>tg("sendMessage",{chat_id:m.chat.id,text});
    if(r.flags?.choiceCardRevs?.[chat]!==rev(r)) { await say("Карточка ўзгарган. Қайта кўриб, яна жавоб беринг."); await refreshCard(r,m.chat.id,mid,await loadUser(uid)); return true; }
    if(strictText&&/^(бекор|бошқа тўлов|курс)$/i.test(inputText)){
      const u=await loadUser(uid), flags={...r.flags,choiceRev:rev(r)+1,choiceBy:from};
      if(inputText.toLowerCase()==="бекор"){
        const ok=must(await admin.from("rp_receipts").update({flags,status:"rejected",decided_by:from,decided_at:new Date().toISOString()}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
        if(ok?.length)await editCard(r,m.chat.id,mid,"❌ Бекор қилинди. Пул ёзилмади.",{inline_keyboard:[]});return true;
      }
      if(inputText.toLowerCase()==="курс"){if(r.flags.choiceKind!=="home"){await say("Квартира танланмаган.");return true;}await setHomeRate(r,u,flags);}
      else {const p=priorPayment(r,u);if(p.exact.length||!p.maybe.length){await say("Текшириш керак.");return true;}flags.choicePossibleReviewed=reviewKey(r,p);}
      const ok=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
      if(ok?.length)await refreshCard({...r,flags},m.chat.id,mid,u);return true;
    }
    if(!a){
      const invalidate=async (u:ChoiceDoc,msg:string,kind:ChoiceKind)=>{
        if(strictText){
          const flags={...r.flags,choiceRev:rev(r)+1,choiceKind:kind,choiceTarget:"",choiceAuto:false,choiceLinked:false,choiceBy:from};
          const updated=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("user_id",uid).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
          if(updated?.length)await refreshCard({...r,flags},m.chat.id,mid,u);
        }await say(msg);
      };
      if(r.flags.textFlow&&homeU&&homes.length){
        const clearSelection=async (message:string)=>{
          const flags={...r.flags,choiceRev:rev(r)+1,choiceKind:"home",choiceTarget:"",choiceAuto:false,choiceLinked:false,choiceHomeExact:false,choiceHomeRate:null,choiceHomeRateDate:null,choiceBy:from};
          const saved=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("user_id",uid).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
          if(!saved?.length){await say("Карточка ўзгарган. Қайта очинг.");return;}
          await refreshCard({...r,flags},m.chat.id,mid,homeU!);await say(message);
        };
        if(homes.length!==1||homeKey(inputText)!==homeKey(homes[0].name)){await clearSelection("Қайси квартира? "+homes.map((p:ChoiceDoc)=>p.name).join(", ")+". Тўлиқ номини ёзинг.");return true;}
        const u=homeU, C=candidates(u,r,"home"), active=u.contracts.filter((c:ChoiceDoc)=>c.property===homes[0].id&&C.some((x:ChoiceDoc)=>x.id===c.id));
        if(!active.length){await clearSelection(homes[0].name+": чек санасида амалдаги ижара шартномаси топилмади. Пул ёзилмади.");return true;}
        const flags={...r.flags,choiceRev:rev(r)+1,choiceKind:"home",choiceTarget:active.length===1?active[0].id:"",choiceAuto:false,choiceLinked:false,choiceMenu:false,choiceBy:from};
        if(active.length===1)await setHomeRate(r,u,flags);
        const saved=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("user_id",uid).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
        if(!saved?.length){await say("Карточка ўзгарган. Қайта очинг.");return true;}
        await refreshCard({...r,flags},m.chat.id,mid,u);if(active.length!==1)await say("Бир нечта шартнома бор. Аниқ ижарачини танланг.");return true;
      }
      if(r.flags.textFlow&&hint?.kind==="payout"){
        const u=await loadUser(uid), invName=String(hint.investor||"").replace(/\s+(?:ака|aka)$/i,""),I=candidates(u,r,"payout").filter((x:ChoiceDoc)=>nameKey(String(x.name))===nameKey(invName)||nameKey(String(x.name).replace(/\s+(?:ака|aka)$/i,""))===nameKey(invName));
        if(I.length!==1){await invalidate(u,strictText?"Инвестор аниқланмади. Тўлиқ исми, олувчи ва сабабини ёзинг.":"Инвестор аниқланмади. Тўлиқ исмини ёзинг ёки тугмадан танланг.","payout");return true;}
        const flags={...r.flags,choiceRev:rev(r)+1,choiceKind:"payout",choiceTarget:I[0].id,choiceAuto:false,choiceLinked:false,choiceMenu:false,choiceRecipient:hint.recipient,choicePurpose:hint.purpose,choiceInstruction:inputText.slice(0,300),choiceBy:from};
        const saved=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
        if(!saved?.length){await say("Карточка ўзгарган. Қайта очинг.");return true;}await refreshCard({...r,flags},m.chat.id,mid,u);return true;
      }
      const car=/^\d{3}$/.exec(inputText) || (namedCar?[namedCar[1]]:null) || (r.flags.textFlow&&hint?.kind==="expense"?[hint.plate!]:null);
      if(car){
        const u=await loadUser(uid), V=u.vehicles.filter((v:ChoiceDoc)=>!v.void && /(?<!\d)\d{3}(?!\d)/.exec(String(v.plate||""))?.[0]===car[0]);
        if(V.length!==1){await invalidate(u,strictText?"Машина рақами ноаниқ. Тўлиқ давлат рақамини текширинг.":"Машина рақами ноаниқ. Тугмадан танланг.","rent");return true;}
        if(r.flags.textFlow&&hint?.kind==="expense"){
          const flags={...r.flags,choiceRev:rev(r)+1,choiceKind:"expense",choiceTarget:V[0].id,choiceAuto:false,choiceLinked:false,choiceMenu:false,choiceExpenseType:hint.type,choicePurpose:hint.purpose,choicePayer:"",choiceBy:from};
          const saved=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
          if(!saved?.length){await say("Карточка ўзгарган. Қайта очинг.");return true;}await refreshCard({...r,flags},m.chat.id,mid,u);return true;
        }
        const C=candidates(u,r,"rent"), R=u.rentals.filter((x:ChoiceDoc)=>x.vehicle===V[0].id&&C.some((c:ChoiceDoc)=>c.id===x.id)&&(!namedCar||nameKey(u.drivers.find((d:ChoiceDoc)=>d.id===x.driver)?.name||x.tenant||"")===nameKey(namedCar[2])));
        const flags={...r.flags,choiceRev:rev(r)+1,choiceKind:"rent",choiceTarget:R.length===1?R[0].id:"",choiceAuto:false,choiceLinked:false,choiceMenu:false,choiceBy:from};
        const saved=must(await admin.from("rp_receipts").update({flags}).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
        if(!saved?.length){await say("Карточка ўзгарган. Қайта очинг.");return true;}
        await refreshCard({...r,flags},m.chat.id,mid,u);
        if(R.length!==1)await say(strictText?"Ижараси ноаниқ. Машина рақами ва ҳайдовчининг тўлиқ исмини ёзинг.":"Ижараси ноаниқ. Аниқ ижарани танланг.");
        return true;
      }
      await say("Машина рақами 260 ёки квартира номи Глинки 1; сумма 300000; сана 2026-12-31; операция …; олувчи …; сабаб …; харажат … шаклида ёзинг.");return true;
    }
    const f={...r.flags,choiceRev:rev(r)+1}, patch:ChoiceDoc={flags:f}, input=a[2].trim().slice(0,300);
    const field=a[1].toLowerCase();
    let before:unknown, after:unknown;
    if(field==="сумма") { const n=Number(input.replace(/\s/g,"")); if(!Number.isSafeInteger(n)||n<=0){await say("Нотўғри сумма");return true;} before=r.amount;after=n;patch.amount=n;f.choiceAmountVerified=true; }
    else if(field==="сана") { if(!validDay(input)){await say("Сана нотўғри");return true;} before=r.paid_date;after=input;patch.paid_date=input; f.choiceTarget=""; f.choiceAuto=false; f.choiceHomeExact=false; f.choiceHomeRate=null; f.choiceHomeRateDate=null; }
    else if(field==="операция"){ if(!/^[0-9A-Za-z ._/-]{4,100}$/.test(input)||input.replace(/[^a-z0-9]/gi,"").length<4){await say("Операция рақами нотўғри");return true;} before=r.txn;after=input;patch.txn=input; }
    else if(field==="тўловчи"){if(f.choiceKind!=="expense"){await say("Аввал машина харажатини танланг.");return true;}const n=nameKey(input), payer=n==="investor"?"investor":n==="muhammadali"||n==="muhamadali"?"owner":"";if(!payer){await say("Муҳаммадали ёки инвестор деб ёзинг.");return true;}before=f.choicePayer;after=payer;f.choicePayer=payer;}
    else if(field==="инвестор"){const u=await loadUser(uid), matches=candidates(u,r,"payout").filter((x:ChoiceDoc)=>nameKey(x.name.replace(/\s+(?:ака|aka)$/i,""))===nameKey(input.replace(/\s+(?:ака|aka)$/i,"")));if(matches.length!==1||f.choiceKind!=="payout"){await say("Инвестор аниқ эмас.");return true;}before=f.choiceTarget;after=matches[0].id;f.choiceTarget=after;}
    else { const key=field==="олувчи"?"choiceRecipient":field==="сабаб"?"choicePurpose":"choiceExpenseType"; before=f[key]||"";after=input;f[key]=input; }
    f.choiceEdits=[...(Array.isArray(f.choiceEdits)?f.choiceEdits:[]),{field,before,after,actor:from,at:new Date().toISOString()}];
    const updated=must(await admin.from("rp_receipts").update(patch).eq("id",r.id).eq("status","pending").contains("flags",{choiceRev:rev(r)}).select("id"));
    if(!updated?.length){await say("Карточка ўзгарган. Қайта очинг.");return true;}
    await refreshCard({...r,...patch},m.chat.id,mid,await loadUser(uid));
    return true;
  }
  return { enabled, textEnabled, strictEnabled, suggest, show, press, said, offerReview, priorWarning, noticeDetails };
}
