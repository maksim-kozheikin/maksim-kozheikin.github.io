const baseURL = (process.env.MEDSI_PREVIEW_URL || 'http://127.0.0.1:18765').replace(/\/$/, '');
// Run with the portfolio served on 127.0.0.1:18765. The original row is copied verbatim.
const {chromium}=require('playwright');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');
const site=baseURL+'/';
// Measure painted capitals, since checking line boxes misses the MTS Sans cap-height error.
async function checkFilters(page,picker,png){
  const {data,info}=await sharp(png).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const scale=info.width/page.viewportSize().width;
  for(const label of await picker.locator('.chips .smartmed-chip-label').all()){
    const box=await label.boundingBox();
    const chip=label.locator('..');
    const rect=await chip.boundingBox();
    const selected=await chip.getAttribute('aria-pressed')==='true';
    const center=(rect.y+rect.height/2)*scale;
    const name=await label.innerText();
    const rows=[];
    // Sample the initial capital. Use М for ДМС to exclude the feet of Д.
    const x0=box.x+(name==='ДМС'?box.width*.34:0);
    for(let y=Math.round(center-28);y<=center+28;y++){
      for(let x=Math.round(x0*scale);x<(x0+7)*scale;x++){
        const red=data[(y*info.width+x)*info.channels];
        if(selected?red>165:red<110){rows.push(y);break}
      }
    }
    const inkCenter=(rows[0]+rows.at(-1)+1)/2;
    assert(Math.abs(inkCenter-center)<=1.5,name+' is off center by '+(inkCenter-center)+' export pixels');
  }
}
async function render(browser,lang){
  const source='assets/'+lang+'-medsi-flow.webp';
  const {width,height}=await sharp(source).metadata();
  const page=await browser.newPage({viewport:{width:Math.ceil(width/4),height:height/4},deviceScaleFactor:4});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site+'medsi-smartmed-flow.html?capture&lang='+lang);
  await page.evaluate(()=>window.flowReady);
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('iframe').count(),5);
  assert.equal(await page.locator('.system-bar').count(),4);
  const picker=page.frameLocator('iframe[title="picker"]');
  assert.equal(await picker.locator('.chips .smartmed-chip').count(),5);
  assert(await picker.locator('#doctor-search').isHidden());
  const positions=await page.evaluate(()=>['confirm','booking'].map(state=>{
    const doc=document.querySelector('iframe[title="'+state+'"]').contentDocument;
    return ['.referral','.exam-card','#submit-booking'].map(selector=>{
      const {x,y,width,height}=doc.querySelector(selector).getBoundingClientRect();
      return [x,y,width,height];
    });
  }));
  assert.deepEqual(positions[0],positions[1],'Submission moved the confirmation layout');
  const screens=await page.evaluate(()=>[...document.querySelectorAll('iframe')].map(frame=>{
    const doc=frame.contentDocument;
    const rect=doc.querySelector('.phone').getBoundingClientRect();
    const out=[...doc.querySelectorAll('h1,h2,.doctor-meta,.booking-primary,.booking-copy,.referral,.price,.place,.invoice')].filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+1);
    return [frame.title,rect.width,rect.height,out.map(el=>el.innerText)];
  }));
  for(const [state,w,h,overflow] of screens){
    assert(Math.abs(w-375)<.2&&Math.abs(h-812)<.5,state);
    assert.deepEqual(overflow,[],state+' text overflows '+overflow);
  }
  const png=await page.screenshot({omitBackground:true,animations:'disabled'});
  await checkFilters(page,picker,png);
  await page.close();
  const file='assets/medsi/case-previews/'+lang+'/06-flow.webp';
  await writeComparison(6,lang,png,file);
  console.log(lang,width,height,screens.length+' frames');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const lang of ['ru','en'])await render(browser,lang)}finally{await browser.close()}
})();
