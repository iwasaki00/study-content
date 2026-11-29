import { test, expect, type Page } from "@playwright/test";
import { beginLanguage, emptyBackup, grade, validateBackup } from "../src/engine/learning";
import { calculateAttention } from "../src/engine/attention";
import { languageQuestions, languageSentences, languageStages } from "../src/data/language";
import { readSnapshot, saved } from "./helpers";

const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
async function open(page: Page) {
  await page.goto("/");
  await click(page, "コース");
  await page.locator(".language-course").getByRole("button", { name: /第8話を始める|続きから学ぶ/ }).click();
  await saved(page);
}
async function imageReady(page: Page) {
  for (const image of await page.locator(".language-lesson img:visible").all())
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
}
async function shot(page: Page, name: string) {
  await imageReady(page);
  await page.screenshot({ path: `docs/screenshots/v0.2.3/${name}-${test.info().project.name}.png`, fullPage: true, animations: "disabled" });
}
async function toAttention(page: Page) {
  for (const name of ["どんな言葉？", "文章を分けてみる", "言葉を数値にする", "周りとの関係を計算する"])
    await click(page, name);
  await saved(page);
}
async function install(page: Page, stage: (typeof languageStages)[number]) {
  const backup = beginLanguage(emptyBackup());
  backup.language!.stage = stage;
  backup.language!.visited = languageStages.slice(0, languageStages.indexOf(stage) + 1);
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

test("390pxで導入から結末まで進み、同じ『はし』のAttention出力が文脈で変わる", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await open(page);
  await shot(page, "01-library-intro-390");
  await click(page, "どんな言葉？");
  await shot(page, "02-context-bridge-390");
  await page.locator(".language-sentence-choice button").nth(1).click();
  await expect(page.getByText("箸（食べるための道具）")).toBeVisible();
  await shot(page, "03-context-chopsticks-390");
  await click(page, "文章を分けてみる");
  await page.locator(".language-tokens button").nth(2).click();
  await expect(page.locator(".language-original mark")).toHaveText("うどん");
  await click(page, "言葉を数値にする");
  await click(page, "周りとの関係を計算する");
  await page.locator(".language-sentence-choice button").nth(0).click();
  const output = page.getByTestId("attention-output");
  const a = [Number(await output.getAttribute("data-x")), Number(await output.getAttribute("data-y"))];
  expect(a[0]).toBeGreaterThan(a[1]);
  await shot(page, "04-attention-a-390");
  await page.locator(".language-sentence-choice button").nth(1).click();
  const b = [Number(await output.getAttribute("data-x")), Number(await output.getAttribute("data-y"))];
  expect(b[1]).toBeGreaterThan(b[0]);
  expect(b).not.toEqual(a);
  expect(b[1]).toBeCloseTo(calculateAttention(languageSentences.B.tokens, 0).output[1], 10);
  await shot(page, "05-attention-b-390");
  await click(page, "Transformer全体を見る");
  await shot(page, "06-transformer-390");
  await click(page, "第8話をまとめる");
  await shot(page, "07-ending-390");
  await click(page, "ここで終える");
  await saved(page);
  const backup = await readSnapshot(page);
  expect(backup.language.completed).toBe(true);
  expect(backup.languageAttempts).toBeUndefined();
  expect(errors).toEqual([]);
});

test("Q/K/V詳細・トークン位置・リセットが実計算と一致する", async ({ page }) => {
  await open(page);
  await toAttention(page);
  const weights = await page.locator(".attention-links g[data-weight]").evaluateAll((nodes) => nodes.map((n) => Number(n.getAttribute("data-weight"))));
  expect(weights.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 5);
  await page.getByText("計算を詳しく見る（Q・K・V、Softmax）").click();
  await expect(page.getByTestId("attention-calculation")).toContainText("÷ √2");
  await page.locator(".language-tokens button").nth(4).click();
  await saved(page);
  expect((await readSnapshot(page)).language.tokenIndex).toBe(4);
  await click(page, "初期状態に戻す");
  await expect(page.getByTestId("attention-lab")).toHaveAttribute("data-sentence", "A");
  await expect(page.getByTestId("attention-lab")).toHaveAttribute("data-query", "A-0");
});

test("途中再開、最初からやり直し、5問20解説を保持する", async ({ page }) => {
  await open(page);
  await toAttention(page);
  await page.locator(".language-sentence-choice button").nth(1).click();
  await page.locator(".language-tokens button").nth(2).click();
  await saved(page);
  await page.reload();
  await page.getByRole("button", { name: /続きから学ぶ/ }).first().click();
  await expect(page.getByTestId("attention-lab")).toHaveAttribute("data-sentence", "B");
  await expect(page.getByTestId("attention-lab")).toHaveAttribute("data-query", "B-2");
  const before = await readSnapshot(page);
  before.languageAttempts = languageQuestions.map((q) => grade(q.id, q.answer, before.language.sessionId, languageQuestions));
  await page.evaluate((value) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("why-learn-g", 1);
    request.onsuccess = () => { const db = request.result, tx = db.transaction("state", "readwrite"); tx.objectStore("state").put(value, "snapshot"); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => reject(tx.error); };
  }), before);
  await page.reload();
  await click(page, "コース");
  await page.locator(".language-course").getByRole("button", { name: "最初から学ぶ", exact: true }).click();
  const reset = await readSnapshot(page);
  expect(reset.language.stage).toBe("intro");
  expect(reset.languageAttempts).toHaveLength(5);
  expect(reset.progress).toEqual(before.progress);
});

test("320px・文字拡大で本文と操作に横スクロールがなく、画像はローカル表示", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await install(page, "attention");
  await page.addStyleTag({ content: "html{font-size:150%}" });
  await imageReady(page);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await expect(page.locator(".language-tokens button").first()).toBeVisible();
  await expect(page.getByTestId("attention-output")).toBeVisible();
  await shot(page, "08-attention-320-large");
});
