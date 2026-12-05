import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home renders as UTF-8 in the site language with no axe violations", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  expect(await page.evaluate(() => document.characterSet)).toBe("UTF-8");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
