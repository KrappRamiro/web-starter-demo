import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  fontFamilies,
  fontVariable,
  readDesign,
  readFrontMatter,
  renderDesignModule,
  renderTokens,
} from "../scripts/design.mjs";

describe("design tokens", () => {
  test("maps each token group to custom properties", () => {
    const css = renderTokens({
      colors: { accent: "#123456" },
      typography: { body: { fontFamily: "Sofia Sans", fontSize: "1rem" } },
      rounded: { none: 0 },
      spacing: { md: 16 },
    });
    expect(css).toContain("--color-accent: #123456;");
    expect(css).toContain("--type-body-family: var(--font-sofia-sans);");
    expect(css).toContain("--type-body-size: 1rem;");
    expect(css).toContain("--radius-none: 0px;");
    expect(css).toContain("--space-md: 16px;");
  });

  test("an empty DESIGN.md gives a header and no rules", () => {
    expect(renderTokens(readFrontMatter("---\ncolors: {}\n---\n"))).toBe(
      "/* Generated from DESIGN.md by `npm run tokens`. Do not edit by hand. */\n",
    );
  });

  test("lists each font family once", () => {
    const design = {
      typography: {
        h1: { fontFamily: "League Gothic" },
        h2: { fontFamily: "League Gothic" },
        body: { fontFamily: "Sofia Sans" },
      },
    };
    expect(fontFamilies(design)).toEqual(["League Gothic", "Sofia Sans"]);
    expect(fontVariable("League Gothic")).toBe("--font-league-gothic");
  });

  test("generated files match DESIGN.md (run npm run tokens after editing it)", () => {
    const design = readDesign();
    expect(readFileSync("src/styles/tokens.css", "utf8")).toBe(
      renderTokens(design),
    );
    expect(readFileSync("src/design.generated.ts", "utf8")).toBe(
      renderDesignModule(design),
    );
  });
});
