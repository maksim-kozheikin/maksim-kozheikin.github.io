/* Imported Figma artboards use several export scales. Their source archives stay
   unchanged. Convert imported coordinates once to the shared 375 px design space,
   then let the gallery scale the complete iframe. New components use native px. */
window.normalizeSmartMed375 = function normalizeSmartMed375(doc, sourceWidth, includeSheet = () => true) {
  if (doc.documentElement.dataset.designWidth === '375') return;
  const factor = 375 / sourceWidth;
  function value(input) {
    return input.replace(/url\([^)]*\)|"[^"]*"|'[^']*'|(-?(?:\d*\.)?\d+)px\b/g, (all, number) => {
      if (number === undefined) return all;
      let px = Number(number) * factor;
      const half = Math.round(px * 2) / 2;
      if (Math.abs(px - half) < .025) px = half;
      return Number(px.toFixed(3)) + 'px';
    });
  }
  function style(declarations) {
    for (const property of [...declarations]) {
      const original = declarations.getPropertyValue(property);
      const scaled = value(original);
      if (scaled !== original) declarations.setProperty(property, scaled, declarations.getPropertyPriority(property));
    }
  }
  const visited = new Set();
  function sheet(source) {
    if (!source || visited.has(source)) return;
    visited.add(source);
    function rules(list) {
      for (const rule of list) {
        if (rule.styleSheet) sheet(rule.styleSheet);
        if (rule.style) style(rule.style);
        if (rule.cssRules) rules(rule.cssRules);
      }
    }
    rules(source.cssRules);
  }
  for (const source of doc.styleSheets) if (includeSheet(source.href || '')) sheet(source);
  for (const element of doc.querySelectorAll('[style]')) style(element.style);
  doc.documentElement.dataset.designWidth = '375';
  doc.documentElement.style.setProperty('--sm-unit', '1px');
  doc.documentElement.style.setProperty('--smartmed-chip-unit', '1px');
};
