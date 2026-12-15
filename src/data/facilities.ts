import { fabConnections } from './fab-connections';
import { hardwareConnections } from './hardware-connections';
import { cloudConnections } from './cloud-connections';
import { networkConnections } from './network-connections';
import { globalFacilities, globalProfiles } from './global-assets';
import { extraManufacturingFacilities, extraManufacturingProfiles } from './extra-manufacturing-assets';
import { extraInfrastructureFacilities, extraInfrastructureProfiles } from './extra-infrastructure-assets';
import type { AssetProfile, AtlasDataset } from './schema';
import { profiles, relationships, supplementalSources, traces } from './supply-chain';

function mergeAssetProfiles(
  defaults: Record<string, AssetProfile>,
  specific: Record<string, AssetProfile>,
): Record<string, AssetProfile> {
  const merged: Record<string, AssetProfile> = { ...defaults };
  // Generated profiles provide defaults; reviewed asset-specific fields take precedence.
  // Merge each record so generic fields still fill gaps in the specific profile.
  for (const [id, profile] of Object.entries(specific)) {
    merged[id] = { ...(defaults[id] ?? { inputs: [], outputs: [] }), ...profile };
  }
  return merged;
}

const resolvedProfiles = mergeAssetProfiles({ ...globalProfiles, ...extraManufacturingProfiles, ...extraInfrastructureProfiles }, profiles);

const dataset: AtlasDataset = {
  id: 'atlas-research-2026-11',
  profiles: resolvedProfiles, traces,
  relationships: [...relationships, ...fabConnections, ...hardwareConnections, ...cloudConnections, ...networkConnections],
  mode: 'preview',
  facilities: [
    ...globalFacilities,
    ...extraManufacturingFacilities,
    ...extraInfrastructureFacilities,
    {
      id: 'hsinchu', name: 'TSMC Fab 12A & Headquarters', label: 'Hsinchu', organization: 'TSMC',
      locality: 'Hsinchu, Taiwan', region: 'east-asia', layer: 'foundry',
      coordinates: [121.006, 24.773], precision: 'Campus', kind: '300 mm wafer fab and headquarters', featured: true,
      summary: 'TSMC lists its corporate headquarters and 300 mm Fab 12A at this address in Hsinchu Science Park.',
      sources: [{ label: 'TSMC global locations', url: 'https://www.tsmc.com/english/aboutTSMC/TSMC_Fabs' }],
      image: {
        src: '/media/fab12a.webp', alt: 'TSMC headquarters and Fab 12A in Hsinchu Science Park at dusk', caption: 'Fab 12A · 2015',
        credit: '曾 成訓', source: 'https://commons.wikimedia.org/wiki/File:TSMC_Fab_12A_01.jpg',
        license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      },
    },
    {
      id: 'icheon', name: 'SK hynix Icheon', label: 'Icheon', organization: 'SK hynix',
      locality: 'Icheon, South Korea', region: 'east-asia', layer: 'memory',
      coordinates: [127.49, 37.25], precision: 'Campus', kind: 'Memory manufacturing', featured: true,
      summary: 'SK hynix’s Icheon operations are part of its South Korean memory manufacturing network.',
      sources: [{ label: 'SK hynix · quarterly business results', url: 'https://news.skhynix.com/en/q3-2026-business-results/' }],
    },
    {
      id: 'pyeongtaek', name: 'Samsung Pyeongtaek Campus', label: 'Pyeongtaek', organization: 'Samsung Electronics',
      locality: 'Pyeongtaek, South Korea', region: 'east-asia', layer: 'memory',
      coordinates: [127.05, 37.03], precision: 'Campus', kind: 'Semiconductor campus',
      summary: 'Pyeongtaek is one of Samsung Electronics’ major chip manufacturing campuses, with operations across memory and logic.',
      sources: [{ label: 'Samsung Semiconductor · global network', url: 'https://semiconductor.samsung.com/about-us/global-network/' }],
    },
    {
      id: 'cheongju', name: 'SK hynix M15X', label: 'Cheongju', organization: 'SK hynix',
      locality: 'Cheongju, South Korea', region: 'east-asia', layer: 'memory',
      coordinates: [127.44, 36.64], precision: 'City', kind: 'Memory manufacturing',
      summary: 'SK hynix named the Cheongju M15X fab as part of its plan to ramp HBM4 production. The pin is at city precision.',
      sources: [{ label: 'SK hynix · facility investments', url: 'https://news.skhynix.com/en/fab-facility-investment-2026/' }],
    },
    {
      id: 'kumamoto', name: 'JASM Kumamoto', label: 'Kumamoto', organization: 'JASM · TSMC',
      locality: 'Kikuyo, Japan', region: 'east-asia', layer: 'foundry',
      coordinates: [130.85, 32.88], precision: 'Campus', kind: 'Logic foundry', featured: true,
      summary: 'Japan Advanced Semiconductor Manufacturing is TSMC’s manufacturing subsidiary in Kumamoto Prefecture.',
      sources: [{ label: 'TSMC global locations', url: 'https://www.tsmc.com/english/aboutTSMC/TSMC_Fabs' }],
    },
    {
      id: 'tainan', name: 'Southern Taiwan Science Park', label: 'Tainan', organization: 'TSMC',
      locality: 'Tainan, Taiwan', region: 'east-asia', layer: 'foundry',
      coordinates: [120.27, 23.10], precision: 'Regional', kind: 'Semiconductor cluster',
      summary: 'The Tainan campus of Southern Taiwan Science Park includes TSMC’s Fab 18 manufacturing operations.',
      sources: [{ label: 'TSMC global locations', url: 'https://www.tsmc.com/english/aboutTSMC/TSMC_Fabs' }],
    },
    {
      id: 'kaohsiung', name: 'ASE Kaohsiung', label: 'Kaohsiung', organization: 'ASE',
      locality: 'Kaohsiung, Taiwan', region: 'east-asia', layer: 'packaging',
      coordinates: [120.33, 22.72], precision: 'City', kind: 'Assembly and test',
      summary: 'ASE’s Kaohsiung operations are part of the company’s semiconductor assembly, packaging, and testing network.',
      sources: [{ label: 'ASE · global locations', url: 'https://ase.aseglobal.com/about-ase/manufacturing-facilities/' }],
    },
    {
      id: 'singapore', name: 'Google Singapore', label: 'Singapore', organization: 'Google',
      locality: 'Singapore', region: 'east-asia', layer: 'compute',
      coordinates: [103.82, 1.35], precision: 'City', kind: 'Data center location', featured: true,
      summary: 'Singapore is listed in Google’s data center network. The pin represents the city, with individual campuses grouped here.',
      sources: [{ label: 'Google Data Centers', url: 'https://datacenters.google/' }],
    },
    {
      id: 'phoenix', name: 'TSMC Arizona Fab 21', label: 'Phoenix', organization: 'TSMC Arizona',
      locality: 'Phoenix, Arizona, United States', region: 'north-america', layer: 'foundry',
      coordinates: [-112.15882, 33.7737], precision: 'Campus', kind: 'Logic foundry', featured: true,
      summary: 'TSMC’s first Arizona fab makes advanced logic wafers. NVIDIA identified the site as the producer of its first U.S.-made Blackwell wafer in October 2025.',
      sources: [
        { label: 'TSMC Arizona · facility overview', url: 'https://www.tsmc.com/static/abouttsmcaz/index.htm' },
        { label: 'NVIDIA · first U.S. Blackwell wafer', url: 'https://blogs.nvidia.com/blog/tsmc-blackwell-manufacturing/' },
      ],
      image: {
        src: '/media/fab21-construction.webp', alt: 'Aerial photograph of TSMC Arizona Fab 21 under construction', caption: 'Fab 21 construction · 2023',
        credit: 'Hunter Trick', source: 'https://commons.wikimedia.org/wiki/File:231105-1_TSMC_Fab_21_construction.jpg',
        license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      },
    },
    {
      id: 'loudoun', name: 'Loudoun Data Center Cluster', label: 'Loudoun', organization: 'Multiple operators',
      locality: 'Virginia, United States', region: 'north-america', layer: 'compute',
      coordinates: [-77.49, 39.04], precision: 'Regional', kind: 'Data center cluster', featured: true,
      summary: 'Loudoun County publishes planning and construction records for a major concentration of data center campuses and buildings.',
      sources: [{ label: 'Loudoun County Data Center Dashboard', url: 'https://www.loudoun.gov/6439/Data-Center-Dashboard' }],
    },
    {
      id: 'dalles', name: 'Google The Dalles', label: 'The Dalles', organization: 'Google',
      locality: 'Oregon, United States', region: 'north-america', layer: 'compute',
      coordinates: [-121.18, 45.60], precision: 'City', kind: 'Data center location',
      summary: 'The Dalles is part of Google’s data center network in the Pacific Northwest.',
      sources: [{ label: 'Google Data Centers', url: 'https://datacenters.google/' }],
    },
    {
      id: 'pjm', name: 'PJM Load Region', label: 'PJM', organization: 'PJM Interconnection',
      locality: 'Eastern United States', region: 'north-america', layer: 'power',
      coordinates: [-81.65, 40.55], precision: 'Regional', kind: 'Grid operator region',
      summary: 'PJM’s long-term load outlook tracks projected electricity demand in its region, including large users such as data centers.',
      sources: [{ label: 'PJM load forecast', url: 'https://www.pjm.com/-/media/DotCom/library/reports-notices/load-forecast/2026-load-report.pdf' }],
    },
    {
      id: 'veldhoven', name: 'ASML Veldhoven', label: 'Veldhoven', organization: 'ASML',
      locality: 'Veldhoven, Netherlands', region: 'europe', layer: 'equipment',
      coordinates: [5.41701, 51.4045], precision: 'Campus', kind: 'Lithography equipment', featured: true,
      summary: 'ASML is headquartered in Veldhoven, a base for the lithography systems used to pattern advanced chips.',
      sources: [{ label: 'ASML Veldhoven headquarters', url: 'https://www.asml.com/en/company/about-asml/locations/veldhoven' }],
      image: {
        src: '/media/asml-veldhoven.webp', alt: 'ASML headquarters tower in Veldhoven', caption: 'ASML headquarters · 2008',
        credit: 'A ansems', source: 'https://commons.wikimedia.org/wiki/File:ASML_headquarters_Veldhoven.jpg',
        license: 'Public domain',
      },
    },
    {
      id: 'dresden', name: 'Dresden Semiconductor Cluster', label: 'Dresden', organization: 'Multiple operators',
      locality: 'Dresden, Germany', region: 'europe', layer: 'foundry',
      coordinates: [13.74, 51.09], precision: 'Regional', kind: 'Semiconductor cluster', featured: true,
      summary: 'Dresden hosts a semiconductor manufacturing cluster with multiple foundry and supplier operations.',
      sources: [{ label: 'Silicon Saxony industry network', url: 'https://silicon-saxony.de/en/' }],
    },
    {
      id: 'imari', name: 'SUMCO Imari Nagahama', label: 'Imari', organization: 'SUMCO',
      locality: 'Imari, Saga, Japan', region: 'east-asia', layer: 'materials',
      coordinates: [129.87, 33.28], precision: 'City', kind: 'Silicon wafer materials',
      summary: 'SUMCO lists Imari Nagahama among the sites in its manufacturing certification for semiconductor silicon single crystals and wafers.',
      sources: [{ label: 'SUMCO · manufacturing certification', url: 'https://www.sumcosi.com/english/corporate/pdf/ISO45001-ENG-SUMCO.pdf' }],
      featured: true,
    },
    {
      id: 'zhunan', name: 'TSMC Advanced Backend Fab 6', label: 'Zhunan', organization: 'TSMC',
      locality: 'Zhunan, Miaoli County, Taiwan', region: 'east-asia', layer: 'packaging',
      coordinates: [120.914, 24.710], precision: 'City', kind: 'Advanced packaging and test',
      summary: 'TSMC opened this automated 3DFabric packaging and test facility in 2023. It demonstrates the packaging stage where logic and memory are integrated.',
      sources: [{ label: 'TSMC · Advanced Backend Fab 6 opening', url: 'https://pr.tsmc.com/system/files/newspdf/attachment/b8bbcd0065d3964be2d086d5dca31dd358b4c909/TSMC%20Announces%20the%20Opening%20of%20Advanced%20Backend%20Fab%206%20%28E%29_final_wmn.pdf' }],
      featured: true,
    },
    {
      id: 'gb200', name: 'NVIDIA GB200 NVL72', label: 'NVIDIA', organization: 'NVIDIA',
      locality: 'Santa Clara, California, United States', region: 'north-america', layer: 'accelerator',
      coordinates: [-121.964, 37.370], precision: 'Company reference', kind: 'Rack-scale GPU system',
      summary: 'NVIDIA designed this liquid-cooled accelerator rack with 72 Blackwell GPUs and 36 Grace CPUs. The marker denotes NVIDIA’s headquarters area.',
      sources: [{ label: 'NVIDIA · GB200 NVL72 specifications', url: 'https://www.nvidia.com/en-us/data-center/gb200-nvl72/' }],
      featured: true,
    },
    {
      id: 'amkor-peoria', name: 'Amkor Arizona Packaging Campus', label: 'Peoria', organization: 'Amkor',
      locality: 'Peoria, Arizona, United States', region: 'north-america', layer: 'packaging',
      coordinates: [-112.28, 33.85], precision: 'City', kind: 'Planned packaging and test facility',
      summary: 'Amkor selected a site in north Peoria for advanced packaging and test. Its partnership with TSMC is tied to the planned Arizona facility.',
      sources: [{ label: 'Amkor · Arizona facility', url: 'https://amkor.com/amkor-technology-arizona/' }],
    },
    {
      id: 'rubin', name: 'NVIDIA Vera Rubin', label: 'Rubin', organization: 'NVIDIA',
      locality: 'Santa Clara, California, United States', region: 'north-america', layer: 'accelerator',
      coordinates: [-121.964, 37.370], precision: 'Company reference', kind: 'Rack-scale GPU platform',
      summary: 'Vera Rubin pairs Vera CPUs with Rubin GPUs and HBM4. The pin represents the platform designer’s headquarters area.',
      sources: [], featured: true,
    },
    {
      id: 'dalles-a5x', name: 'Google Cloud The Dalles A5X', label: 'The Dalles', organization: 'Google Cloud',
      locality: 'The Dalles, Oregon, United States', region: 'north-america', layer: 'compute',
      coordinates: [-121.18, 45.60], precision: 'Cloud zone', kind: 'Cloud compute service',
      summary: 'Google Cloud lists A5X, based on NVIDIA Vera Rubin, in zone us-west1-b. The pin represents the cloud zone at city precision.',
      sources: [], featured: true,
    },
    {
      id: 'ashburn-a4x', name: 'Google Cloud Ashburn A4X', label: 'Ashburn', organization: 'Google Cloud',
      locality: 'Ashburn, Virginia, United States', region: 'north-america', layer: 'compute',
      coordinates: [-77.49, 39.04], precision: 'Cloud zone', kind: 'Cloud compute service',
      summary: 'Google lists A4X, a Compute Engine machine series based on NVIDIA GB200 NVL72, in Ashburn zone us-east4-b. The marker covers the cloud zone at city precision.',
      sources: [
        { label: 'Google Cloud · GPU locations', url: 'https://docs.cloud.google.com/compute/docs/regions-zones/gpu-regions-zones' },
        { label: 'Google Cloud · A4X specifications', url: 'https://docs.cloud.google.com/compute/docs/accelerator-optimized-machines' },
      ],
      featured: true,
    },
    {
      id: 'hamina', name: 'Google Hamina', label: 'Hamina', organization: 'Google',
      locality: 'Hamina, Finland', region: 'europe', layer: 'compute',
      coordinates: [27.17, 60.56], precision: 'City', kind: 'Data center location', featured: true,
      summary: 'Hamina is part of Google’s European data center network.',
      sources: [{ label: 'Google Data Centers', url: 'https://datacenters.google/' }],
    },
  ],
};

for (const site of dataset.facilities) {
  site.sources = [...site.sources, ...(supplementalSources[site.id] ?? [])];
}

export default dataset;
