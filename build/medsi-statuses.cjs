const baseURL = (process.env.MEDSI_PREVIEW_URL || 'http://127.0.0.1:18765').replace(/\/$/, '');
// Render 9/28 from the HTML storyboard with the portfolio on 127.0.0.1:18765.
const {chromium} = require('playwright');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');

async function render(browser, lang) {
  const original = 'assets/' + lang + '-medsi-status-Appointment' + (lang === 'en' ? 't' : '') + '.webp';
  const {width, height} = await sharp(original).metadata();
  const page = await browser.newPage({
    viewport: {width: Math.ceil(width / 4), height: height / 4}, deviceScaleFactor: 4
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto(baseURL+'/medsi-smartmed-statuses.html?capture&lang=' + lang, {waitUntil:'networkidle'});
  await page.evaluate(() => window.statusesReady);
  const metrics = await page.evaluate(() => {
    const all = s => Array.from(document.querySelectorAll(s));
    const box = el => el.getBoundingClientRect();
    const px = n => Math.round(n * devicePixelRatio);
    return {
      frames: all('.phone').map(el => {
        const {left, top, width, height} = box(el);
        return [px(left)-2, px(top)-2, px(width)+4, px(height)+4];
      }),
      bars: all('.status img[src$="ios-status.svg"]').length,
      overflow: all('h2, dd, .booking-status-row p, .receipt-location p, .exam-note, .booking-content')
        .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.innerText),
      cards: all('.phone').map(phone => Array.from(phone.querySelectorAll(
        '.clinic-success,.complete,.clinic-fields,.receipt-doctor,.receipt-location,.booking-status,.exam-card,.clinic-card,.cancel-appointment'
      ), card => [px(box(card).top-box(phone).top)+2, px(box(card).bottom-box(phone).top)+2]))
    };
  });
  console.log(lang, JSON.stringify(metrics));
  assert.deepEqual(errors, []);
  assert.deepEqual(metrics.overflow, []);
  assert.equal(metrics.bars, 4);
  assert.deepEqual(metrics.frames, [
    [4, 3268, 1384, lang === 'ru' ? 3832 : 4600], [1486, 3268, 1388, 4600],
    [2970, 3268, 1388, 5096], [4454, 3268, 1388, 5256]
  ]);
  const png = await page.screenshot({omitBackground:true, animations:'disabled'});
  await page.close();
  await writeComparison(9, lang, png, 'assets/medsi/case-previews/' + lang + '/09-statuses.webp');
}
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const lang of ['ru','en']) await render(browser, lang);
  } finally { await browser.close(); }
})();
