// Security headers for every response. Static pages get them from
// public/_headers (Workers static assets read that file), on-demand pages
// from src/middleware.ts. A unit test keeps public/_headers equal to this.
//
// The page's own Content-Security-Policy is a <meta> tag that Astro writes
// with hashes (security.csp in astro.config.mjs). A <meta> policy cannot
// carry frame-ancestors, so that one directive goes in a header; browsers
// enforce both policies.
export const securityHeaders: Record<string, string> = {
  "Content-Security-Policy": "frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000",
};

// `no-transform` keeps Cloudflare from rewriting the HTML on its way out. On a
// zone with Bot Fight Mode, Cloudflare injects an inline script (JavaScript
// Detections) that the CSP blocks, and the free plan cannot turn it off. The
// Web Analytics beacon is not injected either, so the site loads it itself
// (src/layouts/Base.astro). The rest is the Workers static assets default.
export const pageCacheControl =
  "public, max-age=0, must-revalidate, no-transform";

// Hashed build output never changes. The adapter would add this rule itself,
// but skips it once `/*` sets Cache-Control. In `_headers`, a header set by
// two matching rules is joined with a comma, so this rule first detaches the
// one from `/*`.
const immutableAssets = "/_astro/*";
const immutableCacheControl = "public, max-age=31536000, immutable";

/** The public/_headers file for Workers static assets. */
export function renderHeadersFile(headers = securityHeaders): string {
  const lines = Object.entries({
    ...headers,
    "Cache-Control": pageCacheControl,
  }).map(([k, v]) => `  ${k}: ${v}`);
  return [
    immutableAssets,
    "  ! Cache-Control",
    `  Cache-Control: ${immutableCacheControl}`,
    "",
    "/*",
    ...lines,
    "",
  ].join("\n");
}

/** Adds no-transform to an on-demand response's Cache-Control. */
export function withNoTransform(cacheControl: string | null): string {
  if (!cacheControl) return "no-transform";
  if (/(^|,)\s*no-transform\s*(,|$)/i.test(cacheControl)) return cacheControl;
  return `${cacheControl}, no-transform`;
}
