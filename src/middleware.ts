import { defineMiddleware } from "astro:middleware";
import { securityHeaders, withNoTransform } from "./lib/security-headers";

// On-demand pages do not go through public/_headers, so they get the same
// security headers here, and no-transform on top of the page's own
// Cache-Control. Prerendered pages ignore middleware headers.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }
  response.headers.set(
    "Cache-Control",
    withNoTransform(response.headers.get("Cache-Control")),
  );
  return response;
});
