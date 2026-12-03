const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib'),{chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const dir='fixed-review-package-v0.9.0',m=JSON.parse(fs.readFileSync(dir+'/manifest.json')),checks=[];let assertions=0;
const ok=(v,s)=>{assert(v,s);assertions++;};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
ok(m.rows.length===16&&new Set(m.rows.map(r=>r.id)).size===16,'unique 16');
for(const [f,h] of Object.entries(m.sourceHashes))ok(hash(fs.readFileSync(f))===h,'source immutable '+f);
const crcTable=Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;}),crc=b=>{let c=0xffffffff;for(const n of b)c=crcTable[(c^n)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
const files=[];
for(const r of m.rows){
 ok(r.configuredMatches&&r.minimumPredictedIds.length===1&&r.minimumPredictedIds[0]===r.configuredAnswerId,r.id+' independent unique selected answer');
 const wrong=r.choices.filter(c=>c.id!==r.configuredAnswerId);ok(wrong.length===3,r.id+' wrong count');ok(r.explanationImages.length===r.steps.length,r.id+' all steps');
 for(const file of [r.questionImage,...r.explanationImages,r.comparisonImage,...r.motionImages]){
  const b=fs.readFileSync(path.join(dir,file));ok(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),'PNG '+file);
  let off=8,blocks=[];while(off<b.length){const n=b.readUInt32BE(off),tag=b.toString('ascii',off+4,off+8),end=off+8+n;ok(crc(b.subarray(off+4,end))===b.readUInt32BE(end),'CRC '+file);if(tag==='IDAT')blocks.push(b.subarray(off+8,end));off=end+4;}ok(off===b.length&&zlib.inflateSync(Buffer.concat(blocks)).length>1000,'decode '+file);ok(b.readUInt32BE(16)>=720,'readable image resolution '+file);files.push({file,sha256:hash(b)});
 }
}
const html=fs.readFileSync(dir+'/index.html','utf8');for(const x of html.matchAll(/(?:src|href)="([^"#]+)"/g))ok(fs.existsSync(path.join(dir,x[1])),'link '+x[1]);
(async()=>{
for(const [engine,name] of [[chromium,'chromium'],[webkit,'webkit']]){
 const browser=await engine.launch();try{const context=await browser.newContext();await context.addInitScript(()=>{for(const m of ['setItem','removeItem','clear'])Storage.prototype[m]=()=>{throw Error('read-only verification');};});const p=await context.newPage();
 for(const width of [320,375,390,430])for(const r of m.rows){
  await p.setViewportSize({width,height:844});await p.goto('http://127.0.0.1:8043/QUALITY-REVIEW-v0.7.2.html#'+r.id);
  await p.locator('#candidate-mode').waitFor();
  const result=await p.evaluate(()=>{
   const issues=[];if(document.documentElement.scrollWidth>innerWidth)issues.push('overflow');
   if(document.querySelector('.choice.correct')||document.querySelector('#revealed-explanation'))issues.push('answer leaked');
   for(const svg of document.querySelectorAll('.board svg,.choices svg')){const b=svg.getBoundingClientRect();if(b.left<0||b.right>innerWidth+.5)issues.push('shape clipped');}
   for(const button of document.querySelectorAll('.choice')){const b=button.getBoundingClientRect();if(b.height<44||b.width<44)issues.push('tap area');}
   return {issues,choices:document.querySelectorAll('.choice').length,storage:localStorage.length};
  });ok(result.choices===4&&result.issues.length===0&&result.storage===0,r.id+' '+name+' '+width+' question screen');checks.push({engine:name,width,id:r.id,...result});
 }console.log(name+' question-screen PASS: 64 cases, blind 4 choices, no storage writes');}finally{await browser.close();}
}
const result={status:'PASS',assertions,questions:16,questionImages:16,explanationImages:52,comparisonImages:16,motionImages:144,pngs:files.length,questionScreens:checks,stepsPhaseCases:m.browserCases,files,humanReviewPerformed:false,deviceTest:false};
fs.writeFileSync(dir+'/verification.json',JSON.stringify(result,null,2)+'\n');console.log('FIXED PACKAGE VERIFIED '+assertions+' checks, '+files.length+' images');
})().catch(e=>{console.error(e);process.exitCode=1;});
