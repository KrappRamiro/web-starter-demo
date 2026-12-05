import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  renderHeadersFile,
  securityHeaders,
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
});
