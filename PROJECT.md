# Silicon Tracker · Project guide

Updated December 14, 2026 for the local working tree. Start here for product scope and open work. The [README](README.md) covers setup and the [repository instructions](AGENTS.md) cover development practice.

Silicon Tracker follows the AI supply chain from wafer fabrication to deployed computing capacity. It lets a reader test what a company announcement means for suppliers, investment, business results and local infrastructure.

## Three research walkthroughs

| Question | How to investigate | Evidence limit |
| --- | --- | --- |
| When did memory prices diverge? | Open **Memory** at `?view=memory`. Compare the DDR4 and DDR5 paths, then inspect the HBM timeline and capacity commitments for dated company disclosures. | US desktop RAM prices are estimates. November 2026 covers days 1–22. SSD quotes cover two dates per model. These observations cannot establish the effect of AI demand. |
| Can companies fund the buildout? | In **Corporate Buildout**, compare cash spending with operating cash flow for Alphabet, Amazon, Meta and Microsoft. Inspect the filing and calculation behind a quarter. Open **Companies** for the issuer’s history and mapped facilities. | Calendar Q4 2024 through Q3 2026 align across the four companies. Consolidated results include other businesses. |
| Where does financing translate into physical capacity? | In **Circular Financing**, inspect a relationship in both directions. Follow documented project links to **Pipeline** and **Atlas** and check the date and stage. | An obligation can appear in multiple disclosures. Announced capacity, contracted load and operating capacity describe different stages. |

## Maintaining the research

Keep reported, derived, guidance, announced and estimated evidence distinct. Preserve the measurement period, publication date, scope, unit and source. Check the [research collections](NewData/README.md) against existing records before adding data. See the [memory methodology](NewData/memory/research-method.md) and [financing guide](docs/circular-financing.md) for domain-specific limits.

The December 13 follow-up reconciled the 44 missing calculations in the [earlier audit](docs/audits/2026-12-13-evidence-and-comparisons.md). For Alphabet and Meta, 40 standalone quarters use SEC Companyfacts PaymentsToAcquirePropertyPlantAndEquipment matched by accession, filing date and cumulative period. Four Micron fiscal fourth quarters use annual revenue or gross PP&E purchases less the first nine months from the 10-Q. All 88 inputs are stored in US$ billions with filing links. Validation checks the dates, filing directories and subtraction.

- Recover missing publication dates for financing and facility records. Keep access and transaction dates separate.
- Extend matched SSD and RAM histories where original sources support the comparison. Keep component, contract and retail prices separate.
- Follow projects into operation before analyzing local jobs and electricity use. Reconcile the conflicting Orion solar capacities before aggregation.

The [December 13 audit](docs/audits/2026-12-13-evidence-and-comparisons.md) records the earlier data review. Dated audits document particular checks. Files in [the archive](docs/archive/) preserve historical decisions and superseded instructions. For current counts and behavior, check the data and run the [verification commands](README.md#run-it). Public deployment parity remains unverified.

## Guided investigations

Open **Investigate** in the header to replay the first-visit tour or choose a question. The memory investigation (`?view=investigate&question=ram`) tests a price threshold within a selected window. The cash coverage investigation (`?view=investigate&question=cash`) compares companies within one calendar quarter. Edit the question to frame your inquiry. The controls set the actual calculation.

The investment-to-delivery investigation (`?view=investigate&question=delivery`) compares evidence for Childress, Fairwater and Hyperion. Choose a project, then move the publication cutoff to reconstruct what the selected sources established at that time. Switching projects resets the cutoff to the latest included disclosure. The Childress calculation divides customer-accepted IT load by contracted IT load for Horizon 1–4. None of these cases establishes the percentage of announced dollars spent on operating assets.

Maintain these cases in `src/data/buildout-milestones.json`. Include a delivery stage, evidence category and open question on every milestone in a featured case. The summary uses the latest disclosed figure per category within the cutoff. Preserve separate scopes for contracts, financing and investment plans.

Each notebook has three prompts. Add a comparison to the current note before changing the filters. Download the notes as Markdown to retain your selected figures and sources. The browser stores drafts locally and remembers filters within the tab. Choose **Share view → Copy link** to send the edited question and selected comparison. The link pins companies and calendar quarter, memory months and threshold, or project, disclosure cutoff and electricity controls. The selected dates and IDs reopen evidence panels and source links from the current dataset. Later data corrections can change the figures or sources. The link is not a frozen archive.

Anyone with the URL can read the question. Notebook text and progress stay out of the URL. Shared views open with a separate temporary notebook, even in the sender’s browser. Download any new notes before leaving. Markdown downloads include both the comparison link and private notes. Share the link alone for a public comparison.

## Review new SEC filings

The local review queue covers Alphabet, Amazon, Meta and Microsoft. It reads [SEC submissions and Companyfacts](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) for 10-Q and 10-K filings and amendments with report dates from January 2024 onward. Each scan makes eight sequential requests. Use your own contact information in the shell following [SEC access guidance](https://www.sec.gov/about/developer-resources).

```sh
export SEC_USER_AGENT="Your organization research contact@your-domain.example"
npm run sec -- scan
npm run sec -- list
npm run sec -- show KEY
```

Replace KEY with the identifier printed for one observation. The first scan marks all covered accessions first seen. Later scans compare with the local history in `.sec-review/queue.json`. Deleting that ignored file resets discovery. A failed download leaves the last successful snapshot intact. List and show use the saved snapshot against the current Buildout data.

Compare the old and proposed rows, open both filings, and check the accounting definition, fiscal dates, units and signs. The importer reads consolidated operating cash flow and cash purchases of PP&E in USD. Amazon uses purchases of productive assets. Microsoft’s fiscal year ends in June. After fiscal Q1, each quarter subtracts the preceding cumulative filing from the current cumulative figure. Review any reclassifications between filings manually. The scan covers the current period of each filing and does not mine later comparative columns for prior-year revisions.

Only new and changed rows can be approved. Leave uncertain proposals pending. Blocked items require investigation, for example a missing tag, conflicting values or a superseded filing. After review, supply your reviewer name and a specific rationale.

```sh
npm run sec -- approve KEY "Reviewer name" "Reason for accepting this observation"
git diff -- src/data/buildout-quarter-review.json
npm run check
```

Approval updates one local Buildout override and records the reviewer, rationale, time, accession and prior value when available. The reviewer name and rationale ship with the dataset, so keep them suitable for publication. A changed baseline or candidate invalidates the key. The cash investigation gains a quarter once both measures exist for all four issuers. Company history series are maintained separately. Release remains a separate step.

## Local economic context

Open **Investigate → Investment to delivery → Local economic context**. Gold markers follow publication months in the selected project timeline. The charts show statewide retail prices and energy sold by sector from January 2024 through the earlier of September 2026 or the disclosure cutoff month. The November 24, 2026 [EIA release](https://www.eia.gov/electricity/data/state/) is retrospective. A full measurement month can extend beyond the exact cutoff day. Year-earlier values help compare seasons. State retail sales cannot identify a facility’s load or establish its effect on rates.

The API query is saved in `src/data/electricity.json`. To rebuild from a saved EIA response use `node scripts/eia-context.mjs 2026-11-24 response.json`. Omit the file to query the API after verifying the applicable release date. The importer checks contiguous months, sectors and units. Review revisions before replacing the snapshot. Maintain infrastructure disclosures separately in `src/data/grid-plans.json` with the project ID, geographic scope, source and status.
