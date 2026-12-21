// Дизайн таклифлари расмлари: mock/card.html, 6 вариант × машина/ҳайдовчи × кундуз/тун, 393px, 2x
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = path.join(__dirname, '..', 'mshots'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  for (const v of [1]) for (const s of ['car', 'gps', 'drv', 'gantt']) for (const th of ['light', 'dark']) {
    await p.goto('file://' + path.join(__dirname, '..', 'mock', 'card.html') + `?v=${v}&s=${s}&th=${th}`);
    await p.waitForTimeout(700);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.setViewportSize({ width: 393, height: H });
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, `k${v}-${s}-${th}.png`) });
    await p.setViewportSize({ width: 393, height: 852 });
    const ov = await p.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => e.getBoundingClientRect().right > 393.5 || (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible')).map(e => e.className || e.tagName).slice(0, 5));
    console.log(v, s, th, 'overflow', JSON.stringify(ov));
  }
  await b.close();
})();
