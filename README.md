# State Resource Guides

> **Please follow the [shared template](template/README.md) for any of your work to count.**

Free, large-print guides that help people find assistance and outreach in their state and city. The guides list food banks, free meals, shelter, showers, warming and cooling places, health care, jobs, benefits, legal help, veterans assistance and other local services, with addresses, hours, phone numbers and official links.

These guides are for **people who need help and services**. They are separate from [Startup Funding](https://github.com/coreymcdaniel/government-funding-pathways), which is about financial services, government and startup funding, starting a business, organizing money and building financial security.

## Live guides

The guides are published on coreymcdaniel.com:

| State | Cities covered | Live guide |
|---|---|---|
| Arizona | Phoenix, Tempe and the Valley | [Arizona Resource Guide](https://coreymcdaniel.com/az-resource-guide/) |
| California | Los Angeles and LA County | [California Resources Guide](https://coreymcdaniel.com/california-resources-guide/) |
| Nevada | Las Vegas and Clark County | [Nevada Resources Guide](https://coreymcdaniel.com/nevada-resources-guide/) |
| Colorado | Denver and Colorado Springs | [Colorado Resources Guide](https://coreymcdaniel.com/colorado-resources-guide/) |
| New York | New York City, all 5 boroughs | [New York Resources Guide](https://coreymcdaniel.com/new-york-resources-guide/) |
| New Mexico | Albuquerque and Santa Fe | [New Mexico Resources Guide](https://coreymcdaniel.com/new-mexico-resources-guide/) |

The six guides above are live on coreymcdaniel.com. This repository also includes a [Massachusetts guide](massachusetts-resources-guide/) with statewide help and local services in Boston, Worcester, Springfield, Lowell and Lawrence. That brings repository coverage to **7 states**.

Related Arizona directory: [CMD Resource Hub Arizona](https://azhub.coreymcdaniel.com/) ([repository](https://github.com/coreymcdaniel/CMD-Resource-Hub-Arizona)).

## Help wanted

Anyone can help, and you do not need to be a developer.

1. **More states.** Please help add the other 43 states until all 50 are covered.
2. **More cities.** After the states, add city-level information so people can find help close to home.
3. **Follow the existing design.** New guides must use the shared template in [template/](template/README.md), so they look and work like the guides already published. Please do not hand-build a page with a different design. Ideas that make the guides clearer and easier to use are still welcome in an issue.
4. **Ideas.** What else would help people who need resources and services in their city, such as veterans assistance, food, housing, health care, jobs or legal help? Please share your thoughts in an issue so the information can be organized well by state and city.
5. **Corrections.** If a phone number, address, hour or link is wrong or out of date, please tell us.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to help, or reply in the [help wanted issue](https://github.com/coreymcdaniel/resource-guides/issues/1).

## Shared template for new guides

New state guides must be built from one data file per state with the shared template, so they use the same design as the existing guides, including the glass style, icons, need buttons, tabs and cards. The template instructions give the page structure, icon list, required fields and a filled-in example. See [template/README.md](template/README.md) for how to add a state. Run `node scripts/build-guides.mjs` to check the data and write the guide folder. It also updates the GitHub Pages copy in `docs/`. Every guide has the same header, menu, search and footer. The "More State Resources" menu and the Other State Guides section near the bottom of each guide list every state guide in alphabetical order, from the list in `data/guides.json`. The search on each guide only searches that guide's own listings.

## What belongs here, and what belongs in Startup Funding

- **This repository:** assistance and outreach for people in need, organized by state and city. Examples: veterans assistance, food, shelter, housing, health care, jobs, benefits, legal help and other local services.
- **[Startup Funding](https://github.com/coreymcdaniel/government-funding-pathways)** ([live site](https://startup-funding.coreymcdaniel.com/)): financial services and financial systems, government and startup funding, starting a nonprofit or business, organizing money, becoming more financially secure, and the basics of the stock market and investing.

Please keep the two separate so each one stays clear for the people who use it.

## About the files

[README.txt](README.txt) describes the folders and the hosting notes for placing these pages on coreymcdaniel.com.

Each guide folder holds `index.html` and an `assets/` folder. The six guide folders listed under Live guides started as exact copies of the pages in the coreymcdaniel.com source, so they can be copied to coreymcdaniel.com without changes. Those six were synced on December 28, 2026 with the `integration/corey-content` branch of the coreymcdaniel.com source, whose guide content matches the live guides. When coreymcdaniel.com is deployed, it adds a short author comment and its analytics script to each page and serves a minified stylesheet, so the deployed files are not byte for byte the same as these copies. The Arizona guide is also included in Spanish (`es/az-resource-guide/`) and Russian (`ru/az-resource-guide/`).

These pages load their styles, scripts, font and icons with paths that start at the site root, such as `/az-resource-guide/assets/...` and `/assets/fonts/...`. That works on coreymcdaniel.com, but GitHub Pages serves this repository under `/resource-guides/`, so the root copies would load without styles there. For that reason GitHub Pages publishes the `docs/` folder instead. `docs/` holds the landing page and a copy of every guide in which `scripts/build-pages.mjs` rewrites those root paths to relative paths. Nothing else in the pages is changed, and the root copies stay untouched.

| Page | GitHub Pages copy |
|---|---|
| Landing page | [resource-guides](https://coreymcdaniel.github.io/resource-guides/) |
| Arizona | [az-resource-guide](https://coreymcdaniel.github.io/resource-guides/az-resource-guide/), [Español](https://coreymcdaniel.github.io/resource-guides/es/az-resource-guide/), [Русский](https://coreymcdaniel.github.io/resource-guides/ru/az-resource-guide/) |
| California | [california-resources-guide](https://coreymcdaniel.github.io/resource-guides/california-resources-guide/) |
| Nevada | [nevada-resources-guide](https://coreymcdaniel.github.io/resource-guides/nevada-resources-guide/) |
| Colorado | [colorado-resources-guide](https://coreymcdaniel.github.io/resource-guides/colorado-resources-guide/) |
| New York | [new-york-resources-guide](https://coreymcdaniel.github.io/resource-guides/new-york-resources-guide/) |
| New Mexico | [new-mexico-resources-guide](https://coreymcdaniel.github.io/resource-guides/new-mexico-resources-guide/) |
| Massachusetts | [massachusetts-resources-guide](https://coreymcdaniel.github.io/resource-guides/massachusetts-resources-guide/) |

The Massachusetts guide links directly to GitHub issues for corrections. Its phone numbers and hours are in the HTML, so you can read or print them without JavaScript. With JavaScript, choose a city or search by service, then print the matching listings. Each city includes statewide services.

The "Report a Problem or Suggest a Resource" form on the six original guides sends through a service that only accepts messages from coreymcdaniel.com, so it cannot send from GitHub Pages. On the GitHub Pages copies the form is hidden, and a short note in English, Spanish or Russian links to the same form on coreymcdaniel.com and to the issues in this repository. The root copies keep the working form for coreymcdaniel.com.

The shared files the guides need from the coreymcdaniel.com site (the Inter font, the icons and `site.webmanifest`) are kept in `assets/` and `site.webmanifest` at the top of this repository, and the build copies them into `docs/`. Please do not edit files in `docs/` by hand, because the next build replaces them.

## How changes reach coreymcdaniel.com

Merging a pull request here updates this repository and, after `docs/` is rebuilt, the GitHub Pages copies. It does **not** update coreymcdaniel.com by itself. The coreymcdaniel.com source is a separate, private repository, and nothing copies files between the two automatically.

1. A contributor opens a pull request that changes a guide folder at the top of this repository, for example `nevada-resources-guide/index.html`, or adds a new state folder named like the existing ones.
2. I review the change, including its sources, and merge it into `main`.
3. I run `node scripts/build-pages.mjs` and commit the updated `docs/` folder, so the GitHub Pages copies show the change. `node scripts/build-pages.mjs --check` confirms that `docs/` is up to date.
4. To publish on coreymcdaniel.com, I copy the changed guide folder, and any new share image in `images/`, from this repository into the same path in the coreymcdaniel.com source, on its `integration/corey-content` branch. The Spanish and Russian Arizona pages are generated there from translation files, so a change to the English Arizona guide also needs those translations updated.
5. The coreymcdaniel.com site is then built and deployed as usual, and I check the live guide.

Until step 5 is done, the live guide on coreymcdaniel.com can be older than the copy here. Each guide keeps its canonical link to coreymcdaniel.com, so search engines treat the coreymcdaniel.com page as the main version.

## Contributors and recognition

Everyone who helps will be credited. If you open a pull request and it is merged, you will be listed by name or GitHub handle in [CONTRIBUTORS.md](CONTRIBUTORS.md), and a merged pull request counts toward GitHub's Pull Shark achievement. You can open the pull request yourself from your own fork.

You do not need to write code to be recognized. If you suggest a resource, a city, a correction or a design idea in an issue, and it is used, I will credit you by name or GitHub handle on the contributors list as well.

## Thank you

Thank you to everyone who helps and does their part to make a difference. Some things may seem easy to us, but when someone is trying to figure it out, and they are in one of the worst places they never thought they would be, a little simple information that is easy to read and understand can save someone's life. Thank you for helping make that information clear.
