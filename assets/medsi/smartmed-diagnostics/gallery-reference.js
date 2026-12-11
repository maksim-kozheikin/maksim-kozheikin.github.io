// The side showing the pre-redesign app is an immutable crop of the published
// artwork. The same split (in source pixels) is used in HTML and the WebP export.
function galleryReference(slide, lang) {
  const [name, axis, split] = {
    6: ['flow', 'height', 2536],
    7: ['choose', 'width', 1712],
    8: ['card', 'width', 1772],
    9: [lang === 'en' ? 'status-Appointmentt' : 'status-Appointment', 'height', 3136],
    10: ['pharmacy', 'width', 1716],
    11: ['map', 'height', 2000],
    12: ['doctorcard', 'width', 3634],
    13: ['cart', 'height', 2322],
    14: ['loyalty', 'width', 3039]
  }[slide];
  const src = 'assets/' + lang + '-medsi-' + name + '.webp';
  return {
    src, axis, split,
    mount(container) {
      const crop = document.createElement('div');
      Object.assign(crop.style, {position:'absolute', inset:'0', overflow:'hidden', [axis]:split / 4 + 'px'});
      const image = new Image();
      image.src = src;
      image.alt = lang === 'en' ? 'Original interface' : 'Исходный интерфейс';
      Object.assign(image.style, {display:'block', width:(axis === 'width' ? 'auto' : '100%'),
        height:(axis === 'height' ? 'auto' : '100%'), maxWidth:'none'});
      crop.append(image);
      container.prepend(crop);
    }
  };
}
if (typeof module !== 'undefined') module.exports = galleryReference;
