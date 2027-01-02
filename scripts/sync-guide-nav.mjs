#!/usr/bin/env node
/**
 * Updates the "More State Resources" menu and the "Other State Guides" section
 * on the guides that were copied from coreymcdaniel.com (Arizona, California,
 * Nevada, Colorado, New York, New Mexico, and the Spanish and Russian Arizona
 * guides). Both come from data/guides.json, the same list the template uses.
 * Nothing else on those pages is changed.
 *
 * scripts/build-guides.mjs runs this script, then scripts/build-pages.mjs.
 *
 * Run:   node scripts/sync-guide-nav.mjs          (updates the pages)
 *        node scripts/sync-guide-nav.mjs --check  (exits 1 if a page is out of date)
 */
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { loadGuides, menuHtml, otherGuidesHtml, OTHER_GUIDES_CSS } from "./guide-list.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const PAGES = [
  ["az-resource-guide", "en"], ["california-resources-guide", "en"], ["nevada-resources-guide", "en"],
  ["colorado-resources-guide", "en"], ["new-york-resources-guide", "en"], ["new-mexico-resources-guide", "en"],
  ["es/az-resource-guide", "es"], ["ru/az-resource-guide", "ru"],
];
const CSS_MARK = "/* ---------- other state guides";
const fingerprint = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);
const list = loadGuides(ROOT);
let stale = 0;
const cssDone = new Map();

for (const [page, lang] of PAGES) {
  const file = join(ROOT, page, "index.html");
  let html = readFileSync(file, "utf8");
  const before = html;

  // Menu.
  const menu = /(<nav class="smenu"[^>]*>)([\s\S]*?)(<\/nav>)/;
  if (!menu.test(html)) { console.error(page + ": no More State Resources menu found"); process.exit(1); }
  html = html.replace(menu, (_, a, _b, c) => a + menuHtml(list, page, lang) + c);

  // Stylesheet: add the section styles once, and rename the file after its contents.
  const cssHref = html.match(/<link rel="stylesheet" href="\/([^"]+\/assets\/)(guide\.[0-9a-f]+\.css)"/);
  if (!cssHref) { console.error(page + ": no guide stylesheet found"); process.exit(1); }
  const cssDir = join(ROOT, cssHref[1]);
  let cssName = cssDone.get(cssDir);
  if (!cssName) {
    const current = readdirSync(cssDir).filter((f) => /^guide\.[0-9a-f]+\.css$/.test(f));
    let css = readFileSync(join(cssDir, current[0]));
    if (!css.toString("utf8").includes(CSS_MARK)) css = Buffer.concat([css, Buffer.from(OTHER_GUIDES_CSS)]);
    cssName = "guide." + fingerprint(css) + ".css";
    cssDone.set(cssDir, cssName);
    if (!current.includes(cssName) || current.length > 1) {
      if (CHECK) { console.error(cssHref[1] + " is out of date. Run: node scripts/build-guides.mjs"); stale++; }
      else {
        for (const f of current) if (f !== cssName) rmSync(join(cssDir, f));
        writeFileSync(join(cssDir, cssName), css);
      }
    }
  }
  html = html.replace(/(<link rel="stylesheet" href="\/[^"]+\/assets\/)guide\.[0-9a-f]+\.css"/, "$1" + cssName + '"');

  // Section near the bottom, before the footer.
  const depth = page.split("/").length - 1;
  const overview = list.pagesUrl;
  const section = otherGuidesHtml(list, page, lang, overview);
  if (html.includes("<!-- other-guides:start -->")) {
    html = html.replace(/<!-- other-guides:start -->[\s\S]*?<!-- other-guides:end -->/, () => section);
  } else {
    const end = html.indexOf("</main>");
    if (end < 0) { console.error(page + ": no </main> found"); process.exit(1); }
    html = html.slice(0, end) + section + "\n" + html.slice(end);
  }

  if (html !== before) {
    if (CHECK) { console.error(page + "/ is out of date. Run: node scripts/build-guides.mjs"); stale++; }
    else { writeFileSync(file, html); console.log("Updated " + page + "/"); }
  } else console.log(page + "/ is up to date.");
}
if (stale) process.exit(1);
