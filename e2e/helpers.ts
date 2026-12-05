import type { APIRequestContext } from "@playwright/test";

/** Paths of every page in the sitemap, as local paths. */
export async function sitemapPaths(
  request: APIRequestContext,
): Promise<string[]> {
  const index = await (await request.get("/sitemap-index.xml")).text();
  const paths: string[] = [];
  for (const [, sitemap] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const xml = await (await request.get(new URL(sitemap).pathname)).text();
    for (const [, page] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      paths.push(new URL(page).pathname);
    }
  }
  return paths;
}

/** Width and height from a PNG header. */
export function pngSize(png: Buffer): { width: number; height: number } {
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
