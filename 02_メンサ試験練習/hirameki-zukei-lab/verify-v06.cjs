const assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
global.window=global.window||{};
require('./generator.js');require('./generator-storage.js');
const G=window.LabGenerator,S=window.LabGeneratorStorage;
let assertions=0;const ok=(value,message)=>{assertions++;assert(value,message);};
const equal=(a,b,message)=>{assertions++;assert.deepEqual(a,b,message);};
const report={generatorVersion:G.generatorVersion,groups:{},invalidCandidates:{},sets:{},storage:{}};
for(const group of ['rotation','count']){
  const started=performance.now(),fingerprints=new Set(),ids=new Set(),ruleIds=new Set(),axes=new Set(),visuals=new Set(),choiceOrders=new Set();let failed=0,discarded=0;
  for(let i=0;i<1000;i++){
    let q;try{q=G.generate(group,`quality-${group}-${i}`);}catch(error){failed++;continue;}
    const validation=G.validate(q);ok(validation.valid,`${group} ${i}: ${validation.errors.join(',')}`);
    ok(['generatorVersion','ruleId','seed','generatedQuestionId','parameters','board','choices','correctChoiceId','hints','explanationSteps'].every(key=>Object.hasOwn(q,key)),'required generated fields');
    ok(q.generatedQuestionId.startsWith('G-gen-1-')&&!/^Q\d+$/.test(q.generatedQuestionId),'ID namespace');
    equal(q.board.length,9,'3x3');equal(q.board.filter(x=>x===null).length,1,'one blank');equal(q.board[8],null,'bottom-right blank');
    equal(q.choices.length,4,'four choices');equal(new Set(q.choices.map(c=>G.shapeSig(c.shape))).size,4,'unique choices');
    equal(q.choices.filter(c=>c.id===q.correctChoiceId).length,1,'one answer ID');equal(q.hints.length,2,'two hints');equal(q.explanationSteps.length,5,'five explanation steps');
    ok(q.hints.every(h=>!/(選択肢|正解|右下は)/.test(h.text)),'hint does not reveal answer');
    ok(q.choices.filter(c=>c.id!==q.correctChoiceId).every(c=>c.feedback),'distractor feedback');
    equal(q.explanationSteps.at(-1).answerSignature,G.shapeSig(q.choices.find(c=>c.id===q.correctChoiceId).shape),'explanation result');
    const reproduced=G.reproduce(q);equal(reproduced.board,q.board,'board reproduction');equal(reproduced.choices,q.choices,'choice reproduction');equal(reproduced.correctChoiceId,q.correctChoiceId,'answer reproduction');
    if(group==='count')ok(q.board.filter(Boolean).concat(q.choices.map(c=>c.shape)).every(s=>s.count>=1&&s.count<=8),'count bounds');
    if(group==='rotation')ok(q.board.filter(Boolean).concat(q.choices.map(c=>c.shape)).every(s=>['triangle','notched-ring','polygon'].includes(s.figure)&&[0,90,180,270].includes(s.direction)),'asymmetric rotation states');
    q.validation.discarded.forEach(item=>item.causes.forEach(cause=>report.invalidCandidates[cause]=(report.invalidCandidates[cause]||0)+1));discarded+=q.validation.discarded.length;
    const fp=JSON.stringify({rule:q.ruleId,parameters:q.parameters,board:q.board,choices:q.choices});fingerprints.add(fp);ids.add(q.generatedQuestionId);ruleIds.add(q.ruleId);axes.add(q.parameters.axis);visuals.add(group==='rotation'?`${q.parameters.figure}:${q.parameters.landmark}`:`${q.parameters.mark}:${q.parameters.layout}`);choiceOrders.add(q.choices.findIndex(c=>c.id===q.correctChoiceId));
  }
  const durationMs=performance.now()-started;
  equal(failed,0,`${group} final failures`);equal(ids.size,1000,`${group} generated IDs unique`);ok(fingerprints.size>=950,`${group} diversity`);equal(axes.size,2,'both axes');equal(choiceOrders.size,4,'answer positions');equal(ruleIds.size,group==='rotation'?3:4,'all rules');ok(visuals.size>=9,'visual combinations');
  report.groups[group]={generated:1000,failed,failureRate:failed/1000,discardedCandidates:discarded,uniquePatterns:fingerprints.size,ruleIds:[...ruleIds].sort(),axes:[...axes].sort(),visualVariants:visuals.size,answerPositions:[...choiceOrders].sort(),durationMs:Number(durationMs.toFixed(2)),averageMs:Number((durationMs/1000).toFixed(4))};
}
for(const mode of ['rotation','count','mixed']){
  const started=performance.now();let sets=0;
  for(let i=0;i<100;i++){
    const set=G.generateSet(mode,`set-quality-${mode}-${i}`);sets++;equal(set.questions.length,8,'set size');equal(new Set(set.questions.map(q=>q.generatedQuestionId)).size,8,'set IDs unique');equal(new Set(set.questions.map(q=>JSON.stringify({r:q.ruleId,p:q.parameters,b:q.board,c:q.choices}))).size,8,'set puzzle unique');
    const counts=set.questions.reduce((a,q)=>(a[q.parameters.group]++,a),{rotation:0,count:0});if(mode==='mixed')equal(counts,{rotation:4,count:4},'mixed 4+4');else equal(counts[mode],8,'single group set');
  }
  report.sets[mode]={sets,questions:sets*8,durationMs:Number((performance.now()-started).toFixed(2))};
}
const memory=()=>{let raw=null;return{getItem:()=>raw,setItem:(key,value)=>{raw=value;},raw:()=>raw};};
const formal=memory(),generated=memory(),formalBefore=JSON.stringify({version:5,records:{Q02:{first:{correct:true}}}});formal.setItem('x',formalBefore);
let clock=1000;const store=S.create(generated,()=>new Date(clock++));
for(let i=0;i<7;i++)store.begin(i%3===0?'rotation':i%3===1?'count':'mixed',`saved-${i}`);
equal(store.data.sets.length,6,'storage cap');ok(generated.raw().length<350000,'bounded storage size');equal(formal.raw(),formalBefore,'formal storage untouched');
const active=store.active(),q=active.questions[0];store.hint(q.generatedQuestionId);const answer=store.answer(q.generatedQuestionId,q.correctChoiceId);ok(answer.correct&&answer.hints===1&&answer.generatorVersion===G.generatorVersion,'independent generated answer');ok(Number.isFinite(answer.answeredAt),'answer timestamp');
const restored=S.create(generated,()=>new Date(clock++));equal(restored.active().questions,active.questions,'snapshot survives algorithm-independent reload');equal(restored.active().answers[q.generatedQuestionId],answer,'answer reload');
const shared=memory(),first=S.create(shared),stale=S.create(shared);first.begin('rotation','tab-a');const staleSave=stale.begin('count','tab-b');equal(staleSave.id.startsWith('GS-'),true,'stale model remains usable in memory');equal(JSON.parse(shared.raw()).sets.length,1,'stale write rejected');
const corrupt={getItem:()=>'{bad',setItem:()=>{}};const recovered=S.create(corrupt);ok(recovered.recovered,'corrupt generated data recovered');
report.storage={key:S.KEY,schema:1,maxSets:S.MAX_SETS,serializedBytes:generated.raw().length,formalKeyUntouched:true,staleWriterRejected:true,corruptRecovery:true};
console.log(`V06 GENERATOR PASS: ${assertions} assertions; 1,000 rotation + 1,000 count patterns; 300 sets / 2,400 set questions`);
console.log(JSON.stringify(report,null,2));
module.exports=report;
