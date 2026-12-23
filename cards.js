// v310: машина ва ҳайдовчи карточкалари (неон, радар, айланиш, ўзи кичрайиш), рангли тўр ва тангалар.
// Фақат кўриниш: ҳамма рақам илованинг ўз функцияларидан (fineNow, dleft, rdebt, drvBal) олинади, базага ёзмайди.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild };
  const app = document.getElementById('app'), still = () => rpReduce(), E = 'cubic-bezier(.2,.85,.25,1)';
  const LAMP = { "01B497GD": [[50.5, 48, 21, -12], [2.5, 42, 6, -60]], "01A188UB": [[41, 45.5, 20, -12], [3.5, 42.5, 7, 30]], "01Y358ED": [[47, 41.5, 15, -16], [46, 60, 9, -20], [2, 42, 6, -60]], "01A332QC": [[43, 42.5, 15, -18], [7, 43, 8, 10]], "01Z056QY": [[47, 45.5, 21, -14], [2.5, 42, 6, -60]], "01V260ED": [[38, 44.5, 18, -14], [2, 46, 5, 20]], "01B509GD": [[44.5, 46.5, 18, -13], [3.5, 47, 6, 20]], "01E808RB": [[42.5, 43.5, 16, -14], [7.5, 43.5, 8, 20]], "01T008PB": [[43.5, 46.5, 14, -22], [7, 47.5, 7, 25]], "01X738FD": [[44.5, 46.5, 18, -13], [3.5, 47, 6, 20]], "01X821FD": [[43, 49, 16, -14], [3, 51, 6, -50]], "01Y285ED": [[46, 43.5, 17, -14], [46, 61, 9, -20], [2.5, 44, 5, -55]], "01Y889KC": [[46, 43.5, 17, -14], [46, 60, 9, -20], [2.5, 44, 5, -55]] };
  const lamps = v => LAMP[String(v?.plate || '').replace(/\s/g, '')] || [];
  const DN = { insuranceUntil: 'Суғурта', liabilityUntil: 'Жавобгарлик', proxyUntil: 'Ишончнома', inspectionUntil: 'Техкўрик', licenseUntil: 'Гувоҳнома', passportUntil: 'Паспорт', fine: 'Жарима', rent: 'Тўлов' };
  const SH = '<path d="M12 2l8 3v6c0 5.2-3.3 9-8 11-4.7-2-8-5.8-8-11V5z" fill="currentColor"/>', DC = '<path d="M5 2h10l5 5v15H5z" fill="currentColor"/>';
  const I = { insuranceUntil: SH, liabilityUntil: '<g fill="currentColor"><circle cx="12" cy="8" r="4.6"/><path d="M3 21c.600-5 4-7 9-7s8.4 2 9 7z"/></g>', proxyUntil: DC, licenseUntil: DC, passportUntil: DC, inspectionUntil: '<path d="M20.5 6.5a5.5 5.5 0 0 1-7.3 6.2L6 20a2.5 2.5 0 0 1-3.5-3.5l7.3-7.2A5.5 5.5 0 0 1 16 2l-3 3 .700 3.3L17 9z" fill="currentColor"/>', fine: '<path fill-rule="evenodd" d="M5 2h14v20l-3.5-2.2L12 22l-3.5-2.2L5 22zM10.8 6h2.4v7h-2.4zM10.8 15h2.4v2.4h-2.4z" fill="currentColor"/>', rent: '<path d="M12 3L2 11.5h3V21h5v-6h4v6h5v-9.5h3z" fill="currentColor"/>' };
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`, dmy = d => String(d || '').split('-').reverse().join('.');
  const lv = n => n < 0 ? 'x' : n < 7 ? 'r' : n < 15 ? 'o' : 'y', left = n => n < 0 ? `${-n} кун ўтди` : n ? `${n} кун қолди` : 'Бугун тугайди';
  const S = { grid: true }; try { S.grid = localStorage.getItem('rp-grid') !== '0' } catch { }

  /* ---------- эслатмалар: жарима ва ҳужжат муддатлари, шошилинчи биринчи ---------- */
  const fineIs = L => L.filter(x => !x.void && !x.paid).map(x => { const f = fineNow(x), n = f.last ? dleft(f.last) : 30 - f.day; return { k: 'fine', n, pay: f.pay, pct: f.pct, base: f.base, day: f.day, last: f.last, id: x.id, s: f.pct === 50 ? (n <= 3 ? 'h' : 'y') : f.pct === 70 ? 'l' : 'x' } });
  const docIs = (o, K) => K.filter(k => o[k]).map(k => ({ k, n: dleft(o[k]), last: o[k], doc: 1 })).filter(x => x.n <= 30).map(x => ({ ...x, s: lv(x.n) }));
  const srt = a => a.sort((x, y) => x.n - y.n);
  const carIs = v => srt([...docIs(v, ['insuranceUntil', 'liabilityUntil', 'proxyUntil', 'inspectionUntil']), ...fineIs(list('fines').filter(x => x.vehicle === v.id))]);
  const drvIs = d => srt([...docIs(d, ['licenseUntil', 'passportUntil']), ...fineIs(drvBal(d).Fi)]);
  const cls = m => m ? (m.doc ? 'd-' : 's-') + m.s : 's-g';
  const rentOf = v => list('rentals').find(r => r.vehicle === v.id && r.from <= today && ropen(r));

  const ring = (m, max) => `<span class="rg"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="${m.n < 0 ? '3 5' : Math.max(3, Math.min(100, m.n / max * 100)) + ' 100'}"/></svg><i style="font-style:normal;position:relative">${m.n < 0 ? '!' : m.n}</i></span>`, mx = m => m.k === 'fine' ? 15 : 30;
  const q = a => { const m = a[0], v = a[1]; return m ? `<span class="fxq">${ring(m, mx(m))}<span>${DN[m.k]}<strong>${m.n < 0 ? 'Муддати ўтган' : m.n ? 'кун қолди' : 'бугун'}</strong>${v ? `<u>${DN[v.k]}: ${v.n < 0 ? 'ўтган' : v.n + ' кун'}</u>` : ''}</span></span>` : '' };

  /* ---------- неон ва радар: ҳужжат муддати ва тўланмаган жарима ---------- */
  // Рамка ҳужжатники (15 кун ва кам), ёзув 3 кун қолганда ёки муддати ўтганда, радар жариманики. Учаласи бирга ҳам чиқиши мумкин.
  const NEAR = 15, SIGN = 3;
  const docsOf = a => a.filter(x => x.doc && x.n <= NEAR), fineOf = a => a.find(x => !x.doc);
  const nlv = n => n <= SIGN ? 'r' : n < 7 ? 'o' : 'y';
  const nt = n => n ? n + ' кун' : 'бугун';
  const frame = a => { const d = docsOf(a)[0]; return d ? `<span class="nf n-${nlv(d.n)}" aria-hidden="true"><i></i><i></i></span>` : '' };
  const sign = a => { const L = docsOf(a).filter(x => x.n <= SIGN); return L.length ? `<span class="ns"><span class="nst">${L.slice(0, 2).map(x => `<strong>${DN[x.k]}${x.n < 0 ? ' тугаган' : ': ' + nt(x.n)}</strong>`).join('')}</span></span>` : '' };
  const RADAR = '<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M31 27h5v25h-5z" fill="#8d9aa3"/><path d="M26 49h15v3H26z" fill="#5d6a73"/><rect x="9" y="7" width="35" height="21" rx="4" fill="#eef2f4"/><path d="M9 11a4 4 0 0 1 4-4h27a4 4 0 0 1 4 4v2H9z" fill="#c3ccd2"/><rect x="5" y="4" width="42" height="4" rx="2" fill="#5d6a73"/><circle cx="18" cy="18.5" r="7" fill="#1b2328"/><circle cx="18" cy="18.5" r="4" fill="#5b0a10"/><path d="M29 16h11M29 20h11M29 24h7" stroke="#8d9aa3" stroke-width="2"/></svg>';
  const radar = a => fineOf(a) ? `<span class="nr" role="img" aria-label="Тўланмаган жарима бор">${RADAR}<i class="led"></i></span><span class="nb" aria-hidden="true"></span>` : '';
  // Лазер камера кўзидан нишонга (машинанинг олди) боради: узунлиги ва бурчаги ўлчаб қўйилади
  function aim(box, X, Y) {
    const r = box.querySelector(':scope>.nr'), b = box.querySelector(':scope>.nb'); if (!r || !b || !r.offsetWidth) return;
    const k = r.offsetWidth / 48, x = r.offsetLeft + (box.matches('.dhero-r') ? 30 : 18) * k, y = r.offsetTop + 18.5 * k;
    b.style.cssText = `left:${x}px;top:${y}px;width:${Math.hypot(X - x, Y - y).toFixed(1)}px;--a:${(Math.atan2(Y - y, X - x) * 180 / Math.PI).toFixed(2)}deg`;
  }
  const at = (box, e, fx, fy) => { const a = box.getBoundingClientRect(), b = e.getBoundingClientRect(); return [b.left - a.left - box.clientLeft + b.width * fx, b.top - a.top - box.clientTop + b.height * fy] };
  // Экрандан чиққан карточка милтилламайди: телефон бекорга ишламасин
  const seen = new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('noff', !x.isIntersecting)), { rootMargin: '40px' });
  const watch = e => { if (e.querySelector('.nf,.nr,.ns')) seen.observe(e) };

  // Фон ранги жариманики: ҳужжатни неон рамка айтади
  const tint = a => fineOf(a) || a[0];

  /* ---------- машина ва ҳайдовчи карточкаси ---------- */
  let blinkId = '';
  function hero(h, k) {
    const id = h.dataset.cid, o = D[k === 'v' ? 'vehicles' : 'drivers'][id]; if (!o) return;
    const a = k === 'v' ? carIs({ ...o, id }) : drvIs({ ...o, id });
    if (h.dataset.fx) return; h.dataset.fx = '1'; h.classList.add('fxc', cls(tint(a)), 'fxin'); if (a[0]) h.append(el(q(a))); for (const t of [frame(a), sign(a)]) if (t) h.append(el(t)); if (fineOf(a)) { const t = document.createElement('template'); t.innerHTML = radar(a); h.append(t.content) } watch(h);
    back(h, k, { ...o, id }, a);
    if (k === 'v') lamp(h, { ...o, id }); else { const w = h.querySelector('.dhero-r'), c = w?.querySelector('.dpic-v'), n = h.querySelector(':scope>.nr'); if (n && w) { w.classList.add('nrw'); w.append(n, h.querySelector(':scope>.nb')) } const f = () => c && w.isConnected && !h.classList.contains('mv') && aim(w, ...at(w, c, .16, .56)); requestAnimationFrame(f); setTimeout(f, 400); c?.addEventListener('load', f, { once: true }) }
  }
  function lamp(h, v) { const im = h.querySelector('.cv-img'), L = lamps(v); if (!im || im.tagName !== 'IMG') return; const o = el(`<span class="fxl">${L.map(([x, y, w, r]) => `<i class="L" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg"></i><i class="F" style="left:${x}%;top:${y}%;width:${w * 2.7}%"></i>`).join('')}</span>`); h.append(o);
    const put = () => { if (!im.naturalWidth || !im.offsetWidth) return; const w = im.offsetWidth, hh = im.offsetHeight, s = Math.min(w / im.naturalWidth, hh / im.naturalHeight), W = im.naturalWidth * s, H = im.naturalHeight * s; o.style.cssText = `left:${im.offsetLeft + (w - W) / 2}px;top:${im.offsetTop + (hh - H) / 2}px;width:${W}px;height:${H}px`; const [lx, ly] = L[0] || [45, 46]; aim(h, im.offsetLeft + (w - W) / 2 + W * lx / 100, im.offsetTop + (hh - H) / 2 + H * (ly + 14) / 100) };
    im.complete && im.naturalWidth ? put() : im.addEventListener('load', put, { once: true }); requestAnimationFrame(put); setTimeout(put, 350);
    if (blinkId !== v.id && vsel === v.id && !still()) { blinkId = v.id; o.classList.add('bl'); buzz(15) } }

  /* ---------- машиналар ва квартиралар тўри ---------- */
  let openV = '', fresh = '';
  const SC = u => `<svg class="sc" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fg${u}" x2="0" y2="1"><stop stop-color="var(--c1)"/><stop offset="1" stop-color="var(--c2)"/></linearGradient></defs><rect width="360" height="200" fill="url(#fg${u})"/><g fill="var(--c4)"><path d="M70-10h26l74 170H30z" opacity=".16"/><path d="M176-10h26l72 170H112z" opacity=".22"/><path d="M286-10h26l66 170H212z" opacity=".16"/></g><path d="M0 146h360v54H0z" fill="var(--c1)"/><ellipse cx="190" cy="168" rx="180" ry="27" fill="var(--c2)"/><ellipse cx="190" cy="164" rx="164" ry="22" fill="var(--c3)" opacity=".55"/><ellipse cx="190" cy="164" rx="164" ry="22" fill="none" stroke="var(--c4)" stroke-width="2"/><g stroke="var(--c4)" stroke-width="4" stroke-linecap="round"><path d="M72 4h22M178 4h22M288 4h22"/></g></svg>`;
  const tring = (m, sub) => `<span class="q">${ring(m, mx(m))}<span>${DN[m.k]}<b>${sub}</b></span></span>`;
  const face = d => { const p = d && dPicI(d); return p ? `<img alt="" src="${esc(p.src)}">` : esc(String(d?.name || '?').split(' ').map(x => x[0]).slice(0, 2).join('')) };
  const bdg = v => v ? `<span class="b2" style="background:${{ y: '#ffc62e', o: '#ff9a3d' }[v.s] || '#ff3b45'};color:${/[yo]/.test(v.s) ? '#2b1d00' : '#fff'}" aria-label="${DN[v.k]}: ${left(v.n)}">${ic(v.k)}${v.n < 0 ? '!' : v.n}</span>` : '';
  function tile(v) {
    const a = carIs(v), m = a[0], r = rentOf(v), d = r && D.drivers[r.driver] && { ...D.drivers[r.driver], id: r.driver }, on = openV === v.id, L = lamps(v), p = vPicI(v.id);
    return `<article class="t ${cls(tint(a))}${fineOf(a) ? ' hr' : ''}${r ? '' : ' nd'}${on ? ' on' : ''}" data-i="${esc(v.id)}">${SC(v.id)}<button type="button" class="h" data-fxt="${esc(v.id)}" aria-expanded="${on}">${m ? tring(m, m.n < 0 ? 'Тугаган' : a[1] || fineOf(a) ? 'кун' : 'кун қолди') : `<span class="ok">${esc(r ? 'Ижарада' : v.status || 'Бўш')}</span>`}${bdg(a[0]?.doc && fineOf(a) || a[1])}<span class="cr">${p ? `<img alt="" src="${esc(p.src)}">` : ''}${L.map(([x, y, w, q]) => `<i class="L" style="left:${x}%;top:${y}%;width:${w}%;--r:${q}deg"></i><i class="F" style="left:${x}%;top:${y}%;width:${w * 2.7}%"></i>`).join('')}</span><span class="nm">${esc(v.name)}${plateH(v.plate)}</span><span class="cl">Ёпиш</span></button>${on ? '' : sign(a)}${d ? `<button type="button" class="dv" data-dopen="${esc(d.id)}" aria-label="Ҳайдовчи: ${esc(d.name)}"><span class="av">${face(d)}</span><b>${esc(d.name)}<small>${dmy(r.from)} дан</small></b></button>` : ''}<div class="fo"><div>${on ? more(v, a, r) : ''}</div></div>${frame(a)}${radar(a)}</article>`;
  }
  function more(v, a, r) {
    let j = 0; const w = () => `style="--i:${j++}`, TX = { y: '#7a4b00', o: '#a33e00' }, debt = r ? rdebt(r) : 0;
    return a.map(x => x.k === 'fine'
      ? `<div class="fi k" ${w()};--b:${x.s === 'y' ? '#7a4b00' : '#b80009'}"><div class="hd">${ic('fine')}Жарима, ${left(x.n)}</div><strong>${num(x.pay)} сўм</strong><small>Жарима ${num(x.base)}, ҳозир ${x.pct}% тўланади.${x.last ? ' ' + dmy(x.last) + ' гача.' : ''}</small><div class="tl">${Array.from({ length: 15 }, (_, z) => `<i class="${z < 15 - x.n ? 'u' : ''}"></i>`).join('')}</div><div class="ac one"><button type="button" data-fxf="${esc(v.id)}">Ким тўлаганини белгилаш ›</button></div></div>`
      : `<div class="fi k" ${w()};--b:${TX[x.s] || '#b80009'}"><div class="hd">${ic(x.k)}${DN[x.k]}</div><strong>${x.n < 0 ? -x.n + ' кун олдин тугаган' : left(x.n)}</strong><small>${dmy(x.last)} ${x.n < 0 ? 'да муддати ўтган' : 'гача амал қилади'}</small><div class="mt"><i style="width:${x.n < 0 ? 0 : Math.max(4, x.n / 30 * 100)}%"></i></div><div class="ac one"><button type="button" data-edit="vehicles:${esc(v.id)}">Янги санани ёзиш ›</button></div></div>`).join('')
      + (r ? [['Қарзи', debt ? num(debt) + ' сўм' : 'Йўқ'], ['Кунига', num(+r.daily || 0) + ' сўм']] : [['Кунига', num(+v.price || 0) + ' сўм']]).map(([p, q]) => `<div class="ro k" ${w()}"><span>${p}</span><b>${q}</b></div>`).join('')
      + `<div class="go k" ${w()}">${r ? `<button type="button" data-goform="vehicles:carpay:${esc(r.id)}">Пул олиш</button>` : `<button type="button" data-goform="vehicles:rentals:${esc(v.id)}">Ижарага бериш</button>`}<button type="button" data-goform="vehicles:carex:${esc(v.id)}">Харажат</button><button type="button" class="w" data-vopen="${esc(v.id)}">Машина карточкаси ›</button></div>`;
  }
  const sw = () => el(`<div class="fxsw" role="group" aria-label="Кўриниш"><button type="button" data-fxg="1" aria-pressed="${S.grid}">Рангли тўр</button><button type="button" data-fxg="0" aria-pressed="${!S.grid}">Ҳозирги рўйхат</button></div>`);
  function grids() {
    if (page === 'vehicles' && !vsel && !dsel && !actNew && !doc && !asel) {
      const row = app.querySelector('.rp-listing'); if (!row || app.querySelector('.fxsw')) return;
      const slide = app.querySelector('.fleet'), box = slide?.closest('.k1sw') || slide, cardE = row.closest('section,.c,.card') || row.parentElement;
      const g = el('<div class="fxg"></div>'), V = (CARF || []).map(id => D.vehicles[id] && { ...D.vehicles[id], id }).filter(Boolean).map(v => ({ v, n: carIs(v)[0]?.n ?? 999 })).sort((a, b) => a.n - b.n);
      const an = fresh !== 'v'; fresh = 'v'; g.innerHTML = V.map(x => tile(x.v)).join(''); if (!an) g.querySelectorAll('.on').forEach(e => e.classList.add('nk'));
      (box || cardE).before(sw()); (box || cardE).before(g); if (S.grid) { box?.classList.add('fxoff'); box?.nextElementSibling?.matches('.k1dots') && box.nextElementSibling.classList.add('fxoff'); cardE.classList.add('fxoff') } else g.classList.add('fxoff'); aims(); g.querySelectorAll('.cr img').forEach(i => i.complete || i.addEventListener('load', () => aims(), { once: true }));
      if (an && S.grid && !still()) [...g.children].slice(0, 6).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(40px) scale(.93)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 55, easing: E, fill: 'backwards' }));
    } else { fresh = '' }
  }
  // Плитка эски жойидан янгисига силлиқ кўчади
  const move = fn => { const g = app.querySelector('.fxg'), T = [...g.children], pic = '.cr,.rm', rq = e => [e.getBoundingClientRect(), e.querySelector(pic)?.getBoundingClientRect()], a = T.map(rq), ids = T.map(e => e.dataset.i); fn(); if (still()) return; const N = [...g.children]; N.forEach(e => { const i = ids.indexOf(e.dataset.i); if (i < 0) return; const b = rq(e), [r, c] = a[i], dx = r.left - b[0].left, dy = r.top - b[0].top, o = { duration: 520, easing: E };
    if (Math.abs(r.width - b[0].width) > 2) { const d = b[0].width - r.width, L = Math.max(0, dx); e.animate([{ clipPath: `inset(0 ${Math.max(0, d - L)}px 0 ${L}px round 22px)`, transform: `translateY(${dy}px)` }, { clipPath: 'inset(0 0 0 0 round 22px)', transform: 'none' }], o); if (c?.width && b[1]?.width) e.querySelector(pic).animate([{ transformOrigin: '0 0', transform: `translate(${c.left - b[1].left}px,${c.top - r.top - (b[1].top - b[0].top)}px) scale(${c.width / b[1].width})` }, { transformOrigin: '0 0', transform: 'none' }], { ...o, duration: 620 }) }
    else if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], o) }) };
  const show = e => { const r = e.getBoundingClientRect(), h = innerHeight - 96, y = r.height > h - 10 || r.top < 10 ? r.top - 10 : r.bottom > h ? r.bottom - h : 0; if (y) scrollTo({ top: scrollY + y, behavior: still() ? 'auto' : 'smooth' }) };
  function toggle(id) {
    const g = app.querySelector('.fxg'), was = openV, now = was === id ? '' : id; openV = now;
    move(() => [was, id].filter((x, i, A) => x && A.indexOf(x) === i).forEach(x => { const e = [...g.children].find(e => e.dataset.i === x); if (e) e.replaceWith(el(tile({ ...D.vehicles[x], id: x }))) })); aims();
    if (now) { const e = [...g.children].find(e => e.dataset.i === now); e.classList.add('op', 'fl'); setTimeout(() => e.classList.remove('fl', 'op'), 1200); buzz(12); setTimeout(() => e.isConnected && show(e), 380) }
  }
  const aims = () => $$('.fxg .t').forEach(t => { const c = t.querySelector('.cr'), v = D.vehicles[t.dataset.i], [x, y] = lamps(v)[0] || [45, 46]; if (c) aim(t, ...at(t, c, x / 100, (y + 14) / 100)); watch(t) });

  /* ---------- илова экранни чизгандан кейин ---------- */
  const byId = (t, id) => D[t]?.[id] && { ...D[t][id], id }, buzz = p => { try { navigator.vibrate?.(p) } catch { } };
  const tap = a => { const b = document.createElement('button'); b.type = 'button'; b.hidden = true; Object.assign(b.dataset, a); app.append(b); b.click(); b.remove() };
  const payRent = o => { const L = list('rentals').filter(r => !r.void && (o.drv ? r.driver === o.drv : r.vehicle === o.car)); return L.find(r => r.from <= today && ropen(r)) || (o.drv ? L.find(r => rdebt(r) > 0) : null) };
  let busy = false; const decorate = () => { if (busy || !ready) return; busy = true; try { $$('.cv-hero:not([data-fx])').forEach(h => hero(h, 'v')); $$('.dhero:not([data-fx])').forEach(h => hero(h, 'd')); if (!vsel) blinkId = ''; if (turned !== 'v' + vsel && turned !== 'd' + dsel) turned = ''; grids(); soundRow(); bar2() } catch (e) { console.error(e) } busy = false };
  const base = window.render; window.render = function (...a) { const r = base.apply(this, a); decorate(); return r };
  let dT = 0; new MutationObserver(() => { if (dT) return; dT = requestAnimationFrame(() => { dT = 0; if ($$('.cv-hero:not([data-fx]),.dhero:not([data-fx])').length) decorate() }) }).observe(document.body, { childList: true, subtree: true });
  addEventListener('click', e => { const b = e.target.closest?.('[data-fxt],[data-fxg],[data-fxf]'); if (!b) return; const x = b.dataset; e.stopPropagation();
    if (x.fxt) return toggle(x.fxt);
    if (x.fxg) { S.grid = x.fxg === '1'; try { localStorage.setItem('rp-grid', x.fxg) } catch { } const y = scrollY; render(); return scrollTo(0, y) }
    if (x.fxf) { tap({ vopen: x.fxf }); setTimeout(() => { const f = document.getElementById('cvfines'); if (!f) return; let d = f.closest('details'); while (d) { d.open = true; d = d.parentElement?.closest('details') } if (f.matches('details')) f.open = true; const t = document.querySelector('[data-openf="cvfines"],[data-scroll="cvfines"]'); scrollTo({ top: scrollY + f.getBoundingClientRect().top - 20, behavior: 'smooth' }) }, 500) } }, true);

  /* ---------- олтин тангалар: пул ҳақиқатан сақлангандан кейин бир марта ---------- */
  let sndOn = true; try { sndOn = localStorage.getItem('rp-snd') !== '0' } catch { }
  let CS = null, coinA = null;
  // Битта танга олдиндан чизилади, кейин фақат нусхаси сурилади: 46 та танга битта канвасда
  const sprite = () => { if (CS) return CS; const c = CS = document.createElement('canvas'), n = c.width = c.height = 72, g = c.getContext('2d'), R = n / 2, G = g.createLinearGradient(8, 4, 60, 70); G.addColorStop(0, '#fff3b0'); G.addColorStop(.35, '#ffcf3a'); G.addColorStop(.7, '#e09a00'); G.addColorStop(1, '#ffdf70'); g.fillStyle = '#a86a00'; g.beginPath(); g.arc(R, R, 35, 0, 7); g.fill(); g.fillStyle = G; g.beginPath(); g.arc(R, R, 32.5, 0, 7); g.fill(); g.strokeStyle = '#b87900'; g.lineWidth = 2.5; g.beginPath(); g.arc(R, R, 25, 0, 7); g.stroke(); g.fillStyle = '#9a6200'; g.font = '800 30px "Golos Text",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', R, R + 2); return c };
  function coins(sum) {
    if (sndOn) try { (coinA ||= new Audio('snd/tanga.mp3')).currentTime = 0; coinA.play().catch(() => { }) } catch { }
    buzz([12, 40, 12]); fxSay('+' + num(sum) + ' сўм'); if (still()) return;
    document.getElementById('fxk')?.remove(); const c = document.createElement('canvas'); c.id = 'fxk'; c.setAttribute('aria-hidden', 'true'); const W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1), s = sprite(), g = c.getContext('2d'); c.width = W * k; c.height = H * k; document.body.append(c); g.scale(k, k);
    const P = Array.from({ length: 46 }, () => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.1, v = 420 + Math.random() * 620; return { x: W / 2, y: H * .52, vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v, r: 11 + Math.random() * 8, a: Math.random() * 6, w: 5 + Math.random() * 9, t: Math.random() * .12, b: 0 } }), F = H - 12; let l = 0, T = 0;
    const go = t => { if (!c.isConnected) return; const d = l ? Math.min(.034, (t - l) / 1000) : 0; l = t; T += d; g.clearRect(0, 0, W, H); g.globalAlpha = T > 1.9 ? Math.max(0, 1 - (T - 1.9) / .45) : 1;
      for (const p of P) { if (T < p.t) continue; p.vy += 1500 * d; p.x += p.vx * d; p.y += p.vy * d; p.a += p.w * d; if (p.y > F - p.r && p.vy > 0) { p.y = F - p.r; p.vy *= -.42; p.vx *= .7; p.w *= .6 } const e = Math.max(.12, Math.abs(Math.cos(p.a))); g.drawImage(s, p.x - p.r * e, p.y - p.r, p.r * 2 * e, p.r * 2) }
      T < 2.35 ? requestAnimationFrame(go) : c.remove() }; requestAnimationFrame(go)
  }
  let sT; const fxSay = t => { const e = document.getElementById('fxt') || document.body.appendChild(el('<div id="fxt" role="status"></div>')); e.textContent = t; e.className = 'u'; clearTimeout(sT); sT = setTimeout(() => e.className = '', 2200) };
  // Янги кирим базага ёзилгандан кейин: таҳрир ва бекор қилишда чиқмайди. Квартира тўлови ҳам шу ердан ўтади
  for (const n of ['save', 'saveNew']) { const f = window[n]; window[n] = async function (t, id, v, ...r) { const fresh = t === 'ops' && v?.kind === 'in' && !v.void && !D.ops[id], x = await f.call(this, t, id, v, ...r); if (fresh) setTimeout(() => v.usd && v.contract ? (coins(v.amount), fxSay('+$' + num(v.usd))) : coins(v.amount), 60); return x } }
  addEventListener('click', e => { const b = e.target.closest?.('[data-fxsnd]'); if (!b) return; e.stopPropagation(); sndOn = !sndOn; try { localStorage.setItem('rp-snd', sndOn ? '1' : '0') } catch { } b.setAttribute('aria-pressed', sndOn) }, true);
  const soundRow = () => { if (page === 'menu' && !app.querySelector('.fxset')) app.querySelector('h1')?.after(el(`<div class="fxset"><button type="button" data-fxsnd aria-pressed="${sndOn}"><span>Танга овози<small>Пул ёзилганда</small></span><i></i></button></div>`)) };

  /* ---------- карточка айланади: олдида расм, орқасида маълумот ---------- */
  let turned = '';
  const TURN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const roMode = () => document.documentElement.classList.contains('ro');
  const cell = (l, v) => `<div class="bi"><span>${l}</span><strong>${v}</strong></div>`;
  // Муддати яқин ҳужжат тугма: босилса янги сана ёзилади. Қолгани фақат маълумот, босилса карточка айланади
  const docCell = (k, t, v) => { const n = v[k] ? dleft(v[k]) : null, near = n !== null && n <= NEAR, b = near && !roMode(), g = b ? 'button' : 'div'; return `<${g} class="bi ${near ? n <= SIGN ? 'r' : 'o' : ''}"${b ? ` type="button" data-edit="${t}:${esc(v.id)}"` : ''}><span>${DN[k]}</span><strong>${n === null ? '—' : n < 0 ? 'Тугаган' : n ? n + ' кун' : 'Бугун'}${b ? ' ›' : ''}</strong></${g}>` };
  function carBack(h, v) {
    const box = (h.closest('.cv') || app).querySelector('.cv-tiles'), T = box ? [...box.children].map(t => `<div class="bi">${t.innerHTML}</div>`).join('') : ''; box?.classList.add('fxoff');
    return [T + ['insuranceUntil', 'liabilityUntil', 'proxyUntil', 'inspectionUntil'].map(k => docCell(k, 'vehicles', v)).join(''), [ownerShort(v) && 'Эгаси: ' + ownerShort(v), v.color, v.year && v.year + ' йил']];
  }
  function drvBack(h, d) {
    const b = drvBal(d), r = b.R.find(ropen), n = dDays(b);
    return [cell(b.bal < 0 ? 'Қарзи' : 'Ортиқча', num(Math.abs(b.bal))) + cell('Қарз куни', n ? n + ' кун' : '—') + cell('Кунига', r && r.daily ? num(rdaily(r)) : '—') + cell('Залог', r && depLbl(r) || '—') + ['licenseUntil', 'passportUntil'].map(k => docCell(k, 'drivers', d)).join(''), []];
  }
  function back(h, k, o, a) {
    const F = a.filter(x => !x.doc), f = F[0], fineTxt = f && (F.length > 1 ? `Жарима ${F.length} та, ${num(F.reduce((s, x) => s + x.pay, 0))} сўм, энг яқини ${left(f.n)} ›` : `Жарима ${num(f.pay)} сўм, ${left(f.n)} ›`), last = h.querySelector('.lastby')?.textContent.trim(), [cells, info] = k === 'v' ? carBack(h, o) : drvBack(h, o);
    const b = el(`<div class="fxbk"><div class="bg">${cells}</div>${f && k === 'v' ? `<button type="button" class="bf" data-fxf="${esc(o.id)}">${fineTxt}</button>` : ''}<p>${esc([...info, last].filter(Boolean).join(' · '))}</p></div>`), docs = k === 'd' && h.querySelector(':scope>.dh-docs');
    if (docs) b.querySelector('.bg').after(docs);
    h.append(b, el(`<button type="button" class="fxtn" data-fxtn aria-label="Карточкани айлантириш">${TURN}</button>`)); h.classList.add('fxf');
    if (turned === k + o.id) h.classList.add('bk'); const fit = () => { if (!h.isConnected) return; b.style.minHeight = '0'; const n = b.offsetHeight; b.style.minHeight = ''; h.style.minHeight = n + 2 + 'px' }; fit(); requestAnimationFrame(fit); document.fonts?.ready.then(fit)
  }
  function turn(h, on) {
    if (h.classList.contains('bk') === on || h.dataset.tn) return; const go = () => { h.classList.toggle('bk', on); h.querySelector('.fxtn')?.setAttribute('aria-pressed', on) }; turned = on ? (h.matches('.cv-hero') ? 'v' : 'd') + h.dataset.cid : ''; buzz(10);
    if (still()) return go(); h.dataset.tn = '1'; const s = on ? 1 : -1, P = 'perspective(1100px) ', o = { duration: 190, fill: 'none' };
    h.animate([{ transform: P + 'rotateY(0)' }, { transform: `${P}rotateY(${90 * s}deg) scale(.96)` }], { ...o, easing: 'ease-in' }).finished.then(() => { go(); return h.animate([{ transform: `${P}rotateY(${-90 * s}deg) scale(.96)` }, { transform: P + 'rotateY(0)' }], { ...o, duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished }).catch(go).finally(() => delete h.dataset.tn)
  }
  // Бир босиш айлантиради. Тугмалар, ҳайдовчи ва «Пул олиш» ўз ишини қилади; расм 1 сония босиб турилса, аввалгидек катта очилади
  addEventListener('click', e => { const h = e.target.closest?.('.fxf'); if (!h || h.closest('.ds-pane') || h.classList.contains('slim') || LPfired) return; if (e.target.closest('button:not(.fxtn,.dph-go),a,input,label') || e.target.closest('.cv-st.on') && h.querySelector('[data-dopen]')) return; e.preventDefault(); e.stopImmediatePropagation(); turn(h, !h.classList.contains('bk')) }, true);

  /* ---------- карточка ўзи кичраяди: пастга сурилганда ўша блок ингичка қаторга йиғилади ---------- */
  const SLIM = 60; let mH = null, mB = 0, mN = [], mT = 0; const pin = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fx-pin')) || 6;
  const mHero = () => vsel || dsel ? $$('.cv-hero.fxc,.dhero.fxc').find(h => !h.closest('.ds-pane') && h.offsetWidth) : null;
  function bar2() {
    const h = mHero(); if (!h) { mH = null; mN = []; document.body.classList.remove('fxsl'); return }
    const car = h.matches('.cv-hero'), o = car ? byId('vehicles', vsel) : byId('drivers', dsel); if (!o) return; mH = h; h.classList.add('fxm');
    if (!h.querySelector(':scope>.fxpy')) {
      const r = payRent(car ? { car: o.id } : { drv: o.id }), v = r && D.vehicles[r.vehicle];
      h.append(el(r ? `<button type="button" class="fxpy" data-goform="vehicles:carpay:${esc(r.id)}">Пул олиш</button>` : car ? `<button type="button" class="fxpy" data-goform="vehicles:rentals:${esc(o.id)}">Ижарага</button>` : '<i class="fxpy" hidden></i>'));
      if (!car) h.append(el(`<small class="fxs2">${esc(v ? v.name + ', ' + v.plate : o.phone || '')}</small>`))
    }
    mMeas(); mPut()
  }
  // Ҳар бир бўлакнинг очиқ ва йиғилган жойини ўлчайди
  function mMeas() {
    const h = mH; if (!h || !h.isConnected) return;
    mN.forEach(x => x.e.style.removeProperty('transform')); mN = []; h.classList.remove('mv', 'nw', 'slim', 'mid'); h.style.position = 'relative'; h.style.top = 'auto'; mB = h.getBoundingClientRect().top + scrollY;
    const car = h.matches('.cv-hero'), W = h.clientWidth, q = s => h.querySelector(s), py = q(':scope>.fxpy'), qq = q(':scope>.fxq'), bx = py.hidden ? W - 8 : W - 8 - py.offsetWidth, rx = qq ? bx - 43 : bx, A = [], hr = h.getBoundingClientRect(), place = (e, x, y, k) => { const b = e.getBoundingClientRect(); return { e, x0: b.left - hr.left - h.clientLeft, y0: b.top - hr.top - h.clientTop, x, y, k } };
    const im = q(car ? '.cv-img' : '.dphoto'), iw = car ? Math.min(78, W * .21) : 46, tx = car ? 12 : 61, end = car ? rx - (im ? iw + 8 : 0) : rx;
    if (im && im.offsetWidth) { const k = iw / im.offsetWidth, e = car ? im : im.closest('.dph') || im, a = place(im, car ? rx - iw - 7 : 7, (SLIM - im.offsetHeight * k) / 2 - 1, k), b = place(e, 0, 0, k); a.x -= (a.x0 - b.x0) * k; a.y -= (a.y0 - b.y0) * k; a.e = e; a.x0 = b.x0; a.y0 = b.y0; A.push(a) }
    const txt = (n, y, max) => { n.style.height = ''; n.style.height = n.offsetHeight + 'px'; n.style.setProperty('white-space', 'nowrap', 'important'); const g = document.createRange(); g.selectNodeContents(n); const t = g.getBoundingClientRect(), b = n.getBoundingClientRect(), k = Math.min(max, (end - tx - 4) / (t.width || 1)), a = place(n, tx - (t.left - b.left) * k, y, k); n.style.whiteSpace = ''; return a };
    const n = q('h1'); if (n) A.push(txt(n, 9, Math.min(.95, 17 / parseFloat(getComputedStyle(n).fontSize))));
    const pl = car && q(':scope>.plate'); if (pl) { const z = +getComputedStyle(pl).zoom || 1, a = place(pl, tx, 33, Math.min(.64, (end - tx - 4) / pl.getBoundingClientRect().width)); a.z = z; A.push(a) }
    const s2 = q('.fxs2'); if (s2) { s2.style.left = tx + 3 + 'px'; s2.style.width = end - tx - 5 + 'px' }
    if (qq) A.push(place(qq, rx, 10, .83));
    h.style.position = h.style.top = ''; mN = A; mN.p = -1
  }
  function mPut() {
    const h = mH; if (!h) return; if (!h.isConnected) return bar2();
    const R = h.offsetHeight - SLIM, s = Math.max(0, Math.min(R, scrollY + pin() - mB)), p = R > 0 ? s / R : 0; if (mN.p === p) return; mN.p = p;
    h.style.setProperty('--p', p.toFixed(3)); h.classList.toggle('mid', p > 0 && p < 1); if (p > .04 && h.classList.contains('bk')) turn(h, false); if (p === 1 || !p) h.style.setProperty('--s', s.toFixed(1) + 'px'); h.style.clipPath = p ? `inset(0 0 ${s.toFixed(1)}px 0 round 20px)` : ''; h.classList.toggle('slim', p > .55); h.classList.toggle('mv', p > 0); h.classList.toggle('nw', p > .3); document.body.classList.toggle('fxsl', p > .55);
    mN.forEach(({ e, x0, y0, x, y, k, z }) => { const d = z || 1; if (p) e.style.setProperty('transform', `translate(${((x - x0) * p / d).toFixed(2)}px,${((y - y0) * p / d).toFixed(2)}px) scale(${(1 - (1 - k) * p).toFixed(4)})`, 'important'); else e.style.removeProperty('transform') })
  }
  addEventListener('scroll', () => { if (!mH || mT) return; mT = requestAnimationFrame(() => { mT = 0; mPut() }) }, { passive: true });
  document.fonts?.ready.then(() => { if (mH) { mMeas(); mPut() } });
  addEventListener('resize', () => { if (mH) { mMeas(); mPut() } });
  addEventListener('load', e => { if (mH && e.target.nodeType === 1 && mH.contains(e.target)) { mMeas(); mPut() } }, true);
  addEventListener('click', e => { if (!mH || !mH.classList.contains('slim') || !mH.contains(e.target) || e.target.closest('.fxpy')) return; e.preventDefault(); e.stopImmediatePropagation(); scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }) }, true);

  render();
})();
