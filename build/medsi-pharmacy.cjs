// Render slide 10/28 while the portfolio is served on 127.0.0.1:18765.
const {chromium} = require('playwright');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');

async function render(browser, lang) {
  const {width, height} = await sharp('assets/' + lang + '-medsi-pharmacy.webp').metadata();
  const page = await browser.newPage({viewport:{width:width / 4, height:height / 4}, deviceScaleFactor:4});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto('http://127.0.0.1:18765/medsi-smartmed-pharmacy.html?capture&lang=' + lang);
  await page.evaluate(() => window.pharmacyReady);
  const metrics = await page.evaluate(() => {
    const doc = document.querySelector('.pharmacy iframe').contentDocument;
    const box = el => el.getBoundingClientRect();
    const visible = img => box(img).width > 0 && doc.defaultView.getComputedStyle(img).visibility === 'visible';
    const cart = doc.querySelector('.ph-cart-link');
    return {
      bounds: [...document.querySelectorAll('.comparison, .pharmacy')].map(el => {
        const {x, y, width, height} = box(el);
        return [x, y, width, height].map(n => Math.round(n * devicePixelRatio));
      }),
      active: document.querySelector('.entry-nav [aria-current]').textContent.trim(),
      cart: [...cart.children].map(el => el.innerText.replace(/\s+/g, ' ').trim()),
      cartVisible: box(cart).height > 0 && box(cart).bottom <= doc.documentElement.clientHeight,
      photos: [...doc.querySelectorAll('[data-node-id="2703:169165"] [data-product-photo]')]
        .map(slot => [...slot.querySelectorAll('img')].filter(visible).length),
      overflow: [...doc.querySelectorAll('p, .ph-cart-link span')].filter(el =>
        el.offsetWidth && box(el).y < box(cart).y && el.scrollWidth > el.clientWidth + 1).map(el => el.innerText)
    };
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(metrics.bounds, [[0, 0, width, height], [1776, height - 4208, 1656, 4208]]);
  assert.equal(metrics.active, lang === 'ru' ? 'Аптека' : 'Pharmacy');
  assert(metrics.cartVisible);
  assert.deepEqual(metrics.cart, lang === 'ru' ? ['3 товара', 'Корзина', 'от 2 143 ₽'] : ['3 products', 'Cart', 'from 2 143 ₽']);
  assert.deepEqual(metrics.photos, [1, 1, 1, 1, 1, 1]);
  assert.deepEqual(metrics.overflow, []);
  const screenshot = await page.screenshot({omitBackground:true, animations:'disabled'});
  await page.close();
  const file = 'assets/medsi/case-previews/' + lang + '/10-pharmacy.webp';
  await writeComparison(10, lang, screenshot, file);
  console.log(file, width, height, metrics.cart, 'Original interface verified.');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try { await Promise.all(['ru', 'en'].map(lang => render(browser, lang))); }
  finally { await browser.close(); }
})();
