// Use the pharmacy storyboard's own images, order, cart state and totals.
async function prepareSmartMedPharmacy(doc, lang) {
  doc.documentElement.lang = lang;
  doc.documentElement.classList.add('ph-capture');
  const sheet = doc.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = '../smartmed-home/pharmacy.css';
  const styled = new Promise((resolve, reject) => {
    sheet.onload = resolve;
    sheet.onerror = () => reject(Error('Missing pharmacy gallery styles'));
  });
  doc.head.append(sheet);
  const home = doc.querySelector('.ph-home');
  for (const button of home.querySelectorAll('[data-add]:not([aria-pressed="true"])')) button.click();
  home.querySelector('.ph-cart-dock').style.setProperty('--cart-reveal', '1');
  if (lang === 'ru') {
    const labels = {
      'Pharmacies MEDSI':'Аптеки МЕДСИ', 'Ready order from 3 minutes':'Готовый заказ от 3 минут', 'Orders':'Заказы',
      'All promotions':'Все акции', 'and discounts':'и скидки', 'Pick up your order before June 18, 18:00':'Заберите заказ до 18 июня, 18:00',
      'Assigned to you':'Назначены вам', 'Catalog':'Каталог', 'Help with':'Помощь при', 'varicose veins':'варикозе',
      'Anxiety':'Тревога', 'and stress':'и стресс', 'Allergy Remedies':'От аллергии', 'Contraception':'Контрацепция',
      'and planning':'и планирование', 'Dietary supplement':'БАДы', 'Mother':'Мама', 'and baby':'и малыш',
      'Sun protection':'Защита от солнца', 'Medical':'Медицинские', 'goods':'товары', '3 products':'3 товара', 'Cart':'Корзина'
    };
    const walk = doc.createTreeWalker(home, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode, key = node.data.trim();
      if (Object.hasOwn(labels, key)) node.data = node.data.replace(key, labels[key]);
      if (key.includes('Ready for delivery')) node.data = '№24247494 • Готов к выдаче';
    }
    const total = home.querySelector('.ph-cart-link [data-total]');
    total.textContent = total.textContent.replace('from ', 'от ');
    const input = home.querySelector('input[type=search]');
    input.placeholder = 'По лекарствам';
    input.setAttribute('aria-label', 'Поиск по лекарствам');
  }
  await styled;
  normalizeSmartMed375(doc, 413.371, href => /(?:design\.css|home\.css|smartmed-home\/pharmacy\.css)$/.test(href.split('?')[0]));
  home.style.width = '375px';
  home.style.setProperty('--pharmacy-scale', '1');
  home.style.setProperty('--sm-unit', '1px');
  home.querySelector('[data-node-id="2703:169165"]').classList.add('ph-ready-widget');
  home.querySelector('[data-node-id="2703:169167"]').classList.add('ph-ready-frame');
  home.querySelector('[data-node-id="2703:169168"]').classList.add('ph-ready-header');
  const nativeSheet=doc.createElement('link');
  nativeSheet.rel='stylesheet';
  nativeSheet.href='../smartmed-home/pharmacy-native.css';
  const nativeReady=new Promise((resolve,reject)=>{nativeSheet.onload=resolve;nativeSheet.onerror=reject});
  doc.head.append(nativeSheet);
  await nativeReady;
  await doc.fonts.ready;
  await Promise.all([...doc.images].filter(img => img.width && img.getBoundingClientRect().top < doc.documentElement.clientHeight).map(img => img.decode()));
}
