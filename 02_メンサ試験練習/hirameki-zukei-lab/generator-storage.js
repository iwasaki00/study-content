/* 生成問題専用の保存。正式成績のhirameki-zukei-lab:v1とは分離する。 */
window.LabGeneratorStorage=(()=>{
  const KEY='hirameki-zukei-lab:generated:v1',MAX_SETS=6;
  const blank=()=>({version:1,sets:[],activeSetId:null});
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  function create(storage,now=()=>new Date()){
    let data=blank(),persistent=true,recovered=false,snapshot=null,ready=false;
    try{
      snapshot=storage.getItem(KEY);ready=true;
      if(snapshot){
        let raw;try{raw=JSON.parse(snapshot);}catch{raw={};recovered=true;}
        if(!object(raw)||raw.version!==1){raw={};recovered=true;}
        if(Array.isArray(raw.sets))for(const source of raw.sets.slice(-MAX_SETS)){
          if(!object(source)||typeof source.id!=='string'||!['rotation','count','movement','reflection','overlay','mixed','compound','compound-a','compound-b','compound-c'].includes(source.mode)||!Array.isArray(source.questions)||source.questions.length!==8){recovered=true;continue;}
          const questions=[];let valid=true;
          for(const q of source.questions){if(!object(q)||!['gen-1','gen-2','gen-3'].includes(q.generatorVersion)||!window.LabGenerator.validate(q).valid){valid=false;break;}questions.push(q);}
          if(!valid||new Set(questions.map(q=>q.generatedQuestionId)).size!==8){recovered=true;continue;}
          const ids=new Set(questions.map(q=>q.generatedQuestionId)),answers={};
          if(object(source.answers))for(const [id,a] of Object.entries(source.answers))if(ids.has(id)&&object(a)&&questions.find(q=>q.generatedQuestionId===id).choices.some(c=>c.id===a.choiceId)&&typeof a.correct==='boolean')answers[id]={choiceId:a.choiceId,correct:a.correct,hints:Number.isInteger(a.hints)?Math.max(0,Math.min(2,a.hints)):0,answeredAt:Number.isFinite(a.answeredAt)?a.answeredAt:null,generatorVersion:questions.find(q=>q.generatedQuestionId===id).generatorVersion};
          const hintCounts={},explanationSteps={};
          for(const id of ids){const q=questions.find(item=>item.generatedQuestionId===id),maxStep=Math.max(0,q.explanationSteps.length-1);hintCounts[id]=Number.isInteger(source.hintCounts?.[id])?Math.max(0,Math.min(2,source.hintCounts[id])):0;explanationSteps[id]=Number.isInteger(source.explanationSteps?.[id])?Math.max(0,Math.min(maxStep,source.explanationSteps[id])):0;}
          const index=Math.max(0,Math.min(7,Number.isInteger(source.index)?source.index:0));
          data.sets.push({id:source.id,generatorVersion:typeof source.generatorVersion==='string'?source.generatorVersion:questions[0].generatorVersion,mode:source.mode,seed:String(source.seed||''),createdAt:Number.isFinite(source.createdAt)?source.createdAt:null,questions,index,answers,hintCounts,explanationSteps});
        }
        if(data.sets.some(s=>s.id===raw.activeSetId))data.activeSetId=raw.activeSetId;
      }
    }catch{persistent=false;}
    function save(){
      try{
        const current=storage.getItem(KEY);
        if(ready&&current!==snapshot){
          if(typeof window.dispatchEvent==='function'&&typeof window.CustomEvent==='function')window.dispatchEvent(new window.CustomEvent('lab-generator-storage-conflict'));
          return false;
        }
        const next=JSON.stringify(data);storage.setItem(KEY,next);snapshot=next;ready=true;persistent=true;
      }catch{persistent=false;}
      return persistent;
    }
    const active=()=>data.sets.find(s=>s.id===data.activeSetId)||null;
    function begin(mode,seed=String(now().getTime())){
      const set=window.LabGenerator.generateSet(mode,seed);set.createdAt=now().getTime();
      data.sets.push(set);data.sets=data.sets.slice(-MAX_SETS);data.activeSetId=set.id;save();return set;
    }
    function answer(questionId,choiceId){
      const set=active(),q=set?.questions.find(q=>q.generatedQuestionId===questionId);
      if(!q||set.answers[questionId]||!q.choices.some(c=>c.id===choiceId))return null;
      const result={choiceId,correct:choiceId===q.correctChoiceId,hints:set.hintCounts[questionId]||0,answeredAt:now().getTime(),generatorVersion:q.generatorVersion};
      set.answers[questionId]=result;save();return result;
    }
    function hint(questionId){const set=active();if(!set||set.answers[questionId])return 0;set.hintCounts[questionId]=Math.min(2,(set.hintCounts[questionId]||0)+1);save();return set.hintCounts[questionId];}
    function explain(questionId,delta){const set=active(),q=set?.questions.find(q=>q.generatedQuestionId===questionId);if(!q||!set.answers[questionId])return 0;const max=q.explanationSteps.length-1;set.explanationSteps[questionId]=Math.max(0,Math.min(max,(set.explanationSteps[questionId]||0)+delta));save();return set.explanationSteps[questionId];}
    function explainTo(questionId,step){const set=active(),q=set?.questions.find(q=>q.generatedQuestionId===questionId);if(!q||!set.answers[questionId])return 0;set.explanationSteps[questionId]=Math.max(0,Math.min(q.explanationSteps.length-1,Number(step)||0));save();return set.explanationSteps[questionId];}
    function advance(){const set=active();if(!set)return null;const q=set.questions[set.index],last=q.explanationSteps.length-1;if(!set.answers[q.generatedQuestionId]||(set.explanationSteps[q.generatedQuestionId]||0)<last)return set;set.index=Math.min(8,set.index+1);save();return set;}
    function leave(){data.activeSetId=null;save();}
    return {get data(){return data;},get persistent(){return persistent;},get recovered(){return recovered;},active,begin,answer,hint,explain,explainTo,advance,leave,save};
  }
  return {KEY,MAX_SETS,create};
})();
