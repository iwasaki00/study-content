/* Independent, bounded pre-audit. It finds risks; it does not prove mathematical uniqueness. */
window.LabGeneratorAudit=(()=>{
  const sig=shape=>window.LabGenerator.shapeSig?window.LabGenerator.shapeSig(shape):JSON.stringify(shape);
  const SCOPE=Object.freeze({
    rotation:['90°時計回り','90°反時計回り','180°回転','左右反転','上下反転'],
    count:['±1','±2','変化なし'],movement:['上下左右','1/2マス','循環あり/なし'],
    overlay:['OR','AND','XOR'],compound:['規則Aのみ','規則Bのみ','定義済みの角度・方向・集合演算の組合せ']
  });
  function audit(q){
    const flags=[],choices=q.choices||[],answer=choices.find(c=>c.id===q.correctChoiceId),group=q.parameters?.group||'';
    if(new Set(choices.map(c=>sig(c.shape))).size!==choices.length)flags.push({code:'duplicate-choice',level:'high',text:'同じ見た目の選択肢があります。'});
    if(!answer)flags.push({code:'missing-answer',level:'high',text:'正解IDが選択肢にありません。'});
    if(q.validation?.valid===false)flags.push({code:'generator-validation',level:'high',text:'既存検証器が不整合を検出しています。'});
    if(group==='overlay'||group==='compound-c'){
      const matches=q.parameters?.oracleMatches||q.validation?.oracleMatches;
      if(Array.isArray(matches)&&matches.length!==1)flags.push({code:'overlay-alternative',level:'high',text:`OR／AND／XOR等の候補が${matches.length}通り成立します。`});
    }
    if(group.startsWith?.('compound-')){
      const previous=q.board?.[q.parameters.axis==='horizontal'?7:5];
      if(group==='compound-a'&&answer&&previous&&(answer.shape.angle===previous.angle||answer.shape.count===previous.count))flags.push({code:'partial-rule',level:'high',text:'規則の一部だけで正解候補を絞れる可能性があります。'});
      if(group==='compound-b'&&answer&&previous&&(answer.shape.position===previous.position||answer.shape.mirror===previous.mirror))flags.push({code:'partial-rule',level:'high',text:'移動または反転だけで正解候補を絞れる可能性があります。'});
    }
    const family=group.startsWith?.('compound-')?'compound':group==='overlay'?'overlay':group==='movement'?'movement':group==='count'?'count':'rotation';
    return {status:flags.some(f=>f.level==='high')?'priority':'no-risk-detected',flags,scope:SCOPE[family],disclaimer:'検査範囲内の事前評価です。正解の一意性を数学的に保証しません。'};
  }
  return {audit,SCOPE};
})();
