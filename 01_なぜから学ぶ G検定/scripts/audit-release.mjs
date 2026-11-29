import {readdir,readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import path from "node:path";
async function files(dir){return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]))).flat();}
const manifest=async(dir)=>new Map(await Promise.all((await files(dir)).map(async f=>[path.relative(dir,f).replaceAll("\\","/"),createHash("sha256").update(await readFile(f)).digest("hex")])));
const a=await manifest("dist"),b=await manifest("app");
const mismatch=[...new Set([...a.keys(),...b.keys()])].filter(k=>a.get(k)!==b.get(k));
const sw=await readFile("dist/sw.js","utf8"),assets=JSON.parse(sw.match(/ASSETS=(\[[^;]+\]);/)[1]);
const missing=assets.filter(asset=>!a.has(asset.replace(/^\.\//,"")));
const links=new Set();
for(const file of await files("src/data"))if(file.endsWith(".ts")&&!file.endsWith(".test.ts")){
 for(const match of (await readFile(file,"utf8")).matchAll(/https?:\/\/[^"\s<>]+/g))links.add(match[0]);
}
const external=[];
const queue=[...links];
await Promise.all(Array.from({length:4},async()=>{while(queue.length){
 const url=queue.shift();
 try{let r=await fetch(url,{method:"HEAD",redirect:"follow",signal:AbortSignal.timeout(12000)});
 if(r.status===405)r=await fetch(url,{method:"GET",redirect:"follow",signal:AbortSignal.timeout(12000)});
 external.push({url,status:r.status,finalUrl:r.url,result:r.status>=200&&r.status<400?"reachable":[404,410].includes(r.status)?"broken":"unverified"});
 }catch(error){external.push({url,result:"unverified",error:error.message});}
}}));
const result={checkedAt:"2026-11-30",files:a.size,identical:mismatch.length===0,mismatch,cacheAssets:assets.length,missing,
 external:external.sort((x,y)=>x.url.localeCompare(y.url))};
await writeFile("docs/RELEASE_AUDIT_v1.0.0.json",JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify({files:result.files,identical:result.identical,missing,external:external.length,
 broken:external.filter(x=>x.result==="broken"),unverified:external.filter(x=>x.result==="unverified").length},null,2));
if(mismatch.length||missing.length||external.some(x=>x.result==="broken"))process.exitCode=1;
