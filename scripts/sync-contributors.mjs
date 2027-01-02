#!/usr/bin/env node
/**
 * Builds the contributors areas from the "contributors" lists in the data files:
 * the overview page (index.html) and CONTRIBUTORS.md.
 *
 * scripts/build-guides.mjs runs this script before scripts/build-pages.mjs.
 *
 * Run:   node scripts/sync-contributors.mjs          (updates the files)
 *        node scripts/sync-contributors.mjs --check  (exits 1 if a file is out of date)
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const people = new Map(); // github -> [{state, slug, work}]
for (const f of readdirSync(join(ROOT, "data")).filter((f) => f.endsWith(".json") && f !== "guides.json").sort()) {
  const d = JSON.parse(readFileSync(join(ROOT, "data", f), "utf8"));
  for (const c of d.contributors || []) {
    const key = c.github.toLowerCase();
    if (!people.has(key)) people.set(key, { github: c.github, items: [] });
    people.get(key).items.push({ state: d.state, slug: d.slug, work: c.work });
  }
}
const list = [...people.values()].sort((a, b) => a.github.localeCompare(b.github, "en"));

// Overview page.
const overview = list.length
  ? list.map((p) => {
      const user = esc(p.github);
      const did = p.items.map((i) => esc(i.work) + ' (<a href="' + esc(i.slug) + '/">' + esc(i.state) + "</a>)").join("<br>");
      return '      <li class="contrib"><img src="https://github.com/' + user + '.png?size=104" alt="" width="52" height="52" loading="lazy" decoding="async"><span><a class="who" href="https://github.com/' + user + '">@' + user + '</a><span class="did">' + did + "</span></span></li>";
    }).join("\n")
  : "      <li>No outside contributors yet.</li>";
const style = '  <style id="contrib-style">\n    .contrib-list { list-style: none; padding-left: 0; }\n    .contrib { display: flex; align-items: center; gap: 14px; background: #fff; border: 1px solid #ddd4c6; border-radius: 12px; padding: 0.7rem 0.9rem; margin: 0.5rem 0; }\n    .contrib img { width: 52px; height: 52px; border-radius: 50%; flex: none; }\n    .contrib .who { display: block; font-weight: bold; }\n    .contrib .did { display: block; font-size: 1.02rem; }\n  </style>\n';
const block = "<!-- contributors:start -->\n    <h2>Contributors</h2>\n    <p>Thank you to everyone who has helped build these guides.</p>\n    <ul class=\"contrib-list\">\n" + overview + "\n    </ul>\n    <!-- contributors:end -->";

const indexPath = join(ROOT, "index.html");
let index = readFileSync(indexPath, "utf8");
const indexBefore = index;
if (index.includes("<!-- contributors:start -->")) {
  index = index.replace(/<!-- contributors:start -->[\s\S]*?<!-- contributors:end -->/, () => block);
} else {
  const at = index.indexOf("    <footer>");
  if (at < 0) { console.error("index.html: no footer found"); process.exit(1); }
  index = index.slice(0, at) + block + "\n\n" + index.slice(at);
}
if (!index.includes('id="contrib-style"')) index = index.replace("</head>", style + "</head>");

// CONTRIBUTORS.md: replace the list under "## Contributors" up to the note that follows it.
const mdPath = join(ROOT, "CONTRIBUTORS.md");
let md = readFileSync(mdPath, "utf8");
const mdBefore = md;
const byState = new Map();
for (const p of list) for (const i of p.items) {
  if (!byState.has(i.state)) byState.set(i.state, []);
  byState.get(i.state).push("- [@" + p.github + "](https://github.com/" + p.github + "): " + i.work);
}
const mdList = [...byState.keys()].sort((a, b) => a.localeCompare(b, "en")).map((st) => "### " + st + "\n\n" + byState.get(st).join("\n")).join("\n\n") || "No outside contributors yet.";
const mdBlock = "<!-- contributors:start -->\n" + mdList + "\n<!-- contributors:end -->";
if (md.includes("<!-- contributors:start -->")) {
  md = md.replace(/<!-- contributors:start -->[\s\S]*?<!-- contributors:end -->/, () => mdBlock);
} else {
  const start = md.indexOf("## Contributors\n");
  const end = md.indexOf("\nWhen your pull request is merged");
  if (start < 0 || end < 0) { console.error("CONTRIBUTORS.md: could not find the contributors list"); process.exit(1); }
  md = md.slice(0, start + "## Contributors\n".length) + "\n" + mdBlock + "\n" + md.slice(end);
}

let stale = 0;
for (const [path, before, after, name] of [[indexPath, indexBefore, index, "index.html"], [mdPath, mdBefore, md, "CONTRIBUTORS.md"]]) {
  if (before === after) { console.log(name + " contributors are up to date."); continue; }
  if (CHECK) { console.error(name + " contributors are out of date. Run: node scripts/build-guides.mjs"); stale++; }
  else { writeFileSync(path, after); console.log("Updated contributors in " + name + "."); }
}
if (stale) process.exit(1);
