import { expect, test } from "@playwright/test";

test("user can create a task and generate a building", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await expect(page.getByText("叠城番茄钟").first()).toBeVisible();
  await page.getByLabel("任务名称").fill("复习高数第二章");
  await page.getByLabel("任务分类").selectOption("study");
  await page.getByLabel("预计番茄数").fill("1");
  await page.getByRole("button", { name: "添加任务" }).click();

  await page.locator(".task-card-main").filter({ hasText: "复习高数第二章" }).click();
  await page.getByRole("button", { name: "开始专注" }).click();
  await page.getByRole("button", { name: "完成本轮" }).click();
  await expect(page.getByRole("dialog", { name: "记录这次专注质量" })).toBeVisible();
  await page.getByLabel("本轮备注").fill("完成错题整理");
  await page.getByRole("button", { name: "结束今天" }).click();

  await expect(page.getByText("总建筑")).toBeVisible();
  await expect(page.locator(".metric-grid").getByText("1").first()).toBeVisible();
  await expect(page.getByText("完成 1 次学习专注").first()).toBeVisible();

  await expect(page.getByLabel("已有建筑清单")).toBeVisible();
  await page.getByRole("button", { name: /删除建筑：学习 基础 1/ }).click();
  await expect(page.locator(".metric-grid").getByText("0").first()).toBeVisible();
  await expect(page.getByText("完成一次专注后，就可以调整建筑位置。")).toBeVisible();
  await page.screenshot({
    path: "output/town-pomodoro-smoke.png",
    fullPage: true,
  });
});

test("user can manually merge buildings and restore child buildings", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await page.getByLabel("任务名称").fill("复习合成测试");
  await page.getByLabel("任务分类").selectOption("study");
  await page.getByLabel("预计番茄数").fill("3");
  await page.getByRole("button", { name: "添加任务" }).click();
  await page.locator(".task-card-main").filter({ hasText: "复习合成测试" }).click();

  for (let index = 0; index < 3; index += 1) {
    await page.getByRole("button", { name: "开始专注" }).click();
    await page.getByRole("button", { name: "完成本轮" }).click();
    await page.getByRole("button", { name: "结束今天" }).click();
  }

  await expect(page.getByLabel("可合成建筑")).toBeVisible();
  await page
    .getByLabel("可合成建筑")
    .getByRole("button", { name: "合成", exact: true })
    .click();

  await expect(page.locator(".metric-grid strong").first()).toHaveText("1");
  await expect(
    page.getByRole("button", { name: /拆回子建筑：学习 Lv\.2 1/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /拆回子建筑：学习 Lv\.2 1/ }).click();

  await expect(page.locator(".metric-grid strong").first()).toHaveText("3");
  await expect(
    page.getByRole("button", { name: /删除建筑：学习 基础 1/ }),
  ).toBeVisible();
});

test("user can customize pomodoro durations", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: "设置" }).click();
  await expect(page.getByRole("dialog", { name: "设置" })).toBeVisible();
  await page.getByLabel("专注分钟").fill("10");
  await page.getByLabel("短休分钟").fill("3");
  await page.getByLabel("长休分钟").fill("12");
  await page.getByLabel("长休间隔").fill("2");
  await page.getByRole("button", { name: "关闭设置" }).click();

  await expect(page.getByText("10:00")).toBeVisible();

  await page.getByLabel("任务名称").fill("自定义番茄测试");
  await page.getByLabel("任务分类").selectOption("work");
  await page.getByRole("button", { name: "添加任务" }).click();
  await page.locator(".task-card-main").filter({ hasText: "自定义番茄测试" }).click();
  await page.getByRole("button", { name: "开始专注" }).click();

  await expect(page.getByText("10:00")).toBeVisible();
});

test("user can persist audio settings from the settings drawer", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: "设置" }).click();
  const settingsDialog = page.getByRole("dialog", { name: "设置" });
  await expect(settingsDialog).toBeVisible();
  const audioSettings = settingsDialog.locator(".settings-audio-card");
  await audioSettings.locator("select").selectOption("ambient-4");
  await audioSettings.getByLabel("音量").fill("0.7");
  await audioSettings.getByLabel("启用提示音").uncheck();
  await page.getByRole("button", { name: "关闭设置" }).click();

  await page.reload();
  await page.getByRole("button", { name: "设置" }).click();
  const reloadedSettingsDialog = page.getByRole("dialog", { name: "设置" });
  const reloadedAudioSettings = reloadedSettingsDialog.locator(
    ".settings-audio-card",
  );

  await expect(reloadedAudioSettings.locator("select")).toHaveValue("ambient-4");
  await expect(reloadedAudioSettings.getByLabel("音量")).toHaveValue("0.7");
  await expect(reloadedAudioSettings.getByLabel("启用提示音")).not.toBeChecked();
});

test("user can review completed focus history", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await expect(page.locator(".history-panel")).toContainText("专注占比");
  await page.getByLabel("任务名称").fill("历史复盘测试");
  await page.getByLabel("任务分类").selectOption("reading");
  await page.getByRole("button", { name: "添加任务" }).click();
  await page.locator(".task-card-main").filter({ hasText: "历史复盘测试" }).click();
  await page.getByRole("button", { name: "开始专注" }).click();
  await page.getByRole("button", { name: "完成本轮" }).click();
  await page.getByRole("button", { name: "结束今天" }).click();

  await expect(page.locator(".history-panel")).toContainText("历史复盘测试");
  await expect(page.locator(".history-panel")).toContainText("生成建筑");
  await expect(page.locator(".history-panel")).toContainText("1/1 轮");
});

test("topbar opens archive and settings drawers", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  await page.getByRole("button", { name: "设置" }).click();
  await expect(page.getByRole("dialog", { name: "设置" })).toBeVisible();
  await page.getByRole("button", { name: "关闭设置" }).click();
  await expect(page.getByRole("dialog", { name: "设置" })).toHaveCount(0);

  await page.getByRole("button", { name: "城市档案" }).click();
  await expect(page.getByRole("dialog", { name: "城市档案" })).toBeVisible();
  await expect(page.getByText("长期成果")).toBeVisible();
  await page.getByRole("button", { name: "关闭档案" }).click();
  await expect(page.getByRole("dialog", { name: "城市档案" })).toHaveCount(0);
});
