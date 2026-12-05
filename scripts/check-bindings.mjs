// Fails when the built Worker has a binding nobody declared. Every Cloudflare
// resource lives in OpenTofu, but the adapter can add bindings by itself
// (sessions KV, Images). Allowed: ASSETS and the site's own `vars` from
// wrangler.jsonc. A fully static site has no Worker code and no bindings at
// all, which is fine. Run after `npm run build`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// The build writes the final config as plain JSON (in dist/client for a
// static site, dist/server with a Worker) and points Wrangler to it.
const redirect = ".wrangler/deploy/config.json";
const { configPath } = JSON.parse(readFileSync(redirect, "utf8"));
const config = JSON.parse(
  readFileSync(resolve(dirname(redirect), configPath), "utf8"),
);
const allowed = new Set(["ASSETS", ...Object.keys(config.vars ?? {})]);

const output = execFileSync("npx", ["wrangler", "deploy", "--dry-run"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});

if (/^No bindings found/m.test(output)) {
  console.log("No bindings: fully static site.");
  process.exit(0);
}

const bindings = [...output.matchAll(/^env\.(\w+)\s/gm)].map((m) => m[1]);
const unexpected = bindings.filter((name) => !allowed.has(name));
if (unexpected.length > 0) {
  console.error(`Unexpected binding in the Worker: ${unexpected.join(", ")}`);
  console.error(output);
  process.exit(1);
}
if (!bindings.includes("ASSETS")) {
  console.error("The Worker has bindings but no ASSETS binding.");
  console.error(output);
  process.exit(1);
}
console.log(`Bindings: ${bindings.join(", ")}`);
