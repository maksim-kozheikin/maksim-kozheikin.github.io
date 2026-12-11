// Run with Playwright and sharp against the local portfolio server.
const {chromium} = require('playwright');
const sharp = require('sharp');
const {mkdir} = require('node:fs/promises');
const site = 'http://127.0.0.1:18765/';
const output = 'assets/medsi/case-previews';
const ru = {
  'Pharmacies MEDSI':'Аптеки МЕДСИ','Ready order from 3 minutes':'Готовый заказ от 3 минут','Orders':'Заказы',
  'All promotions':'Все акции','and discounts':'и скидки','Pick up your order before June 18, 18:00':'Заберите заказ до 18 июня, 18:00',
  'Assigned to you':'Назначены вам','Catalog':'Каталог','Help with':'Помощь при','varicose veins':'варикозе',
  'Anxiety':'Тревога','and stress':'и стресс','Allergy Remedies':'От аллергии','Contraception':'Контрацепция',
  'and planning':'и планирование','Dietary supplement':'БАДы','Mother':'Мама','and baby':'и малыш',
  'Sun protection':'Защита от солнца','Medical':'Медицинские','goods':'товары',
  ...require('../assets/medsi/smartmed-diagnostics/entry-ru.js'),
  '3 products':'3 товара','Cart':'Корзина'
};
// Use the completed appointment from 9/28, with the labels and date of 3/28.
async function completedAppointment(browser,lang) {
  const page=await browser.newPage({viewport:{width:414,height:1052},deviceScaleFactor:4});
  try {
    await page.goto(site+'medsi-smartmed-statuses.html?capture&lang='+lang);
    await page.evaluate(()=>window.statusesReady);
    await page.evaluate(lang=>{
      const phone=document.querySelector('.booking-phone.completed');
      const q=selector=>phone.querySelector(selector);
      document.body.replaceChildren(phone);
      const scale=414/parseFloat(getComputedStyle(phone).width);
      Object.assign(phone.style,{left:'0',top:'0',transform:'scale('+scale+')',boxShadow:'none'});
      // The case illustration supplies the same status bar to all five phones.
      q('.status').hidden=true;
      // Preserve the short artboard's row spacing and its last visible date.
      q('.assigned > div').style.marginTop='calc(8 * var(--sm-unit))';
      q('.date').style.paddingTop='calc(15 * var(--sm-unit))';
      for(const field of phone.querySelectorAll('.exam-field:not(.physician,.date,.cost)')){
        field.style.minHeight='calc(79 * var(--sm-unit))';
        field.style.paddingBlock='var(--gutter)';
      }
      if(lang==='en'){
        q('.appointment-title h1').textContent='Appointment Details';
        q('.rate').firstChild.data='Rate your visit';
        q('.exam-field dt').textContent='Specialty';
        q('.exam-field:has(+ .date) dt').textContent='Duration';
        q('.date dd').textContent='August 23 at 08:45, Thursday';
      }
      if(q('.date dd').getBoundingClientRect().bottom>innerHeight)throw Error('Appointment date clipped');
    },lang);
    return await page.screenshot({omitBackground:true,animations:'disabled'});
  } finally { await page.close(); }
}
async function render(browser,lang) {
  const page=await browser.newPage({viewport:{width:2190,height:1052},deviceScaleFactor:4});
  await page.goto(site+'medsi-smartmed-home.html?lang='+lang);
  await page.evaluate(()=>window.homeReady);
  const home=await page.locator('.home-content').evaluate(el=>el.outerHTML);
  const glass='background:rgb(255 255 255 / 84%);backdrop-filter:blur(12px)';
  const labsScale=414/375;
  const labFeedTop=208.25*labsScale;
  await page.setContent(`<!doctype html><html lang="${lang}"><link rel="stylesheet" href="/assets/medsi/smartmed-diagnostics/select.css">
    <link rel="stylesheet" href="/assets/medsi/smartmed-diagnostics/entry.css">
    <link rel="stylesheet" href="/assets/medsi/smartmed-diagnostics/chips.css">
    <link rel="stylesheet" href="/assets/medsi/smartmed-home/home.css">
    <script src="/assets/medsi/smartmed-home/tabs.js"></script>
    <style>
    body{margin:0;display:flex;gap:30px;background:transparent}
    article{position:relative;width:414px;height:1052px;border-radius:26.5px;overflow:hidden}
    /* The English artwork defines the header, promotion and 16 pt gutters.
       Localise only the copy, then align the Russian feed with the same search panel. */
    .labs{--art:url(/assets/en-medsi-One-visual-style.webp);background:var(--art) -${1332*labsScale}px top/auto ${1052*labsScale}px no-repeat}
    /* Extend just the four cropped corners of the promo inside its 16pt mask.
       Keep the original centre, type size and gutters across both locales. */
    .lab-promo{position:absolute;zoom:${labsScale};top:104px;left:16px;width:343px;height:88px;
      overflow:hidden;border-radius:var(--sm-radius-upper)}
    .lab-promo::before{content:'';position:absolute;inset:0;transform:scale(1.022,1.087);
      background:var(--art) -1348px -104px/auto 1052px no-repeat;
      mask:radial-gradient(circle at 0 0,black 11px,transparent 24px) 0 0 / 50% 50% no-repeat,
        radial-gradient(circle at 100% 0,black 11px,transparent 24px) 100% 0 / 50% 50% no-repeat,
        radial-gradient(circle at 0 100%,black 11px,transparent 24px) 0 100% / 50% 50% no-repeat,
        radial-gradient(circle at 100% 100%,black 11px,transparent 24px) 100% 100% / 50% 50% no-repeat}
    .labs:lang(ru)::after{content:'';position:absolute;inset:${labFeedTop}px 0 0;
      border-radius:calc(var(--sm-radius-sheet) * ${labsScale}) calc(var(--sm-radius-sheet) * ${labsScale}) 0 0;
      background:url(/assets/ru-medsi-One-visual-style.webp) -1332px -207.5px/auto 1052px no-repeat}
    .labs h1,.labs h2{position:absolute;inset-inline:0;text-align:center}
    .labs h1{top:55px;margin-inline:115px;background:#ebebeb;font:500 17.664px/35px MTS Sans,sans-serif}
    .labs h2{top:130px;padding:1px 0 5px;color:#000;font:500 17.664px/21px MTS Sans,sans-serif;
      background:linear-gradient(90deg,transparent 28%,white 36%,white 64%,transparent 72%)}
    /* The source artwork includes dark chevrons. Use the same 16pt icon
       as the appointment cards, keeping each original icon's centre. */
    .card-arrow{position:absolute;width:17.664px;height:17.664px;transform:translate(-50%,-50%);
      background:white url(/assets/medsi/pharmacy-checkout/media/171075-imgArrowRight16Px.svg) center/contain no-repeat}
    .scene{width:100%;height:100%}
    article>.status{position:absolute;inset:0 0 auto;aspect-ratio:375 / 44;z-index:3;pointer-events:none}
    /* Cover only the embedded indicators on the Lab Tests artwork. */
    .labs>.status{background:#ebebeb}
    </style>
    <article class="home">${home}</article><article class="pharmacy"><img class="scene"></article>
    <article><img class="scene"></article>
    <article class="labs"><div class="lab-promo"></div>${lang==='ru'?'<h1>Анализы</h1><h2>Анализ<br>на гормоны</h2>':
      '<i class="card-arrow" style="left:367.125px;top:457.375px"></i>' +
      '<i class="card-arrow" style="left:370.375px;top:669.375px"></i>' +
      '<i class="card-arrow" style="left:370.375px;top:1024.875px"></i>'}</article>
    <article class="completed"><img class="scene"></article>`);
  const completed=await completedAppointment(browser,lang);
  await page.locator('.completed .scene').evaluate(async (img,src)=>{
    img.src=src;
    await img.decode();
  },'data:image/png;base64,'+completed.toString('base64'));
  await page.evaluate(async lang=>{
    const booking=await loadBookingComponents();
    const articles=[...document.querySelectorAll('body > article')];
    for(const article of articles.slice(1))article.append(createSmartMedStatus());
    const screens=articles.slice(0,3);
    await Promise.all(screens.map((screen,i)=>addSmartMedTabs(screen,booking,i,lang)));
    await Promise.all([...document.querySelectorAll('.home img')].map(img=>img.decode()));
    await document.fonts.ready;
  },lang);
  // Render each timeline separately so the browser never has to composite multiple
  // nested animations and all their offscreen layers in one high-DPI frame.
  for(const [index,url] of ['medsi-smartmed-pharmacy.html','medsi-smartmed-booking.html'].entries()){
    const frame=await browser.newPage({viewport:{width:index===0?858:414,height:1052},deviceScaleFactor:4});
    await frame.goto(site+url+'?capture&lang='+lang);
    await frame.evaluate(i=>window[i===0?'pharmacyReady':'bookingReady'],index);
    if(index===1)await frame.evaluate(()=>{
      const main=document.querySelector('main'),entry=document.querySelector('.entry');
      main.style.height='1052px';entry.style.height='calc(1052px / 1.104)';
      document.querySelector('.status').style.visibility='hidden';
      document.querySelector('.entry-nav').style.visibility='hidden';
      document.querySelector('.entry-home').style.visibility='hidden';
    });
    if(index===0)await frame.evaluate(()=>{
      document.querySelector('.pharmacy > .status').style.visibility='hidden';
      document.querySelector('.pharmacy > .entry-nav').style.visibility='hidden';
      document.querySelector('.pharmacy > .entry-home').style.visibility='hidden';
    });
    const screen=await frame.locator(index===0?'.pharmacy':'main').screenshot({omitBackground:true,animations:'disabled'});
    await page.locator('.scene').nth(index).evaluate(async (img,src)=>{img.src=src;await img.decode()},'data:image/png;base64,'+screen.toString('base64'));
    await frame.close();
  }
  await page.bringToFront();
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.evaluate(()=>{
    const statuses=[...document.querySelectorAll('article .status img')];
    if(statuses.length!==5||statuses.some(img=>Math.abs(img.getBoundingClientRect().height-48.58)>.15||img.parentElement.offsetHeight===0))
      throw Error('Missing iOS status bar or backdrop');
    const bars=[...document.querySelectorAll('.entry-nav')];
    if(bars.length!==3)throw Error('Missing tab bar');
    for(const [active,bar] of bars.entries()){
      const bounds=bar.getBoundingClientRect();
      const tabs=[...bar.children];
      if(Math.abs(bounds.height-91.632)>.1 || tabs.length!==5 || !tabs[active].hasAttribute('aria-current'))
        throw Error('Unexpected tab bar geometry or selection');
      const labels=tabs.map(tab=>{
        const range=document.createRange();
        range.selectNodeContents(tab.lastChild);
        return range.getBoundingClientRect();
      });
      const gaps=labels.slice(1).map((label,i)=>label.left-labels[i].right);
      if(Math.min(...gaps)<10)throw Error('Insufficient label clearance: '+gaps);
      const centres=[37.5,108.5,187.5,266.5,337.5];
      for(const [i,tab] of tabs.entries()){
        const icon=tab.querySelector('img').getBoundingClientRect();
        const center=labels[i].left+labels[i].width/2;
        if(Math.abs(center-bounds.left-centres[i]*bounds.width/375)>.1)
          throw Error('Unexpected tab position: '+tab.textContent);
        if(Math.abs(icon.x+icon.width/2-center)>.5 || Math.abs(icon.height-(i===4?24:28)*1.104)>.1)
          throw Error('Tab icon misaligned: '+tab.textContent);
      }
    }
  });
  const png=await page.screenshot({omitBackground:true,animations:'disabled'});
  await mkdir(output+'/'+lang,{recursive:true});
  await sharp(png).webp({quality:95,alphaQuality:100,effort:5}).toFile(output+'/'+lang+'/03-visual-style.webp');
  await page.close();
}
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{for(const lang of ['ru','en'])await render(browser,lang)}finally{await browser.close()}})();
