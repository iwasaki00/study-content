const {chromium, webkit} = require(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = 'http://127.0.0.1:8043/';
const ids = {Q41:'c', Q50:'a', Q57:'d', Q58:'b', Q62:'d', Q64:'a'};
const ledger = [];

function readScreen({review, phase}) {
  const question = document.querySelector(review ? '#content' : '#app');
  const section = question.querySelector(review ? '#revealed-explanation' : '.explanation');
  const demo = section?.querySelector(review ? 'h3 + p + div' : '.explanation-text + div');
  const normalize = svg => svg.outerHTML.replace(/paint-\d+/g, 'paint');
  const animations = demo?.getAnimations({subtree:true}) || [];
  for (const animation of animations) {
    animation.pause();
    animation.currentTime = phase;
  }
  const shapes = [...question.querySelectorAll('.board svg, .choices svg')];
  const issues = [];
  if (document.documentElement.scrollWidth > innerWidth) issues.push('horizontal scroll');
  for (const svg of [...shapes, ...demo?.querySelectorAll('svg') || []]) {
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width || !bounds.height || bounds.left < -.5 || bounds.right > innerWidth + .5) issues.push('shape bounds');
  }
  return {
    issues,
    board: [...question.querySelectorAll('.board .cell')].map(cell => {
      const svg = cell.querySelector('svg');
      return svg ? normalize(svg) : '?';
    }),
    choices: shapes.filter(svg=>svg.closest('.choices')).map(normalize),
    correct: question.querySelector('.choice.correct')?.dataset[review ? 'candidate' : 'choice'] || null,
    text: section?.querySelector(review ? 'h3 + p' : '.explanation-text')?.textContent || null,
    figures: [...demo?.querySelectorAll('svg') || []].map(normalize),
    motion: animations.map(a => {
      const style = getComputedStyle(a.effect.target);
      return [a.animationName, style.transform, style.opacity];
    }),
    frames: [...question.querySelectorAll('.choices .bead-frame')].map(normalize),
    beads: [...question.querySelectorAll('.choices .kind-beads')].map(svg => svg.querySelectorAll('.inner > *').length),
    visibleChoiceText: [...question.querySelectorAll('.choice')].map(n => n.textContent),
  };
}

async function run(browser, engine) {
  const context = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true});
  const reviewContext = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true});
  const app = await context.newPage(), review = await reviewContext.newPage();
  const errors = [];
  for (const page of [app, review]) page.on('pageerror', error => errors.push(error.message));
  const action = name => app.locator('[data-action="' + name + '"]').first().click();
  for (const width of [320,375,390,430]) {
    for (const page of [app,review]) await page.setViewportSize({width,height:844});
    for (const [id,wrong] of Object.entries(ids)) {
      const key = engine + ' ' + width + ' ' + id;
      await app.goto(base);
      const expected = await app.evaluate(({id,wrong})=>{
        const q = LabQuestions.find(q => q.id === id);
        localStorage.clear();
        const model = LabLearning.create(LabQuestions, localStorage);
        model.onboard();
        model.record(id, wrong, 0);
        return {correct:q.answerId, steps:q.explanations.length, choices:q.choices};
      },{id,wrong});
      await app.reload();
      await action('review');
      await action('start-review');
      assert.match(await app.locator('.question-heading .eyebrow').textContent(),new RegExp('^'+id));
      await review.goto(base+'QUALITY-REVIEW-v0.7.2.html#'+id);
      await review.locator('[data-candidate]').first().waitFor();
      const blindApp = await app.evaluate(readScreen,{review:false,phase:0});
      const blindReview = await review.evaluate(readScreen,{review:true,phase:0});
      for (const [screen,blind] of [['app',blindApp],['review',blindReview]]) {
        assert.equal(blind.correct,null,key);
        assert.equal(blind.text,null,key);
        assert.equal(blind.choices.length,4,key+' '+screen);
        assert.deepEqual(blind.issues,[],key);
      }
      assert.deepEqual(blindApp.board,blindReview.board,key);
      assert.deepEqual(blindApp.choices,blindReview.choices,key);
      if (id === 'Q50') {
        assert.equal(blindApp.frames.length,4,key);
        assert.equal(new Set(blindApp.frames).size,1,key);
        assert.deepEqual(blindApp.beads,[2,1,4,0],key);
        assert(blindApp.visibleChoiceText.concat(blindReview.visibleChoiceText).every(t=>/^[1-4]$/.test(t.trim())),key);
      }
      await app.locator('[data-choice="'+wrong+'"]').click();
      await review.locator('[data-candidate="'+wrong+'"]').click();
      await action('grade');
      await review.locator('#candidate-reveal').click();
      for (const choice of expected.choices.filter(c=>c.id!==expected.correct)) {
        assert.equal(await review.locator('[data-review-feedback="'+choice.id+'"]').textContent(),choice.feedback,key);
      }
      assert.equal(await app.locator('.explanation > .feedback').textContent(),expected.choices.find(c=>c.id===wrong).feedback,key);
      for (let step=1;step<=expected.steps;step++) {
        for (const phase of [0,1105,2600]) {
          const a = await app.evaluate(readScreen,{review:false,phase});
          const r = await review.evaluate(readScreen,{review:true,phase});
          for (const state of [a,r]) {
            assert.equal(state.correct,expected.correct,key);
            assert(state.text && state.figures.length,key+' missing explanation');
            assert.deepEqual(state.issues,[],key);
          }
          for (const field of ['text','figures','motion']) assert.deepEqual(a[field],r[field],key+' STEP '+step+' '+field);
          ledger.push({engine,width,id,step,phase,animationCount:a.motion.length});
        }
        if (step < expected.steps) {
          await action('step');
          await review.locator('#enext').click();
        }
      }
      assert.equal(await review.evaluate(()=>LabReviewDebug.store.progress().pass),0,key);
      await review.locator('#candidate-reset').click();
    }
  }
  assert.deepEqual(errors,[]);
  await context.close();
  await reviewContext.close();
}
(async()=>{
  for (const [name,engine] of [['chromium',chromium],['webkit',webkit]]) {
    const browser = await engine.launch();
    try { await run(browser,name); }
    finally { await browser.close(); }
    console.log(name+' fixed-six parity PASS (320 / 375 / 390 / 430)');
  }
  fs.writeFileSync('verification-fixed-conditional-browser.json',JSON.stringify({result:'PASS',cases:ledger,questionPairs:48,deviceTest:false},null,2)+'\n');
  console.log(ledger.length+' STEP phase pairs, 48 blind screen pairs');
})().catch(error=>{console.error(error);process.exitCode=1;});
