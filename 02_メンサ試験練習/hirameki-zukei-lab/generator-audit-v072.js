/* Independent, bounded pre-audit. It finds risks; it does not prove mathematical uniqueness. */
window.LabGeneratorAudit=(()=>{
  const sig=shape=>window.LabGenerator.shapeSig?window.LabGenerator.shapeSig(shape):JSON.stringify(shape);
  const SCOPE=Object.freeze({
    rotation:['90°時計回り','90°反時計回り','180°回転','変化なし','左右・上下反転（非対称図形のD4モデル）'],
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
    const candidates=[];
    const norm=x=>(x%360+360)%360,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const checkAxis=(axis,apply,value)=>{const edges=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const i=r*3+c,j=axis==='horizontal'?i+1:i+3;if((axis==='horizontal'?c<2:r<2)&&j<8)edges.push([i,j]);}return edges.every(([i,j])=>eq(apply(value(q.board[i])),value(q.board[j])));};
    if(['rotation','count','movement'].includes(group))for(const axis of ['horizontal','vertical']){
      if(group==='rotation'||group==='count')for(const delta of group==='rotation'?[90,-90,180,0]:[-2,-1,0,1,2]){const value=s=>group==='rotation'?s.direction:s.count,apply=x=>group==='rotation'?norm(x+delta):x+delta;if(checkAxis(axis,apply,value))candidates.push({axis,delta,predicted:apply(value(q.board[axis==='horizontal'?7:5]))});}
      if(group==='movement')for(const [direction,dx,dy] of [['right',1,0],['left',-1,0],['up',0,-1],['down',0,1]])for(const amount of [1,2])for(const wrap of [false,true]){const n=q.parameters.size,apply=position=>{let x=position%n+dx*amount,y=Math.floor(position/n)+dy*amount;if(wrap){x=(x%n+n)%n;y=(y%n+n)%n;}return x<0||y<0||x>=n||y>=n?null:y*n+x;};if(checkAxis(axis,apply,s=>s.position))candidates.push({axis,direction,amount,wrap,predicted:apply(q.board[axis==='horizontal'?7:5].position)});}
    }
    if(group==='overlay'||group==='compound-c'){
      const rotate=(cells,angle)=>cells.map(i=>{let x=i%3,y=Math.floor(i/3);for(let k=0;k<norm(angle)/90;k++)[x,y]=[2-y,x];return y*3+x;}).sort((a,b)=>a-b);
      const merge=(a,b,op)=>Array.from({length:9},(_,i)=>i).filter(i=>op==='or'?a.includes(i)||b.includes(i):op==='and'?a.includes(i)&&b.includes(i):a.includes(i)!==b.includes(i));
      for(const angle of group==='compound-c'?[0,90,180,270]:[0])for(const operation of ['or','and','xor'])if([0,1].every(r=>eq(merge(rotate(q.board[r*3].cells,angle),q.board[r*3+1].cells,operation),[...q.board[r*3+2].cells].sort((a,b)=>a-b))))candidates.push({angle,operation,predicted:merge(rotate(q.board[6].cells,angle),q.board[7].cells,operation)});
      if(group==='compound-c')for(const angle of [90,180,270])for(const operation of ['or','and','xor'])if([0,1].every(r=>eq(rotate(merge(q.board[r*3].cells,q.board[r*3+1].cells,operation),angle),[...q.board[r*3+2].cells].sort((a,b)=>a-b))))candidates.push({angle,operation,order:'重ね合わせ→結果を回転',predicted:rotate(merge(q.board[6].cells,q.board[7].cells,operation),angle)});
    }
    if(group==='compound-a')for(const axis of ['horizontal','vertical'])for(const angle of [0,90,180,270])for(const delta of [-2,-1,0,1,2]){
      const apply=s=>({angle:norm(s.angle+angle),count:s.count+delta}),value=s=>({angle:s.angle,count:s.count});if(checkAxis(axis,apply,value))candidates.push({axis,angle,delta,predicted:apply(q.board[axis==='horizontal'?7:5])});
    }
    // D4 on two distinct labelled basis landmarks. Known asymmetric figures only;
    // unknown geometry is deliberately left for Human Review.
    const orientation=s=>{if(s.kind==='gen-rotation'){const a=norm(s.direction)*Math.PI/180;return [Math.round(Math.cos(a)),Math.round(Math.sin(a)),Math.round(-Math.sin(a)),Math.round(Math.cos(a))];}return ({original:[1,0,0,1],'mirror-x':[-1,0,0,1],'mirror-y':[1,0,0,-1],'rotate-180':[-1,0,0,-1]})[s.state||s.mirror];};
    const ops={cw:([x,y,u,v])=>[-y,x,-v,u],ccw:([x,y,u,v])=>[y,-x,v,-u],half:([x,y,u,v])=>[-x,-y,-u,-v],mirrorX:([x,y,u,v])=>[-x,y,-u,v],mirrorY:([x,y,u,v])=>[x,-y,u,-v]};
    if(['rotation','reflection'].includes(group))for(const axis of ['horizontal','vertical'])for(const [operation,apply] of Object.entries(ops)){
      if(checkAxis(axis,s=>apply(s),orientation)){const predicted=apply(orientation(q.board[axis==='horizontal'?7:5]));if(group==='reflection'||operation.startsWith('mirror'))candidates.push({axis,operation,predicted,orientationModel:true});}
    }
    if(group==='compound-b')for(const axis of ['horizontal','vertical'])for(const [direction,dx,dy] of [['right',1,0],['left',-1,0],['up',0,-1],['down',0,1]])for(const amount of [1,2])for(const wrap of [false,true])for(const mirror of ['x','y'])for(const pattern of ['constant','alternate']){
      const n=q.parameters.size,transform=(s,step)=>{const sign=pattern==='alternate'&&step===1?-1:1;let x=s.position%n+sign*dx*amount,y=Math.floor(s.position/n)+sign*dy*amount;if(wrap){x=(x%n+n)%n;y=(y%n+n)%n;}return {position:x<0||y<0||x>=n||y>=n?null:y*n+x,mirror:s.mirror==='original'?mirror:'original'};};
      let valid=true;for(let line=0;line<3;line++)for(let step=0;step<2;step++){const i=axis==='horizontal'?line*3+step:step*3+line,j=i+(axis==='horizontal'?1:3);if(j<8&&!eq(transform(q.board[i],step),{position:q.board[j].position,mirror:q.board[j].mirror}))valid=false;}
      if(valid)candidates.push({axis,direction,amount,wrap,mirror,pattern,orders:['move→reflect','reflect→move（独立特徴なので同値）'],predicted:transform(q.board[axis==='horizontal'?7:5],1)});
    }
    for(const c of candidates)c.choiceIds=choices.filter(({shape:s})=>c.orientationModel?eq(orientation(s),c.predicted):group==='rotation'?s.direction===c.predicted:group==='count'?s.count===c.predicted:group==='movement'?s.position===c.predicted:group==='compound-a'?s.angle===c.predicted.angle&&s.count===c.predicted.count:group==='compound-b'?s.position===c.predicted.position&&s.mirror===c.predicted.mirror:eq([...(s.cells||[])].sort((a,b)=>a-b),c.predicted)).map(c=>c.id);
    if(group==='compound-a'||group==='compound-b'){
      const keys=group==='compound-a'?['angle','count']:['position','mirror'];for(const feature of keys){const ids=choices.filter(c=>c.shape[feature]===answer?.shape[feature]).map(c=>c.id);if(ids.length===1)flags.push({code:'partial-choice',level:'review',text:`${feature}だけで選択肢${ids.join(',')}に絞れます。`});}
    }
    const predictions=new Set(candidates.map(c=>JSON.stringify(c.choiceIds)));
    if(predictions.size>1)flags.push({code:'alternative-answer',level:'high',text:'検査した別規則から異なる答えが予測されます。'});
    else if(candidates.length>1)flags.push({code:'alternative-description',level:'review',text:'同じ答えを導く規則の表現が複数あります。人による自然さの確認が必要です。'});
    const family=group.startsWith?.('compound-')?'compound':group==='overlay'?'overlay':group==='movement'?'movement':group==='count'?'count':'rotation';
    const classification=!candidates.length?'検査不能・要Human Review':flags.length||candidates.length>1?'代替規則候補あり':'検査範囲内で一意';
    return {status:flags.some(f=>f.level==='high')?'priority':'no-risk-detected',classification,flags,candidates,scope:SCOPE[family],limitations:'任意の周期・非線形規則、未知図形の画素同値性は検査不能です。非対称図形の向きはラベル付き基底2点のD4モデルで比較。独立特徴の操作順は交換可能です。',disclaimer:'検査範囲内の事前評価です。正解の一意性を数学的に保証しません。'};
  }
  return {audit,SCOPE};
})();
