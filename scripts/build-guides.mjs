#!/usr/bin/env node
/**
 * Builds guide pages from the data files in data/ and the shared files in template/.
 *
 * Each data/NAME.json describes one state guide. The page is written to
 * NAME/index.html at the top of the repository, with its own copy of the shared
 * stylesheet and scripts in NAME/assets/. File names include a fingerprint of
 * their contents, like the existing guides.
 *
 * The six guides that were copied from coreymcdaniel.com (Arizona, California,
 * Nevada, Colorado, New York and New Mexico) are never changed by this script.
 *
 * Run:   node scripts/build-guides.mjs           (checks the data, writes the pages)
 *        node scripts/build-guides.mjs --check   (checks only, writes nothing;
 *                                                 exits 1 if a page is out of date)
 * It then runs scripts/build-pages.mjs, so docs/ (the GitHub Pages copy) is updated too.
 * With --check it also checks that docs/ is up to date.
 * No dependencies. Needs Node 18 or newer.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { loadGuides, menuHtml, otherGuidesHtml, OTHER_GUIDES_CSS } from "./guide-list.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const PROTECTED = new Set([
  "az-resource-guide", "california-resources-guide", "nevada-resources-guide",
  "colorado-resources-guide", "new-york-resources-guide", "new-mexico-resources-guide",
]);
const TABS = {
  help: { label: "🤝 Get Help Now", heading: "Get Help Now" },
  free: { label: "🆓 Free", heading: "Free Ways to Save" },
  cheap: { label: "💲 Low-Cost", heading: "Low-Cost Deals Worth Paying For" },
  dir: { label: "📍 More Places", heading: "More Places Near You" },
};
const NEEDS = [
  ["food", "🍽️", "Food today"], ["sleep", "🛏️", "A place to sleep"], ["temp", "🌡️", "Warm up or cool off"],
  ["clean", "🚿", "Shower, laundry or clothes"], ["health", "🩺", "See a doctor or dentist"], ["bills", "💵", "Help paying bills"],
  ["id", "📱", "Phone, ID or mail"], ["job", "💼", "Find a job"], ["safe", "🛡️", "I don't feel safe"], ["pets", "🐾", "Food for my pet"],
];
const CATEGORY_ICONS = {
  "Shelter & Outreach": "🛏️", "Food & Day Services": "🍲", "Food Pantries": "🥫", "Free Meals": "🍲",
  "Housing & Utilities": "🏠", "Housing & Shelter": "🏠", "Legal Help": "⚖️", "Health & Older Adults": "🩺",
  "Health & Crisis": "🩺", "Veterans & Families": "🎖️", "Jobs, Computers & Travel": "💼", "Jobs & Learning": "💼",
  "Benefits & Bills": "📝", "Safety & Abuse": "🛡️", "Day Centers & Showers": "🚿", "Showers, Laundry & Clothing": "🚿",
  "Warm Up & Cool Off": "🌡️", "Pets": "🐾", "Families & Babies": "🍼",
};
const TAB_IDS = ["help", "free", "cheap", "dir"];
const MARKER = "<!-- Built by scripts/build-guides.mjs from data/";
// Tabs for one guide. A guide can rename the four tabs, for example to group
// listings by type of help when it has no Free or Low-Cost listings.
function tabsFor(data) {
  const tabs = {};
  for (const t of TAB_IDS) tabs[t] = { ...TABS[t] };
  for (const [t, v] of Object.entries(data.tabs || {})) if (tabs[t] && v && typeof v === "object") tabs[t] = { ...tabs[t], ...v };
  return tabs;
}
const emojiStart = (s) => /^[^\p{L}\p{N}\s"'(\[]/u.test(String(s).trim());

const errors = [];
const warnings = [];
const err = (file, where, msg) => errors.push(file + ": " + where + ": " + msg);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fingerprint = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return MONTHS[m - 1] + " " + d + ", " + y; };
const slugify = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- CSV ----------
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

const splitList = (v) => v.split("|").map((s) => s.trim()).filter(Boolean);

// A listings CSV has one row per listing. Lists use "|" between items.
// phones: "Label=number" or "number", separated by "|". sources: "Label=https://..." separated by "|".
function listingsFromCsv(file, text) {
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!rows.length) { err(file, "file", "the CSV file is empty"); return []; }
  const head = rows[0].map((h) => h.trim());
  const known = ["id", "tab", "name", "organization", "category", "icon", "area", "cities", "needs", "description", "helps", "eligibility", "hours", "address", "directions", "phones", "website", "sources", "price", "keywords", "verified"];
  for (const h of head) if (!known.includes(h)) err(file, "header", 'unknown column "' + h + '". Known columns: ' + known.join(", "));
  for (const h of ["name", "category", "description"]) if (!head.includes(h)) err(file, "header", 'missing required column "' + h + '"');
  if (errors.length) return [];
  return rows.slice(1).map((cells, n) => {
    const get = (k) => { const i = head.indexOf(k); return i < 0 ? "" : (cells[i] || "").trim(); };
    const item = { _row: n + 2 };
    for (const k of ["id", "tab", "name", "organization", "category", "icon", "area", "description", "eligibility", "hours", "address", "directions", "website", "price", "keywords", "verified"]) {
      if (get(k)) item[k] = get(k);
    }
    if (get("cities")) item.cities = splitList(get("cities"));
    if (get("needs")) item.needs = splitList(get("needs"));
    if (get("helps")) item.helps = splitList(get("helps"));
    if (get("phones")) item.phones = splitList(get("phones")).map((p) => {
      const at = p.indexOf("=");
      if (at < 0) return { number: p };
      const rest = p.slice(at + 1).trim();
      const at2 = rest.indexOf("=");
      // "Label=number" or "Label=number=tel", and "=number=tel" when there is no label.
      if (at2 < 0) return { label: p.slice(0, at).trim(), number: rest };
      const item = { number: rest.slice(0, at2).trim(), tel: rest.slice(at2 + 1).trim() };
      if (p.slice(0, at).trim()) item.label = p.slice(0, at).trim();
      return item;
    });
    if (get("sources")) item.sources = splitList(get("sources")).map((s) => {
      const at = s.indexOf("=");
      return at < 0 ? { url: s } : { label: s.slice(0, at).trim(), url: s.slice(at + 1).trim() };
    });
    return item;
  });
}

// ---------- validation ----------
function checkUrl(file, where, url) {
  if (!isText(url) || !/^https:\/\/[^\s"]+$/.test(url)) err(file, where, '"' + url + '" is not a full link starting with https://');
}

function validate(file, data) {
  for (const k of ["slug", "state", "guideName", "h1", "lead", "description", "areaLabel", "timezone"]) {
    if (!isText(data[k])) err(file, k, "is required and must be text");
  }
  if (isText(data.slug) && !/^[a-z0-9-]+-guide$/.test(data.slug)) err(file, "slug", "must be lowercase words joined by hyphens and end in -guide, for example ohio-resources-guide");
  if (PROTECTED.has(data.slug)) err(file, "slug", data.slug + " is one of the six guides copied from coreymcdaniel.com and is not built from data");
  if (isText(data.slug) && file !== "data/" + data.slug + ".json") err(file, "slug", "should match the file name (" + file + ")");
  if (!isDate(data.checked)) err(file, "checked", "is required as a date like 2026-12-31");
  if (data.modified !== undefined && !isDate(data.modified)) err(file, "modified", "must be a date like 2026-12-31");
  if (typeof data.liveOnCoreySite !== "boolean") err(file, "liveOnCoreySite", "is required and must be true or false");
  if (isText(data.timezone)) { try { new Intl.DateTimeFormat("en-US", { timeZone: data.timezone }); } catch { err(file, "timezone", '"' + data.timezone + '" is not a time zone name such as America/New_York'); } }
  if (!Array.isArray(data.urgent) || !data.urgent.length) err(file, "urgent", 'is required: a list of sentences for the "Need help right now?" box');
  else data.urgent.forEach((u, i) => {
    if (!isText(u.text)) err(file, "urgent[" + i + "]", "needs a text");
    for (const [num, tel] of Object.entries(u.phones || {})) if (!/^[+\d]+$/.test(tel)) err(file, "urgent[" + i + "]", 'phone "' + num + '" must link to digits only, got "' + tel + '"');
    for (const num of Object.keys(u.phones || {})) if (isText(u.text) && !u.text.includes(num)) err(file, "urgent[" + i + "]", 'phone "' + num + '" does not appear in the text');
  });
  const cityIds = new Set(["state"]);
  if (data.cities !== undefined) {
    if (!Array.isArray(data.cities)) err(file, "cities", "must be a list");
    else data.cities.forEach((c, i) => {
      if (!isText(c.id) || !/^[a-z0-9-]+$/.test(c.id) || c.id === "state") err(file, "cities[" + i + "]", 'needs an id of lowercase letters, digits and hyphens (not "state")');
      if (!isText(c.name)) err(file, "cities[" + i + "]", "needs a name");
      if (cityIds.has(c.id)) err(file, "cities[" + i + "]", 'duplicate city id "' + c.id + '"');
      cityIds.add(c.id);
    });
  }
  if (!Array.isArray(data.listings) || !data.listings.length) { err(file, "listings", "is required and must contain at least one listing"); return; }
  const ids = new Set();
  const names = new Set();
  data.listings.forEach((l, i) => {
    const where = l._row ? "CSV row " + l._row : "listings[" + i + "]" + (isText(l.name) ? " (" + l.name + ")" : "");
    for (const k of ["name", "category", "description"]) if (!isText(l[k])) err(file, where, '"' + k + '" is required');
    const tab = l.tab || "help";
    if (!TABS[tab]) err(file, where, '"tab" must be one of help, free, cheap, dir (got "' + l.tab + '")');
    if (l.id !== undefined && (!isText(l.id) || !/^[a-z0-9-]+$/.test(l.id))) err(file, where, '"id" must use lowercase letters, digits and hyphens');
    const id = l.id || slugify(l.name || "");
    if (ids.has(id)) err(file, where, 'duplicate id "' + id + '". Give each listing its own id');
    ids.add(id);
    if (names.has(l.name)) warnings.push(file + ": " + where + ': another listing has the same name "' + l.name + '"');
    names.add(l.name);
    if (l.cities !== undefined) {
      if (!Array.isArray(l.cities) || !l.cities.length) err(file, where, '"cities" must be a list of city ids, or ["state"]');
      else for (const c of l.cities) if (!cityIds.has(c)) err(file, where, 'city "' + c + '" is not listed under "cities" at the top of the file');
    }
    if (l.needs !== undefined) {
      if (!Array.isArray(l.needs)) err(file, where, '"needs" must be a list');
      else for (const n of l.needs) if (!NEEDS.some(([k]) => k === n)) err(file, where, 'need "' + n + '" is not one of ' + NEEDS.map(([k]) => k).join(", "));
    }
    if (l.helps !== undefined && (!Array.isArray(l.helps) || l.helps.some((h) => !isText(h)))) err(file, where, '"helps" must be a list of short sentences');
    if (l.phones !== undefined) {
      if (!Array.isArray(l.phones)) err(file, where, '"phones" must be a list');
      else l.phones.forEach((p, j) => {
        if (!p || !isText(p.number)) err(file, where, "phones[" + j + '] needs a "number"');
        else if (p.tel !== undefined && !/^[+\d]+$/.test(p.tel)) err(file, where, "phones[" + j + '] "tel" must be digits, with an optional +');
        else if (!/\d/.test(p.number)) err(file, where, "phones[" + j + '] "' + p.number + '" has no digits');
      });
    }
    if (l.sources !== undefined) {
      if (!Array.isArray(l.sources)) err(file, where, '"sources" must be a list');
      else l.sources.forEach((s, j) => { if (!s || !isText(s.label)) err(file, where, "sources[" + j + '] needs a "label"'); checkUrl(file, where + " sources[" + j + "]", s && s.url); });
    }
    if (!l.sources || !l.sources.length) warnings.push(file + ": " + where + ": no official source link");
    if (l.website !== undefined) checkUrl(file, where + " website", l.website);
    if (l.verified !== undefined && !isDate(l.verified)) err(file, where, '"verified" must be a date like 2026-12-31');
    if (l.hours_schedule !== undefined) {
      const h = l.hours_schedule;
      const ok = h && (h.always === true || (Array.isArray(h.weekly) && h.weekly.every((w) => Array.isArray(w) && w.length === 3 && w.every(Number.isInteger) && w[0] >= 0 && w[0] <= 6 && w[1] >= 0 && w[2] <= 1440 && w[1] < w[2])));
      if (!ok) err(file, where, '"hours_schedule" must be {"always": true} or {"weekly": [[day, startMinute, endMinute], ...]} with day 0 = Sunday');
    }
  });
  if (!isText(data.title)) err(file, "title", "is required: the SEO page title, such as \"Ohio Resources Guide: Columbus and Cleveland Help\"");
  else if (data.title.length > 70) err(file, "title", "is " + data.title.length + " characters. Keep it to 70 or fewer so search results show all of it");
  if (isText(data.description) && (data.description.length < 50 || data.description.length > 170)) err(file, "description", "is " + data.description.length + " characters. Write a meta description of 50 to 170 characters that says what the guide covers");
  if (!Array.isArray(data.keywords) || data.keywords.length < 3) err(file, "keywords", "is required: a list of at least 3 search phrases for this state, such as \"Ohio resources\" or \"food assistance Columbus\"");
  else if (data.keywords.some((k) => !isText(k))) err(file, "keywords", "must be a list of text phrases");
  if (data.contributors !== undefined) {
    if (!Array.isArray(data.contributors)) err(file, "contributors", "must be a list of {github, work}");
    else data.contributors.forEach((c, i) => {
      if (!c || !isText(c.github) || !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(c.github)) err(file, "contributors[" + i + "]", "needs the contributor's GitHub username in \"github\"");
      if (!c || !isText(c.work)) err(file, "contributors[" + i + "]", "needs \"work\": a short description of what this person did");
    });
  }
  if (data.menu !== undefined) err(file, "menu", "is no longer used. The More State Resources menu and the Other State Guides section are built from data/guides.json. Remove menu from this file");
  if (data.tabs !== undefined) {
    if (!data.tabs || typeof data.tabs !== "object" || Array.isArray(data.tabs)) err(file, "tabs", "must be an object such as {\"help\": {\"label\": \"🛏️ Shelter & Safety\", \"heading\": \"Shelter & Safety\"}}");
    else for (const [t, v] of Object.entries(data.tabs)) {
      if (!TAB_IDS.includes(t)) err(file, "tabs", '"' + t + '" is not a tab. Use help, free, cheap or dir');
      else if (!v || typeof v !== "object") err(file, "tabs." + t, "must be an object with label, heading and note");
      else {
        for (const k of Object.keys(v)) if (!["label", "heading", "note", "style"].includes(k)) err(file, "tabs." + t, 'unknown field "' + k + '". Use label, heading, note or style');
        if (v.label !== undefined && (!isText(v.label) || !emojiStart(v.label))) err(file, "tabs." + t, '"label" must start with an icon, for example "🛏️ Shelter & Safety"');
        if (v.heading !== undefined && !isText(v.heading)) err(file, "tabs." + t, '"heading" must be text');
        if (v.style !== undefined && !["cards", "directory"].includes(v.style)) err(file, "tabs." + t, '"style" must be "cards" or "directory"');
      }
    }
  }
  if (data.searchAllTabs !== undefined && typeof data.searchAllTabs !== "boolean") err(file, "searchAllTabs", "must be true or false");
  // Every category needs an icon, so every card and category button shows one.
  const tabs = tabsFor(data);
  const used = TAB_IDS.filter((t) => data.listings.some((l) => (l.tab || "help") === t));
  if (used.length === 1 && data.listings.length >= 12 && data.tabs === undefined) {
    warnings.push(file + ": all " + data.listings.length + ' listings are in one tab, so the page shows a single tab. Group them into two to four tabs with "tabs" and the listing "tab" field, as described in template/README.md');
  }
  data.listings.forEach((l, i) => {
    const where = l._row ? "CSV row " + l._row : "listings[" + i + "]" + (isText(l.name) ? " (" + l.name + ")" : "");
    if (isText(l.category) && !CATEGORY_ICONS[l.category] && !l.icon) err(file, where, 'category "' + l.category + '" has no icon. Use one of these categories: ' + Object.keys(CATEGORY_ICONS).join(", ") + '. Or set "icon" to one emoji for this listing');
    if (l.icon !== undefined && (!isText(l.icon) || !emojiStart(l.icon) || l.icon.length > 4)) err(file, where, '"icon" must be one emoji');
    if (!isText(l.verified)) err(file, where, '"verified" is required: the date this listing was checked, like 2026-12-31');
    if (!Array.isArray(l.sources) || !l.sources.length) err(file, where, '"sources" is required: at least one official source link, {"label": "...", "url": "https://..."}');
    if ((!Array.isArray(l.phones) || !l.phones.length) && !isText(l.address) && !isText(l.website) && !(l.sources || []).length) err(file, where, "needs a phone number, an address, a website or a source so people can reach it");
    if (l.area !== undefined && !isText(l.area)) err(file, where, '"area" must be text');
    if (Array.isArray(data.cities) && data.cities.length > 1 && !isText(l.area)) err(file, where, '"area" is required when the guide covers several cities, for example "Statewide" or "Lowell"');
  });
  void tabs;
}

// ---------- rendering ----------
function telOf(p) {
  if (p.tel) return p.tel;
  return p.number.replace(/[^\d]/g, "");
}
const phoneText = (p) => (p.label ? esc(p.label) + ": " : "") + '<a href="tel:' + esc(telOf(p)) + '">' + esc(p.number) + "</a>";
const mapsUrl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q).replace(/%20/g, "+");
const hostOf = (url) => url.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
const citiesOf = (l) => esc((l.cities && l.cities.length ? l.cities : ["state"]).join(" "));

function urgentHtml(list) {
  return list.map((u) => {
    // Replace longer numbers first, and never touch a number that is already inside a link.
    const phones = Object.entries(u.phones || {}).sort((a, b) => b[0].length - a[0].length);
    let parts = [esc(u.text)];
    for (const [num, tel] of phones) {
      const next = [];
      for (const part of parts) {
        if (typeof part !== "string") { next.push(part); continue; }
        const pieces = part.split(esc(num));
        pieces.forEach((piece, i) => { if (i) next.push({ link: '<a href="tel:' + esc(tel) + '">' + esc(num) + "</a>" }); next.push(piece); });
      }
      parts = next;
    }
    return parts.map((p) => (typeof p === "string" ? p : p.link)).join("");
  }).join(" ");
}

// Directions buttons. Two addresses written as "A · B" get one button each,
// named by the city in the address when it can be read.
function directionsOf(l) {
  if (l.directions) return [{ query: l.directions, label: "Get directions" }];
  if (!l.address) return [];
  const parts = l.address.split("·").map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return [{ query: l.name + ", " + l.address, label: "Get directions" }];
  return parts.map((a) => {
    const m = a.match(/,\s*([^,]+?),\s*[A-Z]{2}\b/);
    return { query: l.name + ", " + a, label: m ? "Directions to " + m[1].trim() : "Directions to " + a };
  });
}

function cardHtml(l, tabs = TABS) {
  const tab = l.tab || "help";
  const id = tab + "-" + (l.id || slugify(l.name));
  const icon = l.icon || CATEGORY_ICONS[l.category] || "📍";
  const catIcon = CATEGORY_ICONS[l.category] || "📍";
  const attrs = ['class="item glass"', 'data-cat="' + esc(l.category) + '"'];
  if (l.needs && l.needs.length) attrs.push('data-needs="' + esc(l.needs.join(" ")) + '"');
  attrs.push('data-cities="' + citiesOf(l) + '"');
  if (l.hours_schedule) {
    if (l.hours_schedule.always) attrs.push('data-oh=\'{"a": 1}\'');
    else attrs.push("data-oh='" + esc(JSON.stringify({ w: l.hours_schedule.weekly })) + "'");
  }
  attrs.push('id="' + esc(id) + '"');
  const area = l.area ? '<span class="arealine">' + esc(l.area) + "</span>" : "";
  const brand = l.organization ? '<span class="brand">' + esc(l.organization) + "</span>" : "";
  const status = '<span class="status" hidden></span>';
  const out = [];
  out.push("<details " + attrs.join(" ") + ">");
  out.push('<summary><span class="bub" aria-hidden="true">' + icon + '</span><span class="st"><h3>' + esc(l.name) + "</h3>" + brand + area + '<span class="pill"><span aria-hidden="true">' + catIcon + "</span> " + esc(l.category) + "</span>" + status + '</span><span class="chev" aria-hidden="true">▾</span></summary>');
  const body = [];
  body.push('<div class="sec"><h4><span aria-hidden="true">💡</span> What it is</h4><p>' + esc(l.description) + "</p></div>");
  if (l.helps && l.helps.length) body.push('<div class="sec"><h4><span aria-hidden="true">👍</span> How it can help you</h4><ul class="checks">' + l.helps.map((h) => "<li>" + esc(h) + "</li>").join("") + "</ul></div>");
  if (l.price) body.push('<div class="sec"><h4><span aria-hidden="true">🏷️</span> Price</h4><p class="box">' + esc(l.price) + "</p></div>");
  const facts = [];
  if (l.eligibility) facts.push('<li><span aria-hidden="true">✅</span><span><b>Who can use it:</b> ' + esc(l.eligibility) + "</span></li>");
  if (l.address) facts.push('<li><span aria-hidden="true">📍</span><span><b>Address:</b> ' + esc(l.address) + "</span></li>");
  if (l.hours) facts.push('<li><span aria-hidden="true">🕒</span><span><b>Hours:</b> ' + esc(l.hours) + "</span></li>");
  if (l.phones && l.phones.length) facts.push('<li><span aria-hidden="true">📞</span><span><b>Phone:</b> ' + l.phones.map(phoneText).join(" · ") + "</span></li>");
  if (l.verified) facts.push('<li><span aria-hidden="true">🗓️</span><span><b>Checked:</b> ' + esc(longDate(l.verified)) + "</span></li>");
  if (facts.length) body.push('<ul class="facts">' + facts.join("") + "</ul>");
  const actions = [];
  for (const p of l.phones || []) actions.push('<a class="btn primary" href="tel:' + esc(telOf(p)) + '">📞 Call ' + esc(p.number) + (p.label ? " (" + esc(p.label) + ")" : "") + "</a>");
  for (const d of directionsOf(l)) actions.push('<a class="btn" href="' + esc(mapsUrl(d.query)) + '" rel="noopener" target="_blank">🧭 ' + esc(d.label) + '<span class="sr"> (opens Google Maps in a new tab)</span></a>');
  const site = l.website || ((l.sources || [])[0] || {}).url;
  if (site) actions.push('<a class="btn" href="' + esc(site) + '" rel="noopener" target="_blank">🔗 ' + (l.website ? esc(hostOf(site)) : "Official website") + '<span class="sr"> (opens in a new tab)</span></a>');
  if (actions.length) body.push('<div class="actions">' + actions.join("") + "</div>");
  const extraSources = l.website ? (l.sources || []) : (l.sources || []).slice(1);
  if (extraSources.length) body.push('<p class="sources"><b>' + (extraSources.length === 1 ? "More information:" : "More information and sources:") + '</b> ' + extraSources.map((s) => '<a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.label) + '<span class="sr"> (opens in a new tab)</span></a>').join(" · ") + "</p>");
  if (l.keywords) body.push('<span class="sr">' + esc(l.keywords) + "</span>");
  body.push('<a class="reportlink" data-item="' + esc(l.name) + '" href="#report">⚠️ Report a problem with this listing</a>');
  out.push('<div class="body">' + body.join("\n") + "</div></details>");
  return out.join("\n");
}

function dirHtml(l) {
  const icon = l.icon || CATEGORY_ICONS[l.category] || "📍";
  const parts = [];
  parts.push('<div class="item ditem" data-cat="' + esc(l.category) + '" data-cities="' + citiesOf(l) + '" id="dir-' + esc(l.id || slugify(l.name)) + '">');
  parts.push('<h3><span aria-hidden="true">' + icon + "</span> " + esc(l.name) + "</h3>");
  if (l.area) parts.push('<p class="da">' + esc(l.area) + "</p>");
  if (l.address) parts.push('<p class="da">📍 ' + esc(l.address) + "</p>");
  parts.push('<p class="dh">🕒 ' + esc(l.hours || l.description) + "</p>");
  const links = [];
  for (const p of l.phones || []) links.push('<a class="dphone" href="tel:' + esc(telOf(p)) + '">☎ ' + esc(p.number) + "</a>");
  const place = l.directions || (l.address && !l.address.includes("·") ? l.address : "");
  if (place) links.push('<a href="' + esc(mapsUrl(place)) + '" rel="noopener" target="_blank">🧭 Directions<span class="sr"> (opens in a new tab)</span></a>');
  if (l.website) links.push('<a href="' + esc(l.website) + '" rel="noopener" target="_blank">🔗 ' + esc(hostOf(l.website)) + '<span class="sr"> (opens in a new tab)</span></a>');
  if (l.keywords) links.push('<span class="sr">' + esc(l.keywords) + "</span>");
  links.push('<a class="reportlink" data-item="' + esc(l.name) + '" href="#report">⚠️ Report a problem with this listing</a>');
  parts.push('<p class="dl">' + links.join("") + "</p></div>");
  return parts.map((p) => (typeof p === "string" ? p : p.link)).join("");
}

function reportHtml(data, listings) {
  const issues = "https://github.com/coreymcdaniel/resource-guides/issues";
  if (!data.liveOnCoreySite) {
    const live = data.reportFallbackGuide || "colorado-resources-guide";
    return '<section class="report glass report-note" id="report" aria-labelledby="reporth"><p class="report__title" id="reporth">Report a Problem or Suggest a Resource</p>\n' +
      '<p>See something wrong, or know a place that should be listed? This guide is not on coreymcdaniel.com yet, so please tell us on GitHub, or use the form on one of the guides that is already there. Reports are checked at the next update. GitHub issues are public, so please leave out personal information and requests for individual help.</p>\n' +
      '<div class="actions"><a class="btn primary" href="' + issues + '">Open an issue on GitHub</a><a class="btn" href="https://coreymcdaniel.com/' + esc(live) + '/#report">Use the form on another guide</a></div></section>';
  }
  const groups = Object.keys(TABS).map((tab) => {
    const items = listings.filter((l) => (l.tab || "help") === tab);
    if (!items.length) return "";
    return '<optgroup label="' + esc(TABS[tab].heading) + '">' + items.map((l) => "<option>" + esc(l.name) + "</option>").join("") + "</optgroup>";
  }).join("");
  const types = ["Closed or moved", "Wrong hours", "Wrong phone number or address", "Website link doesn't work", "Add a new resource or amenity at this location", "Something else"];
  return '<section class="report glass" id="report" aria-labelledby="reporth"><p class="report__title" id="reporth">Report a Problem or Suggest a Resource</p>\n' +
    "<p>See something wrong, or know a place that should be listed? Tell us and it will be checked at the next update.</p>\n" +
    '<form id="rpform" novalidate>\n<label for="rp-item">1. Which listing?</label>\n' +
    '<select id="rp-item" name="listing"><option value="">Choose a listing (or pick “Add a new resource”)</option><option>Add a new resource or amenity at this location</option>' + groups + "</select>\n" +
    "<fieldset><legend>2. What is the problem?</legend>\n" +
    types.map((t, i) => '<label class="rp-opt"><input type="radio" name="rp-type" value="' + esc(t) + '"' + (i === 0 ? " checked" : "") + "> " + esc(t) + "</label>").join("\n") + "</fieldset>\n" +
    '<label for="rp-details">3. Details (optional)</label>\n' +
    '<textarea id="rp-details" rows="4" maxlength="1000" placeholder="For example: “They now close at 5 p.m. on Fridays.”"></textarea>\n' +
    '<label for="rp-email">4. Your email (optional, only if you would like a reply)</label>\n' +
    '<input id="rp-email" type="email" inputmode="email" autocomplete="email" maxlength="200">\n' +
    '<div class="hp" aria-hidden="true"><label>Leave this empty <input id="rp-website" name="website" type="text" tabindex="-1" autocomplete="off"></label><input id="rp-gotcha" name="_gotcha" type="text" tabindex="-1" autocomplete="off"></div>\n' +
    '<div class="rp-ts" id="rp-ts"></div>\n' +
    '<div class="actions"><button class="btn primary" id="rp-send" type="submit">SEND</button></div>\n' +
    '<p class="rp-msg" id="rp-msg" role="status" aria-live="polite"></p>\n' +
    "</form></section>";
}

const escAttr = esc;
function contributorItem(c, where) {
  const user = esc(c.github);
  return '<li class="contrib"><img src="https://github.com/' + user + '.png?size=104" alt="" width="52" height="52" loading="lazy" decoding="async">' +
    '<span><a class="who" href="https://github.com/' + user + '">@' + user + '</a>' +
    '<span class="did">' + esc(c.work) + "</span>" + (where ? '<span class="where">' + esc(where) + "</span>" : "") + "</span></li>";
}
function contributorsHtml(list) {
  if (!list.length) return "";
  return '<section class="contributors glass" id="contributors" aria-labelledby="contribh"><h2 id="contribh">Contributors</h2>\n' +
    "<p>Thank you to everyone who helped with this guide.</p>\n<ul class=\"contrib-list\">\n" +
    list.map((c) => contributorItem(c)).join("\n") + "\n</ul></section>";
}

function render(data, assets) {
  const slug = data.slug;
  const listings = data.listings;
  const byTab = (t) => listings.filter((l) => (l.tab || "help") === t);
  const T = tabsFor(data);
  const tabs = TAB_IDS.filter((t) => byTab(t).length);
  const dirStyle = !(((data.tabs || {}).dir || {}).style === "cards");
  // A guide that is not on coreymcdaniel.com yet points search engines to its GitHub Pages copy.
  const canonical = data.liveOnCoreySite ? "https://coreymcdaniel.com/" + slug + "/" : guideList.pagesUrl + slug + "/";
  const ogImage = data.ogImage || (data.liveOnCoreySite ? "https://coreymcdaniel.com/images/" : guideList.pagesUrl + "images/") + slug + "-og.jpg";
  const guideName = data.guideName;
  const checked = longDate(data.checked);

  const stateLinks = menuHtml(guideList, slug);

  const needTabs = data.searchAllTabs ? TAB_IDS : ["help"];
  const usedNeeds = new Set(listings.filter((l) => needTabs.includes(l.tab || "help")).flatMap((l) => l.needs || []));
  const needs = NEEDS.filter(([k]) => usedNeeds.has(k)).map(([k, icon, label]) => '<button class="need" type="button" data-need="' + k + '" aria-pressed="false"><span class="nicon" aria-hidden="true">' + icon + "</span>" + esc(label) + "</button>").join("");

  const tabsHtml = tabs.map((t, i) => {
    const n = byTab(t).length;
    const small = (data.tabNotes && data.tabNotes[t]) || n + " " + (n === 1 ? "listing" : "listings");
    return '<button role="tab" id="tab-' + t + '" data-tab="' + t + '" aria-controls="list" aria-selected="' + (i === 0 ? "true" : "false") + '">' + esc(T[t].label) + "<small>" + esc(small) + "</small></button>";
  }).join("\n");

  const cities = data.cities || [];
  const city = cities.length > 1 ? '<div class="citypick"><label for="city">City</label><select id="city"><option value="">All cities</option>' + cities.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>").join("") + '<option value="state">Statewide only</option></select></div>' : "";

  const anyHours = listings.some((l) => l.hours_schedule);
  const notes = [];
  if (data.listNote) notes.push('<p class="note">' + esc(data.listNote) + "</p>");
  if (anyHours) notes.push('<p class="note">Green and gray labels show whether a place is open right now when we have confirmed hours. Hours can change, so call before you go.</p>');

  const others = tabs.filter((t) => t !== "help").map((t) => {
    const items = byTab(t).map((l) => (t === "dir" && dirStyle ? dirHtml(l) : cardHtml(l, T))).join("\n");
    const note = t === "dir" && dirStyle ? '<p class="note">' + esc(data.directoryNote || "Use Search or Categories to narrow the list.") + "</p>" : "";
    const more = t === "dir" && dirStyle ? '<div class="moreline"><button class="tbtn" id="morebtn" type="button" hidden>Show more places</button></div>' : "";
    return '<section id="sec-' + t + '" aria-labelledby="h-' + t + '" hidden><h2 class="lh" id="h-' + t + '">' + esc(T[t].heading) + "</h2>\n" + note + "\n" + items + "\n" + more + "</section>";
  }).join("\n");
  // The script expects the "show more" button to exist.
  const moreFallback = tabs.includes("dir") && dirStyle ? "" : '<button id="morebtn" type="button" hidden></button>';

  const report = reportHtml(data, listings);
  const about = (data.about || []).map((p) => "<p>" + esc(p) + "</p>").join("\n");
  const meta = [
    '<span class="glass">📍 ' + esc(data.areaLabel) + "</span>",
    '<span class="glass">✅ Listings checked ' + esc(checked) + "</span>",
    ...(data.credits || []).map((c) => '<span class="glass">✍️ ' + esc(c) + "</span>"),
  ].join("");

  const printCols = [];
  const cats = [];
  const printable = data.searchAllTabs ? listings : byTab("help");
  for (const l of printable) if (!cats.includes(l.category)) cats.push(l.category);
  for (const c of cats) {
    const items = printable.filter((l) => l.category === c).map((l) => {
      const bits = ["<b>" + esc(l.name) + "</b>"];
      if (l.area) bits.push('<span class="po">' + esc(l.area) + "</span>");
      if (l.address) bits.push(esc(l.address));
      for (const p of l.phones || []) bits.push("☎ " + esc(p.number));
      if (l.hours) bits.push(esc(l.hours));
      return "<li>" + bits.join(" · ") + "</li>";
    }).join("");
    printCols.push("<section><h3>" + esc(c) + "</h3><ul>" + items + "</ul></section>");
  }
  const printNumbers = (data.printNumbers || []).map((n) => "<b>" + esc(n) + "</b>").join(" · ");

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": "https://coreymcdaniel.com/#website", url: "https://coreymcdaniel.com/", name: "Corey McDaniel", publisher: { "@id": "https://coreymcdaniel.com/#corey" } },
      { "@type": "Person", "@id": "https://coreymcdaniel.com/#corey", name: "Corey McDaniel", url: "https://coreymcdaniel.com/" },
      {
        "@type": "WebPage", "@id": canonical, url: canonical, name: data.h1, isPartOf: { "@id": "https://coreymcdaniel.com/#website" },
        dateModified: data.modified || data.checked, inLanguage: "en-US",
        description: data.description, keywords: (data.keywords || []).join(", "),
        about: { "@type": "State", name: data.state }, spatialCoverage: { "@type": "AdministrativeArea", name: data.state },
        ...((data.contributors || []).length ? { contributor: data.contributors.map((c) => ({ "@type": "Person", name: c.github, url: "https://github.com/" + c.github })) } : {}),
        breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://coreymcdaniel.com/" },
          { "@type": "ListItem", position: 2, name: guideName, item: canonical },
        ] },
        mainEntity: { "@type": "ItemList", name: guideName, numberOfItems: listings.length, itemListElement: listings.map((l, i) => ({
          "@type": "ListItem", position: i + 1, name: l.name, url: canonical + "#" + (l.tab || "help") + "-" + (l.id || slugify(l.name)),
        })) },
      },
    ],
  };

  const config = { guide: guideName, tz: data.timezone, heat: data.heatSeason || [6, 8] };
  if (data.searchAllTabs) config.allTabs = true;
  if (tabs.includes("dir") && !dirStyle) config.dirCards = true;
  const values = {
    TITLE: esc(data.title || guideName + " | Corey McDaniel"),
    DESCRIPTION: esc(data.description),
    CANONICAL: canonical,
    GEO_REGION: esc(data.geoRegion || ""),
    GEO_PLACE: esc(data.geoPlace || ""),
    OG_TITLE: esc(guideName + ": " + data.h1),
    OG_IMAGE: esc(ogImage),
    KEYWORDS: esc((data.keywords || []).join(", ")),
    OG_ALT: esc(data.ogAlt || guideName),
    MODIFIED: esc(data.modified || data.checked),
    LDJSON: JSON.stringify(ld).replace(/</g, "\\u003c"),
    SLUG: slug,
    CSS: assets.css, THEME: assets.theme, JS: assets.js,
    STATE_LINKS: stateLinks,
    CONTRIBUTORS: contributorsHtml(data.contributors || []),
    OTHER_GUIDES: otherGuidesHtml(guideList, slug, "en", guideList.pagesUrl),
    GUIDE_NAME: esc(guideName),
    H1: esc(data.h1),
    LEAD: esc(data.lead),
    META: meta,
    URGENT: urgentHtml(data.urgent),
    NEEDS: needs,
    TABS_CLASS: "tabs-" + tabs.length,
    TABS: tabsHtml,
    CITY: city,
    SEARCH_PLACEHOLDER: esc(data.searchPlaceholder || "Try “food”, “shelter” or “rent”"),
    EMPTY_CITY: cities.length > 1 ? ", or choose another city" : "",
    OPEN_NOW: anyHours ? '<button class="tbtn" id="opennow" type="button" aria-pressed="false">🟢 Open now only</button>' : '<button id="opennow" type="button" hidden aria-pressed="false"></button>',
    NOTES: notes.join("\n"),
    HELP_HEADING: esc(T.help.heading),
    HELP_ITEMS: byTab("help").map((l) => cardHtml(l)).join("\n"),
    OTHER_SECTIONS: others + moreFallback,
    REPORT: report,
    ABOUT: about,
    FOOTER: esc(data.footer || "Listings checked " + checked + ". Hours can change without notice; please call ahead."),
    PRINT_TITLE: esc(data.printTitle || data.h1),
    PRINT_NUMBERS: printNumbers,
    PRINT_COLUMNS: printCols.join(""),
    CHECKED: esc(checked),
    CONFIG: JSON.stringify(config).replace(/</g, "\\u003c"),
  };
  const template = readFileSync(join(ROOT, "template", "guide.html"), "utf8");
  const html = template.replace(/{{([A-Z0-9_]+)}}/g, (_, k) => {
    if (!(k in values)) throw new Error("template/guide.html uses unknown placeholder {{" + k + "}}");
    return values[k];
  });
  return MARKER + slug + ".json. Edit the data file, not this page. -->\n" + html;
}

// ---------- main ----------
const dataDir = join(ROOT, "data");
const files = existsSync(dataDir) ? readdirSync(dataDir).filter((f) => f.endsWith(".json") && f !== "guides.json").sort() : [];
if (!files.length) { console.error("No data files found in data/."); process.exit(1); }

const guideList = loadGuides(ROOT);
const css = Buffer.concat([readFileSync(join(ROOT, "template", "assets", "guide.css")), Buffer.from(OTHER_GUIDES_CSS)]);
const js = readFileSync(join(ROOT, "template", "assets", "guide.js"));
const theme = readFileSync(join(ROOT, "template", "assets", "theme.js"));
const assets = { css: "guide." + fingerprint(css) + ".css", js: "guide." + fingerprint(js) + ".js", theme: "theme." + fingerprint(theme) + ".js" };

const outputs = [];
for (const f of files) {
  const file = "data/" + f;
  let data;
  try { data = JSON.parse(readFileSync(join(dataDir, f), "utf8")); }
  catch (e) { err(file, "file", "is not valid JSON (" + e.message + ")"); continue; }
  if (data.listingsCsv) {
    const csvPath = join(ROOT, data.listingsCsv);
    if (!existsSync(csvPath)) err(file, "listingsCsv", "cannot find " + data.listingsCsv);
    else data.listings = listingsFromCsv(data.listingsCsv, readFileSync(csvPath, "utf8"));
  }
  validate(file, data);
  outputs.push({ file, data });
}

// The shared list of guides must name every guide built from data, with the same liveOnCoreySite value.
for (const { file, data } of outputs) {
  const g = guideList.guides.find((x) => x.slug === data.slug);
  if (!g) err(file, "slug", data.slug + " is not in data/guides.json. Add it there so it appears in the More State Resources menu and the Other State Guides section");
  else if (typeof data.liveOnCoreySite === "boolean" && g.liveOnCoreySite !== data.liveOnCoreySite) err(file, "liveOnCoreySite", "does not match data/guides.json");
}
for (const g of guideList.guides) {
  if (!existsSync(join(ROOT, g.slug, "index.html")) && !outputs.some((o) => o.data.slug === g.slug)) err("data/guides.json", g.slug, "has no guide folder");
}

if (errors.length) {
  console.error("The guide data has " + errors.length + " problem" + (errors.length === 1 ? "" : "s") + ":\n" + errors.map((e) => "  " + e).join("\n"));
  process.exit(1);
}
for (const w of warnings) console.warn("Warning: " + w);

let stale = 0;
for (const { file, data } of outputs) {
  const dir = join(ROOT, data.slug);
  const html = render(data, assets);
  const wanted = new Map([
    ["index.html", Buffer.from(html)],
    ["assets/" + assets.css, css], ["assets/" + assets.js, js], ["assets/" + assets.theme, theme],
  ]);
  if (existsSync(dir)) {
    const page = join(dir, "index.html");
    if (!existsSync(page) || !readFileSync(page, "utf8").startsWith(MARKER)) {
      console.error(data.slug + "/ exists but was not built from data. Refusing to overwrite it.");
      process.exit(1);
    }
  }
  const current = new Map();
  if (existsSync(dir)) {
    if (existsSync(join(dir, "index.html"))) current.set("index.html", readFileSync(join(dir, "index.html")));
    if (existsSync(join(dir, "assets"))) for (const a of readdirSync(join(dir, "assets"))) current.set("assets/" + a, readFileSync(join(dir, "assets", a)));
  }
  const same = current.size === wanted.size && [...wanted].every(([k, v]) => current.has(k) && current.get(k).equals(v));
  if (same) { console.log(data.slug + "/ is up to date (" + data.listings.length + " listings)."); continue; }
  if (CHECK) { console.error(data.slug + "/ is out of date. Run: node scripts/build-guides.mjs"); stale++; continue; }
  rmSync(dir, { recursive: true, force: true });
  for (const [rel, buf] of wanted) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), buf); }
  console.log("Wrote " + data.slug + "/ from " + file + " (" + data.listings.length + " listings).");
}
const nav = spawnSync(process.execPath, [join(ROOT, "scripts", "sync-guide-nav.mjs"), ...(CHECK ? ["--check"] : [])], { stdio: "inherit" });
if (nav.status !== 0) process.exit(nav.status || 1);
const contrib = spawnSync(process.execPath, [join(ROOT, "scripts", "sync-contributors.mjs"), ...(CHECK ? ["--check"] : [])], { stdio: "inherit" });
if (contrib.status !== 0) process.exit(contrib.status || 1);
// Keep docs/ (the GitHub Pages copy) in step with the guides.
if (stale) process.exit(1);
const pages = spawnSync(process.execPath, [join(ROOT, "scripts", "build-pages.mjs"), ...(CHECK ? ["--check"] : [])], { stdio: "inherit" });
if (pages.status !== 0) process.exit(pages.status || 1);
if (!CHECK) console.log("docs/ was updated too.");
