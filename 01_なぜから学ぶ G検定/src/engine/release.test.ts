import {it,expect} from "vitest";
import {readFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
import vm from "node:vm";
it("本番Service Workerは全ローカル資産を登録し、更新時に旧教材キャッシュだけを削除する",async()=>{
  const source=readFileSync("dist/sw.js","utf8");
  const handlers:Record<string,(event:{waitUntil:(p:Promise<unknown>)=>void})=>void>={};
  const removed:string[]=[],added:string[]=[];
  let claimed=false,skipped=false;
  vm.runInNewContext(source,{
    self:{addEventListener:(name:string,fn:typeof handlers[string])=>{handlers[name]=fn;},
      skipWaiting:()=>{skipped=true;},clients:{claim:()=>{claimed=true;}}},
    caches:{open:async()=>({addAll:async(urls:string[])=>{added.push(...urls);}}),
      keys:async()=>["why-g-obsolete","unrelated-cache"],
      delete:async(key:string)=>{removed.push(key);return true;}},
  });
  let task:Promise<unknown>=Promise.resolve();
  handlers.install({waitUntil:p=>{task=p;}});await task;
  expect(skipped).toBe(true);expect(added.length).toBeGreaterThan(50);
  expect(added.some(s=>s.includes("Supplement-")&&s.endsWith(".js"))).toBe(true);
  for(const asset of added)expect(existsSync(resolve("dist",asset))).toBe(true);
  handlers.activate({waitUntil:p=>{task=p;}});await task;
  expect(removed).toEqual(["why-g-obsolete"]);expect(claimed).toBe(true);
});
