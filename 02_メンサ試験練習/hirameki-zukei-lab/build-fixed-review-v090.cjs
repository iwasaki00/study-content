/* Artifact-only export and browser audit. App code, storage and Human Review are read-only. */
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=__dirname,out=path.join(root,'fixed-review-package-v0.9.0'),data=JSON.parse(fs.readFileSync(path.join(out,'assessment.json'))),baseManifest=JSON.parse(fs.readFileSync('review-package-v0.9.0/manifest.json')),results=[];
for(const dir of ['questions','explanations','comparisons','motion'])fs.mkdirSync(path.join(out,dir),{recursive:true});
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const [f,h] of Object.entries(data.sourceHashes))assert.equal(hash(f),h,'source changed '+f);
for(const row of data.rows){const src=baseManifest.questions.find(q=>q.id===row.id);assert(src);assert.deepEqual(src.board,row.board);assert.deepEqual(src.choices.map(c=>c.shape),row.choices.map(c=>c.shape));row.questionImage='questions/'+row.id+'.png';fs.copyFileSync('review-package-v0.9.0/'+src.questionImage,path.join(out,row.questionImage));row.explanationImages=[];row.motionImages=[];row.comparisonImage='comparisons/'+row.id+'.png';}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),html=(title,body)=>'<!doctype html>\n<html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>body{font-family:system-ui,sans-serif;max-width:1000px;margin:20px auto;padding:0 14px;color:#173f37}img{max-width:100%;height:auto}article,details{border:1px solid #aabbac;padding:14px;margin:14px 0;border-radius:8px}pre{white-space:pre-wrap;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}th,td{border:1px solid #bac6b8;padding:8px;overflow-wrap:anywhere}a{color:#16547b}summary{padding:12px;cursor:pointer}</style><h1>'+esc(title)+'</h1>'+body+'</html>\n';
(async()=>{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch();try{const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await context.addInitScript(()=>{for(const method of ['setItem','removeItem','clear'])Storage.prototype[method]=()=>{throw Error('Read-only export');};});const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8043/');await p.waitForFunction(()=>window.LabExplanations&&window.LabInsightsContent);
for(const width of [320,375,390,430]){
 await p.setViewportSize({width,height:844});
 for(const row of data.rows){const qid=row.id;
  for(let step=0;step<row.steps.length;step++){
   await p.evaluate(({qid,step})=>{const q=LabQuestions.find(q=>q.id===qid);document.querySelector('#app').innerHTML='<h2>'+qid+' · STEP '+(step+1)+'</h2><p>'+q.explanations[step].text+'</p>'+LabExplanations.render(q,q.explanations[step]);},{qid,step});
   for(const time of [0,1105,2600]){
    const check=await p.evaluate(({row,step,time})=>{
     const host=document.querySelector('#app'),issues=[];for(const a of host.getAnimations({subtree:true})){a.pause();a.currentTime=time;}
     if(document.documentElement.scrollWidth>innerWidth)issues.push('horizontal-overflow');
     for(const svg of host.querySelectorAll('svg.shape')){const b=svg.getBoundingClientRect();if(b.left<-.5||b.right>innerWidth+.5)issues.push('shape-clipped');}
     for(const label of host.querySelectorAll('.demo-tile>span,.rotation-frame>span')){const a=label.getBoundingClientRect();for(const svg of label.parentElement.querySelectorAll('svg.shape')){const b=svg.getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issues.push('caption-overlap');}}
     const spec=row.steps[step];
     if(spec.demo==='recipe'||spec.demo==='answer'&&row.board[0].kind==='marks'){
      const target=host.querySelector('.rotation-after svg')||[...host.querySelectorAll('.demo-tile svg')].at(-1),actual=[...target.querySelectorAll('[data-cell]')].map(n=>Number(n.dataset.cell)).sort((a,b)=>a-b);
      if(JSON.stringify(actual)!==JSON.stringify(spec.expected))issues.push('recipe-static-result-mismatch');
     }
     if(spec.transform?.startsWith('mirror')){
      const m=new DOMMatrix(getComputedStyle(host.querySelector('.motion-source .outer')).transform),expected=time===0?1:time===1105?0:-1;
      if(Math.abs(m.a-(spec.transform==='mirror-x'?expected:1))>.001||Math.abs(m.d-(spec.transform==='mirror-y'?expected:1))>.001)issues.push('mirror-phase-mismatch');
     }
     return {issues,animations:host.getAnimations({subtree:true}).length};
    },{row,step,time});
    results.push({engine:name,width,id:qid,step:step+1,time,...check});
    if(width===390&&check.animations){const file='motion/'+qid+'-step-'+(step+1)+'-'+name+'-'+time+'ms.png';await p.locator('#app').screenshot({path:path.join(out,file)});row.motionImages.push(file);}
   }
  }
 }
}
if(name==='chromium'){
 await p.setViewportSize({width:560,height:1400});await p.emulateMedia({reducedMotion:'reduce'});
 for(const row of data.rows){
  for(let step=0;step<row.steps.length;step++){
   await p.evaluate(({id,step})=>{const q=LabQuestions.find(q=>q.id===id);document.querySelector('#app').innerHTML='<h2>'+id+' · STEP '+(step+1)+'</h2><p>'+q.explanations[step].text+'</p>'+LabExplanations.render(q,q.explanations[step]);},{id:row.id,step});
   const file='explanations/'+row.id+'-step-'+String(step+1).padStart(2,'0')+'.png';await p.locator('#app').screenshot({path:path.join(out,file)});row.explanationImages.push(file);
  }
  await p.evaluate(row=>{
   const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),q=LabQuestions.find(q=>q.id===row.id),correct=q.choices.find(c=>c.id===q.answerId);
   document.querySelector('#app').innerHTML='<h2>'+q.id+' 誤答の実図比較（AI補助資料）</h2><p>操作レシピを推測せず、選択肢と独立計算結果の違いを示します。</p>'+q.choices.map((c,i)=>{
    if(c.id===q.answerId)return '';
    const features=q.board[0].kind==='marks'?['cells']:q.board[0].kind==='flag'?['direction','mirror']:q.board[0].kind==='track'?['position']:['count'];
    return '<article class="analysis-card"><h3>選択肢'+(i+1)+'</h3><p>'+c.feedback+'</p><div class="demo"><div class="demo-tile">'+LabShapes.svg(c.shape)+'<span>実際の誤答</span></div><b>≠</b><div class="demo-tile">'+LabShapes.svg(correct.shape)+'<span>独立計算と一致した正解'+row.configuredAnswerNumber+'</span></div></div><ul>'+features.map(k=>'<li>'+k+'：誤答 '+JSON.stringify(c.shape[k])+'／正解 '+JSON.stringify(correct.shape[k])+'</li>').join('')+'</ul></article>';
   }).join('');
  },row);
  await p.locator('#app').screenshot({path:path.join(out,row.comparisonImage)});
 }
}
assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>localStorage.length),0);console.log(name+' FIXED REVIEW: '+results.filter(r=>r.engine===name).length+' phase/step/width checks');}finally{await browser.close();}}
const issues=results.filter(r=>r.issues.length);fs.writeFileSync(path.join(out,'browser-validation.json'),JSON.stringify({status:issues.length?'FAIL':'PASS',cases:results.length,issues,results,deviceTest:false,voiceOver:false,storageWritesBlocked:true},null,2)+'\n');
data.rows=data.rows.map(r=>({...r,displayIssues:issues.filter(i=>i.id===r.id),aiVerdict:issues.some(i=>i.id===r.id)?'CONDITIONAL':r.aiVerdict}));data.browserCases=results.length;data.browserIssueCount=issues.length;data.result='CONDITIONAL';fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(data,null,2)+'\n');
const table='<table><tr><th>ID</th><th>種別</th><th>設定正解</th><th>AI評価</th><th>根拠</th></tr>'+data.rows.map(r=>'<tr><td><a href="#'+r.id+'">'+r.id+'</a></td><td>'+esc(r.category)+'</td><td>'+r.configuredAnswerNumber+'</td><td>'+r.aiVerdict+'</td><td>'+esc(r.reason)+'</td></tr>').join('')+'</table>';
fs.writeFileSync(path.join(out,'index.html'),html('固定16問 レビュー資料 v0.9.0','<p>AI事前評価です。Human Review承認ではありません。実ユーザーChromeの127.0.0.1/localhost:8043にはレビュー保存なし。別オリジンの承認状況は未確認です。承認済みが判明した項目は対象から除外してください。</p><p><a href="README.md">手順・検査範囲</a> · <a href="manifest.json">全データ（正解あり）</a> · <a href="history.html">同一オリジンの履歴を読む</a></p>'+table+data.rows.map(r=>'<article id="'+r.id+'"><h2>'+r.id+' · '+esc(r.category)+'</h2><p>A 問題（正解なし）</p><a href="'+r.questionImage+'"><img loading="lazy" src="'+r.questionImage+'" alt="'+r.id+' 問題"></a><details><summary>B 独立計算・正解・全STEP・誤答比較</summary><p>規則：'+esc(r.rule)+'／設定正解：'+r.configuredAnswerNumber+'／独立照合：'+r.configuredMatches+'</p><pre>'+esc(JSON.stringify({hypotheses:r.hypotheses,steps:r.steps,findings:r.findings},null,2))+'</pre>'+r.explanationImages.map((f,i)=>'<p>STEP '+(i+1)+' '+esc(r.steps[i].text)+'</p><a href="'+f+'"><img loading="lazy" src="'+f+'" alt="'+r.id+' STEP '+(i+1)+'"></a>').join('')+'<a href="'+r.comparisonImage+'"><img loading="lazy" src="'+r.comparisonImage+'" alt="誤答比較"></a><details><summary>アニメーション開始・途中・終了の画像</summary>'+r.motionImages.map(f=>'<p><a href="'+f+'">'+f+'</a></p>').join('')+'</details></details></article>').join('')));
fs.writeFileSync(path.join(out,'README.md'),'# 固定16問レビュー資料 v0.9.0\n\nAI事前評価と人間の最終承認は別です。Human Review判定は変更していません。\n\n1. 先にquestions/の16画像だけで解きます。正解を含むmanifest・解説は先に見ません。\n2. index.htmlのBを開き、独立再計算・候補規則・実際のSTEP画像・誤答比較と照合します。\n3. motion/はChromium/WebKit 390pxの開始0・途中1105・終了2600msの実アプリ描画です。\n4. 人の判断は元アプリで明示的に確定してください。この資料は判定を保存しません。\n\n## 履歴確認範囲\n\n登録16問と過去監査が一致。実ユーザーChromeのhttp://127.0.0.1:8043とhttp://localhost:8043を読み取り専用で調査し、review:v1保存なしでした。別オリジン・他ブラウザ・他端末の承認状況は未確認。承認済み項目の再承認を求める資料ではありません。\n\n## 検査範囲\n\n'+JSON.stringify(data.scope,null,2)+'\n\n検査範囲外の自然な別解は否定できません。形状の対称性は非対称頂点、集合は9セル真理値で検査。設定正解は計算完了後に照合しています。\n\n通常アプリのinsights-content.js適用後の実際の描画で全STEPを出力。統合レビューも同じ固定問題・解説を読み込みます。before-fixes/に修正前の6問を保存し、差分はREPORT.mdに記録しています。\n\n原盤面が連続列の12問を3×3に作り替えず、3列の元レイアウトを維持しています。\n\n## 未確認\n\niPhone実機Safari・VoiceOver・実際の長押し/ピンチ/背景復帰・人による自然さ/難易度は未確認。\n');
console.log('PACKAGE BUILT '+JSON.stringify({questions:16,explanations:data.rows.reduce((n,r)=>n+r.explanationImages.length,0),comparisons:16,motion:data.rows.reduce((n,r)=>n+r.motionImages.length,0),cases:results.length,issues:issues.length}));})().catch(e=>{console.error(e);process.exitCode=1;});
