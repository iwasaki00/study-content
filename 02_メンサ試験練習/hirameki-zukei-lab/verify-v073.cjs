const assert=require('node:assert/strict'),fs=require('node:fs'),{performance}=require('node:perf_hooks');global.window=global;
for(const f of ['questions','questions-extra','questions-v02','questions-v03','generator','generator-v07','generator-v071','generator-audit-v072','quality-triage-v073'])require('./'+f+'.js');
const G=LabGenerator,T=LabQualityTriage,rows=[],summary={version:'0.7.3',total:8000,baselineCandidates:0,classes:{A:0,B:0,C:0,D:0,E:0,NONE:0},gates:{},groups:{},ruleIds:{},reasoningSignatures:{},examples:[]};let checks=0;const ok=(v,m)=>{assert(v,m);checks++;};const start=performance.now();
summary.generatorVersions={};
for(const group of ['rotation','count','movement','reflection','overlay','compound-a','compound-b','compound-c'])for(let i=0;i<1000;i++){
  const seed=group.startsWith('compound-')?`v071-quality-${group}-${i}`:`v07-quality-${group}-${i}`,q=G.generate(group,seed),t=T.classify(q),gate=T.gate(q),baseline=t.audit?.classification==='代替規則候補あり';
  const reasoningSignature=q.reasoningSignature||G.reasoningSignature(q);
  ok(G.validate(q).valid,'legacy valid');ok(JSON.stringify(G.reproduce(q).board)===JSON.stringify(q.board),'reproduce');
  if(baseline)summary.baselineCandidates++;summary.classes[t.category]++;summary.gates[gate.verdict]=(summary.gates[gate.verdict]||0)+1;
  for(const [field,key] of [['generatorVersions',q.generatorVersion],['groups',group],['ruleIds',q.ruleId],['reasoningSignatures',reasoningSignature]]){summary[field][key]??={};summary[field][key][t.category]=(summary[field][key][t.category]||0)+1;}
  const row={id:q.generatedQuestionId,generatorVersion:q.generatorVersion,group,ruleId:q.ruleId,seed,parameters:q.parameters,reasoningSignature,reasoningSignatureSource:q.reasoningSignature?'snapshot':'legacy-helper',baseline,category:t.category,reason:t.reason,candidates:t.candidates,excludedCandidates:t.excludedCandidates,gate:gate.verdict};rows.push(row);
  if(t.category!=='NONE'&&!summary.examples.some(x=>x.category===t.category&&x.group===group))summary.examples.push({...row,question:q});
}
ok(summary.baselineCandidates===2584,'same 2584 baseline');
ok(rows.every(r=>typeof r.reasoningSignature==='string'&&r.reasoningSignature.length>0),'all 8000 have reasoning signatures');
// Deliberate alternative answer: horizontal +1 vs vertical +2 agree on examples only
// is not assumed constructible; overlay OR/AND share example outputs but diverge in last row.
const bad=G.generate('overlay','negative-v073'),mk=cells=>({kind:'gen-overlay',cells,mark:'circle'});bad.board=[mk([0]),mk([0]),mk([0]),mk([1]),mk([1]),mk([1]),mk([0,2]),mk([0]),null];bad.choices=[{id:'a',shape:mk([0,2])},{id:'b',shape:mk([0])},{id:'c',shape:mk([2])},{id:'d',shape:mk([3])}];bad.correctChoiceId='a';
ok(T.classify(bad).category==='B','different answer alternative detected');ok(T.gate(bad).verdict==='REJECT','bad rejected');
const malformed=JSON.parse(JSON.stringify(bad));malformed.choices[1]=malformed.choices[0];ok(T.gate(malformed).verdict==='REJECT','duplicate reject');
const good=G.generate('overlay','accept-v073');ok(T.gate(good).verdict==='ACCEPT','accept');ok(T.gate(good,{blocked:true}).verdict==='REJECT','FAIL reject');
const badIds=JSON.parse(JSON.stringify(good));badIds.choices[1].id=badIds.choices[0].id;ok(T.gate(badIds).verdict==='REJECT','duplicate IDs rejected independently');
const badText=JSON.parse(JSON.stringify(good));badText.explanationSteps[0].text='違う規則';ok(T.gate(badText).verdict==='REJECT','explanation replay mismatch');
const badReplay=JSON.parse(JSON.stringify(good));badReplay.generatedQuestionId='altered-id';ok(T.gate(badReplay).verdict==='REJECT','snapshot replay identity mismatch');
ok(T.gate(null).verdict==='REJECT','malformed input does not crash gate');
ok(T.classify(G.generate('movement','v07-quality-movement-78')).category==='D','out of bounds over-detection');
ok(T.classify(G.generate('compound-c','v071-quality-compound-c-255')).category==='C','unlisted valid alternate result');
ok(T.classify(LabQuestions[0]).category==='E','unsupported question is not guessed');
ok(T.gate(G.generate('rotation','v07-quality-rotation-0')).formalEligible===false,'formal integration disabled');
const legacy=G,rawMap=new Map();global.localStorage={getItem:k=>rawMap.get(k)||null,setItem:(k,v)=>rawMap.set(k,v)};require('./generator-gate-v072.js');const guarded=LabGenerator;
const bRow=rows.find(r=>r.category==='B'),original=legacy.generate(bRow.group,bRow.seed),safe=guarded.generate(bRow.group,bRow.seed);ok(original.generatedQuestionId!==safe.generatedQuestionId,'B replaced for new generation');ok(T.gate(safe).verdict!=='REJECT','replacement meets gate');ok(JSON.stringify(guarded.reproduce(original).choices)===JSON.stringify(original.choices),'old B snapshot reproducible');
for(const mode of ['mixed','compound','compound-c'])for(let i=0;i<20;i++){const set=guarded.generateSet(mode,`v073-set-${mode}-${i}`);ok(set.questions.length===8,'8');ok(new Set(set.questions.map(q=>q.generatedQuestionId)).size===8,'no duplicates');ok(set.questions.every(q=>T.gate(q).verdict!=='REJECT'),'new set gate');}
summary.checks=checks;summary.durationMs=Math.round(performance.now()-start);fs.writeFileSync('TRIAGE-v0.7.3.json',JSON.stringify({summary,rows},null,2)+'\n');fs.writeFileSync('triage-examples-v073.js','window.LabTriageExamples='+JSON.stringify(summary.examples)+';\n');console.log(JSON.stringify({...summary,examples:summary.examples.map(r=>({id:r.id,category:r.category,seed:r.seed}))},null,2));console.log(`V073 PASS: ${checks} checks`);
