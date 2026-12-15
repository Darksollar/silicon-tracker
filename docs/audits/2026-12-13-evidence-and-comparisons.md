# Evidence and comparison review

December 13, 2026 · Local working tree including changes after `476757a`. Each observation has its own reporting period and source date.

## Which documents still apply?

| Record | Finding |
| --- | --- |
| November 25 blueprint | The outline file was absent from this checkout. The review used the four objectives in the supplied brief. |
| November 29 TODO and [estimate audit](2026-11-29-third-party-estimates.md) | The 33 independent estimates remain separate. Counts of 35 historical series, 50 projects and 14 spending disclosures predate the current datasets. The full source audit remains open. |
| [Buildout plan](../archive/corporate-ai-buildout.md) and [November 29 audit](2026-11-29-corporate-ai-buildout.md) | The two identical plan copies were consolidated in the archive. Screening, comparisons, guidance, deployment timelines and CSV already exist. Company profiles had deeper consolidated history than Buildout. |
| December 1 [research audit](2026-12-01-research.md), [revision 1.1](../archive/HANDOFF-2026-12-01-REVISION-1.1.md) and [network handoff](../archive/handoffnew.md) | The 66 and 88 financing records reflect successive stages. Both views now use the combined register. The Orion solar portfolio discrepancy remains open. |
| [December 2 overview](../archive/Current_Status_New.md) and [network guide](../circular-financing.md) | The overview matches the core counts. Its memory section predates the retail price panel. |

The local data contains 224 assets, 59 relationships, six traces, 104 companies, 878 series and 4,283 points including 671 derived. Pipeline contains 58 projects. There are 21 spending disclosures. The financing graph groups 120 records in 41 cases into 92 directed links among 45 participants. A path through the graph cannot establish the use of specific funds.

## What changed

- **Prices.** Retail research now lives under **Memory**. The [register](../../src/data/memory-prices.json) matches 46 reconstructed monthly means in [PCSP’s table](https://pcserverandparts.com/news/ram-price-chart-2026/) and eight model quotes in [Tom’s Hardware](https://www.tomshardware.com/pc-components/ssds/kioxia-exec-says-the-ai-boom-means-the-era-of-the-cheap-1tb-ssd-is-over-companys-nand-supply-is-sold-out-for-this-year-and-likely-through-2027). November 2026 covers days 1–22. The original PCPartPicker images were not independently digitized. The SSD table’s percentages differ from arithmetic on its dollar figures. For the 990 Pro, (199.99 ÷ 109.99 − 1) × 100 rounds to 81.8%. The UI computes changes within one product and source. The older ADATA and TechSpot tables could not be reopened for verification and remain outside the app. Retail prices do not establish supplier output or causation.
- **Returns.** Buildout uses 12 more existing company series. Across Alphabet, Amazon, Meta and Microsoft, 74 additional quarterly observations and 26 matched calculations bring the comparison dataset from 308 to 408 rows. The eight common quarters run from calendar Q4 2024 through Q3 2026. Microsoft’s FY2025 Q2 corresponds to October–December 2024. Reviewed rows take precedence. Consolidated operating cash flow less cash capex does not isolate AI returns.
- **Evidence.** Company and compact Atlas charts expose selectable periods, shape legends, dated filings and available calculation notes. Full charts show the inputs to period changes. For 44 derived points the notes describe the calculation without both numeric operands. They cover Alphabet and Meta cash capex and Micron capex and revenue.

## Verification and limits

`npm run check`, `node --test scripts/tests/*.test.mjs` (19 tests) and `npm run build` passed. Vite warned about the size of the lazy-loaded historical series. Chromium checks of the production build at 1366 and 375 pixels covered Alphabet cash capex, source links, period selection, Phoenix compact metrics, both retail markets and Microsoft’s fiscal period in Buildout.

This review did not recheck every filing, confirm deployment parity, or measure employment, trade or electricity impacts. Follow disclosed projects into operation using dated stage evidence before attributing local economic effects. Keep energy consumption separate from power capacity.
