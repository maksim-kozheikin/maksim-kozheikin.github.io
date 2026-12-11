// The archived comparison uses two pharmacy items, not the three in the film.
// Clone the checkout components without running its payment or session scripts.
window.cartReady = (async () => {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'en' ? 'en' : 'ru';
  const local = (ru, en) => lang === 'ru' ? ru : en;
  document.documentElement.lang = lang;
  document.title = 'SmartMed · ' + local('Корзина', 'Cart');
  document.body.classList.toggle('capture', params.has('capture'));
  galleryReference(13, lang).mount(document.querySelector('main'));

  const root = 'assets/medsi/pharmacy-checkout/';
  const response = await fetch(root + 'selected.html');
  if (!response.ok) throw Error('Missing SmartMed checkout');
  const source = document.createElement('template');
  source.innerHTML = await response.text();
  const named = (el, name) => el.querySelector('[data-name="' + name + '"]');
  const component = name => {
    const el = named(source.content, name).cloneNode(true);
    for (const image of el.querySelectorAll('img')) image.src = root + image.getAttribute('src');
    for (const link of [el, ...el.querySelectorAll('a')]) {
      link.removeAttribute('href');
      link.removeAttribute('aria-label');
    }
    return el;
  };
  const instance = id => document.getElementById(id).content.firstElementChild.cloneNode(true);
  const write = (el, ...copy) => {
    const labels = el.querySelectorAll('p');
    if (labels.length !== copy.length) throw Error('Checkout template changed: ' + el.dataset.name);
    labels.forEach((p, i) => p.textContent = copy[i]);
  };
  const money = n => n.toLocaleString('ru-RU') + ' ₽';
  const items = local('2 товара', '2 items');
  const patient = local('Маргарита Назарова', 'Margarita Nazarova');
  const physician = local('Вызов врача', 'Doctor home visit');
  const tests = local('Анализы', 'Lab tests');
  const screens = [
    {
      type:'pharmacy', title:local('Аптека', 'Pharmacy'), subtitle:items, label:items,
      orders:[
        {name:local('Кеторол экспресс таблетки диспергируемые в полости рта 10мг N20', 'Ketorol Express orodispersible tablets, 10 mg, 20 tabs'), price:4860, previous:4960, bonus:48, photo:'170189-imgImg.png'},
        {name:local('Ранкоф РИНО Спрей', 'Rankof RINO nasal spray'), price:430, bonus:4, photo:'170189-imgImg1.png'}
      ],
      address:[local('Аптека №5 на Пречистенке', 'Pharmacy No. 5, Prechistenka'),
        local('Зубовский бульвар, д. 22/39 (вход с улицы Пречистенка)', '22/39 Zubovsky Boulevard (entrance from Prechistenka Street)')]
    },
    {
      type:'visit', title:physician, subtitle:patient, label:local('Услуги', 'Services'),
      orders:[
        {name:local('Прием (осмотр, консультация) врача-невролога на дому, повторный (в пределах М(КАД)/административной границы города) (у детей)', 'Neurologist home visit (examination and consultation), follow-up, within the MKAD ring road / city limits, for children'), price:24420},
        {name:local('Интерпретация результатов пробы с туберкулином / Диаскинтеста (у детей)', 'Interpretation of tuberculin test / Diaskintest results, for children'), price:1220}
      ],
      extra:local('Вызов медсестры', 'Nurse home visit'), fee:1220,
      note:local('В корзине есть медицинские манипуляции, которые должна выполнять медсестра', 'Your cart includes procedures that must be performed by a nurse'),
      address:[local('г. Москва, Багратионовский проезд 34, кв 34', '34 Bagrationovsky Proyezd, apt. 34, Moscow'), ''],
      icon:'entry-tab-home.svg'
    },
    {
      type:'labs', title:tests, subtitle:patient, label:tests,
      orders:[
        {name:local('Биомаркеры функциональной способности печени', 'Liver function biomarkers'), price:4860, results:local('Результаты за 1 день • Требует подготовки', 'Results in 1 day • Preparation required')},
        {name:local('Воспаление суставов', 'Joint inflammation'), price:12400, results:local('Результаты за 12 дней • Требует подготовки', 'Results in 12 days • Preparation required')}
      ],
      extra:local('Взятие крови из периферической вены', 'Peripheral vein blood draw'), fee:200,
      note:local('В корзине есть медицинские манипуляции, которые требуют взятия крови', 'Your cart includes procedures that require a blood sample'),
      address:[local('Клинико-диагностический центр на Солянке', 'Solyanka Clinical Diagnostic Center'),
        local('г. Москва, ул. Солянка, д. 12, стр. 1', '12 Solyanka Street, bldg. 1, Moscow')],
      icon:'entry-visit-place.svg'
    }
  ];

  function product(item) {
    const card = component('Card Pharmacy Product Horizontal');
    card.querySelector('[data-product-photo] img').src = root + 'media/' + item.photo;
    card.querySelector('p').textContent = local('Др. Редди`С Лабораторис Лтд., Индия', "Dr. Reddy's Laboratories Ltd., India");
    write(named(card, 'title + results + prep'), item.name);
    write(named(card, 'Bonus Card Pharmacy Product'), item.bonus);
    write(named(card, 'price'), money(item.price));
    if (item.previous) {
      write(named(card, 'old price'), money(item.previous));
      for (const node of card.querySelectorAll('[hidden]')) node.hidden = false;
    }
    return card;
  }

  function service(item) {
    const card = instance('service');
    card.querySelector('.name').textContent = item.name;
    card.querySelector('strong').textContent = money(item.price);
    if (item.results) card.querySelector('.results').textContent = item.results;
    else card.querySelector('.results').remove();
    return card;
  }

  function required(data) {
    const block = instance('required');
    block.querySelector('h3').textContent = local('Обязательные услуги', 'Required services');
    block.querySelector('p').textContent = data.extra;
    block.querySelector('strong').textContent = money(data.fee);
    block.querySelector('span').textContent = data.note;
    return block;
  }

  function summary(data, sum, discount, total) {
    const card = component('order info');
    write(named(card, 'title'), local('Ваш заказ', 'Your order'));
    write(named(card, 'goods'), data.label, money(sum));
    const second = named(card, 'disconut');
    if (data.extra) {
      write(second, data.extra, money(data.fee));
      named(card, 'total').nextElementSibling.remove();
    } else {
      write(second, local('Скидка', 'Discount'), money(-discount));
      write(named(card, 'total').nextElementSibling, local('Начислим бонусов', "You'll earn"),
        data.orders.reduce((n, item) => n + item.bonus, 0));
    }
    write(named(card, 'total'), local('Итого', 'Total'), money(total));
    return card;
  }

  for (const data of screens) {
    const phone = instance('screen');
    phone.dataset.cart = data.type;
    phone.prepend(createSmartMedStatus());
    phone.querySelector('.close-cart').textContent = local('Закрыть', 'Close');
    phone.querySelector('h2').textContent = data.title;
    phone.querySelector('header p').textContent = data.subtitle;
    phone.querySelector('h1').textContent = local('Корзина', 'Cart');
    phone.querySelector('.items').append(...data.orders.map(data.extra ? service : product));
    const scroll = phone.querySelector('.ph-cart-scroll');
    if (data.extra) scroll.append(required(data));
    const sum = data.orders.reduce((n,item) => n + item.price, 0);
    const discount = data.orders.reduce((n,item) => n + (item.previous || item.price) - item.price, 0);
    const total = sum + (data.fee || 0) - discount;
    scroll.append(summary(data, sum, discount, total));

    const address = component('cell button / pharmacy');
    write(named(address, 'text block'), ...data.address);
    if (data.icon) named(address, 'icon+tile').querySelector('img').src = 'assets/medsi/smartmed-diagnostics/' + data.icon;
    const button = component('Button Pharmacy');
    const count = data.extra ? local('2 услуги', '2 services') : items;
    write(button, count, local('К оформлению', 'Checkout'), (data.extra ? '' : local('от ', 'from ')) + money(total));
    phone.querySelector('footer').append(address, button, component('Home Indicator'));
    document.querySelector('.carts').append(phone);
  }
  await Promise.all([...document.images].map(image => image.decode()));
  await document.fonts.ready;
  for(const label of document.querySelectorAll('[data-name="Bonus Card Pharmacy Product"] p'))
    SmartMedAlignment.bonusLabel(label,label.closest('[data-name="Bonus Card Pharmacy Product"]'));
})();
