# Silicon Tracker

An interactive, full-screen globe and dashboard for exploring assets, suppliers, manufacturing processes, products, and deployments in the semiconductor and AI infrastructure supply chain. The current dataset covers the wafer-to-watt chain: silicon wafers, photoresists, lithography, deposition, etch, inspection, foundry, DRAM/HBM, ABF substrates, advanced packaging, accelerators, AI servers, optical networking, cooling, data centers, gas turbines, nuclear generation and grid capacity.

## Run it

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
npm run check
npm run build
```

Serve `dist/` at the root of any static web host.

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

Natural Earth geography is provided by World Atlas. Both projections use D3 and Canvas 2D. Scroll over the map to zoom, or focus the map and use the plus and minus keys. Numbered map badges open a list of nearby assets with their layer types. A lightweight outline draws first and during camera motion. A higher-resolution layer is fetched asynchronously and rendered when the camera rests. Photos are local WebP assets. The asset directory, chain controls and ledger are keyboard operable, and map camera transitions honor reduced motion.

## Corporate research

`src/data/corporations.ts` ties companies to their mapped assets and stores dated local observations. `src/data/series.json` holds historical records with a source URL per period, and an additional comparison document for figures derived from year-to-date reports. Corp values, site observations, nominal capacity, financial proxies and industry benchmarks have explicit scopes. Quarter labels follow either the reporting fiscal year or calendar year, as recorded in the series metadata. Application routes include `?view=research&company=asml` and the inspector's Metrics tab links to the related corporation.

Open the **Corporate Buildout** tab or go to `?view=buildout`. Compare actual reporting windows, inspect sourced financial observations and guidance, and follow documented project milestones into the Pipeline and Atlas. The comparison permalink records the companies, metric, dates, observation, and selected project. CSV exports include the sources and calculation inputs for the selected financial window or deployment timeline. See the [buildout audit and quarterly update notes](docs/audits/2026-11-29-corporate-ai-buildout.md) for coverage and update instructions.

The November 29 research collection adds contract backlog, cash spending on AI hardware, compute operating expense and company financial results to the comparison. Expand **Coverage** for company context on financing and capacity, or choose the Core Scientific–CoreWeave deployment timeline for leased and billable power. The research directory links the [capex synthesis](NewData/AI%20capex.md) and [cloud economics synthesis](NewData/cloud-economics-and-neoclouds.md) to their underlying notes.

Open **Financing relationships** in Corporate Buildout to inspect reciprocal investments, purchase commitments, loans, leases, warrants and guarantees by case. The cases link to supporting disclosures and named projects where the evidence establishes the connection. See the [financing and facility research audit](docs/audits/2026-12-01-financing-and-facilities.md) for the scope of this import.

Open **Circular Financing** or go to `?view=circular-financing` for the interactive network. Select an organization or line to see the original parties and records, and use the case and instrument filters to isolate a relationship. Participant details link to company disclosures, facilities, and deployment evidence where available. See [Circular Financing data and updates](docs/circular-financing.md).

The [research audit](SILICON-TRACKER-RESEARCH-AUDIT.md) describes how the additions were checked, what changed, and which sources still disagree.
The [December 1 handoff](HANDOFF-2026-12-01-REVISION-1.1.md) lists the current data files, verification commands, and open research leads.

The **Independent estimates** panel charts observations from `src/data/third-party-estimates.json`. Open `?view=research&company=nvidia` for AI training GPU forecasts or `?view=research&company=sk-hynix` for HBM revenue share, bit-output share and Cheongju P&T6 capacity. Each observation shows its publisher, publication date, period, scope, unit and methodology. Optional chart metadata groups comparable calendar periods from the same publisher. Dated revisions can share a chart period. The estimate validator runs with `npm run check`, and its regression tests run with `node --test scripts/tests/third-party-estimates.test.mjs`. See the [November 29 estimate audit](docs/audits/2026-11-29-third-party-estimates.md) for the sources and corrections.

## Evidence model

The dataset distinguishes reported figures, reported agreements, management guidance, market estimates and undisclosed items. A company-level supplier award or design partnership does not prove a specific facility-to-facility shipment. A cloud-zone relationship describes service availability, not hardware provenance. Contracted power, announced capacity and energized capacity are separate measures. Sources are dated where the underlying disclosure has a publication date.

## Current coverage

The reviewed dataset contains more than 200 mapped assets, 100 corporation profiles, 58 source-backed relationships, six end-to-end traces and 35 historical series. It includes current disclosures through late November 2026 for TSMC, ASML, SK hynix, Micron, NVIDIA, AMD, Broadcom, Alphabet, Amazon, Microsoft, Meta, Oracle, CoreWeave, GE Vernova, Constellation Energy and PJM. The dataset is a research aid, not investment advice.
