window.productReady = (async () => {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'en' ? 'en' : 'ru';
  const copy = lang === 'ru' ? {
    maker:'Др. Редди`С Лабораторис Лтд., Индия',
    name:'Кеторол экспресс таблетки диспергируемые в полости рта 10мг N20',
    form:'Таблетки диспергируемые в полости рта',
    from:'от', available:'В наличии в 26 аптеках', pickup:'Отпускается по рецепту • Только самовывоз',
    description:'Описание', disclaimer:'Внешний вид товара может отличаться от\u00a0изображённого на фотографии',
    sku:'Арт:', cart:'Корзина', plan:'Спроси врача 360',
    tagline:'Безлимитные онлайн-консультации врачей по выгодной цене',
    monthly:'799 ₽ / месяц', rewards:'Начисляем баллы за покупку',
    included:'Что входит в подписку?',
    urgent:'Неограниченное число срочных консультаций дежурных терапевтов. Врачи на связи круглосуточно.',
    specialists:'Неограниченные консультации врачей узкого профиля по предварительной записи.',
    cost:'Что входит в стоимость?', lab:'Взятие крови в процедурном кабинете одной из указанных клиник МЕДСИ.',
    buy:'Купить за 799 ₽', promo:'Активировать по промокоду'
  } : {
    maker:"Dr. Reddy's Laboratories Ltd., India",
    name:'Ketorol Express orally disintegrating tablets 10mg N20',
    form:'Orally disintegrating tablets',
    from:'from', available:'In stock in 26 pharmacies', pickup:'Prescription required • Pickup only',
    description:'Description', disclaimer:'Product appearance may differ from the photo',
    sku:'SKU:', cart:'Cart', plan:'Ask a Doctor 360',
    tagline:'Unlimited online doctor consultations at\u00a0a great price',
    monthly:'799 ₽ / month', rewards:'Earn reward points on purchase',
    included:"What's included in the subscription?",
    urgent:'Unlimited urgent consultations with on-duty physicians. Doctors available 24/7.',
    specialists:'Unlimited consultations with specialists by appointment.',
    cost:"What's included in the price?", lab:'Blood sampling in the procedure room at one of the listed MEDSI clinics.',
    buy:'Buy for 799 ₽', promo:'Activate with promo code'
  };
  document.documentElement.lang = lang;
  if (lang === 'en') document.title = 'SmartMed · Product card';
  document.body.classList.toggle('capture', params.has('capture'));
  galleryReference(12, lang).mount(document.querySelector('.comparison'));
  for (const el of document.querySelectorAll('[data-copy]')) el.textContent = copy[el.dataset.copy];
  for (const phone of document.querySelectorAll('.phone')) {
    const indicator = document.createElement('div');
    indicator.className = 'home-indicator';
    phone.append(createSmartMedStatus(), indicator);
  }
  await Promise.all([...document.images].map(image => image.decode()));
  await document.fonts.ready;
  const notice=document.querySelector('.prescription');
  SmartMedAlignment.centerLabel(notice.querySelector('span'),notice);
  for(const label of document.querySelectorAll('[data-chip="bonus"] .smartmed-chip-label'))
    SmartMedAlignment.bonusLabel(label,label.closest('[data-chip="bonus"]'));
})();
