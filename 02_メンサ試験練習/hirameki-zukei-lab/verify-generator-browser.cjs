const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const FORMAL='hirameki-zukei-lab:v1',GENERATED='hirameki-zukei-lab:generated:v1';
async function runGeneratorTests(browser,url,name){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack||e.message));
  const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${name} overflow`);
  const mainMenu=async()=>{await page.goto(`${url}?debug=1`);if(await page.locator('[data-action="menu"]').count())await page.locator('[data-action="menu"]').first().click();};
  const openLab=async()=>{if(!await page.locator('[data-action="generator"]').count())await mainMenu();await page.locator('[data-action="generator"]').click();};
  const start=async mode=>page.locator(`[data-gen="start"][data-mode="${mode}"]`).click();
  const shot=async label=>{fs.mkdirSync(path.join(__dirname,'screenshots','v0.7.0'),{recursive:true});await page.screenshot({path:path.join(__dirname,'screenshots','v0.7.0',`${label}-${name}.png`),fullPage:true});};
  try{
    await mainMenu();await page.evaluate(k=>localStorage.removeItem(k),GENERATED);await page.reload();await openLab();
    for(const width of [320,375,390,430]){
      await page.setViewportSize({width,height:844});if(!await page.locator('[data-gen="start"]').count())await openLab();
      assert.equal(await page.locator('h2').innerText(),'生成問題ラボ');assert.equal(await page.locator('[data-gen="start"]').count(),10);await noOverflow();
    }
    await page.setViewportSize({width:320,height:844});
    for(const mode of ['rotation','count','movement','reflection','overlay']){
      await start(mode);assert.equal(await page.locator('.generator-board .cell').count(),9);assert.equal(await page.locator('.choices .choice').count(),4);assert(await page.locator('.generator-debug').count());await noOverflow();
      const active=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).sets.at(-1),GENERATED),q=active.questions[0];assert.equal((await page.locator('body').innerText()).includes(q.ruleId),false,'rule ID hidden before answer');
      await shot(`sample-${mode}-320`);
      if(mode==='overlay'){await page.locator(`[data-gen-choice="${q.correctChoiceId}"]`).click();await page.locator('[data-gen="grade"]').click();await page.locator('[data-gen="explain-next"]').click();assert.equal(await page.locator('.overlay-demo .shape').count(),3);await shot('explanation-overlay-320');}
      await page.locator('[data-gen="hub"]').click();page.once('dialog',d=>d.accept());
    }
    await start('mixed');await noOverflow();await shot('sample-mixed-320');
    const mixed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).sets.at(-1),GENERATED),counts=mixed.questions.reduce((a,q)=>(a[q.parameters.group]=(a[q.parameters.group]||0)+1,a),{});for(const group of ['rotation','count','movement','reflection','overlay']){assert(counts[group]>=1);assert(counts[group]<=2);}assert.equal(new Set(mixed.questions.map(q=>q.generatedQuestionId)).size,8);assert.equal(new Set(mixed.questions.map(q=>q.visualSignature||JSON.stringify(q.board))).size,8);
    const formalBefore=await page.evaluate(k=>localStorage.getItem(k),FORMAL),first=mixed.questions[0],wrong=first.choices.find(c=>c.id!==first.correctChoiceId).id;
    await page.locator('[data-gen="hint"]').click();await page.locator(`[data-gen-choice="${wrong}"]`).click();await page.locator('[data-gen="grade"]').click();assert((await page.locator('.feedback').innerText()).length>10);assert((await page.locator('.rule-header').innerText()).includes(first.ruleId));assert(await page.locator('[data-gen="next"]:disabled').count());
    await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.generator-demo').evaluate(n=>getComputedStyle(n.querySelector('.shape')).animationName),'none');await page.emulateMedia({reducedMotion:'no-preference'});
    for(let i=0;i<4;i++)await page.locator('[data-gen="explain-next"]').click();assert(await page.locator('[data-gen="next"]:enabled').count());await page.locator('[data-gen="next"]').click();
    const setId=mixed.id,secondId=mixed.questions[1].generatedQuestionId;await page.reload();await openLab();assert((await page.locator('.analysis-card').innerText()).includes('1 / 8問'));await page.locator('[data-gen="resume"]').click();assert((await page.locator('.eyebrow').first().innerText()).includes(secondId));
    for(let index=1;index<8;index++){
      const state=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),GENERATED),set=state.sets.find(s=>s.id===setId),q=set.questions[set.index];
      await page.locator(`[data-gen-choice="${q.correctChoiceId}"]`).click();await page.locator('[data-gen="grade"]').click();for(let i=0;i<4;i++)await page.locator('[data-gen="explain-next"]').click();await page.locator('[data-gen="next"]').click();
    }
    assert((await page.locator('.challenge-score').innerText()).includes('7 / 8問'));assert.equal(await page.evaluate(k=>localStorage.getItem(k),FORMAL),formalBefore,'formal records unchanged');await noOverflow();await shot('generated-results-390');
    await page.locator('[data-gen="hub"]').click();await start('rotation');const beforeCancel=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).activeSetId,GENERATED);await page.locator('[data-gen="hub"]').click();page.once('dialog',d=>d.dismiss());await start('count');assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).activeSetId,GENERATED),beforeCancel,'cancel keeps active set');
    const review=await context.newPage();await review.setViewportSize({width:390,height:844});await review.goto(`${url}GENERATOR-REVIEW-v0.7.0.html`);assert.equal(await review.locator('.generator-review-card').count(),30);assert((await review.locator('#review-summary').innerText()).includes('Human Review：0 / 30'));assert.equal(await review.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await review.screenshot({path:path.join(__dirname,'screenshots','v0.7.0',`review-30-${name}.png`),fullPage:false});await review.close();
    const other=await context.newPage();await other.goto(url);if(await other.locator('[data-action="menu"]').count())await other.locator('[data-action="menu"]').first().click();await other.locator('[data-action="generator"]').click();const oldId=await other.evaluate(k=>JSON.parse(localStorage.getItem(k)).activeSetId,GENERATED);page.once('dialog',d=>d.accept());await page.locator('[data-gen="start"][data-mode="count"]').click();await other.waitForTimeout(300);await other.locator('[data-action="generator"]').count().then(async n=>{if(n)await other.locator('[data-action="generator"]').click();});const synced=await other.evaluate(k=>JSON.parse(localStorage.getItem(k)).activeSetId,GENERATED);assert.notEqual(synced,oldId);await other.close();
    assert.deepEqual(errors,[]);console.log(`${name} GENERATOR UI PASS: 320/375/390/430, five rules/mixed, hidden rule before answer, hints/explanations/reload/results/confirm/debug, isolated storage, v0.7 review 30, two-tab sync`);
  }finally{await context.close();}
}
module.exports={runGeneratorTests};
