# Packaging and AI systems: additional facility evidence

Research checked 2026-11-29. These are research leads, not additions to production data. Candidate novelty was checked by text search in `src/data/facilities.ts` and `src/data/global-assets.ts`; an alternate name, site boundary, or an asset elsewhere in the repository could still be a duplicate. Locations below are city or campus-level unless a source says otherwise; do not infer coordinates or customer shipments.

## Wistron D1, Fort Worth, Texas, United States

- **Role:** Manufacturing and assembly of NVIDIA AI system building blocks, with testing; not a semiconductor wafer fab.
- **Status and timing:** NVIDIA reported on July 21, 2026 that Wistron opened the 324,000-square-foot greenfield D1 facility. It described one manufacturing cell producing GB300 Grace Blackwell Ultra and another planned for Vera Rubin, with scale-up to tens of thousands of boards per month. These are reported and planned outputs, not independently measured throughput.
- **Investment and jobs:** NVIDIA described a combined $700 million US advanced manufacturing commitment, over 500 jobs, and a target of 1,000 by year-end. Do not treat the full commitment as a verified cost of D1 alone.
- **Evidence:** [NVIDIA opening report, July 21, 2026](https://blogs.nvidia.com/blog/wistron-manufacturing-texas/); [NVIDIA Wistron case study](https://www.nvidia.com/en-us/case-studies/wistron/).
- **Deduplication:** Existing Wistron marker is Hsinchu. NVIDIA's 2025 announcement calls a Wistron project Dallas while its 2026 opening identifies Fort Worth; Dallas may be a metro-level description. Do not create separate Dallas and Fort Worth sites without evidence of distinct addresses. [Original announcement](https://blogs.nvidia.com/blog/nvidia-manufacture-american-made-ai-supercomputers-us/).
- **Follow-up:** Verify street address, actual production rates, and whether the Vera Rubin line has started. A superchip board/system assembly operation should not be labeled wafer manufacturing.

## Foxconn NVIDIA systems plant, Houston, Texas, United States

- **Role:** NVIDIA AI infrastructure systems production, including GB300 tray modules according to NVIDIA's August 2026 account. Distinct from an AI data center that consumes the systems.
- **Status:** NVIDIA's October 2025 announcement described a new 242,287-square-foot Houston facility being designed, simulated and optimized. In August 2026 NVIDIA said Foxconn was building the plant. Foxconn also described the factory as being developed with NVIDIA in October 2025. These statements do not confirm completed construction or production.
- **Sources:** [NVIDIA October 2025 announcement](https://investor.nvidia.com/news/press-release-details/2025/NVIDIA-and-US-Manufacturing-and-Robotics-Leaders-Drive-Americas-Reindustrialization-With-Physical-AI/default.aspx); [NVIDIA August 2026 update](https://blogs.nvidia.com/blog/nvidia-and-partners-build-in-america-for-america/); [Foxconn October 2025](https://www.foxconn.com/en-us/press-center/events/csr-events/1867).
- **Deduplication:** Existing Foxconn markers include Guadalajara, Mount Pleasant, Bắc Giang, and a headquarters reference; no Houston Foxconn site appeared in the searched files. Obtain address and updated operating status before pinning.

## ASE former Analog Devices manufacturing facility, Bayan Lepas, Penang, Malaysia

- **Role:** Semiconductor packaging and test; relevant upstream capacity, but the source does not establish that this particular facility packages AI GPUs.
- **Status:** ASE's Malaysia facility page says it acquired ADI's Penang manufacturing facility in May 2026. The original 2025 announcement described a planned purchase of an ADI facility established in 1994, with more than 680,000 square feet of built-up area. Distinguish the proposed deal date from reported completion.
- **Sources:** [ASE Malaysia facilities page](https://ase.aseglobal.com/about-ase/manufacturing-facilities/ase-malaysia/); [ASE and ADI strategic collaboration announcement](https://www.aseglobal.com/press-room/ase-and-analog-devices-announce-strategic-collaboration/).
- **Deduplication:** The dataset already has an aggregate `ase-penang` marker. This is a candidate for a distinct facility only if its address and separation from the existing campus can be established. It should otherwise enrich that existing site, not be double-counted. ASE's fifth plant launched in 2025 and is another expansion associated with the existing Penang operation; its announced 3.4 million square feet is the expanded total, not the size of P5 alone. [ASE P5 announcement](https://ase.aseglobal.com/press-room/asem-launch-p5/).

## Supermicro Malaysia campus, Malaysia — location unresolved

- **Role:** High-volume subsystem and rack-scale production, potentially relevant to AI systems and liquid cooling.
- **Evidence:** Supermicro's [FY2025 Q4 earnings presentation](https://ir.supermicro.com/files/doc_financials/2025/q4/Q4FY25-Earnings-Deck.pdf) lists a Malaysia campus with partners and high-volume subsystem and rack-scale production online. Its [November 2023 release](https://www.supermicro.com/en/pressreleases/supermicro-expands-global-manufacturing-footprint-increasing-worldwide-rack-scale) discusses integration capacity across the US, Taiwan, Netherlands, and Malaysia and a 5,000-rack-per-month worldwide capacity figure. That figure is not Malaysia-specific.
- **Deduplication and caution:** Existing Supermicro site in searched data is San Jose. The sources above do not provide a precise address or separate capacity for this campus. Resolve campus location, operator and exact scope before placing a marker; do not assign the worldwide capacity to this site.

## Existing facility excluded as a new lead: Amkor Bắc Ninh

Amkor's 2023 [factory announcement](https://ir.amkor.com/news-releases/news-release-details/amkors-newest-factory-set-open-vietnam-october-11-2023) identifies a 57-acre Yên Phong 2C campus, a planned 200,000 square meters of cleanroom space upon completion and $1.6 billion committed to its first two phases. It began with advanced system-in-package and memory production; the [company facility page](https://amkor.com/amkor-technology-vietnam/) emphasizes communications and consumer markets. The site is already `amkor-bacninh` in `global-assets.ts`, so these details are supporting evidence for the existing record, not a new facility. Neither the full buildout size nor investment implies current realized capacity or GPU packaging.
