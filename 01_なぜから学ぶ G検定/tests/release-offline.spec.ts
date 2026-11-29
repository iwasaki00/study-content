import {test,expect,type Page} from "@playwright/test";
import {readSnapshot,saved} from "./helpers";
async function images(page:Page){
  for(const image of await page.locator("main img:visible").all())
    await expect.poll(()=>image.evaluate((n:HTMLImageElement)=>n.complete&&n.naturalWidth>0)).toBe(true);
}
for(const episode of [8,9])test(`未訪問の第${episode}話を初回取得後のオフラインで完走し、本文・挿絵・実計算を利用できる`,async({page,context})=>{
  await page.goto("/");
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  const chunk=episode===8?"LanguageEpisode":"GenerativeEpisode";
  expect(await page.evaluate(name=>performance.getEntriesByType("resource").some(e=>e.name.includes(name)),chunk)).toBe(false);
  await context.setOffline(true);
  const click=async(name:string)=>{await page.getByRole("button",{name,exact:true}).click();await images(page);};
  await click("コース");
  await page.locator(episode===8?".language-course":".generative-course").getByRole("button",{name:`第${episode}話を始める`,exact:true}).click();
  await images(page);
  if(episode===8){
    for(const name of ["どんな言葉？","文章を分けてみる","言葉を数値にする","周りとの関係を計算する"])await click(name);
    await expect(page.getByTestId("attention-output")).toBeVisible();
    await click("Transformer全体を見る");await click("第8話をまとめる");
  }else{
    await click("文章の続きを見てみる");await click("1トークンずつ作ってみる");
    for(let i=0;i<6;i++){await click("1トークン生成");await saved(page);}
    expect((await readSnapshot(page)).generative.tokens).toHaveLength(6);
    for(const name of ["選ばれやすさを変える","候補の絞り方を見る","同じ書き出しで比べる","結果を比較する","文章の正しさを考える"])await click(name);
  }
  await click("ここで終える");await saved(page);
  const state=await readSnapshot(page);
  expect(episode===8?state.language.completed:state.generative.completed).toBe(true);
  await page.reload();
  await expect(page.getByRole("button",{name:"コース",exact:true})).toBeVisible();
  await context.setOffline(false);
});
