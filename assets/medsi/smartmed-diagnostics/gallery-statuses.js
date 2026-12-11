window.statusesReady = (async () => {
  const params = new URLSearchParams(location.search);
  const ru = params.get('lang') !== 'en';
  const t = (russian, english) => ru ? russian : english;
  document.documentElement.lang = t('ru', 'en');
  if (!ru) document.title = 'SmartMed · Appointment statuses';
  document.body.classList.toggle('capture', params.has('capture'));
  const media = 'assets/medsi/smartmed-diagnostics/';
  const pharmacy = 'assets/medsi/pharmacy-checkout/media/';
  const title = t('Описание записи', 'Appointment details');
  const patient = t('Назарова Маргарита Юрьевна', 'Nazarova Margarita Yuryevna');
  const april = t('19 апреля, четверг, в 09:40', 'Thursday, April 19 at 9:40 AM');
  const clinic = t('Клинико-диагностический центр<br>на Красной Пресне', 'Krasnaya Presnya Clinical Diagnostic Center');
  const address = t('г. Москва, ул. Солянка, д. 12, стр. 1', '12 Solyanka Street, bldg. 1, Moscow');
  const specialty = t('Гастроэнтеролог', 'Gastroenterologist');
  const paid = t('Приём оплачен', 'Appointment paid');
  const arrow = '<img class="arrow" src="' + pharmacy + '171075-imgArrowRight16Px.svg" alt="">';
  const pic = file => '<img src="' + media + file + '" alt="">';
  const response = await fetch('medsi-diagnostics-booking.html');
  if (!response.ok) throw Error('Missing appointment template');
  const booking = new DOMParser().parseFromString(await response.text(), 'text/html');
  galleryReference(9, document.documentElement.lang).mount(document.querySelector('.comparison'));
  const clone = (doc, selector) => document.importNode(doc.querySelector(selector), true);
  const find = root => selector => root.querySelector(selector);

  function completedActions(q) {
    q('.booking-status').insertAdjacentHTML('afterend',
      '<button class="rate">' + t('Оцените приём', 'Rate your appointment') +
      '<span>' + ('<img src="' + pharmacy + '171075-imgFavorite24Px.svg" alt="">').repeat(5) + '</span>' + arrow + '</button>');
    const products = [40, 37, 38, 36, 39, 41].map(n =>
      '<img src="' + pharmacy + '169193-imgImage' + n + '.png" alt="">').join('');
    q('.booking-details').insertAdjacentHTML('afterbegin',
      '<div class="links"><button><span>' + t('Документы', 'Documents') + '</span>' + arrow + '</button>' +
      '<button><span>' + t('Направления', 'Referrals') + '</span>' + arrow + '</button></div>' +
      '<article class="assigned"><h2>' + t('Назначенные вам', 'Prescribed for you') + arrow + '</h2>' +
      '<div>' + products + '<span class="smartmed-chip" data-chip="account">+4</span></div></article>');
  }

  function appointment(phone, state) {
    const online = state === 'unpaid';
    const done = state === 'completed';
    const cancelled = state === 'cancelled';
    phone.classList.add('booking-phone');
    phone.dataset.state = 'booked';
    phone.append(createSmartMedStatus(), clone(booking, '.booking-content'), clone(booking, '.home-indicator'));
    const q = find(phone);
    q('.navigation-title').remove();
    q('.booking-intro').remove();
    phone.querySelectorAll('[data-booked]').forEach(el => el.hidden = false);
    q('.appointment-title h1').textContent = title;
    if (done || cancelled) q('.appointment-title button').remove();
    if (cancelled) {
      q('.booking-status').innerHTML = '<span class="cross">' + pic('appointment-cross.svg') + '</span>' +
        '<h2>' + t('Приём отменён', 'Appointment cancelled') + '</h2><p>' +
        t('Попробуйте записаться ещё раз', 'Try booking again') + '</p><button>' +
        t('Выбрать другое время', 'Choose another time') + '</button>';
    } else {
      q('.booking-status-row p').innerHTML = online
        ? t('Вы записаны<br>на онлайн-консультацию', 'Your online consultation is booked')
        : done ? t('Приём в клинике завершён', 'Clinic appointment completed')
          : t('Вы записаны на приём<br>в клинику', 'Your clinic appointment is booked');
      q('#payment-status').textContent = online ? t('Приём не оплачен', 'Appointment not paid') : paid;
      if (online) q('.booking-primary').textContent = t('Оплатить', 'Pay') + ' 3 200,00 ₽';
      else {
        q('.payment-status-icons').setAttribute('data-paid', '');
        q('.booking-primary').remove();
      }
      if (done) {
        q('.booking-status-row > img').replaceWith(q('.payment-status-icons').cloneNode(true));
        completedActions(q);
      }
    }
    if (state === 'paid') q('.room').textContent = t('Кабинет 414', 'Room 414');
    else q('.room').remove();
    if (!cancelled) {
      q('.exam-heading img').src = media + (online ? 'entry-visit-online.svg' : 'entry-visit-place.svg');
      q('.exam-heading h2').textContent = online ? t('Онлайн-консультация', 'Online consultation') : t('Приём в клинике', 'In-clinic appointment');
    } else q('.exam-heading h2').textContent = t('Диагностика', 'Diagnostics');
    const [type, service, doctor, person, length, date, site, street, price] = q('.exam-fields').children;
    function field(row, label, value) {
      row.querySelector('dt').textContent = label;
      row.querySelector('dd').textContent = value;
    }
    const general = t('Терапевт', 'General practitioner');
    if (cancelled) {
      field(type, t('Вид диагностики', 'Diagnostic type'), t('Ультразвуковая диагностика', 'Ultrasound'));
      field(service, t('Услуга', 'Service'), t(
        'УЗИ-скрининг при сроке беременности 11-14 недель по оценке антенатального развития плода для выявления хромосомных аномалий, пороков развития, рисков задержки роста плода, преждевременных родов',
        'Ultrasound screening at 11–14 weeks of pregnancy to assess antenatal fetal development and detect chromosomal abnormalities, malformations, and risks of fetal growth restriction and preterm birth'));
      service.classList.add('service');
      q('.prepare strong').textContent = t('Информация о подготовке', 'How to prepare');
      q('.prepare small').textContent = t('Не забудьте ознакомиться', 'Please review before your visit');
      length.remove();
    } else {
      field(type, t('Специализация врача', "Doctor's specialty"), online ? general : specialty);
      service.remove();
      field(length, t('Длительность приёма', 'Appointment length'), (online ? '20' : '30') + t(' минут', ' minutes'));
    }
    const name = online ? t('Корниенко Елена Дмитриевна', 'Kornienko Elena Dmitrievna') :
      t('Мухамадалиев Анваржон Угли', 'Mukhamadaliev Anvarzhon Ugli');
    doctor.classList.add('physician');
    const photo=smartMedDoctorCard.portrait({image:online?'gallery-kornienko.webp':'gallery-mukhamadaliev.webp'},'dt');
    const description=document.createElement('dd');
    const detail=document.createElement('small');
    detail.textContent=(online || (!ru && state === 'paid') ? general : specialty)+t(' • Стаж 12 лет',' • 12 YOE');
    description.append(name,detail);
    const arrow=document.createElement('img');
    arrow.src=pharmacy+'171075-imgArrowRight16Px.svg';
    arrow.alt='';
    doctor.replaceChildren(photo,description,arrow);
    field(person, t('Пациент', 'Patient'), patient);
    field(date, t('Дата и время', 'Date and time'), t(cancelled ? '19 апреля в 09:40, четверг' : '23 августа в 08:45, четверг', april));
    date.classList.add('date');
    const note = document.createElement('span');
    note.textContent = online ? t('Указано ваше местное время', 'Times shown in your local time') :
      t('Указано местное время клиники', "Times shown in the clinic's local time");
    q('.exam-note').replaceChildren(q('.exam-note img'), note);
    site.remove();
    street.remove();
    price.classList.add('cost');
    field(price, t('Стоимость', 'Price'), online || cancelled ? '3 200 ₽' : '10 400 ₽');
    if (online && ru) q('.clinic-card').remove();
    else {
      q('.clinic-address strong').innerHTML = t(clinic, 'Krasnaya Presnya Clinical<br>Diagnostic Center');
      const addressText = document.createElement('span');
      addressText.textContent = address;
      q('.clinic-address p').replaceChildren(q('.clinic-address img'), addressText);
    }
    if (done || cancelled) q('.cancel-appointment').remove();
    else q('.cancel-appointment').lastChild.textContent = t('Отменить запись', 'Cancel appointment');
  }

  // Match the exported canvas, including the different online receipt lengths.
  // Every source phone is 375 px wide. Its complete frame is scaled to the original export.
  const states = ['unpaid', 'paid', 'completed', 'cancelled'];
  const frames = [
    [4, 3268, 1384, t(3832, 4600)], [1486, 3268, 1388, 4600],
    [2970, 3268, 1388, 5096], [4454, 3268, 1388, 5256]
  ];
  frames.forEach(([x, y, width, height], col) => {
    const phone = document.createElement('section');
    phone.className = 'phone ' + states[col];
    Object.assign(phone.style, {
      left: (x + 2) / 4 + 'px', top: (y + 2) / 4 + 'px',
      width: '375px', height: (height - 4) * 375 / (width - 4) + 'px',
      transform:'scale(' + (width - 4) / (4 * 375) + ')'
    });
    appointment(phone, states[col]);
    phone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    document.querySelector('.comparison').append(phone);
  });
  await Promise.all([...document.images].map(img => img.decode()));
  await document.fonts.ready;
  for (const content of document.querySelectorAll('.booking-content')) {
    const details = content.querySelector('.booking-details');
    const radius = parseFloat(getComputedStyle(details).borderTopLeftRadius);
    content.style.setProperty('--gradient-height', Math.ceil(details.offsetTop + radius) + 'px');
  }
})();
