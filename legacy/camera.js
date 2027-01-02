function rpCameraGeometry() {
  return window.RPR && !window.RPR.off ? window.RPR.cameraGeometry : null;
}
function shoot(steps) {
  const typed = rpCameraGeometry();
  if (typed && window.RPR.cameraCapture)
    return window.RPR.cameraCapture.shoot(steps, typed);
  return new Promise(async (res) => {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1920 } }, audio: false });
    } catch (e) {
      return res({ err: e });
    }
    const w = document.createElement("div");
    w.id = "camov";
    w.style.cssText = "position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;touch-action:manipulation;user-select:none";
    w.innerHTML = '<video playsinline autoplay muted style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><div id="cfr" style="position:absolute;border:3px solid #e8c46a;border-radius:14px;box-shadow:0 0 0 100vmax rgba(0,0,0,.55);pointer-events:none"></div><div id="cti" style="position:absolute;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 10px;text-align:center;color:#fff;font:600 16px sans-serif;text-shadow:0 1px 3px #000;background:linear-gradient(#000a,transparent)"></div><div style="position:absolute;left:0;right:0;bottom:0;display:flex;gap:12px;justify-content:center;align-items:center;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,#000b)"><button type="button" id="cx" style="white-space:nowrap;padding:14px 18px;border-radius:12px;border:0;font-size:15px">\u0411\u0435\u043A\u043E\u0440</button><button type="button" id="cs" style="padding:18px 30px;border-radius:14px;border:0;font-size:18px;background:#e8c46a;font-weight:700;touch-action:manipulation;white-space:nowrap">\u{1F4F8} \u041E\u043B\u0438\u0448</button><button type="button" id="ck" style="white-space:nowrap;padding:14px 18px;border-radius:12px;border:0;font-size:15px;display:none">\u040E\u0442\u043A\u0430\u0437\u0438\u0448</button></div>';
    document.body.appendChild(w);
    const v = w.querySelector("video"), fr = w.querySelector("#cfr"), ti = w.querySelector("#cti"), cs = w.querySelector("#cs"), ck = w.querySelector("#ck");
    v.srcObject = stream;
    const tr = stream.getVideoTracks()[0];
    let zr = null;
    try {
      const cp = tr.getCapabilities && tr.getCapabilities();
      if (cp && cp.focusMode && cp.focusMode.includes("continuous"))
        tr.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {
        });
      if (cp && cp.zoom) {
        const mn = cp.zoom.min || 1, mx = cp.zoom.max || 1, z0 = Math.min(mx, Math.max(mn, 1.6));
        tr.applyConstraints({ advanced: [{ zoom: z0 }] }).catch(() => {
        });
        zr = document.createElement("input");
        zr.type = "range";
        zr.min = mn;
        zr.max = mx;
        zr.step = (mx - mn) / 50 || 0.1;
        zr.value = z0;
        zr.style.cssText = "position:absolute;left:8%;right:8%;bottom:calc(92px + env(safe-area-inset-bottom,0px));width:84%";
        zr.oninput = () => tr.applyConstraints({ advanced: [{ zoom: +zr.value }] }).catch(() => {
        });
        w.appendChild(zr);
      }
    } catch (e) {
    }
    const shots = [];
    let i = 0, busy = false, closed = false;
    const finish = async (val) => {
      if (closed)
        return;
      closed = true;
      tr.stop && stream.getTracks().forEach((t) => t.stop());
      w.remove();
      res(val === null ? null : await Promise.all(shots));
    };
    const rect = () => {
      const cw = w.clientWidth, ch = w.clientHeight, r = steps[i].r;
      const typed2 = rpCameraGeometry();
      if (typed2)
        return typed2.cameraFrame(cw, ch, r);
      if (!r)
        return { x: 0, y: 0, w: cw, h: ch, none: true };
      const asp = ch > cw ? 1 / r : r;
      let fw = cw * 0.9, fh = fw / asp;
      const maxh = ch * 0.64;
      if (fh > maxh) {
        fh = maxh;
        fw = fh * asp;
      }
      return { x: (cw - fw) / 2, y: Math.max(60, (ch - fh) / 2 - 30), w: fw, h: fh };
    };
    const show = () => {
      var _a, _b;
      const s = steps[i], R = rect();
      ti.innerHTML = (steps.length > 1 ? "".concat(i + 1, "/").concat(steps.length, " \xB7 ") : "") + (s.t || "\u0421\u0443\u0440\u0430\u0442\u0433\u0430 \u043E\u043B\u0438\u043D\u0433") + (R.none ? "" : '<div style="font:400 13px sans-serif;margin-top:4px">\u04B2\u0443\u0436\u0436\u0430\u0442\u043D\u0438 \u0440\u0430\u043C\u043A\u0430\u0433\u0430 \u0441\u0438\u0493\u0434\u0438\u0440\u0438\u043D\u0433</div>');
      fr.style.display = R.none ? "none" : "block";
      if (!R.none) {
        fr.style.left = R.x + "px";
        fr.style.top = R.y + "px";
        fr.style.width = R.w + "px";
        fr.style.height = R.h + "px";
      }
      ck.style.display = i > 0 && s.skip !== false && steps.length > 1 ? "block" : "none";
      cs.textContent = "\u{1F4F8} \u041E\u043B\u0438\u0448";
      busy = false;
      try {
        (_b = (_a = v.play()) == null ? void 0 : _a.catch) == null ? void 0 : _b.call(_a, () => {
        });
      } catch (e) {
      }
    };
    const crop = () => {
      const R = rect(), cw = w.clientWidth, ch = w.clientHeight, vw = v.videoWidth, vh = v.videoHeight;
      const typed2 = rpCameraGeometry();
      if (typed2) {
        const C = typed2.cameraCrop(R, cw, ch, vw, vh), c2 = document.createElement("canvas");
        c2.width = C.width;
        c2.height = C.height;
        c2.getContext("2d").drawImage(v, C.sx, C.sy, C.sw, C.sh, 0, 0, c2.width, c2.height);
        return c2;
      }
      const s = Math.max(cw / vw, ch / vh), ox = (cw - vw * s) / 2, oy = (ch - vh * s) / 2;
      const sx = (R.x - ox) / s, sy = (R.y - oy) / s, sw = R.w / s, sh = R.h / s, k = Math.min(1, 2400 / Math.max(sw, sh));
      const c = document.createElement("canvas");
      c.width = Math.round(sw * k);
      c.height = Math.round(sh * k);
      c.getContext("2d").drawImage(v, Math.max(0, sx), Math.max(0, sy), Math.min(vw, sw), Math.min(vh, sh), 0, 0, c.width, c.height);
      return c;
    };
    const snap = (ev) => {
      if (ev)
        ev.preventDefault();
      if (busy || !v.videoWidth)
        return;
      busy = true;
      const c = crop();
      v.pause();
      cs.textContent = "\u2714";
      shots.push(new Promise((r) => c.toBlob((b) => r(new File([b], "camera-" + Date.now() + "-" + (shots.length + 1) + ".jpg", { type: "image/jpeg" })), "image/jpeg", 0.92)));
      setTimeout(() => {
        if (i >= steps.length - 1)
          finish();
        else {
          i++;
          show();
        }
      }, 350);
    };
    cs.addEventListener("pointerdown", snap);
    cs.addEventListener("click", snap);
    ck.onclick = () => finish();
    w.querySelector("#cx").onclick = () => {
      shots.length = 0;
      finish(null);
    };
    w.addEventListener("contextmenu", (e) => e.preventDefault());
    addEventListener("resize", () => {
      if (!closed)
        show();
    });
    show();
  });
}
window.RPCam = { shoot };
const ONE = [{ t: "\u0421\u0443\u0440\u0430\u0442\u0433\u0430 \u043E\u043B\u0438\u043D\u0433", r: 0 }];
const stepsFor = (kind, scan) => {
  const typed = rpCameraGeometry();
  if (typed)
    return typed.cameraSteps(kind, scan);
  if (scan)
    return [{ t: "\u04B2\u0443\u0436\u0436\u0430\u0442\u043D\u0438 \u0440\u0430\u043C\u043A\u0430\u0433\u0430 \u0441\u0438\u0493\u0434\u0438\u0440\u0438\u043D\u0433", r: 1.5 }];
  if (/паспорт/i.test(kind))
    return [{ t: "\u041F\u0430\u0441\u043F\u043E\u0440\u0442: \u0440\u0430\u0441\u043C\u043B\u0438 \u0441\u0430\u04B3\u0438\u0444\u0430", r: 1.42 }, { t: "\u041F\u0430\u0441\u043F\u043E\u0440\u0442: \u043A\u0435\u0439\u0438\u043D\u0433\u0438 \u0441\u0430\u04B3\u0438\u0444\u0430 (\u043E\u0440\u049B\u0430)", r: 1.42 }];
  if (/гувоҳ|права|id/i.test(kind))
    return [{ t: "\u041E\u043B\u0434 \u0442\u043E\u043C\u043E\u043D\u0438", r: 1.586 }, { t: "\u041E\u0440\u049B\u0430 \u0442\u043E\u043C\u043E\u043D\u0438", r: 1.586 }];
  return ONE;
};
const SIDE = ["\u043E\u043B\u0434", "\u043E\u0440\u049B\u0430"];
document.addEventListener("click", async (e) => {
  const t = e.target;
  const btn = t.closest && t.closest("[data-cam]");
  if (btn) {
    e.preventDefault();
    e.stopPropagation();
    const kind = btn.dataset.kind || "\u0411\u043E\u0448\u049B\u0430", st = stepsFor(kind, false);
    const r2 = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? await shoot(st) : { err: 1 };
    if (r2 && r2.err) {
      try {
        msg("\u041A\u0430\u043C\u0435\u0440\u0430 \u043E\u0447\u0438\u043B\u043C\u0430\u0434\u0438: \u0442\u0435\u043B\u0435\u0444\u043E\u043D \u0440\u0443\u0445\u0441\u0430\u0442 \u0431\u0435\u0440\u043C\u0430\u0434\u0438 \u0451\u043A\u0438 \u043A\u0430\u043C\u0435\u0440\u0430 \u0431\u0430\u043D\u0434. \u0420\u0430\u0441\u043C\u043D\u0438 \u0444\u0430\u0439\u043B\u0434\u0430\u043D \u0442\u0430\u043D\u043B\u0430\u043D\u0433.");
      } catch (e2) {
      }
      const f = btn.previousElementSibling && btn.previousElementSibling.querySelector("input[type=file]");
      if (f)
        f.click();
      return;
    }
    if (!r2 || !r2.length)
      return;
    for (let k = 0; k < r2.length; k++) {
      const kk = st.length > 1 ? "".concat(kind, " \u2014 ").concat(SIDE[k] || k + 1) : kind;
      try {
        await upOne({ dataset: { up: btn.dataset.up, kind: kk }, closest: () => null }, r2[k]);
      } catch (err) {
        console.error(err);
      }
    }
    try {
      render();
    } catch (e2) {
    }
    return;
  }
  if (!(t instanceof HTMLInputElement) || t.type !== "file" || !t.hasAttribute("capture") || t._cam)
    return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
    return;
  e.preventDefault();
  const r = await shoot(t.hasAttribute("data-vscan") ? [{ t: "\u0422\u0435\u0445\u043F\u0430\u0441\u043F\u043E\u0440\u0442\u043D\u0438 \u0440\u0430\u043C\u043A\u0430\u0433\u0430 \u0441\u0438\u0493\u0434\u0438\u0440\u0438\u043D\u0433", r: 1.58 }] : stepsFor("", t.hasAttribute("data-scan")).slice(0, 1).map((s) => t.hasAttribute("data-scan") ? s : { t: "\u0421\u0443\u0440\u0430\u0442\u0433\u0430 \u043E\u043B\u0438\u043D\u0433", r: 0 }));
  if (r && r.err) {
    t._cam = 1;
    t.click();
    setTimeout(() => {
      t._cam = 0;
    }, 500);
    return;
  }
  if (!r || !r.length) {
    t.dispatchEvent(new Event("cancel", { bubbles: true }));
    return;
  }
  const dt = new DataTransfer();
  dt.items.add(r[0]);
  t.files = dt.files;
  t.dispatchEvent(new Event("change", { bubbles: true }));
}, true);
