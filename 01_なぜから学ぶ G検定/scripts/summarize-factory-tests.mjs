import{readFileSync,writeFileSync,readdirSync}from'node:fs';
const decode=b=>(b[1]===0||(b[0]===255&&b[1]===254)?b.toString('utf16le'):b.toString('utf8')).replace(/^\uFEFF/,'');
const read=p=>JSON.parse(decode(readFileSync(p)));
const fullFile='tmp/e2e-v102-complete.json',targetedFile='tmp/factory-v102-targeted.json';
const full=read(fullFile),targeted=read(targetedFile),projects={};
function visit(s){for(const t of s.tests??[])projects[t.projectName]=(projects[t.projectName]??0)+1;for(const x of s.specs??[])visit(x);for(const x of s.suites??[])visit(x);}
visit(full);
const result={version:'1.0.2',checkedAt:'2026-12-03',unit:{command:'npm test',files:16,passed:140},full:{file:fullFile,stats:full.stats,projects},targeted:{checkedAt:'2026-11-30',file:targetedFile,stats:targeted.stats,includedInFull:true},build:read('docs/FACTORY_BUILD_AUDIT_v1.0.2.json'),menu:{checkedAt:'2026-12-03',chromium:'PASS',webkit:'PASS',offline:true},screenshots:readdirSync('docs/screenshots/v1.0.2/scenes').filter(f=>f.endsWith('.png')).length,review:{userVisualReview:'pending',iPhonePhysicalDevice:'not verified'}};
writeFileSync('docs/FACTORY_TEST_RESULTS_v1.0.2.json',JSON.stringify(result,null,2)+'\n');
for(const p of[fullFile,targetedFile])writeFileSync(p,decode(readFileSync(p)).replaceAll('\r\n','\n'));
console.log(JSON.stringify({unit:result.unit,full:result.full.stats,projects,scenes:result.screenshots},null,2));
if(full.stats.unexpected||full.stats.skipped||full.stats.flaky||result.screenshots!==108)process.exitCode=1;
