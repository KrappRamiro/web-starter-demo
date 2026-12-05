import { expect, test } from "@playwright/test";
import { sitemapPaths } from "./helpers";

// Visual regression: every page at a phone, a laptop, a desktop and a wide
// screen. Baselines live in e2e/visual.spec.ts-snapshots/ and are made with
// the Nix-built Chromium (devenv, locally and in CI), so they compare equal.
// After an intended visual change: npm run test:visual -- --update-snapshots,
// look at the new images, commit them.
const WIDTHS = [375, 1280, 1440, 2560];

test("every page looks like its baseline", async ({ page, request }) => {
  for (const path of await sitemapPaths(request)) {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const slug =
        path === "/"
          ? "home"
          : path.replace(/^\/|\/$/g, "").replace(/\//g, "-");
      const name = `${slug}-${width}.png`;
      await expect(page).toHaveScreenshot(name, {
        fullPage: true,
        animations: "disabled",
        maxDiffPixelRatio: 0.01,
      });
    }
  }
});
