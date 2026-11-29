import { test,expect } from "@playwright/test";
import { supplementCards } from "../src/data/supplement";
import { supplementQuestions } from "../src/data/supplementQuestions";
import { firstBox,readSnapshot,saved,seedLegacy } from "./helpers";
test("L003の連続再生をカードで一時停止し、戻っても自動再開しない",async({page})=>{
  await seedLegacy(page);
  await page.getByRole("button",{name:/^続きから学ぶ/}).first().click();
  await page.getByRole("button",{name:"仕分け台へ行く",exact:true}).click();
  await page.getByRole("button",{name:"最初の箱を流す",exact:true}).click();
  await page.getByRole("button",{name:"検査済みの箱を見本に加える",exact:true}).click();
  await page.getByRole("button",{name:"分類を続けて試す →",exact:true}).click();
  await page.getByRole("button",{name:/^場面3 /}).click();
  await page.getByRole("button",{name:"連続再生",exact:true}).click();
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  const value=await page.locator(".result").textContent();
  await page.waitForTimeout(1200);
  expect(await page.locator(".result").textContent()).toBe(value);
  await page.getByRole("button",{name:"← 元の画面へ戻る",exact:true}).click();
  await expect(page.getByRole("button",{name:"連続再生",exact:true})).toBeVisible();
});
test("全28枚を未閲覧のままオフラインで開き、320px文字150%で横溢れしない",async({page,context})=>{
  await page.setViewportSize({width:320,height:740});await page.goto("/");
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.getByRole("button",{name:"知識マップ",exact:true}).click();
  await context.setOffline(true);
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  const size=await page.locator(".supplement").evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
  await page.addStyleTag({content:`.supplement{font-size:${size*1.5}px}.supplement :is(p,button,summary,span,li,dt,dd){font-size:inherit!important}`});
  for(let i=0;i<28;i++){
    await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id",supplementCards[i].id);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if(i<27)await page.getByRole("button",{name:"次のカード",exact:true}).click();
  }
  await context.setOffline(false);
});
for(const unit of ["U01","U02","U03","U04","U05","U06"]) test(unit+"を問題なしで読み、図解と記録を保存・再開できる",async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");await page.getByRole("button",{name:"知識マップ",exact:true}).click();
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  const cards=supplementCards.filter(c=>c.unit===unit);
  await page.getByText("ユニット・カードを選ぶ",{exact:true}).click();
  await page.getByRole("button",{name:new RegExp("^"+cards[0].id+" ")}).click();
  for(let i=0;i<cards.length;i++){
    const card=cards[i];
    await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id",card.id);
    await expect(page.locator(".supplement-diagram").first()).toContainText(card.diagram[0]);
    await page.getByRole("button",{name:"このカードを読んだと記録",exact:true}).click();
    await saved(page);
    if(["CARD-H03","CARD-E01","CARD-M03","CARD-P06","CARD-L04","CARD-G06"].includes(card.id)){
      await page.screenshot({path:`docs/screenshots/v0.4.0/${card.id}-390-${info.project.name}.png`,fullPage:true});
    }
    if(i<cards.length-1)await page.getByRole("button",{name:"次のカード",exact:true}).click();
  }
  expect((await readSnapshot(page)).supplement.readIds).toHaveLength(cards.length);
  await page.getByRole("button",{name:"← 元の画面へ戻る",exact:true}).click();
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id",cards.at(-1)!.id);
});
test("5問20解説・復習候補・バックアップへ保存する",async({page})=>{
  await page.goto("/");await page.getByRole("button",{name:"演習",exact:true}).click();
  await page.getByRole("button",{name:"補完カードの5問を開く",exact:true}).click();
  for(let i=0;i<5;i++){
    const q=supplementQuestions[i];
    await page.getByRole("radio").nth(q.answer).check();
    await page.getByRole("button",{name:"回答を確定",exact:true}).click();await saved(page);
    await page.getByText("すべての選択肢の解説",{exact:true}).click();
    for(const option of q.options)await expect(page.locator(".supplement")).toContainText(option.explanation);
    if(i<4)await page.getByRole("button",{name:"次の問題",exact:true}).click();
  }
  const state=await readSnapshot(page);
  expect(state.supplement.attempts).toHaveLength(5);expect(state.supplement.reviews).toHaveLength(5);
  await page.getByRole("button",{name:"← 元の画面へ戻る",exact:true}).click();
  await page.getByRole("button",{name:"記録",exact:true}).click();
  const wait=page.waitForEvent("download");
  await page.getByRole("button",{name:"JSONをエクスポート",exact:true}).click();
  const stream=await(await wait).createReadStream();let text="";
  for await(const chunk of stream!)text+=chunk.toString();
  expect(JSON.parse(text).supplement.attempts).toHaveLength(5);
  await page.getByLabel("JSONから復元").setInputFiles({
    name:"supplement.json",mimeType:"application/json",buffer:Buffer.from(text),
  });
  await page.getByRole("button",{name:"この内容を復元",exact:true}).click();await saved(page);
  expect((await readSnapshot(page)).supplement).toEqual(state.supplement);
});
test("L003操作後から寄り道・復帰し、未閲覧カードを320px150%・オフラインで表示",async({page,context},info)=>{
  await page.setViewportSize({width:320,height:740});
  await page.goto("/");
  await firstBox(page);
  await page.getByRole("button",{name:"検査済みの箱を見本に加える",exact:true}).click();await saved(page);
  const before=await readSnapshot(page);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await context.setOffline(true);
  await page.getByRole("button",{name:"補完カード：知識の道具箱",exact:true}).click();
  const baseline=await page.locator(".supplement").evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
  await page.addStyleTag({content:`.supplement{font-size:${baseline*1.5}px}.supplement :is(p,button,summary,span,li,dt,dd){font-size:inherit!important}`});
  await page.getByText("ユニット・カードを選ぶ",{exact:true}).click();
  await page.getByRole("button",{name:/^CARD-G06 /}).click();
  await expect(page.getByTestId("supplement-card")).toHaveAttribute("data-card-id","CARD-G06");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:`docs/screenshots/v0.4.0/offline-320-large-${info.project.name}.png`,fullPage:true});
  await page.getByRole("button",{name:"← 元の画面へ戻る",exact:true}).click();
  expect((await readSnapshot(page)).progress).toEqual(before.progress);
  await expect(page.locator(".shipping-discovery")).toContainText("不良 → 良品");
  await context.setOffline(false);
});
