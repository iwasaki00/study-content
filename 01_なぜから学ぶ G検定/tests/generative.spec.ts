import { test, expect, type Page } from "@playwright/test";
import { beginGenerative, emptyBackup, grade, validateBackup } from "../src/engine/learning";
import { generativeQuestions, generativeStages } from "../src/data/generative";
import { generatedText } from "../src/engine/generative";
import { readSnapshot, saved } from "./helpers";

const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
async function open(page: Page) {
  await page.goto("/");
  await click(page, "コース");
  await page.locator(".generative-course").getByRole("button", { name: /第9話を始める|続きから学ぶ/ }).click();
  await saved(page);
}
async function imagesReady(page: Page) {
  for (const image of await page.locator(".generative-lesson img:visible").all())
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
}
async function shot(page: Page, name: string) {
  await imagesReady(page);
  await page.screenshot({ path: `docs/screenshots/v0.3.0/${name}-${test.info().project.name}.png`, fullPage: true, animations: "disabled" });
}
async function install(page: Page, stage: (typeof generativeStages)[number]) {
  const backup = beginGenerative(emptyBackup());
  backup.generative!.stage = stage;
  backup.generative!.visited = generativeStages.slice(0, generativeStages.indexOf(stage) + 1);
  validateBackup(backup);
  await page.goto("/");
  await expect(page.getByRole("button", { name: /3分で全体像を見る|続きから学ぶ/ }).first()).toBeVisible();
  await page.evaluate((value) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("why-learn-g", 1);
    request.onsuccess = () => {
      const database = request.result, transaction = database.transaction("state", "readwrite");
      transaction.objectStore("state").put(value, "snapshot");
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onerror = () => reject(transaction.error);
    };
    request.onerror = () => reject(request.error);
  }), backup);
  await page.reload();
  await page.getByRole("button", { name: /続きから学ぶ/ }).first().click();
}

test("390pxで候補から文章を実生成し、結末まで問題なしで完了できる", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await open(page);
  await shot(page, "01-library-intro-390");
  await click(page, "文章の続きを見てみる");
  await expect(page.getByTestId("generation-probabilities").locator("article")).toHaveCount(3);
  await shot(page, "02-candidates-390");
  await click(page, "1トークンずつ作ってみる");
  for (let i = 0; i < 6; i += 1) {
    await click(page, "1トークン生成");
    await saved(page);
  }
  const generated = await readSnapshot(page);
  expect(generated.generative.tokens).toHaveLength(6);
  expect(generated.generative.history).toHaveLength(6);
  await expect(page.locator(".generated-story p")).toContainText(generatedText(generated.generative.tokens));
  await shot(page, "03-generated-story-390");
  await click(page, "選ばれやすさを変える");
  await page.getByLabel("Temperature").fill("0.5");
  await click(page, "候補の絞り方を見る");
  await click(page, "2");
  await page.getByLabel("Top-p").fill("0.7");
  await shot(page, "04-sampling-390");
  await click(page, "同じ書き出しで比べる");
  await click(page, "結果を比較する");
  await click(page, "シードを1増やす");
  await click(page, "結果を比較する");
  await expect(page.locator(".generation-comparisons article")).toHaveCount(2);
  await shot(page, "05-comparison-390");
  await click(page, "文章の正しさを考える");
  await shot(page, "06-ending-390");
  await click(page, "ここで終える");
  await saved(page);
  expect((await readSnapshot(page)).generative.completed).toBe(true);
  expect(errors).toEqual([]);
});

test("途中再開・再現・最初からやり直しで他話と回答履歴を保持する", async ({ page }) => {
  await open(page);
  await click(page, "文章の続きを見てみる");
  await click(page, "1トークンずつ作ってみる");
  await click(page, "1トークン生成");
  await saved(page);
  const before = await readSnapshot(page);
  await page.reload();
  await page.getByRole("button", { name: /続きから学ぶ/ }).first().click();
  await expect(page.getByTestId("generator-lab")).toHaveAttribute("data-step", "1");
  expect((await readSnapshot(page)).generative.rngState).toBe(before.generative.rngState);
  before.generativeAttempts = generativeQuestions.map((q: (typeof generativeQuestions)[number]) => grade(q.id, q.answer, before.generative.sessionId, generativeQuestions));
  await page.evaluate((value) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("why-learn-g", 1);
    request.onsuccess = () => { const db = request.result, tx = db.transaction("state", "readwrite"); tx.objectStore("state").put(value, "snapshot"); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => reject(tx.error); };
  }), before);
  await page.reload();
  await click(page, "コース");
  await page.locator(".generative-course").getByRole("button", { name: "最初から学ぶ", exact: true }).click();
  const reset = await readSnapshot(page);
  expect(reset.generative.stage).toBe("intro");
  expect(reset.generative.tokens).toEqual([]);
  expect(reset.generativeAttempts).toHaveLength(5);
  expect(reset.language).toEqual(before.language);
  expect(reset.progress).toEqual(before.progress);
});

test("320px・文字150%で横スクロールせず、ローカル挿絵と操作が見える", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await install(page, "comparison");
  await page.addStyleTag({ content: "html{font-size:150%}" });
  await imagesReady(page);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await expect(page.getByRole("button", { name: "結果を比較する" })).toBeVisible();
  await shot(page, "07-comparison-320-large");
});

