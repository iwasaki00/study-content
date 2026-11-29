/* v0.6.0: ルール定義から盤面・正解・ヒント・解説を同時に作る決定的生成器。 */
window.LabGenerator=(()=>{
  const generatorVersion='gen-1';
  const rotationRules={
    'ROT-CW-90':{group:'rotation',delta:90,label:'90度時計回り',motion:'cw'},
    'ROT-CCW-90':{group:'rotation',delta:-90,label:'90度反時計回り',motion:'ccw'},
    'ROT-180':{group:'rotation',delta:180,label:'180度回転',motion:'half'}
  };
  const countRules={
    'COUNT-PLUS-1':{group:'count',delta:1,label:'1個ずつ増える'},
    'COUNT-MINUS-1':{group:'count',delta:-1,label:'1個ずつ減る'},
    'COUNT-PLUS-2':{group:'count',delta:2,label:'2個ずつ増える'},
    'COUNT-MINUS-2':{group:'count',delta:-2,label:'2個ずつ減る'}
  };
  const rules={...rotationRules,...countRules};
  const norm=a=>((a%360)+360)%360;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const hash=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
  const rng=seed=>{let x=hash(seed)||0x9e3779b9;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};};
  const pick=(r,a)=>a[Math.floor(r()*a.length)];
  const shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const shapeSig=s=>s.kind==='gen-rotation'?`${s.kind}:${s.figure}:${norm(s.direction)}:${s.landmark}`:`${s.kind}:${s.mark}:${s.layout}:${s.count}`;
  const shape=(p,value)=>p.group==='rotation'
    ?{kind:'gen-rotation',figure:p.figure,direction:norm(value),landmark:p.landmark}
    :{kind:'beads',count:value,mark:p.mark,layout:p.layout};
  function values(parameters){
    const out=Array(9).fill(null),d=parameters.delta;
    if(parameters.axis==='horizontal')for(let row=0;row<3;row++)for(let col=0;col<3;col++)out[row*3+col]=parameters.starts[row]+col*d;
    else for(let col=0;col<3;col++)for(let row=0;row<3;row++)out[row*3+col]=parameters.starts[col]+row*d;
    return out.map(v=>parameters.group==='rotation'?norm(v):v);
  }
  function naturalPredictions(question){
    const group=question.parameters.group,board=question.board,allowed=group==='rotation'?Object.values(rotationRules).map(x=>x.delta):Object.values(countRules).map(x=>x.delta);
    const value=s=>group==='rotation'?norm(s.direction):s.count,eq=(a,b)=>group==='rotation'?norm(a)===norm(b):a===b;
    const found=[];
    for(const axis of ['horizontal','vertical'])for(const delta of allowed){
      let ok=true,predicted=null;
      if(axis==='horizontal'){
        for(let row=0;row<2;row++)for(let col=0;col<2;col++)if(!eq(value(board[row*3+col+1]),value(board[row*3+col])+delta))ok=false;
        if(!eq(value(board[7]),value(board[6])+delta))ok=false;
        predicted=value(board[7])+delta;
      }else{
        for(let col=0;col<2;col++)for(let row=0;row<2;row++)if(!eq(value(board[(row+1)*3+col]),value(board[row*3+col])+delta))ok=false;
        if(!eq(value(board[5]),value(board[2])+delta))ok=false;
        predicted=value(board[5])+delta;
      }
      if(ok)found.push({axis,delta,predicted:group==='rotation'?norm(predicted):predicted});
    }
    return found;
  }
  function validate(q){
    const errors=[],p=q.parameters,expected=values(p),answer=q.choices.find(c=>c.id===q.correctChoiceId);
    if(!q.board||q.board.length!==9||q.board[8]!==null)errors.push('盤面の空欄が右下1マスではない');
    for(let i=0;i<8;i++)if(shapeSig(q.board[i])!==shapeSig(shape(p,expected[i])))errors.push(`盤面${i+1}が規則と不一致`);
    if(!answer||shapeSig(answer.shape)!==shapeSig(shape(p,expected[8])))errors.push('正解が規則計算と不一致');
    if(q.choices.length!==4||new Set(q.choices.map(c=>shapeSig(c.shape))).size!==4)errors.push('選択肢が4種類ではない');
    if(q.choices.filter(c=>shapeSig(c.shape)===shapeSig(shape(p,expected[8]))).length!==1)errors.push('正解が一意ではない');
    if(p.group==='rotation'&&(!['triangle','notched-ring','polygon'].includes(p.figure)||![90,-90,180].includes(p.delta)))errors.push('回転パラメータが範囲外');
    if(p.group==='count'&&(expected.some(n=>n<1||n>8)||![1,-1,2,-2].includes(p.delta)))errors.push('個数が1〜8の範囲外');
    const natural=naturalPredictions(q),correctValue=p.group==='rotation'?answer?.shape.direction:answer?.shape.count;
    if(!natural.some(x=>x.axis===p.axis&&x.delta===p.delta))errors.push('意図した規則を再検出できない');
    if(natural.some(x=>x.axis!==p.axis&&x.predicted!==correctValue&&q.choices.some(c=>(p.group==='rotation'?c.shape.direction:c.shape.count)===x.predicted)))errors.push('別方向の自然な規則で誤答が成立');
    if(q.hints.some(h=>/選択肢|正解|右下は|左下は/.test(h.text)))errors.push('ヒントが答えを直接示す');
    if(q.explanationSteps.at(-1)?.answerSignature!==shapeSig(answer?.shape))errors.push('解説の最終状態が正解と不一致');
    return {valid:errors.length===0,errors,naturalRules:natural};
  }
  function rotationQuestion(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:rotation:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(rotationRules)),rule=rules[ruleId];
    const p={group:'rotation',axis:overrides.axis||pick(r,['horizontal','vertical']),delta:rule.delta,figure:overrides.figure||pick(r,['triangle','notched-ring','polygon']),landmark:overrides.landmark||pick(r,['dot','bar','corner']),starts:[]};
    p.starts=overrides.starts||shuffle(r,[0,90,180,270]).slice(0,3);
    const cr=rng(`${generatorVersion}:rotation-choices:${seed}:${attempt}`),vals=values(p),correct=vals[8],wrongAngles=shuffle(cr,[0,90,180,270].filter(x=>x!==correct));
    const wrongKinds=['逆方向または別の回転を選びました。回る向きを既知の2マスで確かめましょう。','回転角度が異なります。目印が何分の1周動いたかを見ます。','直前の向きのままです。各マスで同じ角度だけ回ります。'];
    const raw=[{shape:shape(p,correct),feedback:'正解です。目印を追うと、同じ角度で回っています。'},...wrongAngles.map((a,i)=>({shape:shape(p,a),feedback:wrongKinds[i]}))];
    const choices=shuffle(cr,raw).map((c,i)=>({id:'abcd'[i],...c})),correctChoiceId=choices.find(c=>shapeSig(c.shape)===shapeSig(shape(p,correct))).id;
    const q={generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-R-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:p,
      title:'回転する図形',prompt:'右下に入る図形はどれ？',board:vals.map((v,i)=>i===8?null:shape(p,v)),choices,correctChoiceId,
      hints:[{focus:'landmark',text:'図形の中の目印を1つ決めて追ってみよう。'},{focus:'axis',text:`${p.axis==='horizontal'?'横':'縦'}に並ぶ3マスを、順番に比べてみよう。`}],
      explanationSteps:[
        {focus:'landmark',text:'まず、図形の目印だけに注目します。'},
        {focus:'motion',text:`${p.axis==='horizontal'?'横':'縦'}へ進むたび、${rule.label}規則です。`,motion:rule.motion},
        {focus:'verify',text:'別の並びでも、同じ向き・同じ角度の回転を確認できます。'},
        {focus:'answer',text:'同じ回転を空欄の直前にも適用します。'},
        {focus:'match',text:'計算した向きと一致する選択肢が正解です。',answerSignature:shapeSig(shape(p,correct))}
      ]};
    return q;
  }
  function countQuestion(seed,attempt,overrides={}){
    const r=rng(`${generatorVersion}:count:${seed}:${attempt}`),ruleId=overrides.ruleId||pick(r,Object.keys(countRules)),rule=rules[ruleId];
    const p={group:'count',axis:overrides.axis||pick(r,['horizontal','vertical']),delta:rule.delta,mark:overrides.mark||pick(r,['circle','square','triangle']),layout:overrides.layout||pick(r,['grid','line','arc']),starts:[]};
    const min=p.delta>0?1:1-p.delta*2,max=p.delta>0?8-p.delta*2:8;
    const candidates=[];for(let n=min;n<=max;n++)candidates.push(n);
    p.starts=overrides.starts||shuffle(r,candidates).slice(0,3);
    const cr=rng(`${generatorVersion}:count-choices:${seed}:${attempt}`),vals=values(p),correct=vals[8],last=p.axis==='horizontal'?vals[7]:vals[5],candidatesWrong=[last,last-p.delta,last+(p.delta>0?-1:1)*Math.abs(p.delta),last+(p.delta>0?1:-1)*(Math.abs(p.delta)===1?2:1)];
    const wrong=[];for(const n of candidatesWrong)if(n>=1&&n<=8&&n!==correct&&!wrong.includes(n))wrong.push(n);
    for(let n=1;n<=8&&wrong.length<3;n++)if(n!==correct&&!wrong.includes(n))wrong.push(n);
    const messages=['変化なしの個数です。隣へ進むたびに数が変わります。','増減する向きが逆です。増えているか減っているかを確かめましょう。','増減幅が異なります。隣り合う2マスの差を数えましょう。'];
    const raw=[{shape:shape(p,correct),feedback:'正解です。隣へ進むたび、同じ数だけ変わっています。'},...wrong.slice(0,3).map((n,i)=>({shape:shape(p,n),feedback:messages[i]}))];
    const choices=shuffle(cr,raw).map((c,i)=>({id:'abcd'[i],...c})),correctChoiceId=choices.find(c=>shapeSig(c.shape)===shapeSig(shape(p,correct))).id;
    const q={generatorVersion,ruleId,seed:String(seed),generatedQuestionId:`G-${generatorVersion}-C-${hash(`${seed}:${attempt}`).toString(36)}`,parameters:p,
      title:'個数の変化',prompt:'右下に入る図形はどれ？',board:vals.map((v,i)=>i===8?null:shape(p,v)),choices,correctChoiceId,
      hints:[{focus:'count',text:'印の形はいったん置いて、個数だけ数えてみよう。'},{focus:'axis',text:`${p.axis==='horizontal'?'横':'縦'}に並ぶマスの個数を、順番に比べてみよう。`}],
      explanationSteps:[
        {focus:'count',text:'まず、各マスの印の個数に注目します。'},
        {focus:'motion',text:`${p.axis==='horizontal'?'横':'縦'}へ進むたび、${rule.label}規則です。`,motion:p.delta>0?'increase':'decrease'},
        {focus:'verify',text:'別の並びでも、隣との差は同じです。'},
        {focus:'answer',text:'同じ増減を空欄の直前にも適用します。'},
        {focus:'match',text:'計算した個数と一致する選択肢が正解です。',answerSignature:shapeSig(shape(p,correct))}
      ]};
    return q;
  }
  function generate(group,seed,overrides={}){
    const discarded=[];
    for(let attempt=0;attempt<40;attempt++){
      const q=(group==='rotation'?rotationQuestion:countQuestion)(seed,attempt,overrides),result=validate(q);
      if(result.valid){q.parameters.generationAttempt=attempt;q.validation={valid:true,attempts:attempt+1,discarded,naturalRules:result.naturalRules};return q;}
      discarded.push({attempt,causes:result.errors});
    }
    const error=new Error(`生成に失敗しました: ${group} / ${seed}`);error.discarded=discarded;throw error;
  }
  function generateSet(mode,seed){
    const groups=mode==='rotation'?Array(8).fill('rotation'):mode==='count'?Array(8).fill('count'):shuffle(rng(`set:${seed}`),[...Array(4).fill('rotation'),...Array(4).fill('count')]);
    const questions=[],seen=new Set();
    for(let i=0;i<groups.length;i++)for(let retry=0;retry<80;retry++){
      const q=generate(groups[i],`${seed}-${i}-${retry}`),fingerprint=JSON.stringify({r:q.ruleId,p:q.parameters,b:q.board,c:q.choices});
      if(!seen.has(fingerprint)){seen.add(fingerprint);questions.push(q);break;}
    }
    if(questions.length!==8)throw Error('重複のない8問セットを作れませんでした');
    return {id:`GS-${generatorVersion}-${hash(`${mode}:${seed}`).toString(36)}`,generatorVersion,mode,seed:String(seed),createdAt:null,questions,index:0,answers:{},hintCounts:{},explanationSteps:{}};
  }
  const reproduce=info=>{
    const make=info.parameters.group==='rotation'?rotationQuestion:countQuestion;
    const q=make(info.seed,Number(info.parameters.generationAttempt)||0,{ruleId:info.ruleId,...info.parameters});
    q.parameters.generationAttempt=Number(info.parameters.generationAttempt)||0;
    const result=validate(q);q.validation={valid:result.valid,attempts:q.parameters.generationAttempt+1,discarded:[],naturalRules:result.naturalRules};return q;
  };
  return {generatorVersion,rules,rotationRules,countRules,generate,generateSet,validate,reproduce,shapeSig,clone};
})();
