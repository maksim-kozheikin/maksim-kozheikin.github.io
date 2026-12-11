const {chromium} = require('playwright');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const site = process.env.MEDSI_PREVIEW_URL || 'http://127.0.0.1:18765';

async function paintedCenter(label, host, white = false) {
  const l = await label.boundingBox(), h = await host.boundingBox();
  const {data, info} = await sharp(await host.screenshot()).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const scale = info.width / h.width;
  const x0 = Math.max(0, Math.floor((l.x - h.x) * scale));
  const x1 = Math.min(info.width, Math.ceil((l.x + l.width - h.x) * scale));
  let top = info.height, bottom = -1;
  for (let y = 0; y < info.height; y++) for (let x = x0; x < x1; x++) {
    // Exclude the map visible outside the rounded dark counter.
    const r = info.height / 2;
    if (white) {
      const cx = Math.max(r, Math.min(info.width - r, x + .5));
      const cy = Math.max(r, Math.min(info.height - r, y + .5));
      if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 > (r - 1) ** 2) continue;
    }
    const i = (y * info.width + x) * 4, red = data[i], green = data[i+1], blue = data[i+2];
    const ink = white ? red > 100 && Math.abs(red-green) < 25 && Math.abs(green-blue) < 25 : red < 80 && green < 80 && blue < 80;
    if (ink && data[i+3] > 100) { top = Math.min(top,y); bottom = Math.max(bottom,y); }
  }
  assert(bottom >= top, 'No painted glyphs');
  const offset = (top + bottom + 1 - info.height) / 2 / scale;
  assert(Math.abs(offset) <= 1, (await label.innerText()) + ' off center by ' + offset);
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1600,height:1200},deviceScaleFactor:4});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const lang of ['ru','en']) {
      await page.goto(site + '/medsi-smartmed-statuses.html?capture&lang=' + lang);
      await page.evaluate(() => window.statusesReady);
      for (const icon of await page.locator('.payment-status-icons').all()) {
        const sizes = await icon.evaluate(el => {
          const a=el.getBoundingClientRect(),b=el.querySelector('svg').getBoundingClientRect();
          return [a.x-b.x,a.y-b.y,a.width-b.width,a.height-b.height];
        });
        assert(sizes.every(n => Math.abs(n)<.01), 'Check is shifted inside circle');
      }
      for (const card of await page.locator('.rate,.links button,.assigned').all()) {
        assert.equal(await card.evaluate(el=>getComputedStyle(el).paddingRight), '12px');
      }
      await page.goto(site + '/medsi-smartmed-pharmacy.html?capture&lang=' + lang);
      await page.evaluate(() => window.pharmacyReady);
      const geometry = await page.frameLocator('iframe').locator('.ph-ready-widget').evaluate(el => {
        const b=el.getBoundingClientRect(); return [innerWidth,b.left,b.width,b.right];
      });
      assert.deepEqual(geometry,[375,16,343,359]);
      assert.deepEqual(await page.frameLocator('iframe').locator('.ph-home-footer').evaluate(el=>({
        gap:el.closest('.ph-home').getBoundingClientRect().bottom-el.getBoundingClientRect().bottom,
        strip:getComputedStyle(el,'::after').content
      })),{gap:0,strip:'none'});
      assert.deepEqual(await page.frameLocator('iframe').locator('.entry-search-dock').evaluate(el=>{
        const a=el.getBoundingClientRect(),b=el.querySelector('.ph-search').getBoundingClientRect();
        return [b.left,b.top-a.top,375-b.right,a.bottom-b.bottom,b.height];
      }),[16,16,16,16,56]);
      await page.goto(site + '/medsi-smartmed-card.html?capture&lang=' + lang);
      await page.evaluate(() => window.cardReady);
      assert.deepEqual(await page.locator('.doctor-card').evaluateAll(cards=>cards.map(el=>getComputedStyle(el).borderRadius)),['16px','16px','16px']);
      assert.deepEqual(await page.locator('.doctor').evaluateAll(rows=>rows.map(el=>{
        const top=el.getBoundingClientRect().top;
        return [el.querySelector('h2').getBoundingClientRect().top-top,el.querySelector('.portrait').getBoundingClientRect().top-top];
      })),[[12,12],[12,12],[12,12]]);
      await page.goto(site + '/medsi-smartmed-product.html?capture&lang=' + lang);
      await page.evaluate(() => window.productReady);
      assert.deepEqual(await page.locator('.prescription').evaluate(el=>{
        const s=getComputedStyle(el);return [s.height,s.padding,s.gap];
      }),['28px','6px','6px']);
      await page.goto(site + '/medsi-smartmed-map.html?capture&lang=' + lang);
      await page.evaluate(() => window.mapReady);
      const frame=page.frameLocator('article[data-view="stock"] > iframe').frameLocator('iframe');
      await paintedCenter(frame.locator('.ph-product-bonus .ph-chip-label').first(),frame.locator('.ph-product-bonus').first());
      await paintedCenter(frame.locator('.ph-primary-pin-detail .ph-pin-count p'),frame.locator('.ph-primary-pin-detail .ph-pin-count'),true);
      assert.equal(await frame.locator('.ph-primary-pin-detail .ph-pin-count').evaluate(el=>Number(getComputedStyle(el).getPropertyValue('--smartmed-label-adjust'))),.5);
      await page.goto(site + '/medsi-smartmed-cart.html?capture&lang=' + lang);
      await page.evaluate(() => window.cartReady);
      assert.deepEqual(await page.locator('[data-cart="labs"] .service').evaluateAll(rows=>rows.map(el=>{
        const a=el.getBoundingClientRect(),r=el.querySelector('.results').getBoundingClientRect(),n=el.querySelector('.name').getBoundingClientRect(),p=el.querySelector('.amount').getBoundingClientRect();
        const scale=a.width/parseFloat(getComputedStyle(el).width);
        return [r.top-a.top,n.top-r.bottom,p.top-n.bottom].map(n=>Number((n/scale).toFixed(2)));
      })),[[16,4,12],[16,4,12]]);
      console.log(lang, 'checks, arrows, pharmacy width, notice and painted digits passed');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})();
