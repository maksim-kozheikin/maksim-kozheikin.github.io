// Serve the portfolio on 127.0.0.1:18765 before exporting slide 13/28.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');

async function render(browser, lang) {
  const page = await browser.newPage({viewport:{width:721, height:1161}, deviceScaleFactor:4});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto('http://127.0.0.1:18765/medsi-smartmed-cart.html?capture&lang=' + lang);
  await page.evaluate(() => window.cartReady);
  const frames = await page.evaluate(() => Array.from(document.querySelectorAll('.phone'), phone => {
    const all = selector => [...phone.querySelectorAll(selector)];
    const rect = el => el.getBoundingClientRect();
    const box = rect(phone);
    const cta = phone.querySelector('[data-name="Button Pharmacy"]');
    const labels = [...cta.querySelectorAll('p')];
    const positions = labels.map(label => {
      const text = document.createRange();
      text.selectNodeContents(label);
      return rect(text);
    });
    const status = phone.querySelector('.status img');
    const sheet = getComputedStyle(phone.querySelector('.sheet'));
    const cell = getComputedStyle(phone.querySelector('.ph-selected-pharmacy [data-name="cell button"]'));
    const footer = phone.querySelector('footer');
    const edge = rect(footer).top;
    const subtotals = all('[data-name="goods & discount"] > div').map(row => {
      const r = rect(row);
      return (edge - r.top - r.height / 2) * 375 / 224;
    });
    return {
      type:phone.dataset.cart,
      bounds:[box.x, box.y, box.width, box.height].map(n => Math.round(n * devicePixelRatio)),
      status:status.naturalWidth > 0 && status.src.endsWith('/ios-status.svg'),
      sheetCorners:[sheet.borderTopLeftRadius, sheet.borderTopRightRadius],
      addressRadius:parseFloat(cell.borderTopLeftRadius),
      addressMask:getComputedStyle(phone.querySelector('.ph-selected-pharmacy')).borderRadius,
      subtotals,
      count:all('.items > *').length,
      chips:all('[data-name="Bonus Card Pharmacy Product"]').map(el => el.offsetHeight),
      address:rect(phone.querySelector('.ph-selected-pharmacy')).width,
      footerPadding:getComputedStyle(footer).paddingTop,
      footerGap:getComputedStyle(footer).rowGap,
      button:[cta.offsetWidth, cta.offsetHeight],
      centered:Math.abs((positions[1].left + positions[1].right) - (box.left + box.right)) < 1,
      spacing:positions.slice(1).map((r,i) => r.left - positions[i].right),
      total:labels[2].textContent.replace(/\s/g,''),
      overflow:all('h1, h2, h3, p, .note, .items, .ph-selected-pharmacy, footer')
        .filter(el => el.offsetWidth && getComputedStyle(el).textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 1)
        .map(el => el.innerText)
    };
  }));
  assert.deepEqual(errors, []);
  assert.deepEqual(frames.map(f => f.type), ['pharmacy', 'visit', 'labs']);
  frames.forEach((frame, i) => {
    assert.deepEqual(frame.bounds, [992*i, 2396, 896, i ? 2236 : 2246]);
    assert(frame.status);
    assert.deepEqual(frame.sheetCorners, ['10px', '10px']);
    assert.equal(Math.round(frame.addressRadius), 16);
    assert.equal(frame.addressMask, '0px', 'Keep the address component’s own corners');
    assert.equal(frame.count, 2);
    assert.deepEqual(frame.chips, i ? [] : [16, 16, 24]);
    assert.equal(frame.footerPadding, '12px');
    assert.equal(frame.footerGap, '12px');
    assert(Math.abs(frame.address * 375 / 224 - 343) < .1);
    assert.deepEqual(frame.button, [343, 44]);
    assert(frame.centered && frame.spacing.every(n => n > 0), JSON.stringify(frame));
    assert.equal(frame.total, [lang === 'ru' ? 'от5190₽' : 'from5190₽', '26860₽', '17460₽'][i]);
    assert.deepEqual(frame.overflow, []);
  });
  const png = await page.screenshot({omitBackground:true, animations:'disabled'});
  await page.close();
  const file = 'assets/medsi/case-previews/' + lang + '/13-cart.webp';
  await writeComparison(13, lang, png, file);
  console.log(file, 'Verified three carts, bonus chips, totals, footer alignment and original top row.');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try { await Promise.all(['ru','en'].map(lang => render(browser, lang))); }
  finally { await browser.close(); }
})();
