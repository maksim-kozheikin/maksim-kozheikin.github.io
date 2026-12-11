// The gallery mounts the actual storyboard pages. Keep the ultrasound example
// and its translations local to this slide, independent of the video scenario.
window.flowReady=(async()=>{
  const params=new URLSearchParams(location.search);
  const ru=params.get('lang')!=='en';
  document.documentElement.lang=ru?'ru':'en';
  if(!ru)document.title='SmartMed · Booking flow';
  document.body.classList.toggle('capture',params.has('capture'));
  const root=document.querySelector('main');
  const media='assets/medsi/smartmed-diagnostics/';
  const exam=ru?'Ультразвуковая диагностика':'Ultrasound';
  const service=ru
    ? 'УЗИ-скрининг при сроке беременности 11-14 недель по оценке антенатального развития плода для выявления хромосомных аномалий, пороков развития, рисков задержки роста плода, преждевременных родов'
    : 'Ultrasound screening at 11–14 weeks of pregnancy to assess antenatal fetal development and detect chromosomal abnormalities, malformations, and risks of fetal growth restriction and preterm birth';
  const modernRu={
    ...smartMedEntryRu,
    'Wednesday, September 20':'20 сентября, среда',VHI:'ДМС',Premium:'Премиум',
    '08:40 • Allergist-immunologist • Clinic on Solyanka':'08:40 • Аллерголог-иммунолог • Клиника на Солянке',
    '13:20 • Bariatric surgeon • Online consultation':'13:20 • Бариатрический хирург • Онлайн-консультация',
    'Extended appointment':'Расширенный приём','10 400 ₽ • 60 min':'10 400 ₽ • 60 мин',
    '5 000 ₽ • 30 min':'5 000 ₽ • 30 мин','Zimin Yuri Borisovich':'Зимин Юрий Борисович',
    Diagnostics:'Диагностика','Maria Nazarova • Step 2 of 3':'Мария Назарова • Шаг 2 из 3',
    'Maria Nazarova • Step 3 of 3':'Мария Назарова • Шаг 3 из 3',Ultrasound:'УЗИ',Clinic:'Клиника',
    'Full month':'Весь месяц',Mon:'ПН',Tue:'ВТ',Wed:'СР',Thu:'ЧТ',Fri:'ПТ',Sat:'СБ',Sun:'ВС',
    "Times shown in each clinic's local time":'Указано местное время клиник','Premium department':'Premium Отделение',
    'Kvasenko Sergey Borisovich':'Квасенко Сергей Борисович','Ultrasound • 12 YOE':'УЗИ • Стаж 12 лет',
    'Clinical and Diagnostic Center in Grokholsky Lane':'Клинико-диагностический центр на Солянке',
    'Online consultation':'Онлайн-консультация','Confirm your details':'Подтвердите данные',
    'Without a referral, the exam is charged':'Без направления диагностика является платной',
    'Exam type':'Вид диагностики',Service:'Услуга','How to prepare':'Информация о подготовке',
    'Please review before your visit':'Не забудьте ознакомиться','Book diagnostics':'Записаться на диагностику',
    'Booking…':'Идёт запись','By tapping "Book diagnostics"':'Нажимая «Записаться» я принимаю',
    'I accept':'условия','the terms and conditions':'публичной оферты',
    'This will take a moment.':'Подтверждение займёт немного времени.',
    "We'll send you a push notification.":'Мы отправим push-уведомление.',
    'Appointment details':'Описание записи','Your diagnostic exam is booked':'Вы записаны на диагностику',
    'Appointment not paid':'Приём не оплачен','Room 414':'Кабинет 414',Doctor:'Врач',Patient:'Пациент',
    'Maria Nazarova':'Мария Назарова','Appointment length':'Длительность приёма','Date and time':'Дата и время',
    'Clinic address':'Адрес клиники',Price:'Стоимость','Cancel appointment':'Отменить запись',
    "Times shown in the clinic's local time":'Указано местное время клиники',
    'Clinical and Diagnostic Center on Solyanka':'Клинико-диагностический центр на Солянке',
    '12 Solyanka Street, bldg. 1, Moscow':'г. Москва, ул. Солянка, д. 12, стр. 1'
  };
  function translate(doc,copy){
    const walk=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);
    while(walk.nextNode()){
      const n=walk.currentNode,k=n.data.trim();
      if(Object.hasOwn(copy,k))n.data=n.data.replace(k,copy[k]);
    }
  }
  function picker(doc){
    doc.defaultView.selectDiagnosticDay(20);
    if(ru)translate(doc,modernRu);
    // The animation's second card is Zimin. Keep his photo and name together.
    doc.querySelector('#zimin-card .doctor p').textContent=ru?'УЗИ • Стаж 10 лет':'Ultrasound • 10 YOE';
  }
  function booking(doc){
    const q=s=>doc.querySelector(s);
    if(ru){
      translate(doc,modernRu);
      q('.referral h2').innerHTML='Без направления<br>диагностика является платной';
      q('.referral p').innerHTML='При записи по <strong>ДМС за 0 ₽</strong> убедитесь,<br>что у вас есть направление на диагностику. Уточните стоимость в клинике перед приёмом';
      q('.exam-field:nth-child(7) dt').textContent='Клиника';
    }
    const fields=doc.querySelectorAll('.exam-fields dd');
    fields[0].textContent=exam;
    fields[1].textContent=service;
    fields[2].textContent=ru?'Квасенко Сергей Борисович':'Kvasenko Sergey Borisovich';
    fields[4].textContent=ru?'30 мин':'30 min';
    if(ru)fields[5].textContent='20 сентября, среда, в 11:20';
    fields[8].textContent='3 200 ₽';
    q('#appointment-payment').textContent=ru?'Оплатить 3 200 ₽':'Pay 3 200 ₽';
    q('.payment-sheet').remove();
  }
  // Only the new row uses the interactive templates.
  const scenes=[
    ['select','picker',0],['transition','omitted',1204],['booking','confirm',2407],
    ['booking','booking',3613],['booking','booked',ru?4817:4813]
  ];
  const response=await fetch('medsi-diagnostics-animation.html');
  if(!response.ok)throw Error('Could not load SmartMed system bars');
  const video=new DOMParser().parseFromString(await response.text(),'text/html');
  // 7/28 embeds this same picker alone, at the origin of its own viewport.
  const pickerOnly=params.get('scene')==='picker';
  if(!pickerOnly)galleryReference(6,document.documentElement.lang).mount(root);
  const frames=pickerOnly?scenes.slice(0,1):scenes;
  await Promise.all(frames.map(async([type,state,x])=>{
    const cell=document.createElement('section');
    const frame=document.createElement('iframe');
    frame.title=state;
    // Chromium rounds iframe layout positions to whole CSS pixels.
    cell.style.left=Math.floor(x/4)+'px';
    cell.style.transform='translateX('+(x%4)/4+'px)';
    cell.style.top=pickerOnly?'0':'669px';
    frame.src='medsi-diagnostics-'+type+'.html?state='+(state==='booking'?'confirm':state);
    const loaded=new Promise(resolve=>frame.onload=resolve);
    cell.append(frame);
    root.append(cell);
    await loaded;
    const doc=frame.contentDocument;
    if(type==='select'||type==='booking'){
      doc.documentElement.classList.add('motion-screen');
      cell.append(video.querySelector('.system-home').cloneNode(true));
    }
    if(type!=='transition'){
      const bar=createSmartMedStatus();
      bar.className='system-bar';
      cell.append(bar);
    }
    doc.documentElement.lang=document.documentElement.lang;
    const style=doc.createElement('link');
    style.rel='stylesheet';
    style.href=media+'gallery-flow.css';
    const styled=new Promise((resolve,reject)=>{style.onload=resolve;style.onerror=reject});
    doc.head.append(style);
    if(type==='select')picker(doc);
    if(type==='booking'){
      booking(doc);
      // The animation keeps the confirmation screen mounted during submission.
      if(state==='booking'){
        const button=doc.querySelector('#submit-booking');
        button.disabled=true;
        button.setAttribute('aria-busy','true');
        button.querySelector('.submit-label').setAttribute('aria-hidden','true');
        button.querySelector('.submit-progress').setAttribute('aria-hidden','false');
        const action=doc.querySelector('.booking-action');
        action.style.setProperty('--booking-progress','1');
        action.style.setProperty('--booking-copy-progress','1');
      }
    }
    doc.querySelector('.phone').inert=true;
    await styled;
    await Promise.all([...doc.images].map(img=>img.decode()));
    await doc.fonts.ready;
    if(type==='select')doc.defaultView.SmartMedAlignment.doctorCards(doc);
  }));
  await Promise.all([...document.images].map(img=>img.decode()));
})();
