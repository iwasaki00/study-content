import {test,expect,type Page} from "@playwright/test";
import {compareTransport,routeDrawing} from "../src/engine/episode";
import {sortingA,sortingB} from "../src/data/evaluation";
async function capture(page:Page,name:string){
  await page.locator("main img").evaluateAll(nodes=>Promise.all(nodes.map(n=>(n as HTMLImageElement).decode())));
  await page.locator("main svg image").evaluateAll(nodes=>Promise.all(nodes.map(n=>new Promise<void>((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve();image.onerror=()=>reject(Error(n.getAttribute("href")!));image.src=n.getAttribute("href")!;
  }))));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  for(const figure of await page.locator(".factory-artwork").all()){
    const a=await figure.boundingBox();expect(a!.x).toBeGreaterThanOrEqual(0);expect(a!.x+a!.width).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  }
  await page.screenshot({path:`docs/screenshots/v1.0.1/${name}-${test.info().project.name}.png`,fullPage:true,animations:"disabled"});
}
async function setup(page:Page,width:number){
  await page.setViewportSize({width,height:844});await page.goto("/");
  if(width===320){
    const size=await page.locator("main").evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
    // 本文・操作・説明欄を拡大する。100箱の小記号はSVGの軸と同様、図の尺度を保つ。
    await page.addStyleTag({content:`main{font-size:${size*1.5}px}main :is(p,button,summary,figcaption,strong,li,.factory-evaluation-labels){font-size:inherit!important}`});
  }
}
for(const width of [390,320]){
 test(`${width}px${width===320?"文字150%":""}：冒頭・誤判定・再判定から搬送と出荷まで画風と計算を保持する`,async({page,context})=>{
  await setup(page,width);
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await page.getByRole("button",{name:/^3分で全体像を見る/}).click();await click("第1話で、AIの学び方を試す");
  await capture(page,`01-prologue-${width}`);
  await click("仕分け台へ行く");await capture(page,`02-trial-${width}`);
  await click("最初の箱を流す");await expect(page.locator(".pixel-sorting-canvas")).toHaveAttribute("data-verdict","不良");
  await capture(page,`03-misclassified-${width}`);
  await click("検査済みの箱を見本に加える");await expect(page.locator(".pixel-sorting-canvas")).toHaveAttribute("data-verdict","良品");
  await capture(page,`04-reclassified-${width}`);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await context.setOffline(true);
  await click("搬送の様子を見る");await capture(page,`05-transport-${width}`);
  await click("似た搬送記録をまとめる");await capture(page,`06-grouped-${width}`);
  await click("別の搬送経路を試す");
  await expect(page.locator('[data-route-line="A"]')).toHaveAttribute("points",routeDrawing(compareTransport("speed")[0].frames));
  await expect(page.locator('[data-route-line="B"]')).toHaveAttribute("points",routeDrawing(compareTransport("speed")[1].frames));
  await click("2つの運び方を比べる");await capture(page,`07-routes-${width}`);
  await click("出荷を見届ける");await capture(page,`08-ending-${width}`);
  await context.setOffline(false);
 });
 test(`${width}px${width===320?"文字150%":""}：第2話の画像と100箱のデータ別判定が一致する`,async({page,context})=>{
  await setup(page,width);
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await context.setOffline(true);
  await click("コース");await page.locator(".evaluation-course").getByRole("button",{name:"第2話を始める",exact:true}).click();
  await capture(page,`09-evaluation-intro-${width}`);
  await click("100箱を流す");
  const rows=page.locator("[data-evaluation-box]");await expect(rows).toHaveCount(100);
  expect(await rows.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-evaluation-box'),n.getAttribute('data-actual'),n.getAttribute('data-predicted')]))).toEqual(sortingA.map(r=>[r.id,r.actual,r.predicted]));
  await expect(page.locator("[data-inspected-destination]")).toHaveAttribute("data-inspected-destination","良品");
  await capture(page,`10-evaluation-miss-${width}`);
  await click("別の仕分け設定で試す");
  const overflowing=await page.locator(".evaluation-box-grid span").evaluateAll(nodes=>nodes.filter(n=>{
    const range=document.createRange();range.selectNodeContents(n);const text=range.getBoundingClientRect(),cell=n.getBoundingClientRect();
    return text.left<cell.left-1||text.right>cell.right+1||text.top<cell.top-1||text.bottom>cell.bottom+1;
  }).length);
  expect(overflowing).toBe(0);
  expect(await rows.evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('data-evaluation-box'),n.getAttribute('data-predicted')]))).toEqual(sortingB.map(r=>[r.id,r.predicted]));
  await expect(page.locator("[data-inspected-destination]")).toHaveAttribute("data-inspected-destination","不良");
  await capture(page,`11-evaluation-comparison-${width}`);
  await click("見るべき数字を振り返る");await capture(page,`12-evaluation-ending-${width}`);
  await context.setOffline(false);
 });
}
