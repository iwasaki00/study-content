/* v0.7.1: gen-1/gen-2を凍結したまま、2規則の合成だけをgen-3で追加する。 */
window.LabGenerator=(()=>{
  const legacy=window.LabGenerator,generatorVersion='gen-3',clone=legacy.clone;
  const hash=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
  const rng=seed=>{let x=hash(seed)||0x9e3779b9;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};};
  const pick=(r,a)=>a[Math.floor(r()*a.length)];
  const shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const normAngle=n=>(n%360+360)%360;
  const directions={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]};
  const compoundRules={
    'CMP-A-CW-PLUS1':{type:'compound-a',rotation:90,countDelta:1,label:'90度時計回り＋1個増加'},
    'CMP-A-CCW-PLUS1':{type:'compound-a',rotation:-90,countDelta:1,label:'90度反時計回り＋1個増加'},
    'CMP-A-CW-MINUS1':{type:'compound-a',rotation:90,countDelta:-1,label:'90度時計回り＋1個減少'},
    'CMP-A-HALF-PLUS2':{type:'compound-a',rotation:180,countDelta:2,label:'180度回転＋2個増加'},
    'CMP-A-HALF-MINUS2':{type:'compound-a',rotation:180,countDelta:-2,label:'180度回転＋2個減少'},
    'CMP-B-HORIZONTAL-X':{type:'compound-b',direction:'right',amount:1,wrap:false,mirrorAxis:'x',pattern:'steady',label:'水平移動＋左右反転'},
    'CMP-B-VERTICAL-Y':{type:'compound-b',direction:'down',amount:1,wrap:false,mirrorAxis:'y',pattern:'steady',label:'垂直移動＋上下反転'},
    'CMP-B-CYCLE-X':{type:'compound-b',direction:'right',amount:1,wrap:true,mirrorAxis:'x',pattern:'steady',label:'循環移動＋左右反転'},
    'CMP-B-ALTERNATE-X':{type:'compound-b',direction:'right',amount:1,wrap:true,mirrorAxis:'x',pattern:'alternate',label:'左右交互移動＋左右反転'}
  };
  for(const rotation of [90,-90,180])for(const operation of ['or','and','xor'])compoundRules[`CMP-C-${rotation===90?'CW':rotation===-90?'CCW':'HALF'}-${operation.toUpperCase()}`]={type:'compound-c',rotation,operation,label:`${Math.abs(rotation)}度${rotation===-90?'反時計回り':'時計回り'}→${operation.toUpperCase()}`};
  const rules={...legacy.rules,...compoundRules};

  function movePosition(position,size,direction,amount=1,wrap=false){
    const [dx,dy]=directions[direction],x=position%size,y=Math.floor(position/size),nx=x+dx*amount,ny=y+dy*amount;
    if(wrap)return ((ny%size+size)%size)*size+((nx%size+size)%size);
    return nx<0||ny<0||nx>=size||ny>=size?null:ny*size+nx;
  }
  function rotateCells(cells,degrees){let out=[...cells];for(let t=0;t<normAngle(degrees)/90;t++)out=out.map(i=>(i%3)*3+2-Math.floor(i/3));return [...new Set(out)].sort((a,b)=>a-b);}
  function overlayCells(a,b,operation){const A=new Set(a),B=new Set(b),all=[...new Set([...a,...b])];return all.filter(i=>operation==='or'||(operation==='and'&&A.has(i)&&B.has(i))||(operation==='xor'&&A.has(i)!==B.has(i))).sort((a,b)=>a-b);}
  const oracle={
    rotate(cells,degrees){const turns=normAngle(degrees)/90;return [...new Set(cells.map(index=>{let row=Math.floor(index/3),col=index%3;for(let i=0;i<turns;i++){const oldRow=row;row=col;col=2-oldRow;}return row*3+col;}))].sort((a,b)=>a-b);},
    overlay(a,b,operation){const result=[];for(let i=0;i<9;i++){const inA=a.indexOf(i)>=0,inB=b.indexOf(i)>=0;if((operation==='or'&&(inA||inB))||(operation==='and'&&inA&&inB)||(operation==='xor'&&inA!==inB))result.push(i);}return result;}
  };
  const shapeSig=s=>{
    if(!s)return 'null';
    if(s.kind==='gen-compound-a')return `compound-a:${s.figure}:${normAngle(s.angle)}:${s.count}:${s.landmark}`;
    if(s.kind==='gen-compound-b')return `compound-b:${s.size}:${s.position}:${s.figure}:${s.mirror}`;
    return legacy.shapeSig(s);
  };
  const visualSignature=q=>q.generatorVersion===generatorVersion?`V3:${hash(JSON.stringify({board:q.board,choices:q.choices.map(c=>c.shape)})).toString(36)}`:legacy.visualSignature(q);
  const reasoningSignature=q=>q.generatorVersion===generatorVersion?`R3:${hash(JSON.stringify({type:q.parameters.group,rule:q.ruleId,axis:q.parameters.axis,order:q.parameters.transformOrder,rotation:q.parameters.rotation,count:q.parameters.countDelta,direction:q.parameters.direction,amount:q.parameters.amount,wrap:q.parameters.wrap,pattern:q.parameters.pattern,mirror:q.parameters.mirrorAxis,operation:q.parameters.operation})).toString(36)}`:legacy.reasoningSignature(q);
  const finish=q=>{q.visualSignature=visualSignature(q);q.reasoningSignature=reasoningSignature(q);return q;};
  function axisValues(starts,axis,apply){const out=Array(9);if(axis==='horizontal')for(let row=0;row<3;row++){out[row*3]=starts[row];out[row*3+1]=apply(out[row*3],0);out[row*3+2]=apply(out[row*3+1],1);}else for(let col=0;col<3;col++){out[col]=starts[col];out[col+3]=apply(out[col],0);out[col+6]=apply(out[col+3],1);}return out;}
  function makeChoices(seed,attempt,raw){return shuffle(rng(`${generatorVersion}:choices:${seed}:${attempt}`),raw).map((choice,index)=>({id:'abcd'[index],...choice}));}

  function compoundA(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:a:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(compoundRules).filter(id=>compoundRules[id].type==='compound-a')),rule=compoundRules[ruleId],axis=overrides.axis||pick(r,['horizontal','vertical']);
    const rotation=overrides.rotation??rule.rotation,countDelta=overrides.countDelta??rule.countDelta,figure=overrides.figure||pick(r,['triangle','notched-ring','polygon']),landmark=overrides.landmark||pick(r,['dot','bar','corner']);
    const possible=Array.from({length:8},(_,i)=>i+1).filter(count=>count+countDelta>=1&&count+countDelta<=8&&count+countDelta*2>=1&&count+countDelta*2<=8),starts=overrides.starts||Array.from({length:3},()=>({angle:pick(r,[0,90,180,270]),count:pick(r,possible)}));
    const apply=state=>({angle:normAngle(state.angle+rotation),count:state.count+countDelta}),values=axisValues(starts,axis,apply),correct=values[8],previous=axis==='horizontal'?values[7]:values[5],mk=state=>({kind:'gen-compound-a',figure,angle:state.angle,count:state.count,landmark});
    const wrongAngle=normAngle(previous.angle+(Math.abs(rotation)===180?90:-rotation)),wrong=[{angle:correct.angle,count:previous.count},{angle:previous.angle,count:correct.count},{angle:wrongAngle,count:correct.count}],raw=[
      {shape:mk(correct),feedback:'正解です。向きと点の数の両方が規則に合っています。'},
      {shape:mk(wrong[0]),feedback:'向きは合っています。点の数にも同じ増減を適用しましょう。'},
      {shape:mk(wrong[1]),feedback:'点の数は合っています。図形の回転も追いましょう。'},
      {shape:mk(wrong[2]),feedback:'点の数は合っていますが、回転方向または角度が異なります。'}
    ],choices=makeChoices(seed,attempt,raw),answerSig=shapeSig(mk(correct));
    return finish({generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-A-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:{group:'compound-a',axis,rotation,countDelta,figure,landmark,starts,transformOrder:['rotation','count'],oracleScope:{rotations:[90,-90,180],countDeltas:[-2,-1,1,2]}},title:'回転と個数',prompt:'右下に入る図形はどれ？',board:values.map((v,i)=>i===8?null:mk(v)),choices,correctChoiceId:choices.find(c=>shapeSig(c.shape)===answerSig).id,hints:[{focus:'outer',text:'まず図形の向きだけを追ってみよう。'},{focus:'inner',text:'次に点の数だけを順に比べよう。'}],explanationSteps:[
      {focus:'rule-a',text:'図形の向きだけに注目します。'},{focus:'rule-a',text:`1マスごとに${rotation===180?'180度':rotation>0?'90度時計回り':'90度反時計回り'}です。`,motion:rotation===180?'half':rotation>0?'cw':'ccw'},{focus:'rule-b',text:'点は図形と分けて数えます。'},{focus:'rule-b',text:`1マスごとに${Math.abs(countDelta)}個${countDelta>0?'増え':'減り'}ます。`,motion:countDelta>0?'increase':'decrease'},{focus:'combine',text:'向きと個数の2つを同じマスに合わせます。'},{focus:'compare',text:'片方だけ合う誤答と比べ、両方一致する図形が正解です。',answerSignature:answerSig}
    ]});
  }

  function compoundB(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:b:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(compoundRules).filter(id=>compoundRules[id].type==='compound-b')),rule=compoundRules[ruleId],axis=overrides.axis||pick(r,['horizontal','vertical']),size=overrides.size||pick(r,[3,4]),direction=overrides.direction||rule.direction,amount=overrides.amount||rule.amount,wrap=overrides.wrap??rule.wrap,mirrorAxis=overrides.mirrorAxis||rule.mirrorAxis,pattern=overrides.pattern||rule.pattern,figure=overrides.figure||pick(r,['crooked-polygon','notched-shape','marked-kite']);
    const directionAt=step=>pattern==='alternate'&&step===1?({right:'left',left:'right',up:'down',down:'up'})[direction]:direction;
    const candidates=[];for(let p=0;p<size*size;p++){const once=movePosition(p,size,directionAt(0),amount,wrap),twice=once==null?null:movePosition(once,size,directionAt(1),amount,wrap);if(once!=null&&twice!=null)candidates.push(p);}
    const starts=overrides.starts||shuffle(r,candidates).slice(0,3).map(position=>({position,mirror:'original'}));if(starts.length<3)return null;
    const apply=(state,step)=>({position:movePosition(state.position,size,directionAt(step),amount,wrap),mirror:state.mirror==='original'?mirrorAxis:'original'}),values=axisValues(starts,axis,apply),correct=values[8],previous=axis==='horizontal'?values[7]:values[5],mk=state=>({kind:'gen-compound-b',size,position:state.position,figure,mirror:state.mirror});
    const reverse=({right:'left',left:'right',up:'down',down:'up'})[directionAt(1)],wrongMove=movePosition(previous.position,size,reverse,amount,true),wrong=[{position:correct.position,mirror:previous.mirror},{position:previous.position,mirror:correct.mirror},{position:wrongMove,mirror:correct.mirror}],raw=[
      {shape:mk(correct),feedback:'正解です。位置の移動と反転の両方が一致しています。'},
      {shape:mk(wrong[0]),feedback:'位置は合っています。形の反転も同時に行います。'},
      {shape:mk(wrong[1]),feedback:'反転は合っています。マーカーの移動先を追いましょう。'},
      {shape:mk(wrong[2]),feedback:'反転は合っていますが、移動方向が異なります。'}
    ],choices=makeChoices(seed,attempt,raw),answerSig=shapeSig(mk(correct));
    return finish({generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-B-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:{group:'compound-b',axis,size,direction,amount,wrap,mirrorAxis,pattern,figure,starts,transformOrder:['move','reflect'],featuresIndependent:true,oracleScope:{directions:Object.keys(directions),amounts:[1,2],mirrorAxes:['x','y'],patterns:['steady','alternate']}},title:'移動と反転',prompt:'右下に入る図形はどれ？',board:values.map((v,i)=>i===8?null:mk(v)),choices,correctChoiceId:choices.find(c=>shapeSig(c.shape)===answerSig).id,hints:[{focus:'position',text:'まず枠の中の位置だけを追ってみよう。'},{focus:'outer',text:'次に図形が鏡の形へ変わる順を見よう。'}],explanationSteps:[
      {focus:'rule-a',text:'図形の位置だけに注目します。'},{focus:'rule-a',text:`位置は${pattern==='alternate'?'左右交互':'同じ方向'}に${amount}マス移動します。`,motion:'move'},{focus:'rule-b',text:'位置を置いて、形の向きだけを見ます。'},{focus:'rule-b',text:`1マスごとに${mirrorAxis==='x'?'左右':'上下'}反転します。`,motion:mirrorAxis==='x'?'mirror-x':'mirror-y'},{focus:'combine',text:'先に移動し、次に反転した状態を合わせます。'},{focus:'compare',text:'移動だけ・反転だけの誤答を除くと正解が残ります。',answerSignature:answerSig}
    ]});
  }

  function randomCells(r,min=2,max=4){return shuffle(r,[0,1,2,3,4,5,6,7,8]).slice(0,min+Math.floor(r()*(max-min+1))).sort((a,b)=>a-b);}
  function cCandidates(pairs){const found=[];for(const rotation of [90,-90,180])for(const operation of ['or','and','xor'])if(pairs.slice(0,2).every(pair=>oracle.overlay(oracle.rotate(pair.a,rotation),pair.b,operation).join('.')===pair.result.join('.')))found.push({rotation,operation});return found;}
  function compoundC(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:c:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(compoundRules).filter(id=>compoundRules[id].type==='compound-c')),rule=compoundRules[ruleId],rotation=overrides.rotation??rule.rotation,operation=overrides.operation||rule.operation,mark=overrides.mark||pick(r,['circle','square','triangle']),pairs=[];
    for(let row=0;row<3;row++){const a=overrides.pairs?.[row]?.a||randomCells(r),b=overrides.pairs?.[row]?.b||randomCells(r),result=overlayCells(rotateCells(a,rotation),b,operation);pairs.push({a,b,result});}
    const candidates=cCandidates(pairs),last=pairs[2],correct=last.result,noRotation=overlayCells(last.a,last.b,operation),otherOp=overlayCells(rotateCells(last.a,rotation),last.b,operation==='or'?'xor':'or'),wrongTarget=overlayCells(rotateCells(last.b,rotation),last.a,operation),signatures=[correct,noRotation,otherOp,wrongTarget].map(c=>c.join('.'));
    if(candidates.length!==1||!correct.length||new Set(signatures).size!==4||pairs.some(pair=>!pair.result.length))return null;
    const mk=cells=>({kind:'gen-overlay',cells:[...cells],mark}),board=[];for(const pair of pairs)board.push(mk(pair.a),mk(pair.b),mk(pair.result));const raw=[
      {shape:mk(correct),feedback:'正解です。左を回転してから、中央と重ねています。'},
      {shape:mk(noRotation),feedback:'重ね合わせは合っていますが、先に行う回転が抜けています。'},
      {shape:mk(otherOp),feedback:'回転は合っていますが、重ね合わせの規則が異なります。'},
      {shape:mk(wrongTarget),feedback:'演算対象が逆です。左の図形を先に回転します。'}
    ],choices=makeChoices(seed,attempt,raw),answerSig=shapeSig(mk(correct));board[8]=null;
    return finish({generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-C-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:{group:'compound-c',axis:'rows',rotation,operation,mark,pairs,transformOrder:['rotate-left','overlay-with-center'],experimental:true,oracleScope:{rotations:[90,-90,180],operations:['or','and','xor']},oracleMatches:candidates},title:'回転と重ね合わせ（実験）',prompt:'右下に入る図形はどれ？',board,choices,correctChoiceId:choices.find(c=>shapeSig(c.shape)===answerSig).id,hints:[{focus:'left-input',text:'左の図形がそのまま使われているか確かめよう。'},{focus:'operation',text:'回転後の左と中央で、残るセルを上2行から比べよう。'}],explanationSteps:[
      {focus:'rule-a',text:'まず左のセル配置だけを見ます。'},{focus:'rule-a',text:`左の図形を${Math.abs(rotation)}度${rotation===-90?'反時計回り':'時計回り'}に回転します。`,motion:rotation===180?'half':rotation>0?'cw':'ccw'},{focus:'rule-b',text:'次に回転後の左と中央を重ねます。'},{focus:'rule-b',text:`重ね合わせは${operation.toUpperCase()}です。`,motion:'overlay'},{focus:'combine',text:'回転を先、重ね合わせを後の順で適用します。'},{focus:'compare',text:'回転なし・別演算・対象逆の誤答と比較します。'},{focus:'answer',text:'2つの規則を順に満たすセル配置が正解です。',answerSignature:answerSig}
    ]});
  }

  const makers={'compound-a':compoundA,'compound-b':compoundB,'compound-c':compoundC};
  function validateV3(q){
    const errors=[],p=q?.parameters||{},answer=q?.choices?.find(c=>c.id===q.correctChoiceId),sigs=q?.choices?.map(c=>shapeSig(c.shape))||[];
    if(q?.generatorVersion!==generatorVersion)errors.push('生成バージョンが不正');
    if(!makers[p.group])errors.push('複合ルール種別が不正');
    if(!Array.isArray(q?.board)||q.board.length!==9||q.board[8]!==null)errors.push('盤面の空欄が右下ではない');
    if(!Array.isArray(q?.choices)||q.choices.length!==4||new Set(sigs).size!==4)errors.push('誤答3種類を視覚的に区別できない');
    if(!answer)errors.push('正解IDが不正');
    if(!Array.isArray(q?.explanationSteps)||q.explanationSteps.length<6)errors.push('段階解説が不足');
    let expected=null,alternative=[];
    if(p.group==='compound-a'){
      const apply=s=>({angle:normAngle(s.angle+p.rotation),count:s.count+p.countDelta}),values=axisValues(p.starts||[],p.axis,apply);expected={kind:'gen-compound-a',figure:p.figure,angle:values[8]?.angle,count:values[8]?.count,landmark:p.landmark};
      if(values.some(v=>!v||v.count<1||v.count>8))errors.push('個数が表示範囲外');for(let i=0;i<8;i++)if(shapeSig(q.board[i])!==shapeSig({...expected,angle:values[i]?.angle,count:values[i]?.count}))errors.push(`盤面${i+1}が合成規則と不一致`);
      for(const rotation of [90,-90,180])for(const countDelta of [-2,-1,1,2]){const vals=axisValues(p.starts,p.axis,s=>({angle:normAngle(s.angle+rotation),count:s.count+countDelta}));if(vals.slice(0,8).every((v,i)=>q.board[i].angle===v.angle&&q.board[i].count===v.count))alternative.push({rotation,countDelta,predicted:vals[8]});}
    }
    if(p.group==='compound-b'){
      const dir=step=>p.pattern==='alternate'&&step===1?({right:'left',left:'right',up:'down',down:'up'})[p.direction]:p.direction,apply=(s,step)=>({position:movePosition(s.position,p.size,dir(step),p.amount,p.wrap),mirror:s.mirror==='original'?p.mirrorAxis:'original'}),values=axisValues(p.starts||[],p.axis,apply);expected={kind:'gen-compound-b',size:p.size,position:values[8]?.position,figure:p.figure,mirror:values[8]?.mirror};
      if(values.some(v=>!v||v.position==null||v.position<0||v.position>=p.size*p.size))errors.push('移動先が範囲外');for(let i=0;i<8;i++)if(shapeSig(q.board[i])!==shapeSig({...expected,position:values[i]?.position,mirror:values[i]?.mirror}))errors.push(`盤面${i+1}が合成規則と不一致`);
      if(!p.featuresIndependent||p.transformOrder?.join(',')!=='move,reflect')errors.push('適用順序が不明');
    }
    if(p.group==='compound-c'){
      const pairs=p.pairs||[],matches=cCandidates(pairs);if(matches.length!==1)errors.push('上2行から複合規則を一意に判別できない');if(matches[0]&&(matches[0].rotation!==p.rotation||matches[0].operation!==p.operation))errors.push('別の複合規則が成立');
      if(p.transformOrder?.join(',')!=='rotate-left,overlay-with-center')errors.push('回転と重ね合わせの順序が不正');
      for(let row=0;row<3;row++){const pair=pairs[row],oracleResult=pair&&oracle.overlay(oracle.rotate(pair.a,p.rotation),pair.b,p.operation);if(!oracleResult?.length)errors.push('空白だけの結果');if(pair&&oracleResult.join('.')!==pair.result.join('.'))errors.push(`独立オラクルで${row+1}行が不一致`);if(row<2&&shapeSig(q.board[row*3+2])!==shapeSig({kind:'gen-overlay',cells:oracleResult,mark:p.mark}))errors.push(`盤面${row+1}行が不一致`);}expected={kind:'gen-overlay',cells:pairs[2]?.result||[],mark:p.mark};
    }
    if(expected&&shapeSig(answer?.shape)!==shapeSig(expected))errors.push('正解が合成計算と不一致');
    if(expected&&q.choices?.filter(c=>shapeSig(c.shape)===shapeSig(expected)).length!==1)errors.push('組み合わせても正解が一意でない');
    const previous=p.axis==='horizontal'?q.board[7]:q.board[5];if(p.group==='compound-a'&&answer&&(answer.shape.angle===previous.angle||answer.shape.count===previous.count))errors.push('規則AまたはBだけで正解できる');
    if(p.group==='compound-b'&&answer&&(answer.shape.position===previous.position||answer.shape.mirror===previous.mirror))errors.push('移動または反転だけで正解できる');
    if(q?.hints?.some(h=>/(正解|選択肢\d|答えは)/.test(h.text)))errors.push('ヒントが答えを直接表示');
    if(q?.explanationSteps?.at(-1)?.answerSignature!==shapeSig(answer?.shape))errors.push('解説と正解が不一致');
    return {valid:errors.length===0,errors:[...new Set(errors)],alternativeRules:alternative,oracleScope:p.oracleScope||null};
  }
  function generate(group,seed,overrides={}){
    if(!makers[group])return legacy.generate(group,seed,overrides);
    const discarded=[];for(let attempt=0;attempt<100;attempt++){const q=makers[group](seed,attempt,overrides);if(!q){discarded.push({attempt,causes:['一意性または視認性の条件未達']});continue;}const validation=validateV3(q);if(validation.valid){q.parameters.generationAttempt=attempt;q.validation={...validation,attempts:attempt+1,discarded};return q;}discarded.push({attempt,causes:validation.errors});}
    const error=new Error(`複合問題を生成できません: ${group} / ${seed}`);error.discarded=discarded;throw error;
  }
  function validate(q){return q?.generatorVersion===generatorVersion?validateV3(q):legacy.validate(q);}
  function reproduce(q){if(q.generatorVersion!==generatorVersion)return legacy.reproduce(q);const attempt=Number(q.parameters.generationAttempt)||0,re=makers[q.parameters.group](q.seed,attempt,{ruleId:q.ruleId,...q.parameters});re.parameters.generationAttempt=attempt;re.validation={...validateV3(re),attempts:attempt+1,discarded:[]};return re;}
  const compoundCEnabled=true;
  function generateSet(mode,seed){
    if(!['compound','compound-a','compound-b','compound-c'].includes(mode))return legacy.generateSet(mode,seed);
    if(mode==='compound-c'&&!compoundCEnabled)throw Error('回転＋重ね合わせは品質確認中です');
    const r=rng(`set-v3:${seed}`),groups=mode==='compound'?shuffle(r,['compound-a','compound-a','compound-a','compound-b','compound-b','compound-b','compound-c','compound-c']):Array(8).fill(mode),questions=[],seen=new Set();
    for(let i=0;i<groups.length;i++){let added=false;for(let retry=0;retry<120&&!added;retry++){const q=generate(groups[i],`${seed}-${i}-${retry}`),sig=visualSignature(q);if(!seen.has(sig)){seen.add(sig);questions.push(q);added=true;}}if(!added)throw Error('品質条件を満たす重複のない8問を生成できませんでした');}
    return {id:`GS-${generatorVersion}-${hash(`${mode}:${seed}`).toString(36)}`,generatorVersion,mode,seed:String(seed),createdAt:null,questions,index:0,answers:{},hintCounts:{},explanationSteps:{}};
  }
  return {generatorVersion,legacyVersion:legacy.generatorVersion,rules,compoundRules,compoundCEnabled,generate,generateSet,validate,reproduce,shapeSig,visualSignature,reasoningSignature,clone,transforms:Object.freeze({...legacy.transforms,movePosition,rotateCells,overlayCells}),oracle:Object.freeze(oracle)};
})();
