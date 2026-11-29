/* Evidence-based triage layered over the frozen v0.7.2 audit. No human approvals. */
window.LabQualityTriage=(()=>{
  const names={A:'同じ正解への代替規則',B:'別の選択肢への代替規則',C:'規則を区別する情報不足',D:'検査上の過剰検出',E:'自動判定困難',NONE:'検査範囲内で候補なし'};
  function classify(q){
    let audit;try{audit=window.LabGeneratorAudit.audit(q);}catch(error){return {category:'E',reason:'検査不能: '+error.message,candidates:[],audit:null};}
    const excludedCandidates=(audit.candidates||[]).filter(c=>c.predicted===null||c.predicted?.position===null),candidates=(audit.candidates||[]).filter(c=>!excludedCandidates.includes(c)),wrong=candidates.filter(c=>c.choiceIds.some(id=>id!==q.correctChoiceId)),outside=candidates.filter(c=>!c.choiceIds.length),matched=candidates.filter(c=>c.choiceIds.includes(q.correctChoiceId));
    let category='NONE',reason='限定した候補規則の範囲で代替候補なし。';
    if(audit.classification==='検査不能・要Human Review'){category='E';reason='対応する独立検査モデルがありません。';}
    else if(wrong.length){category='B';reason='既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。';}
    else if(outside.length){category='C';reason='既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。';}
    else if(excludedCandidates.length){category='D';reason='旧検査が空欄で盤外へ出る非循環移動を候補に含めていました。盤外予測を除外。残る同一正解への別表現は候補欄を参照。';}
    else if(candidates.length>1&&matched.length===candidates.length){category='A';reason='検出したすべての候補が正解IDに一致します。意図した手順の学習適性は人の確認待ち。';}
    else if(audit.flags.length&&audit.flags.every(f=>f.code==='partial-choice')){category='D';reason='候補規則は1つ。特徴1つで4択が絞れるという選択肢上の弱さを、旧検査が代替規則として数えていました。学習適性の確認は必要です。';}
    else if(audit.flags.length){category='E';reason='構造上の警告がありますがA〜Dを確定する根拠が不足しています。';}
    return {category,name:names[category],reason,candidates,excludedCandidates,wrongChoiceIds:[...new Set(wrong.flatMap(c=>c.choiceIds.filter(id=>id!==q.correctChoiceId)))],audit,priority:category==='B'?0:category==='C'?1:q.parameters?.group==='compound-c'?2:q.source==='fixed'?3:4};
  }
  function gate(q,{blocked=null,validation=null}={}){
    if(!q||typeof q!=='object')return {policyVersion:'quality-1',verdict:'REJECT',reasons:['問題データの形式が不正'],triage:classify(q),experimentalEligible:false,formalEligible:false};
    const triage=classify(q),reasons=[];let v=validation;try{v=v||window.LabGenerator.validate(q);}catch(e){v={valid:false,errors:[e.message]};}
    if(!Array.isArray(q.choices)||q.choices.length!==4||new Set(q.choices.map(c=>c?.id)).size!==4||q.choices.some(c=>typeof c?.id!=='string'||!c.id)||q.choices.filter(c=>c.id===q.correctChoiceId).length!==1)reasons.push('選択肢ID・正解参照が不正');
    if(!Array.isArray(q.board)||q.board.length!==9||q.board[8]!==null||q.board.slice(0,8).some(s=>!s))reasons.push('盤面形式が不正');
    try{const replay=window.LabGenerator.reproduce(q);if(JSON.stringify(replay.hints)!==JSON.stringify(q.hints)||JSON.stringify(replay.explanationSteps)!==JSON.stringify(q.explanationSteps))reasons.push('seed・規則由来のヒント／解説と不一致');if(replay.generatedQuestionId!==q.generatedQuestionId||replay.ruleId!==q.ruleId||replay.correctChoiceId!==q.correctChoiceId||JSON.stringify(replay.board)!==JSON.stringify(q.board)||JSON.stringify(replay.choices)!==JSON.stringify(q.choices))reasons.push('seed再現のID・盤面・選択肢・正解が不一致');}catch{reasons.push('seed再現情報が不正');}
    if(blocked===null?Boolean(window.LabGenerator.reviewGate?.blocked(q)):blocked)reasons.push('Human Review FAIL／禁止seed・ruleId');
    if(!v?.valid)reasons.push(...(v?.errors||['問題データ不整合']));
    if(['B','C'].includes(triage.category))reasons.push(triage.reason);
    const verdict=reasons.length?'REJECT':['A','D','E'].includes(triage.category)?'REVIEW':'ACCEPT';
    return {policyVersion:'quality-1',verdict,reasons,triage,experimentalEligible:verdict!=='REJECT',formalEligible:false,formalReason:'品質ゲート単独では正式統合を承認しません。別途ルール群・実機確認・設定の条件が必要です。ACCEPTも人のPASSを意味しません。'};
  }
  return {classify,gate,names};
})();
