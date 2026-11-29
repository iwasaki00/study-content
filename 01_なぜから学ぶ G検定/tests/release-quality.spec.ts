import {test,expect} from "@playwright/test";
import {firstBox,readSnapshot,saved} from "./helpers";
test("不正な補完記録を持つJSONの復元を拒否し、既存進捗を維持する",async({page})=>{
  await page.goto("/");await firstBox(page);await saved(page);
  const before=await readSnapshot(page);
  await page.getByRole("button",{name:"← 戻る・途中終了",exact:true}).click();
  await page.getByRole("button",{name:"記録",exact:true}).click();
  await page.getByLabel("JSONから復元").setInputFiles({name:"invalid.json",mimeType:"application/json",
    buffer:Buffer.from(JSON.stringify({...before,supplement:0}))});
  await expect(page.getByText("バックアップの形式または整合性が不正です。保存内容は変更していません。",{exact:true})).toBeVisible();
  expect(await readSnapshot(page)).toEqual(before);
});
test("教材チャンク取得失敗を表示し、再読み込み後に保存状態から復帰できる",async({browser})=>{
  const context=await browser.newContext({serviceWorkers:"block"});
  const page=await context.newPage();
  await context.route("**/assets/Supplement-*.js",route=>route.abort());
  await page.goto("http://127.0.0.1:4173/");
  await page.getByRole("button",{name:"知識マップ",exact:true}).click();
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  await expect(page.getByRole("alert")).toContainText("教材を表示できませんでした");
  await context.unroute("**/assets/Supplement-*.js");
  await page.getByRole("button",{name:"再読み込みして復帰する",exact:true}).click();
  await page.getByRole("button",{name:"知識マップ",exact:true}).click();
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id","CARD-H01");
  await context.close();
});
test("教材移動時の未取得チャンクを待つ間、読み込み状態が表示される",async({browser})=>{
  const context=await browser.newContext({serviceWorkers:"block"});
  const page=await context.newPage();
  let release=()=>{};
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await context.route("**/assets/Supplement-*.js",async route=>{await gate;await route.continue();});
  try{
    await page.goto("http://127.0.0.1:4173/");
    await page.getByRole("button",{name:"知識マップ",exact:true}).click();
    await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
    await expect(page.getByRole("status").filter({hasText:"補完カードを読み込み中"})).toBeVisible();
    release();
    await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id","CARD-H01");
  }finally{release();await context.close();}
});
