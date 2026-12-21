// Дизайн таклифлари (mock/cars.html) расмлари: 393px, 2x, кундуз ва тун
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = path.join(__dirname, '..', 'mshots'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  for (const v of ['a', 'b', 'c']) for (const s of ['list', 'card']) for (const th of ['light', 'dark']) {
    await p.goto('file://' + path.join(__dirname, '..', 'mock', 'cars.html') + `?v=${v}&s=${s}&th=${th}`);
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(out, `${v}-${s}-${th}.png`), fullPage: true });
    const ov = await p.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible' || e.getBoundingClientRect().right > 393.5).map(e => e.className || e.tagName).slice(0, 5));
    console.log(v, s, th, 'overflow', JSON.stringify(ov));
  }
  await b.close();
})();
