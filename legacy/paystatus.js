(function(root) {
  "use strict";
  const rentPayment = (o) => !!o && !o.void && o.type !== "\u0414\u0435\u043F\u043E\u0437\u0438\u0442" && o.kind !== "out";
  const norm = (s) => String(s || "").replace(/\s/g, "").toUpperCase();
  const who = (r) => r.driver || norm(r.tenant);
  function openRental(ctx, vid) {
    const t = ctx.today;
    const R = (ctx.rentals || []).filter((r) => r && !r.void && r.vehicle === vid && +r.daily > 0 && r.from && r.from <= t && (!r.end || r.end > t));
    R.sort((a, b) => String(b.from).localeCompare(String(a.from)));
    return R[0] || null;
  }
  function carState(ctx, vid) {
    const t = ctx.today;
    const r = openRental(ctx, vid);
    if (!r)
      return { vehicle: vid, need: false, state: "free", why: "no-rental", paidToday: 0 };
    const st = (ctx.rentDays(r) || {}).st || {};
    const s = String(st[t] || "");
    if (s.startsWith("off"))
      return { vehicle: vid, rental: r.id, need: false, state: "free", why: "off", paidToday: 0 };
    if (s.startsWith("pause"))
      return { vehicle: vid, rental: r.id, need: false, state: "free", why: s.includes("rep") ? "repair" : "pause", paidToday: 0 };
    const prev = (ctx.rentals || []).filter((x) => x && !x.void && x.id !== r.id && x.vehicle === vid && who(x) === who(r) && x.from && x.from < r.from);
    const ids = /* @__PURE__ */ new Set([r.id, ...prev.map((x) => x.id)]);
    const prevDebt = prev.reduce((a, x) => a + (+ctx.rdebt(x) || 0), 0);
    const paidToday = (ctx.ops || []).filter((o) => rentPayment(o) && ids.has(o.rental) && o.date === t).reduce((a, o) => a + (+o.amount || 0), 0);
    let state;
    if (s === "paid" && prevDebt <= 0)
      state = "paid";
    else if (s === "part" || paidToday > 0)
      state = "part";
    else
      state = "due";
    return { vehicle: vid, rental: r.id, need: true, state, prevDebt, paidToday };
  }
  function daySummary(ctx) {
    const cars = {};
    let required = 0, paid = 0, part = 0, due = 0;
    for (const v of ctx.vehicles || []) {
      if (!v || v.void)
        continue;
      const c = carState(ctx, v.id);
      cars[v.id] = c;
      if (!c.need)
        continue;
      required++;
      if (c.state === "paid")
        paid++;
      else if (c.state === "part")
        part++;
      else
        due++;
    }
    const live = new Set((ctx.vehicles || []).filter((v) => v && !v.void).map((v) => v.id));
    const rentVeh = new Map((ctx.rentals || []).filter((r) => r && !r.void).map((r) => [r.id, r.vehicle]));
    const income = (ctx.ops || []).filter((o) => rentPayment(o) && o.date === ctx.today && o.rental && live.has(rentVeh.get(o.rental))).reduce((a, o) => a + (+o.amount || 0), 0);
    return { today: ctx.today, required, paid, part, due, income, allPaid: required > 0 && paid === required, cars };
  }
  const api = { carState, daySummary, openRental };
  if (typeof module === "object" && module.exports)
    module.exports = api;
  if (root) {
    const current = () => root.RPR && !root.RPR.off && root.RPR.paymentStatus || api;
    root.RPPay = {
      carState: (ctx, vid) => current().carState(ctx, vid),
      openRental: (ctx, vid) => current().openRental(ctx, vid),
      daySummary: (ctx) => current().daySummary(ctx)
    };
  }
})(typeof window !== "undefined" ? window : null);
