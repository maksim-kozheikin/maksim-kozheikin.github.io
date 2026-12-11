/* One doctor-card template for the picker, gallery and booking flow. */
(() => {
  const media = 'assets/medsi/smartmed-diagnostics/';
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function image(file, className) {
    const img = node('img', className);
    img.src = media + file;
    img.alt = '';
    return img;
  }
  function lines(element, text) {
    String(text).split('\n').forEach((line, i) => {
      if (i) element.append(document.createElement('br'));
      element.append(line);
    });
    return element;
  }
  function portrait(data, tag = 'div') {
    const element = node(tag, 'portrait' + (data.premium ? ' portrait-premium' : ''));
    if (data.imageHeight) element.style.setProperty('--portrait-image-height', data.imageHeight);
    if (data.imagePosition) element.style.setProperty('--portrait-image-position', data.imagePosition);
    element.append(image(data.image));
    return element;
  }
  function slots(times, label, booking) {
    const element = node(booking ? 'form' : 'div', 'slots');
    element.setAttribute('aria-label', label);
    if (booking) {
      element.action = 'medsi-diagnostics-booking.html';
      const input = node('input');
      Object.assign(input, {type:'hidden', name:'flow', value:'clinic', disabled:true});
      element.append(input);
    }
    for (const time of times) {
      const button = node('button', 'smartmed-chip', time === null ? undefined : time);
      button.dataset.chip = 'time';
      button.type = booking && time === '11:20' ? 'submit' : 'button';
      if (time === null) {
        button.setAttribute('aria-label', 'More appointment times');
        button.append(image('frame1851039804.svg'));
      }
      element.append(button);
    }
    return element;
  }
  function create(data) {
    const card = node(data.premium ? 'div' : 'article', 'doctor-card' + (data.premium ? '' : ' listed-doctor'));
    if (data.id) card.id = data.id;
    card.dataset.doctorComponent = '';
    const header = node('header', 'doctor');
    const meta = node('div', 'doctor-meta');
    meta.append(lines(node('h2'), data.name), node('p', '', data.details));
    header.append(portrait(data), meta, image('16pxarrowdropdown44m56l.svg', 'forward'));
    const appointment = node('div', 'appointment');
    const price = node('p', 'price');
    price.append(node('strong', '', data.price));
    if (data.note) price.append(node('span', '', data.note));
    appointment.append(price);
    data.clinics.forEach((clinic, i) => {
      const place = node('p', 'place');
      place.append(image('12pxcardplace.svg'), lines(node('span'), clinic.name));
      appointment.append(place, slots(clinic.times, clinic.label || 'In-clinic times', data.booking && i === 0));
    });
    if (data.onlineTimes?.length) {
      const online = node('div', 'online');
      const label = node('p');
      label.append(image('12pxcardonline.svg'), node('span', '', data.onlineLabel || 'Online consultation'));
      online.append(label, slots(data.onlineTimes, 'Online consultation times'));
      appointment.append(online);
    }
    card.append(header, appointment);
    if (!data.premium) return card;
    const premium = node('article', 'premium');
    if (data.onlySeptember20) premium.setAttribute('data-only-september-20', '');
    premium.hidden = Boolean(data.hidden);
    premium.append(node('div', 'premium-label', data.premiumLabel || 'Premium department'), card);
    return premium;
  }
  const clinicTimes = ['08:45', '11:20', '12:50', '13:20', '20:40', null];
  const onlineTimes = clinicTimes.slice(0, 4);
  const defaultDoctors = [
    {
      name:'Kvasenko Sergey Borisovich', details:'Ultrasound • 12 YOE',
      image:'doctor-kvasenko.png', premium:true, onlySeptember20:true, hidden:true,
      price:'10 400 ₽ • 60 min', note:'Extended appointment',
      clinics:[{name:'Clinical and Diagnostic Center in Grokholsky Lane', times:clinicTimes}], onlineTimes
    },
    {
      id:'zimin-card', name:'Zimin Yuri Borisovich', details:'Gastroscopy • 10 YOE',
      image:'doctor-zimin-square.png', price:'5 000 ₽ • 30 min', booking:true,
      clinics:[{name:'Clinical and Diagnostic Center on Solyanka', times:clinicTimes}], onlineTimes
    },
    {
      name:'Kolyvanova Marina\nVyacheslavovna', details:'Gastroscopy • 14 YOE',
      image:'doctor-kolyvanova.png', imageHeight:'113.51%', imagePosition:'top', price:'5 000 ₽ • 30 min',
      clinics:[
        {name:'Clinical and Diagnostic Center on Solyanka', times:clinicTimes},
        {name:'Multidisciplinary Medical Center\nMEDSI Michurinsky', times:['15:45','16:20','17:50','18:20','18:40',null]}
      ], onlineTimes
    }
  ];
  window.smartMedDoctorCard = {create, portrait, defaultDoctors};
  document.querySelectorAll('[data-smartmed-doctors]').forEach(placeholder => {
    placeholder.replaceWith(...defaultDoctors.map(create));
  });
})();
