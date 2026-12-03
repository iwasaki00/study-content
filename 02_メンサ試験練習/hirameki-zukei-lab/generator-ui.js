/* 生成問題ラボの独立UI。正式な学習記録には書き込まない。 */
window.LabGeneratorUI=(()=>{
  function create({app,storage,onMenu,escapeHTML}){
    const store=window.LabGeneratorStorage.create(storage),{svg,label}=window.LabShapes;
    let view='hub',selected=null;
    const modeLabel=mode=>({rotation:'回転',count:'個数',movement:'移動',reflection:'反転',overlay:'重ね合わせ',mixed:'おまかせ',compound:'複合ルール', 'compound-a':'回転＋個数','compound-b':'移動＋反転','compound-c':'回転＋重ね合わせ'}[mode]||'生成問題');
    const groupLabel=group=>({rotation:'回転',count:'個数',movement:'移動',reflection:'反転',overlay:'重ね合わせ','compound-a':'回転＋個数','compound-b':'移動＋反転','compound-c':'回転＋重ね合わせ'}[group]||'規則');
    const focus=()=>{app.querySelector('h2')?.focus({preventScroll:true});scrollTo(0,0);};
    const storageNote=()=>!store.persistent?'<p class="storage-note" role="status">生成問題の進行は保存できません。この画面では続けられます。</p>':store.recovered?'<p class="storage-note" role="status">生成問題の保存データを安全な範囲で復旧しました。</p>':'';
    const complete=set=>set&&set.questions.every(q=>set.answers[q.generatedQuestionId]);
    const board=(q,reveal=false,focusName='')=>`<div class="board generator-board focus-${focusName}" aria-label="生成問題の3×3盤面">${q.board.map((s,i)=>`<div class="cell ${i===8?'missing':''} ${i>=6?'bottom-row':''}">${svg(s||(reveal?q.choices.find(c=>c.id===q.correctChoiceId).shape:null))}</div>`).join('')}</div>`;
    function hub(){
      view='hub';selected=null;const active=store.active(),answered=active?Object.keys(active.answers).length:0;
      app.innerHTML=`<button class="text-button" data-gen="main-menu">最初の画面へ戻る</button><span class="eyebrow">EXPERIMENTAL MODE</span><h2 tabindex="-1">生成問題ラボ</h2><p class="menu-intro">ルールとseedから、その場で新しい問題を作ります。</p>${storageNote()}<p class="generator-warning">生成問題・試験形式の再現ではありません。正式な学習成績には入りません。</p>${active?`<section class="analysis-card"><h3>${complete(active)?'前のセットは完了しています':'進行中のセット'}</h3><p>${modeLabel(active.mode)} · ${answered} / 8問</p><button class="primary restart" data-gen="resume">${complete(active)?'結果を見る':'続きから'}</button></section>`:''}<h3>複合ルール</h3><div class="menu-options generator-modes compound-modes"><button data-gen="start" data-mode="compound"><strong>複合ルール</strong><span>3タイプを分散して8問</span></button><button data-gen="start" data-mode="compound-a"><strong>回転＋個数</strong><span>向きと点を別々に追う</span></button><button data-gen="start" data-mode="compound-b"><strong>移動＋反転</strong><span>位置と形を別々に追う</span></button>${window.LabGenerator.compoundCEnabled?'<button data-gen="start" data-mode="compound-c"><strong>回転＋重ね合わせ</strong><span>実験：回転後にOR・AND・XOR</span></button>':''}</div><h3>単一ルール</h3><div class="menu-options generator-modes"><button data-gen="start" data-mode="mixed"><strong>おまかせ</strong><span>5種類を分散して8問</span></button><button data-gen="start" data-mode="rotation"><strong>回転</strong><span>90°・180°</span></button><button data-gen="start" data-mode="count"><strong>個数</strong><span>1個・2個ずつ増減</span></button><button data-gen="start" data-mode="movement"><strong>移動</strong><span>方向・量・循環</span></button><button data-gen="start" data-mode="reflection"><strong>反転</strong><span>左右・上下・交互</span></button><button data-gen="start" data-mode="overlay"><strong>重ね合わせ</strong><span>OR・AND・XOR</span></button></div><p class="quiet">新しいセットを作ると、進行中セットから移動します。直近6セットまで端末内に保存します。</p><p class="quiet"><a href="./GENERATOR-REVIEW-v0.7.1.html">複合生成30問のHuman Review管理を開く</a></p>`;
      focus();
    }
    function start(mode){
      const active=store.active();
      if(active&&!complete(active)&&!confirm('進行中の生成セットから移動します。新しい8問を生成しますか？'))return;
      try{store.begin(mode,`${Date.now()}-${store.data.sets.length}`);selected=null;render();}catch(error){alert(`セットを生成できませんでした。${error.message}`);hub();}
    }
    function render(){
      const set=store.active();if(!set){hub();return;}if(set.index>=8){results();return;}
      view='question';const q=set.questions[set.index],answer=set.answers[q.generatedQuestionId],chosenId=answer?.choiceId||selected,hintCount=set.hintCounts[q.generatedQuestionId]||0,step=set.explanationSteps[q.generatedQuestionId]||0,e=q.explanationSteps[step];
      app.innerHTML=`<div class="session-nav"><span>生成問題ラボ · ${modeLabel(set.mode)}</span><button class="text-button" data-gen="hub">ラボのメニューへ</button></div>${storageNote()}<p class="generator-warning compact">生成問題・試験形式の再現ではありません</p><div class="progress"><span>進捗 <strong>${set.index+1} / 8</strong></span><span>生成問題</span></div><div class="progress-track" aria-hidden="true"><span style="width:${(set.index+1)/8*100}%"></span></div><div class="question-heading"><span class="eyebrow">${escapeHTML(q.generatedQuestionId)}</span><h2 tabindex="-1">${q.prompt}</h2></div>${board(q,answer&&step>=3,answer?e.focus:hintCount?q.hints[hintCount-1].focus:'')}${!answer&&hintCount?`<p class="hint-note" role="status">ヒント ${hintCount}：${q.hints[hintCount-1].text}</p>`:''}<fieldset class="choices" ${answer?'disabled':''}><legend>図形を1つ選んでください</legend>${q.choices.map((c,i)=>`<button type="button" class="choice ${chosenId===c.id?'selected':''} ${answer&&c.id===q.correctChoiceId?'correct':''}" data-gen-choice="${c.id}" aria-label="選択肢${i+1}、${label(c.shape)}" aria-pressed="${chosenId===c.id}"><span class="choice-number">${i+1}</span>${svg(c.shape)}<span class="choice-state">${answer&&c.id===q.correctChoiceId?'✓ 正解':chosenId===c.id?'✓ あなたの回答':''}</span></button>`).join('')}</fieldset>${answer?explanation(q,answer,step):`<div class="actions"><button class="primary" data-gen="grade" ${selected?'':'disabled'}>答え合わせ</button><button class="secondary" data-gen="hint" ${hintCount>=2?'disabled':''}>${hintCount>=2?'ヒント表示済み':`ヒント ${hintCount+1} / 2`}</button></div>`}${debug(q)}`;
      focus();
    }
    function explanation(q,answer,step){
      const e=q.explanationSteps[step],chosen=q.choices.find(c=>c.id===answer.choiceId),correct=q.choices.find(c=>c.id===q.correctChoiceId);
      const group=q.parameters.group;
      let demo;
      if(group==='compound-c'){
        demo=window.LabCompoundCExplanations.renderStep(q,step);
      }else if(group==='overlay'){
        const offset=step<3?0:6,result=step<3?q.board[2]:correct.shape;
        const first=group==='compound-c'&&step>=1?window.LabShapes.svg({...q.board[offset],cells:window.LabGenerator.transforms.rotateCells(q.board[offset].cells,q.parameters.rotation)}):svg(q.board[offset]);
        const op=window.LabShapes.operationLabel(q.parameters.operation);
        demo=`<div class="set-explanation" data-set-operation="${q.parameters.operation}"><p class="set-operation-label">${op.symbol} ${op.code}（${op.name}）</p><div class="generator-demo overlay-demo gen-${e.motion||e.focus}" aria-label="${group==='compound-c'?'左を回転してから中央と重ねる':'2つの図形を重ねる'}説明図">${first}<span class="set-operator" aria-label="${op.code}、${op.name}">${op.symbol}</span>${svg(q.board[offset+1])}<span aria-hidden="true">→</span>${svg(result)}</div></div>`;
      }else{
        const source=q.board[q.parameters.axis==='horizontal'?6:2],target=step>=3?correct.shape:q.board[q.parameters.axis==='horizontal'?7:5];
        const operation=group==='reflection'?(q.parameters.mirrorAxis==='x'?'│ 左右反転':'─ 上下反転'):group==='movement'?`→ ${q.parameters.amount}マス`:'＋ 規則';
        demo=`<div class="generator-demo gen-${e.motion||e.focus}" aria-label="規則の説明図">${svg(source)}<span aria-hidden="true">${operation}</span>${svg(target)}</div>`;
      }
      const last=q.explanationSteps.length-1,compound=group.startsWith('compound-'),switcher=compound?`<nav class="compound-focus-controls" aria-label="複合規則の表示切り替え"><button data-gen="explain-focus" data-step="0" aria-pressed="${step<=1}">規則A</button><button data-gen="explain-focus" data-step="2" aria-pressed="${step===2||step===3}">規則B</button><button data-gen="explain-focus" data-step="4" aria-pressed="${step===4}">両方を合成</button><button data-gen="explain-focus" data-step="${Math.max(5,last-1)}" aria-pressed="${step>=5}">誤答と比較</button></nav>`:'';
      return `<section class="explanation generator-explanation"><p class="feedback" role="status">${chosen.feedback}</p><div class="rule-header"><strong>${groupLabel(group)}の規則 · ${escapeHTML(q.ruleId)}</strong><p>${step+1}. ${e.text}</p></div>${switcher}${demo}<nav class="explanation-controls" aria-label="解説の操作"><button data-gen="explain-prev" ${step===0?'disabled':''}>前へ</button><button data-gen="explain-replay">もう一度見る</button><button data-gen="explain-next" ${step===last?'disabled':''}>次へ</button></nav></section><button class="primary next-question" data-gen="next" ${step<last?'disabled':''}>${store.active().index===7?'結果を見る':'次の問題'}</button>${step<last?`<p class="quiet">解説の「次へ」で、${q.explanationSteps.length}つのポイントを確認しよう。</p>`:''}`;
    }
    function debug(q){
      if(!new URLSearchParams(location.search).has('debug'))return '';
      const payload={problemId:q.generatedQuestionId,seed:q.seed,ruleId:q.ruleId,parameters:q.parameters,correctChoiceId:q.correctChoiceId,validation:q.validation,reproduce:{generatorVersion:q.generatorVersion,ruleId:q.ruleId,seed:q.seed,parameters:q.parameters}};
      return `<details class="analysis-policy generator-debug"><summary>生成情報（デバッグ）</summary><pre class="debug-reasons">${escapeHTML(JSON.stringify(payload,null,2))}</pre></details>`;
    }
    function results(){
      view='results';const set=store.active(),items=set.questions.map(q=>({q,a:set.answers[q.generatedQuestionId]})),correct=items.filter(x=>x.a?.correct).length;
      app.innerHTML=`<div class="result-icon" aria-hidden="true">✧</div><span class="eyebrow">GENERATED SET COMPLETE</span><h2 tabindex="-1">生成8問、おつかれさまでした。</h2>${storageNote()}<p class="challenge-score">正答 ${correct} / 8問</p><p class="generator-warning">この結果は正式な学習成績・弱点分析・おすすめには入りません。</p><div class="result-list">${items.map(({q,a})=>`<article><span class="eyebrow">${escapeHTML(q.generatedQuestionId)} · ${q.ruleId}</span><h3>${q.title}</h3><strong>${a?.correct?'正解':'解説で確認'}${a?.hints?' · ヒント使用':''}</strong></article>`).join('')}</div><button class="primary restart" data-gen="hub">新しいセットを生成</button><button class="secondary restart" data-gen="main-menu">最初の画面へ戻る</button>`;
      focus();
    }
    function handle(button){
      if(button.dataset.genChoice!==undefined){if(view!=='question'||store.active()?.answers[store.active().questions[store.active().index].generatedQuestionId])return true;selected=button.dataset.genChoice;app.querySelectorAll('[data-gen-choice]').forEach(b=>{const on=b.dataset.genChoice===selected;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);b.querySelector('.choice-state').textContent=on?'✓ 選択':'';});app.querySelector('[data-gen=grade]').disabled=false;return true;}
      const action=button.dataset.gen;if(!action)return false;
      if(action==='main-menu'){onMenu();return true;}if(action==='hub'){hub();return true;}if(action==='start'){start(button.dataset.mode);return true;}if(action==='resume'){render();return true;}
      const set=store.active(),q=set?.questions[set.index];if(!q)return true;
      if(action==='hint'){store.hint(q.generatedQuestionId);render();return true;}
      if(action==='grade'&&selected){store.answer(q.generatedQuestionId,selected);render();app.querySelector('.explanation')?.scrollIntoView({block:'start'});return true;}
      if(action==='explain-focus'){store.explainTo(q.generatedQuestionId,Number(button.dataset.step));render();app.querySelector('.explanation')?.scrollIntoView({block:'start'});return true;}
      if(action.startsWith('explain-')){const delta=action==='explain-next'?1:action==='explain-prev'?-1:0;store.explain(q.generatedQuestionId,delta);render();app.querySelector('.explanation')?.scrollIntoView({block:'start'});app.querySelector('[data-gen=explain-replay]')?.focus({preventScroll:true});return true;}
      if(action==='next'){store.advance();selected=null;render();return true;}return true;
    }
    return {hub,handle,store,get active(){return view!=='inactive';},debug:()=>{const set=window.LabGenerator.clone(store.active());return {set,metrics:{questionCount:set?.questions.length||0,snapshotBytes:set?JSON.stringify(set).length:0,maxStoredSets:window.LabGeneratorStorage.MAX_SETS}};}};
  }
  return {create};
})();
