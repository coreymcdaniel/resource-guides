// Shared list of state guides, used by scripts/build-guides.mjs and scripts/sync-guide-nav.mjs.
// One source: data/guides.json.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function loadGuides(root) {
  const data = JSON.parse(readFileSync(join(root, "data", "guides.json"), "utf8"));
  const guides = data.guides.slice().sort((a, b) => a.state.localeCompare(b.state, "en"));
  return { guides, pagesUrl: data.pagesUrl };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Where a link to a guide should point. A guide that is not on coreymcdaniel.com
// yet is linked at its GitHub Pages copy, so the link never leads to a missing
// page. scripts/build-pages.mjs turns root paths into relative paths for GitHub Pages.
export function guideHref(list, slug, live) {
  return live ? "/" + slug + "/" : list.pagesUrl + slug + "/";
}

const isHere = (g, current) => g.slug === current || (g.translations || []).some((t) => t.slug === current);

// The links inside the "More State Resources" menu. current is the slug of the page.
// On a translated page, that state's entry points to the same translation.
export function menuHtml(list, current, lang = "en") {
  const names = STATE_NAMES[lang] || {};
  const areas = AREAS[lang] || {};
  return list.guides.map((g) => {
    const here = isHere(g, current);
    const href = here ? "/" + current + "/" : guideHref(list, g.slug, g.liveOnCoreySite);
    return "<a" + (here ? ' aria-current="page"' : "") + ' href="' + esc(href) + '"><b>' + esc(names[g.state] || g.state) + "</b><small>" + esc(areas[g.area] || g.area) + "</small></a>";
  }).join("");
}

const TEXT = {
  en: { title: "Other State Guides", lead: "Each guide lists help for its own state. Choose a state to open its guide.", here: "You are here", all: "See all resource guides", langs: "Also in" },
  es: { title: "Guías de otros estados", lead: "Cada guía tiene ayuda para su propio estado. Elige un estado para abrir su guía.", here: "Estás aquí", all: "Ver todas las guías de recursos", langs: "También en" },
  ru: { title: "Справочники других штатов", lead: "В каждом справочнике собрана помощь для своего штата. Выберите штат, чтобы открыть его справочник.", here: "Вы здесь", all: "Все справочники ресурсов", langs: "Также на" },
};
const STATE_NAMES = {
  es: { Arizona: "Arizona", California: "California", Nevada: "Nevada", Colorado: "Colorado", "New York": "Nueva York", "New Mexico": "Nuevo México", Massachusetts: "Massachusetts" },
  ru: { Arizona: "Аризона", California: "Калифорния", Nevada: "Невада", Colorado: "Колорадо", "New York": "Нью-Йорк", "New Mexico": "Нью-Мексико", Massachusetts: "Массачусетс" },
};
const AREAS = {
  es: { "Phoenix & Tempe": "Phoenix y Tempe", "Los Angeles area": "Área de Los Ángeles", "Denver & Colorado Springs": "Denver y Colorado Springs", "New York City": "Ciudad de Nueva York", "Albuquerque & Santa Fe": "Albuquerque y Santa Fe", "Boston, Worcester, Springfield, Lowell & Lawrence": "Boston, Worcester, Springfield, Lowell y Lawrence" },
  ru: { "Phoenix & Tempe": "Финикс и Темпе", "Los Angeles area": "Район Лос-Анджелеса", "Denver & Colorado Springs": "Денвер и Колорадо-Спрингс", "Las Vegas": "Лас-Вегас", "New York City": "Нью-Йорк (город)", "Albuquerque & Santa Fe": "Альбукерке и Санта-Фе", "Boston, Worcester, Springfield, Lowell & Lawrence": "Бостон, Вустер, Спрингфилд, Лоуэлл и Лоренс" },
};
const EN_LABEL = { es: "Inglés", ru: "Английский" };

// The "Other State Guides" section near the bottom of a guide.
// current is the slug of the page, lang is en, es or ru.
export function otherGuidesHtml(list, current, lang = "en", overviewHref = "/") {
  const t = TEXT[lang] || TEXT.en;
  const names = STATE_NAMES[lang] || {};
  const areas = AREAS[lang] || {};
  const items = list.guides.map((g) => {
    const here = isHere(g, current);
    const name = esc(names[g.state] || g.state);
    const area = esc(areas[g.area] || g.area);
    const main = here
      ? '<span class="og-link og-here" aria-current="page"><b>' + name + "</b><small>" + area + '</small><span class="og-tag">' + esc(t.here) + "</span></span>"
      : '<a class="og-link" href="' + esc(guideHref(list, g.slug, g.liveOnCoreySite)) + '"><b>' + name + "</b><small>" + area + "</small></a>";
    const versions = [{ lang: "en", label: EN_LABEL[lang] || "English", slug: g.slug, liveOnCoreySite: g.liveOnCoreySite }, ...(g.translations || [])];
    const langs = (g.translations || []).length
      ? '<span class="og-langs"><span>' + esc(t.langs) + "</span> " + versions.map((v) => v.slug === current
        ? '<span aria-current="page" lang="' + v.lang + '">' + esc(v.label) + "</span>"
        : '<a href="' + esc(guideHref(list, v.slug, v.liveOnCoreySite)) + '" lang="' + v.lang + '" hreflang="' + v.lang + '">' + esc(v.label) + "</a>").join(" ") + "</span>"
      : "";
    return "<li" + (here ? ' class="is-here"' : "") + ">" + main + langs + "</li>";
  }).join("\n");
  return '<!-- other-guides:start --><section class="otherguides glass" id="other-guides" aria-labelledby="otherguidesh"><h2 id="otherguidesh"><span aria-hidden="true">🗺️</span> ' + esc(t.title) + "</h2>\n" +
    "<p>" + esc(t.lead) + '</p>\n<ul class="og-grid">\n' + items + '\n</ul>\n<p class="og-all"><a href="' + esc(overviewHref) + '">' + esc(t.all) + "</a></p></section><!-- other-guides:end -->";
}

export const OTHER_GUIDES_CSS = `
/* ---------- other state guides, near the bottom of every guide ---------- */
.otherguides{margin-top:28px;border-radius:24px;padding:26px;scroll-margin-top:120px}
.otherguides h2{margin:0 0 10px;font-weight:800;font-size:1.4rem}
.otherguides p{margin:0 0 14px;color:var(--soft)}
.og-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.og-grid li{display:flex;flex-direction:column;gap:6px}
.og-link{display:block;position:relative;padding:12px 14px;border-radius:16px;border:1px solid var(--edge2);background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.025));box-shadow:inset 0 1px 0 var(--hi),0 6px 18px rgba(0,0,0,.22);color:var(--ink);text-decoration:none;line-height:1.3}
a.og-link:hover,a.og-link:focus-visible{border-color:var(--accent);transform:translateY(-1px)}
.og-link b{display:block;font-size:1rem}
.og-link small{display:block;color:var(--muted);font-size:.82rem;font-weight:500}
.og-here{border-color:rgba(242,181,68,.55);background:linear-gradient(160deg,rgba(242,181,68,.16),rgba(242,181,68,.05))}
.og-tag{display:inline-block;margin-top:6px;font-size:.75rem;font-weight:700;color:var(--accent)}
.og-langs{font-size:.82rem;color:var(--muted);padding:0 4px}
.og-langs a{color:var(--soft);font-weight:600;margin-right:6px}
.og-langs [aria-current=page]{color:var(--ink);font-weight:700;margin-right:6px}
.otherguides .og-all{margin:14px 0 0}
.otherguides .og-all a{color:var(--soft);font-weight:700}
html[data-theme=light] .og-link{background:linear-gradient(160deg,rgba(255,255,255,.92),rgba(255,255,255,.7));box-shadow:inset 0 1px 0 var(--hi),0 6px 16px rgba(40,40,60,.08)}
@media (prefers-reduced-motion:no-preference){.og-link{transition:border-color .2s,transform .2s}}
@media print{.otherguides{display:none!important}}

/* ---------- contributors ---------- */
.contributors{margin-top:28px;border-radius:24px;padding:26px}
.contributors h2{margin:0 0 10px;font-weight:800;font-size:1.4rem}
.contributors p{margin:0 0 14px;color:var(--soft)}
.contrib-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:10px}
.contrib{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:16px;border:1px solid var(--edge2);background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.025));box-shadow:inset 0 1px 0 var(--hi),0 6px 18px rgba(0,0,0,.22)}
.contrib img{width:52px;height:52px;border-radius:50%;flex:none;border:2px solid rgba(242,181,68,.55);background:rgba(255,255,255,.08)}
.contrib .who{display:block;font-weight:800;color:var(--ink);text-decoration:none}
.contrib a.who:hover,.contrib a.who:focus-visible{color:var(--accent)}
.contrib .did{display:block;color:var(--soft);font-size:.9rem;line-height:1.4;margin-top:2px}
.contrib .where{display:block;color:var(--muted);font-size:.8rem;font-weight:600;margin-top:2px}
html[data-theme=light] .contrib{background:linear-gradient(160deg,rgba(255,255,255,.92),rgba(255,255,255,.7));box-shadow:inset 0 1px 0 var(--hi),0 6px 16px rgba(40,40,60,.08)}
@media print{.contributors{display:none!important}}
`;
