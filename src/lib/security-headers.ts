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

/** The public/_headers file for Workers static assets. */
export function renderHeadersFile(headers = securityHeaders): string {
  const lines = Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`);
  return `/*\n${lines.join("\n")}\n`;
}
