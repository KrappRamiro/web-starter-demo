// npm run tokens: regenerate src/styles/tokens.css and src/design.generated.ts
// from DESIGN.md.
import { writeFileSync } from "node:fs";
import { readDesign, renderDesignModule, renderTokens } from "./design.mjs";

const design = readDesign();
writeFileSync("src/styles/tokens.css", renderTokens(design));
writeFileSync("src/design.generated.ts", renderDesignModule(design));
console.log("tokens.css and design.generated.ts written from DESIGN.md");
