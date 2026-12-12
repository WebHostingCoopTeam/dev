#!/usr/bin/env node
/**
 * Post-build checks over the static export (out/):
 *  - every docs route exported
 *  - internal links/assets resolve, anchors exist
 *  - public/CNAME carried into the artifact
 * Usage: pnpm build && node scripts/verify.mjs [outDir]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] ?? join(root, "out");
const ROUTES = [
  "index",
  "getting-started",
  "whc-theme",
  "whc-theme/architecture",
  "whc-theme/publishing",
  "sites/webhosting-coop",
  "sites/blog",
  "sites/dev",
  "sites/whc-theme-example",
  "townhall",
  "hestia",
  "hestia/theming",
  "hestia/machine",
  "troubleshooting",
];

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log("FAIL", msg);
};

for (const route of ROUTES) {
  if (!existsSync(join(out, `${route}.html`))) fail(`missing route ${route}.html`);
}
console.log(`routes: ${ROUTES.length} expected`);

const cname = join(out, "CNAME");
if (!existsSync(cname) || readFileSync(cname, "utf8").trim() !== "dev.webhosting.coop") {
  fail("CNAME missing or wrong in export");
}

const htmlFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".html")) htmlFiles.push(p);
  }
};
walk(out);

const idsOf = (html) => new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
let internal = 0;
let dead = 0;
let anchors = 0;
let deadAnchors = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const label = file.slice(out.length + 1);
  for (const m of html.matchAll(/ (?:href|src)="([^"]*)"/g)) {
    const url = m[1].replace(/&amp;/g, "&");
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
    if (url.startsWith("#")) {
      anchors++;
      if (url.length > 1 && !idsOf(html).has(url.slice(1))) {
        deadAnchors++;
        fail(`${label}: dead anchor ${url}`);
      }
      continue;
    }
    if (!url.startsWith("/")) {
      fail(`${label}: relative url ${url}`);
      continue;
    }
    internal++;
    const [path, frag] = url.split("#");
    const clean = decodeURIComponent(path.split("?")[0]);
    const candidates =
      clean === "/"
        ? [join(out, "index.html")]
        : [join(out, clean), join(out, `${clean}.html`), join(out, clean, "index.html")];
    const found = candidates.find((c) => existsSync(c) && statSync(c).isFile());
    if (!found) {
      dead++;
      fail(`${label}: dead link ${url}`);
      continue;
    }
    if (frag && found.endsWith(".html")) {
      anchors++;
      if (!idsOf(readFileSync(found, "utf8")).has(frag)) {
        deadAnchors++;
        fail(`${label}: dead anchor ${url}`);
      }
    }
  }
}

console.log(
  `html files: ${htmlFiles.length}, internal links: ${internal} (dead ${dead}), anchors: ${anchors} (dead ${deadAnchors})`,
);
if (failures > 0) {
  console.log(`verify: ${failures} failure(s)`);
  process.exit(1);
}
console.log("verify: OK");
