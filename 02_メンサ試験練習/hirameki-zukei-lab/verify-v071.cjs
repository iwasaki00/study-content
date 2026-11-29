const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
global.window=global;
const v07=require('./verify-v07.cjs');
const gen2=window.LabGenerator;
require('./generator-v071.js');
const G=window.LabGenerator,S=window.LabGeneratorStorage;
let assertions=0;
const ok=(value,message)=>{assertions++;assert(value,message);};
const equal=(a,b,message)=>{assertions++;assert.deepEqual(a,b,message);};
const clone=value=>JSON.parse(JSON.stringify(value));
const report={generatorVersion:G.generatorVersion,existingRegression:v07.groups,groups:{},rejections:{},injected:[],sets:{},storage:{}};

function oracleA(q){const p=q.parameters,step=s=>({angle:(s.angle+p.rotation+360)%360,count:s.count+p.countDelta}),values=Array(9);if(p.axis==='horizontal')for(let r=0;r<3;r++){values[r*3]=p.starts[r];values[r*3+1]=step(values[r*3]);values[r*3+2]=step(values[r*3+1]);}else for(let c=0;c<3;c++){values[c]=p.starts[c];values[c+3]=step(values[c]);values[c+6]=step(values[c+3]);}return values;}
function oracleMove(position,size,direction,amount,wrap){const d={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[direction],x=position%size,y=Math.floor(position/size),nx=x+d[0]*amount,ny=y+d[1]*amount;if(wrap)return ((ny%size+size)%size)*size+((nx%size+size)%size);return nx<0||ny<0||nx>=size||ny>=size?null:ny*size+nx;}
function oracleB(q){const p=q.parameters,reverse={right:'left',left:'right',up:'down',down:'up'},apply=(s,step)=>({position:oracleMove(s.position,p.size,p.pattern==='alternate'&&step===1?reverse[p.direction]:p.direction,p.amount,p.wrap),mirror:s.mirror==='original'?p.mirrorAxis:'original'}),values=Array(9);if(p.axis==='horizontal')for(let r=0;r<3;r++){values[r*3]=p.starts[r];values[r*3+1]=apply(values[r*3],0);values[r*3+2]=apply(values[r*3+1],1);}else for(let c=0;c<3;c++){values[c]=p.starts[c];values[c+3]=apply(values[c],0);values[c+6]=apply(values[c+3],1);}return values;}

for(const group of ['compound-a','compound-b','compound-c']){
  const started=performance.now(),visual=new Set(),reasoning=new Set(),rules=new Set(),answers=new Set(),ids=new Set();let failed=0,discarded=0;
  for(let i=0;i<1000;i++){
    let q;try{q=G.generate(group,`v071-quality-${group}-${i}`);}catch(error){failed++;continue;}
    const v=G.validate(q);ok(v.valid,`${group} ${i}: ${v.errors.join(',')}`);equal(q.generatorVersion,'gen-3','gen3');equal(q.board.length,9,'board');equal(q.board[8],null,'blank');equal(q.choices.length,4,'choices');equal(new Set(q.choices.map(c=>G.shapeSig(c.shape))).size,4,'choice unique');ok(q.explanationSteps.length>=6,'six explanation steps');equal(q.explanationSteps.at(-1).answerSignature,G.shapeSig(q.choices.find(c=>c.id===q.correctChoiceId).shape),'explanation answer');
    const answer=q.choices.find(c=>c.id===q.correctChoiceId).shape;
    if(group==='compound-a'){const values=oracleA(q),expected=values[8];equal([answer.angle,answer.count],[expected.angle,expected.count],'independent A oracle');ok(answer.angle!==(q.parameters.axis==='horizontal'?q.board[7]:q.board[5]).angle,'rotation required');ok(answer.count!==(q.parameters.axis==='horizontal'?q.board[7]:q.board[5]).count,'count required');}
    if(group==='compound-b'){const values=oracleB(q),expected=values[8];equal([answer.position,answer.mirror],[expected.position,expected.mirror],'independent B oracle');ok(answer.position!==(q.parameters.axis==='horizontal'?q.board[7]:q.board[5]).position,'movement required');ok(answer.mirror!==(q.parameters.axis==='horizontal'?q.board[7]:q.board[5]).mirror,'reflection required');}
    if(group==='compound-c'){const p=q.parameters;equal(p.oracleMatches.length,1,'one candidate pair');for(const pair of p.pairs)equal(G.oracle.overlay(G.oracle.rotate(pair.a,p.rotation),pair.b,p.operation),pair.result,'independent C oracle');}
    const reproduced=G.reproduce(q);equal(reproduced.board,q.board,'board reproduce');equal(reproduced.choices,q.choices,'choices reproduce');equal(reproduced.correctChoiceId,q.correctChoiceId,'answer reproduce');
    for(const item of q.validation.discarded){discarded++;for(const cause of item.causes)report.rejections[cause]=(report.rejections[cause]||0)+1;}
    visual.add(q.visualSignature);reasoning.add(q.reasoningSignature);rules.add(q.ruleId);answers.add(q.choices.findIndex(c=>c.id===q.correctChoiceId));ids.add(q.generatedQuestionId);
  }
  equal(failed,0,`${group} generation failure`);equal(ids.size,1000,'unique IDs');equal(answers.size,4,'all answer positions');ok(visual.size>=700,'visual diversity');ok(reasoning.size>=group==='compound-a'?10:group==='compound-b'?10:9,'reasoning diversity');
  report.groups[group]={generated:1000,failed,discardedCandidates:discarded,visualSignatures:visual.size,reasoningSignatures:reasoning.size,ruleIds:[...rules].sort(),answerPositions:[...answers].sort(),durationMs:Number((performance.now()-started).toFixed(2)),status:group==='compound-c'?'EXPERIMENTAL-PASS':'PASS'};
}

function reject(name,q,pattern){const v=G.validate(q);ok(!v.valid,`${name} rejected`);ok(v.errors.some(e=>pattern.test(e)),`${name}: ${v.errors.join('/')}`);report.injected.push({name,reasons:v.errors});}
{const q=clone(G.generate('compound-a','bad-a-duplicate'));q.choices[1].shape=clone(q.choices[0].shape);reject('複合Aの選択肢重複',q,/視覚的に区別/);}
{const q=clone(G.generate('compound-a','bad-a-answer'));q.correctChoiceId=q.choices.find(c=>c.id!==q.correctChoiceId).id;reject('規則Aだけの誤答を正解化',q,/正解が合成計算/);}
{const q=clone(G.generate('compound-b','bad-b-order'));q.parameters.transformOrder=['reflect','move'];reject('移動と反転の順序不明',q,/適用順序/);}
{const q=clone(G.generate('compound-b','bad-b-range'));q.parameters.starts[0].position=99;reject('複合Bの範囲外移動',q,/範囲外/);}
{const q=clone(G.generate('compound-c','bad-c-ambiguous'));q.parameters.pairs[0]={a:[0,4],b:[0,4],result:[0,4]};reject('複合Cの代替規則',q,/一意に判別|別の複合規則/);}
{const q=clone(G.generate('compound-c','bad-c-order'));q.parameters.transformOrder=['overlay-with-center','rotate-left'];reject('回転と重ね合わせの順序逆転',q,/順序が不正/);}
{const q=clone(G.generate('compound-c','bad-c-oracle'));q.parameters.pairs[1].result=[8];reject('独立オラクル不一致',q,/独立オラクル/);}
{const q=clone(G.generate('compound-a','bad-explanation'));q.explanationSteps.at(-1).answerSignature='bad';reject('複合解説と正解の不一致',q,/解説と正解/);}

for(const mode of ['compound','compound-a','compound-b','compound-c']){
  const started=performance.now();for(let i=0;i<75;i++){const set=G.generateSet(mode,`v071-set-${mode}-${i}`);equal(set.questions.length,8,'set size');equal(new Set(set.questions.map(q=>q.generatedQuestionId)).size,8,'set ID unique');equal(new Set(set.questions.map(q=>q.visualSignature)).size,8,'set visual unique');if(mode==='compound'){const counts=set.questions.reduce((a,q)=>(a[q.parameters.group]=(a[q.parameters.group]||0)+1,a),{});equal(counts,{'compound-a':3,'compound-b':3,'compound-c':2},'compound balance');}else ok(set.questions.every(q=>q.parameters.group===mode),'single compound type');equal(G.generateSet(mode,`v071-set-${mode}-${i}`).questions,set.questions,'set reproduction');}report.sets[mode]={sets:75,questions:600,durationMs:Number((performance.now()-started).toFixed(2))};
}

const memory=initial=>{let raw=initial||null;return{getItem:()=>raw,setItem:(key,value)=>{raw=value;},raw:()=>raw};};
const gen1=gen2.generateSet('rotation','compat-gen1'),gen2set=gen2.generateSet('mixed','compat-gen2'),gen3=G.generateSet('compound','compat-gen3');gen1.createdAt=1;gen2set.createdAt=2;gen3.createdAt=3;
const mem=memory(JSON.stringify({version:1,sets:[gen1,gen2set,gen3],activeSetId:gen3.id})),store=S.create(mem,()=>new Date(10));equal(store.data.sets.length,3,'three generations restored');equal(store.data.sets.map(s=>s.generatorVersion),['gen-1','gen-2','gen-3'],'generation versions retained');equal(store.active().questions,gen3.questions,'gen3 snapshot retained');
const q=store.active().questions[0];store.answer(q.generatedQuestionId,q.correctChoiceId);store.explainTo(q.generatedQuestionId,q.explanationSteps.length-1);store.advance();equal(store.active().index,1,'long explanation completion');const restored=S.create(mem);equal(restored.active().index,1,'gen3 resume');
report.storage={key:S.KEY,schema:1,versions:['gen-1','gen-2','gen-3'],maxSets:S.MAX_SETS,resume:true};

const summary=`V071 COMPOUND PASS: ${assertions} assertions; 3,000 compound + 5,000 existing patterns; 300 compound sets; ${report.injected.length} injected invalid cases rejected`;
console.log(summary);console.log(JSON.stringify(report,null,2));module.exports=report;
