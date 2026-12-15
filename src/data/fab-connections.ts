import type { ChainRelationship, Source } from './schema';

const intel26: Source = {
  label: 'Intel · 2026 EPIC supplier awards', asOf: '2026-03-19',
  url: 'https://www.intel.com/content/www/us/en/newsroom/news/corporate/intel-announces-2026-epic-supplier-award-recipients.html',
};
const intel24: Source = {
  label: 'Intel · 2024 EPIC supplier awards', asOf: '2024-03-28',
  url: 'https://download.intel.com/newsroom/archive/2025/en-us-2024-03-28-intel-announces-2024-epic-supplier-program-award-recipients.pdf',
};
const gf14: Source = {
  label: 'GlobalFoundries · First global supplier awards', asOf: '2014-06-19',
  url: 'https://investors.gf.com/node/7121/pdf',
};
const siltronic: Source = {
  label: 'Siltronic · Q3 2026 presentation, slide 12', asOf: '2026-11-04',
  url: 'https://www.siltronic.com/fileadmin/investorrelations/2026/Q3/20261104_Q3_2026_conference_call_presentation_web.pdf#page=12',
};
const tsmc25: Source = {
  label: 'TSMC · 2025 supplier awards', url: 'https://pr.tsmc.com/english/news/3274',
};
const apple: Source = {
  label: 'Apple · American Manufacturing Program', asOf: '2025-08-06',
  url: 'https://www.apple.com/newsroom/2025/08/apple-increases-us-commitment-to-600-billion-usd-announces-ambitious-program/',
};
const asml: Source = {
  label: 'ASML · Making EUV, from lab to fab',
  url: 'https://www.asml.com/en/company/stories/2022/making-euv-lab-to-fab',
};
const epic: Source = {
  label: 'Applied Materials · Fiscal Q4 2026 presentation, slide 13',
  url: 'https://ir.appliedmaterials.com/static-files/bbcd46e8-4188-4b4b-918b-f572dcfb232d#page=13',
};
const esmc: Source = {
  label: 'TSMC, Bosch, Infineon and NXP · Dresden venture', asOf: '2023-08-08',
  url: 'https://pr.tsmc.com/english/news/3049',
};

// A supplier award identifies the contracting companies. The supplier pin
// gives the reader a way into that company without asserting a site allocation.
function recognition(source: Source, customer: string, name: string, year: number,
  suppliers: [id: string, supplier: string, contribution: string][]): ChainRelationship[] {
  return suppliers.map(([from, supplier, contribution]) => ({
    id: 'fab-award-' + from + '-' + customer, from, to: customer, kind: 'Supply', scope: 'Company',
    title: name + ' supplier award for ' + supplier + ' · ' + year,
    detail: name + ' recognized ' + supplier + ' for ' + contribution + ' in ' + year +
      '. The award documents a supplier relationship at that time. It does not identify a specific plant, shipment or current order.',
    basis: 'Reported', sources: [source],
  }));
}

export const fabConnections: ChainRelationship[] = [
  ...recognition(intel26, 'intel', 'Intel', 2026, [
    ['amat-santa-clara', 'Applied Materials', 'technology development'],
    ['asm-almere', 'ASM', 'technology development'],
    ['kla-milpitas', 'KLA', 'technology development'],
    ['lam-fremont', 'Lam Research', 'support for sustainability'],
    ['tel-tokyo', 'Tokyo Electron', 'technology development and sustainability'],
    ['spil-taichung', 'SPIL', 'delivery and production cycle times'],
    ['umc-hsinchu', 'UMC', 'quality management'],
    ['infineon-dresden', 'Infineon', 'power management across several product lines'],
  ]),
  ...recognition(intel24, 'intel', 'Intel', 2024, [
    ['hsinchu', 'TSMC', 'outstanding supplier performance'],
    ['nikon-kumagaya', 'Nikon', 'supplier performance and safety'],
    ['shinetsu-shirakawa', 'Shin-Etsu Chemical', 'distinguished supplier performance'],
    ['unimicron-hsinchu', 'Unimicron', 'distinguished supplier performance'],
  ]),
  ...recognition(gf14, 'globalfoundries', 'GlobalFoundries', 2014, [
    ['jsr-yokkaichi', 'JSR', 'collaboration and sustained support'],
    ['lam-fremont', 'Lam Research', 'collaboration and supplier performance'],
    ['tel-tokyo', 'Tokyo Electron', 'collaboration and supplier performance'],
    ['imari', 'SUMCO', 'collaboration and supplier performance'],
  ]),
  ...recognition(tsmc25, 'hsinchu', 'TSMC', 2025, [
    ['screen-hikone', 'SCREEN', 'production support'],
    ['jsr-yokkaichi', 'JSR', 'technology development and production support'],
  ]),
  ...recognition({ label: 'TSMC · 2021 supplier awards', url: 'https://pr.tsmc.com/english/news/2898' },
    'hsinchu', 'TSMC', 2021, [['canon-utsunomiya', 'Canon', 'production support']]),
  ...recognition(siltronic, 'intel', 'Intel', 2025, [['siltronic-freiberg', 'Siltronic', 'supplier performance']]),
  ...recognition(siltronic, 'stmicro', 'STMicroelectronics', 2025, [['siltronic-freiberg', 'Siltronic', 'silicon supply']]),
  ...recognition(siltronic, 'infineon', 'Infineon', 2026, [['siltronic-freiberg', 'Siltronic', 'quality performance']]),
  ...recognition(siltronic, 'samsung', 'Samsung', 2025, [['siltronic-freiberg', 'Siltronic', 'supplier value']]),
  ...(['bosch', 'infineon', 'nxp'] as const).map((from): ChainRelationship => ({
    id: 'esmc-investor-' + from, from, to: 'esmc-dresden', kind: 'Partnership', scope: 'Company',
    title: ({ bosch: 'Bosch', infineon: 'Infineon', nxp: 'NXP' })[from] + ' joined the Dresden foundry venture',
    detail: 'The partners announced a planned 10% holding for each of Bosch, Infineon and NXP in ESMC. The proposed equity split does not specify wafer allocations.',
    basis: 'Reported agreement', sources: [esmc],
  })),
  {
    id: 'asml-rapidus-iim', from: 'veldhoven', to: 'rapidus-chitose', kind: 'Supply', scope: 'Site',
    title: 'ASML lithography at Rapidus IIM-1',
    detail: 'Rapidus confirms installation of an ASML extreme ultraviolet lithography machine at its Chitose manufacturing hub in December 2024. The installation identifies the receiving site only.',
    basis: 'Reported', sources: [{ label: 'Rapidus · IIM manufacturing hub', url: 'https://www.rapidus.inc/en/iim/' }],
  },
  {
    id: 'neways-asml-controls', from: 'neways-son', to: 'veldhoven', kind: 'Supply', scope: 'Company',
    title: 'Neways builds electrical controls for ASML',
    detail: 'Neways develops and produces power and control units for ASML lithography systems. Its account describes the companies’ work across several generations of tools without assigning orders to the Son site.',
    basis: 'Reported', sources: [{ label: 'Neways · Electrical controls for ASML', url: 'https://newayselectronics.com/markets/semicon-solutions/supporting-asml-in-development-and-production-of-electrical-power-control-units/' }],
  },
  {
    id: 'vdl-asml-modules', from: 'vdl-eindhoven', to: 'veldhoven', kind: 'Supply', scope: 'Company',
    title: 'VDL develops and builds modules for ASML',
    detail: 'VDL described its role as a development and manufacturing partner in its 2020 annual report. The disclosure does not allocate production to a specific plant.',
    basis: 'Reported', sources: [{ label: 'VDL Groep · 2020 annual report, page 15', url: 'https://www.vdlgroep.com/_asset/_public/__site_1/Jaarverslag-VDL-Groep-2020-EN.pdf#page=15' }],
  },
  ...(['intel', 'samsung'] as const).map((from): ChainRelationship => ({
    id: 'euv-coinvestment-' + from, from, to: 'veldhoven', kind: 'Partnership', scope: 'Company',
    title: (from === 'intel' ? 'Intel' : 'Samsung') + ' backed ASML’s EUV development',
    detail: 'In 2012 Intel, Samsung and TSMC agreed to help fund five years of ASML lithography research and acquired equity stakes. The historical agreement does not establish present ownership.',
    basis: 'Reported agreement', sources: [asml],
  })),
  {
    id: 'gwa-apple-sherman', from: 'globalwafers-sherman', to: 'apple-cupertino', kind: 'Partnership', scope: 'Site',
    title: 'GlobalWafers America joined Apple’s manufacturing program',
    detail: 'Apple named Sherman, Texas, as a source of 300 mm wafers for US chip production. Apple describes a planned supply chain through foundries. It does not report a direct delivery to Cupertino.',
    basis: 'Management guidance', sources: [apple],
  },
  {
    id: 'gwa-phoenix-wafers', from: 'globalwafers-sherman', to: 'phoenix', kind: 'Supply', scope: 'Facility',
    title: 'Sherman wafers planned for TSMC in Phoenix',
    detail: 'Apple said TSMC in Phoenix would use GlobalWafers America’s 300 mm silicon wafers for iPhone and iPad chips. The announcement does not confirm individual shipments or volumes.',
    basis: 'Management guidance', sources: [apple],
  },
  {
    id: 'amat-austin-apple', from: 'amat-austin', to: 'apple-cupertino', kind: 'Partnership', scope: 'Site',
    title: 'Apple and Applied Materials backed US equipment production',
    detail: 'Apple identified Applied’s Austin facility as a manufacturing hub in their equipment initiative. Applied supplies production tools to chipmakers. The partnership does not imply a tool delivery to Apple.',
    basis: 'Reported agreement', sources: [apple],
  },
  {
    id: 'coherent-apple-sherman', from: 'coherent', to: 'apple-cupertino', kind: 'Supply', scope: 'Company',
    title: 'Coherent supplies lasers for Apple devices',
    detail: 'Apple announced a multiyear agreement with Coherent and identified Sherman, Texas, as the production location for lasers used in features including Face ID. The Apple pin represents the customer.',
    basis: 'Reported agreement', sources: [apple],
  },
  {
    id: 'umc-intel-ocotillo', from: 'umc', to: 'intel-chandler', kind: 'Partnership', scope: 'Site',
    title: 'Intel and UMC selected Ocotillo for 12 nm development',
    detail: 'The partners named Intel’s Arizona fabs 12, 22 and 32 for their joint FinFET process. The announced manufacturing plan does not confirm volume output.',
    basis: 'Reported agreement', sources: [{ label: 'UMC · Joint 12 nm development with Intel', asOf: '2024-01-25', url: 'https://www.umc.com/en/News/press_release/Content/corporate/20240125' }],
  },
  {
    id: 'gf-st-crolles', from: 'globalfoundries', to: 'st-crolles', kind: 'Partnership', scope: 'Site',
    title: 'GlobalFoundries and ST agreed to expand in Crolles',
    detail: 'The partners finalized an agreement in 2023 for a shared 300 mm manufacturing facility next to ST’s existing French operation. The agreement alone cannot establish current production levels.',
    basis: 'Reported agreement', sources: [{ label: 'GlobalFoundries · French manufacturing agreement', asOf: '2023-06-05', url: 'https://investors.gf.com/news-releases/news-release-details/globalfoundries-and-stmicroelectronics-finalize-agreement-new' }],
  },
  {
    id: 'besi-amat-singapore', from: 'besi-duizel', to: 'amat-singapore', kind: 'Partnership', scope: 'Company',
    title: 'Besi and Applied Materials developed hybrid bonding in Singapore',
    detail: 'The two companies founded a joint research center in Singapore in 2020 and expanded their partnership to Applied’s EPIC Center in 2026. The Singapore pin represents the local operation.',
    basis: 'Reported agreement', sources: [{ label: 'Applied Materials · Hybrid bonding partnership', asOf: '2026-10-01', url: 'https://www.appliedmaterials.com/us/en/newsroom/press-releases/100126-applied-besi-expand-partnership.html' }],
  },
  ...Object.entries({ intel: 'Intel', samsung: 'Samsung', 'broadcom-san-jose': 'Broadcom', 'screen-hikone': 'SCREEN' })
    .map(([from, name]): ChainRelationship => ({
      id: 'amat-epic-partner-' + from, from, to: 'amat-santa-clara', kind: 'Partnership', scope: 'Company',
      title: name + ' joined Applied Materials’ EPIC research program',
      detail: 'Applied named ' + name + ' as ' + (from === 'intel' || from === 'samsung' ? 'a founding partner' : 'an innovation partner') +
        ' in its fiscal Q4 2026 presentation. The research collaboration does not disclose equipment orders or fab assignments.',
      basis: 'Reported', sources: [epic],
    })),
];
