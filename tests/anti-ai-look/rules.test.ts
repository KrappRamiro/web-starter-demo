import { describe, expect, test } from "vitest";
import { rules } from "./rules";

function scan(id: string, text: string, name = "components/X.astro") {
  const rule = rules.find((r) => r.id === id);
  if (!rule) throw new Error(`no rule ${id}`);
  return rule.scan({ name, text });
}

// One fixture that must be flagged and one that must pass, per rule.
const cases: [id: string, flagged: string, passes: string, name?: string][] = [
  [
    "colors-only-in-tokens",
    ".a{color:#d9543f}",
    ".a{color:var(--color-accent)}",
  ],
  ["colors-only-in-tokens", ".a{color:oklch(60% 0.1 30)}", '<a href="#top">'],
  [
    "forbidden-fonts",
    ".a{font-family:Inter}",
    ".a{font-family:var(--type-body-family)}",
  ],
  ["forbidden-fonts", ".a{font-family:monospace}", ".a{font-family:serif}"],
  [
    "default-easing",
    ".a{transition:opacity 0.2s ease}",
    ".a{transition:opacity 0.2s var(--ease-out)}",
  ],
  ["em-dash", "<p>A — B</p>", "<p>A: B</p>"],
  [
    "marketing-filler",
    "<p>Elevate your evenings</p>",
    "<p>Nos juntamos los jueves</p>",
  ],
  ["marketing-filler", "<p>Transformá tu noche</p>", "<p>Leé las reglas</p>"],
  ["border-radius", ".card{border-radius:12px}", ".dot{border-radius:50%}"],
  [
    "border-radius",
    ".b{border-radius:1rem}",
    ".b{border-radius:var(--radius-md)}",
  ],
  [
    "gradient-text",
    ".t{background-clip:text}",
    ".t{background-clip:padding-box}",
  ],
  [
    "glow",
    ".g{box-shadow:0 0 40px var(--color-accent)}",
    ".g{box-shadow:0 1px 2px var(--color-primary)}",
  ],
  [
    "bounce-curve",
    ".m{transition:transform 1s cubic-bezier(0.68,-0.55,0.27,1.55)}",
    ".m{transition:transform 1s cubic-bezier(0.16,1,0.3,1)}",
  ],
  ["emoji-icon", "<li>\u{1F680} Fast</li>", "<small>© 2026</small>"],
];

describe("anti AI look rules", () => {
  test.each(cases)("%s flags %s and passes %s", (id, flagged, passes, name) => {
    expect(scan(id, flagged, name)).toHaveLength(1);
    expect(scan(id, passes, name)).toEqual([]);
  });

  test("colors are allowed in tokens.css", () => {
    expect(
      scan("colors-only-in-tokens", ":root{--c:#fff}", "styles/tokens.css"),
    ).toEqual([]);
  });

  test("emoji rule only looks at markup", () => {
    expect(scan("emoji-icon", "const icon = '\u{1F680}';", "lib/x.ts")).toEqual(
      [],
    );
  });

  test("every rule has a fixture", () => {
    const covered = new Set(cases.map(([id]) => id));
    expect(rules.map((r) => r.id).filter((id) => !covered.has(id))).toEqual([]);
  });
});
