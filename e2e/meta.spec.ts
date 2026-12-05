import { expect, test } from "@playwright/test";
import { pngSize, sitemapPaths } from "./helpers";

// Every page must give a full link preview: WhatsApp and the rest read
// these tags, and a missing one leaves a bare link.
const TAGS = [
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
  'meta[property="og:image"]',
  'meta[property="og:image:alt"]',
  'meta[property="og:type"]',
  'meta[property="og:locale"]',
  'meta[property="og:site_name"]',
  'meta[name="twitter:card"]',
  'meta[name="description"]',
];

test("every page has a complete link preview", async ({ page, request }) => {
  const paths = [...(await sitemapPaths(request)), "/no-such-page"];
  expect(paths.length).toBeGreaterThan(1);
  for (const path of paths) {
    await page.goto(path);
    for (const selector of TAGS) {
      const content = await page.locator(selector).getAttribute("content");
      expect(content?.trim(), `${path} ${selector}`).toBeTruthy();
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\//,
    );
    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(image).toMatch(/^https:\/\/.+\.png$/);
    const response = await request.get(new URL(image!).pathname);
    expect(response.status(), image!).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const png = await response.body();
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 });
    expect(png.length).toBeLessThan(300 * 1024);
  }
});

test("unknown paths get the designed 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator('a[href="/"]')).toBeVisible();
});

test("robots.txt points to the sitemap", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap: https:\/\/.+\/sitemap-index\.xml/);
});

test("the touch icon is a 180 by 180 PNG", async ({ request }) => {
  const response = await request.get("/apple-touch-icon.png");
  expect(response.status()).toBe(200);
  expect(pngSize(await response.body())).toEqual({ width: 180, height: 180 });
});
