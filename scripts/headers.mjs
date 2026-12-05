// Writes public/_headers from src/lib/security-headers.ts. Node 24 strips
// the TypeScript types on import.
import { writeFileSync } from "node:fs";
import { renderHeadersFile } from "../src/lib/security-headers.ts";

writeFileSync("public/_headers", renderHeadersFile());
console.log("public/_headers written");
