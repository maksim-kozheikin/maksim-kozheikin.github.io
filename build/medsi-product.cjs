// Slide 12/28. Serve the portfolio at 127.0.0.1:18765 before rendering.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');

async function render(browser, lang) {
  const page = await browser.newPage({viewport:{width:1817, height:894}, deviceScaleFactor:4});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto('http://127.0.0.1:18765/medsi-smartmed-product.html?capture&lang=' + lang);
  await page.evaluate(() => window.productReady);
  const frames = await page.evaluate(() => Array.from(document.querySelectorAll('.phone'), phone => {
    const all = selector => [...phone.querySelectorAll(selector)];
    const rect = phone.getBoundingClientRect();
    const status = phone.querySelector('.status img');
    return {
      bounds:[rect.x, rect.y, rect.width, rect.height].map(v => Math.round(v * devicePixelRatio)),
      status:status.naturalWidth > 0 && status.src.endsWith('/ios-status.svg'),
      title:phone.querySelector('h1').offsetHeight,
      price:getComputedStyle(phone.querySelector('.offer-price strong, strong.offer-price')).fontSize,
      chips:all('.smartmed-chip').map(el => el.offsetHeight),
      overflow:all('h1, h2, p, .perks, button, .prescription, .smartmed-chip')
        .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.innerText),
      cta:phone.querySelector('footer button').offsetHeight
    };
  }));
  assert.deepEqual(errors, []);
  assert.equal(frames.length, 2);
  frames.forEach((frame, i) => {
    assert.deepEqual(frame.bounds, [i ? 5616 : 3841, 1, 1652, 3575]);
    assert(frame.status);
    assert.equal(frame.title, i ? 28 : 84);
    assert.equal(frame.price, '20px');
    assert.deepEqual(frame.chips, i ? [24] : [24, 24, 24]);
    assert.deepEqual(frame.overflow, []);
    assert.equal(frame.cta, 44);
  });
  const png = await page.screenshot({omitBackground:true, animations:'disabled'});
  await page.close();
  const file = 'assets/medsi/case-previews/' + lang + '/12-product.webp';
  await writeComparison(12, lang, png, file);
  console.log(file, 'Verified both HTML screens and the original left pair.');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try { await Promise.all(['ru', 'en'].map(lang => render(browser, lang))); }
  finally { await browser.close(); }
})();
