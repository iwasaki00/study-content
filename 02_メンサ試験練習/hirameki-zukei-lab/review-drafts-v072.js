window.LabReviewDrafts=(()=>{
  const prefix='hirameki-zukei-lab:review:draft:',tab=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`;
  const key=id=>prefix+encodeURIComponent(id)+':'+tab;
  function all(id){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(prefix+encodeURIComponent(id)+':')){try{const d=JSON.parse(localStorage.getItem(k));if(d?.id===id&&d.patch)out.push({...d,key:k});}catch{}}}}catch{}return out.sort((a,b)=>b.at-a.at);}
  function save(id,patch){try{localStorage.setItem(key(id),JSON.stringify({id,patch,at:Date.now(),tab}));return true;}catch{return false;}}
  function clear(id){try{localStorage.removeItem(key(id));}catch{}}
  return {all,save,clear,tab};
})();
