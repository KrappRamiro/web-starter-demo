// Rules that catch the patterns that make a site look machine-made. Each
// rule scans one file and returns "name:line match" for every hit. The
// patterns come from the club-vanta.com build and the anti-slop guides
// (VibeCurb, unslop-ui, Impeccable, avoid-ai-design); see DESIGN.md.
import { radiusSelectors } from "../anti-ai-look.exceptions";

export type SourceFile = { name: string; text: string };
export type Rule = { id: string; scan(file: SourceFile): string[] };

const TOKENS = "styles/tokens.css";

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}

function hits(file: SourceFile, pattern: RegExp): string[] {
  return [...file.text.matchAll(pattern)].map(
    (m) => `${file.name}:${lineOf(file.text, m.index)} ${m[0].trim()}`,
  );
}

function declarations(file: SourceFile, property: RegExp) {
  return [...file.text.matchAll(property)].map((m) => ({
    index: m.index,
    value: m[1].trim(),
    hit: `${file.name}:${lineOf(file.text, m.index)} ${m[0].trim()}`,
  }));
}

function selectorBefore(text: string, index: number): string {
  const before = text.slice(0, index);
  const open = before.lastIndexOf("{");
  const start =
    Math.max(before.lastIndexOf("}", open), before.lastIndexOf("{", open - 1)) +
    1;
  return before.slice(start, open).trim();
}

const MARKETING = [
  // English
  "Elevate",
  "Seamless",
  "Unlock the power",
  "Supercharge",
  "cutting-edge",
  "next level",
  "Empower",
  // Spanish
  "Transformá",
  "Descubrí el poder",
  "Potenciá",
  "al siguiente nivel",
  "de vanguardia",
  "sin esfuerzo",
];

export const rules: Rule[] = [
  {
    id: "colors-only-in-tokens",
    scan: (file) =>
      file.name === TOKENS
        ? []
        : [
            ...hits(
              file,
              /(?<![&\w])(?<!href=["'])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi,
            ),
            ...hits(file, /\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(/gi),
          ],
  },
  {
    id: "forbidden-fonts",
    scan: (file) => [
      ...hits(file, /\b(?:Inter|Roboto|Arial|Georgia)\b/g),
      ...hits(file, /\b(?:ui-)?monospace\b/gi),
    ],
  },
  {
    id: "default-easing",
    // The name --ease-out is allowed: the lookbehind skips a leading dash.
    scan: (file) =>
      declarations(file, /(?:transition|animation)[\w-]*\s*:([^;}]*)/g)
        .filter((d) =>
          /(?<![-\w])ease(?:-in-out|-in|-out)?(?![-\w])/.test(d.value),
        )
        .map((d) => d.hit),
  },
  {
    id: "em-dash",
    scan: (file) => hits(file, /—/g),
  },
  {
    id: "marketing-filler",
    scan: (file) =>
      hits(file, new RegExp(MARKETING.map((w) => `\\b${w}`).join("|"), "gi")),
  },
  {
    id: "border-radius",
    scan: (file) =>
      declarations(file, /border-radius\s*:\s*([^;}]+)/g)
        .filter(
          (d) =>
            !/^(?:0(?:px)?|50%|var\(--radius-[\w-]+\))$/.test(d.value) &&
            !radiusSelectors.some((s) =>
              selectorBefore(file.text, d.index).includes(s),
            ),
        )
        .map((d) => d.hit),
  },
  {
    id: "gradient-text",
    scan: (file) => hits(file, /(?:-webkit-)?background-clip\s*:\s*text/g),
  },
  {
    id: "glow",
    // A shadow whose blur is 24px or more reads as a glow.
    scan: (file) =>
      declarations(file, /box-shadow\s*:\s*([^;}]+)/g)
        .filter((d) =>
          d.value.split(",").some((shadow) => {
            const lengths = shadow.match(/-?\d*\.?\d+(?:px|rem|em)?/g) ?? [];
            const blur = lengths[2];
            if (!blur) return false;
            const n = parseFloat(blur);
            return blur.endsWith("em") ? n >= 1.5 : n >= 24;
          }),
        )
        .map((d) => d.hit),
  },
  {
    id: "bounce-curve",
    scan: (file) =>
      [...file.text.matchAll(/cubic-bezier\(([^)]*)\)/g)]
        .filter((m) => {
          const [, y1, , y2] = m[1].split(",").map(Number);
          return y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1;
        })
        .map((m) => `${file.name}:${lineOf(file.text, m.index)} ${m[0]}`),
  },
  {
    id: "emoji-icon",
    // Emojis used as icons in markup. Copyright and trademark signs pass.
    scan: (file) =>
      file.name.endsWith(".astro")
        ? hits(file, /(?![©®™])\p{Extended_Pictographic}/gu)
        : [],
  },
];
