/* Align painted MTS Sans glyphs, rather than the font's oversized line box. */
window.SmartMedAlignment = (() => {
  function ink(element, sample) {
    const doc = element.ownerDocument;
    const view = doc.defaultView;
    const saved = [element.style.transform, element.style.translate];
    element.style.transform = 'none';
    element.style.translate = 'none';
    const style = view.getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const scale = box.width / parseFloat(style.width) || element.currentCSSZoom || 1;
    const marker = doc.createElement('span');
    marker.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline';
    const br = element.querySelector('br');
    element.insertBefore(marker, br || null);
    const baseline = marker.getBoundingClientRect().top;
    marker.remove();
    const context = doc.createElement('canvas').getContext('2d');
    context.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    const text = br ? element.firstChild.textContent : element.textContent;
    const metrics = context.measureText(sample || text.trim());
    const center = baseline + (metrics.actualBoundingBoxDescent - metrics.actualBoundingBoxAscent) * scale / 2;
    [element.style.transform, element.style.translate] = saved;
    return {center, scale};
  }
  function centerLabel(label, container, reference) {
    const measured = ink(label);
    const box = container.getBoundingClientRect();
    const target = reference ? ink(reference).center : box.top + box.height / 2;
    const correction = Number(container.ownerDocument.defaultView.getComputedStyle(container).getPropertyValue('--smartmed-label-adjust')) || 0;
    label.style.setProperty('translate', 'none', 'important');
    label.style.setProperty('transform', 'translateY(' + ((target - measured.center) / measured.scale + correction).toFixed(3) + 'px)', 'important');
  }
  function alignIcon(image, label, cap = false) {
    const doc = image.ownerDocument;
    image.style.transform = 'none';
    image.style.translate = 'none';
    const box = image.getBoundingClientRect();
    const scale = box.width / parseFloat(doc.defaultView.getComputedStyle(image).width);
    const canvas = doc.createElement('canvas');
    canvas.width = canvas.height = 96;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, 96, 96);
    const pixels = context.getImageData(0, 0, 96, 96).data;
    let top = 96, bottom = -1;
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
      if (pixels[(y * 96 + x) * 4 + 3] > 127) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
    }
    if (bottom < 0) return;
    const center = box.top + (top + bottom + 1) / 192 * box.height;
    // Pins align with the capitals on the first line; descenders hang below.
    image.style.translate = '0 ' + ((ink(label, cap ? 'H0' : undefined).center - center) / scale).toFixed(3) + 'px';
  }
  function bonusLabel(label, container) {
    container.dataset.bonusKind = /^\d+$/.test(label.textContent.trim()) ? 'number' : 'text';
    centerLabel(label, container);
  }
  function doctorCards(root = document) {
    root.querySelectorAll('.doctor-card .place, .doctor-card .online > p').forEach(row => {
      const image = row.querySelector('img'), label = row.querySelector('span');
      if (image && label) alignIcon(image, label, row.classList.contains('place'));
    });
  }
  return {ink, centerLabel, bonusLabel, alignIcon, doctorCards};
})();
