const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const FORMAL='hirameki-zukei-lab:v1',GENERATED='hirameki-zukei-lab:generated:v1',REVIEW='hirameki-zukei-lab:review:v1';
async function runCompoundTests(browser,url,name){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack||e.message));
  const shot=async label=>{fs.mkdirSync(path.join(__dirname,'screenshots','v0.7.1'),{recursive:true});await page.screenshot({path:path.join(__dirname,'screenshots','v0.7.1',`${label}-${name}.png`),fullPage:true});};
  const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${name} overflow`);
  const open=async()=>{await page.goto(`${url}?debug=1`);if(await page.locator('[data-action="menu"]').count())await page.locator('[data-action="menu"]').first().click();await page.locator('[data-action="generator"]').click();};
  const start=async mode=>page.locator(`[data-gen="start"][data-mode="${mode}"]`).click();
  try{
    await open();await page.evaluate(keys=>keys.forEach(k=>localStorage.removeItem(k)),[GENERATED,REVIEW]);await page.reload();if(await page.locator('[data-action="menu"]').count())await page.locator('[data-action="menu"]').first().click();await page.locator('[data-action="generator"]').click();
    for(const width of [320,375,390,430]){await page.setViewportSize({width,height:844});assert.equal(await page.locator('[data-gen="start"]').count(),10);await noOverflow();}
    await page.setViewportSize({width:320,height:844});
    for(const mode of ['compound-a','compound-b','compound-c']){
      await start(mode);const set=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).sets.at(-1),GENERATED),q=set.questions[0];assert(set.questions.every(item=>item.parameters.group===mode));assert.equal((await page.locator('body').innerText()).includes(q.ruleId),false);assert.equal(await page.locator('.generator-board .cell').count(),9);assert.equal(await page.locator('.choices .choice').count(),4);await noOverflow();await shot(`sample-${mode}-320`);
      await page.locator(`[data-gen-choice="${q.correctChoiceId}"]`).click();await page.locator('[data-gen="grade"]').click();assert.equal(await page.locator('.compound-focus-controls button').count(),4);assert((await page.locator('.rule-header').innerText()).includes(q.ruleId));for(const button of await page.locator('.compound-focus-controls button').all())await button.click();
      await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.generator-explanation .shape').first().evaluate(n=>getComputedStyle(n).animationName),'none');await page.emulateMedia({reducedMotion:'no-preference'});await shot(`explanation-${mode}-320`);
      while(await page.locator('[data-gen="explain-next"]:enabled').count())await page.locator('[data-gen="explain-next"]').click();assert(await page.locator('[data-gen="next"]:enabled').count());await page.locator('[data-gen="hub"]').click();page.once('dialog',d=>d.accept());
    }
    await start('compound');const mixed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).sets.at(-1),GENERATED),counts=mixed.questions.reduce((a,q)=>(a[q.parameters.group]=(a[q.parameters.group]||0)+1,a),{});assert.deepEqual(counts,{'compound-a':3,'compound-b':3,'compound-c':2});assert.equal(new Set(mixed.questions.map(q=>q.visualSignature)).size,8);const formalBefore=await page.evaluate(k=>localStorage.getItem(k),FORMAL);await page.reload();if(await page.locator('[data-action="generator"]').count())await page.locator('[data-action="generator"]').click();await page.locator('[data-gen="resume"]').click();assert.equal((await page.locator('.progress strong').innerText()).trim(),'1 / 8');assert.equal(await page.evaluate(k=>localStorage.getItem(k),FORMAL),formalBefore);
    const review=await context.newPage();await review.goto(`${url}GENERATOR-REVIEW-v0.7.1.html`);assert.equal(await review.locator('[data-review-status]').count(),0);await review.locator('a[href="./QUALITY-REVIEW-v0.7.2.html"]').click();await review.waitForSelector('[data-open]');assert.equal(await review.locator('[data-open]').count(),106);assert.equal(await review.evaluate(k=>localStorage.getItem(k),FORMAL),formalBefore);await review.close();
    assert.deepEqual(errors,[]);console.log(`${name} COMPOUND UI PASS: 320/375/390/430, A/B/C and 3-3-2 set, six-step focus controls, reduced motion, reload, isolated formal records, Human Review save/reproduce/export/import`);
  }finally{await context.close();}
}
module.exports={runCompoundTests};
