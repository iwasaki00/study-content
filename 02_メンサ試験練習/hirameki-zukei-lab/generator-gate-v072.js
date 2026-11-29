/* Excludes Human Review FAILs from new generation only. Saved snapshots and reproduce() remain available. */
window.LabGenerator=(()=>{
  const base=window.LabGenerator,KEY='hirameki-zukei-lab:review:v1';
  function exclusions(){try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');return raw?.version===2&&raw.quarantine?raw.quarantine:{questions:{},rules:{}};}catch{return {questions:{},rules:{}};}}
  const parts=q=>[q.generatedQuestionId,q.generatorVersion,q.seed==null?'':q.seed,q.ruleId];
  const fingerprint=q=>JSON.stringify(parts(q));
  function blocked(q){const x=exclusions();return Boolean(x.questions?.[fingerprint(q)]||x.questions?.[parts(q).join('|')]||x.rules?.[`${q.generatorVersion}|${q.ruleId}`]);}
  const rejected=q=>blocked(q)||(window.LabQualityTriage&&window.LabQualityTriage.gate(q,{validation:base.validate(q)}).verdict==='REJECT');
  function generate(group,seed,overrides={}){for(let retry=0;retry<80;retry++){const candidateSeed=retry?`${seed}~review-${retry}`:seed,q=base.generate(group,candidateSeed,overrides);if(!rejected(q))return q;}throw Error('品質ゲートまたはHuman Reviewで除外されていない候補を生成できませんでした。');}
  function generateSet(mode,seed){for(let retry=0;retry<40;retry++){const candidateSeed=retry?`${seed}~review-set-${retry}`:seed,set=base.generateSet(mode,candidateSeed);if(set.questions.every(q=>!rejected(q)))return set;}throw Error('品質ゲートまたはHuman Reviewの除外条件により8問セットを生成できませんでした。');}
  return {...base,generate,generateSet,reviewGate:Object.freeze({key:KEY,blocked,exclusions}),reproduce:base.reproduce};
})();
