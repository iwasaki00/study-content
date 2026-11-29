(()=>{
  const {svg,label}=window.LabShapes,questions=[];
  for(let i=0;i<15;i++)questions.push(window.LabGenerator.generate('rotation',`human-review-r-${i+1}`));
  for(let i=0;i<15;i++)questions.push(window.LabGenerator.generate('count',`human-review-c-${i+1}`));
  const board=q=>`<div class="board generator-board">${q.board.map(s=>`<div class="cell ${s?'':'missing'}">${svg(s)}</div>`).join('')}</div>`;
  document.querySelector('#review-summary').innerHTML=`<h3>出力：30問</h3><p>回転15問、個数15問。自動妥当性検証：${questions.filter(q=>q.validation.valid).length} / 30 PASS。Human Review：0 / 30（未確認）。</p>`;
  document.querySelector('#review-grid').innerHTML=questions.map((q,index)=>`<article class="generator-review-card"><span class="eyebrow">REVIEW ${String(index+1).padStart(2,'0')} · ${q.ruleId}</span><h3>${q.prompt}</h3>${board(q)}<div class="choices detail-choices">${q.choices.map((c,i)=>`<div class="choice ${c.id===q.correctChoiceId?'correct':''}" aria-label="選択肢${i+1}、${label(c.shape)}"><span class="choice-number">${i+1}</span>${svg(c.shape)}<span class="choice-state">${c.id===q.correctChoiceId?'✓ 自動計算の正解':''}</span></div>`).join('')}</div><p class="review-meta">ID: ${q.generatedQuestionId}<br>seed: ${q.seed}<br>軸: ${q.parameters.axis} · 試行: ${q.validation.attempts}</p><p><strong>解説最終:</strong> ${q.explanationSteps.at(-1).text}</p><div class="review-checks" aria-label="人による確認欄"><span>□ 正解の一意性</span><span>□ 見やすさ</span><span>□ 規則の自然さ</span><span>□ 解説の納得感</span><strong>判定：未確認</strong></div></article>`).join('');
})();
