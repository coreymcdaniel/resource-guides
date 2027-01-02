# Contributing to the State Resource Guides

Thank you for helping. These guides point people to assistance and outreach in their state and city, such as veterans assistance, food, shelter, housing, health care, jobs, benefits and legal help. You do not need to be a developer to contribute.

Please keep this project about help and local services for people in need. Financial services, startup funding, starting a business, organizing money and investing basics belong in [Startup Funding](https://github.com/coreymcdaniel/government-funding-pathways).

## What help is needed

- Guides for the 43 states that are not covered yet, until all 50 states are included. Covered today: Arizona, California, Nevada, Colorado, New York, New Mexico and Massachusetts.
- More cities within each state, organized clearly by state and city.
- Ideas for other resources and services that would help people in each city, such as veterans assistance.
- Following the design of the existing guides. New guides are built with the shared template, described in [template/README.md](template/README.md).
- Corrections to outdated phone numbers, addresses, hours, eligibility or links.

## Ways to contribute

**Share an idea, a resource or a correction.** Open an [issue](https://github.com/coreymcdaniel/resource-guides/issues). Say which state and city it is for, what the resource is, and include the official link if you have one.

**Send a pull request.**

1. Fork this repository and create a branch.
2. Make your change in the right state folder, or add a new state folder named like the existing ones.
3. Edit the guide folders at the top of this repository, not the copies in `docs/`. The `docs/` folder is the GitHub Pages build and is replaced when it is rebuilt.
4. To preview your change with the correct styles, run `node scripts/build-pages.mjs`, then open the `docs/` folder with a local web server, for example `python3 -m http.server` from the repository folder, and visit `docs/` in your browser. Opening the root guide folders directly can show them without styles.
5. Update this documentation if coverage changes, for example the list of states and cities in the README.
6. Open a pull request that explains what changed and lists your sources. You do not need to rebuild `docs/` in your pull request. I rebuild it after merging.

A merged pull request updates this repository and the GitHub Pages copies. Publishing the change on coreymcdaniel.com is a separate step that I do from the coreymcdaniel.com source, as described in the [README](README.md#how-changes-reach-coreymcdanielcom).

## Please document everything well

Every resource should include:

- **Official source:** a link to the official organization, agency or program page
- **Eligibility:** who can use it, in plain language, when the source says so
- **Contact details:** phone number, address, hours, and website, as listed by the official source
- **State and city:** the state, and the city or area the resource serves
- **Last verified date:** the date you checked the information
- **Documentation updates:** update the README or other docs in the same change whenever a state, city or section is added or changed

Please do not add guessed details, unofficial listings, or anyone's private personal information. Write in plain, simple language that is easy to read and understand.

## Contributors and recognition

Everyone who helps will be credited. If you open a pull request and it is merged, you will be listed by name or GitHub handle in [CONTRIBUTORS.md](CONTRIBUTORS.md), and a merged pull request counts toward GitHub's Pull Shark achievement. You can open the pull request yourself from your own fork.

You do not need to write code to be recognized. If you suggest a resource, a city, a correction or a design idea in an issue, and it is used, I will credit you by name or GitHub handle on the contributors list as well.

## Thank you

Thank you to everyone who helps and does their part to make a difference. Some things may seem easy to us, but when someone is trying to figure it out, and they are in one of the worst places they never thought they would be, a little simple information that is easy to read and understand can save someone's life.
