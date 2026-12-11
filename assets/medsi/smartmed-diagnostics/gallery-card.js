// 8/28 keeps the original left column and shares the new cards with 6/28 and 7/28.
window.cardReady=(async()=>{
  const params=new URLSearchParams(location.search);
  const ru=params.get('lang')!=='en';
  const t=(r,e)=>ru?r:e;
  document.documentElement.lang=t('ru','en');
  document.body.classList.toggle('capture',params.has('capture'));
  document.title='SmartMed · '+t('Карточка врача','Doctor card');
  galleryReference(8,document.documentElement.lang).mount(document.querySelector('.comparison'));
  const results=document.querySelector('.results');
  const solyanka=t('Клинико-диагностический центр на Солянке','Solyanka Clinical Diagnostic Center');
  const solnechnogorsk=t('Клиника в Солнечногорске','Solnechnogorsk Clinic');
  const grokholsky='Clinical and Diagnostic Center in Grokholsky Lane';
  const michurinsky=t('Многофункциональный медицинский центр\n«Медси» «Мичуринский»','Medsi Michurinsky Multidisciplinary Medical Center');
  const doctors=[
    {name:t('Квасенко Сергей Борисович','Kvasenko Sergey Borisovich'),locations:[solyanka]},
    {name:t('Кольцов Андрей Игоревич','Koltsov Andrey Igorevich'),locations:[solyanka,t(michurinsky,grokholsky)]},
    {name:t('Колыванова Марина Вячеславовна','Kolyvanova Marina Vyacheslavovna'),locations:[solnechnogorsk,michurinsky]}
  ];
  const {create,defaultDoctors}=smartMedDoctorCard;
  doctors.forEach(({name,locations},i)=>{
    const source=defaultDoctors[i?2:0];
    const photo=defaultDoctors[i];
    const years=i?14:12;
    const displayName=i===2?name.slice(0,name.lastIndexOf(' '))+'\n'+name.split(' ').at(-1):name;
    results.append(create({
      ...source, ...photo,
      imageHeight:photo.imageHeight, imagePosition:photo.imagePosition,
      id:undefined, booking:false, hidden:false, onlySeptember20:false,
      name:displayName,
      details:t(smartMedEntryRu.Gastroscopy+' • Стаж '+years+' лет','Gastroscopy • '+years+' YOE'),
      price:i?'3 000 ₽':t('10 400 ₽ • 60 мин','10 400 ₽ • 60 min'),
      note:i?undefined:t('Расширенный приём','Extended appointment'),
      premiumLabel:t('Premium Отделение','Premium department'),
      clinics:locations.map((name,j)=>({name,times:source.clinics[j].times})),
      onlineLabel:t(smartMedEntryRu['Online consultation'],'Online consultation')
    }));
  });
  await Promise.all([...document.images].map(image=>image.decode()));
  await document.fonts.ready;
  SmartMedAlignment.doctorCards();
})();
