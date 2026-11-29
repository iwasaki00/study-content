/* v0.7.0: gen-1を保持したまま、移動・反転・重ね合わせをgen-2として追加。 */
window.LabGenerator=(()=>{
  const legacy=window.LabGenerator,generatorVersion='gen-2',clone=legacy.clone;
  const hash=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
  const rng=seed=>{let x=hash(seed)||0x9e3779b9;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};};
  const pick=(r,a)=>a[Math.floor(r()*a.length)];
  const shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const directions={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]};
  const moveRules={
    'MOVE-RIGHT':{direction:'right',amount:1,wrap:false,label:'右へ1マス'},'MOVE-LEFT':{direction:'left',amount:1,wrap:false,label:'左へ1マス'},
    'MOVE-UP':{direction:'up',amount:1,wrap:false,label:'上へ1マス'},'MOVE-DOWN':{direction:'down',amount:1,wrap:false,label:'下へ1マス'},
    'MOVE-TWO':{direction:null,amount:2,wrap:true,label:'同じ向きへ2マスずつ循環'},'MOVE-WRAP':{direction:null,amount:null,wrap:true,label:'端を越えて反対側へ循環'}
  };
  const reflectionRules={
    'MIRROR-X':{operation:'mirror-x',label:'左右反転'},'MIRROR-Y':{operation:'mirror-y',label:'上下反転'},'MIRROR-ALTERNATE':{operation:'alternate',label:'元の形と反転を交互に'}
  };
  const overlayRules={'OVERLAY-OR':{operation:'or',label:'OR：どちらかにあるセル'},'OVERLAY-AND':{operation:'and',label:'AND：両方にあるセル'},'OVERLAY-XOR':{operation:'xor',label:'XOR：片方だけにあるセル'}};
  const rules={...legacy.rules,...moveRules,...reflectionRules,...overlayRules};
  function movePosition(position,size,direction,amount=1,wrap=false){
    const [dx,dy]=directions[direction]||[0,0],x=position%size,y=Math.floor(position/size),nx=x+dx*amount,ny=y+dy*amount;
    if(wrap)return ((ny%size+size)%size)*size+((nx%size+size)%size);
    return nx<0||ny<0||nx>=size||ny>=size?null:ny*size+nx;
  }
  const reflectState=(state,operation)=>state==='original'?operation:'original';
  function overlayCells(a,b,operation){
    const A=new Set(a),B=new Set(b),all=[...new Set([...a,...b])];
    return all.filter(i=>operation==='or'||(operation==='and'&&A.has(i)&&B.has(i))||(operation==='xor'&&A.has(i)!==B.has(i))).sort((x,y)=>x-y);
  }
  const shapeSig=s=>{
    if(!s)return 'null';if(s.kind==='gen-position')return `position:${s.size}:${s.position}:${s.marker}`;
    if(s.kind==='gen-reflection')return `reflection:${s.figure}:${s.state}:${s.landmark}`;
    if(s.kind==='gen-overlay')return `overlay:${s.mark}:${[...s.cells].sort((a,b)=>a-b).join('.')}`;
    return legacy.shapeSig(s);
  };
  const visualSignature=q=>`V2:${hash(JSON.stringify({board:q.board,choices:q.choices.map(c=>c.shape)})).toString(36)}`;
  const reasoningSignature=q=>{
    const p=q.parameters,base={group:p.group,ruleId:q.ruleId,axis:p.axis};
    if(p.group==='movement')Object.assign(base,{direction:p.direction,amount:p.amount,wrap:p.wrap,size:p.size});
    if(p.group==='reflection')Object.assign(base,{operation:p.operation,mirrorAxis:p.mirrorAxis});
    if(p.group==='overlay')Object.assign(base,{operation:p.operation,structure:'row-a-plus-b'});
    if(p.group==='rotation')base.delta=p.delta;if(p.group==='count')base.delta=p.delta;
    return `R2:${hash(JSON.stringify(base)).toString(36)}`;
  };
  const finish=q=>{q.visualSignature=visualSignature(q);q.reasoningSignature=reasoningSignature(q);return q;};
  function axisValues(starts,axis,apply){const out=Array(9);if(axis==='horizontal')for(let r=0;r<3;r++){out[r*3]=starts[r];out[r*3+1]=apply(out[r*3]);out[r*3+2]=apply(out[r*3+1]);}else for(let c=0;c<3;c++){out[c]=starts[c];out[c+3]=apply(out[c]);out[c+6]=apply(out[c+3]);}return out;}
  function movementQuestion(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:movement:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(moveRules)),rule=moveRules[ruleId],size=overrides.size||pick(r,[3,4]);
    const direction=overrides.direction||rule.direction||pick(r,Object.keys(directions)),amount=overrides.amount||rule.amount||pick(r,[1,2]),wrap=overrides.wrap??rule.wrap,axis=overrides.axis||pick(r,['horizontal','vertical']);
    const candidates=[];for(let p=0;p<size*size;p++){const once=movePosition(p,size,direction,amount,wrap),twice=once==null?null:movePosition(once,size,direction,amount,wrap);if(once!=null&&twice!=null)candidates.push(p);}
    const starts=overrides.starts||shuffle(r,candidates).slice(0,3),marker=overrides.marker||pick(r,['circle','square','triangle']);if(starts.length<3)return null;
    const apply=p=>movePosition(p,size,direction,amount,wrap),vals=axisValues(starts,axis,apply),correct=vals[8],last=axis==='horizontal'?vals[7]:vals[5];
    const proposed=[last,movePosition(last,size,({right:'left',left:'right',up:'down',down:'up'})[direction],amount,true),movePosition(last,size,direction,amount===1?2:1,true)];
    const wrong=[];for(const p of proposed)if(p!=null&&p!==correct&&!wrong.includes(p))wrong.push(p);for(let p=0;p<size*size&&wrong.length<3;p++)if(p!==correct&&!wrong.includes(p))wrong.push(p);
    const mk=p=>({kind:'gen-position',size,position:p,marker}),cr=rng(`${generatorVersion}:movement-choices:${seed}:${attempt}`),raw=[{shape:mk(correct),feedback:'正解です。同じ向き・同じ距離だけ移動しています。'},{shape:mk(wrong[0]),feedback:'移動しない位置です。隣のマスとの位置差を見ましょう。'},{shape:mk(wrong[1]),feedback:'移動方向が逆です。マーカーが進む向きを追いましょう。'},{shape:mk(wrong[2]),feedback:'移動量が異なります。1回に何マス進むか数えましょう。'}],choices=shuffle(cr,raw).map((c,i)=>({id:'abcd'[i],...c}));
    const q={generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-M-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:{group:'movement',axis,direction,amount,wrap,size,marker,starts},title:'位置の移動',prompt:'右下に入る図形はどれ？',board:vals.map((v,i)=>i===8?null:mk(v)),choices,correctChoiceId:choices.find(c=>c.shape.position===correct).id,
      hints:[{focus:'position',text:'枠の中のマーカー位置だけを追ってみよう。'},{focus:'axis',text:`${axis==='horizontal'?'横':'縦'}に並ぶ3マスを順番に比べよう。`}],explanationSteps:[{focus:'position',text:'マーカーの位置に注目します。'},{focus:'motion',text:`${axis==='horizontal'?'横':'縦'}へ進むたび、${rule.label}進みます。`,motion:'move'},{focus:'verify',text:`別の並びでも同じ移動です${wrap?'。端を越えると反対側へ戻ります。':'。'}`},{focus:'answer',text:'空欄の直前にも同じ位置変換を適用します。'},{focus:'match',text:'計算した位置と一致する選択肢が正解です。',answerSignature:shapeSig(mk(correct))}]};return finish(q);
  }
  function reflectionQuestion(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:reflection:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(reflectionRules)),rule=reflectionRules[ruleId],mirrorAxis=overrides.mirrorAxis||(rule.operation==='mirror-y'?'y':rule.operation==='mirror-x'?'x':pick(r,['x','y'])),operation=mirrorAxis==='x'?'mirror-x':'mirror-y',axis=overrides.axis||pick(r,['horizontal','vertical']);
    const starts=overrides.starts||shuffle(r,['original',operation,'original']).slice(0,3),figure=overrides.figure||pick(r,['crooked-polygon','notched-shape','marked-kite']),landmark=overrides.landmark||pick(r,['dot','bar','corner']);
    const vals=axisValues(starts,axis,s=>reflectState(s,operation)),mk=state=>({kind:'gen-reflection',figure,state,landmark}),correct=vals[8],wrongStates=['original',operation,operation==='mirror-x'?'mirror-y':'mirror-x','rotate-180'].filter((v,i,a)=>v!==correct&&a.indexOf(v)===i).slice(0,3),cr=rng(`${generatorVersion}:reflection-choices:${seed}:${attempt}`);
    const raw=[{shape:mk(correct),feedback:'正解です。反転軸をはさんで形と目印が入れ替わります。'},{shape:mk(wrongStates[0]),feedback:'元の形のままです。反転するたび輪郭と目印が入れ替わります。'},{shape:mk(wrongStates[1]),feedback:'別の軸で反転しています。左右か上下かを確かめましょう。'},{shape:mk(wrongStates[2]),feedback:'回転した形です。反転では軸をはさんで鏡の形になります。'}],choices=shuffle(cr,raw).map((c,i)=>({id:'abcd'[i],...c}));
    const q={generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-F-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:{group:'reflection',axis,operation:rule.operation,mirrorAxis,figure,landmark,starts,asymmetric:true,rotationDistinct:true},title:'図形の反転',prompt:'右下に入る図形はどれ？',board:vals.map((v,i)=>i===8?null:mk(v)),choices,correctChoiceId:choices.find(c=>c.shape.state===correct).id,
      hints:[{focus:'landmark',text:'輪郭のへこみと内部の目印を一緒に見よう。'},{focus:'axis',text:`${axis==='horizontal'?'横':'縦'}に進んだとき、鏡の形になるか比べよう。`}],explanationSteps:[{focus:'landmark',text:'非対称な輪郭と目印を基準にします。'},{focus:'motion',text:`${mirrorAxis==='x'?'縦の反転軸で左右':'横の反転軸で上下'}が入れ替わります。`,motion:operation},{focus:'verify',text:'別の並びでも、回転ではなく同じ軸の反転です。'},{focus:'answer',text:'空欄の直前の形を同じ軸で反転します。'},{focus:'match',text:'鏡の形と目印の位置が一致する選択肢が正解です。',answerSignature:shapeSig(mk(correct))}]};return finish(q);
  }
  function overlayPair(r){
    const common=shuffle(r,[0,1,2,3,4,5,6,7,8]).slice(0,1+Math.floor(r()*2)),rest=shuffle(r,[0,1,2,3,4,5,6,7,8].filter(x=>!common.includes(x))),aOnly=rest.slice(0,1+Math.floor(r()*2)),bOnly=rest.slice(aOnly.length,aOnly.length+1+Math.floor(r()*2));
    return {a:[...common,...aOnly].sort((x,y)=>x-y),b:[...common,...bOnly].sort((x,y)=>x-y),common,aOnly,bOnly};
  }
  function overlayQuestion(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:overlay:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(overlayRules)),rule=overlayRules[ruleId],operation=rule.operation,mark=overrides.mark||pick(r,['circle','square','triangle']),pairs=overrides.pairs||[overlayPair(r),overlayPair(r),overlayPair(r)],mk=cells=>({kind:'gen-overlay',cells:[...cells].sort((a,b)=>a-b),mark});
    const board=[];for(const pair of pairs){board.push(mk(pair.a),mk(pair.b),mk(overlayCells(pair.a,pair.b,operation)));}const correct=board[8],last=pairs[2],otherOps=['or','and','xor'].filter(x=>x!==operation),wrong=[mk(overlayCells(last.a,last.b,otherOps[0])),mk(overlayCells(last.a,last.b,otherOps[1])),mk(last.a)],cr=rng(`${generatorVersion}:overlay-choices:${seed}:${attempt}`),raw=[{shape:correct,feedback:`正解です。${rule.label}を残しています。`},{shape:wrong[0],feedback:'別の重ね合わせ規則の結果です。共通セルと片方だけのセルを分けて見ましょう。'},{shape:wrong[1],feedback:'重なるセルの扱いが異なります。OR・AND・XORを上の例で比べましょう。'},{shape:wrong[2],feedback:'左の入力だけを残しています。中央の図形も重ねて考えます。'}],choices=shuffle(cr,raw).map((c,i)=>({id:'abcd'[i],...c}));board[8]=null;
    const q={generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-O-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:{group:'overlay',axis:'rows',operation,mark,pairs},title:'図形の重ね合わせ',prompt:'右下に入る図形はどれ？',board,choices,correctChoiceId:choices.find(c=>shapeSig(c.shape)===shapeSig(correct)).id,
      hints:[{focus:'marks',text:'左と中央で、共通するセルと片方だけのセルを分けて見よう。'},{focus:'example',text:'上の2行で、どのセルが右の結果に残るか比べよう。'}],explanationSteps:[{focus:'inputs',text:'左と中央の図形を別々に確認します。'},{focus:'overlay',text:'2つを半透明で同じ位置に重ねます。',motion:'overlay'},{focus:'marks',text:`${rule.label}を強調します。`},{focus:'answer',text:'同じ演算を下の2図にも適用します。'},{focus:'match',text:'残ったセル配置と一致する選択肢が正解です。',answerSignature:shapeSig(correct)}]};return finish(q);
  }
  function validateV2(q){
    const errors=[],p=q?.parameters||{},answer=q?.choices?.find(c=>c.id===q.correctChoiceId),sigs=q?.choices?.map(c=>shapeSig(c.shape))||[];
    if(!Array.isArray(q?.board)||q.board.length!==9||q.board[8]!==null)errors.push('盤面の空欄が右下1マスではない');
    if(!Array.isArray(q?.choices)||q.choices.length!==4||new Set(sigs).size!==4)errors.push('選択肢が重複している');
    if(!answer||q.choices.filter(c=>c.id===q.correctChoiceId).length!==1)errors.push('正解IDが一意ではない');
    let expected=null;
    if(p.group==='movement'){
      if(![3,4].includes(p.size)||!directions[p.direction]||![1,2].includes(p.amount)||typeof p.wrap!=='boolean')errors.push('移動パラメータが範囲外');
      const apply=x=>movePosition(x,p.size,p.direction,p.amount,p.wrap),vals=axisValues(p.starts||[],p.axis,apply);if(vals.some(x=>x==null))errors.push('範囲外への移動');
      for(let i=0;i<8;i++)if(q.board[i]?.position!==vals[i])errors.push(`盤面${i+1}が移動規則と不一致`);expected={kind:'gen-position',size:p.size,position:vals[8],marker:p.marker};
      if(q.board.filter(Boolean).some(s=>s.position<0||s.position>=p.size*p.size))errors.push('マーカー位置が配置領域外');
    }
    if(p.group==='reflection'){
      if(!p.asymmetric)errors.push('対称図形で反転を判別できない');if(!p.rotationDistinct)errors.push('回転だけでも同じ結果になる');if(!['x','y'].includes(p.mirrorAxis))errors.push('反転軸が不正');
      const op=p.mirrorAxis==='x'?'mirror-x':'mirror-y',vals=axisValues(p.starts||[],p.axis,s=>reflectState(s,op));for(let i=0;i<8;i++)if(q.board[i]?.state!==vals[i])errors.push(`盤面${i+1}が反転規則と不一致`);expected={kind:'gen-reflection',figure:p.figure,state:vals[8],landmark:p.landmark};
    }
    if(p.group==='overlay'){
      if(!['or','and','xor'].includes(p.operation)||!Array.isArray(p.pairs)||p.pairs.length!==3)errors.push('重ね合わせパラメータが不正');
      else{for(let row=0;row<3;row++){const pair=p.pairs[row],results=['or','and','xor'].map(op=>overlayCells(pair.a,pair.b,op));if(results.some(c=>!c.length)||new Set(results.map(c=>c.join('.'))).size!==3)errors.push('上2行から演算規則を区別できない');if(row<2&&shapeSig(q.board[row*3+2])!==shapeSig({kind:'gen-overlay',cells:results[['or','and','xor'].indexOf(p.operation)],mark:p.mark}))errors.push(`盤面${row+1}行が重ね合わせ規則と不一致`);}expected={kind:'gen-overlay',cells:overlayCells(p.pairs[2].a,p.pairs[2].b,p.operation),mark:p.mark};if(!expected.cells.length)errors.push('正解が空白になる');}
    }
    if(expected&&shapeSig(answer?.shape)!==shapeSig(expected))errors.push('正解が規則計算と不一致');
    if(expected&&q.choices?.filter(c=>shapeSig(c.shape)===shapeSig(expected)).length!==1)errors.push('異なる規則でも複数の正解が成立');
    if(q?.hints?.some(h=>/選択肢|正解|右下は/.test(h.text)))errors.push('ヒントが答えを直接示す');
    if(q?.explanationSteps?.at(-1)?.answerSignature!==shapeSig(answer?.shape))errors.push('解説と正解が不一致');
    return {valid:errors.length===0,errors:[...new Set(errors)]};
  }
  const makers={movement:movementQuestion,reflection:reflectionQuestion,overlay:overlayQuestion};
  function generate(group,seed,overrides={}){
    if(group==='rotation'||group==='count')return legacy.generate(group,seed,overrides);
    const discarded=[];for(let attempt=0;attempt<60;attempt++){const q=makers[group]?.(seed,attempt,overrides);if(!q){discarded.push({attempt,causes:['生成可能な初期位置が不足']});continue;}const result=validateV2(q);if(result.valid){q.parameters.generationAttempt=attempt;q.validation={valid:true,attempts:attempt+1,discarded};return q;}discarded.push({attempt,causes:result.errors});}
    const error=new Error(`生成に失敗しました: ${group} / ${seed}`);error.discarded=discarded;throw error;
  }
  function validate(q){return q?.generatorVersion==='gen-1'?legacy.validate(q):validateV2(q);}
  function reproduce(q){if(q.generatorVersion==='gen-1')return legacy.reproduce(q);const make=makers[q.parameters.group],attempt=Number(q.parameters.generationAttempt)||0,re=make(q.seed,attempt,{ruleId:q.ruleId,...q.parameters});re.parameters.generationAttempt=attempt;const v=validateV2(re);re.validation={valid:v.valid,attempts:attempt+1,discarded:[]};return re;}
  function generateSet(mode,seed){
    if(mode==='rotation'||mode==='count')return legacy.generateSet(mode,seed);
    const all=['rotation','count','movement','reflection','overlay'],r=rng(`set-v2:${seed}`),groups=mode==='mixed'?[...all,...shuffle(r,all).slice(0,3)]:Array(8).fill(mode),questions=[],seen=new Set();
    for(let i=0;i<groups.length;i++)for(let retry=0;retry<100;retry++){const q=generate(groups[i],`${seed}-${i}-${retry}`),fingerprint=visualSignature(q);if(!seen.has(fingerprint)){seen.add(fingerprint);questions.push(q);break;}}
    if(questions.length!==8)throw Error('重複のない8問セットを作れませんでした');
    return {id:`GS-${generatorVersion}-${hash(`${mode}:${seed}`).toString(36)}`,generatorVersion,mode,seed:String(seed),createdAt:null,questions,index:0,answers:{},hintCounts:{},explanationSteps:{}};
  }
  return {generatorVersion,legacyVersion:legacy.generatorVersion,rules,rotationRules:legacy.rotationRules,countRules:legacy.countRules,moveRules,reflectionRules,overlayRules,generate,generateSet,validate,reproduce,shapeSig,visualSignature,reasoningSignature,clone,transforms:Object.freeze({movePosition,reflectState,overlayCells})};
})();
