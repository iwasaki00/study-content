import {test,expect} from "@playwright/test";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,sep,extname} from "node:path";
import {firstBox,readSnapshot,saved} from "./helpers";

test("本番SWを旧キャッシュから更新し、進捗と未訪問教材のオフライン表示を維持する",async({browser})=>{
  const root=resolve("dist"),source=await readFile(resolve(root,"sw.js"),"utf8");
  const legacy="why-g-release-update-fixture";
  let latest=false;
  const types:Record<string,string>={".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".svg":"image/svg+xml",".json":"application/json"};
  const server=createServer(async(req,res)=>{
    try{
      const pathname=decodeURIComponent(new URL(req.url!,"http://localhost").pathname);
      const file=resolve(root,"."+(pathname==="/"?"/index.html":pathname));
      if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
      const body=pathname==="/sw.js"?(latest?source:source.replace(/const CACHE="[^"]+"/,`const CACHE="${legacy}"`)):await readFile(file);
      res.writeHead(200,{"Content-Type":types[extname(file)]??"application/octet-stream","Cache-Control":"no-store"});res.end(body);
    }catch{res.writeHead(404).end();}
  });
  await new Promise<void>(resolve=>server.listen(0,"127.0.0.1",resolve));
  const address=server.address() as {port:number};
  const context=await browser.newContext();
  try{
    const page=await context.newPage();await page.goto(`http://127.0.0.1:${address.port}/`);
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
    expect(await page.evaluate(()=>caches.keys())).toContain(legacy);
    await firstBox(page);
    await page.getByRole("button",{name:"検査済みの箱を見本に加える",exact:true}).click();await saved(page);
    const before=await readSnapshot(page);
    latest=true;
    await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      const changed=new Promise<void>(resolve=>navigator.serviceWorker.addEventListener("controllerchange",()=>resolve(),{once:true}));
      await reg.update();await changed;
    });
    await expect.poll(()=>page.evaluate(()=>caches.keys())).not.toContain(legacy);
    expect(await readSnapshot(page)).toEqual(before);
    await context.setOffline(true);await page.reload();
    await page.getByRole("button",{name:/^続きから学ぶ/}).first().click();
    await expect(page.locator(".shipping-discovery")).toContainText("不良 → 良品");
    await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
    await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id","CARD-H01");
    const resumed=await readSnapshot(page);
    // 「続きから学ぶ」は最終利用日時だけ更新する。場面・操作結果は同じでなければならない。
    expect(resumed.progress).toEqual({...before.progress,updatedAt:resumed.progress.updatedAt});
    expect(Date.parse(resumed.progress.updatedAt)).toBeGreaterThanOrEqual(Date.parse(before.progress.updatedAt));
    expect(resumed.attempts).toEqual(before.attempts);
    expect(resumed.reviews).toEqual(before.reviews);
  }finally{
    await context.close();await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
  }
});
