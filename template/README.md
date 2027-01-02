# Guide template

> **Please follow the [shared template](README.md) for any of your work to count.**

Every new state guide is built with this template. Contributors must use it. Please do not hand-build a page or use a different design. The template gives every guide the same look and layout as the guides already on coreymcdaniel.com, such as the [Arizona guide](https://coreymcdaniel.com/az-resource-guide/) and the [Colorado guide](https://coreymcdaniel.com/colorado-resources-guide/). You write one data file for the state, and the build creates the page. You do not need to write any HTML, CSS or JavaScript.

The Massachusetts guide in [data/massachusetts-resources-guide.json](../data/massachusetts-resources-guide.json) is a complete example. Copy it and change the details.

## Files

- template/guide.html: the shared page layout.
- template/assets/guide.css: the shared stylesheet, copied from the Colorado guide, plus styles for the city filter and source links.
- template/assets/guide.js: the shared script, based on the script of the existing guides, with the city filter and search across tabs added.
- template/assets/theme.js: applies the saved light or dark mode and text size before the page is shown.
- data/STATE-resources-guide.json: one data file per state.
- data/guides.json: the one list of all state guides. The build uses it for the "More State Resources" menu and the Other State Guides section on every guide.
- scripts/sync-guide-nav.mjs: updates the menu and the Other State Guides section on the six guides copied from coreymcdaniel.com, and on the Spanish and Russian Arizona guides, from data/guides.json.
- scripts/build-pages.mjs: updates the GitHub Pages copy in docs/.
- scripts/build-guides.mjs: checks the data and writes the guide folder at the top of the repository. It then updates the menus on the other guides and the GitHub Pages copy in docs/, so you only need this one command.

Do not edit the generated page in the guide folder. The next build replaces it. Change the data file or the shared template instead.

## Page structure, in order

The build always creates the page in this order. Please keep it.

1. **Top bar.** A link back to CoreyMcDaniel.com, the "More State Resources" menu, the magnifying glass text size button with a plus sign (Normal, Large, Extra large) and the light and dark mode button. Both choices are remembered.
2. **Introduction.** A breadcrumb, the heading "Find Help & Resources in [cities], [State]", a short introduction, and pills for the area covered, the date the listings were checked and the credits.
3. **"Need help right now?" box.** Emergency 911, the crisis line 988, 211, and any local emergency, crisis or domestic violence lines, with every number clickable.
4. **"What do you need right now?" buttons.** Icon buttons such as "Food today" or "A place to sleep". Each button shows only the listings that can help, across all tabs when searchAllTabs is true. A button only appears when at least one listing has that need.
5. **Tabs.** Two to four tabs with an icon, a name and a short note with the number of listings. See "Tabs" below.
6. **City filter.** Shown when the guide covers two or more cities. It shows that city's listings together with the statewide listings. "Statewide only" shows only statewide listings.
7. **Search and categories.** A search box, then a "Categories" menu with an icon and a count for each category.
8. **Result count and tools.** "Showing N items", the "Open now only" button when some listings have confirmed hours, and "Print a list".
9. **Listings.** The heading of the chosen tab, a short note, then expandable glass cards.
10. **Report a problem.** The reporting form once the guide is on coreymcdaniel.com. Until then, a note links to GitHub issues and to the form on a guide that is already there.
11. **About This Guide.**
12. **Other State Guides.** A glass section with a link to every state guide, in alphabetical order, plus the Spanish and Russian versions of a guide where they exist. The guide you are on is marked "You are here".
13. **Footer and back to top button.**

## Header, menu, search and footer

Every guide uses the same header, menu, search and footer. The template creates them, and contributors should not change them or replace them with their own.

- **Header.** The top bar is the same on every guide: the link back to CoreyMcDaniel.com, the "More State Resources" menu, the text size button and the light and dark mode button. The Arizona guide also has language links, because it is available in Spanish and Russian.
- **Menu.** "More State Resources" lists every state guide in alphabetical order and marks the guide you are on. The list comes from data/guides.json, so a new state appears on every guide after the build. Do not add a "menu" list to a state data file. The build stops if you do.
- **Links to other states.** The Other State Guides section near the bottom lists the same guides in the same order, with the cities each guide covers. Where a guide has other language versions, it also links to them. A guide that is not on coreymcdaniel.com yet is linked at its GitHub Pages copy, so no link leads to a missing page. When the guide is published on coreymcdaniel.com, change its "liveOnCoreySite" to true in data/guides.json and run the build.
- **Search.** The search box only searches the listings on that guide's own page. It does not search other states. The search box, the "What do you need right now?" buttons, the tabs, the category filters and the city filter all come from the template, and the categories, tabs and cities they show come from that state's own data file. You can change the example words in the search box with "searchPlaceholder" so they fit the state.
- **Footer.** The footer has the note about when the listings were checked, a reminder that hours can change, the sources, and the copyright line. You can set the note and sources with "footer" in the data file. The layout stays the same.

## The glass look

The template uses the same 3D glass style as the existing guides, and the build copies it into every guide:

- A dark background (#0d1117) with soft gold and blue glows and a faint grid.
- Glass surfaces on the top bar, pills, urgent box, need buttons, tabs, search panel, cards, report section, About section and back to top button: a light diagonal gradient, a blur of 16px, a thin light border, a bright line along the top edge and a soft shadow underneath.
- Gold (#f2b544) for the selected tab, the main Call button and links.
- The Inter font, with rounded corners on every card and button.
- A light mode with white glass surfaces, switched with the light and dark mode button.

Please do not change the stylesheet or add your own colors.

## Icons

Icons come from fixed lists, so every guide uses the same ones.

Need buttons:

| Need | Icon | Button |
|---|---|---|
| food | 🍽️ | Food today |
| sleep | 🛏️ | A place to sleep |
| temp | 🌡️ | Warm up or cool off |
| clean | 🚿 | Shower, laundry or clothes |
| health | 🩺 | See a doctor or dentist |
| bills | 💵 | Help paying bills |
| id | 📱 | Phone, ID or mail |
| job | 💼 | Find a job |
| safe | 🛡️ | I don't feel safe |
| pets | 🐾 | Food for my pet |

Categories and their icons:

| Category | Icon |
|---|---|
| Shelter & Outreach | 🛏️ |
| Housing & Shelter | 🏠 |
| Housing & Utilities | 🏠 |
| Food & Day Services | 🍲 |
| Food Pantries | 🥫 |
| Free Meals | 🍲 |
| Health & Older Adults | 🩺 |
| Health & Crisis | 🩺 |
| Veterans & Families | 🎖️ |
| Jobs, Computers & Travel | 💼 |
| Jobs & Learning | 💼 |
| Jobs & Veterans | 💼 |
| Legal Help | ⚖️ |
| Benefits & Bills | 📝 |
| Safety & Abuse | 🛡️ |
| Day Centers & Showers | 🚿 |
| Showers, Laundry & Clothing | 🚿 |
| Warm Up & Cool Off | 🌡️ |
| Libraries (Warm & Cool Places) | 📚 |
| Senior Centers & Meals | 👵 |
| SNAP & Benefits Offices | 📝 |
| Youth Drop-In Centers | 🧑 |
| ID & Reentry Help | 🪪 |
| Families & Babies | 🍼 |
| Pets | 🐾 |

Use one of these category names. If you need a new category, set "icon" on each listing in that category to one emoji. The build stops if a category has no icon.

Other icons are fixed by the template: 💡 What it is, 👍 How it can help you, ✅ Who can use it, 📍 Address, 🕒 Hours, 📞 Phone, 🗓️ Checked, 🧭 Get directions, 🔗 Official website and ⚠️ Report a problem with this listing.

## Tabs

Use two to four tabs, and only group listings by what they actually offer.

- If the guide has free tips, low-cost deals or a long directory, use the tabs of the existing guides: help (🤝 Get Help Now), free (🆓 Free), cheap (💲 Low-Cost) and dir (📍 More Places). The dir tab shows a compact directory unless you set its "style" to "cards".
- If the guide only has help listings, group them by type of help instead of leaving one tab. For example, Massachusetts uses:
  - help: 🛏️ Shelter & Safety
  - free: 🍲 Food
  - cheap: 🏠 Housing & Bills
  - dir: 📍 Health, Legal & More (health, legal aid, veterans, jobs), with "style": "cards"
- Set the listing "tab" to help, free, cheap or dir.
- Rename tabs with "tabs" at the top of the data file. Each tab label must start with an icon.
- Set "searchAllTabs": true when the tabs group listings by type of help. Then search, the need buttons, the category filter and "Open now only" look through every tab, and the matching tabs are shown together.

A tab only appears when it has listings. The build warns when 12 or more listings are all in one tab.

## Cards

Each closed card shows an icon, the listing name, the area it serves, its category with an icon, an open or closed label when the hours are confirmed, and an arrow.

Each opened card shows, in this order:

1. 💡 **What it is**: the description.
2. 👍 **How it can help you**: the "helps" list, only when the source says what the listing offers.
3. ✅ **Who can use it**: the eligibility, only when the source states it.
4. 📍 Address, 🕒 Hours, 📞 Phone and 🗓️ Checked, when known.
5. Buttons: 📞 Call for each phone number, 🧭 Get directions for each address, and 🔗 Official website.
6. More information and sources: any other official source links.
7. ⚠️ Report a problem with this listing.

If a listing has two addresses, write them in "address" separated by " · ", for example "35 John Street, Suite 302, Lowell, MA 01852 · 50 Island Street, Suite 203A, Lawrence, MA 01840". The card then shows one directions button for each address, named by its city.

The "Official website" button uses "website" if you set it, otherwise the first source link. Only add facts that the official source states. Do not add hours, costs or eligibility that the source does not give.

"Open now only" and the open or closed labels only appear for listings with "hours_schedule". Add it only when the hours are clearly stated, for example "Open 24 hours every day" as {"always": true}. If the hours are unclear or have exceptions, leave it out.

## Required fields

Top of the file:

| Field | Required | Meaning |
|---|---|---|
| slug | yes | Folder name, ending in -guide, the same as the file name |
| state, guideName | yes | State name and guide name |
| title, description | yes | SEO page title (70 characters or fewer) and meta description (50 to 170 characters) |
| keywords | yes | At least 3 search phrases for this state, used in the keywords tag and the structured data |
| contributors | when others helped | People who helped with the guide, each with a GitHub username (`github`) and a short description of their work (`work`) |
| h1, lead | yes | Heading and short introduction |
| areaLabel | yes | Cities covered, shown under the introduction |
| checked | yes | Date the listings were checked, as 2026-12-31 |
| timezone | yes | Time zone, such as America/New_York |
| liveOnCoreySite | yes | true if the guide is published on coreymcdaniel.com, otherwise false |
| urgent | yes | Sentences for the "Need help right now?" box, including 911, 988 and 211 where they apply. "phones" maps each number in the text to the digits used for the call link |
| listings | yes | The listings, or use listingsCsv |
| cities | for several cities | Cities in the guide, each with an "id" and a "name" |
| tabs | when renaming tabs | Labels, headings and notes for the tabs |
| searchAllTabs | recommended | true when tabs group listings by type of help |

| credits | yes | Names shown under the introduction |
| about, footer, listNote, printNumbers | recommended | Text for the About section, the footer, the note above the list and the printed numbers |

Each listing:

| Field | Required | Meaning |
|---|---|---|
| id | yes | Unique id, lowercase with hyphens |
| name | yes | Listing name |
| tab | yes | help, free, cheap or dir |
| category | yes | One of the category names above |
| description | yes | What it is, in the words of the source |
| area | yes for several cities | Label shown on the card, such as Statewide or Boston |
| cities | yes for several cities | City ids the listing serves, or ["state"] for statewide listings |
| sources | yes | At least one official source, {"label": "...", "url": "https://..."} |
| verified | yes | Date this listing was checked |
| phones, address, website | at least one way to reach it | As listed by the official source |
| needs | recommended | Which need buttons show this listing |
| helps, eligibility, hours | when the source states them | Shown on the card |
| organization | optional | Organization name shown under the listing name |
| icon | only for a new category | One emoji |
| keywords | optional | Extra search words |
| hours_schedule | only when hours are clearly stated | {"always": true} or {"weekly": [[day, startMinute, endMinute], ...]} with day 0 = Sunday |

## Filled-in example

```json
{
  "id": "southampton-mens-shelter",
  "tab": "help",
  "name": "Southampton Men’s Shelter",
  "category": "Shelter & Outreach",
  "area": "Boston",
  "cities": ["boston"],
  "description": "You can go directly without calling first. The state lists no wheelchair access here.",
  "eligibility": "For men 18 and older.",
  "needs": ["sleep"],
  "hours": "Open 24 hours every day.",
  "hours_schedule": { "always": true },
  "address": "112 Southampton Street, Boston, MA 02118",
  "phones": [{ "number": "617-534-4440", "tel": "+16175344440" }],
  "sources": [
    { "label": "City walk-in policy", "url": "https://www.boston.gov/government/cabinets/boston-public-health-commission/homeless-services" },
    { "label": "City contact list", "url": "https://www.boston.gov/departments/housing/services-those-experiencing-homeless" },
    { "label": "State access details", "url": "https://hedfuel.azurewebsites.net/iShelters.aspx" }
  ],
  "keywords": "homeless adult bed emergency male man",
  "verified": "2026-12-31"
}
```

## Adding a state

1. Copy data/massachusetts-resources-guide.json to data/STATE-resources-guide.json and change the state details.
2. Replace the listings with the new state's listings. Keep the official source, contact details, city and check date for each one.
3. Add the new state to data/guides.json, with its state name, folder name, area and "liveOnCoreySite": false. You only add it once. The build puts it in the "More State Resources" menu and the Other State Guides section of every guide, in alphabetical order.
4. Run node scripts/build-guides.mjs. It builds the new guide, updates the menus on the other guides and updates docs/.
5. Open the docs/ folder with a local web server and check the page on a computer and a phone, in light and dark mode and with larger text. Try the search, need buttons, tabs, filters and cards.
6. Include desktop and phone screenshots in your pull request.
7. **Last step, required before a guide is merged:** add SEO for the state. Fill in `title`, `description` and `keywords` in the data file with a page title, a short description and search phrases that match what the guide covers.

If the data has a problem, the build stops and lists each problem with the file, the listing and the field. node scripts/build-guides.mjs --check checks the data and confirms that the generated pages, the menus on the other guides and docs/ are up to date without writing anything.

## SEO

SEO is the last required step before a guide is merged. Fill in these fields in the data file, using only what the guide covers:

- `title`: the page title shown in search results, 70 characters or fewer. For example, "Massachusetts Resources Guide: Boston, Lowell and Lawrence".
- `description`: the meta description, 50 to 170 characters, saying what help the guide lists and where.
- `keywords`: at least 3 search phrases people might use, such as the state and city names with the kinds of help listed.

The template uses them for the page title, meta description, keywords tag, Open Graph and Twitter tags, and the structured data. It also adds the canonical link, the share image and a list of the guide's listings. While a guide is not on coreymcdaniel.com, the canonical link points to its GitHub Pages copy.

## Contributors

List everyone outside the project who helped with a guide in `contributors` in the data file, with their GitHub username and a short description of their work. The build shows each person with their GitHub avatar and username in the Contributors section of the guide, adds them to the contributors area of the overview page, and keeps CONTRIBUTORS.md in sync. Everyone whose work is merged is added to the contributors list.

## Thank you

If you enjoyed this work and like helping nonprofits, you are welcome to star this repository and follow [@coreymcdaniel](https://github.com/coreymcdaniel) on GitHub.

## Spreadsheet files

If you prefer a spreadsheet, save the listings as a CSV file and set "listingsCsv": "data/STATE-listings.csv" in the JSON file instead of "listings". The CSV uses one row per listing. Separate several cities, needs, phones, sources or helps with |. Write phones as Label=number=tel or just the number, and sources as Label=https://....

## The six existing guides

Arizona, California, Nevada, Colorado, New York and New Mexico are copies of the pages on coreymcdaniel.com and are not built from data. The build refuses to change them.
