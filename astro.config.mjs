import { defineConfig, fontProviders, sessionDrivers } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import { fontFamilies, fontVariable, readDesign } from "./scripts/design.mjs";

// Fonts come from DESIGN.md. Astro downloads them from Fontsource at build
// time, serves them from the site, and generates fallbacks with adjusted
// metrics, so text does not jump when the font arrives.
const fonts = fontFamilies(readDesign()).map((name) => ({
  name,
  cssVariable: fontVariable(name),
  provider: fontProviders.fontsource(),
  fallbacks: ["sans-serif"],
}));

// Static by default: every page is prerendered and served as a static asset,
// which is free and does not count against the Workers request quota. A page
// that reads live data opts out with `export const prerender = false`.
export default defineConfig({
  site: "https://starter-demo.krapp.dev",
  fonts,
  integrations: [sitemap()],
  // Astro writes a Content-Security-Policy <meta> tag on every page, with
  // hashes for its own scripts and styles. The Web Analytics beacon
  // (src/layouts/Base.astro) loads from static.cloudflareinsights.com and
  // reports to cloudflareinsights.com, so both origins are allowed here.
  security: {
    csp: {
      scriptDirective: {
        resources: ["'self'", "https://static.cloudflareinsights.com"],
      },
      directives: [
        "default-src 'self'",
        "img-src 'self' https: data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
  // The adapter adds a SESSION KV binding and an IMAGES binding by default.
  // The site uses neither, and every Cloudflare resource must be declared in
  // OpenTofu, so both are switched off.
  session: { driver: sessionDrivers.memory() },
  adapter: cloudflare({ imageService: "passthrough" }),
});
