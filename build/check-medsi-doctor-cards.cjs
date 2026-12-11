const baseURL = (process.env.MEDSI_PREVIEW_URL || 'http://127.0.0.1:18765').replace(/\/$/, '');
// Run with the local portfolio server on port 18765. Checks the rendered shared cards in both languages.
const{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
 const page=await browser.newPage({viewport:{width:1482,height:1270},deviceScaleFactor:3});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const lang of ['ru','en']){
  for(const name of ['flow','choose','card','statuses']){
   await page.goto(baseURL+'/medsi-smartmed-'+name+'.html?capture&lang='+lang);
   await page.evaluate(n=>window[n+'Ready'],name);
   const report=[];
   for(const frame of page.frames()){
    report.push(...await frame.evaluate(()=>[...document.querySelectorAll('.doctor-card,.physician')].map(card=>{
     const photo=card.querySelector('.portrait'),ps=getComputedStyle(photo),img=getComputedStyle(photo.querySelector('img')),row=card.querySelector('.appointment'),line=row?getComputedStyle(row,'::before'):null;
     return {name:card.querySelector('h2,dd')?.textContent,component:card.hasAttribute('data-doctor-component'),photo:[ps.width,ps.height,ps.backgroundColor,ps.borderRadius,img.mixBlendMode],divider:line?[line.left,line.right,line.height,line.backgroundColor]:null};
    })));
   }
   for(const card of report){
    assert.deepEqual(card.photo,['40px','40px','rgb(246, 246, 246)','8px','darken'],name+' '+card.name);
    if(card.divider){assert(card.component);assert.deepEqual(card.divider,['12px','0px','0.5px','rgb(244, 244, 244)']);}
   }
   assert(report.length>0,name);console.log(lang,name,report.length,'cards checked');

  }
 }
 assert.deepEqual(errors,[]);
 await page.goto(baseURL+'/medsi-diagnostics-select.html?flow=clinic');
 const doctorDivider=await page.locator('#zimin-card .appointment').evaluate(el=>{
  const s=getComputedStyle(el,'::before');return [s.left,s.right,s.height,s.backgroundColor];
 });
 await page.locator('[data-date="20"]').click();
 assert.equal(await page.locator('[data-only-september-20]').isVisible(),true);
 assert.equal(await page.locator('#zimin-card input[name=flow]').isDisabled(),false);
 await page.locator('#zimin-card form button').nth(1).click();
 await page.waitForURL(/medsi-diagnostics-booking/);
 console.log('Clinic booking navigation passed');
 await page.goto(baseURL+'/medsi-diagnostics-gastroscopy.html');
 const diagnosticsDivider=await page.locator('.specialty-list li').nth(1).evaluate(el=>{
  const s=getComputedStyle(el,'::before');return [s.left,s.right,s.height,s.backgroundColor];
 });
 assert.deepEqual(doctorDivider,diagnosticsDivider);
 console.log('Diagnostics and doctor separators match',diagnosticsDivider);
}finally{await browser.close()}})()
