function createSmartMedStatus(){
  const status=document.createElement('div');
  status.className='status';
  status.setAttribute('aria-hidden','true');
  const img=new Image();
  img.alt='';
  img.src='assets/medsi/smartmed-diagnostics/ios-status.svg';
  img.style.cssText='display:block;width:100%;height:auto;inset:0';
  status.append(img);
  return status;
}
// Use the same booking markup and glyphs on the three top-level gallery screens.
async function loadBookingComponents(){
  const response=await fetch('medsi-diagnostics-entry.html');
  if(!response.ok)throw Error('Missing booking components');
  return new DOMParser().parseFromString(await response.text(),'text/html');
}
async function addSmartMedTabs(screen,booking,active,lang){
  const labels=['Главная','Аптека','Запись','Медкарта','Профиль'];
  const nav=booking.querySelector('.entry-nav').cloneNode(true);
  nav.removeAttribute('data-scroll-end');
  if(lang==='ru')nav.setAttribute('aria-label','Разделы приложения');
  screen.append(nav,booking.querySelector('.entry-home').cloneNode(true));
  await Promise.all([...nav.children].map(async (item,index)=>{
    if(index===active)item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
    if(lang==='ru')item.lastChild.data=labels[index];
    const icon=item.querySelector('img');
    if(icon.src.endsWith('.svg')){
      const svg=await fetch(icon.src).then(r=>r.text());
      const color=getComputedStyle(item).color;
      icon.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace(/#(?:A8A8A8|00B2AC)/gi,color));
    }
    await icon.decode();
  }));
}
