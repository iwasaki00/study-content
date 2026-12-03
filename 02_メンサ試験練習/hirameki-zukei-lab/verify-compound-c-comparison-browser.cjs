const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.window=global;for(const f of ['questions','questions-extra','questions-v02','questions-v03','generator','generator-v07','generator-v071','review-catalog-v072'])require('./'+f+'.js');
const ids=LabReviewCatalog.items.filter(q=>q.parameters.group==='compound-c').map(q=>q.reviewId);
const server=http.createServer((req,res)=>{const f=path.resolve(__dirname,'.'+(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));if(!f.startsWith(__dirname+path.sep))return res.writeHead(403).end();fs.readFile(f,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'text/javascript');res.end(b);});});
server.listen(0,'127.0.0.1',async()=>{let failed=false;const results=[];fs.mkdirSync('screenshots/v0.9.0-compound-c-comparison',{recursive:true});for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){let browser;try{browser=await engine.launch();const context=await browser.newContext(),p=await context.newPage(),url=`http://127.0.0.1:${server.address().port}/`,errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
for(const width of [320,375,390,430]){await p.setViewportSize({width,height:844});await p.emulateMedia({reducedMotion:'no-preference'});const report=await p.evaluate(ids=>{
  const host=document.querySelector('#app'),failures=[],equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),beforeStorage=[...Array(localStorage.length)].map((_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)];});let samples=0,cards=0,labSteps=0;
  const R=(a,d)=>a.map(i=>{let r=Math.floor(i/3),c=i%3;for(let j=0;j<((d%360+360)%360)/90;j++){[r,c]=[c,2-r];}return r*3+c;}).sort((a,b)=>a-b),O=(a,b,op)=>Array.from({length:9},(_,i)=>i).filter(i=>op==='or'?a.includes(i)||b.includes(i):op==='and'?a.includes(i)&&b.includes(i):a.includes(i)!==b.includes(i));
  const read=svg=>[...svg.querySelectorAll(':scope > .marks > *')].map(n=>{const b=n.getBBox();return Math.round((b.y+b.height/2-22.5)/27.5)*3+Math.round((b.x+b.width/2-22.5)/27.5);}).sort((a,b)=>a-b);
  // WebKit quantizes root-SVG transform origins. Allow <1 CSSpx alignment drift; angle/cells stay exact.
  const points=(svg,stage)=>{const b=stage.getBoundingClientRect();return [...svg.querySelectorAll('.layout-upright > g > *, :scope > .marks:not(:has(.layout-orbit)) > *')].map(n=>{const a=n.getBBox(),p=new DOMPoint(a.x+a.width/2,a.y+a.height/2).matrixTransform(n.getScreenCTM());return [p.x-b.left-b.width/2,p.y-b.top-b.height/2];});},samePoints=(a,b)=>a.length===b.length&&a.every(p=>b.some(q=>p.every((x,j)=>Math.abs(x-q[j])<1)));
  const check=(id,step,time)=>{if(document.documentElement.scrollWidth>innerWidth)failures.push({id,step,time,kind:'overflow'});for(const svg of host.querySelectorAll('.shape')){const r=svg.getBoundingClientRect();if(r.left<-.5||r.right>innerWidth+.5)failures.push({id,step,time,kind:'clipped shape'});}for(const label of host.querySelectorAll('.comparison-tile > span,.rotation-frame > span')){const tile=label.parentElement,svg=tile.querySelector('svg');if(!svg)continue;const r=label.getBoundingClientRect(),b=svg.getBoundingClientRect();if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>1&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1)failures.push({id,step,time,kind:'label overlap'});}};
  for(const id of ids){const q=LabReviewCatalog.get(id),snapshot=JSON.stringify(q),p=q.parameters,a=q.board[6].cells,b=q.board[7].cells,correct=O(R(a,p.rotation),b,p.operation),answerNumber=q.choices.findIndex(c=>c.id===q.correctChoiceId)+1;
    for(let step=0;step<7;step++){host.innerHTML=`<h2>${id} · STEP ${step+1}</h2><p>${q.explanationSteps[step].text}</p>${LabIntegrationUI.demo(q,step)}`;
      for(const time of [0,1105,2600]){for(const animation of host.getAnimations({subtree:true})){animation.pause();animation.currentTime=time;}check(id,step+1,time);samples++;
        if(step===1){
          const motion=host.querySelector('.rotation-motion svg'),orbit=motion.querySelector('.layout-orbit'),m=new DOMMatrix(getComputedStyle(orbit).transform),factor=time===0?0:time===1105?.5:1,r=p.rotation*factor*Math.PI/180;
          if(Math.abs(m.a-Math.cos(r))>.001||Math.abs(m.b-Math.sin(r))>.001)failures.push({id,kind:'rotation direction/angle',time});
          const stages=host.querySelectorAll('.rotation-stage'),before=host.querySelector('.rotation-before svg'),after=host.querySelector('.rotation-after svg');
          if(!equal(read(before),q.board[0].cells)||!equal(read(after),R(q.board[0].cells,p.rotation)))failures.push({id,kind:'rotation before/after'});
          const root=motion.getScreenCTM(),marks=[...motion.querySelectorAll('.layout-upright > g > *')];
          if(marks.length!==q.board[0].cells.length||getComputedStyle(motion).transform!=='none'||!host.textContent.includes('回転するのは印の配置'))failures.push({id,kind:'layout only contract'});
          for(const [i,node] of marks.entries()){
            const cell=q.board[0].cells[i],cx=22.5+(cell%3)*27.5,cy=22.5+Math.floor(cell/3)*27.5,box=node.getBBox(),offsetX=box.x+box.width/2-cx,offsetY=box.y+box.height/2-cy;
            const expected=new DOMPoint(50+(cx-50)*Math.cos(r)-(cy-50)*Math.sin(r)+offsetX,50+(cx-50)*Math.sin(r)+(cy-50)*Math.cos(r)+offsetY).matrixTransform(root),ctm=node.getScreenCTM(),actual=new DOMPoint(box.x+box.width/2,box.y+box.height/2).matrixTransform(ctm);
            if(Math.abs(actual.x-expected.x)>.1||Math.abs(actual.y-expected.y)>.1)failures.push({id,time,kind:'cell orbit path'});
            if(Math.abs(ctm.a-root.a)>.001||Math.abs(ctm.b)>.001||Math.abs(ctm.c)>.001||Math.abs(ctm.d-root.d)>.001)failures.push({id,time,kind:'mark turned instead of staying upright'});
          }
          if(time===0&&!samePoints(points(before,stages[0]),points(motion,stages[1]))||time===2600&&!samePoints(points(after,stages[2]),points(motion,stages[1])))failures.push({id,kind:'rotation endpoint geometry',time});
        }
      }
      if(step>=2&&step<=4){const row=step===2?0:step===3?1:2,tiles=host.querySelectorAll('.comparison-equation .comparison-tile svg'),left=R(q.board[row*3].cells,p.rotation),right=q.board[row*3+1].cells,result=O(left,right,p.operation);if(!equal(read(tiles[0]),left)||!equal(read(tiles[1]),right)||!equal(read(tiles[2]),result))failures.push({id,step,kind:'correct operation result'});const symbol={or:'∪',and:'∩',xor:'⊕'}[p.operation];if(host.querySelector('.set-operator').textContent!==symbol)failures.push({id,step,kind:'operation symbol'});}
      if(step===5){const nodes=[...host.querySelectorAll('.compound-error-card')];if(nodes.length!==3)failures.push({id,kind:'three wrong cards'});for(const node of nodes){const n=Number(node.dataset.choiceNumber),choice=q.choices[n-1],recipe=node.dataset.recipeId,wrong=choice.shape.cells,extra=wrong.filter(i=>!correct.includes(i)),missing=correct.filter(i=>!wrong.includes(i)),frames=[...node.querySelectorAll('[data-diff]')];let source=a,other=b,rotation=p.rotation,op=p.operation;if(recipe==='no-rotation')rotation=0;if(recipe==='other-operation')op=p.operation==='or'?'xor':'or';if(recipe==='wrong-target'){source=b;other=a;}const prepared=R(source,rotation),result=O(prepared,other,op),transform=node.querySelectorAll('.comparison-transform svg'),equation=node.querySelectorAll('.comparison-equation svg'),diff=node.querySelectorAll('.comparison-results svg');
        if(choice.id!==node.dataset.choiceId||!equal(result,wrong)||!equal(read(transform[0]),source)||!equal(read(transform[1]),prepared)||!equal(read(equation[0]),prepared)||!equal(read(equation[1]),other)||!equal(read(equation[2]),wrong)||!equal(read(diff[0]),wrong)||!equal(read(diff[1]),correct))failures.push({id,n,kind:'wrong recipe/result/choice'});
        if(!equal(frames.filter(n=>n.dataset.diff==='extra').map(n=>Number(n.dataset.cell)).sort((a,b)=>a-b),extra)||!equal(frames.filter(n=>n.dataset.diff==='missing').map(n=>Number(n.dataset.cell)).sort((a,b)=>a-b),missing))failures.push({id,n,kind:'difference annotations'});
        if(!node.querySelector('h4').textContent.includes(`選択肢${n}`)||!node.textContent.includes(`正解：選択肢${answerNumber}`)||recipe==='no-rotation'&&!node.textContent.includes('回転せず')||recipe==='wrong-target'&&!node.textContent.includes('入力1ではなく入力2')||recipe==='other-operation'&&!node.textContent.includes(`${op.toUpperCase()}（`))failures.push({id,n,kind:'reason/number'});cards++;
      }}
      if(step===6&&(host.querySelector('.compound-error-card')||Number(host.querySelector('[data-correct-choice-number]').dataset.correctChoiceNumber)!==answerNumber||!equal(read(host.querySelector('.compound-final svg')),correct)))failures.push({id,kind:'final summary'});
    }
    // Exercise the actual lab UI through a memory-only generated store, all seven steps.
    const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},ui=LabGeneratorUI.create({app:host,storage,onMenu(){},escapeHTML:s=>String(s)}),set=ui.store.begin('compound-c','comparison-ui-'+id);set.questions[0]=q;ui.store.answer(q.generatedQuestionId,q.correctChoiceId);
    for(let step=0;step<7;step++){ui.store.explainTo(q.generatedQuestionId,step);ui.handle({dataset:{gen:'resume'}});check(id,step+1,'lab');for(const button of host.querySelectorAll('.explanation-controls button,.compound-focus-controls button'))if(button.getBoundingClientRect().height<44)failures.push({id,step,kind:'small tap target'});if(step===5&&host.querySelectorAll('.compound-error-card').length!==3)failures.push({id,kind:'lab comparison missing'});labSteps++;}
    if(JSON.stringify(q)!==snapshot)failures.push({id,kind:'snapshot changed'});
  }
  const afterStorage=[...Array(localStorage.length)].map((_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)];});if(!equal(beforeStorage,afterStorage))failures.push({kind:'real storage changed'});
  return {samples,cards,labSteps,failures};
},ids);assert.deepEqual(report.failures,[],JSON.stringify(report.failures.slice(0,10)));results.push({engine:name,width,...report,result:'PASS'});
await p.emulateMedia({reducedMotion:'reduce'});
assert.deepEqual(await p.evaluate(ids=>{
  const failures=[];for(const id of ids){
    const q=LabReviewCatalog.get(id),host=document.querySelector('#app');host.innerHTML=LabIntegrationUI.demo(q,1);
    const svg=host.querySelector('.rotation-motion svg'),root=svg.getScreenCTM(),d=q.parameters.rotation,r=d*Math.PI/180;
    if(host.getAnimations({subtree:true}).length)failures.push(id+': reduced motion animated');
    for(const [i,node] of [...svg.querySelectorAll('.layout-upright > g > *')].entries()){
      const cell=q.board[0].cells[i],x=22.5+cell%3*27.5,y=22.5+Math.floor(cell/3)*27.5,box=node.getBBox(),ctm=node.getScreenCTM();
      const actual=new DOMPoint(box.x+box.width/2,box.y+box.height/2).matrixTransform(ctm),target=new DOMPoint(50+(x-50)*Math.cos(r)-(y-50)*Math.sin(r)+box.x+box.width/2-x,50+(x-50)*Math.sin(r)+(y-50)*Math.cos(r)+box.y+box.height/2-y).matrixTransform(root);
      if(Math.abs(actual.x-target.x)>.1||Math.abs(actual.y-target.y)>.1||Math.abs(ctm.b)>.001||Math.abs(ctm.c)>.001||Math.abs(ctm.a-root.a)>.001)failures.push(id+': reduced motion target/orientation');
    }
  }return failures;
},ids),[]);
if(width===320||width===390){
  fs.mkdirSync('screenshots/v0.9.0-layout-rotation',{recursive:true});
  await p.emulateMedia({reducedMotion:'no-preference'});
  for(const id of ['G-gen-3-C-ku8udp','G-gen-3-C-11g5tzf','G-gen-3-C-1xl7ruy'])for(const time of [0,1105,2600]){
    await p.evaluate(({id,time})=>{document.querySelector('#app').innerHTML=`<h2>${id} · STEP 2</h2>${LabIntegrationUI.demo(LabReviewCatalog.get(id),1)}`;for(const a of document.querySelector('#app').getAnimations({subtree:true})){a.pause();a.currentTime=time;}},{id,time});
    await p.locator('#app').screenshot({path:`screenshots/v0.9.0-layout-rotation/${id}-${width}-${name}-${time}ms.png`});
  }
}
}
// Real review page, read-only viewing; no Human Review finalization is clicked.
await p.goto(url+'QUALITY-REVIEW-v0.7.2.html#'+ids[0]);await p.locator('#candidate-mode').uncheck();for(let i=0;i<5;i++)await p.locator('#enext').click();assert.equal(await p.locator('#revealed-explanation .compound-error-card').count(),3);assert.equal(await p.evaluate(()=>LabReviewDebug.store.progress().pass),0);await p.locator('#enext').click();assert.equal(await p.locator('#revealed-explanation .compound-error-card').count(),0);assert.deepEqual(errors,[]);console.log(`${name} COMPARISON UI PASS: 10 questions × 7 steps × 3 phases × 4 widths, independent cell/difference/number checks, real lab and review, storage unchanged, cell orbits/upright marks/reduced-motion`);
}catch(e){failed=true;console.error(name,e);}finally{await browser?.close();}}fs.writeFileSync('verification-compound-c-comparison-browser.json',JSON.stringify({result:failed?'FAIL':'PASS',results,humanReviewPerformed:false,deviceTest:false},null,2)+'\n');server.closeAllConnections();server.close();process.exitCode=failed?1:0;});
