# Silicon Tracker

[Explore the atlas](https://silicon-tracker-two.vercel.app/) · [Follow a supply chain](https://silicon-tracker-two.vercel.app/?chain=hbm4-rubin) · [Investigate cash coverage](https://silicon-tracker-two.vercel.app/?view=investigate&question=cash)

Silicon Tracker maps the AI supply chain from wafer production to operating data centers. Follow a chip through manufacturing, check what a company spent and see which announced projects have reached operation.

[![Silicon Tracker infrastructure atlas](public/social-preview.jpg)](https://silicon-tracker-two.vercel.app/)

## Explore the data

- **Atlas and Assets** — Select a marker or search by company and place with Ctrl/⌘ K. Choose **Compare** in the inspector to put two facilities side by side. Copy the comparison link to reopen their profiles and sources.
- **Companies, Memory and Buildout** — Inspect a quarter, check its filing or compare price trends with company disclosures.
- **Financing and Pipeline** — Follow a disclosed relationship, filter projects by stage and open a project title for a shareable record.
- **Investigate** — Test a question, adjust the evidence cutoff and download your findings as Markdown.

Built with React, TypeScript, Canvas 2D, D3 Geo and Vite. Research data ships with the application. Browsing requires no API key.

See [the project guide](PROJECT.md) for research walkthroughs, evidence limits and active priorities.

## Run it

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
npm run check
node --test scripts/tests/*.test.mjs
npm run build
```

Serve `dist/` at the root of any static web host. If the public domain changes, update the social image URL in `index.html`, the domain on `public/social-preview.jpg` and the links above.

See the [SEC filing review workflow](PROJECT.md#review-new-sec-filings) to scan for updates and approve individual observations.

## Project structure

| Area | Source |
| --- | --- |
| Dashboard and shareable routes | `src/App.tsx` |
| Site inspector, chain picker, filters, search, and asset directory | `src/components/` |
| Chain stage browser and relationship ledger | `src/components/ChainView.tsx` |
| Projections, base geography, markers, and map connections | `src/globe/` |
| Shared types and the dataset provider | `src/data/schema.ts` and `src/data/catalog.ts` |
| Asset locations, media, and primary sources | `src/data/facilities.ts` and `src/data/global-assets.ts` |
| Asset profiles, relationship disclosures, and traces | `src/data/supply-chain.ts` |

## Add data

Add a `Facility` with a stable ID in `src/data/global-assets.ts` (or a one-off record in `src/data/facilities.ts`) and attach a profile by ID. Use a `[longitude, latitude]` point and a precision label. Photographs belong under `public/media/` with date, credit, license, and a source URL. Photos converted for web display retain their respective licenses.

Each relationship names its two endpoints, disclosure scope, type, description, evidence basis, date and sources. The atlas opens with a clean map. Choose a supply chain to show its mapped links and stages. Solid cyan marks facility, site and cloud-zone scope. Dashed magenta marks company, product and market context. Great-circle connections link mapped references. The source text establishes what the relationship says about shipments or service availability.

To load data from an API, implement `AtlasDataProvider.load()` and pass the provider to `App` in `src/main.tsx`. The map, inspector, directory and chain ledger use the same dataset. A trace combines a set of relationships with a separately authored list of stages. Unknown handoffs can be represented as stages with no mapped asset.

Example route states include `?site=icheon`, `?view=locations`, `?layer=memory`, `?projection=flat`, `?chain=hbm4-rubin`, and `?chain=ai-power&trace=off`.

## Cartography and rendering

Natural Earth geography is provided by World Atlas. Both projections use D3 and Canvas 2D. With the map focused, use the scroll wheel or the plus and minus keys to zoom. Numbered map badges open a list of nearby assets with their layer types. A lightweight outline draws first and during camera motion. A higher-resolution layer is fetched asynchronously and rendered when the camera rests. Photos are local WebP assets. The asset directory, chain controls and ledger are keyboard operable, and map camera transitions honor reduced motion.

## Corporate research

`src/data/corporations.ts` ties companies to their mapped assets and stores dated local observations. `src/data/series.json` holds historical records with a source URL per period, and an additional comparison document for figures derived from year-to-date reports. Corp values, site observations, nominal capacity, financial proxies and industry benchmarks have explicit scopes. Quarter labels follow either the reporting fiscal year or calendar year, as recorded in the series metadata. Application routes include `?view=research&company=asml` and the inspector's Metrics tab links to the related corporation.

In **Companies**, choose a chart period to see the dated disclosure and any supporting calculation.

Open **Memory** at `?view=memory` for the interactive DDR4 and DDR5 time series, paired SSD price bars, HBM timeline and manufacturer capacity commitments. The [price register](src/data/memory-prices.json) keeps reconstructed RAM estimates separate from named SSD quotes.

Open the **Corporate Buildout** tab or go to `?view=buildout`. Compare actual reporting windows, inspect sourced financial observations and guidance, and follow documented project milestones into the Pipeline and Atlas. The comparison permalink records the companies, metric, dates, observation, and selected project. CSV exports include the sources and calculation inputs for the selected financial window or deployment timeline. See the [buildout audit and quarterly update notes](docs/audits/2026-11-29-corporate-ai-buildout.md) for coverage and update instructions.

The November 29 research collection adds contract backlog, cash spending on AI hardware, compute operating expense and company financial results to the comparison. Expand **Coverage** for company context on financing and capacity, or choose the Core Scientific–CoreWeave deployment timeline for leased and billable power. The research directory links the [capex synthesis](NewData/AI%20capex.md) and [cloud economics synthesis](NewData/cloud-economics-and-neoclouds.md) to their underlying notes.

Open **Financing relationships** in Corporate Buildout to inspect reciprocal investments, purchase commitments, loans, leases, warrants and guarantees by case. The cases link to supporting disclosures and named projects where the evidence establishes the connection. See the [financing and facility research audit](docs/audits/2026-12-01-financing-and-facilities.md) for the scope of this import.

Open **Circular Financing** or go to `?view=circular-financing` for the interactive network. Select an organization or line to see the original parties and records, and use the case and instrument filters to isolate a relationship. Participant details link to company disclosures, facilities, and deployment evidence where available. See [Circular Financing data and updates](docs/circular-financing.md).

The [research audit](docs/audits/2026-12-01-research.md) describes how the additions were checked, what changed, and which sources still disagree.

The **Independent estimates** panel charts observations from `src/data/third-party-estimates.json`. Open `?view=research&company=nvidia` for AI training GPU forecasts or `?view=research&company=sk-hynix` for HBM revenue share, bit-output share and Cheongju P&T6 capacity. Each observation shows its publisher, publication date, period, scope, unit and methodology. Optional chart metadata groups comparable calendar periods from the same publisher. Dated revisions can share a chart period. The estimate validator runs with `npm run check`, and its regression tests run with `node --test scripts/tests/third-party-estimates.test.mjs`. See the [November 29 estimate audit](docs/audits/2026-11-29-third-party-estimates.md) for the sources and corrections.

## Evidence model

The dataset distinguishes reported figures, reported agreements, management guidance, market estimates and undisclosed items. A company-level supplier award or design partnership does not prove a specific facility-to-facility shipment. A cloud-zone relationship describes service availability, not hardware provenance. Contracted power, announced capacity and energized capacity are separate measures. Sources are dated where the underlying disclosure has a publication date.

## Current coverage

The [December 13 local review](docs/audits/2026-12-13-evidence-and-comparisons.md) reconciles the earlier handoffs with the working data. The atlas covers 224 assets, 217 relationships and six traces. Companies covers 104 profiles with 878 historical series and 4,283 observations. Corporate Buildout includes eight aligned quarters of consolidated results for Alphabet, Amazon, Meta and Microsoft. Source dates and scope vary by record. The dataset is a research aid, not investment advice.
