import { defineMiddleware } from "astro:middleware";
import { securityHeaders } from "./lib/security-headers";

// On-demand pages do not go through public/_headers, so they get the same
// security headers here. Prerendered pages ignore middleware headers.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }
  return response;
});
