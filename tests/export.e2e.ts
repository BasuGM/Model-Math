import { expect, test } from "@playwright/test";
import { lessons } from "../lib/lessons";

const routes = [
  { path: "./", heading: "See how AI learns" },
  { path: "learn/", heading: "Lessons" },
  ...lessons.map(({ slug, title }) => ({ path: `learn/${slug}/`, heading: title })),
  { path: "playground/", heading: "Next-word playground" },
];

test("all 15 pages render from the export with bundled resources", async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const failures: string[] = [];

  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (new URL(url).origin !== origin) {
      failures.push(`External request: ${url}`);
      return route.abort();
    }
    return route.continue();
  });
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });

  for (const { path, heading } of routes) {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
  expect(failures).toEqual([]);
});

test("navigation and lesson controls work from a static build", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Explore the lessons" }).click();
  await page.getByRole("link", { name: /Softmax/ }).click();

  const score = page.getByRole("slider", { name: "water score" });
  await score.focus();
  await page.keyboard.press("End");
  await expect(score).toHaveValue("8");

  await page.getByText("Show the math", { exact: true }).press("Enter");
  await expect(page.getByText(/keeps the calculation stable/)).toBeVisible();

  await page.getByRole("radio", { name: "The probabilities stay the same" }).press("Space");
  await expect(page.getByRole("status")).toContainText("Correct.");
  await page.getByRole("link", { name: /Next.*Cross-entropy/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cross-entropy");
});

test("training updates the active weight row and reset restores the corpus", async ({ page }) => {
  await page.goto("playground/");
  const otherPrefix = page.getByRole("row", { name: /I spilled the/ });
  const originalOtherRow = await otherPrefix.innerText();

  await page.getByRole("button", { name: "Reveal answer" }).press("Enter");
  await expect(page.getByRole("status")).toContainText("45.45%");
  await page.getByRole("button", { name: "Train one step" }).press("Space");
  await expect(page.getByRole("status")).toContainText("45.45% → 54.88%");
  await expect(page.getByRole("status")).toContainText("0.788 → 0.600");
  expect(await otherPrefix.innerText()).toBe(originalOtherRow);

  await page.getByRole("radio", { name: "I drank the" }).press("ArrowDown");
  await page.getByRole("button", { name: "Reveal answer" }).click();
  await expect(page.locator(".answer-gap")).toHaveText("milk");

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.locator(".answer-gap")).toHaveText("___");
  await expect(page.getByText("Corpus", { exact: true })).toHaveCount(4);
});

test.describe("mobile export", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("keeps the playground and lesson controls inside the viewport", async ({ page }) => {
    await page.goto("playground/");
    await page.getByRole("button", { name: "Reveal answer" }).tap();
    await page.getByRole("button", { name: "Train one step" }).tap();
    await expect(page.getByRole("status")).toContainText("54.88%");

    const matrix = page.getByRole("region", { name: "Weight matrix W table" });
    expect(await matrix.evaluate((element) => getComputedStyle(element).overflowX)).toBe("auto");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    await page.goto("learn/vectors/");
    const intro = await page.getByRole("heading", { name: "Vectors", exact: true }).boundingBox();
    const experiment = await page.getByRole("region", { name: "Experiment", exact: true }).boundingBox();
    const aiExample = await page.getByRole("heading", { name: "Where AI uses it" }).boundingBox();
    expect(intro!.y).toBeLessThan(experiment!.y);
    expect(experiment!.y).toBeLessThan(aiExample!.y);
    await expect(page.getByRole("spinbutton", { name: "X coordinate" })).toBeVisible();
  });
});
