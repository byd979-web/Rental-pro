// Rental Pro — PIN қулф (шу қурилмада). Илова очилганда ва 60 сонияга ёпиқ турганда сўралади.
// Эслатма: бу қурилмадаги қулф, маълумот шифрланмайди.
const K = 'rp-pin', KT = 'rp-pin-tries';
const enc = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode('rp|' + s)).then(b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''));
const has = () => !!localStorage.getItem(K);
let hiddenAt = 0, el = null, mode = '', buf = '', first = '';
const hf = () => null; // тебраниш ўчирилган (15.12)
function paint(msg, bad) {
    el.querySelector('.lk-dots').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < buf.length ? 'on' : ''}"></i>`).join('');
    el.querySelector('.lk-msg').textContent = msg || '';
    el.querySelector('.lk-msg').className = 'lk-msg' + (bad ? ' bad' : '');
}
function build() {
    if (el)
        return;
    el = document.createElement('div');
    el.id = 'lock';
    el.hidden = true;
    el.innerHTML = '<div class="lk-card"><div class="lk-logo">R</div><b class="lk-title"></b><div class="lk-dots"></div><div class="lk-msg"></div><div class="lk-pad">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}">${k}</button>`).join('') + '</div><button type="button" class="lk-cancel" hidden>Бекор қилиш</button></div>';
    document.body.append(el);
    el.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b)
            return;
        if (b.classList.contains('lk-cancel')) {
            close();
            return;
        }
        const k = b.dataset.k;
        if (k == null)
            return;
        try {
            hf() && hf().selectionChanged();
        }
        catch { }
        if (k === '⌫')
            buf = buf.slice(0, -1);
        else if (buf.length < 4)
            buf += k;
        paint('');
        if (buf.length === 4)
            setTimeout(done, 120);
    });
}
function open(m) {
    build();
    mode = m;
    buf = '';
    first = '';
    el.hidden = false;
    document.documentElement.classList.add('locked');
    el.querySelector('.lk-title').textContent = m === 'unlock' ? 'PIN киритинг' : 'Янги PIN (4 рақам)';
    el.querySelector('.lk-cancel').hidden = m === 'unlock';
    paint('');
}
function close() { if (el)
    el.hidden = true; document.documentElement.classList.remove('locked'); buf = ''; }
async function done() {
    if (mode === 'unlock') {
        const tries = +localStorage.getItem(KT + '-n') || 0, until = +localStorage.getItem(KT) || 0;
        if (Date.now() < until) {
            buf = '';
            paint('Кутинг: ' + Math.ceil((until - Date.now()) / 1000) + ' сония', true);
            return;
        }
        if (await enc(buf) === localStorage.getItem(K)) {
            localStorage.removeItem(KT + '-n');
            localStorage.removeItem(KT);
            close();
            try {
                hf() && hf().notificationOccurred('success');
            }
            catch { }
            ;
            return;
        }
        const n = tries + 1;
        localStorage.setItem(KT + '-n', n);
        if (n % 5 === 0)
            localStorage.setItem(KT, (Date.now() + 30000 * (n / 5)));
        try {
            hf() && hf().notificationOccurred('error');
        }
        catch { }
        ;
        el.querySelector('.lk-card').classList.remove('shake');
        void el.offsetWidth;
        el.querySelector('.lk-card').classList.add('shake');
        buf = '';
        paint('PIN нотўғри', true);
        return;
    }
    if (mode === 'set') {
        first = buf;
        buf = '';
        mode = 'confirm';
        el.querySelector('.lk-title').textContent = 'PIN' + 'ни такрорланг';
        paint('');
        return;
    }
    if (mode === 'confirm') {
        if (buf !== first) {
            buf = '';
            first = '';
            mode = 'set';
            el.querySelector('.lk-title').textContent = 'Янги PIN (4 рақам)';
            paint('Бир хил эмас, қайта киритинг', true);
            return;
        }
        localStorage.setItem(K, await enc(buf));
        close();
        document.dispatchEvent(new Event('rp-pin-changed'));
    }
}
function lockIfNeeded() { if (has() && document.documentElement.classList.contains('authed'))
    open('unlock'); }
document.addEventListener('rp-authed', lockIfNeeded, { once: true });
if (document.documentElement.classList.contains('authed'))
    lockIfNeeded();
document.addEventListener('visibilitychange', () => { if (document.hidden)
    hiddenAt = Date.now();
else if (has() && hiddenAt && Date.now() - hiddenAt > 60000)
    lockIfNeeded(); });
document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pin]');
    if (!b)
        return;
    if (b.dataset.pin === 'set')
        open('set');
    if (b.dataset.pin === 'off') {
        if (!has())
            return;
        if (confirm('PIN қулфни ўчирасизми?')) {
            localStorage.removeItem(K);
            document.dispatchEvent(new Event('rp-pin-changed'));
        }
    }
});
export const pinOn = has;
