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
  const stt = { pending: "\u{1F7E1} \u041C\u0443\u04B3\u0430\u043C\u043C\u0430\u0434\u0430\u043B\u0438 \u0442\u0430\u0441\u0434\u0438\u0493\u0438\u043D\u0438 \u043A\u0443\u0442\u043C\u043E\u049B\u0434\u0430", error: "\u26A0\uFE0F \u0421\u0430\u049B\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D, \u049B\u0430\u0439\u0442\u0430 \u0443\u0440\u0438\u043D\u0438\u0448 \u043A\u0435\u0440\u0430\u043A", approved: "\u{1F7E2} \u0422\u045E\u043B\u043E\u0432 \u0442\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u043D\u0434\u0438", rejected: "\u{1F534} \u0427\u0435\u043A \u0440\u0430\u0434 \u044D\u0442\u0438\u043B\u0434\u0438" };
  function rpNotice() {
    return window.RPR && !window.RPR.off ? window.RPR.receiptNotification : null;
  }
  function receiptInfo(r) {
    var _a, _b, _c, _d, _e, _f;
    const typed = rpNotice();
    if (typed)
      return typed.receiptInfo(r, { data: typeof D === "undefined" ? {} : D, profiles: typeof PROF === "undefined" ? void 0 : PROF, today: typeof today === "undefined" ? "" : today, homeLabel: typeof homeLbl === "function" ? homeLbl : void 0, carState: window.RPPay && typeof list === "function" ? (v) => RPPay.carState({ today, rentals: list("rentals"), ops: list("ops"), rentDays, rdebt }, v) : void 0 });
    const id = String(r.contract_id || "").startsWith("r:") ? r.contract_id.slice(2) : "";
    const rent = id && typeof D !== "undefined" && ((_a = D.rentals) == null ? void 0 : _a[id]);
    const car = rent && ((_b = D.vehicles) == null ? void 0 : _b[rent.vehicle]);
    const name = rent && ((_d = (_c = D.drivers) == null ? void 0 : _c[rent.driver]) == null ? void 0 : _d.name) || who(r);
    const title = [name, car == null ? void 0 : car.name, car == null ? void 0 : car.plate].filter(Boolean).join(" \xB7 ");
    let detail = "";
    if (r.status === "approved" || r.status === "rejected") {
      const profile = r.decided_by != null && typeof PROF !== "undefined" && ((_e = PROF == null ? void 0 : PROF.list) == null ? void 0 : _e.find((x) => x.tg_id != null && String(x.tg_id) === String(r.decided_by)));
      const dt = r.decided_at && new Date(r.decided_at);
      const time = dt && Number.isFinite(dt.getTime()) ? dt.toLocaleString("ru-RU", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
      detail = [(profile == null ? void 0 : profile.name) || "\u0425\u043E\u0434\u0438\u043C \u043A\u045E\u0440\u0441\u0430\u0442\u0438\u043B\u043C\u0430\u0433\u0430\u043D", time].filter(Boolean).join(" \xB7 ");
    }
    let part = false;
    if (r.status === "approved" && car && window.RPPay && typeof list === "function") {
      const op = (_f = D.ops) == null ? void 0 : _f["rc_" + r.id];
      if (op && !op.void && op.kind === "in" && op.type !== "\u0414\u0435\u043F\u043E\u0437\u0438\u0442" && op.amount > 0 && op.date === today && op.rental === id) {
        const state = RPPay.carState({ today, rentals: list("rentals"), ops: list("ops"), rentDays, rdebt }, rent.vehicle);
        part = state.rental === id && state.state === "part";
      }
    }
    const status = part ? "\u{1F7E0} \u049A\u0438\u0441\u043C\u0430\u043D \u0442\u045E\u043B\u0430\u043D\u0434\u0438 \xB7 \u0427\u0435\u043A \u0442\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u043D\u0434\u0438" : Object.prototype.hasOwnProperty.call(stt, r.status) ? stt[r.status] : "\u04B2\u043E\u043B\u0430\u0442 \u043D\u043E\u043C\u0430\u044A\u043B\u0443\u043C";
    return { title, detail, status };
  }
  const isPay = (r) => String(r.contract_id || "").startsWith("payout:"), isApt = (r) => String(r.contract_id || "").startsWith("apt:");
  const who = (r) => {
    var _a, _b, _c, _d, _e, _f;
    const k = String(r.contract_id || ""), d = typeof D === "undefined" ? {} : D;
    if (isPay(r))
      return ((_b = (_a = d.investors) == null ? void 0 : _a[k.slice(7)]) == null ? void 0 : _b.name) || "\u0418\u043D\u0432\u0435\u0441\u0442\u043E\u0440 (\u0442\u0430\u043D\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D)";
    if (isApt(r))
      return ((_c = d.properties) == null ? void 0 : _c[k.slice(4)]) ? typeof homeLbl === "function" ? homeLbl(k.slice(4)) : d.properties[k.slice(4)].name : "\u0423\u0439 \u0442\u0430\u043D\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D";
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
    } else if (ready)
      rpBuild(ncSync);
    const stale = ncReceiptState === "error";
    $("#rcl").innerHTML = (stale ? '<p role="status">\u0427\u0435\u043A\u043B\u0430\u0440 \u044F\u043D\u0433\u0438\u043B\u0430\u043D\u043C\u0430\u0434\u0438. \u041C\u0430\u044A\u043B\u0443\u043C\u043E\u0442 \u044D\u0441\u043A\u0438 \u0431\u045E\u043B\u0438\u0448\u0438 \u043C\u0443\u043C\u043A\u0438\u043D.</p>' : "") + (rows.length ? rows.map((r) => {
      var _a;
      const { title, detail, status } = receiptInfo(r);
      const hint = r.status !== "pending" ? "" : isPay(r) ? "\u0422\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u0448 \u0443\u0447\u0443\u043D \u0431\u043E\u0442 \u0451\u043A\u0438 \xAB\u0410\u043A\u0430\u0433\u0430 \u04B3\u0438\u0441\u043E\u0431\xBB \u0431\u045E\u043B\u0438\u043C\u0438." : "";
      const type = isPay(r) ? "\u0418\u043D\u0432\u0435\u0441\u0442\u043E\u0440\u0433\u0430 \u0431\u0435\u0440\u0438\u043B\u0433\u0430\u043D \u043F\u0443\u043B" : isApt(r) ? "\u041A\u043E\u043C\u043C\u0443\u043D\u0430\u043B \u0442\u045E\u043B\u043E\u0432" : "\u0418\u0436\u0430\u0440\u0430 \u0442\u045E\u043B\u043E\u0432\u0438";
      const sent = new Date(r.created_at).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
      return '<div class="it '.concat(waits(r) ? "p" : "", '" style="overflow-wrap:anywhere"><b>').concat(e(title), "</b>\n   <div>").concat(r.amount != null ? money(r.amount) + " \u0441\u045E\u043C" : "\u0441\u0443\u043C\u043C\u0430 \u045E\u049B\u0438\u043B\u043C\u0430\u0433\u0430\u043D", "</div>\n   <div>").concat(status, "</div>").concat(detail ? "<small>" + e(detail) + "</small>" : "", "\n   <small>").concat(e([type, r.provider, (_a = r.paid_date) == null ? void 0 : _a.split("-").reverse().join("."), r.paid_time, "\u042E\u0431\u043E\u0440\u0438\u043B\u0434\u0438 " + sent].filter(Boolean).join(" \xB7 "))).concat(r.txn ? "<br>\u0422\u045E\u043B\u043E\u0432 \u2116: " + e(r.txn) : "", "</small>").concat(hint ? "<small>" + hint + "</small>" : "", "</div>");
    }).join("") : stale ? "" : '<p style="color:var(--mut)">\u04B2\u043E\u0437\u0438\u0440\u0447\u0430 \u0447\u0435\u043A \u043A\u0435\u043B\u043C\u0430\u0433\u0430\u043D.</p>') + '<p style="margin:12px 0 0"><a href="https://t.me/manzul_rentbot" target="_blank" rel="noopener" class="lgo" style="display:inline-block;padding:10px 14px;border-radius:12px;background:var(--sky);color:#fff;text-decoration:none">\u0411\u043E\u0442\u043D\u0438 \u043E\u0447\u0438\u0448</a></p>';
  }
  let loading = false, hasActor = true;
  async function load() {
    var _a, _b;
    const db = window.RPDB;
    if (!db || !db.sb || !db.uid || loading)
      return;
    loading = true;
    const before = JSON.stringify(ncReceipts), status = ncReceiptState;
    try {
      const fields = "id,contract_id,status,amount,paid_date,paid_time,provider,txn,created_at,decided_at";
      const latest = () => db.sb.from("rp_receipts").select(fields + (hasActor ? ",decided_by" : "")).order("created_at", { ascending: false }).limit(25);
      let recent = await latest();
      if (hasActor && ["42703", "PGRST204"].includes((_a = recent.error) == null ? void 0 : _a.code)) {
        hasActor = false;
        recent = await latest();
      }
      if (recent.error || !recent.data)
        throw Error("receipts");
      const pending = [];
      for (let i = 0; ; i += 250) {
        const { data, error } = await db.sb.from("rp_receipts").select(fields).in("status", ["pending", "error"]).order("created_at", { ascending: false }).order("id").range(i, i + 249);
        if (error || !data)
          throw Error("pending");
        pending.push(...data);
        if (data.length < 250)
          break;
      }
      const had = rows.filter(waits).length;
      const typed = rpNotice();
      if (typed) {
        const merged = typed.mergeNotices(pending, recent.data);
        ncReceipts = merged.waiting;
        rows = merged.rows;
      } else {
        const unique = new Map(pending.map((r) => [r.id, r]));
        ncReceipts = [...unique.values()];
        rows = ncReceipts.concat(recent.data.filter((r) => !waits(r) && !unique.has(r.id)));
      }
      ncReceiptState = "ok";
      paint();
      if (typeof page !== "undefined" && page === "investors" && typeof invLoad === "function" && before !== JSON.stringify(ncReceipts))
        invLoad();
      const now = rows.filter(waits).length;
      if (now > had && seen) {
        if (typeof msg === "function")
          msg("\u{1F514} \u042F\u043D\u0433\u0438 \u0442\u045E\u043B\u043E\u0432 \u0447\u0435\u043A\u0438 \u043A\u0435\u043B\u0434\u0438", true);
      }
      seen = 1;
    } catch (e2) {
      ncReceiptState = "error";
      if (pop.classList.contains("on"))
        paint();
    } finally {
      loading = false;
      if (ready && !classic && (status !== ncReceiptState || before !== JSON.stringify(ncReceipts)) && (page === "control" || page === "home" && !vsel && !dsel && !sel) && !((_b = document.activeElement) == null ? void 0 : _b.closest("form")))
        render();
    }
  }
  bell.onclick = () => {
    if (classic)
      window.ncShowReceipts();
    else
      ncOpen();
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
    if (ev.target === pop)
      pop.classList.remove("on");
  });
  function start() {
    load();
    setInterval(() => {
      if (!document.hidden)
        load();
    }, 2e4);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden)
        load();
    });
    try {
      const db = window.RPDB;
      db.sb.channel("rp-rcpt").on("postgres_changes", { event: "*", schema: "public", table: "rp_receipts" }, load).subscribe();
    } catch (e2) {
    }
  }
  document.addEventListener("rp-authed", () => setTimeout(start, 800), { once: true });
  if (document.documentElement.classList.contains("authed"))
    setTimeout(start, 800);
})();
