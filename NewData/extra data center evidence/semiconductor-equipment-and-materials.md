# Additional semiconductor equipment and materials facilities

Research checked 2026-11-29. These are evidence leads, not additions to the application dataset. A text search of `src/data` for the location names found no Tampines, Batu Kawan, Isesaki, or Hikone matches. This is a preliminary duplicate check, not proof that a differently named site is absent. Facility dates below are dates of the source's observations, not independent confirmation of current operating status. No customer-specific link to a particular AI data center is established.

## Applied Materials Tampines Campus — Singapore

- **Category:** semiconductor manufacturing equipment production and R&D; upstream enabling infrastructure, not a chip fab or data center.
- **Location:** Tampines, Singapore; exact street address and coordinates not established here. Check whether any existing Applied Singapore facility record represents this same campus before mapping it.
- **Evidence and status:** Applied's 9 June 2026 announcement says the US$500 million (S$600 million) campus was already in volume production and more than doubled its advanced cleanroom capacity in Singapore. The site includes manufacturing and R&D facilities. The company anticipated approximately 1,000 additional local jobs over the next few years; this is a forecast, not a headcount achieved. The company explicitly connects expansion to chipmakers' AI-driven demand, but no specific tool output, customer, or capacity in units is disclosed. [Applied Materials announcement](https://investors.appliedmaterials.com/news-releases/news-release-details/applied-materials-expands-singapore-manufacturing-support-ai).
- **Additional details:** The announcement describes automated assembly and testing, mobile robots and AI-assisted inspection, rooftop solar, water reclamation and a planned Green Mark Platinum certification. The $500 million figure applies to the campus, not customer fab investments.
- **Follow-up:** establish exact address and whether this expansion replaces or supplements the earlier Singapore Operations Center before assigning a distinct point.

## Lam Manufacturing Malaysia — Batu Kawan, Penang, Malaysia

- **Category:** wafer fabrication equipment manufacturing; upstream supplier rather than wafer production.
- **Location:** Batu Kawan, Penang. Precise parcel not established in the sources below.
- **Evidence and status:** Lam says its Batu Kawan manufacturing site opened in August 2021 and has over 800,000 square feet of built-up space, including anticipated expansions. Its regional page says manufacturing began in 2021 and an automated warehouse launched in 2024. [Lam manufacturing site](https://www.lamresearch.com/ko/careers/global-opportunities/manufacturing-malaysia/); [Lam Malaysia regional page](https://www.lamresearch.com/regional-page/).
- **Why relevant:** Lam makes equipment used in leading-edge semiconductor production; the company's site-specific materials establish equipment manufacturing, but do not identify specific customers or quantify incremental units. Existing operations should not be portrayed as a newly announced project.
- **Follow-up:** resolve exact site address and distinguish Batu Kawan from Lam's separately referenced Kulim operations. Verify present site scale and product mix.

## SCREEN S³-5 — Hikone, Shiga, Japan

- **Category:** semiconductor production equipment factory, particularly single-wafer cleaning tools.
- **Location:** 480-1 Takamiya-cho, Hikone, Shiga, Japan, within SCREEN's existing Hikone site. Treat as a building or campus expansion rather than automatically a separate campus.
- **Evidence:** SCREEN announced completion and start of operations in January 2024 after construction began in February 2023. The three-story building has approximately 4,500 m² building area and 13,534 m² total floor area; cost was approximately ¥8 billion. [SCREEN completion announcement](https://www.screen.co.jp/en/news/NR240117E).
- **Capacity context:** SCREEN's January 2024 investor presentation projected 20% further production capacity versus the start of S³-4, and more than 40% combined increase from S³-4 and S³-5 against calendar 2022. These are relative company measures, not wafer starts or actual equipment shipments. S³-5 connects to S³-3 and S³-4 for production flow. [SCREEN presentation, p. 28](https://www.screen.co.jp/download_file/get_file/FY2024Q3_Mtg_E.pdf).
- **Avoid conflation:** S³-6 at the same address opened in 2025 for hydrogen-related component production and administrative functions; SCREEN says it does not increase semiconductor equipment production capacity. [SCREEN S³-6 announcement](https://www.screen.co.jp/application/files/2617/4156/8930/NR250214-1E.pdf); [SCREEN earnings FAQ](https://hdjp-corporateweb-files.screen.co.jp/9317/2596/2124/FY2024Q4_FAQ_E.pdf).

## Shin-Etsu lithography materials base — Isesaki, Gunma, Japan

- **Category:** semiconductor lithography materials manufacturing and R&D, not a silicon wafer plant. Include only if semiconductor materials suppliers fit the intended scope.
- **Location:** Isesaki City, Gunma Prefecture; 150,000 m² site acquired, but exact address and coordinates not established.
- **Evidence and planned status:** Shin-Etsu's 9 April 2024 announcement describes its fourth lithography materials base, phased investment and a first phase targeted for completion by 2026. First-phase capital including land acquisition was expected to be approximately ¥83 billion, funded by the company. [Shin-Etsu announcement](https://www.shinetsu.co.jp/en/news/news-release/shin-etsu-chemical-to-build-a-new-production-base-in-japan-which-will-become-its-fourth-production-base-for-semiconductor-lithography-materials/).
- **Limitations:** The 2024 target is not proof of completion or commercial production. Product-specific output, current construction status, exact site and end customers require follow-up.

## Already represented: avoid duplicate campus entries

Micron Boise and Manassas appear in `src/data/global-assets.ts`, while Boise's two fabs also appear in `src/data/memory-signals.json`. A company 2026 update reported ground preparation for the second Idaho fab and expected initial output from the first in mid-2027; its Manassas modernization targeted qualified 1α DRAM production by the end of 2026, with over $2 billion investment and a planned fourfold DDR4 wafer supply increase. This is evidence for existing records, not a reason to create duplicate sites. [Micron Virginia expansion](https://investors.micron.com/news/press-release/2026/Micron-Advances-Made-in-America-Memory-With-Manufacturing-Expansion-in-Virginia/default.aspx).
