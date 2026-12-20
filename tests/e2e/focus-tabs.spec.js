import { test, expect } from "@playwright/test";

test("兩個實際分頁在關頁後接手，同一輪只結算一筆", async ({ context, page }) => {
  const errors = [];
  const follow = await context.newPage();
  for (const tab of [page, follow]) tab.on("pageerror", (err) => errors.push(err.message));
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
  });
  await context.routeWebSocket(/.*/, (socket) => socket.close());
  await context.addInitScript(() => {
    const original = Date.now;
    Date.now = () => original() + Number(localStorage.getItem("test-offset") || 0);
  });
  await page.goto("./");
  await page.evaluate(() => {
    localStorage.setItem(
      "newworld_study_tasks_v1",
      JSON.stringify([{ id: "fixture", title: "練習", completed: false, pomodoros: 0, targetPomodoros: 2 }]),
    );
  });
  await follow.goto("./");
  const state = () => follow.evaluate(() => JSON.parse(localStorage.getItem("newworld-study-room:focus:v1")));
  await page.locator("#toggleTimer").click();
  await expect(follow.locator("#toggleTimer")).toHaveAttribute("aria-label", "暫停專注");
  const first = await state();
  await page.close();
  await expect.poll(async () => (await state()).owner, { timeout: 10000 }).toMatch(/.+/);
  await expect.poll(async () => (await state()).owner, { timeout: 10000 }).not.toBe(first.owner);
  await follow.locator("#toggleTimer").click();
  await expect.poll(async () => (await state()).deadline).toBe(0);
  await follow.evaluate(() => localStorage.setItem("test-offset", "1800000"));
  await follow.locator("#toggleTimer").click();
  await expect.poll(async () => (await state()).deadline).toBeGreaterThan(0);
  expect((await state()).session).toBe(first.session);
  const other = await context.newPage();
  await other.goto("./");
  await expect(other.locator("#toggleTimer")).toHaveAttribute("aria-label", "暫停專注");
  await other.evaluate(() => localStorage.setItem("test-offset", "3600000"));
  for (const tab of [other, follow])
    await expect(tab.locator("#toggleTimer")).toHaveAttribute("aria-label", "開始休息");
  await other.reload();
  await expect(other.locator("#toggleTimer")).toHaveAttribute("aria-label", "開始休息");
  const [history, tasks] = await other.evaluate(() => [
    JSON.parse(localStorage.getItem("newworld_study_stats_v1")).history,
    JSON.parse(localStorage.getItem("newworld_study_tasks_v1")),
  ]);
  expect(history).toHaveLength(1);
  expect(history[0]).toMatchObject({ id: first.session, taskId: "fixture" });
  expect(tasks[0].pomodoros).toBe(1);
  expect(errors).toEqual([]);
});
