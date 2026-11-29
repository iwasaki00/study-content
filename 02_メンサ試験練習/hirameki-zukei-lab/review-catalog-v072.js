/* v0.7.2 Human Review: fixed 16 + generated 90 questions. */
window.LabReviewCatalog=(()=>{
  const FIXED_IDS=['Q08','Q14','Q28','Q30','Q31','Q32','Q41','Q42','Q43','Q46','Q47','Q50','Q57','Q58','Q62','Q64'];
  const clone=value=>JSON.parse(JSON.stringify(value));
  const generated=[];
  for(let i=1;i<=15;i++)generated.push(window.LabGenerator.generate('rotation',`human-review-r-${i}`));
  for(let i=1;i<=15;i++)generated.push(window.LabGenerator.generate('count',`human-review-c-${i}`));
  for(const [group,prefix] of [['movement','m'],['reflection','f'],['overlay','o']])for(let i=1;i<=10;i++)generated.push(window.LabGenerator.generate(group,`v07-human-review-${prefix}-${i}`));
  for(const [group,prefix] of [['compound-a','a'],['compound-b','b'],['compound-c','c']])for(let i=1;i<=10;i++)generated.push(window.LabGenerator.generate(group,`v071-human-review-${prefix}-${i}`));

  function normalizeFixed(q){
    const choices=q.choices.map(c=>({id:c.id,shape:clone(c.shape),feedback:c.feedback||'この選択肢では、すべての規則がそろいません。'}));
    return {
      reviewId:q.id,generatedQuestionId:q.id,generatorVersion:'fixed-64',seed:null,ruleId:q.ruleFamily||'fixed',difficulty:q.difficulty||1,
      category:'fixed',typeLabel:'固定問題',title:q.title,prompt:q.prompt,board:clone(q.board),columns:q.columns||3,choices,
      correctChoiceId:q.answerId,hints:clone(q.hints||[]),explanationSteps:(q.explanations||[]).map((step,index)=>({focus:step.focus||'',text:step.text||`解説 ${index+1}`})),
      parameters:{group:'fixed',category:q.category||'',ruleFamily:q.ruleFamily||''},validation:{valid:true,errors:[]},source:'fixed'
    };
  }
  function normalizeGenerated(q){
    const group=q.parameters?.group||q.ruleId||'';
    const category=q.generatorVersion==='gen-1'?'rotation-count':q.generatorVersion==='gen-2'?'single-v07':'compound';
    return {...clone(q),reviewId:q.generatedQuestionId,category,typeLabel:category==='rotation-count'?'回転・個数':category==='single-v07'?'移動・反転・重ね合わせ':'複合問題',difficulty:q.parameters?.difficulty||null,columns:3,source:'generated',group};
  }
  const fixed=FIXED_IDS.map(id=>window.LabQuestions.find(q=>q.id===id)).filter(Boolean).map(normalizeFixed);
  const items=[...fixed,...generated.map(normalizeGenerated)];
  const ids=items.map(q=>q.reviewId),duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
  if(items.length!==106||duplicates.length)throw new Error(`Review catalog invalid: ${items.length} items, duplicate=${duplicates.join(',')}`);
  const byId=new Map(items.map(q=>[q.reviewId,q]));
  const fingerprint=q=>JSON.stringify([q.reviewId,q.generatorVersion,q.seed==null?'':q.seed,q.ruleId]);
  return Object.freeze({FIXED_IDS:Object.freeze([...FIXED_IDS]),items:Object.freeze(items),byId,get:id=>byId.get(id)||null,fingerprint,clone});
})();
