import { expect, test } from "@playwright/test";
import { securityHeaders } from "../src/lib/security-headers";
import { sitemapPaths } from "./helpers";

test("no page breaks its own Content-Security-Policy", async ({
  page,
  request,
}) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/Content.Security.Policy/i.test(message.text())) {
      violations.push(`${page.url()}: ${message.text()}`);
    }
  });
  for (const path of [...(await sitemapPaths(request)), "/no-such-page"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  expect(violations).toEqual([]);
});

test("the CSP lets the Cloudflare analytics beacon load and report", async ({
  page,
}) => {
  await page.goto("/");
  const csp = await page
    .locator('meta[http-equiv="content-security-policy"]')
    .getAttribute("content");
  expect(csp).toMatch(
    /script-src[^;]*https:\/\/static\.cloudflareinsights\.com/,
  );
  expect(csp).toMatch(/connect-src[^;]*https:\/\/cloudflareinsights\.com/);
});

test("every page sends the security headers", async ({ request }) => {
  for (const path of [...(await sitemapPaths(request)), "/no-such-page"]) {
    const response = await request.get(path);
    for (const [name, value] of Object.entries(securityHeaders)) {
      expect(response.headers()[name.toLowerCase()], `${path} ${name}`).toBe(
        value,
      );
    }
    // Keeps Cloudflare from injecting scripts the CSP would block.
    expect(response.headers()["cache-control"], path).toMatch(/no-transform/);
  }
});

test("a broken remote image disappears instead of showing a broken icon", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    const img = document.createElement("img");
    img.id = "broken";
    img.alt = "";
    img.src = "https://127.0.0.1:9/missing.png";
    document.body.append(img);
  });
  await expect(page.locator("#broken")).toHaveCount(0);
});
