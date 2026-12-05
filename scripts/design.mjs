// Reads the design tokens from the YAML front matter of DESIGN.md (Google
// Labs DESIGN.md format) and turns them into CSS custom properties and the
// font list for Astro's Fonts API. DESIGN.md is the only source of tokens:
// tokens.css is generated from it and a unit test keeps them in sync.
import { readFileSync } from "node:fs";
import { parse } from "yaml";

/** @param {string} markdown */
export function readFrontMatter(markdown) {
  const match = /^---\n([\s\S]*?)\n---/.exec(markdown);
  return match ? (parse(match[1]) ?? {}) : {};
}

/** @param {string} path */
export function readDesign(path = "DESIGN.md") {
  return readFrontMatter(readFileSync(path, "utf8"));
}

/** @param {string} family */
export function fontVariable(family) {
  return `--font-${family.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

/** @param {string | number} value */
function dimension(value) {
  return typeof value === "number" ? `${value}px` : String(value);
}

const TYPE_PROPS = {
  fontSize: "size",
  fontWeight: "weight",
  lineHeight: "line-height",
  letterSpacing: "tracking",
};

/** @param {Record<string, any>} design */
export function renderTokens(design) {
  const lines = [];
  for (const [name, value] of Object.entries(design.colors ?? {})) {
    lines.push(`  --color-${name}: ${value};`);
  }
  for (const [name, style] of Object.entries(design.typography ?? {})) {
    if (style.fontFamily) {
      lines.push(
        `  --type-${name}-family: var(${fontVariable(style.fontFamily)});`,
      );
    }
    for (const [key, suffix] of Object.entries(TYPE_PROPS)) {
      if (style[key] !== undefined) {
        lines.push(`  --type-${name}-${suffix}: ${style[key]};`);
      }
    }
  }
  for (const [name, value] of Object.entries(design.rounded ?? {})) {
    lines.push(`  --radius-${name}: ${dimension(value)};`);
  }
  for (const [name, value] of Object.entries(design.spacing ?? {})) {
    lines.push(`  --space-${name}: ${dimension(value)};`);
  }
  const header =
    "/* Generated from DESIGN.md by `npm run tokens`. Do not edit by hand. */\n";
  return lines.length ? `${header}:root {\n${lines.join("\n")}\n}\n` : header;
}

/** Families used in typography, for Astro's `fonts` config. */
/** @param {Record<string, any>} design */
export function fontFamilies(design) {
  const families = new Set();
  for (const style of Object.values(design.typography ?? {})) {
    if (style.fontFamily) families.add(style.fontFamily);
  }
  return [...families];
}

/**
 * Source of src/design.generated.ts: the font variables Base.astro loads and
 * the theme color for the browser chrome (the neutral background).
 * @param {Record<string, any>} design
 */
export function renderDesignModule(design) {
  const vars = fontFamilies(design).map((family) => fontVariable(family));
  const theme = design.colors?.neutral ?? null;
  return (
    "// Generated from DESIGN.md by `npm run tokens`. Do not edit by hand.\n" +
    `export const FONT_VARIABLES = ${JSON.stringify(vars)} as const;\n` +
    `export const THEME_COLOR: string | null = ${JSON.stringify(theme)};\n`
  );
}
