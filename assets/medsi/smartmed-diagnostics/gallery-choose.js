// 7/28 pairs the historical clinic screen with the live diagnostics picker from 6/28.
window.chooseReady=(async()=>{
  const params=new URLSearchParams(location.search);
  const ru=params.get('lang')!=='en';
  document.documentElement.lang=ru?'ru':'en';
  if(!ru)document.title='SmartMed · Choose a doctor';
  document.body.classList.toggle('capture',params.has('capture'));
  const wall=document.querySelector('.comparison');
  const right=document.createElement('iframe');
  right.className='picker';
  right.title=ru?'Диагностика':'Diagnostics';
  const loaded=new Promise((resolve,reject)=>{
    right.onload=()=>resolve(right.contentWindow.flowReady);
    right.onerror=()=>reject(Error('Failed to load the diagnostics picker'));
  });
  right.src='medsi-smartmed-flow.html?capture&scene=picker&lang='+document.documentElement.lang;
  wall.append(right);

  galleryReference(7,document.documentElement.lang).mount(wall);
  await Promise.all([loaded, ...Array.from(document.images,image=>image.decode())]);
  await document.fonts.ready;
})();
