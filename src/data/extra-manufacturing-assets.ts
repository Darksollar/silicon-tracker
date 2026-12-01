import type { AssetProfile, Facility } from './schema';

// Coordinates are locality reference points, not verified facility locations.
export const extraManufacturingFacilities: Facility[] = [
  {
    id: 'lam-batu-kawan', name: 'Lam Manufacturing Malaysia', label: 'Lam Batu Kawan', organization: 'Lam Research',
    locality: 'Batu Kawan, Penang, Malaysia', region: 'east-asia', layer: 'equipment', coordinates: [100.4336, 5.2643], precision: 'City',
    kind: 'Semiconductor equipment manufacturing',
    summary: 'Lam opened its Batu Kawan equipment manufacturing site in 2021. The pin is a locality reference, not a factory coordinate.',
    sources: [
      { label: 'Lam · Malaysia manufacturing', url: 'https://www.lamresearch.com/ko/careers/global-opportunities/manufacturing-malaysia/' },
      { label: 'Malaysia geospatial names · Batu Kawan', url: 'https://mygeoname.mygeoportal.gov.my/pdf/07.pdf' },
    ],
  },
  {
    id: 'screen-hikone', name: 'SCREEN Hikone equipment campus', label: 'SCREEN Hikone', organization: 'SCREEN',
    locality: 'Hikone, Shiga, Japan', region: 'east-asia', layer: 'equipment', coordinates: [136.267, 35.267], precision: 'City',
    kind: 'Semiconductor equipment manufacturing',
    summary: 'SCREEN completed its S³-5 semiconductor equipment factory at the existing Hikone site in 2024. The pin represents Hikone, not the factory.',
    sources: [
      { label: 'SCREEN · S³-5 completion', url: 'https://www.screen.co.jp/news/NR240117', asOf: '2024-01-17' },
      { label: 'Hikone city reference', url: 'https://en.wikipedia.org/wiki/Hikone%2C_Shiga' },
    ],
  },
  {
    id: 'shinetsu-isesaki', name: 'Shin-Etsu Isesaki lithography materials project', label: 'Shin-Etsu Isesaki', organization: 'Shin-Etsu Chemical',
    locality: 'Isesaki, Gunma, Japan', region: 'east-asia', layer: 'materials', coordinates: [139.1968, 36.3114], precision: 'City',
    kind: 'Lithography materials manufacturing and R&D',
    summary: 'Shin-Etsu announced a phased lithography materials base in Isesaki in 2024. The pin is a city reference; completion requires confirmation.',
    sources: [
      { label: 'Shin-Etsu · Isesaki base announcement', url: 'https://www.shinetsu.co.jp/en/news/news-release/shin-etsu-chemical-to-build-a-new-production-base-in-japan-which-will-become-its-fourth-production-base-for-semiconductor-lithography-materials/', asOf: '2024-04-09' },
      { label: 'Isesaki city reference', url: 'https://en.wikipedia.org/wiki/Isesaki' },
    ],
  },
  {
    id: 'foxconn-houston-ai-systems', name: 'Foxconn Houston AI systems factory', label: 'Foxconn Houston', organization: 'Foxconn',
    locality: 'Houston, Texas, United States', region: 'north-america', layer: 'accelerator',
    coordinates: [-95.38866, 29.78596], precision: 'City', kind: 'AI system manufacturing project',
    summary: 'NVIDIA reported Foxconn was building a Houston factory for AI systems, including GB300 tray modules. The pin represents Houston.',
    sources: [
      { label: 'NVIDIA · Houston manufacturing update', url: 'https://blogs.nvidia.com/blog/nvidia-and-partners-build-in-america-for-america/' },
      { label: 'U.S. Census Bureau · place reference', url: 'https://tigerweb.geo.census.gov/tigerwebmain/Files/acs26/tigerweb_acs26_incplace_2025_acs25_tx.html' },
    ],
  },
  {
    id: 'wistron-fort-worth-d1', name: 'Wistron D1 AI smart factory', label: 'Wistron Fort Worth', organization: 'Wistron',
    locality: 'Fort Worth, Texas, United States', region: 'north-america', layer: 'accelerator', coordinates: [-97.3289, 32.7486], precision: 'City',
    kind: 'AI system manufacturing and assembly',
    summary: 'Wistron reported opening its D1 AI factory in Fort Worth in July 2026. The pin represents the city, not the factory address.',
    sources: [
      { label: 'Wistron · D1 opening', url: 'https://events.wistron.com/', asOf: '2026-07-21' },
      { label: 'NVIDIA · Wistron Fort Worth', url: 'https://blogs.nvidia.com/blog/wistron-manufacturing-texas/', asOf: '2026-07-21' },
      { label: 'FCC · community coordinates', url: 'https://www.govinfo.gov/content/pkg/CFR-2025-title47-vol4/pdf/CFR-2025-title47-vol4-part76.pdf' },
    ],
  },
];

export const extraManufacturingProfiles: Record<string, AssetProfile> = {
  'lam-batu-kawan': {
    operator: 'Lam Research', status: 'Opened 2021', technology: 'Wafer fabrication equipment',
    inputs: ['Equipment components and precision assemblies'], outputs: ['Semiconductor manufacturing equipment'],
    notes: ['Lam describes more than 800,000 square feet of built-up space including anticipated expansions. Site-level tool shipments and customer allocations are undisclosed.'],
  },
  'screen-hikone': {
    operator: 'SCREEN', address: '480-1 Takamiya-cho, Hikone, Shiga, Japan', status: 'S³-5 operations began January 2024', technology: 'Single-wafer cleaning equipment',
    inputs: ['Equipment components and precision assemblies'], outputs: ['Semiconductor cleaning equipment'],
    notes: ['S³-5 is one building within the existing Hikone campus. SCREEN reported approximately ¥8 billion cost and 13,534 square metres of floor area.'],
  },
  'shinetsu-isesaki': {
    operator: 'Shin-Etsu Chemical', status: 'Announced; first phase targeted by 2026 in 2024 announcement', technology: 'Lithography materials',
    inputs: ['Semiconductor lithography material inputs'], outputs: ['Lithography materials'],
    notes: ['First-phase investment was estimated at approximately ¥83 billion including land. The source does not establish completion or current output; this is not a silicon wafer factory.'],
  },
  'wistron-fort-worth-d1': {
    operator: 'Wistron', status: 'Opened July 2026', technology: 'AI system assembly and testing',
    inputs: ['AI system components'], outputs: ['AI system boards and assemblies'],
    notes: ['NVIDIA reported a GB300 production cell and a planned Vera Rubin cell. Forecast output and company investment commitments are not realized plant throughput or D1-only cost.'],
  },
  'foxconn-houston-ai-systems': {
    operator: 'Foxconn', status: 'Under construction in NVIDIA’s August 2026 update',
    technology: 'AI system assembly', inputs: ['Accelerator system components'], outputs: ['Planned AI systems and tray modules'],
  },
};

// Unresolved: Applied Tampines may overlap the existing amat-singapore; ASE's former
// ADI Penang facility may overlap ase-penang. Supermicro Malaysia lacks locality.
// Amkor Bắc Ninh already exists. Wistron's
// earlier Dallas reference may describe this same Fort Worth metro facility.
