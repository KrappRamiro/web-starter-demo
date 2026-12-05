// npm run og (runs before every build): renders one PNG per entry in
// src/og-cards.json into public/og/<slug>.png. It runs in Node, before
// `astro build`, because Satori and resvg do not run in workerd, where
// Astro 6 prerenders pages.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readDesign } from "./design.mjs";
import { cardTree } from "./og-card.mjs";

export const WIDTH = 1200;
export const HEIGHT = 630;
// WhatsApp documents 600 KB; previews have failed above 300 KB in practice.
export const MAX_BYTES = 300 * 1024;
// Used only while DESIGN.md names no font yet.
const FALLBACK_FAMILY = "Atkinson Hyperlegible Next";

// Fontsource answers over the network; a short outage should not fail a
// build, so each request gets three tries.
async function fetchWithRetry(url, tries = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
      throw new Error(`${url}: HTTP ${response.status}`);
    } catch (error) {
      if (attempt >= tries) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}

const slugify = (family) => family.toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function fontData(family, weight) {
  const cacheDir = join("node_modules", ".cache", "og-fonts");
  const file = join(cacheDir, `${slugify(family)}-${weight}.woff`);
  if (existsSync(file)) return readFileSync(file);
  const meta = await (
    await fetchWithRetry(
      `https://api.fontsource.org/v1/fonts/${slugify(family)}`,
    )
  ).json();
  const pick = meta.weights.includes(weight)
    ? weight
    : meta.weights.reduce((a, b) =>
        Math.abs(b - weight) < Math.abs(a - weight) ? b : a,
      );
  const url = meta.variants[String(pick)].normal.latin.url.woff;
  const data = Buffer.from(await (await fetchWithRetry(url)).arrayBuffer());
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(file, data);
  return data;
}

function cardFont(design) {
  const typography = design.typography ?? {};
  const style = typography.display ?? typography.h1 ?? typography.body;
  return style?.fontFamily ?? FALLBACK_FAMILY;
}

export async function renderCard(card, design, site) {
  const font = cardFont(design);
  const svg = await satori(
    cardTree({ ...card, site, colors: design.colors ?? {}, font }),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: font, data: await fontData(font, 400), weight: 400 },
        { name: font, data: await fontData(font, 700), weight: 700 },
      ],
    },
  );
  return new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } })
    .render()
    .asPng();
}

/** The 180 by 180 icon iOS shows for a saved link: the first letter. */
export async function renderIcon(name, design) {
  const font = cardFont(design);
  const colors = design.colors ?? {};
  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colors.neutral ?? "white",
          color: colors.accent ?? colors.primary ?? "black",
          fontFamily: font,
          fontSize: 120,
          fontWeight: 700,
        },
        children: name.slice(0, 1).toUpperCase(),
      },
    },
    {
      width: 180,
      height: 180,
      fonts: [{ name: font, data: await fontData(font, 700), weight: 700 }],
    },
  );
  return new Resvg(svg).render().asPng();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cards = JSON.parse(readFileSync("src/og-cards.json", "utf8"));
  const site = new URL(
    /site:\s*"([^"]+)"/.exec(readFileSync("astro.config.mjs", "utf8"))[1],
  ).host;
  const design = readDesign();
  mkdirSync("public/og", { recursive: true });
  for (const [slug, card] of Object.entries(cards)) {
    const png = await renderCard(card, design, site);
    if (png.length > MAX_BYTES) {
      throw new Error(
        `og/${slug}.png is ${png.length} bytes, over ${MAX_BYTES}`,
      );
    }
    writeFileSync(`public/og/${slug}.png`, png);
  }
  writeFileSync("public/apple-touch-icon.png", await renderIcon(site, design));
  console.log(`${Object.keys(cards).length} link preview cards in public/og/`);
}
