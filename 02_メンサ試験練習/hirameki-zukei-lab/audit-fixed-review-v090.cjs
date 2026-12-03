/* Read-only AI pre-assessment. Independent rules from visible board examples; never sets Human Review. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');global.window=global;
for(const f of ['questions','questions-extra','questions-v02','questions-v03','generator','generator-v07','generator-v071','review-catalog-v072','insights-content'])require('./'+f+'.js');
LabInsightsContent.enhance(LabQuestions);
const ids=LabReviewCatalog.FIXED_IDS,dir='fixed-review-package-v0.9.0';fs.mkdirSync(dir,{recursive:true});let checks=0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{checks++;assert(v,m);},sort=a=>[...new Set(a)].sort((a,b)=>a-b);
const R=(cells,d)=>sort(cells.map(i=>{let r=Math.floor(i/3),c=i%3;for(let j=0;j<((d%360+360)%360)/90;j++){const t=r;r=c;c=2-t;}return r*3+c;}));
const S=(cells,n)=>sort(cells.map(i=>3*Math.floor(i/3)+(i%3+n)%3));
const O=(a,b,op)=>Array.from({length:9},(_,i)=>i).filter(i=>op==='OR'?a.includes(i)||b.includes(i):op==='AND'?a.includes(i)&&b.includes(i):a.includes(i)!==b.includes(i));
const base=[[25,20],[78,20],[60,42],[43,42],[43,63],[57,63],[57,80],[25,80]];
const rotate=(pts,d)=>pts.map(([x,y])=>{const a=d*Math.PI/180;return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];});
const pts=s=>rotate(base.map(([x,y])=>[(x-50)*(s.mirror?-1:1),y-50]),s.direction);
const samePts=(a,b)=>a.length===b.length&&a.every((p,i)=>p.every((x,j)=>Math.abs(x-b[i][j])<1e-5));
const ops=[...[0,45,90,135,180,225,270,315].map(d=>({name:'回転'+d+'°',apply:p=>rotate(p,d)})),{name:'左右反転',apply:p=>p.map(([x,y])=>[-x,y])},{name:'上下反転',apply:p=>p.map(([x,y])=>[x,-y])}];
const normal=s=>s.kind==='flag'?{vertices:pts(s).map(p=>p.map(x=>Math.round(x*1e5)/1e5)),paint:s.paint,count:s.count}:s.kind==='marks'?{cells:sort(s.cells),mark:s.mark}:s;
function numeric(values,mod=null){
 const out=[],wrap=x=>mod==null?x:(x%mod+mod)%mod,diffs=values.slice(1).map((v,i)=>v-values[i]),n=diffs.length;
 for(let period=1;period<=3;period++){
  if(n<2*period)continue;
  const deltas=diffs.slice(0,period).map(wrap);
  if(diffs.every((d,i)=>wrap(d)===deltas[i%period]))out.push({name:(mod?'循環':'非循環')+'増分周期'+period,parameters:deltas,prediction:wrap(values.at(-1)+deltas[n%period])});
 }
 if(!mod&&diffs.length>=3){const d=diffs[1]-diffs[0];if(diffs.slice(1).every((v,i)=>v-diffs[i]===d))out.push({name:'増分の等差変化',parameters:{first:diffs[0],difference:d},prediction:values.at(-1)+diffs.at(-1)+d});}
 return out;
}
function flags(board,choices){
 const points=board.map(pts),out=[],n=points.length-1;
 for(let period=1;period<=3;period++){
  if(n<2*period)continue;
  const possible=Array.from({length:period},(_,phase)=>ops.filter(op=>points.slice(1).every((p,i)=>i%period!==phase||samePts(op.apply(points[i]),p))));
  if(possible.some(a=>!a.length))continue;
  function visit(list,index){if(index===period){const prediction=list[n%period].apply(points.at(-1));out.push({name:'変換周期'+period,parameters:list.map(x=>x.name),choiceIds:choices.filter(c=>samePts(pts(c.shape),prediction)).map(c=>c.id),prediction});return;}for(const op of possible[index])visit([...list,op],index+1);}visit([],0);
 }
 for(const p of [2,3])if(board.length>=p*2&&points.every((v,i)=>samePts(v,points[i%p])))out.push({name:'図形そのものの周期'+p,choiceIds:choices.filter(c=>samePts(pts(c.shape),points[board.length%p])).map(c=>c.id),prediction:points[board.length%p]});
 return out;
}
function recipe(inputs,s){
 const prepared=inputs.map((a,i)=>s.preTarget===i?R(a,s.pre):a);
 const merged=O(prepared[0],prepared[1],s.operation);
 const rotated=R(merged,s.rotation),shifted=S(s.order==='shift-rotate'?merged:rotated,s.shift);
 const beforeFilter=s.order==='shift-rotate'?R(shifted,s.rotation):shifted;
 return {prepared,merged,rotated,shifted:beforeFilter,result:s.keep?beforeFilter.filter(i=>i>=3&&i<=5):beforeFilter};
}
function candidates(q){
 const out=[];
 for(const operation of ['OR','AND','XOR'])for(const pre of [0,90,180,270])for(const preTarget of pre?[0,1]:[-1])for(const rotation of [0,90,180,270])for(const shift of [0,1,2])for(const keep of [false,true])for(const order of rotation&&shift?['rotate-shift','shift-rotate']:['rotate-shift']){
  const s={operation,pre,preTarget,rotation,shift,keep,order},complexity=1+!!pre+!!rotation+!!shift+!!keep;
  if([0,1].every(row=>eq(recipe(q.board.slice(row*3,row*3+2).map(v=>v.cells),s).result,sort(q.board[row*3+2].cells)))){
   const prediction=recipe(q.board.slice(6,8).map(v=>v.cells),s).result;out.push({name:'集合演算＋位置変換',parameters:s,complexity,prediction,choiceIds:q.choices.filter(c=>eq(sort(c.shape.cells),prediction)).map(c=>c.id)});
  }
 }return out;
}
const rows=[];
for(const id of ids){
 const q=LabQuestions.find(q=>q.id===id),visible=q.board.filter(Boolean),configured=q.choices.find(c=>c.id===q.answerId),findings=[],steps=[];
 ok(q&&q.choices.length===4,id+' definitions');
 let hypotheses=[],recomputed,known=[];
 if(q.recipe){
  hypotheses=candidates(q);const min=Math.min(...hypotheses.map(x=>x.complexity)),r=q.recipe,s={operation:{union:'OR',intersection:'AND',xor:'XOR'}[r.operation],pre:r.preRotate||0,preTarget:r.preRotate?1:-1,rotation:r.rotation||0,shift:r.shift||0,keep:!!r.keep,order:'rotate-shift'};
  recomputed=recipe(q.board.slice(6,8).map(v=>v.cells),s).result;
  for(const row of [0,1])ok(eq(recipe(q.board.slice(row*3,row*3+2).map(v=>v.cells),s).result,sort(q.board[row*3+2].cells)),id+' observed recipe');
  for(const h of hypotheses)h.minimumComplexity=h.complexity===min;
  for(const e of q.explanations){const row=e.row??2,input=q.board.slice(row*3,row*3+2).map(v=>v.cells),states=recipe(input,s);steps.push({text:e.text,demo:e.demo,stage:e.stage||'answer',row:row+1,expected:e.stage==='pre'?states.prepared[1]:e.stage==='merge'?states.merged:e.stage==='rotate'?states.rotated:states.result,states});}
  known=hypotheses.filter(h=>h.minimumComplexity);
 }else if(visible[0].kind==='flag'){
  hypotheses=flags(visible,q.choices);known=hypotheses;
  recomputed=hypotheses[0]?.prediction;
  for(const e of q.explanations){if(e.demo==='transform'){const from=q.board[e.from],to=e.to==='answer'?configured.shape:q.board[e.to],map={cw:90,ccw:-90,half:180,cw135:135,ccw45:-45},actual=e.transform==='mirror-x'?pts(from).map(([x,y])=>[-x,y]):e.transform==='mirror-y'?pts(from).map(([x,y])=>[x,-y]):rotate(pts(from),map[e.transform]);ok(samePts(actual,pts(to)),id+' step transform');steps.push({...e,independentTarget:actual,targetMatches:true});}else steps.push({...e,values:(e.samples||[]).map(i=>q.board[i]),target:e.to==='answer'?configured.shape:null});}
 }else{
  const key=visible[0].kind==='beads'?'count':'position',values=visible.map(s=>s[key]);
  hypotheses=numeric(values);if(key==='position')hypotheses.push(...numeric(values,visible[0].slots));known=hypotheses;
  for(const h of hypotheses)h.choiceIds=q.choices.filter(c=>c.shape[key]===h.prediction).map(c=>c.id);
  recomputed=hypotheses[0]?.prediction;
  for(const e of q.explanations)steps.push({...e,values:e.samples?e.samples.map(i=>q.board[i][key]):[q.board[e.from][key],configured.shape[key]]});
 }
 ok(hypotheses.length>0,id+' infer without answer');
 const predictedIds=[...new Set(known.flatMap(h=>h.choiceIds))],configuredMatches=q.recipe?eq(recomputed,sort(configured.shape.cells)):visible[0].kind==='flag'?samePts(recomputed,pts(configured.shape)):recomputed===configured.shape[visible[0].kind==='beads'?'count':'position'];
 ok(configuredMatches,id+' independently calculated correct');
 const signature=q.choices.map(c=>JSON.stringify(normal(c.shape)));ok(new Set(signature).size===4,id+' geometrically distinct choices');
 const different=hypotheses.filter(h=>h.choiceIds.some(c=>c!==q.answerId));
 if(q.recipe){
  const missing=known.filter(h=>!eq(h.prediction,recomputed));
  if(missing.length)findings.push({type:'問題品質・盤面情報不足',severity:'要Human Review（優先）',detail:'同じ最小操作数の候補が上2行の見本をすべて満たすのに、空欄へ異なるセルを予測する。別の予測が選択肢にないことは、盤面からの規則の一意性を保証しない。',candidates:missing});
  const outside=hypotheses.filter(h=>!h.minimumComplexity&&!eq(h.prediction,recomputed));
  if(outside.length)findings.push({type:'問題品質・複雑な別解候補',severity:'要Human Review・自然さ未判定',detail:'追加の変換を許すと、見本を満たし別の空欄配置を予測する候補あり。選択肢外でも隠さず記録し、自然さは人が判定する。',candidates:outside});
 }
 if(predictedIds.some(c=>c!==q.answerId))findings.push({type:'問題品質・代替解候補',severity:'要Human Review',detail:'最小複雑度の候補規則でも別選択肢が成立。',candidates:known.filter(h=>h.choiceIds.some(c=>c!==q.answerId))});
 if(q.recipe&&different.length)findings.push({type:'問題品質・検査範囲の拡張候補',severity:'要Human Review',detail:'より複雑な候補も含めると異なる選択肢に到達。自然さは自動判定しない。',count:different.length});
 if(id==='Q41')findings.push({type:'誤答文',severity:'Low',detail:'選択肢3は270°→180°（左90°）だが、文は「向きを逆にしています」。180°の回転方向を逆にしても同じ正解に到達するため、角度違いとの区別が不明確。正解自体は一致。'});
 if(id==='Q50')findings.push({type:'可読性・操作理解',severity:'Human Review',detail:'正解は印0個。空の選択肢が表示欠落ではなく0個と理解できるか、人の確認が必要。'});
 const review=LabReviewCatalog.get(id),feedbackDrift=q.choices.filter(c=>c.id!==q.answerId&&c.feedback!==review.choices.find(v=>v.id===c.id).feedback);
 if(feedbackDrift.length)findings.push({type:'レビュー画面とアプリの説明差',severity:'Medium',detail:'統合レビューはinsights-content.jsを読み込まないため、選択肢'+feedbackDrift.map(c=>q.choices.indexOf(c)+1).join('・')+'の誤答文が通常アプリの改善済み文と異なる。旧レビュー画像だけで評価を確定しない。',differences:feedbackDrift.map(c=>({choiceId:c.id,review:review.choices.find(v=>v.id===c.id).feedback,app:c.feedback}))});
 const broadNote='有限例による規則は検査候補以外まで一意とは証明できません。人が未知の問題として解き、自然さと読みやすさを確認してください。';
 rows.push({id,category:q.category,rule:q.ruleSummary,ruleFamily:q.ruleFamily,difficulty:q.difficulty,prompt:q.prompt,board:q.board,choices:q.choices,configuredAnswerId:q.answerId,configuredAnswerNumber:q.choices.findIndex(c=>c.id===q.answerId)+1,recomputed,configuredMatches,hypotheses,minimumPredictedIds:predictedIds,steps,findings,aiVerdict:findings.length?'CONDITIONAL':'PASS',humanReviewStatus:'未変更・この資料はAI事前評価',reason:findings.length?findings.map(f=>f.detail).join(' '):'盤面から独立計算した結果と設定正解が一致。検査範囲内の候補は同じ選択肢に到達。',limitations:broadNote});
}
const report={version:'0.9.0',createdDateJST:'2026-12-03',assessmentType:'AI事前評価・Human Review最終承認ではない',humanReviewModified:false,historyEvidence:{catalog:'review-catalog-v072.js FIXED_IDS',priorAudit:'QUESTION-AUDIT-v0.5.1.md',nativeChromeReadOnlyOrigins:['http://127.0.0.1:8043','http://localhost:8043'],storedReviewPresent:false,otherOrigins:'未確認。普段の保存URLについて利用者へ照会中。承認なしと断定しない。',approvedItemsIncluded:0},scope:{flags:'45°単位の回転・左右/上下反転の周期1〜3（各位相2観測以上）と図形周期2〜3',numeric:'増分周期1〜3（各位相2観測以上）、増分の等差変化、移動の循環あり/なし',sets:'OR/AND/XOR、片側の0/90/180/270°先行回転、結果の同角回転、右循環0/1/2、中央段抽出、回転/移動順2種類。最小操作数とより複雑な候補を分離'},sourceHashes:Object.fromEntries(['questions.js','questions-extra.js','questions-v02.js','questions-v03.js','shapes.js','explanations.js','insights-content.js'].map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')])),checks,rows};
fs.writeFileSync(dir+'/assessment.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({checks,verdicts:rows.map(r=>({id:r.id,answer:r.configuredAnswerNumber,verdict:r.aiVerdict,candidates:r.hypotheses.length,different:r.hypotheses.filter(h=>h.choiceIds.some(c=>c!==r.configuredAnswerId)).length,findings:r.findings.map(x=>x.detail)}))},null,2));
