const baseURL = (process.env.MEDSI_PREVIEW_URL || 'http://127.0.0.1:18765').replace(/\/$/, '');
// Render slide 8/28 with the portfolio served on 127.0.0.1:18765.
const {chromium}=require('playwright');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const writeComparison = require('./medsi-comparison.cjs');

async function render(browser,lang){
  const {width,height}=await sharp('assets/'+lang+'-medsi-card.webp').metadata();
  const page=await browser.newPage({viewport:{width:width/4,height:Math.ceil(height/4)},deviceScaleFactor:4});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400)errors.push(response.url())});
  await page.goto(baseURL+'/medsi-smartmed-card.html?capture&lang='+lang,{waitUntil:'networkidle'});
  await page.evaluate(()=>window.cardReady);
  const metrics=await page.evaluate(()=>{
    const all=s=>Array.from(document.querySelectorAll(s));
    const box=el=>el.getBoundingClientRect();
    const rows=s=>all(s).map(row=>row.querySelectorAll('button[data-chip="time"]').length);
    return {
      bounds:all('.comparison, .doctor-card').map(el=>{
        const {x,y,width,bottom}=box(el);
        return [x,y,width,bottom].map(n=>Math.round(n*devicePixelRatio));
      }),
      modern:rows('.slots'),
      overflow:all('h2, .doctor-meta, .place, .price, .slots, .online p').filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.innerText),
      heights:all('[data-chip="time"]').map(el=>box(el).height),
      arrowOffsets:all('.forward').map(el=>{
        const arrow=box(el),row=box(el.parentElement);
        return arrow.y+arrow.height/2-row.y-row.height/2;
      })
    };
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(metrics.overflow,[]);
  assert.deepEqual(metrics.modern,[6,4,6,6,4,6,6,4]);
  assert(metrics.heights.every(h=>Math.abs(h-36)<.1));
  assert(metrics.arrowOffsets.every(delta=>Math.abs(delta)<.1));
  // The address wraps in Russian. Check both exported canvases against
  // the original card edges, allowing for subpixel layout at 4x.
  const expected=lang==='ru'
    ? [[108,1146],[1178,2612],[2644,4166]]
    : [[108,1146],[1178,2540],[2572,4022]];
  assert.deepEqual(metrics.bounds.shift(),[0,0,width,height]);
  assert.equal(metrics.bounds.length,expected.length);
  metrics.bounds.forEach(([x,y,w,bottom],i)=>{
    assert.equal(x,2004);
    assert.equal(w,1372);
    assert(Math.abs(y-expected[i][0])<=2 && Math.abs(bottom-expected[i][1])<=2,lang+' card '+i+' out of position');
  });
  const png=await page.screenshot({omitBackground:true,animations:'disabled'});
  await page.close();
  const file='assets/medsi/case-previews/'+lang+'/08-card.webp';
  await writeComparison(8,lang,png,file);
  console.log(file,width,height,metrics.bounds);
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await Promise.all(['ru','en'].map(lang=>render(browser,lang)))}finally{await browser.close()}
})();
