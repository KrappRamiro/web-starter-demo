import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  pageCacheControl,
  renderHeadersFile,
  securityHeaders,
  withNoTransform,
} from "../src/lib/security-headers";

describe("security headers", () => {
  test("public/_headers matches security-headers.ts (run npm run headers)", () => {
    expect(readFileSync("public/_headers", "utf8")).toBe(renderHeadersFile());
  });

  test("framing is blocked in a header, since <meta> CSP cannot do it", () => {
    expect(securityHeaders["Content-Security-Policy"]).toBe(
      "frame-ancestors 'none'",
    );
  });

  test("pages forbid Cloudflare from rewriting them", () => {
    expect(pageCacheControl).toMatch(/\bno-transform\b/);
  });

  test("build assets detach the page Cache-Control before setting their own", () => {
    const file = renderHeadersFile();
    const assets = file.split("\n\n")[0];
    expect(assets).toBe(
      "/_astro/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable",
    );
  });

  test("on-demand responses get no-transform once", () => {
    expect(withNoTransform(null)).toBe("no-transform");
    expect(withNoTransform("public, max-age=60")).toBe(
      "public, max-age=60, no-transform",
    );
    expect(withNoTransform("public, no-transform")).toBe(
      "public, no-transform",
    );
  });
});
