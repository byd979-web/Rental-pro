// Илованинг ўз камераси: рамка, олд/орқа томон, тез тугма, зум.
// shoot(steps) -> [File,...] | null (бекор) | {err}; step={t:'сарлавҳа',r:рамка нисбати (0 = рамкасиз),skip:true}
function rpCameraGeometry() { return window.RPR && !window.RPR.off ? window.RPR.cameraGeometry : null; }
function shoot(steps) {
    const typed = rpCameraGeometry();
    if (typed && window.RPR.cameraCapture)
        return window.RPR.cameraCapture.shoot(steps, typed);
    return new Promise(async (res) => {
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } }, audio: false });
        }
        catch (e) {
            return res({ err: e });
        }
        const w = document.createElement('div');
        w.id = 'camov';
        w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;touch-action:manipulation;user-select:none';
        w.innerHTML = '<video playsinline autoplay muted style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>'
            + '<div id="cfr" style="position:absolute;border:3px solid #e8c46a;border-radius:14px;box-shadow:0 0 0 100vmax rgba(0,0,0,.55);pointer-events:none"></div>'
            + '<div id="cti" style="position:absolute;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 10px;text-align:center;color:#fff;font:600 16px sans-serif;text-shadow:0 1px 3px #000;background:linear-gradient(#000a,transparent)"></div>'
            + '<div style="position:absolute;left:0;right:0;bottom:0;display:flex;gap:12px;justify-content:center;align-items:center;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,#000b)"><button type="button" id="cx" style="white-space:nowrap;padding:14px 18px;border-radius:12px;border:0;font-size:15px">Бекор</button><button type="button" id="cs" style="padding:18px 30px;border-radius:14px;border:0;font-size:18px;background:#e8c46a;font-weight:700;touch-action:manipulation;white-space:nowrap">📸 Олиш</button><button type="button" id="ck" style="white-space:nowrap;padding:14px 18px;border-radius:12px;border:0;font-size:15px;display:none">Ўтказиш</button></div>';
        document.body.appendChild(w);
        const v = w.querySelector('video'), fr = w.querySelector('#cfr'), ti = w.querySelector('#cti'), cs = w.querySelector('#cs'), ck = w.querySelector('#ck');
        v.srcObject = stream;
        const tr = stream.getVideoTracks()[0];
        let zr = null;
        try {
            const cp = tr.getCapabilities && tr.getCapabilities();
            if (cp && cp.focusMode && cp.focusMode.includes('continuous'))
                tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { });
            if (cp && cp.zoom) {
                const mn = cp.zoom.min || 1, mx = cp.zoom.max || 1, z0 = Math.min(mx, Math.max(mn, 1.6));
                tr.applyConstraints({ advanced: [{ zoom: z0 }] }).catch(() => { });
                zr = document.createElement('input');
                zr.type = 'range';
                zr.min = mn;
                zr.max = mx;
                zr.step = ((mx - mn) / 50 || .1);
                zr.value = z0;
                zr.style.cssText = 'position:absolute;left:8%;right:8%;bottom:calc(92px + env(safe-area-inset-bottom,0px));width:84%';
                zr.oninput = () => tr.applyConstraints({ advanced: [{ zoom: +zr.value }] }).catch(() => { });
                w.appendChild(zr);
            }
        }
        catch { }
        const shots = [];
        let i = 0, busy = false, closed = false;
        const finish = async (val) => { if (closed)
            return; closed = true; tr.stop && stream.getTracks().forEach(t => t.stop()); w.remove(); res(val === null ? null : await Promise.all(shots)); };
        const rect = () => {
            const cw = w.clientWidth, ch = w.clientHeight, r = steps[i].r;
            const typed = rpCameraGeometry();
            if (typed)
                return typed.cameraFrame(cw, ch, r);
            if (!r)
                return { x: 0, y: 0, w: cw, h: ch, none: true };
            const asp = ch > cw ? 1 / r : r;
            let fw = cw * .9, fh = fw / asp;
            const maxh = ch * .64;
            if (fh > maxh) {
                fh = maxh;
                fw = fh * asp;
            }
            return { x: (cw - fw) / 2, y: Math.max(60, (ch - fh) / 2 - 30), w: fw, h: fh };
        };
        const show = () => {
            const s = steps[i], R = rect();
            ti.innerHTML = (steps.length > 1 ? `${i + 1}/${steps.length} · ` : '') + (s.t || 'Суратга олинг') + (R.none ? '' : '<div style="font:400 13px sans-serif;margin-top:4px">Ҳужжатни рамкага сиғдиринг</div>');
            fr.style.display = R.none ? 'none' : 'block';
            if (!R.none) {
                fr.style.left = R.x + 'px';
                fr.style.top = R.y + 'px';
                fr.style.width = R.w + 'px';
                fr.style.height = R.h + 'px';
            }
            ck.style.display = (i > 0 && s.skip !== false && steps.length > 1) ? 'block' : 'none';
            cs.textContent = "📸 Олиш";
            busy = false;
            try {
                v.play()?.catch?.(() => { });
            }
            catch { }
        };
        const crop = () => {
            const R = rect(), cw = w.clientWidth, ch = w.clientHeight, vw = v.videoWidth, vh = v.videoHeight;
            const typed = rpCameraGeometry();
            if (typed) {
                const C = typed.cameraCrop(R, cw, ch, vw, vh), c = document.createElement('canvas');
                c.width = C.width;
                c.height = C.height;
                c.getContext('2d').drawImage(v, C.sx, C.sy, C.sw, C.sh, 0, 0, c.width, c.height);
                return c;
            }
            const s = Math.max(cw / vw, ch / vh), ox = (cw - vw * s) / 2, oy = (ch - vh * s) / 2;
            const sx = (R.x - ox) / s, sy = (R.y - oy) / s, sw = R.w / s, sh = R.h / s, k = Math.min(1, 2400 / Math.max(sw, sh));
            const c = document.createElement('canvas');
            c.width = Math.round(sw * k);
            c.height = Math.round(sh * k);
            c.getContext('2d').drawImage(v, Math.max(0, sx), Math.max(0, sy), Math.min(vw, sw), Math.min(vh, sh), 0, 0, c.width, c.height);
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
            cs.textContent = '✔';
            shots.push(new Promise(r => c.toBlob(b => r(new File([b], 'camera-' + Date.now() + '-' + (shots.length + 1) + '.jpg', { type: 'image/jpeg' })), 'image/jpeg', .92)));
            setTimeout(() => { if (i >= steps.length - 1)
                finish();
            else {
                i++;
                show();
            } }, 350);
        };
        cs.addEventListener('pointerdown', snap);
        cs.addEventListener('click', snap);
        ck.onclick = () => finish();
        w.querySelector('#cx').onclick = () => { shots.length = 0; finish(null); };
        w.addEventListener('contextmenu', e => e.preventDefault());
        addEventListener('resize', () => { if (!closed)
            show(); });
        show();
    });
}
window.RPCam = { shoot };
const ONE = [{ t: 'Суратга олинг', r: 0 }];
const stepsFor = (kind, scan) => {
    const typed = rpCameraGeometry();
    if (typed)
        return typed.cameraSteps(kind, scan);
    if (scan)
        return [{ t: 'Ҳужжатни рамкага сиғдиринг', r: 1.5 }];
    if (/паспорт/i.test(kind))
        return [{ t: 'Паспорт: расмли саҳифа', r: 1.42 }, { t: 'Паспорт: кейинги саҳифа (орқа)', r: 1.42 }];
    if (/гувоҳ|права|id/i.test(kind))
        return [{ t: 'Олд томони', r: 1.586 }, { t: 'Орқа томони', r: 1.586 }];
    return ONE;
};
const SIDE = ['олд', 'орқа'];
document.addEventListener('click', async (e) => {
    const t = e.target;
    // 1) ҳужжатлар: олд + орқа
    const btn = t.closest && t.closest('[data-cam]');
    if (btn) {
        e.preventDefault();
        e.stopPropagation();
        const kind = btn.dataset.kind || 'Бошқа', st = stepsFor(kind, false);
        // аудит Б (эга 30.12): камера очилмаса (рухсат йўқ ёки банд) сабаби айтилади ва ёнидаги файл танлаш очилади
        const r = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? await shoot(st) : { err: 1 };
        if (r && r.err) {
            try {
                msg('Камера очилмади: телефон рухсат бермади ёки камера банд. Расмни файлдан танланг.');
            }
            catch { }
            const f = btn.previousElementSibling && btn.previousElementSibling.querySelector('input[type=file]');
            if (f)
                f.click();
            return;
        }
        if (!r || !r.length)
            return;
        for (let k = 0; k < r.length; k++) {
            const kk = st.length > 1 ? `${kind} — ${SIDE[k] || k + 1}` : kind;
            try {
                await upOne({ dataset: { up: btn.dataset.up, kind: kk }, closest: () => null }, r[k]);
            }
            catch (err) {
                console.error(err);
            }
        }
        try {
            render();
        }
        catch { }
        return;
    }
    // 2) қолган capture input'лар (расм, сканер): битта кадр
    if (!(t instanceof HTMLInputElement) || t.type !== 'file' || !t.hasAttribute('capture') || t._cam)
        return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        return;
    e.preventDefault();
    const r = await shoot(t.hasAttribute('data-vscan') ? [{ t: 'Техпаспортни рамкага сиғдиринг', r: 1.58 }] : stepsFor('', t.hasAttribute('data-scan')).slice(0, 1).map(s => t.hasAttribute('data-scan') ? s : { t: 'Суратга олинг', r: 0 }));
    if (r && r.err) {
        t._cam = 1;
        t.click();
        setTimeout(() => { t._cam = 0; }, 500);
        return;
    }
    if (!r || !r.length) {
        t.dispatchEvent(new Event('cancel', { bubbles: true }));
        return;
    } // бекор: саҳифа яна чизилаверсин
    const dt = new DataTransfer();
    dt.items.add(r[0]);
    t.files = dt.files;
    t.dispatchEvent(new Event('change', { bubbles: true }));
}, true);
