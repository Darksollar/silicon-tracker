# Wafer-shipment verification — 2026-11-26

This is a partial, point-level audit of the source data in `src/data/series.json`. It does not certify the rest of the dataset.

| Series | Points verified against primary source | Source and scope |
| --- | --- | --- |
| SEMI silicon shipments | All 27 quarterly values, 2020 Q1–2026 Q3 | [SEMI shipment statistics](https://www.semi.org/en/products-services/market-data/materials/si-shipment-statistics): million square inches of silicon materials shipped to end users for semiconductor applications. |
| TSMC wafer shipments | 2025 Q3, 2026 Q2 and Q3 | [TSMC Q3 2026 SEC presentation](https://www.sec.gov/Archives/edgar/data/1046179/000104617926000726/a3q26presentatione.htm): 4.085, 4.336 and 4.476 million 12-inch-equivalent wafers, respectively. |
| GlobalFoundries quarterly shipments | 2024 Q4; 2025 Q1, Q3, Q4; 2026 Q1, Q2, Q3 | [Q3 2026](https://investors.gf.com/news-releases/news-release-details/globalfoundries-reports-third-quarter-2026-financial-results), [Q1 2026](https://investors.gf.com/news-releases/news-release-details/globalfoundries-reports-first-quarter-2026-financial-results), and [Q4 2025](https://investors.gf.com/news-releases/news-release-details/globalfoundries-reports-fourth-quarter-2025-and-fiscal-year-2025) releases; million 300-mm-equivalent wafers. |
| GlobalFoundries annual shipments | 2024 and 2025 | [Q4 2025 release](https://investors.gf.com/news-releases/news-release-details/globalfoundries-reports-fourth-quarter-2025-and-fiscal-year-2025): 2.124 and 2.345 million 300-mm-equivalent wafers. |
| SMIC shipments and utilization | 2025 Q1–Q4 and 2026 Q1–Q3 | [Q2 2025](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/0807/2025080700636.pdf), [Q1 2026](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0514/2026051400908.pdf), and [Q3 2026](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/1112/2026111200682.pdf) filings. Shipments use standard logic 8-inch equivalents; utilization is wafers out divided by estimated capacity. |

The 2025 Q3 SMIC values are also reported in the Q3 2026 comparative column. No value discrepancy was found in these checked points. The Q3 2026 TSMC shipment source was changed to its SEC-hosted earnings presentation because the previously linked PDF could not be retrieved during this review.

These series have different denominators and scopes: silicon wafer area, 8-inch-equivalent shipments and 300-mm-equivalent shipments are not directly comparable as raw values. Shipments do not establish current wafer starts, fab-specific throughput, or a particular customer's production.

The other quarters, other chart series, assets and relationships remain outside this batch.
