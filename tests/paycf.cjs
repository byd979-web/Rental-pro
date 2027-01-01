// Master update A2 (28.12): тўланган машинада конфетти (paycf.js). Фақат сунъий маълумот.
// Текширади: тўлов бўлмаса йўқ; тўланса бор; дизайн ўлчамлари ўзгармайди; тугма босилади (canvas устида эмас);
// бекор қилинса/қисман бўлса ўчади; харажат ўчирмайди; кун алмашса ўчади; кўринмаганда тўхтайди; «ҳаракатни камайтириш»да ҳаракатсиз.
// Ишга тушириш: node tests/paycf.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
let n = 0;
const ok = (c, t) => { if (!c) console.log('✗ ' + t); assert(c, t); n++; console.log('✅ ' + t); };

async function open(browser, reducedMotion, file='index.html') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion, serviceWorkers: 'block' });
  const p = await ctx.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), file = path.resolve(root, '.' + decodeURIComponent(u.pathname));
    if (u.origin !== 'http://rental.test' || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return r.abort();
    return r.fulfill({ path: file });
  });
  await p.goto('http://rental.test/'+file);
  await p.waitForTimeout(800);
  // 16 та машина, ҳаммаси бугун ижарада (рўйхат узун бўлсин: кўринмаганлари тўхташи керак)
  await p.evaluate(() => {
    for (const k of Object.keys(D)) D[k] = {};
    const from = calAdd(today, -5);
    for (let i = 0; i < 16; i++) {
      const v = 'v' + i;
      D.vehicles[v] = { name: 'Тест ' + i, plate: '01 A ' + String(100 + i) + ' AA', status: 'Ижарада' };
      D.drivers['d' + i] = { name: 'Ҳайдовчи ' + i };
      D.rentals['r' + i] = { vehicle: v, driver: 'd' + i, tenant: 'Ҳайдовчи ' + i, from, daily: 400000, offDays: 0 };
    }
    document.documentElement.classList.add('authed');
    document.documentElement.dataset.theme = 'light';
    PROF = { me: '1', owner: true, list: [{ name: 'Demo', tg_id: '1', role: 'owner', buttons: {} }] };
    ready = true; page = 'vehicles'; vsel = ''; render();
  });
  await p.waitForTimeout(500);
  return { ctx, p, errors };
}
const payAll = (p, vid, extra = {}) =>
  p.evaluate(([vid, extra]) => {
    const r = list('rentals').find((x) => x.vehicle === vid);
    D.ops['pay_' + vid] = { kind: 'in', type: 'Автомобиль ижараси', rental: r.id, vehicle: vid, amount: rdebt(r), date: today, method: 'Карта', ...extra };
    render();
  }, [vid, extra]);
const boxes = (p) =>
  p.evaluate(() => [...document.querySelectorAll('#app article.k1s, #app article.rp-listing, #app .cv-hero, #app [data-vopen]')].map((e) => {
    const r = e.getBoundingClientRect();
    return [e.tagName + '.' + String(e.className).replace(/\s*rp-paid\b/, ''), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(':');
  }));
const tick = (p, ms = 400) => p.waitForTimeout(ms);

(async () => {
  const browser = await chromium.launch();
  try {
    const { ctx, p, errors } = await open(browser, 'no-preference');
    ok(await p.evaluate(() => !!window.RPPay && !!window.RPCF), 'paystatus.js ва paycf.js юкланди');
    ok(await p.evaluate(()=>RPCF.typedDay()),'TypeScript табрик бошқаруви уланди');
    ok((await p.evaluate(() => RPCF.count())) === 0, 'тўлов йўқ → конфетти йўқ');

    await p.evaluate(() => {
      const api=RPR.cardConfetti;
      window.cardCalls={size:0,draw:0};
      RPR.cardConfetti={...api,
        size(...a){cardCalls.size++;return api.size(...a)},
        draw(...a){cardCalls.draw++;return api.draw(...a)}
      };
    });
    await payAll(p, 'v0');
    await tick(p);
    ok(await p.evaluate(()=>cardCalls.size>0 && cardCalls.draw>0),'TypeScript карточка конфеттисини чизди');
    const cv = await p.evaluate(() => RPCF.count());
    ok(cv >= 1, 'v0 тўлади → карточкада конфетти бор (' + cv + ' та)');
    // Бир хил маълумотда конфетти ўчиқ ва ёқиқ: карточкаларнинг жойи ва ўлчами бир хил бўлиши шарт
    // Иловадаги кириш ва оғиш анимациялари ўлчовга аралашмасин
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
    await p.evaluate(() => { document.documentElement.classList.remove('enter'); scrollTo(0, 0); });
    await tick(p, 2800);
    const withCf = await boxes(p);
    ok(JSON.stringify(withCf) === JSON.stringify(await boxes(p)), 'ўлчов барқарор (ўзгаришсиз икки марта бир хил)');
    await p.evaluate(() => RPCF.set(false));
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) === 0, 'ўчириш тугмаси (RPCF.set(false)) конфеттини олиб ташлайди');
    const noCf = await boxes(p);
    const diff = noCf.map((x, i) => (x === withCf[i] ? '' : x + ' → ' + withCf[i])).filter(Boolean);
    ok(noCf.length === withCf.length && !diff.length, 'дизайн ўлчамлари ўзгармади (жой, эни, бўйи бир хил)' + (diff.length ? ': ' + diff.slice(0, 5).join(' | ') : ''));
    ok(await p.evaluate(() => !document.querySelector('.rp-paid') && ![...document.querySelectorAll('#app article')].some((a) => a.style.position)), 'ўчирилганда карточкада қўшимча синф ва услуб қолмайди');
    await p.evaluate(() => RPCF.set(true));
    await tick(p);
    ok(await p.evaluate(() => [...document.querySelectorAll('canvas.rp-cf')].every((c) => getComputedStyle(c).pointerEvents === 'none')), 'конфетти босишга халақит бермайди (pointer-events: none)');
    ok(await p.evaluate(() => {
      const b = document.querySelector('.rp-paid [data-vopen]'); if (!b) return false;
      const r = b.getBoundingClientRect(), el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return !!el && (el === b || b.contains(el)) && !el.matches('canvas');
    }), 'машина тугмаси устида canvas йўқ, тугма босилади');
    ok(await p.evaluate(() => [...document.querySelectorAll('canvas.rp-cf')].every((c) => +getComputedStyle(c).zIndex < 0)), 'конфетти контент остида (матн ва расмни тўсмайди)');
    ok(await p.evaluate(() => RPCF.running()), 'экранда кўринганда анимация ишлаяпти');

    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>!RPCF.running(),null,{timeout:3000});
    ok(await p.evaluate(()=>RPCF.count()>0 && !!document.querySelector('.rp-paid canvas.rp-cf')), 'Ҳаракат ўчса, тўлов белгиси қолади');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.waitForFunction(()=>RPCF.running(),null,{timeout:3000});
    ok(await p.evaluate(()=>RPCF.count())===cv,'Ҳаракат тикланганда белги кўпаймайди');

    // Карточка очилганда ҳам
    await p.evaluate(() => { vsel = 'v0'; render(); });
    await tick(p);
    ok(await p.evaluate(() => !!document.querySelector('.cv-hero.rp-paid canvas.rp-cf') || !document.querySelector('.cv-hero')), 'очилган машина карточкасида ҳам конфетти');
    await p.evaluate(() => { vsel = ''; render(); });
    await tick(p);

    // Қайта чизилса (render) йўқолмайди ва кўпаймайди
    const c1 = await p.evaluate(() => RPCF.count());
    await p.evaluate(() => { render(); render(); });
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) === c1, 'қайта чизишда йўқолмайди ва кўпаймайди');

    // Харажат конфеттини ўчирмайди
    await p.evaluate(() => { D.ops.exp1 = { kind: 'out', type: 'Мой алмаштириш', vehicle: 'v0', rental: 'r0', amount: 300000, date: today }; render(); });
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) === c1, 'харажат киритилса конфетти қолади');

    // Бекор қилинса ўчади
    await p.evaluate(() => { D.ops.pay_v0.void = true; render(); });
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) === 0, 'тўлов бекор қилинса конфетти ўчади');

    // Қисман тўловда йўқ
    await p.evaluate(() => { delete D.ops.pay_v0; D.ops.half = { kind: 'in', type: 'Автомобиль ижараси', rental: 'r0', vehicle: 'v0', amount: 200000, date: today }; render(); });
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) === 0, 'қисман тўловда конфетти йўқ');

    // Кун алмашиши: бугун тўланди, эртага (янги кун) йўқ
    await p.evaluate(() => { delete D.ops.half; render(); });
    await payAll(p, 'v0');
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) >= 1, 'тўланди → бор');
    await p.evaluate(() => { today = calAdd(today, 1); render(); });
    await tick(p);
    ok((await p.evaluate(() => RPCF.count())) === 0, '00:00 дан кейин янги кун учун тўлов йўқ → ўчади');
    await p.evaluate(() => { today = calAdd(today, -1); render(); });
    await tick(p);

    // Пастдаги машина тўласа: экранда кўринмагани ҳаракатланмайди
    await payAll(p, 'v15');
    await p.evaluate(() => scrollTo(0, 0));
    await tick(p, 600);
    const vis = await p.evaluate(() => [RPCF.count(), RPCF.visible()]);
    ok(vis[0] > vis[1], 'экрандан ташқаридаги карточка тўхтаб туради (жами ' + vis[0] + ', ҳаракатда ' + vis[1] + ')');

    // Кўп машина: 16 таси ҳам тўласа, кадр вақти
    await p.evaluate(() => { for (let i = 0; i < 16; i++) { const r = { ...D.rentals['r' + i], id: 'r' + i }; D.ops['all' + i] = { kind: 'in', type: 'Автомобиль ижараси', rental: r.id, vehicle: r.vehicle, amount: rdebt(r), date: today }; } render(); });
    await tick(p, 600);
    const perf = await p.evaluate(() => new Promise((res) => { const T = []; let last = performance.now(); const f = (t) => { T.push(t - last); last = t; if (T.length < 60) requestAnimationFrame(f); else res(T.sort((a, b) => a - b)[Math.floor(T.length * 0.95)]); }; requestAnimationFrame(f); }));
    ok(perf < 50, '16 машина тўлаганда ҳам кадр 95% ҳолатда ' + Math.round(perf) + ' мс (< 50)');
    const S = await p.evaluate(() => RPCF.summary());
    ok(S.allPaid === true && S.required === 16 && S.paid === 16, 'ҳамма тўлади: 16/16 (катта байрам шарти)' + (S.allPaid ? '' : ' ' + JSON.stringify({ required: S.required, paid: S.paid, part: S.part, due: S.due, bad: Object.values(S.cars).filter((c) => c.state !== 'paid') })));

    // A3: сервер ўрнига фақат синов жавоблари. Ҳеч қандай ташқи сўров йўқ.
    await p.evaluate(() => {
      document.getElementById('msg').textContent='';
      window.claims = [];
      window.RPDB = { paymentsReady: false, sb: { rpc: async (name, args) => {
        claims.push([name,args.p_day]);
        if (claims.length === 1) return {error:{message:'temporary'}};
        return {data:true};
      }}};
      D.ops.all1.void = true; render();
    });
    await tick(p,500);
    await p.evaluate(() => { RPDB.paymentsReady=true; RPCF.refresh(); });
    await tick(p,500);
    ok(await p.evaluate(()=>claims.length===0), 'A3: бекор қилинган тўловда байрам йўқ');
    await p.evaluate(()=>{ RPDB.paymentsReady=false; delete D.ops.all1.void; render(); });
    await tick(p,500);
    ok(await p.evaluate(()=>claims.length===0), 'A3: кеш билан серверга белги қўйилмайди');
    await p.evaluate(()=>{ RPDB.paymentsReady=true; RPCF.refresh(); });
    await tick(p,800);
    ok(await p.evaluate(()=>claims.length===1 && !document.querySelector('.rp-party')), 'A3: сервер хатосида байрам йўқ');
    await p.evaluate(()=>window.dispatchEvent(new Event('online')));
    await p.waitForSelector('.rp-party',{timeout:3000});
    ok(await p.locator('.rp-party .rp-win[data-renderer="react"]').count()===1, 'A3: React табриги битта');
    ok(await p.evaluate(()=>claims.length===2 && claims[1][0]==='rp_claim_fleet_day' && claims[1][1]===today && document.querySelector('.rp-party').textContent.includes(num(RPCF.summary().income))), 'A3: кун, сон ва тушум');
    if(process.env.A3_SHOTS){
      for(const width of [360,412]){
        await p.setViewportSize({width,height:800});
        await tick(p,850);
        await p.screenshot({path:process.env.A3_SHOTS+'/Rental-Pro-A3-'+width+'.png'});
      }
    }
    await p.evaluate(()=>{ for(let i=0;i<10;i++)RPCF.refresh(); });
    ok(await p.evaluate(()=>claims.length===2 && document.querySelectorAll('.rp-party').length===1),'A3: қайта чизилганда такрорланмайди');
    // Сумма PIN билан бир пайтда кўринмай қолиши шарт; ойнанинг ўзи кейинги кадрда олинади (банд серверда кадр 150 мс дан кечикиши мумкин)
    ok(await p.evaluate(()=>{const e=document.querySelector('.rp-party');document.documentElement.classList.add('locked');return !!e && getComputedStyle(e).display==='none'}), 'A3: PIN ёпилган заҳоти сумма кўринмайди');
    await p.waitForFunction(()=>!document.querySelector('.rp-party'),null,{timeout:3000}).catch(()=>{});
    ok(await p.evaluate(()=>!document.querySelector('.rp-party')), 'A3: PIN ёпилганда сумма йўқолади');

    // Орқа фонга ўтганда цикл тўхтайди
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await tick(p, 300);
    ok(!(await p.evaluate(() => RPCF.running())), 'илова орқа фонда бўлса анимация тўхтайди');

    ok(errors.length === 0, 'саҳифада хато йўқ' + (errors.length ? ': ' + errors.join(' | ') : ''));
    await ctx.close();

    // «Ҳаракатни камайтириш»: белги бор, ҳаракат йўқ
    const r2 = await open(browser, 'reduce');
    await payAll(r2.p, 'v0');
    await tick(r2.p, 600);
    ok((await r2.p.evaluate(() => RPCF.count())) >= 1 && !(await r2.p.evaluate(() => RPCF.running())), '«ҳаракатни камайтириш»да ҳаракатсиз доимий белги');
    await r2.p.evaluate(()=>{
      window.RPDB={paymentsReady:true,sb:{rpc:async()=>({data:true})}};
      for (const r of list('rentals')) D.ops['rest'+r.id]={kind:'in',rental:r.id,date:today,amount:rdebt(r)};
      render();
    });
    await r2.p.waitForSelector('.rp-party',{timeout:3000});
    ok(await r2.p.locator('.rp-party .rp-win[data-renderer="react"]').count()===1, 'A3: React табриги битта');
    ok(await r2.p.locator('.rp-party i').count()===0,'A3: ҳаракат чекланса фақат табрик');
    await r2.p.locator('.rp-party button').click();
    await tick(r2.p);
    ok(await r2.p.evaluate(()=>!document.querySelector('.rp-party') && page==='vehicles' && !vsel),'A3: ёпиш тугмаси ортидаги карточка очилмайди');
    await r2.ctx.close();

    // Legacy fallback uses the same claim, backoff and once-per-day rules.
    const old=await open(browser,'reduce','legacy.html?react=0');
    ok(await old.p.evaluate(()=>!RPCF.typedDay()),'A3: эски браузерда захира бошқаруви уланди');
    await old.p.evaluate(()=>{
      window.claims=[];
      window.RPDB={paymentsReady:true,sb:{rpc:async(name,args)=>{claims.push([name,args.p_day]);return {data:true}}}};
      for(const r of list('rentals'))D.ops['old'+r.id]={kind:'in',rental:r.id,date:today,amount:rdebt(r)};
      render();
    });
    await old.p.waitForSelector('.rp-party',{timeout:3000});
    ok(await old.p.evaluate(()=>claims.length===1&&claims[0][0]==='rp_claim_fleet_day'&&claims[0][1]===today),'A3: захирада сервер тасдиғи бир марта');
    ok(await old.p.locator('.rp-party .rp-win:not([data-renderer="react"])').count()===1,'A3: захира табриги');
    await old.p.evaluate(()=>{for(let i=0;i<10;i++)RPCF.refresh()});
    ok(await old.p.evaluate(()=>claims.length===1&&document.querySelectorAll('.rp-party').length===1),'A3: захирада такрорланмайди');
    await old.p.locator('.rp-party button').click();
    ok(await old.p.evaluate(()=>!document.querySelector('.rp-party')),'A3: захира табриги ёпилади');
    ok(old.errors.length===0,'A3: захира саҳифасида хато йўқ');
    await old.ctx.close();
  } finally {
    await browser.close();
  }
  console.log('Ҳаммаси ўтди: ' + n + ' та');
})().catch((e) => { console.error('✗ ' + e.message); process.exit(1); });
