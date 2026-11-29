const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
global.window=global;
require('./generator.js');
const legacy=window.LabGenerator;
require('./generator-v07.js');
require('./generator-storage.js');
const G=window.LabGenerator,S=window.LabGeneratorStorage;
let assertions=0;
const ok=(value,message)=>{assertions++;assert(value,message);};
const equal=(a,b,message)=>{assertions++;assert.deepEqual(a,b,message);};
const clone=value=>JSON.parse(JSON.stringify(value));
const report={generatorVersion:G.generatorVersion,groups:{},normalRejectedCandidates:{},injectedInvalid:[],sets:{},storage:{}};

for(const group of ['rotation','count','movement','reflection','overlay']){
  const started=performance.now(),visual=new Set(),reasoning=new Set(),rules=new Set(),ids=new Set(),answerPositions=new Set();
  let failed=0,discarded=0;
  for(let i=0;i<1000;i++){
    let q;
    try{q=G.generate(group,`v07-quality-${group}-${i}`);}catch(error){failed++;continue;}
    const validation=G.validate(q);
    ok(validation.valid,`${group} ${i}: ${validation.errors.join(',')}`);
    equal(q.board.length,9,'3x3 board');equal(q.board[8],null,'bottom-right blank');equal(q.choices.length,4,'four choices');
    equal(new Set(q.choices.map(c=>G.shapeSig(c.shape))).size,4,'unique choices');equal(q.choices.filter(c=>c.id===q.correctChoiceId).length,1,'one correct choice');
    equal(q.hints.length,2,'two hints');equal(q.explanationSteps.length,5,'five explanation steps');
    ok(q.hints.every(h=>!/(選択肢|正解|右下は)/.test(h.text)),'hint does not reveal answer');
    ok(q.choices.filter(c=>c.id!==q.correctChoiceId).every(c=>c.feedback),'distractor feedback');
    equal(q.explanationSteps.at(-1).answerSignature,G.shapeSig(q.choices.find(c=>c.id===q.correctChoiceId).shape),'explanation and answer');
    const reproduced=G.reproduce(q);equal(reproduced.board,q.board,'board reproduction');equal(reproduced.choices,q.choices,'choice reproduction');equal(reproduced.correctChoiceId,q.correctChoiceId,'answer reproduction');
    if(group==='movement'){
      ok([3,4].includes(q.parameters.size),'movement grid size');ok(q.board.filter(Boolean).concat(q.choices.map(c=>c.shape)).every(s=>s.position>=0&&s.position<s.size*s.size),'movement bounds');
    }
    if(group==='reflection')ok(q.parameters.asymmetric&&q.parameters.rotationDistinct,'reflection distinguishability');
    if(group==='overlay'){
      for(const pair of q.parameters.pairs){
        const results=['or','and','xor'].map(op=>G.transforms.overlayCells(pair.a,pair.b,op).join('.'));
        equal(new Set(results).size,3,'OR AND XOR distinguishable');ok(results.every(Boolean),'nonempty overlay results');
      }
    }
    for(const item of q.validation?.discarded||[]){discarded++;for(const cause of item.causes)report.normalRejectedCandidates[cause]=(report.normalRejectedCandidates[cause]||0)+1;}
    visual.add(G.visualSignature(q));reasoning.add(G.reasoningSignature(q));rules.add(q.ruleId);ids.add(q.generatedQuestionId);answerPositions.add(q.choices.findIndex(c=>c.id===q.correctChoiceId));
  }
  equal(failed,0,`${group} generation failures`);equal(ids.size,1000,`${group} IDs unique`);equal(answerPositions.size,4,`${group} answer positions`);
  ok(visual.size>=group==='overlay'?900:700,`${group} visual diversity`);ok(reasoning.size>=group==='movement'?10:group==='reflection'?4:group==='overlay'?3:4,`${group} reasoning diversity`);
  report.groups[group]={generated:1000,failed,successRate:1-failed/1000,discardedCandidates:discarded,visualSignatures:visual.size,reasoningSignatures:reasoning.size,ruleIds:[...rules].sort(),answerPositions:[...answerPositions].sort(),durationMs:Number((performance.now()-started).toFixed(2))};
}

const invalidCases=[];
function reject(name,question,pattern){
  const result=G.validate(question);ok(!result.valid,`${name} rejected`);ok(result.errors.some(e=>pattern.test(e)),`${name} reason: ${result.errors.join(' / ')}`);invalidCases.push({name,detected:true,reasons:result.errors});
}
{
  const q=clone(G.generate('movement','invalid-duplicate'));q.choices[1].shape=clone(q.choices[0].shape);reject('選択肢の重複',q,/重複/);
}
{
  const q=clone(G.generate('reflection','invalid-symmetric'));q.parameters.asymmetric=false;reject('対称図形の反転曖昧さ',q,/対称図形/);
}
{
  const q=clone(G.generate('reflection','invalid-rotation'));q.parameters.rotationDistinct=false;reject('回転と反転の曖昧さ',q,/回転だけ/);
}
{
  const q=clone(G.generate('movement','invalid-range'));q.parameters.starts[0]=99;reject('範囲外への移動',q,/範囲外/);
}
{
  const q=clone(G.generate('overlay','invalid-explanation'));q.explanationSteps.at(-1).answerSignature='wrong';reject('解説と正解の不一致',q,/解説と正解/);
}
{
  const q=clone(G.generate('overlay','invalid-operation'));q.parameters.pairs[0]={a:[0,1],b:[0,1],common:[0,1],aOnly:[],bOnly:[]};reject('上2行で演算を区別不能',q,/区別できない/);
}
{
  const q=clone(G.generate('overlay','invalid-answer'));q.correctChoiceId=q.choices.find(c=>c.id!==q.correctChoiceId).id;reject('別規則の結果を正解化',q,/正解が規則計算/);
}
report.injectedInvalid=invalidCases;

for(const mode of ['rotation','count','movement','reflection','overlay','mixed']){
  const started=performance.now();
  for(let i=0;i<60;i++){
    const set=G.generateSet(mode,`v07-set-${mode}-${i}`);equal(set.questions.length,8,'set size');
    equal(new Set(set.questions.map(q=>q.generatedQuestionId)).size,8,'set IDs unique');equal(new Set(set.questions.map(q=>G.visualSignature(q))).size,8,'set visual duplicates');
    const counts=set.questions.reduce((a,q)=>(a[q.parameters.group]=(a[q.parameters.group]||0)+1,a),{});
    if(mode==='mixed')for(const group of ['rotation','count','movement','reflection','overlay']){ok(counts[group]>=1,'mixed includes every group');ok(counts[group]<=2,'mixed group max 2');}
    else equal(counts[mode],8,'single group only');
    const reproduced=G.generateSet(mode,`v07-set-${mode}-${i}`);equal(reproduced.questions,set.questions,'set reproduction');
  }
  report.sets[mode]={sets:60,questions:480,durationMs:Number((performance.now()-started).toFixed(2))};
}

const memory=initial=>{let raw=initial||null;return{getItem:()=>raw,setItem:(key,value)=>{raw=value;},raw:()=>raw};};
let now=1000;const generated=memory(),store=S.create(generated,()=>new Date(now++));
const legacySet=legacy.generateSet('mixed','legacy-snapshot');legacySet.createdAt=900;generated.setItem(S.KEY,JSON.stringify({version:1,sets:[legacySet],activeSetId:legacySet.id}));
const legacyStore=S.create(generated,()=>new Date(now++));equal(legacyStore.active().questions,legacySet.questions,'gen-1 snapshot compatibility');
const v2=legacyStore.begin('mixed','v2-snapshot');equal(v2.questions.length,8,'gen-2 snapshot created');
const v2Question=v2.questions.find(q=>q.generatorVersion==='gen-2');legacyStore.hint(v2Question.generatedQuestionId);const answer=legacyStore.answer(v2Question.generatedQuestionId,v2Question.correctChoiceId);ok(answer.correct&&answer.generatorVersion==='gen-2','gen-2 answer saved separately');
const restored=S.create(generated,()=>new Date(now++));equal(restored.active().questions,v2.questions,'gen-2 snapshot reload');equal(restored.active().answers[v2Question.generatedQuestionId],answer,'gen-2 answer reload');
const broken=clone(v2);broken.questions[0].parameters.group='unknown';const brokenMemory=memory(JSON.stringify({version:1,sets:[broken],activeSetId:broken.id}));const recovered=S.create(brokenMemory);ok(recovered.recovered&&recovered.data.sets.length===0,'invalid saved parameters recovered safely');
invalidCases.push({name:'保存データ内の不正な生成パラメータ',detected:true,reasons:['不正セットを破棄して空の安全な状態へ復旧']});
report.injectedInvalid=invalidCases;
report.storage={key:S.KEY,schema:1,maxSets:S.MAX_SETS,legacyGen1Restored:true,gen2Restored:true,invalidParametersRejected:true};

const summary=`V07 GENERATOR PASS: ${assertions} assertions; 5,000 patterns; 360 sets / 2,880 set questions; ${invalidCases.length} injected invalid cases rejected`;
console.log(summary);console.log(JSON.stringify(report,null,2));
module.exports=report;
