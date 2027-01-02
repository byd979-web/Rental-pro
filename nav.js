// v250: юқоридаги «Орқага» тугмалари олиб ташланди, қайтиш фақат шу орқали (акт саҳифалари ҳам).
// «Орқага» тугмаси: телефоннинг орқага тугмаси ва Telegram'нинг ← тугмаси иловадан чиқариб юбормасдан, бир қадам орқага қайтаради.
(() => {
    // Modern controller, with the original legacy path retained below.
    if (window.RPR && !window.RPR.off && window.RPR.navigation) {
        const tgw = window.Telegram && Telegram.WebApp;
        window.RPR.navigation.installNavigation({
            state: () => ({ page, doc, sel, vsel, dsel, asel, actNew, ...(page === 'money' && !classic ? { ledger, ownerFilter } : {}) }),
            restore: o => { ({ page, doc, sel, vsel, dsel } = o); asel = o.asel || ''; actNew = o.actNew || null; if (page === 'money' && !classic) {
                ledger = !!o.ledger;
                ownerFilter = o.ownerFilter || 'all';
            } edit = null; fix = ''; },
            view: () => viewState(), restoreView: v => viewRestore(v), navSame: () => !!window.navSame, editing: () => !!edit,
            cashOpen: () => !!(window.csOpened && csOpened()), closeCash: () => csClose(), closeReport: () => repClose(), closeHandover: () => hoClose(),
            getRender: () => window.render, setRender: r => { window.render = r; }, backButton: tgw && tgw.BackButton
        });
        document.documentElement.dataset.navigation = 'typed';
        return;
    }
    document.documentElement.dataset.navigation = 'legacy';
    const snap = () => JSON.stringify({ page, doc, sel, vsel, dsel, asel, actNew, ...(page === 'money' && !classic ? { ledger, ownerFilter } : {}) });
    const depth = () => page !== 'home' || !!(doc || sel || vsel || dsel || asel || actNew);
    const tgw = window.Telegram && Telegram.WebApp, BB = tgw && tgw.BackButton;
    const ovOpen = () => { const a = document.getElementById('rcp'), b = document.getElementById('repov'); return !!((a && a.classList.contains('on')) || (b && !b.hidden) || document.getElementById('camov') || window.csOpened && csOpened() || !!document.querySelector('#hosh.on')); };
    const ovClose = () => {
        const a = document.getElementById('rcp'), b = document.getElementById('repov'), c = document.getElementById('camov');
        if (c) {
            const x = c.querySelector('#cx');
            x && x.click();
            return;
        }
        if (document.querySelector('#hosh.on')) {
            hoClose();
            return;
        }
        if (b && !b.hidden) {
            try {
                repClose();
            }
            catch {
                b.hidden = true;
            }
            return;
        }
        if (a && a.classList.contains('on')) {
            a.classList.remove('on');
            return;
        }
        if (window.csOpened && csOpened())
            csClose();
    };
    const sync = () => { if (!BB)
        return; try {
        (depth() || ovOpen()) ? BB.show() : BB.hide();
    }
    catch { } };
    const view = () => { try {
        return viewState();
    }
    catch {
        return null;
    } };
    let last = snap(), applying = false, wasOv = false, lastV = view();
    // Браузер ўзи айлантирмасин: жойни ҳар қадам билан ўзимиз сақлаймиз ва қайтарамиз.
    try {
        history.scrollRestoration = 'manual';
    }
    catch { }
    history.replaceState({ s: last }, '');
    let yT = 0;
    addEventListener('scroll', () => { if (yT)
        return; yT = setTimeout(() => { yT = 0; if (history.state && history.state.s === last && snap() === last)
        history.replaceState({ ...history.state, y: Math.round(scrollY) }, ''); }, 200); }, { passive: true });
    // Capture the scroll position and expanded sections before an action changes page state.
    const remember = () => { if (!applying && snap() === last)
        lastV = view(); };
    document.addEventListener('click', remember, true);
    const orig = window.render;
    window.render = function (...a) {
        const y0 = Math.round(scrollY), r = orig.apply(this, a);
        if (!applying) {
            const s = snap();
            if (s !== last && window.navSame) {
                last = s;
                history.replaceState({ s }, '');
            }
            else if (s !== last) {
                if (history.state && history.state.s === last)
                    history.replaceState({ s: last, v: lastV, y: y0 }, '');
                last = s;
                if (document.querySelector('#hosh') && history.state && history.state.ov)
                    history.replaceState({ s }, '');
                else
                    history.pushState({ s }, '');
            }
        }
        lastV = view();
        sync();
        return r;
    };
    let own = false; // ойна ўзи ёпилганда очилган таҳрирлаш формаси йўқолмасин (v322)
    addEventListener('popstate', e => {
        if (own) {
            own = false;
            if (edit && e.state && e.state.s === last) {
                sync();
                return;
            }
        }
        if (ovOpen()) {
            ovClose();
            sync();
            return;
        }
        const s = e.state && e.state.s;
        if (!s)
            return;
        const o = JSON.parse(s);
        applying = true;
        try {
            ({ page, doc, sel, vsel, dsel } = o);
            asel = o.asel || '';
            actNew = o.actNew || null;
            if (page === 'money' && !classic) {
                ledger = !!o.ledger;
                ownerFilter = o.ownerFilter || 'all';
            }
            edit = null;
            fix = '';
            last = s;
            viewRestore(e.state.v);
            window.render();
        }
        finally {
            applying = false;
        }
        scrollTo(0, e.state.y || 0);
        sync();
    });
    new MutationObserver(() => {
        const now = ovOpen();
        if (now && !wasOv)
            history.pushState({ ov: 1 }, '');
        else if (!now && wasOv && history.state && history.state.ov) {
            own = true;
            history.back();
        }
        wasOv = now;
        sync();
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    if (BB)
        BB.onClick(() => { history.back(); });
    sync();
})();
