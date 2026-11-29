import { expect, test } from "@playwright/test";

test("学習マップは遅延読込されオフライン再読込でも55項目を表示", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(async () => {
    const keys = await caches.keys();
    return keys.some((key) => key.startsWith("why-g-"));
  })).toBe(true);
  expect(await page.evaluate(() => performance.getEntriesByType("resource")
    .some((entry) => /SyllabusCoverageMap.*\.js/.test(entry.name)))).toBe(false);
  await page.getByRole("button", { name: "知識マップ", exact: true }).click();
  await expect(page.locator(".syllabus-topic")).toHaveCount(55);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "知識マップ", exact: true }).click();
  await expect(page.locator(".syllabus-topic")).toHaveCount(55);
  await context.setOffline(false);
});

test("10分野・55項目、根拠、絞り込み、レッスン導線を表示", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "知識マップ", exact: true }).click();
  await expect(page.getByRole("heading", { name: "G検定 学習マップ" })).toBeVisible();
  await expect(page.getByText("55項目", { exact: false }).first()).toBeVisible();
  await expect(page.locator(".syllabus-domain")).toHaveCount(10);
  await expect(page.locator(".coverage-stat.status-a")).toContainText("21");
  await expect(page.locator(".coverage-stat.status-b")).toContainText("17");
  await expect(page.locator(".coverage-stat.status-c")).toContainText("17");

  const first = page.locator(".syllabus-topic").first();
  await first.locator("summary").click();
  await expect(first).toContainText("個別項目の学習状況は未記録");
  await expect(first).toContainText("不足している内容");

  await page.getByLabel("表示", { exact: true }).selectOption("gaps");
  await expect(page.locator(".syllabus-topic")).toHaveCount(17);
  await expect(page.locator(".syllabus-domain")).toHaveCount(4);
  await page.getByLabel("表示", { exact: true }).selectOption("all");
  await page.getByLabel("並び順", { exact: true }).selectOption("gaps-first");
  await expect(page.locator(".syllabus-domain").first()).toContainText("ディープラーニングの応用例");
  await page.getByLabel("並び順", { exact: true }).selectOption("official");

  const fairnessDomain = page.locator(".syllabus-domain").filter({ hasText: "AI倫理・AIガバナンス" });
  await fairnessDomain.locator("summary").first().click();
  const fairness = fairnessDomain.locator(".syllabus-topic").filter({ hasText: "公平性" });
  await fairness.locator("summary").click();
  await fairness.getByRole("button", { name: "L006で学ぶ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("同じ箱なのに");
  await page.getByRole("button", { name: "← 戻る・途中終了" }).click();
  await expect(page.getByRole("heading", { name: "G検定 学習マップ" })).toBeVisible();
});

test("390px・320px・文字150%で横スクロールせず表示", async ({ page }, testInfo) => {
  const openMap = async () => {
    await page.goto("/");
    await page.getByRole("button", { name: "知識マップ", exact: true }).click();
    await expect(page.getByRole("heading", { name: "G検定 学習マップ" })).toBeVisible();
  };
  const noHorizontalScroll = () =>
    page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
  const shot = (name: string) =>
    page.screenshot({
      path: `docs/screenshots/v0.3.1/${name}-${testInfo.project.name}.png`,
      fullPage: true,
      animations: "disabled",
    });

  await page.setViewportSize({ width: 390, height: 844 });
  await openMap();
  await expect.poll(noHorizontalScroll).toBe(true);
  await shot("01-overview-390");

  const domain = page.locator(".syllabus-domain").filter({ hasText: "機械学習の概要" });
  await domain.locator("summary").first().click();
  const evaluation = domain.locator(".syllabus-topic").filter({ hasText: "モデルの選択・評価" });
  await evaluation.locator("summary").click();
  await shot("02-topic-detail-390");

  await page.setViewportSize({ width: 320, height: 740 });
  const originalSize = await page.locator(".syllabus-map").evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
  await page.addStyleTag({ content: `.syllabus-map{font-size:${originalSize * 1.5}px}.syllabus-map :is(p,span,strong,small,label,select,button,summary,li,a){font-size:inherit!important}` });
  expect(await page.locator(".syllabus-map p").first().evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(originalSize * 1.5);
  await expect.poll(noHorizontalScroll).toBe(true);
  await page.getByLabel("表示", { exact: true }).selectOption("gaps");
  await expect(page.locator(".syllabus-topic")).toHaveCount(17);
  await expect.poll(noHorizontalScroll).toBe(true);
  await shot("03-gaps-320-large");
});
