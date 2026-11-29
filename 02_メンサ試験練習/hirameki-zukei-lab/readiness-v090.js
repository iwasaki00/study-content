/* Candidate-review drafts only. Never grants Human Review, device, or rule approval. */
window.LabReadiness=(()=>{
  const KEY='hirameki-zukei-lab:readiness:v1';
  const focus=q=>q.source==='fixed'||q.parameters?.group==='compound-c';
  function create(storage,catalog=window.LabReviewCatalog){
    let text=null,data={version:1,candidates:{}},blocked=false,conflict=false;
    try{ text=storage.getItem(KEY);if(text){const raw=JSON.parse(text);if(raw?.version!==1||!raw.candidates||typeof raw.candidates!=='object'||Array.isArray(raw.candidates))throw Error('schema');
      for(const [id,v] of Object.entries(raw.candidates)){const q=catalog.get(id);if(!q||!v||typeof v!=='object'||typeof v.revealed!=='boolean'||typeof v.alternative!=='string'||v.alternative.length>4000||v.choiceId!==null&&!q.choices.some(c=>c.id===v.choiceId)||v.revealed&&!v.choiceId)throw Error('candidate');}data=raw;
    }}catch{blocked=true;}
    const entry=id=>({...{choiceId:null,revealed:false,alternative:''},...data.candidates[id]});
    function update(id,patch){if(blocked||!catalog.get(id))return false;const next={...entry(id),...patch},q=catalog.get(id);if(typeof next.revealed!=='boolean'||next.choiceId!==null&&!q.choices.some(c=>c.id===next.choiceId)||next.revealed&&!next.choiceId||typeof next.alternative!=='string'||next.alternative.length>4000)return false;
      try{if(storage.getItem(KEY)!==text){conflict=true;return false;}const copy={...data,candidates:{...data.candidates,[id]:next}},raw=JSON.stringify(copy);storage.setItem(KEY,raw);data=copy;text=raw;return true;}catch{return false;}}
    return {KEY,entry,update,get blocked(){return blocked;},get conflict(){return conflict;}};
  }
  return {KEY,focus,create};
})();
