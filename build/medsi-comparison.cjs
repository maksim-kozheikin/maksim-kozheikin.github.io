const sharp = require('sharp');
const assert = require('node:assert/strict');
const {writeFile, mkdir} = require('node:fs/promises');
const {dirname} = require('node:path');
const galleryReference = require('../assets/medsi/smartmed-diagnostics/gallery-reference.js');

// Copy the reference at native resolution. Even an unscaled browser screenshot
// can round the semi-transparent pixels along the edges of the old phones.
module.exports = async function writeComparison(slide, lang, screenshot, file) {
  const {src, axis, split} = galleryReference(slide, lang);
  const {width, height} = await sharp(src).metadata();
  const area = {left:0, top:0, width, height};
  const reference = {...area, [axis]:split};
  const pixels = (input, rect) => sharp(input).extract(rect).ensureAlpha().raw().toBuffer();
  const [canvas, original] = await Promise.all([pixels(screenshot, area), pixels(src, reference)]);
  const stride = reference.width * 4;
  for (let y = 0; y < reference.height; y++) {
    original.copy(canvas, y * width * 4, y * stride, (y + 1) * stride);
  }
  const webp = await sharp(canvas, {raw:{width,height,channels:4}}).webp({lossless:true,effort:2}).toBuffer();
  const saved = await pixels(webp, reference);
  for (let i = 0; i < original.length; i += 4) {
    if (!original[i+3] && !saved[i+3]) continue;
    if (original.readUInt32LE(i) !== saved.readUInt32LE(i)) assert.fail(file + ': changed original at pixel ' + i / 4);
  }
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file, webp);
};
