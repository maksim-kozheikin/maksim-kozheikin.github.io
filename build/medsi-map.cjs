// Render slide 11/28 with the portfolio served on 127.0.0.1:18765.
const {chromium} = require('playwright');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');

async function render(browser, lang) {
  const {width, height} = await sharp('assets/' + lang + '-medsi-map.webp').metadata();
  const page = await browser.newPage({
    viewport:{width:Math.ceil(width / 4), height:height / 4}, deviceScaleFactor:4
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto('http://127.0.0.1:18765/medsi-smartmed-map.html?capture&lang=' + lang);
  await page.evaluate(() => window.mapReady);
  const frames = await page.evaluate(() => Array.from(document.querySelectorAll('article'), phone => {
    const doc = phone.querySelector('iframe').contentDocument.querySelector('iframe').contentDocument;
    const all = selector => [...doc.querySelectorAll(selector)];
    const rect = el => el.getBoundingClientRect();
    const frame = rect(phone);
    const pills = all('[data-name="Map Pin Detailed Analyzes Pharmacy"] > [data-name="content"]').map(rect);
    const collision = pills.some((a, i) => pills.slice(i + 1).some(b =>
      a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    const sheet = doc.querySelector('.ph-stock-sheet');
    const order = doc.querySelector('[data-name="Order list"]');
    const summary = {
      view:phone.dataset.view,
      bounds:[frame.x,frame.y,frame.width,frame.height].map(n => Math.round(n * devicePixelRatio)),
      zoom:doc.querySelector('.ph-map-zoom').style.getPropertyValue('--map-zoom'),
      overlap:collision,
      chips:all('.smartmed-chip').map(el => rect(el).height),
      overflow:all('p, .ph-chip-row, .ph-chip-label, .ph-pin-count, [data-name="item"]')
        .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => el.innerText),
      price:doc.querySelector('.ph-primary-pin').textContent.replace(/\s+/g, ' ').trim(),
      status:phone.querySelector('.status img').naturalWidth > 0
    };
    if (sheet) {
      summary.pinGap = rect(sheet.querySelector('[data-name="BottomSheet"]')).top - rect(doc.querySelector('.ph-primary-pin')).bottom;
      summary.favorite = sheet.querySelector('[aria-label="Favorite pharmacy"]').getAttribute('aria-pressed');
      summary.rows = [...order.querySelectorAll('[data-name="item"]')].filter(el =>
        rect(el).height && doc.defaultView.getComputedStyle(el).visibility === 'visible').length;
      summary.bottomGap = rect(sheet.querySelector('.ph-sheet-footer')).top - rect(order).bottom;
      summary.end = sheet.querySelector('.ph-sheet-footer').hasAttribute('data-scroll-end');
    }
    return summary;
  }));
  assert.deepEqual(errors, []);
  assert.deepEqual(frames.map(f => f.view), ['map', 'zoom', 'details', 'stock']);
  frames.forEach((frame, i) => {
    assert.deepEqual(frame.bounds, [944*i, 2056, 896, 1940]);
    assert.equal(Number(frame.zoom), [1, 1.48, 1.65, 1.65][i]);
    assert(frame.status && !frame.overlap, frame.view);
    assert.equal(frame.chips.length, i < 2 ? 4 : 6);
    assert(frame.chips.every(h => Math.abs(h - 32) < .1));
    assert.deepEqual(frame.overflow, []);
    assert(frame.price.includes(lang === 'ru' ? '3 из 3' : '3 of 3') && frame.price.includes('2 143 ₽'), frame.price);
    if (i < 2) return;
    assert(frame.pinGap > 0, 'Sheet obscures the selected pin');
    assert.equal(frame.favorite, String(i === 3));
    assert.equal(frame.rows, i === 3 ? 3 : 0);
    assert.equal(frame.end, i === 3);
    if (i === 3) assert(frame.bottomGap >= 0, 'Products hidden behind the action bar');
  });
  const png = await page.screenshot({omitBackground:true, animations:'disabled'});
  await page.close();
  const file = 'assets/medsi/case-previews/' + lang + '/11-map.webp';
  await writeComparison(11, lang, png, file);
  console.log(file, width, height, 'Verified four map states and the original top row.');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try { await Promise.all(['ru','en'].map(lang => render(browser, lang))); }
  finally { await browser.close(); }
})();
