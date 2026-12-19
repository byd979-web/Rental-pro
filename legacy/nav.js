(() => {
  const snap = () => JSON.stringify({ page, doc, sel, vsel, dsel, asel, actNew });
  const depth = () => page !== "home" || !!(doc || sel || vsel || dsel || asel || actNew);
  const tgw = window.Telegram && Telegram.WebApp, BB = tgw && tgw.BackButton;
  const ovOpen = () => {
    const a = document.getElementById("rcp"), b = document.getElementById("repov");
    return !!(a && a.classList.contains("on") || b && !b.hidden || document.getElementById("camov"));
  };
  const ovClose = () => {
    const a = document.getElementById("rcp"), b = document.getElementById("repov"), c = document.getElementById("camov");
    if (c) {
      const x = c.querySelector("#cx");
      x && x.click();
      return;
    }
    if (b && !b.hidden) {
      try {
        repClose();
      } catch (e) {
        b.hidden = true;
      }
      return;
    }
    if (a && a.classList.contains("on")) a.classList.remove("on");
  };
  const sync = () => {
    if (!BB) return;
    try {
      depth() || ovOpen() ? BB.show() : BB.hide();
    } catch (e) {
    }
  };
  let last = snap(), applying = false, wasOv = false;
  history.replaceState({ s: last }, "");
  const orig = window.render;
  window.render = function(...a) {
    const r = orig.apply(this, a);
    if (!applying) {
      const s = snap();
      if (s !== last) {
        last = s;
        history.pushState({ s }, "");
      }
    }
    sync();
    return r;
  };
  addEventListener("popstate", (e) => {
    if (ovOpen()) {
      ovClose();
      sync();
      return;
    }
    const s = e.state && e.state.s;
    if (!s) return;
    const o = JSON.parse(s);
    applying = true;
    try {
      ({ page, doc, sel, vsel, dsel } = o);
      asel = o.asel || "";
      actNew = o.actNew || null;
      edit = null;
      fix = "";
      last = s;
      window.render();
    } finally {
      applying = false;
    }
    scrollTo(0, 0);
    sync();
  });
  new MutationObserver(() => {
    const now = ovOpen();
    if (now && !wasOv) history.pushState({ ov: 1 }, "");
    else if (!now && wasOv && history.state && history.state.ov) history.back();
    wasOv = now;
    sync();
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"] });
  if (BB) BB.onClick(() => {
    history.back();
  });
  sync();
})();
