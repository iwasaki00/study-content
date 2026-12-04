// Tests use disposable browser storage and known fixture decisions.
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:8043/';
const key='hirameki-zukei-lab:review:v1';
const firstSix=['Q41','Q50','Q57','Q58','Q62','Q64'];

async function test(browser, name) {
  const context=await browser.newContext({viewport:{width:320,height:844},acceptDownloads:true});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const route=url+'QUALITY-REVIEW-v0.7.2.html?scope=focus26';
  await page.goto(route);
  const state=()=>page.evaluate(()=>JSON.parse(LabReviewDebug.store.exportData()));
  const open=id=>page.locator('[data-open="'+id+'"]').click();
  const approve=page.locator('[data-save=pass]');
  const entries=await page.locator('[data-open]').evaluateAll(nodes=>nodes.map(node=>node.dataset.open));
  assert.equal(entries.length,26);
  assert.deepEqual(entries.slice(0,6),firstSix);
  assert.deepEqual((await state()).reviews,{});
  await page.evaluate(key=>{
    const q=LabReviewCatalog.get('Q08');
    const checks=Object.fromEntries(LabReviewStorage.CHECKS.map(k=>[k,true]));
    const previous={problemId:q.reviewId,generatorVersion:q.generatorVersion,seed:null,
      ruleId:q.ruleId,status:'pass',checks,comment:'previous fixture',updatedAt:1234,reviewerConfirmed:true};
    localStorage.setItem(key,JSON.stringify({version:2,reviews:{Q08:previous}}));
    localStorage.setItem('hirameki-zukei-lab:v1',JSON.stringify({version:5,onboarded:true}));
  },key);
  const learningSnapshot=await page.evaluate(()=>localStorage.getItem('hirameki-zukei-lab:v1'));
  await page.reload();
  const old=(await state()).reviews.Q08;
  await open('Q08');
  await page.locator('#comment').fill('確認の保留メモ');
  await page.locator('[data-save=hold]').click();
  const {hold,...retained}=(await state()).reviews.Q08;
  assert.deepEqual(retained,old);
  assert.equal(hold.comment,'確認の保留メモ');
  await page.reload();
  await page.locator('#status').selectOption('hold');
  assert.equal(await page.locator('[data-open]').count(),1);
  await open('Q08');
  assert.equal(await page.locator('#comment').inputValue(),'確認の保留メモ');
  await page.locator('#list').click();
  await page.locator('#status').selectOption('all');
  await open('Q41');
  assert(await approve.isDisabled());
  assert.equal(await page.locator('.choice.correct').count(),0);
  await page.locator('[data-candidate=c]').click();
  await page.locator('#candidate-reveal').click();
  for(const check of await page.locator('[data-check]').all())await check.check();
  await page.locator('[data-reason=ambiguous]').check();
  await approve.click();
  assert.equal((await state()).reviews.Q41,undefined);
  await page.locator('#comment').fill('TEST ONLY: 要修正の指摘');
  await page.locator('[data-save=fail]').click();
  assert.equal((await state()).reviews.Q41.status,'fail');
  assert.match((await state()).reviews.Q41.comment,/要修正/);
  await page.locator('#next').click();
  assert.match(await page.locator('#content h2').textContent(),/^Q50/);
  await page.locator('[data-candidate=d]').click();
  await page.locator('#candidate-reveal').click();
  await approve.click();
  assert.equal((await state()).reviews.Q50,undefined);
  for(const check of await page.locator('[data-check]').all())await check.check();
  await approve.click();
  assert.equal((await state()).reviews.Q50.status,'pass');
  assert.equal((await state()).reviews.Q50.reviewerConfirmed,true);
  assert.equal(await page.evaluate(()=>localStorage.getItem('hirameki-zukei-lab:v1')),learningSnapshot);
  for(const format of ['json','csv']){
    const download=page.waitForEvent('download');
    await page.locator('#'+format).click();
    const report=await (await download).createReadStream();
    const chunks=[];
    for await(const chunk of report)chunks.push(chunk);
    const text=Buffer.concat(chunks).toString('utf8');
    if(format==='json'){
      const result=JSON.parse(text);
      assert.equal(result.reviews.Q08.hold.comment,'確認の保留メモ');
      assert.equal(result.reviews.Q41.status,'fail');
      assert.equal(result.reviews.Q50.status,'pass');
    }else assert.match(text,/holdComment/);
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(name+' focus26 PASS: priority, blind, hold/reload, prior PASS retained, uniqueness gate, corrections, JSON/CSV and learning isolation');
}

(async()=>{
  for(const [engine,name] of [[chromium,'chromium'],[webkit,'webkit']]){
    const browser=await engine.launch();
    try{await test(browser,name);}finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
