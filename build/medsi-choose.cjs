const baseURL = (process.env.MEDSI_PREVIEW_URL || 'http://127.0.0.1:18765').replace(/\/$/, '');
// Build 7/28 from the original left screen and the live diagnostics picker. Serve the project on port 18765.
const {chromium}=require('playwright');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');
const host=baseURL+'/';

async function render(browser,lang){
  const {width,height}=await sharp('assets/'+lang+'-medsi-choose.webp').metadata();
  const page=await browser.newPage({viewport:{width:Math.ceil(width/4),height:height/4},deviceScaleFactor:4});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400)errors.push(response.url())});
  await page.goto(host+'medsi-smartmed-choose.html?capture&lang='+lang);
  await page.evaluate(()=>window.chooseReady);
  const metrics=await page.evaluate(()=>{
    const flow=document.querySelector('iframe.picker').contentDocument;
    const picker=flow.querySelector('iframe[title="picker"]').contentDocument;
    const all=selector=>Array.from(picker.querySelectorAll(selector));
    const center=el=>{const box=el.getBoundingClientRect();return box.left+box.width/2};
    const days=all('.days button').slice(2,9);
    return {
      screens:Array.from(document.querySelectorAll('iframe.picker'),el=>{
        const {left,top,width,height}=el.getBoundingClientRect();
        return [left,top,width,height].map(n=>Math.round(n*devicePixelRatio));
      }),
      bars:flow.querySelectorAll('.system-bar img[src$="ios-status.svg"]').length,
      filters:all('.chips button').map(el=>el.innerText),
      compact:picker.querySelector('#doctor-search').hidden && !!flow.querySelector('.system-home'),
      dates:days.map(el=>el.innerText),
      offsets:all('.weekdays span').map((el,i)=>center(el)-center(days[i])),
      selected:picker.querySelector('.day.selected').innerText,
      visits:all('.bookings p').length,
      slots:all('.premium .slots').map(row=>row.children.length),
      nextCards:[picker.querySelector('#zimin-card')].map(el=>{
        const r=el.getBoundingClientRect(),edge=el.closest('.phone').getBoundingClientRect().bottom;
        return r.top<edge&&r.bottom>edge;
      })
    };
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(metrics.screens,[[1771,0,1652,height]]);
  assert.equal(metrics.bars,1);
  assert.deepEqual(metrics.filters,lang==='ru'?['','УЗИ','Клиника','ДМС','Премиум']:['','Ultrasound','Clinic','VHI','Premium']);
  assert(metrics.compact);
  assert.deepEqual(metrics.dates,['18','19','20','21','22','23','24']);
  assert(metrics.offsets.every(dx=>Math.abs(dx)<.5));
  assert.equal(metrics.selected,'20');
  assert.equal(metrics.visits,2);
  assert.deepEqual(metrics.slots,[6,4]);
  assert.deepEqual(metrics.nextCards,[true]);
  const png=await page.screenshot({omitBackground:true,animations:'disabled'});
  await page.close();
  const file='assets/medsi/case-previews/'+lang+'/07-choose.webp';
  await writeComparison(7,lang,png,file);
  console.log(file,width,height);
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await Promise.all(['ru','en'].map(lang=>render(browser,lang)))}finally{await browser.close()}
})();
