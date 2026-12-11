// Gallery 4/28 pairs the legacy home with the approved home from 3/28.
const sharp = require('sharp');
const assert = require('node:assert/strict');
const { writeFile } = require('node:fs/promises');

const scale = 4;
const width = 414 * scale, height = 1052 * scale, gap = 30 * scale;
const phone = { left: 0, top: 0, width, height };
const right = { ...phone, left: width + gap };

async function pixels(source, area) {
  return sharp(source).extract(area).ensureAlpha().raw().toBuffer();
}

async function render(lang) {
  const dir = `assets/medsi/case-previews/${lang}`;
  const old = await pixels(`assets/${lang}-medsi-main.webp`, phone);
  const current = await pixels(`${dir}/03-visual-style.webp`, phone);
  // Copy scanlines directly to avoid alpha rounding at the corners.
  const raw = { width: 2 * width + gap, height, channels: 4 };
  const canvas = Buffer.alloc(raw.width * height * 4);
  for (let y = 0; y < height; y++) {
    const start = y * width * 4, end = start + width * 4;
    old.copy(canvas, y * raw.width * 4, start, end);
    current.copy(canvas, (y * raw.width + right.left) * 4, start, end);
  }
  const output = await sharp(canvas, {raw}).webp({ lossless: true }).toBuffer();
  for (const [area, source] of [[phone, old], [right, current]]) {
    const result = await pixels(output, area);
    for (let i = 0; i < result.length; i += 4) {
      if (!source[i+3] && !result[i+3]) continue;
      if (result.readUInt32LE(i) !== source.readUInt32LE(i))
        assert.fail(`${lang} at ${area.left} + pixel ${i/4}`);
    }
  }
  await writeFile(`${dir}/04-home.webp`, output);
  console.log(lang, 'Both phone renders match their sources.');
}

(async () => { for (const lang of ['ru', 'en']) await render(lang); })();
