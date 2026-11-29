/* Human Review results are isolated from learning records and generated-set progress. */
window.LabReviewStorage=(()=>{
  const KEY='hirameki-zukei-lab:review:v1',VERSION=2;
  const CHECKS=['natural','unique','choices','visible','explanation','learning'];
  const STATUSES=['unreviewed','pass','fail'];
  const FAIL_REASONS=['ambiguous','hard-to-see','explanation','answer-choice','unnatural','other'];
  const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
  const blank=()=>({version:VERSION,updatedAt:null,revision:0,resumeId:null,reviews:{},quarantine:{questions:{},rules:{}}});
  const emptyChecks=()=>Object.fromEntries(CHECKS.map(key=>[key,false]));
  function meta(item){return {problemId:item.reviewId,generatorVersion:item.generatorVersion,seed:item.seed==null?null:String(item.seed),ruleId:String(item.ruleId||'')};}
  function sameMeta(a,b){return a.problemId===b.problemId&&a.generatorVersion===b.generatorVersion&&String(a.seed??'')===String(b.seed??'')&&a.ruleId===b.ruleId;}
  function sanitizeEntry(value,item){
    if(!object(value)||!STATUSES.includes(value.status))return null;
    const base=meta(item),incoming={problemId:String(value.problemId||base.problemId),generatorVersion:String(value.generatorVersion||base.generatorVersion),seed:value.seed==null?base.seed:String(value.seed),ruleId:String(value.ruleId||base.ruleId)};
    if(!sameMeta(base,incoming))return null;
    const status=value.status,checks=Object.fromEntries(CHECKS.map(key=>[key,Boolean(value.checks?.[key])]));
    return {...base,status,checks,comment:String(value.comment||'').slice(0,4000),failReasons:FAIL_REASONS.filter(key=>value.failReasons?.includes?.(key)),quarantineScope:['question','rule'].includes(value.quarantineScope)?value.quarantineScope:'question',updatedAt:Number.isFinite(value.updatedAt)?value.updatedAt:null,reviewerConfirmed:Boolean(value.reviewerConfirmed&&status!=='unreviewed')};
  }
  function sanitize(raw,catalog){
    const out=blank(),source=object(raw)&&object(raw.reviews)?raw.reviews:{};
    for(const item of catalog.items){const entry=sanitizeEntry(source[item.reviewId],item);if(entry)out.reviews[item.reviewId]=entry;}
    out.updatedAt=Number.isFinite(raw?.updatedAt)?raw.updatedAt:null;out.revision=Number.isInteger(raw?.revision)?Math.max(0,raw.revision):0;
    out.resumeId=catalog.byId.has(raw?.resumeId)?raw.resumeId:null;
    rebuildQuarantine(out,catalog);return out;
  }
  function rebuildQuarantine(data,catalog){
    data.quarantine={questions:{},rules:{}};
    for(const [id,entry] of Object.entries(data.reviews)){
      const item=catalog.get(id);if(!item||item.source!=='generated'||entry.status!=='fail'||!entry.reviewerConfirmed)continue;
      if(entry.quarantineScope==='rule')data.quarantine.rules[`${item.generatorVersion}|${item.ruleId}`]={problemId:id,updatedAt:entry.updatedAt};
      else data.quarantine.questions[catalog.fingerprint(item)]={problemId:id,updatedAt:entry.updatedAt};
    }
  }
  function create(storage,catalog=window.LabReviewCatalog,now=()=>Date.now()){
    let rawText=null,data=blank(),persistent=true,recovered=false,conflict=false;
    try{rawText=storage.getItem(KEY);data=sanitize(rawText?JSON.parse(rawText):null,catalog);if(rawText&&JSON.parse(rawText)?.version!==VERSION)recovered=true;}catch{data=blank();recovered=true;}
    const entry=id=>data.reviews[id]||{...meta(catalog.get(id)),status:'unreviewed',checks:emptyChecks(),comment:'',failReasons:[],quarantineScope:'question',updatedAt:null,reviewerConfirmed:false};
    function save(){
      try{const current=storage.getItem(KEY);if(current!==rawText&&rawText!==null){conflict=true;return false;}data.updatedAt=now();data.revision++;rebuildQuarantine(data,catalog);const next=JSON.stringify(data);storage.setItem(KEY,next);rawText=next;persistent=true;return true;}catch{persistent=false;return false;}
    }
    function update(id,patch){
      const item=catalog.get(id);if(!item)return false;const current=entry(id),next=sanitizeEntry({...current,...patch,updatedAt:now()},item);if(!next)return false;
      if(next.status==='pass'&&!CHECKS.every(key=>next.checks[key]))return false;
      if(next.status==='fail'&&!next.failReasons.length&&!next.comment.trim())return false;
      next.reviewerConfirmed=next.status!=='unreviewed';data.reviews[id]=next;data.resumeId=id;return save();
    }
    function progress(list=catalog.items){const counts={pass:0,fail:0,unreviewed:0,total:list.length};for(const item of list)counts[entry(item.reviewId).status]++;return counts;}
    function exportData(){return JSON.stringify(data,null,2);}
    function exportCSV(){
      const quote=value=>`"${String(value??'').replaceAll('"','""')}"`;
      const rows=[['problemId','generatorVersion','seed','ruleId','status','failReasons','comment','updatedAt']];
      for(const item of catalog.items){const value=entry(item.reviewId);rows.push([item.reviewId,item.generatorVersion,item.seed??'',item.ruleId,value.status,value.failReasons.join(';'),value.comment,value.updatedAt??'']);}
      return rows.map(row=>row.map(quote).join(',')).join('\r\n');
    }
    function previewImport(raw){
      const parsed=sanitize(raw,catalog),result={valid:[],invalid:[],newEntries:[],same:[],conflicts:[]};
      const source=object(raw)&&object(raw.reviews)?raw.reviews:{};
      for(const [id,value] of Object.entries(source)){
        const item=catalog.get(id);if(!item){result.invalid.push({id,reason:'対象106問に含まれない問題ID'});continue;}
        const imported=sanitizeEntry(value,item);if(!imported){result.invalid.push({id,reason:'問題ID・generatorVersion・seed・ruleIdが一致しない'});continue;}
        result.valid.push(id);const current=entry(id),a=JSON.stringify({...current,updatedAt:null}),b=JSON.stringify({...imported,updatedAt:null});
        if(!data.reviews[id])result.newEntries.push({id,current,imported});else if(a===b)result.same.push({id,current,imported});else result.conflicts.push({id,current,imported});
      }return result;
    }
    function applyImport(preview,choices={}){
      for(const row of preview.newEntries)if(choices[row.id]!=='keep')data.reviews[row.id]=row.imported;
      for(const row of preview.conflicts)if(choices[row.id]==='import')data.reviews[row.id]=row.imported;
      return save();
    }
    return {KEY,VERSION,CHECKS,FAIL_REASONS,get data(){return data;},get persistent(){return persistent;},get recovered(){return recovered;},get conflict(){return conflict;},entry,update,progress,save,exportData,exportCSV,previewImport,applyImport,rebuildQuarantine:()=>rebuildQuarantine(data,catalog)};
  }
  return {KEY,VERSION,CHECKS,STATUSES,FAIL_REASONS,blank,sanitize,create,sameMeta};
})();
