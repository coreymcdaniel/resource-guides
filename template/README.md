# Guide template

New state guides are built from a data file, so every guide uses the same design as the existing guides, with the same header, accessibility buttons, need buttons, search, filters, cards and reporting section.

## Files

- `template/guide.html`: the shared page layout.
- `template/assets/guide.css`: the shared stylesheet, copied from the Colorado guide, plus a few styles for the city filter and source links.
- `template/assets/guide.js`: the shared script, based on the script of the existing guides, with a city filter added.
- `template/assets/theme.js`: applies the saved light or dark mode and text size before the page is shown.
- `data/<state>-resources-guide.json`: one data file per state.
- `scripts/build-guides.mjs`: checks the data and writes the guide folder at the top of the repository.

## Adding a state

1. Copy `data/massachusetts-resources-guide.json` to `data/<state>-resources-guide.json` and change the state details.
2. Replace the listings with the new state's listings. Keep the official source, contact details, city and check date for each one.
3. Add the new state to the `menu` list, and add it to the `menu` list of the other data files so it appears in "More State Resources".
4. Run `node scripts/build-guides.mjs`, then `node scripts/build-pages.mjs`.
5. Open the `docs/` folder with a local web server and check the page on a computer and a phone.

If the data has a problem, the build stops and lists each problem with the file, the listing and the field.

## Data file fields

Top of the file:

| Field | Meaning |
|---|---|
| `slug` | Folder name, ending in `-guide`, the same as the file name |
| `state`, `guideName` | State name and guide name |
| `title`, `description` | Page title and search description |
| `h1`, `lead` | Heading and short introduction |
| `areaLabel` | Cities covered, shown under the introduction |
| `checked` | Date the listings were checked, as `2026-12-31` |
| `timezone` | Time zone, such as `America/New_York` |
| `liveOnCoreySite` | `true` if the guide is published on coreymcdaniel.com. If `false`, the page links to GitHub issues and to a form on another guide instead of showing the reporting form, because the form only accepts reports from coreymcdaniel.com |
| `cities` | Cities in the guide, each with an `id` and a `name`. The city filter appears when there are two or more |
| `menu` | States shown in "More State Resources" |
| `urgent` | Sentences for the "Need help right now?" box. `phones` maps each number in the text to the digits used for the call link |
| `credits` | Names shown under the introduction |
| `about`, `footer`, `listNote` | Text for the About section, the footer and the note above the list |
| `listings` | The listings, or use `listingsCsv` |

Each listing:

| Field | Meaning |
|---|---|
| `id` | Unique id, lowercase with hyphens |
| `tab` | `help` (default), `free`, `cheap` or `dir`. A tab only appears if it has listings |
| `name`, `organization` | Listing name, and the organization if the source names one |
| `category` | Category used by the category filter |
| `area` | Label shown on the card, such as `Statewide` or `Boston` |
| `cities` | City ids the listing serves, or `["state"]` for statewide listings, which are shown for every city |
| `needs` | Which "What do you need right now?" buttons show this listing: `food`, `sleep`, `temp`, `clean`, `health`, `bills`, `id`, `job`, `safe`, `pets` |
| `description` | What it is, in the words of the source |
| `helps` | Optional list of ways it can help |
| `eligibility`, `hours`, `address` | As listed by the official source |
| `phones` | List of `{"number": "..."}`, with an optional `label` and `tel` |
| `sources` | List of `{"label": "...", "url": "https://..."}` |
| `website` | Optional official website button |
| `keywords` | Extra search words |
| `verified` | Date this listing was checked |
| `hours_schedule` | Optional machine readable hours for the open or closed label, only when the hours are confirmed |

## Spreadsheet files

If you prefer a spreadsheet, save the listings as a CSV file and set `"listingsCsv": "data/<state>-listings.csv"` in the JSON file instead of `listings`. The CSV uses one row per listing. Separate several cities, needs, phones or sources with `|`. Write phones as `Label=number=tel` or just the number, and sources as `Label=https://...`.

## The six existing guides

Arizona, California, Nevada, Colorado, New York and New Mexico are copies of the pages on coreymcdaniel.com and are not built from data. The build refuses to change them.
