import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, test } from "vitest";
import { rules } from "./anti-ai-look/rules";

// Guards the look of the site: every page, component and style is scanned
// for the patterns that make a site look machine-made. The rules and their
// fixtures live in tests/anti-ai-look/.

const SRC = join(import.meta.dirname, "..", "src");
const EXTENSIONS = [".astro", ".css", ".ts", ".mjs"];
const GENERATED = ["api/types.ts", "design.generated.ts"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(SRC)
  .map((path) => ({
    name: relative(SRC, path).split(sep).join("/"),
    text: readFileSync(path, "utf8"),
  }))
  .filter(
    (f) =>
      EXTENSIONS.some((ext) => f.name.endsWith(ext)) &&
      !GENERATED.includes(f.name),
  );

describe("anti AI look", () => {
  test("scans the source files", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  test.each(rules.map((r) => [r.id, r] as const))("%s", (_id, rule) => {
    expect(files.flatMap((file) => rule.scan(file))).toEqual([]);
  });
});
