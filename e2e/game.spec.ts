import { test, expect } from "@playwright/test";
test("mobile run, replay, share card and offline retry", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const click = (id: string) => page.locator('[data-id="' + id + '"]').click();
  await click("Play");
  await click("Start");
  await click("Skip");
  await page.keyboard.press("p");
  await click("Resume");
  await expect(page.locator('[data-id="SkipReplay"]')).toBeVisible({
    timeout: 30000,
  });
  await expect(page.locator('[data-id="Retry"]')).toBeVisible({
    timeout: 20000,
  });
  await page.screenshot({ path: "/tmp/train-card.png" });
  const download = async (id: string) => {
    const [file] = await Promise.all([
      page.waitForEvent("download", { timeout: 6000 }),
      click(id),
    ]);
    expect(await file.failure()).toBeNull();
    return file.suggestedFilename();
  };
  expect(await download("Story")).toBe("story.png");
  expect(await download("Clip")).toMatch(/rush\.(webm|mp4)$/);
  await click("Photo");
  expect(await download("Save")).toBe("island-line.png");
  await click("Back");
  await click("Retry");
  await expect(page.locator("#stats")).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".title")).toBeVisible();
  expect(errors).toEqual([]);
});
