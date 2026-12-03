/* Presentation only. Replays the three frozen gen-3 distractor recipes; never edits a snapshot. */
window.LabCompoundCExplanations=(()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cells=a=>[...new Set(a)].sort((a,b)=>a-b),same=(a,b)=>JSON.stringify(cells(a))===JSON.stringify(cells(b));
  const numbers=a=>a.length?a.map(i=>i+1).join('・'):'なし';
  const label=operation=>{const o=window.LabShapes.operationLabel(operation);return `${o.symbol} ${o.code}（${o.name}）`;};
  const shape=(q,a)=>({kind:'gen-overlay',cells:cells(a),mark:q.parameters.mark});
  const tile=(s,text)=>`<div class="comparison-tile">${window.LabShapes.svg(s)}<span>${esc(text)}</span></div>`;
  const angle=d=>`${d<0?'反時計回り':'時計回り'}${Math.abs(d)}°`;
  function layoutRotation(q){
    const s=q.board[0],degrees=q.parameters.rotation,target=shape(q,window.LabGenerator.transforms.rotateCells(s.cells,degrees));
    // Orbit cell centres only. Counter-rotate each mark about its own centre, keeping its outline upright.
    const original=window.LabShapes.svg(s,'rotation-sample rotation-whole');
    const motion=window.LabShapes.svg(s,'layout-rotation-sample').replace(/(<g class="inner marks"[^>]*>)([\s\S]*?)(<\/g>)/,(_,open,marks,close)=>{
      const nodes=marks.match(/<(?:rect|path|circle)\b[^>]*\/>/g)||[];
      const upright=nodes.map((node,index)=>{const cell=s.cells[index],x=22.5+(cell%3)*27.5,y=22.5+Math.floor(cell/3)*27.5;return `<g transform="translate(${x} ${y})" data-orbit-cell="${cell}"><g class="layout-upright"><g transform="translate(${-x} ${-y})">${node}</g></g></g>`;}).join('');
      return open+`<g class="layout-orbit">${upright}</g>`+close;
    });
    const note=s.mark==='triangle'?'回転するのは印の配置です。三角形の向きは変えず、ずっと上向きです。':'回転するのは印の配置です。印自体の向きは変えません。';
    return window.LabExplanations.rotationDemo(s,target,degrees).replace(original,motion).replace('class="demo rotation-trace"','class="demo rotation-trace layout-rotation"').replace('--rotation-turn:',`--layout-counter-turn:${-degrees}deg;--rotation-turn:`)+`<p class="layout-rotation-note">${note}</p>`;
  }
  function analyze(q){
    const invalid=reason=>({valid:false,reason,cards:[],unresolved:(q?.choices||[]).filter(c=>c.id!==q.correctChoiceId).map(c=>c.id)});
    if(q?.generatorVersion!=='gen-3'||q.parameters?.group!=='compound-c')return invalid('対応する誤答生成レシピを確認できません。');
    const p=q.parameters,R=window.LabGenerator.transforms.rotateCells,O=window.LabGenerator.transforms.overlayCells,a=q.board?.[6]?.cells,b=q.board?.[7]?.cells;
    if(!Array.isArray(a)||!Array.isArray(b)||!['or','and','xor'].includes(p.operation)||![90,-90,180].includes(p.rotation)||p.transformOrder?.join(',')!=='rotate-left,overlay-with-center')return invalid('入力・演算・適用順の再現情報が不正です。');
    const correct=O(R(a,p.rotation),b,p.operation),answer=q.choices.find(c=>c.id===q.correctChoiceId);
    if(!answer||!same(correct,answer.shape.cells)||!same(p.pairs?.[2]?.a||[],a)||!same(p.pairs?.[2]?.b||[],b)||!same(p.pairs?.[2]?.result||[],correct))return invalid('正解または元入力と計算結果が一致しません。');
    // Exactly the recipes in generator-v071.js compoundC(), not guessed from feedback text.
    const recipes=[
      {id:'no-rotation',title:'回転を省いている',text:`${label(p.operation)}の選び方は合っています。入力1を回転せず、そのまま重ねています。`,source:a,prepared:a,other:b,sourceNumber:1,otherNumber:2,rotation:0,operation:p.operation},
      {id:'other-operation',title:'重ね合わせの演算を取り違えている',text:`入力1の回転は合っています。${label(p.operation)}ではなく、${label(p.operation==='or'?'xor':'or')}を使っています。`,source:a,prepared:R(a,p.rotation),other:b,sourceNumber:1,otherNumber:2,rotation:p.rotation,operation:p.operation==='or'?'xor':'or'},
      {id:'wrong-target',title:'回転する入力を取り違えている',text:`${label(p.operation)}の選び方は合っています。入力1ではなく入力2を回転し、入力1と重ねています。`,source:b,prepared:R(b,p.rotation),other:a,sourceNumber:2,otherNumber:1,rotation:p.rotation,operation:p.operation}
    ].map(r=>({...r,result:O(r.prepared,r.other,r.operation)}));
    const cards=[],unresolved=[];
    for(const [index,c] of q.choices.entries()){
      if(c.id===q.correctChoiceId)continue;const matches=recipes.filter(r=>same(r.result,c.shape.cells));
      if(matches.length!==1||c.shape.kind!=='gen-overlay'||c.shape.mark!==p.mark){unresolved.push(c.id);continue;}
      const r=matches[0],extra=cells(c.shape.cells.filter(i=>!correct.includes(i))),missing=cells(correct.filter(i=>!c.shape.cells.includes(i)));
      cards.push({...r,choiceId:c.id,choiceNumber:index+1,feedback:c.feedback,extra,missing,difference:cells([...extra,...missing]),recipeSource:`gen-3/compoundC/${r.id}`});
    }
    return {valid:unresolved.length===0&&cards.length===3,reason:unresolved.length?'一部の誤答手順を選択肢と照合できません。':'3つの生成元レシピと選択肢が一致しました。',cards,unresolved,correct,correctChoiceId:q.correctChoiceId,correctChoiceNumber:q.choices.findIndex(c=>c.id===q.correctChoiceId)+1};
  }
  function equation(q,left,right,result,operation,leftCaption,rightCaption){
    const op=window.LabShapes.operationLabel(operation);
    return `<div class="set-explanation" data-set-operation="${operation}" data-result-cells="${cells(result)}"><p class="set-operation-label">${label(operation)}</p><div class="comparison-equation">${tile(shape(q,left),leftCaption)}<b class="set-operator" aria-label="${op.code}、${op.name}">${op.symbol}</b>${tile(shape(q,right),rightCaption)}<b>＝</b>${tile(shape(q,result),'この手順の結果')}</div></div>`;
  }
  function differenceSvg(q,card){
    const annotations=[...card.extra.map(i=>({i,type:'extra',sign:'＋'})),...card.missing.map(i=>({i,type:'missing',sign:'−'}))].map(({i,type,sign})=>{const x=9+(i%3)*27.33,y=9+Math.floor(i/3)*27.33;return `<g class="difference-${type}" data-diff="${type}" data-cell="${i}"><rect x="${x+1}" y="${y+1}" width="25.3" height="25.3" fill="none" stroke="currentColor" stroke-width="2" ${type==='missing'?'stroke-dasharray="3 2"':''}/><rect x="${x+1}" y="${y+1}" width="10" height="10" fill="#fffef9"/><text x="${x+6}" y="${y+9}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">${sign}</text></g>`;}).join('');
    return window.LabShapes.svg(shape(q,card.result)).replace('</svg>',`<g class="comparison-differences">${annotations}</g></svg>`);
  }
  function comparison(q){
    const audit=analyze(q),cards=audit.cards.map(card=>`<article class="compound-error-card" data-choice-id="${esc(card.choiceId)}" data-choice-number="${card.choiceNumber}" data-recipe-id="${card.id}" data-extra-cells="${card.extra}" data-missing-cells="${card.missing}" data-difference-cells="${card.difference}"><h4>選択肢${card.choiceNumber}：${card.title}</h4><p>${card.text}</p><p class="comparison-operation">1. 入力${card.sourceNumber}を${card.rotation?angle(card.rotation)+'回す':'回転せずに使う'}</p><div class="comparison-transform">${tile(shape(q,card.source),`元の入力${card.sourceNumber}`)}<span>${card.rotation?(card.rotation<0?'↺':'↻'):'→'}<br>${card.rotation?angle(card.rotation):'回転なし'}</span>${tile(shape(q,card.prepared),card.rotation?`入力${card.sourceNumber}の回転後`:'そのまま')}</div><p class="comparison-operation">2. ${label(card.operation)}で重ねる</p>${equation(q,card.prepared,card.other,card.result,card.operation,`入力${card.sourceNumber}${card.rotation?'の回転後':'そのまま'}`,`入力${card.otherNumber}そのまま`)}<h5>正解との差を確認</h5><div class="comparison-results"><div class="comparison-tile">${differenceSvg(q,card)}<span>誤答：選択肢${card.choiceNumber}</span></div>${tile(shape(q,audit.correct),`正解：選択肢${audit.correctChoiceNumber}`)}</div><p class="difference-legend">誤答側の実線枠・＋は余分、破線枠・−は不足。</p><p class="difference-cell-list">余分なセル：${numbers(card.extra)}。不足するセル：${numbers(card.missing)}。</p></article>`).join('');
    const unresolved=audit.unresolved.length?`<p class="comparison-unresolved" role="status">要検証：${esc(audit.reason)} 対象の選択肢ID：${audit.unresolved.map(esc).join('・')}。一致しない操作理由は表示していません。</p>`:'';
    return `<section class="compound-comparison"><h4>STEP 6：誤った手順を選択肢と比較</h4><p>下の行の入力を使用。セル番号は左上から右へ1〜9です。</p>${cards}${unresolved}</section>`;
  }
  function renderStep(q,step){
    const p=q.parameters,R=window.LabGenerator.transforms.rotateCells,O=window.LabGenerator.transforms.overlayCells;
    if(step===5)return comparison(q);
    if(step===6){const a=analyze(q);if(!a.valid)return `<p class="comparison-unresolved">要検証：${esc(a.reason)}</p>`;return `<section class="compound-final" data-correct-choice-number="${a.correctChoiceNumber}" data-correct-cells="${a.correct}"><h4>正解は選択肢${a.correctChoiceNumber}</h4>${tile(shape(q,a.correct),'2つの規則を満たす結果')}<ol><li>入力1を${angle(p.rotation)}回転する。</li><li>回転後の入力1と入力2に${label(p.operation)}を適用する。</li></ol><p>残るセル：${numbers(a.correct)}。</p></section>`;}
    if(step===0)return `<div class="generator-demo integration-demo">${window.LabShapes.svg(q.board[0])}<span>左の入力1に注目</span></div>`;
    if(step===1)return layoutRotation(q);
    const row=step===3?1:step>=4?2:0,left=q.board[row*3].cells,right=q.board[row*3+1].cells,rotated=R(left,p.rotation),result=O(rotated,right,p.operation);
    return `<div class="compound-c-apply" data-example-row="${row+1}"><p>入力1を${angle(p.rotation)}回転 → ${label(p.operation)}</p>${equation(q,rotated,right,result,p.operation,'入力1の回転後','入力2そのまま')}</div>`;
  }
  return {analyze,comparison,renderStep};
})();
