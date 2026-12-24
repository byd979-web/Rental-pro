(function() {
  const $ = (s) => document.querySelector(s);
  const css = document.createElement("style");
  css.textContent = "#bell{position:fixed;z-index:20;top:calc(12px + env(safe-area-inset-top,0px));right:calc(max(14px,env(safe-area-inset-right,0px)) + 54px);width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;font-size:20px;display:none;place-items:center;cursor:pointer;color:var(--ink);background:var(--card);border:1px solid var(--line);box-shadow:0 4px 14px #0003}\nhtml.authed #bell{display:grid}#bell b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#e5484d;color:#fff;font-size:12px;line-height:20px;text-align:center;padding:0 5px;display:none}#bell.has b{display:block}#bell.has{animation:bellring 2.4s ease-in-out infinite}\n@keyframes bellring{0%,86%,100%{transform:rotate(0)}88%{transform:rotate(14deg)}90%{transform:rotate(-12deg)}92%{transform:rotate(9deg)}94%{transform:rotate(-6deg)}96%{transform:rotate(0)}}\n#rcp{position:fixed;inset:0;z-index:60;background:#0008;display:none;align-items:flex-start;justify-content:center;padding:calc(64px + env(safe-area-inset-top,0px)) 12px 12px;overflow:auto}#rcp.on{display:flex}\n#rcp .box{width:min(560px,100%);background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:0 20px 60px #0006}\n#rcp h3{margin:0 0 10px;display:flex;justify-content:space-between;align-items:center}#rcp .it{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0}\n#rcp .it.p{color:var(--ink)!important;border-color:#e5a50a;background:color-mix(in srgb,#e5a50a 10%,transparent)}#rcp small{color:var(--mut);display:block;margin-top:3px;line-height:1.45}";
  document.head.appendChild(css);
  const bell = document.createElement("button");
  bell.id = "bell";
  bell.type = "button";
  bell.setAttribute("aria-label", "\u0411\u0438\u043B\u0434\u0438\u0440\u0438\u0448\u043D\u043E\u043C\u0430");
  bell.innerHTML = "\u{1F514}<b>0</b>";
  document.body.appendChild(bell);
  const pop = document.createElement("div");
  pop.id = "rcp";
  pop.innerHTML = '<div class="box"><h3><span>\u{1F514} \u0425\u0430\u0431\u0430\u0440\u043B\u0430\u0440</span><button type="button" id="rcx" style="min-height:36px">\u2715</button></h3><div id="owner-alerts"></div><h4>\u0422\u045E\u043B\u043E\u0432 \u0447\u0435\u043A\u043B\u0430\u0440\u0438</h4><div id="rcl"></div></div>';
  document.body.appendChild(pop);
  let rows = [], seen = 0;
  const stt = { pending: "\u23F3 \u0422\u0430\u0441\u0434\u0438\u049B \u043A\u0443\u0442\u0438\u043B\u043C\u043E\u049B\u0434\u0430", error: "\u{1F534} \u0421\u0430\u049B\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D, \u049B\u0430\u0439\u0442\u0430 \u0443\u0440\u0438\u043D\u0438\u0448 \u043A\u0435\u0440\u0430\u043A", approved: "\u2705 \u0422\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u043D\u0433\u0430\u043D", rejected: "\u274C \u0420\u0430\u0434 \u044D\u0442\u0438\u043B\u0433\u0430\u043D" };
  const isPay = (r) => String(r.contract_id || "").startsWith("payout:"), isApt = (r) => String(r.contract_id || "").startsWith("apt:");
  const who = (r) => {
    var _a, _b, _c, _d, _e, _f;
    const k = String(r.contract_id || ""), d = typeof D === "undefined" ? {} : D;
    if (isPay(r)) return ((_b = (_a = d.investors) == null ? void 0 : _a[k.slice(7)]) == null ? void 0 : _b.name) || "\u0418\u043D\u0432\u0435\u0441\u0442\u043E\u0440 (\u0442\u0430\u043D\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D)";
    if (isApt(r)) return ((_c = d.properties) == null ? void 0 : _c[k.slice(4)]) ? typeof homeLbl === "function" ? homeLbl(k.slice(4)) : d.properties[k.slice(4)].name : "\u0423\u0439 \u0442\u0430\u043D\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D";
    return ((_f = k.startsWith("r:") ? (_d = d.rentals) == null ? void 0 : _d[k.slice(2)] : (_e = d.contracts) == null ? void 0 : _e[k]) == null ? void 0 : _f.tenant) || "\u0418\u0436\u0430\u0440\u0430\u0447\u0438";
  };
  const waits = (r) => r.status === "pending" || r.status === "error";
  const money = (n) => String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const e = (s) => String(s == null ? "" : s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  function paint() {
    const p = rows.filter(waits);
    if (classic) {
      bell.classList.toggle("has", p.length > 0);
      bell.querySelector("b").textContent = p.length;
    } else if (ready) rpBuild(ncSync);
    $("#rcl").innerHTML = (rows.length ? rows.map((r) => '<div class="it '.concat(waits(r) ? "p" : "", '"><b>').concat(e(who(r)), "</b> \xB7 ").concat(r.amount != null ? money(r.amount) + " \u0441\u045E\u043C" : "\u0441\u0443\u043C\u043C\u0430 \u045E\u049B\u0438\u043B\u043C\u0430\u0433\u0430\u043D", ' <span style="float:right">').concat(stt[r.status] || "", "</span><small>").concat(isPay(r) ? "\u0418\u043D\u0432\u0435\u0441\u0442\u043E\u0440\u0433\u0430 \u0431\u0435\u0440\u0438\u043B\u0433\u0430\u043D \u043F\u0443\u043B" : isApt(r) ? "\u041A\u043E\u043C\u043C\u0443\u043D\u0430\u043B \u0442\u045E\u043B\u043E\u0432" : "\u0418\u0436\u0430\u0440\u0430 \u0442\u045E\u043B\u043E\u0432\u0438", " \xB7 ").concat(e(r.provider || "\u0427\u0435\u043A"), " \xB7 ").concat(r.paid_date ? r.paid_date.split("-").reverse().join(".") : "", " ").concat(e(r.paid_time || ""), " \xB7 \u044E\u0431\u043E\u0440\u0438\u043B\u0434\u0438: ").concat(new Date(r.created_at).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })).concat(r.txn ? "<br>\u0422\u045E\u043B\u043E\u0432 \u2116: " + e(r.txn) : "").concat(waits(r) && isPay(r) ? "<br>\u0411\u043E\u0442\u0434\u0430\u0433\u0438 \u0442\u0443\u0433\u043C\u0430 \u0431\u0438\u043B\u0430\u043D \u0451\u043A\u0438 \xAB\u0410\u043A\u0430\u0433\u0430 \u04B3\u0438\u0441\u043E\u0431\xBB \u0431\u045E\u043B\u0438\u043C\u0438\u0434\u0430 \u0442\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u043D\u0433." : r.status === "pending" ? "<br>\u041F\u0443\u043B\u043D\u0438\u043D\u0433 \u0442\u0443\u0448\u0433\u0430\u043D\u0438\u043D\u0438 \u0442\u0435\u043A\u0448\u0438\u0440\u0438\u0431, Telegram \u0431\u043E\u0442\u0434\u0430 \xAB\u0422\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u0448\xBB \u0451\u043A\u0438 \xAB\u0420\u0430\u0434 \u044D\u0442\u0438\u0448\xBB \u0442\u0443\u0433\u043C\u0430\u0441\u0438\u043D\u0438 \u0431\u043E\u0441\u0438\u043D\u0433." : "", "</small></div>")).join("") : '<p style="color:var(--mut)">\u04B2\u043E\u0437\u0438\u0440\u0447\u0430 \u0447\u0435\u043A \u043A\u0435\u043B\u043C\u0430\u0433\u0430\u043D.</p>') + '<p style="margin:12px 0 0"><a href="https://t.me/manzul_rentbot" target="_blank" rel="noopener" class="lgo" style="display:inline-block;padding:10px 14px;border-radius:12px;background:var(--sky);color:#fff;text-decoration:none">\u0411\u043E\u0442\u043D\u0438 \u043E\u0447\u0438\u0448</a></p>';
  }
  let loading = false;
  async function load() {
    var _a;
    const db = window.RPDB;
    if (!db || !db.sb || !db.uid || loading) return;
    loading = true;
    const before = JSON.stringify(ncReceipts), status = ncReceiptState;
    try {
      const fields = "id,contract_id,status,amount,paid_date,paid_time,provider,txn,created_at";
      const recent = await db.sb.from("rp_receipts").select(fields).order("created_at", { ascending: false }).limit(25);
      if (recent.error || !recent.data) throw Error("receipts");
      const pending = [];
      for (let i = 0; ; i += 250) {
        const { data, error } = await db.sb.from("rp_receipts").select(fields).in("status", ["pending", "error"]).order("created_at", { ascending: false }).order("id").range(i, i + 249);
        if (error || !data) throw Error("pending");
        pending.push(...data);
        if (data.length < 250) break;
      }
      const had = rows.filter(waits).length;
      const unique = new Map(pending.map((r) => [r.id, r]));
      ncReceipts = [...unique.values()];
      ncReceiptState = "ok";
      rows = ncReceipts.concat(recent.data.filter((r) => !waits(r) && !unique.has(r.id)));
      paint();
      if (typeof page !== "undefined" && page === "investors" && typeof invLoad === "function" && before !== JSON.stringify(ncReceipts)) invLoad();
      const now = rows.filter(waits).length;
      if (now > had && seen) {
        if (typeof msg === "function") msg("\u{1F514} \u042F\u043D\u0433\u0438 \u0442\u045E\u043B\u043E\u0432 \u0447\u0435\u043A\u0438 \u043A\u0435\u043B\u0434\u0438", true);
      }
      seen = 1;
    } catch (e2) {
      ncReceiptState = "error";
    } finally {
      loading = false;
      if (ready && !classic && (status !== ncReceiptState || before !== JSON.stringify(ncReceipts)) && (page === "control" || page === "home" && !vsel && !dsel && !sel) && !((_a = document.activeElement) == null ? void 0 : _a.closest("form"))) render();
    }
  }
  bell.onclick = () => {
    if (classic) window.ncShowReceipts();
    else ncOpen();
  };
  window.ncShowReceipts = () => {
    paint();
    const alerts = $("#owner-alerts");
    alerts.textContent = "";
    try {
      const a = ownerDay(), dates = rpDates(rpFleet()).filter((d) => d.n <= 30);
      alerts.innerHTML = "<p>\u041A\u0443\u043D\u043B\u0438\u043A \u0430\u0432\u0442\u043E \xB7 \u0431\u0443\u0433\u0443\u043D\u0433\u0438 \u049B\u043E\u043B\u0434\u0438\u049B <b>" + money(a.left) + "</b> \u0441\u045E\u043C<br>\u0410\u0432\u0432\u0430\u043B\u0433\u0438 \u049B\u0430\u0440\u0437 <b>" + money(a.old) + "</b> \u0441\u045E\u043C</p><details><summary>\u040E\u0442\u0433\u0430\u043D \u0432\u0430 \u044F\u049B\u0438\u043D \u043C\u0443\u0434\u0434\u0430\u0442\u043B\u0430\u0440 \xB7 " + dates.length + "</summary>" + dates.map((d) => "<p>" + e(d.label) + " \xB7 " + e(d.name) + " \xB7 " + e(d.date) + "</p>").join("") + "</details>";
    } catch (e2) {
    }
    pop.classList.add("on");
  };
  $("#rcx").onclick = () => pop.classList.remove("on");
  pop.addEventListener("click", (ev) => {
    if (ev.target === pop) pop.classList.remove("on");
  });
  function start() {
    load();
    setInterval(() => {
      if (!document.hidden) load();
    }, 2e4);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) load();
    });
    try {
      const db = window.RPDB;
      db.sb.channel("rp-rcpt").on("postgres_changes", { event: "*", schema: "public", table: "rp_receipts" }, load).subscribe();
    } catch (e2) {
    }
  }
  document.addEventListener("rp-authed", () => setTimeout(start, 800), { once: true });
  if (document.documentElement.classList.contains("authed")) setTimeout(start, 800);
})();
