import type { AssetProfile, Facility } from './schema';

const michiganCity = { label: 'Michigan City · council minutes, page 12', url: 'https://michigancityin.gov/wp-content/uploads/2026/10/10-20-2026.pdf#page=12', asOf: '2026-10-20' };
const orion = { label: 'SB Energy · commercial operation announcement', url: 'https://www.prnewswire.com/news-releases/sb-energy-announces-commercial-operation-of-american-made-solar-projects-to-help-power-google-data-centers-302280706.html', asOf: '2024-10-18' };

export const extraInfrastructureFacilities: Facility[] = [
  {
    id: 'google-michigan-city', name: 'Google Michigan City / Project Maize', label: 'Michigan City', organization: 'Google',
    locality: 'Michigan City, Indiana, United States', region: 'north-america', layer: 'compute',
    coordinates: [-86.86912, 41.70888], precision: 'City', kind: 'Data center redevelopment',
    summary: 'October 2026 city records describe the Royal Road data center as permitted and under construction. The pin marks the city.',
    sources: [
      michiganCity,
      { label: 'Google · Michigan City site', url: 'https://datacenters.google/michigan-city-indiana/' },
      { label: 'U.S. Census Bureau · place reference', url: 'https://tigerweb.geo.census.gov/tigerwebmain/Files/acs25/tigerweb_acs25_incplace_2024_acs24_in.html' },
    ],
  },
  {
    id: 'sb-energy-orion-solar-belt', name: 'Orion Solar Belt', label: 'Orion Solar Belt', organization: 'SB Energy',
    locality: 'Milam County, Texas, United States', region: 'north-america', layer: 'power',
    coordinates: [-96.97694, 30.78621], precision: 'Regional', kind: 'Solar generation portfolio',
    summary: 'SB Energy reported commercial operation of Orion I, II and III in October 2024. Google is the anchor purchaser. The pin represents Milam County.',
    sources: [
      orion,
      { label: 'SB Energy · Orion Solar Belt and Google offtake', url: 'https://sbenergy.com/project/orion-i-orion-ii-and-orion-iii/' },
      { label: 'U.S. Census Bureau · county reference', url: 'https://tigerweb.geo.census.gov/tigerwebmain/Files/acs25/tigerweb_acs25_county_2020_tab20_tx.html' },
    ],
  },
];

export const extraInfrastructureProfiles: Record<string, AssetProfile> = {
  'google-michigan-city': {
    address: '402 Royal Road, Michigan City, Indiana', status: 'Under construction as of October 20, 2026',
    inputs: ['Power, water and network connectivity'], outputs: ['Planned data center services'],
    notes: ['The site redevelops the former Federal-Mogul property. The reviewed sources do not quantify electrical load.'],
  },
  'sb-energy-orion-solar-belt': {
    operator: 'SB Energy', status: 'Commercial operation announced October 2024',
    inputs: ['Solar resource and photovoltaic modules'], outputs: ['Grid-connected electricity'],
    notes: [
      'SB Energy’s October 2024 announcement lists 875 MWdc. The undated project page reviewed December 1, 2026 lists 900 MWdc for the same three-project portfolio. The sources do not reconcile the difference.',
      'Google’s power purchase agreement describes contracted supply across the grid. Nameplate capacity differs from delivered electricity or data center IT load.',
    ],
  },
};
