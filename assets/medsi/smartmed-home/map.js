// Slide 11 uses the actual checkout map, pins and bottom sheet. All storyboard
// changes here are confined to the four gallery frames.
window.mapReady = (async () => {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'en' ? 'en' : 'ru';
  const ru = lang === 'ru';
  document.documentElement.lang = lang;
  document.body.classList.toggle('capture', params.has('capture'));
  if (!ru) document.title = 'SmartMed · Choosing a pharmacy on the map';
  galleryReference(11, lang).mount(document.querySelector('main'));

  const labels = {
    'Pharmacy':'Аптеки', 'Moscow and МО':'Москва и МО', 'Search':'Найти',
    'All pharmacies':'Все аптеки', 'All in stock':'Всё в наличии', 'Medsi':'Медси',
    'Favorites':'Избранное', 'Select a pharmacy to continue':'Выберите аптеку, чтобы продолжить',
    'Pharmacy No. 5 on Prechistenka':'Аптека №5 на Пречистенке',
    '22/39 Zubovsky Boulevard':'Зубовский бульвар, д. 22/39',
    'Ready in 3 mins':'Готово через 3 мин', '2.4 km':'2,4 км', 'Park Kultury':'Парк культуры',
    'Mon–Fri: 08:00–21:00 • Sat–Sun: 09:00–19:00':'Пн–Пт: 08:00–21:00 • Сб–Вс: 09:00–19:00',
    'In stock':'В наличии', 'Select pharmacy':'Выбрать аптеку', '1 pc.':'1 шт.',
    'Normotim lozenges':'Нормотим, таблетки для рассасывания',
    'Heptral 400 mg':'Гептрал 400 мг', 'Rancofor Rino nasal spray':'Ранкоф Рино, спрей назальный'
  };
  const streets = {
    'Gogolevsky Square':'Гоголевский сквер', 'Garden Square':'Садовый сквер',
    'Prechistenka St':'ул. Пречистенка', 'Zubovsky Blvd':'Зубовский б-р',
    'Ostozhenka St':'ул. Остоженка', 'Moskva River':'Москва-река',
    'Trubetskoy Park':'Парк Трубецких', 'Khamovniki':'Хамовники', 'Yakimanka':'Якиманка'
  };
  const board = 'assets/medsi/pharmacy-storyboard/';
  async function read(file) {
    const res = await fetch(board + file);
    if (!res.ok) throw Error('Missing pharmacy source: ' + file);
    return res.text();
  }
  const city = ru && read('media/pharmacy-city.svg').then(source => {
    for (const [name, value] of Object.entries(streets)) source = source.replace(name, value);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
  });
  const zoomFrame = read('117507.html').then(html => new DOMParser().parseFromString(html,'text/html'));
  const pinSelector = '[data-name="Map Pin Detailed Analyzes Pharmacy"]';

  function localize(doc) {
    const text = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    while (text.nextNode()) {
      const node = text.currentNode;
      const key = node.data.trim();
      if (!key) continue;
      // Keep availability in sync with the three items from the preceding slide.
      if (/^[123] of [34]$/.test(key)) node.data = key[0] + (ru ? ' из 3' : ' of 3');
      else if (ru && Object.hasOwn(labels, key)) node.data = node.data.replace(key, labels[key]);
      else if (key === 'Moscow and МО') node.data = 'Moscow and MO';
    }
  }

  async function setMap(doc, zoomed) {
    doc.defaultView.seekMapZoom(zoomed ? 1.48 : 1);
    const scene = doc.querySelector('[data-name="Pharmacy - Cart - Map"]');
    if (zoomed) {
      // The zoomed storyboard has full blue partner labels in place of dots.
      const frame = await zoomFrame;
      for (const marker of scene.querySelectorAll('.ph-zoom-marker')) marker.remove();
      for (const source of frame.querySelectorAll(pinSelector)) {
        if (source.dataset.nodeId === '2648:117580') continue; // already on the checkout map
        const marker = doc.importNode(source, true);
        if (source.closest('[data-name="Container Нижняя шторка"]')) {
          marker.style.top = (parseFloat(source.style.top) + 305) + 'px';
        }
        scene.append(marker);
      }
    } else {
      doc.documentElement.style.setProperty('--ph-blue-pins', 1);
      // Separate the overlapping price labels and partner dots at the wide zoom level.
      const places = {'117759':[25,211], '117823':[70,236], '117839':[131,208], '117791':[43,281],
        '117730':[153,185], '117731':[62,192]};
      for (const [id, [x, y]] of Object.entries(places)) {
        const marker = scene.querySelector('[data-node-id="2648:' + id + '"]');
        Object.assign(marker.style, {left:x+'px', top:y+'px'});
      }
    }
  }

  async function mount(view) {
    const article = document.createElement('article');
    const frame = document.createElement('iframe');
    const step = view === 'zoom' ? 'map' : view;
    article.dataset.view = view;
    frame.title = view;
    const loaded = new Promise((resolve, reject) => {
      frame.onload = resolve;
      frame.onerror = () => reject(Error('Missing checkout frame: ' + view));
    });
    frame.src = 'assets/medsi/pharmacy-checkout/choose.html?motion&step=' + step + (view === 'stock' ? '&favorite' : '');
    article.append(frame, createSmartMedStatus());
    document.querySelector('.maps').append(article);
    await loaded;
    const subframe = frame.contentDocument.querySelector('.ph-picker iframe');
    // The original 224px frames already match the gallery. Skip the player's 1.674× zoom.
    Object.assign(subframe.style, {transform:'none', height:'485px'});
    const doc = subframe.contentDocument;
    doc.documentElement.lang = lang;
    doc.documentElement.dataset.view = view;
    const css = doc.createElement('link');
    css.rel = 'stylesheet';
    css.href = '../smartmed-home/map.css';
    const styled = new Promise((resolve, reject) => {
      css.onload = resolve;
      css.onerror = () => reject(Error('Missing gallery map styles'));
    });
    doc.head.append(css);
    if (step === 'map') await setMap(doc, view === 'zoom');
    if (ru) doc.querySelector('.ph-map-zoom img').src = await city;
    localize(doc);
    for (const chip of doc.querySelectorAll('[data-name="Chips"] > div, .ph-chip-row > .ph-map-chip')) {
      chip.classList.add('smartmed-chip');
      chip.dataset.chip = 'filter';
      chip.querySelector('p, .ph-chip-label').classList.add('smartmed-chip-label');
    }
    await styled;
    await Promise.all([doc.fonts.ready, ...Array.from(doc.images, img => img.decode())]);
    if (step !== 'map') doc.defaultView.seekPharmacySheet(view === 'stock' ? 1 : 0);
    normalizeSmartMed375(doc, 224);
    const source = doc.querySelector('body > [data-name="Conten for mockup"]');
    if (source) source.style.width = '375px';
    for(const label of doc.querySelectorAll('.ph-pin-count p'))
      SmartMedAlignment.centerLabel(label,label.closest('.ph-pin-count'));
    for(const label of doc.querySelectorAll('.ph-product-bonus .ph-chip-label'))
      SmartMedAlignment.bonusLabel(label,label.closest('.ph-product-bonus'));
    Object.assign(subframe.style,{width:'375px',height:(485 * 375 / 224)+'px',transform:'none'});
    Object.assign(frame.style,{width:'375px',height:(485 * 375 / 224)+'px',transform:'scale('+224/375+')',transformOrigin:'top left'});
  }

  await Promise.all(['map','zoom','details','stock'].map(mount));
  await Promise.all([...document.images].map(img => img.decode()));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
})();
