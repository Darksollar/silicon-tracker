import type { AssetProfile, Coordinates, Facility, LayerId, RegionId, Source } from './schema';

interface SiteSeed {
  company: string;
  layer: LayerId;
  source: Source;
  kind: string;
  inputs: string[];
  outputs: string[];
  sites: [id: string, name: string, locality: string, region: RegionId, coordinates: Coordinates, summary: string, technology?: string, status?: string][];
}

const groups: SiteSeed[] = [
  {
    company: 'SMIC', layer: 'foundry', kind: 'Foundry production campus',
    source: { label: 'SMIC operating footprint · company report', url: 'https://www.smics.com/uploads/1_%26e4%26b8%26ad%26e8%268a%26af%26e5%269b%26bd%26e9%2699%2685%26e7%26a4%26be%26e4%26bc%269a%26e8%26b4%26a3%26e4%26bb%26bb%26e6%258a%26a5%26e5%2691%268a-%26e8%268b%26b1%26e6%2596%2587%26e6%268c%2682%26e7%26bd%2591%26e7%2589%25887.26-5.pdf' },
    inputs: ['Silicon substrates and wafer process tools'], outputs: ['Foundry wafers'],
    sites: [
      ['smic-shanghai', 'SMIC Shanghai', 'Shanghai, China', 'east-asia', [121.55, 31.13], 'SMIC’s manufacturing footprint includes Shanghai, the company’s headquarters city.'],
      ['smic-beijing', 'SMIC Beijing', 'Beijing, China', 'east-asia', [116.51, 39.8], 'SMIC identifies wafer fabrication facilities in Beijing.'],
      ['smic-tianjin', 'SMIC Tianjin', 'Tianjin, China', 'east-asia', [117.19, 39.1], 'SMIC identifies 200 mm production in Tianjin.', '200 mm wafers'],
      ['smic-shenzhen', 'SMIC Shenzhen', 'Shenzhen, China', 'east-asia', [114.12, 22.6], 'SMIC identifies Shenzhen among its manufacturing locations.'],
    ],
  },
  {
    company: 'ZEISS SMT', layer: 'equipment', kind: 'Lithography optics',
    source: { label: 'ZEISS · High-NA EUV partnership with ASML', url: 'https://www.zeiss.com/semiconductor-manufacturing-technology/news-and-events/smt-press-releases/2024/high-na-euv-lithography.html' },
    inputs: ['Optical materials, precision metrology and manufacturing'], outputs: ['Lithography projection optics'],
    sites: [['zeiss-oberkochen', 'ZEISS SMT Oberkochen', 'Oberkochen, Germany', 'europe', [10.10, 48.785], 'ZEISS identifies Oberkochen in its High-NA EUV development and its strategic relationship with ASML.', 'High-NA EUV optics']],
  },
  {
    company: 'Micron Technology', layer: 'packaging', kind: 'Assembly and test',
    source: { label: 'Micron · opening of its Sanand facility', url: 'https://investors.micron.com/news/press-release/2026/Micron-Celebrates-Opening-of-Indias-First-Semiconductor-Assembly-and-Test-Facility-02-28-2026/default.aspx' },
    inputs: ['Fabricated memory components'], outputs: ['Assembled and tested memory products'],
    sites: [['micron-sanand', 'Micron Sanand', 'Sanand, Gujarat, India', 'south-asia', [72.37, 22.99], 'Micron opened an assembly and test facility in Sanand in February 2026.', 'Assembly and test', 'Opened in 2026']],
  },
  {
    company: 'SK hynix', layer: 'memory', kind: 'DRAM wafer fabrication',
    source: { label: 'SK hynix · expanded Wuxi C2F fab', url: 'https://news.skhynix.com/en/sk-hynix-completes-expanded-fab-c2f-in-wuxi-china/' },
    inputs: ['Silicon wafers and DRAM process tools'], outputs: ['DRAM wafers'],
    sites: [['sk-wuxi', 'SK hynix Wuxi C2F', 'Wuxi, China', 'east-asia', [120.32, 31.52], 'SK hynix describes C2F as the expansion of its C2 DRAM production line in Wuxi.', 'DRAM']],
  },
  {
    company: 'ESMC', layer: 'foundry', kind: 'Joint-venture fab project',
    source: { label: 'TSMC · ESMC Dresden groundbreaking announcement', url: 'https://pr.tsmc.com/system/files/newspdf/attachment/e2b71a42d433e5cf52a93ad0ee36c4aab5239221/ESMC%20Groundbreaking_Press%20Release_%28E%29_FINAL.1_wmn.pdf' },
    inputs: ['Planned 300 mm wafers and fab tools'], outputs: ['Planned 28/22 nm and 16/12 nm wafers'],
    sites: [['esmc-dresden', 'ESMC Dresden', 'Dresden, Germany', 'europe', [13.745, 51.126], 'TSMC, Bosch, Infineon and NXP formed ESMC to build a joint-venture fab in Dresden.', '28/22 nm and 16/12 nm planned', 'Fab project']],
  },
  {
    company: 'TSMC', layer: 'foundry', kind: 'Wafer fabrication',
    source: { label: 'TSMC fab directory', url: 'https://www.tsmc.com/english/aboutTSMC/TSMC_Fabs' },
    inputs: ['Silicon wafers, lithography and fabrication equipment'], outputs: ['Processed logic wafers'],
    sites: [
      ['tsmc-taichung', 'TSMC Fab 15', 'Taichung, Taiwan', 'east-asia', [120.62, 24.21], 'TSMC lists Fab 15A and Fab 15B in Central Taiwan Science Park.', '300 mm fab'],
      ['tsmc-nanjing', 'TSMC Fab 16', 'Nanjing, China', 'east-asia', [118.7, 32.11], 'TSMC’s Nanjing operation is listed as Fab 16.', '300 mm fab'],
      ['tsmc-shanghai', 'TSMC Fab 10', 'Shanghai, China', 'east-asia', [121.46, 31.0], 'TSMC operates an eight-inch wafer fab in Shanghai.', '200 mm fab'],
      ['wafertech-camas', 'TSMC Washington Fab 11', 'Camas, Washington, United States', 'north-america', [-122.44, 45.59], 'TSMC lists its Washington foundry operation in Camas.', '200 mm fab'],
    ],
  },
  {
    company: 'TSMC', layer: 'foundry', kind: 'Wafer fab expansion',
    source: { label: 'TSMC Arizona campus milestones', url: 'https://www.tsmc.com/static/abouttsmcaz/index.htm' },
    inputs: ['Future wafer fabrication equipment and infrastructure'], outputs: ['Planned advanced logic wafers'],
    sites: [
      ['tsmc-phoenix-n3', 'TSMC Arizona Second Fab', 'Phoenix, Arizona, United States', 'north-america', [-112.135, 33.77], 'TSMC reports that the fab structure was completed in 2025. The pin is a campus-area reference.', 'N3 planned', 'High-volume production targeted for H2 2027'],
      ['tsmc-phoenix-n2', 'TSMC Arizona Third Fab', 'Phoenix, Arizona, United States', 'north-america', [-112.15, 33.795], 'TSMC reports breaking ground in April 2025. The pin is a campus-area reference.', 'N2 and A16 planned', 'Production targeted by decade end'],
    ],
  },
  {
    company: 'TSMC', layer: 'foundry', kind: 'Proposed wafer fab',
    source: { label: 'Brazos County · potential semiconductor project', url: 'https://brazoscountytx.gov/potential-semiconductor-project-in-brazos-county/' },
    inputs: ['Planned wafer fabrication equipment and infrastructure'], outputs: ['Proposed advanced logic wafers'],
    sites: [['tsmc-brazos', 'TSMC Brazos County proposal', 'Brazos County, Texas, United States', 'north-america', [-96.33, 30.67], 'TSMC is evaluating a proposed $22.6 billion facility in Brazos County. The project remains subject to approvals and a final investment decision; this pin is a regional reference.', '2 nm or more advanced, proposed', 'Proposed; not approved or operating']],
  },
  {
    company: 'ASML', layer: 'equipment', kind: 'Lithography supply chain',
    source: { label: 'ASML global locations', url: 'https://www.asml.com/en/company/about-asml/locations' },
    inputs: ['Precision optical and mechanical subsystem inputs'], outputs: ['Lithography-related components or engineering'],
    sites: [
      ['asml-wilton', 'ASML Wilton', 'Wilton, Connecticut, United States', 'north-america', [-73.44, 41.2], 'ASML’s Connecticut location supports lithography subsystem engineering and manufacturing.'],
      ['asml-san-diego', 'ASML San Diego', 'San Diego, California, United States', 'north-america', [-117.15, 32.89], 'ASML’s San Diego operation supports the light-source technology in its lithography equipment.'],
      ['asml-berlin', 'ASML Berlin', 'Berlin, Germany', 'europe', [13.39, 52.52], 'ASML lists this German location in its equipment manufacturing network.'],
    ],
  },
  {
    company: 'GlobalFoundries', layer: 'foundry', kind: 'Specialty semiconductor foundry',
    source: { label: 'GlobalFoundries manufacturing locations', url: 'https://gf.com/careers/where-we-work/' },
    inputs: ['Silicon wafers and fabrication equipment'], outputs: ['Specialty foundry wafers'],
    sites: [
      ['gf-malta', 'GlobalFoundries Fab 8', 'Malta, New York, United States', 'north-america', [-73.78, 42.97], 'GlobalFoundries identifies Malta as one of its major manufacturing locations.', '300 mm fab'],
      ['gf-vermont', 'GlobalFoundries Burlington Area', 'Essex Junction, Vermont, United States', 'north-america', [-73.11, 44.49], 'GlobalFoundries lists its Vermont semiconductor manufacturing operations.'],
      ['gf-dresden', 'GlobalFoundries Dresden', 'Dresden, Germany', 'europe', [13.72, 51.13], 'GlobalFoundries operates a semiconductor manufacturing site in Dresden.'],
      ['gf-singapore', 'GlobalFoundries Singapore', 'Singapore', 'east-asia', [103.79, 1.44], 'GlobalFoundries lists Singapore as a major semiconductor manufacturing location.'],
    ],
  },
  {
    company: 'Intel', layer: 'foundry', kind: 'Wafer fab campus',
    source: { label: 'Intel manufacturing fab locations', url: 'https://www.intel.com/content/www/us/en/support/articles/000089875/programs/intel-corporation.html' },
    inputs: ['Wafer substrates, process equipment and utilities'], outputs: ['Fabricated semiconductor wafers'],
    sites: [
      ['intel-oregon', 'Intel Hillsboro', 'Hillsboro, Oregon, United States', 'north-america', [-122.93, 45.54], 'Intel lists Hillsboro in its domestic wafer fabrication network.'],
      ['intel-chandler', 'Intel Chandler', 'Chandler, Arizona, United States', 'north-america', [-111.93, 33.25], 'Intel lists Chandler in its domestic wafer fabrication network.'],
      ['intel-leixlip', 'Intel Leixlip', 'Leixlip, Ireland', 'europe', [-6.51, 53.37], 'Intel lists Leixlip in its wafer fabrication network.'],
      ['intel-kiryat-gat', 'Intel Kiryat Gat', 'Kiryat Gat, Israel', 'middle-east', [34.79, 31.6], 'Intel lists Kiryat Gat in its wafer fabrication network.'],
    ],
  },
  {
    company: 'Micron Technology', layer: 'memory', kind: 'Memory production location',
    source: { label: 'Micron annual report · manufacturing properties', url: 'https://investors.micron.com/static-files/c77da8fc-f61f-4fd1-b064-0ca691a07445' },
    inputs: ['Silicon wafers and memory fabrication equipment'], outputs: ['Memory or storage components'],
    sites: [
      ['micron-hiroshima', 'Micron Hiroshima', 'Higashihiroshima, Japan', 'east-asia', [132.72, 34.42], 'Micron identifies Hiroshima as a wafer fabrication location.'],
      ['micron-taichung', 'Micron Taichung', 'Taichung, Taiwan', 'east-asia', [120.62, 24.26], 'Micron identifies Taichung among its Taiwan manufacturing properties.'],
      ['micron-taoyuan', 'Micron Taoyuan', 'Taoyuan, Taiwan', 'east-asia', [121.26, 24.98], 'Micron identifies Taoyuan among its Taiwan manufacturing properties.'],
      ['micron-manassas', 'Micron Manassas', 'Manassas, Virginia, United States', 'north-america', [-77.47, 38.74], 'Micron identifies Manassas among its U.S. wafer fabrication locations.'],
      ['micron-singapore', 'Micron Singapore', 'Singapore', 'east-asia', [103.79, 1.42], 'Micron lists Singapore among its production properties, including wafer fabrication.'],
    ],
  },
  {
    company: 'Samsung Electronics', layer: 'memory', kind: 'Semiconductor manufacturing site',
    source: { label: 'Samsung Semiconductor global network', url: 'https://semiconductor.samsung.com/about-us/global-network/' },
    inputs: ['Silicon wafers and semiconductor process equipment'], outputs: ['Semiconductor wafers or devices'],
    sites: [
      ['samsung-hwaseong', 'Samsung Hwaseong', 'Hwaseong, South Korea', 'east-asia', [127.06, 37.22], 'Samsung identifies Hwaseong in its semiconductor network. This marker covers a multi-process campus.'],
      ['samsung-giheung', 'Samsung Giheung', 'Yongin, South Korea', 'east-asia', [127.09, 37.23], 'Samsung identifies Giheung in its semiconductor network.'],
      ['samsung-xian', "Samsung Xi’an", "Xi’an, China", 'east-asia', [108.81, 34.17], 'Samsung lists its China semiconductor operation in Xi’an.', 'Memory manufacturing'],
    ],
  },
  {
    company: 'Samsung Electronics', layer: 'foundry', kind: 'Logic foundry',
    source: { label: 'Samsung Semiconductor global network', url: 'https://semiconductor.samsung.com/about-us/global-network/' },
    inputs: ['Silicon wafers and fabrication equipment'], outputs: ['Processed logic wafers'],
    sites: [
      ['samsung-austin', 'Samsung Austin Semiconductor', 'Austin, Texas, United States', 'north-america', [-97.67, 30.38], 'Samsung lists its Austin semiconductor operation in the foundry network.'],
      ['samsung-taylor', 'Samsung Taylor', 'Taylor, Texas, United States', 'north-america', [-97.42, 30.54], 'Samsung lists the Taylor site in its U.S. semiconductor footprint.', undefined, 'Expansion site'],
    ],
  },
  {
    company: 'SK hynix', layer: 'memory', kind: 'Memory fab project',
    source: { label: 'SK hynix · fab facility investments', url: 'https://news.skhynix.com/en/fab-facility-investment-2026/' },
    inputs: ['Planned wafer fabrication equipment and utilities'], outputs: ['Expected memory chips'],
    sites: [
      ['sk-yongin', 'SK hynix Yongin Y2', 'Yongin, South Korea', 'east-asia', [127.28, 37.17], 'SK hynix announced investment in a new Yongin fab to expand DRAM production capacity.', 'DRAM', 'Investment announced'],
      ['sk-m17', 'SK hynix Cheongju M17', 'Cheongju, South Korea', 'east-asia', [127.45, 36.62], 'SK hynix announced investment in M17 for NAND capacity. The pin is at city precision.', 'NAND', 'Investment announced'],
    ],
  },
  {
    company: 'Amkor', layer: 'packaging', kind: 'Packaging and test location',
    source: { label: 'Amkor operating locations', url: 'https://amkor.com/contact-us/' },
    inputs: ['Fabricated dies and packaging materials'], outputs: ['Packaged and tested devices'],
    sites: [
      ['amkor-incheon', 'Amkor Incheon', 'Incheon, South Korea', 'east-asia', [126.64, 37.39], 'Amkor lists its Incheon semiconductor packaging operation.'],
      ['amkor-ph', 'Amkor Philippines', 'Muntinlupa, Philippines', 'east-asia', [121.04, 14.41], 'Amkor lists its Muntinlupa operation in its Philippine network.'],
      ['amkor-bacninh', 'Amkor Bắc Ninh', 'Bắc Ninh, Vietnam', 'east-asia', [106.08, 21.16], 'Amkor lists its Vietnam site in Bắc Ninh.'],
      ['amkor-portugal', 'Amkor Vila do Conde', 'Vila do Conde, Portugal', 'europe', [-8.73, 41.35], 'Amkor lists Vila do Conde in its packaging operations.'],
    ],
  },
  {
    company: 'ASE', layer: 'packaging', kind: 'Assembly and test operation',
    source: { label: 'ASE manufacturing network', url: 'https://ase.aseglobal.com/about-ase/manufacturing-facilities/' },
    inputs: ['Semiconductor dies and packaging materials'], outputs: ['Assembled and tested semiconductors'],
    sites: [
      ['ase-chungli', 'ASE Chungli', 'Zhongli, Taiwan', 'east-asia', [121.23, 24.96], 'ASE lists its Chungli operation in the manufacturing network.'],
      ['ase-penang', 'ASE Penang', 'Penang, Malaysia', 'east-asia', [100.28, 5.32], 'ASE lists its Penang packaging and test operations.'],
    ],
  },
  {
    company: 'Google Cloud', layer: 'compute', kind: 'Data center campus area',
    source: { label: 'Google Data Centers · locations', url: 'https://www.datacenters.google/discover-more/faq/' },
    inputs: ['Servers, electricity, cooling and networking'], outputs: ['Computing and data services'],
    sites: [
      ['google-changhua', 'Google Changhua County', 'Changhua County, Taiwan', 'east-asia', [120.45, 24.12], 'Google identifies Changhua County as a data center location.'],
      ['google-belgium', 'Google Saint-Ghislain', 'Saint-Ghislain, Belgium', 'europe', [3.82, 50.46], 'Google identifies Saint-Ghislain as a data center location.'],
      ['google-chile', 'Google Quilicura', 'Quilicura, Chile', 'south-america', [-70.74, -33.35], 'Google lists Quilicura in its data center footprint.'],
      ['google-iowa', 'Google Council Bluffs', 'Council Bluffs, Iowa, United States', 'north-america', [-95.84, 41.25], 'Google lists Council Bluffs in its data center footprint.'],
    ],
  },
  {
    company: 'Meta', layer: 'compute', kind: 'AI data center buildout',
    source: { label: 'Meta · Richland Parish data center', url: 'https://datacenters.atmeta.com/richland-parish-data-center/' },
    inputs: ['Planned AI servers, power and cooling infrastructure'], outputs: ['Planned training compute capacity'],
    sites: [['meta-hyperion', 'Meta Hyperion', 'Richland Parish, Louisiana, United States', 'north-america', [-91.75, 32.47], 'Meta identifies Richland Parish as the location of its Hyperion AI training cluster. The site’s 5 GW figure is an announced buildout target.', 'Planned 5 GW compute campus', 'Expansion announced']],
  },
  {
    company: 'Shin-Etsu Chemical', layer: 'materials', kind: 'Silicon wafers and electronic materials',
    source: { label: 'Shin-Etsu · semiconductor silicon business', url: 'https://www.shinetsu.co.jp/en/products/semiconductor_silicon/' },
    inputs: ['High-purity polysilicon and precision crystal growth'], outputs: ['Silicon wafers, photoresists and process materials'],
    sites: [
      ['shinetsu-shirakawa', 'Shin-Etsu Shirakawa', 'Shirakawa, Fukushima, Japan', 'east-asia', [140.20, 37.13], 'Shin-Etsu identifies Shirakawa as a base for semiconductor silicon manufacturing.', '300 mm silicon wafers'],
      ['shinetsu-naoetsu', 'Shin-Etsu Naoetsu', 'Joetsu, Niigata, Japan', 'east-asia', [138.20, 37.17], 'Shin-Etsu lists Naoetsu among its electronics-materials manufacturing locations.', 'Photoresists and process materials'],
      ['shinetsu-takefu', 'Shin-Etsu Takefu', 'Echizen, Fukui, Japan', 'east-asia', [136.17, 35.90], 'Shin-Etsu lists Takefu among its semiconductor-materials plants.', 'Photoresists and synthetic quartz'],
    ],
  },
  {
    company: 'SUMCO', layer: 'materials', kind: 'Silicon wafer manufacturing',
    source: { label: 'SUMCO · manufacturing network', url: 'https://www.sumcosi.com/english/company/network.html' },
    inputs: ['Polysilicon feedstock and crystal-growth equipment'], outputs: ['Polished and epitaxial silicon wafers'],
    sites: [['sumco-yonezawa', 'SUMCO Yonezawa', 'Yonezawa, Yamagata, Japan', 'east-asia', [140.12, 37.91], 'SUMCO lists Yonezawa among its silicon-wafer manufacturing sites.', '300 mm silicon wafers']],
  },
  {
    company: 'GlobalWafers', layer: 'materials', kind: 'Silicon wafer manufacturing',
    source: { label: 'GlobalWafers · global sites', url: 'https://www.gwafers.com/en/global-sites/' },
    inputs: ['Polysilicon feedstock and crystal-growth equipment'], outputs: ['Silicon wafers'],
    sites: [
      ['globalwafers-hsinchu', 'GlobalWafers Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.81], 'GlobalWafers lists Hsinchu among its wafer manufacturing sites.', '300 mm silicon wafers'],
      ['globalwafers-sherman', 'GlobalWafers Sherman', 'Sherman, Texas, United States', 'north-america', [-96.61, 33.64], 'GlobalWafers is expanding U.S. wafer capacity in Sherman, Texas, supported by the CHIPS program.', '300 mm silicon wafers', 'Expansion'],
    ],
  },
  {
    company: 'Siltronic', layer: 'materials', kind: 'Silicon wafer manufacturing',
    source: { label: 'Siltronic · locations', url: 'https://www.siltronic.com/en/company/locations.html' },
    inputs: ['Polysilicon feedstock and crystal-growth equipment'], outputs: ['Silicon wafers'],
    sites: [
      ['siltronic-freiberg', 'Siltronic Freiberg', 'Freiberg, Germany', 'europe', [13.34, 50.92], 'Siltronic identifies Freiberg as its largest wafer production site.', '300 mm silicon wafers'],
      ['siltronic-singapore', 'Siltronic Singapore', 'Singapore', 'east-asia', [103.74, 1.44], 'Siltronic operates a wafer fab in Singapore.', '300 mm silicon wafers'],
      ['siltronic-portland', 'Siltronic Portland', 'Portland, Oregon, United States', 'north-america', [-122.86, 45.45], 'Siltronic operates a wafer facility in Portland.', '200 mm and 300 mm wafers'],
    ],
  },
  {
    company: 'JSR', layer: 'materials', kind: 'Photoresist and electronic materials',
    source: { label: 'JSR · global network', url: 'https://www.jsr.co.jp/jsr_e/company/network.shtml' },
    inputs: ['Specialty polymers and precision chemicals'], outputs: ['Photoresists and semiconductor materials'],
    sites: [
      ['jsr-yokkaichi', 'JSR Yokkaichi', 'Yokkaichi, Mie, Japan', 'east-asia', [136.62, 34.97], 'JSR identifies Yokkaichi among its semiconductor-materials plants.', 'EUV and ArF photoresists'],
      ['jsr-tsukuba', 'JSR Tsukuba', 'Tsukuba, Ibaraki, Japan', 'east-asia', [140.10, 36.03], 'JSR lists Tsukuba in its electronic-materials network.'],
    ],
  },
  {
    company: 'Tokyo Ohka Kogyo', layer: 'materials', kind: 'Photoresist manufacturing',
    source: { label: 'Tokyo Ohka Kogyo · network', url: 'https://www.tok.co.jp/eng/company/network.html' },
    inputs: ['Specialty polymers, solvents and precision chemicals'], outputs: ['Photoresists and process chemicals'],
    sites: [
      ['tok-kawasaki', 'TOK Kawasaki', 'Kawasaki, Kanagawa, Japan', 'east-asia', [139.70, 35.53], 'TOK lists Kawasaki among its photoresist production sites.', 'EUV and ArF photoresists'],
      ['tok-sagami', 'TOK Sagami', 'Sagamihara, Kanagawa, Japan', 'east-asia', [139.37, 35.57], 'TOK lists Sagami among its manufacturing sites.'],
    ],
  },
  {
    company: 'Entegris', layer: 'materials', kind: 'Filtration, contamination control and materials',
    source: { label: 'Entegris · global locations', url: 'https://www.entegris.com/en/home/about-us/locations.html' },
    inputs: ['Polymers, membranes and high-purity chemistries'], outputs: ['Filtration, purification and materials-handling products'],
    sites: [
      ['entegris-billerica', 'Entegris Billerica', 'Billerica, Massachusetts, United States', 'north-america', [-71.27, 42.56], 'Entegris identifies Billerica as a major materials and filtration site.', 'Contamination control'],
      ['entegris-kulim', 'Entegris Kulim', 'Kulim, Malaysia', 'east-asia', [100.56, 5.36], 'Entegris operates a manufacturing site in Kulim.', 'Advanced materials'],
      ['entegris-hsinchu', 'Entegris Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.80], 'Entegris supports wafer-fab customers from Hsinchu.', 'Materials and filtration'],
    ],
  },
  {
    company: 'Applied Materials', layer: 'equipment', kind: 'Wafer fabrication equipment',
    source: { label: 'Applied Materials · contact and locations', url: 'https://www.appliedmaterials.com/us/en/company/about/contact.html' },
    inputs: ['Precision components, vacuum systems, optics and software'], outputs: ['Deposition, etch, ion implantation and process equipment'],
    sites: [
      ['amat-santa-clara', 'Applied Materials Santa Clara', 'Santa Clara, California, United States', 'north-america', [-121.98, 37.39], 'Applied Materials is headquartered and manufactures in Santa Clara.', 'Deposition and process equipment'],
      ['amat-austin', 'Applied Materials Austin', 'Austin, Texas, United States', 'north-america', [-97.67, 30.29], 'Applied Materials operates a major manufacturing and R&D site in Austin.'],
      ['amat-singapore', 'Applied Materials Singapore', 'Singapore', 'east-asia', [103.79, 1.33], 'Applied Materials operates a regional manufacturing and support hub in Singapore.'],
    ],
  },
  {
    company: 'Lam Research', layer: 'equipment', kind: 'Wafer fabrication equipment',
    source: { label: 'Lam Research · contact and locations', url: 'https://www.lamresearch.com/company/contact/' },
    inputs: ['Precision components, vacuum systems, plasmas and software'], outputs: ['Etch, deposition and wafer-cleaning equipment'],
    sites: [
      ['lam-fremont', 'Lam Research Fremont', 'Fremont, California, United States', 'north-america', [-121.96, 37.54], 'Lam Research lists Fremont in its manufacturing and engineering footprint.', 'Etch and deposition'],
      ['lam-tualatin', 'Lam Research Tualatin', 'Tualatin, Oregon, United States', 'north-america', [-122.76, 45.38], 'Lam Research operates a major manufacturing site in Tualatin.'],
      ['lam-seoul', 'Lam Research Korea', 'Seoul, South Korea', 'east-asia', [127.00, 37.50], 'Lam Research supports Korean fabs from its Seoul-area operations.'],
    ],
  },
  {
    company: 'KLA', layer: 'equipment', kind: 'Process control and metrology',
    source: { label: 'KLA · contact and locations', url: 'https://www.kla.com/company/contact' },
    inputs: ['Optics, lasers, electron beams and precision stages'], outputs: ['Inspection, metrology and process-control systems'],
    sites: [
      ['kla-milpitas', 'KLA Milpitas', 'Milpitas, California, United States', 'north-america', [-121.90, 37.43], 'KLA is headquartered and manufactures process-control systems in Milpitas.', 'Inspection and metrology'],
      ['kla-ann-arbor', 'KLA Ann Arbor', 'Ann Arbor, Michigan, United States', 'north-america', [-83.74, 42.28], 'KLA operates a research and manufacturing site in Ann Arbor.'],
    ],
  },
  {
    company: 'Tokyo Electron', layer: 'equipment', kind: 'Wafer fabrication equipment',
    source: { label: 'Tokyo Electron · global network', url: 'https://www.tel.com/about/group/network/' },
    inputs: ['Precision components, vacuum systems, chemistries and software'], outputs: ['Coater/developer, etch, deposition and cleaning equipment'],
    sites: [
      ['tel-tokyo', 'Tokyo Electron Tokyo', 'Tokyo, Japan', 'east-asia', [139.74, 35.67], 'Tokyo Electron lists its Tokyo headquarters and manufacturing operations.', 'Coater/developer and etch'],
      ['tel-sagamihara', 'Tokyo Electron Sagamihara', 'Sagamihara, Kanagawa, Japan', 'east-asia', [139.37, 35.57], 'Tokyo Electron operates a development and manufacturing site in Sagamihara.'],
      ['tel-kumamoto', 'Tokyo Electron Kumamoto', 'Kumamoto, Japan', 'east-asia', [130.70, 32.80], 'Tokyo Electron supports the Kyushu semiconductor cluster from Kumamoto.'],
    ],
  },
  {
    company: 'ASM International', layer: 'equipment', kind: 'Deposition equipment',
    source: { label: 'ASM International · contact', url: 'https://www.asm.com/contact' },
    inputs: ['Precision components, precursors and vacuum systems'], outputs: ['Atomic layer deposition and epitaxy equipment'],
    sites: [
      ['asm-almere', 'ASM International Almere', 'Almere, Netherlands', 'europe', [5.22, 52.36], 'ASM International is headquartered and manufactures in Almere.', 'ALD and epitaxy'],
      ['asm-singapore', 'ASM International Singapore', 'Singapore', 'east-asia', [103.79, 1.33], 'ASM International operates a manufacturing and support site in Singapore.'],
    ],
  },
  {
    company: 'BE Semiconductor', layer: 'equipment', kind: 'Advanced packaging equipment',
    source: { label: 'BE Semiconductor · contact', url: 'https://www.besi.com/contact/' },
    inputs: ['Precision motion, optics and thermal systems'], outputs: ['Die attach, hybrid bonding and packaging equipment'],
    sites: [['besi-duizel', 'BE Semiconductor Duizel', 'Duizel, Netherlands', 'europe', [5.30, 51.37], 'BE Semiconductor is headquartered and manufactures in Duizel.', 'Hybrid bonding']],
  },
  {
    company: 'Onto Innovation', layer: 'equipment', kind: 'Inspection and metrology',
    source: { label: 'Onto Innovation · contact', url: 'https://ontoinnovation.com/company/contact/' },
    inputs: ['Optics, sensors and precision stages'], outputs: ['Inspection, metrology and process-control systems'],
    sites: [['onto-wilmington', 'Onto Innovation Wilmington', 'Wilmington, Massachusetts, United States', 'north-america', [-71.17, 42.55], 'Onto Innovation is headquartered in Wilmington.', 'Advanced packaging metrology']],
  },
  {
    company: 'Nikon', layer: 'equipment', kind: 'Lithography equipment',
    source: { label: 'Nikon · company network', url: 'https://www.nikon.com/company/contact/' },
    inputs: ['Precision optics, lasers, stages and software'], outputs: ['DUV lithography and inspection systems'],
    sites: [['nikon-kumagaya', 'Nikon Kumagaya', 'Kumagaya, Saitama, Japan', 'east-asia', [139.39, 36.15], 'Nikon manufactures lithography systems in Kumagaya.', 'DUV lithography']],
  },
  {
    company: 'Canon', layer: 'equipment', kind: 'Lithography and nano-imprint equipment',
    source: { label: 'Canon · global network', url: 'https://global.canon/en/profile/network.html' },
    inputs: ['Precision optics, stages and software'], outputs: ['Lithography and nano-imprint systems'],
    sites: [['canon-utsunomiya', 'Canon Utsunomiya', 'Utsunomiya, Tochigi, Japan', 'east-asia', [139.88, 36.56], 'Canon lists Utsunomiya among its semiconductor-lithography manufacturing sites.', 'DUV and nano-imprint']],
  },
  {
    company: 'TRUMPF', layer: 'equipment', kind: 'EUV laser sources',
    source: { label: 'TRUMPF · company contact', url: 'https://www.trumpf.com/en_INT/company/contact/' },
    inputs: ['Precision optics, resonators and power electronics'], outputs: ['CO2 laser amplifiers and EUV drive lasers'],
    sites: [['trumpf-ditzingen', 'TRUMPF Ditzingen', 'Ditzingen, Germany', 'europe', [9.07, 48.83], 'TRUMPF supplies laser technology used in ASML EUV systems.', 'EUV drive laser']],
  },
  {
    company: 'VDL ETG', layer: 'equipment', kind: 'Lithography modules and mechatronics',
    source: { label: 'VDL ETG · company profile', url: 'https://www.vdlgroep.com/en/companies/vdl-etz' },
    inputs: ['Precision machining, mechatronics and cleanroom assembly'], outputs: ['Lithography modules and precision subsystems'],
    sites: [['vdl-eindhoven', 'VDL ETG Eindhoven', 'Eindhoven, Netherlands', 'europe', [5.47, 51.44], 'VDL ETG builds precision modules for semiconductor-equipment makers.', 'Lithography modules']],
  },
  {
    company: 'Neways', layer: 'equipment', kind: 'Electronics and module manufacturing',
    source: { label: 'Neways · contact', url: 'https://www.neways.com/contact' },
    inputs: ['Electronic components, cables and precision assemblies'], outputs: ['Electronic modules and subsystems'],
    sites: [['neways-son', 'Neways Son', 'Son, Netherlands', 'europe', [5.48, 51.51], 'Neways lists Son among its electronics-manufacturing sites.', 'Semiconductor equipment modules']],
  },
  {
    company: 'ASML', layer: 'equipment', kind: 'Lithography engineering and support',
    source: { label: 'ASML · global locations', url: 'https://www.asml.com/en/company/about-asml/locations' },
    inputs: ['Precision optics, mechatronics, lasers and software'], outputs: ['Lithography engineering and customer support'],
    sites: [['asml-linkou', 'ASML Linkou', 'Linkou, Taiwan', 'east-asia', [121.37, 25.08], 'ASML operates a major engineering and support site in Linkou.', 'Lithography support']],
  },
  {
    company: 'UMC', layer: 'foundry', kind: 'Logic and specialty foundry',
    source: { label: 'UMC · global fabs', url: 'https://www.umc.com/en/About/global_fabs' },
    inputs: ['Silicon wafers, process tools and materials'], outputs: ['Foundry wafers'],
    sites: [
      ['umc-hsinchu', 'UMC Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.80], 'UMC lists Hsinchu among its wafer-fab locations.', '300 mm and 200 mm'],
      ['umc-tainan', 'UMC Tainan', 'Tainan, Taiwan', 'east-asia', [120.27, 23.10], 'UMC operates 300 mm fabs in Tainan.', '300 mm'],
      ['umc-singapore', 'UMC Singapore', 'Singapore', 'east-asia', [103.75, 1.44], 'UMC operates a foundry in Singapore.', '300 mm'],
    ],
  },
  {
    company: 'Powerchip', layer: 'foundry', kind: 'Specialty foundry',
    source: { label: 'Powerchip · global fabs', url: 'https://www.powerchip.com/en/about/global_fabs' },
    inputs: ['Silicon wafers and process tools'], outputs: ['Specialty foundry wafers'],
    sites: [
      ['powerchip-hsinchu', 'Powerchip Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.80], 'Powerchip lists Hsinchu among its manufacturing sites.'],
      ['powerchip-miaoli', 'Powerchip Miaoli', 'Miaoli, Taiwan', 'east-asia', [120.90, 24.56], 'Powerchip operates a 300 mm fab in Miaoli.', '300 mm'],
    ],
  },
  {
    company: 'Tower Semiconductor', layer: 'foundry', kind: 'Specialty foundry',
    source: { label: 'Tower Semiconductor · contact and fabs', url: 'https://towersemi.com/contact/' },
    inputs: ['Silicon wafers and specialty process tools'], outputs: ['Analog and specialty foundry wafers'],
    sites: [
      ['tower-migdal', 'Tower Migdal Haemek', 'Migdal HaEmek, Israel', 'middle-east', [35.24, 32.67], 'Tower Semiconductor operates a wafer fab in Migdal HaEmek.', '200 mm specialty'],
      ['tower-newport', 'Tower Newport Beach', 'Newport Beach, California, United States', 'north-america', [-117.93, 33.62], 'Tower Semiconductor operates a specialty fab in Newport Beach.'],
    ],
  },
  {
    company: 'Hua Hong Semiconductor', layer: 'foundry', kind: 'Specialty foundry',
    source: { label: 'Hua Hong · company profile', url: 'https://www.huahonggrace.com/' },
    inputs: ['Silicon wafers and process tools'], outputs: ['Specialty foundry wafers'],
    sites: [
      ['huahong-shanghai', 'Hua Hong Shanghai', 'Shanghai, China', 'east-asia', [121.50, 31.20], 'Hua Hong operates specialty fabs in Shanghai.', '200 mm and 300 mm'],
      ['huahong-wuxi', 'Hua Hong Wuxi', 'Wuxi, China', 'east-asia', [120.30, 31.50], 'Hua Hong operates a 300 mm specialty fab in Wuxi.', '300 mm'],
    ],
  },
  {
    company: 'CXMT', layer: 'memory', kind: 'DRAM manufacturing',
    source: { label: 'CXMT · company profile', url: 'https://www.cxmt.com/' },
    inputs: ['Silicon wafers, DRAM process tools and materials'], outputs: ['DRAM and HBM development'],
    sites: [['cxmt-hefei', 'CXMT Hefei', 'Hefei, Anhui, China', 'east-asia', [117.28, 31.86], 'CXMT operates its DRAM manufacturing base in Hefei.', 'DRAM and HBM3E development', 'HBM3E limited production reported']],
  },
  {
    company: 'YMTC', layer: 'memory', kind: 'NAND manufacturing',
    source: { label: 'YMTC · company profile', url: 'https://www.ymtc.com/' },
    inputs: ['Silicon wafers and NAND process tools'], outputs: ['NAND flash'],
    sites: [['ymtc-wuhan', 'YMTC Wuhan', 'Wuhan, Hubei, China', 'east-asia', [114.30, 30.50], 'YMTC operates its NAND manufacturing base in Wuhan.', '3D NAND']],
  },
  {
    company: 'Rapidus', layer: 'foundry', kind: 'Advanced logic foundry project',
    source: { label: 'Rapidus · company profile', url: 'https://rapidus.jp/en/' },
    inputs: ['EUV lithography, wafers and process tools'], outputs: ['Planned 2 nm logic wafers'],
    sites: [['rapidus-chitose', 'Rapidus Chitose', 'Chitose, Hokkaido, Japan', 'east-asia', [141.65, 42.82], 'Rapidus is building a 2 nm logic fab in Chitose with a 2027 mass-production target.', '2 nm', 'Pilot line']],
  },
  {
    company: 'Intel', layer: 'foundry', kind: 'Wafer fab expansion',
    source: { label: 'Intel · Ohio fab investment', url: 'https://www.intel.com/content/www/us/en/newsroom/news/intel-ohio.html' },
    inputs: ['Wafer fabrication equipment and utilities'], outputs: ['Planned advanced logic wafers'],
    sites: [['intel-new-albany', 'Intel New Albany', 'New Albany, Ohio, United States', 'north-america', [-82.75, 40.08], 'Intel is building a leading-edge logic fab campus in New Albany.', 'Advanced logic', 'Construction']],
  },
  {
    company: 'Micron Technology', layer: 'memory', kind: 'Memory fab expansion',
    source: { label: 'Micron · U.S. manufacturing investment', url: 'https://investors.micron.com/news-releases' },
    inputs: ['Silicon wafers, EUV tools and memory process equipment'], outputs: ['DRAM and HBM'],
    sites: [
      ['micron-boise', 'Micron Boise', 'Boise, Idaho, United States', 'north-america', [-116.20, 43.60], 'Micron is expanding its Boise headquarters with a new DRAM fab.', 'DRAM', 'Construction'],
      ['micron-clay', 'Micron Clay', 'Clay, New York, United States', 'north-america', [-76.17, 43.19], 'Micron plans a multi-fab DRAM megafab campus in Clay, New York.', 'DRAM', 'Phased construction'],
    ],
  },
  {
    company: 'Infineon', layer: 'foundry', kind: 'Power and specialty semiconductor fab',
    source: { label: 'Infineon · locations', url: 'https://www.infineon.com/cms/en/about-infineon/company/locations/' },
    inputs: ['Silicon wafers and specialty process tools'], outputs: ['Power, analog and microcontroller chips'],
    sites: [['infineon-dresden', 'Infineon Dresden', 'Dresden, Germany', 'europe', [13.74, 51.13], 'Infineon operates a major power-semiconductor fab in Dresden.', 'Power semiconductors']],
  },
  {
    company: 'Bosch', layer: 'foundry', kind: 'Automotive and power semiconductor fab',
    source: { label: 'Bosch · semiconductor locations', url: 'https://www.bosch-semiconductors.com/about-us/locations/' },
    inputs: ['Silicon wafers and specialty process tools'], outputs: ['Power and automotive semiconductors'],
    sites: [['bosch-dresden', 'Bosch Dresden', 'Dresden, Germany', 'europe', [13.74, 51.13], 'Bosch operates a 300 mm power-semiconductor fab in Dresden.', '300 mm power']],
  },
  {
    company: 'NXP Semiconductors', layer: 'foundry', kind: 'Specialty semiconductor fab',
    source: { label: 'NXP · worldwide locations', url: 'https://www.nxp.com/company/about-nxp/worldwide-locations:WORLDWIDE-LOCATIONS' },
    inputs: ['Silicon wafers and specialty process tools'], outputs: ['Automotive and industrial chips'],
    sites: [['nxp-nijmegen', 'NXP Nijmegen', 'Nijmegen, Netherlands', 'europe', [5.86, 51.84], 'NXP operates a specialty semiconductor fab in Nijmegen.', '200 mm specialty']],
  },
  {
    company: 'STMicroelectronics', layer: 'foundry', kind: 'Specialty semiconductor fab',
    source: { label: 'STMicroelectronics · locations', url: 'https://www.st.com/content/st_com/en/about/company/locations.html' },
    inputs: ['Silicon wafers and specialty process tools'], outputs: ['Analog, power and microcontroller chips'],
    sites: [['st-crolles', 'STMicroelectronics Crolles', 'Crolles, France', 'europe', [5.89, 45.27], 'STMicroelectronics operates a 300 mm specialty fab in Crolles.', '300 mm']],
  },
  {
    company: 'ASE', layer: 'packaging', kind: 'Assembly and test',
    source: { label: 'ASE · manufacturing network', url: 'https://ase.aseglobal.com/about-ase/manufacturing-facilities/' },
    inputs: ['Semiconductor dies and packaging materials'], outputs: ['Assembled and tested semiconductors'],
    sites: [
      ['ase-tainan', 'ASE Tainan', 'Tainan, Taiwan', 'east-asia', [120.25, 23.00], 'ASE lists Tainan among its assembly and test operations.'],
      ['ase-shanghai', 'ASE Shanghai', 'Shanghai, China', 'east-asia', [121.50, 31.20], 'ASE lists Shanghai among its packaging operations.'],
    ],
  },
  {
    company: 'Siliconware Precision Industries', layer: 'packaging', kind: 'Advanced packaging and test',
    source: { label: 'SPIL · company profile', url: 'https://www.spil.com.tw/eng/about/global_network.aspx' },
    inputs: ['Semiconductor dies and packaging materials'], outputs: ['Packaged and tested devices'],
    sites: [['spil-taichung', 'SPIL Taichung', 'Taichung, Taiwan', 'east-asia', [120.62, 24.25], 'SPIL operates advanced packaging and test facilities in Taichung.', 'Advanced packaging']],
  },
  {
    company: 'King Yuan Electronics', layer: 'packaging', kind: 'Semiconductor testing',
    source: { label: 'KYEC · company profile', url: 'https://www.kyec.com.tw/en/global' },
    inputs: ['Semiconductor dies and wafers'], outputs: ['Tested semiconductors'],
    sites: [['kyec-zhunan', 'KYEC Zhunan', 'Zhunan, Miaoli County, Taiwan', 'east-asia', [120.90, 24.70], 'KYEC operates wafer and final-test facilities in Zhunan.', 'Wafer and final test']],
  },
  {
    company: 'Powertech Technology', layer: 'packaging', kind: 'Assembly and test',
    source: { label: 'Powertech · global operations', url: 'https://www.ptc.com.tw/en/global' },
    inputs: ['Semiconductor dies and packaging materials'], outputs: ['Packaged and tested devices'],
    sites: [['powertech-taichung', 'Powertech Taichung', 'Taichung, Taiwan', 'east-asia', [120.68, 24.15], 'Powertech operates assembly and test facilities in Taichung.']],
  },
  {
    company: 'JCET', layer: 'packaging', kind: 'Assembly and test',
    source: { label: 'JCET · global network', url: 'https://www.jcetglobal.com/en/global-network' },
    inputs: ['Semiconductor dies and packaging materials'], outputs: ['Packaged and tested devices'],
    sites: [
      ['jcet-jiangyin', 'JCET Jiangyin', 'Jiangyin, Jiangsu, China', 'east-asia', [120.28, 31.91], 'JCET lists Jiangyin among its packaging and test operations.'],
      ['jcet-shanghai', 'JCET Shanghai', 'Shanghai, China', 'east-asia', [121.50, 31.20], 'JCET lists Shanghai among its packaging and test operations.'],
    ],
  },
  {
    company: 'Tongfu Microelectronics', layer: 'packaging', kind: 'Assembly and test',
    source: { label: 'Tongfu · company profile', url: 'https://www.tfme.com/en/global' },
    inputs: ['Semiconductor dies and packaging materials'], outputs: ['Packaged and tested devices'],
    sites: [['tongfu-nantong', 'Tongfu Nantong', 'Nantong, Jiangsu, China', 'east-asia', [120.86, 31.98], 'Tongfu operates packaging and test facilities in Nantong.']],
  },
  {
    company: 'Unimicron', layer: 'packaging', kind: 'IC substrates and PCB',
    source: { label: 'Unimicron · global sites', url: 'https://www.unimicron.com/en/global-sites' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['ABF substrates and high-layer PCBs'],
    sites: [
      ['unimicron-hsinchu', 'Unimicron Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.80], 'Unimicron lists Hsinchu among its substrate and PCB manufacturing sites.', 'ABF substrates'],
      ['unimicron-guishan', 'Unimicron Guishan', 'Taoyuan, Taiwan', 'east-asia', [121.30, 25.00], 'Unimicron is expanding ABF substrate capacity in Taiwan.', 'ABF substrates', 'Expansion'],
    ],
  },
  {
    company: 'Nan Ya PCB', layer: 'packaging', kind: 'IC substrates',
    source: { label: 'Nan Ya PCB · global sites', url: 'https://www.nanyapcb.com/en/global' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['IC substrates and PCBs'],
    sites: [['nanya-pcb-taoyuan', 'Nan Ya PCB Taoyuan', 'Taoyuan, Taiwan', 'east-asia', [121.30, 25.00], 'Nan Ya PCB produces IC substrates in Taoyuan.', 'IC substrates']],
  },
  {
    company: 'Kinsus Interconnect Technology', layer: 'packaging', kind: 'IC substrates',
    source: { label: 'Kinsus · company profile', url: 'https://www.kinsus.com.tw/en/global' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['IC substrates'],
    sites: [['kinsus-taoyuan', 'Kinsus Taoyuan', 'Taoyuan, Taiwan', 'east-asia', [121.30, 25.00], 'Kinsus produces IC substrates in Taoyuan.', 'ABF substrates']],
  },
  {
    company: 'Ibiden', layer: 'packaging', kind: 'IC substrates',
    source: { label: 'Ibiden · global network', url: 'https://www.ibiden.com/company/network/' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['ABF substrates for high-performance chips'],
    sites: [
      ['ibiden-ogaki', 'Ibiden Ogaki', 'Ogaki, Gifu, Japan', 'east-asia', [136.61, 35.36], 'Ibiden lists Ogaki among its IC-substrate manufacturing sites.', 'ABF substrates'],
      ['ibiden-anpachi', 'Ibiden Anpachi', 'Anpachi, Gifu, Japan', 'east-asia', [136.65, 35.32], 'Ibiden is expanding substrate capacity at Anpachi.', 'ABF substrates', 'Expansion'],
    ],
  },
  {
    company: 'Shinko Electric Industries', layer: 'packaging', kind: 'IC substrates and packaging',
    source: { label: 'Shinko · company network', url: 'https://www.shinko.co.jp/english/company/network.html' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['IC substrates and package components'],
    sites: [['shinko-toyama', 'Shinko Toyama', 'Toyama, Japan', 'east-asia', [137.21, 36.70], 'Shinko lists Toyama among its substrate manufacturing sites.', 'IC substrates']],
  },
  {
    company: 'AT&S', layer: 'packaging', kind: 'IC substrates',
    source: { label: 'AT&S · locations', url: 'https://www.ats.net/en/company/locations/' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['IC substrates and PCBs'],
    sites: [['ats-leoben', 'AT&S Leoben', 'Leoben, Austria', 'europe', [15.09, 47.38], 'AT&S produces high-end IC substrates in Leoben.', 'IC substrates']],
  },
  {
    company: 'Samsung Electro-Mechanics', layer: 'packaging', kind: 'IC substrates',
    source: { label: 'Samsung Electro-Mechanics · NVIDIA partnership', url: 'https://samsungsem.com/global/newsroom/news/view.do?id=10614' },
    inputs: ['Resins, copper foil and precision patterning equipment'], outputs: ['ABF substrates and package components'],
    sites: [
      ['semco-sejong', 'SEMCO Sejong', 'Sejong, South Korea', 'east-asia', [127.29, 36.48], 'Samsung Electro-Mechanics is expanding dedicated ABF substrate lines in Sejong for NVIDIA.', 'ABF substrates', 'Co-invested expansion'],
      ['semco-busan', 'SEMCO Busan', 'Busan, South Korea', 'east-asia', [129.07, 35.18], 'Samsung Electro-Mechanics is expanding dedicated ABF substrate lines in Busan for NVIDIA.', 'ABF substrates', 'Co-invested expansion'],
    ],
  },
  {
    company: 'AMD', layer: 'accelerator', kind: 'Accelerator and CPU design',
    source: { label: 'AMD · corporate contact', url: 'https://www.amd.com/en/corporate/contact.html' },
    inputs: ['TSMC wafers, HBM and packaging'], outputs: ['Instinct GPUs, EPYC CPUs and adaptive computing'],
    sites: [['amd-santa-clara', 'AMD Santa Clara', 'Santa Clara, California, United States', 'north-america', [-121.97, 37.39], 'AMD is headquartered in Santa Clara and designs Instinct accelerators and EPYC processors.', 'MI450 and Helios']],
  },
  {
    company: 'Broadcom', layer: 'accelerator', kind: 'Custom AI accelerators and networking',
    source: { label: 'Broadcom · company contact', url: 'https://www.broadcom.com/company/contact' },
    inputs: ['TSMC wafers, HBM and advanced packaging'], outputs: ['Custom AI accelerators, switches and connectivity'],
    sites: [['broadcom-san-jose', 'Broadcom San Jose', 'San Jose, California, United States', 'north-america', [-121.89, 37.33], 'Broadcom designs custom AI accelerators and networking silicon from San Jose.', 'Custom XPUs and Tomahawk']],
  },
  {
    company: 'Marvell', layer: 'accelerator', kind: 'Custom silicon and networking',
    source: { label: 'Marvell · contact', url: 'https://www.marvell.com/company/contact.html' },
    inputs: ['TSMC wafers, HBM and packaging'], outputs: ['Custom AI silicon, optical DSPs and networking'],
    sites: [['marvell-santa-clara', 'Marvell Santa Clara', 'Santa Clara, California, United States', 'north-america', [-121.97, 37.39], 'Marvell designs custom AI silicon and data-center connectivity.', 'Custom XPUs and optical DSPs']],
  },
  {
    company: 'Alchip', layer: 'accelerator', kind: 'Custom ASIC design services',
    source: { label: 'Alchip · contact', url: 'https://www.alchip.com/en/contact' },
    inputs: ['Foundry wafers, HBM and packaging'], outputs: ['Custom AI ASICs'],
    sites: [['alchip-taipei', 'Alchip Taipei', 'Taipei, Taiwan', 'east-asia', [121.56, 25.04], 'Alchip provides custom ASIC design services for AI accelerators.', 'Custom ASICs']],
  },
  {
    company: 'MediaTek', layer: 'accelerator', kind: 'Custom silicon and connectivity',
    source: { label: 'MediaTek · global offices', url: 'https://www.mediatek.com/about/office' },
    inputs: ['Foundry wafers and advanced packaging'], outputs: ['Custom AI silicon, connectivity and SoCs'],
    sites: [['mediatek-hsinchu', 'MediaTek Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.80], 'MediaTek designs custom silicon and connectivity from Hsinchu.', 'Custom XPUs']],
  },
  {
    company: 'Google', layer: 'accelerator', kind: 'Custom TPU design',
    source: { label: 'Google Cloud · TPU', url: 'https://cloud.google.com/tpu' },
    inputs: ['TSMC wafers, HBM and advanced packaging'], outputs: ['Tensor Processing Units'],
    sites: [['google-tpu', 'Google TPU', 'Mountain View, California, United States', 'north-america', [-122.08, 37.39], 'Google designs TPUs and offers them through Google Cloud. The pin is a company reference.', 'TPU Ironwood']],
  },
  {
    company: 'Amazon', layer: 'accelerator', kind: 'Custom Trainium design',
    source: { label: 'AWS · Trainium', url: 'https://aws.amazon.com/ai/machine-learning/trainium/' },
    inputs: ['TSMC wafers, HBM and advanced packaging'], outputs: ['Trainium accelerators'],
    sites: [['aws-trainium', 'AWS Trainium', 'Seattle, Washington, United States', 'north-america', [-122.33, 47.60], 'AWS designs Trainium accelerators for its cloud. The pin is a company reference.', 'Trainium3']],
  },
  {
    company: 'Meta', layer: 'accelerator', kind: 'Custom MTIA design',
    source: { label: 'Meta · MTIA', url: 'https://ai.meta.com/blog/meta-mtia/' },
    inputs: ['Foundry wafers and packaging'], outputs: ['MTIA inference accelerators'],
    sites: [['meta-mtia', 'Meta MTIA', 'Menlo Park, California, United States', 'north-america', [-122.18, 37.45], 'Meta designs MTIA accelerators for its AI workloads. The pin is a company reference.', 'MTIA']],
  },
  {
    company: 'Microsoft', layer: 'accelerator', kind: 'Custom Maia design',
    source: { label: 'Microsoft Azure · Maia', url: 'https://azure.microsoft.com/en-us/blog/azure-maia-100/' },
    inputs: ['Foundry wafers and packaging'], outputs: ['Maia accelerators'],
    sites: [['microsoft-maia', 'Microsoft Maia', 'Redmond, Washington, United States', 'north-america', [-122.12, 47.67], 'Microsoft designs Maia accelerators for Azure. The pin is a company reference.', 'Maia 100']],
  },
  {
    company: 'Cerebras', layer: 'accelerator', kind: 'Wafer-scale AI systems',
    source: { label: 'Cerebras · contact', url: 'https://www.cerebras.ai/contact' },
    inputs: ['TSMC wafers and advanced packaging'], outputs: ['Wafer-scale AI systems'],
    sites: [['cerebras-sunnyvale', 'Cerebras Sunnyvale', 'Sunnyvale, California, United States', 'north-america', [-122.03, 37.37], 'Cerebras designs wafer-scale AI systems in Sunnyvale.', 'Wafer-scale engine']],
  },
  {
    company: 'Apple', layer: 'accelerator', kind: 'Chip design and end customer',
    source: { label: 'Apple · contact', url: 'https://www.apple.com/contact/' },
    inputs: ['TSMC wafers, memory and advanced packaging'], outputs: ['iPhone, iPad, Mac and Watch systems'],
    sites: [['apple-cupertino', 'Apple Cupertino', 'Cupertino, California, United States', 'north-america', [-122.03, 37.33], 'Apple designs its own silicon and is a major TSMC Arizona customer. The pin is a company reference.', 'A-series, M-series and Watch chips']],
  },
  {
    company: 'Huawei', layer: 'accelerator', kind: 'AI accelerators and systems',
    source: { label: 'Huawei · contact', url: 'https://www.huawei.com/en/contact-us' },
    inputs: ['Domestic logic wafers, HBM and packaging'], outputs: ['Ascend AI accelerators and systems'],
    sites: [['huawei-shenzhen', 'Huawei Shenzhen', 'Shenzhen, China', 'east-asia', [114.06, 22.54], 'Huawei designs Ascend AI accelerators and systems. The pin is a company reference.', 'Ascend']],
  },
  {
    company: 'Tesla', layer: 'accelerator', kind: 'AI chip design and end systems',
    source: { label: 'Tesla · contact', url: 'https://www.tesla.com/contact' },
    inputs: ['Samsung wafers, memory and advanced packaging'], outputs: ['AI6 inference chips and vehicle/robot systems'],
    sites: [['tesla-austin', 'Tesla Austin', 'Austin, Texas, United States', 'north-america', [-97.62, 30.22], 'Tesla designs AI chips and assembles vehicles and AI systems in Austin. The pin is a company reference.', 'AI6']],
  },
  {
    company: 'Foxconn', layer: 'accelerator', kind: 'AI server and rack manufacturing',
    source: { label: 'Foxconn · company contact', url: 'https://www.foxconn.com/en-us/contact' },
    inputs: ['NVIDIA GPUs, CPUs, memory, cooling and networking'], outputs: ['AI servers and integrated racks'],
    sites: [
      ['foxconn-taipei', 'Hon Hai (Foxconn) headquarters', 'Tucheng, New Taipei City, Taiwan', 'east-asia', [121.44, 24.97], 'Hon Hai lists its global headquarters in Tucheng, New Taipei City. AI-server production is distributed across its manufacturing network; this pin is a corporate reference.', 'Company reference'],
      ['foxconn-guadalajara', 'Foxconn Guadalajara', 'Guadalajara, Jalisco, Mexico', 'north-america', [-103.35, 20.67], 'Foxconn operates AI server manufacturing in Jalisco.', 'AI servers'],
      ['foxconn-mount-pleasant', 'Foxconn Mount Pleasant', 'Mount Pleasant, Wisconsin, United States', 'north-america', [-87.90, 42.70], 'Foxconn operates a U.S. manufacturing campus in Mount Pleasant.', 'AI infrastructure'],
      ['foxconn-bac-giang', 'Foxconn Bắc Giang', 'Bắc Giang, Vietnam', 'east-asia', [106.20, 21.27], 'Foxconn operates electronics and server manufacturing in Bắc Giang.'],
    ],
  },
  {
    company: 'Quanta Computer', layer: 'accelerator', kind: 'AI server manufacturing',
    source: { label: 'Quanta · global sites', url: 'https://www.quantatw.com/Quanta/english/global.aspx' },
    inputs: ['GPUs, CPUs, memory, cooling and networking'], outputs: ['AI servers'],
    sites: [['quanta-taoyuan', 'Quanta Taoyuan', 'Taoyuan, Taiwan', 'east-asia', [121.30, 25.00], 'Quanta manufactures AI servers in Taoyuan.', 'AI servers']],
  },
  {
    company: 'Wistron', layer: 'accelerator', kind: 'AI server manufacturing',
    source: { label: 'Wistron · global sites', url: 'https://www.wistron.com/en/global' },
    inputs: ['GPUs, CPUs, memory, cooling and networking'], outputs: ['AI servers'],
    sites: [['wistron-hsinchu', 'Wistron Hsinchu', 'Hsinchu, Taiwan', 'east-asia', [121.00, 24.80], 'Wistron manufactures servers and AI hardware in Hsinchu.', 'AI servers']],
  },
  {
    company: 'Inventec', layer: 'accelerator', kind: 'AI server manufacturing',
    source: { label: 'Inventec · global sites', url: 'https://www.inventec.com/en/global' },
    inputs: ['GPUs, CPUs, memory, cooling and networking'], outputs: ['AI servers'],
    sites: [['inventec-taoyuan', 'Inventec Taoyuan', 'Taoyuan, Taiwan', 'east-asia', [121.30, 25.00], 'Inventec manufactures servers and AI hardware in Taoyuan.', 'AI servers']],
  },
  {
    company: 'Dell Technologies', layer: 'accelerator', kind: 'AI server integration',
    source: { label: 'Dell · contact', url: 'https://www.dell.com/en-us/lp/contact-us' },
    inputs: ['GPUs, CPUs, memory, cooling and networking'], outputs: ['AI servers and integrated systems'],
    sites: [['dell-round-rock', 'Dell Round Rock', 'Round Rock, Texas, United States', 'north-america', [-97.68, 30.51], 'Dell is headquartered and integrates AI servers in Round Rock.', 'AI servers']],
  },
  {
    company: 'Supermicro', layer: 'accelerator', kind: 'AI server integration',
    source: { label: 'Supermicro · contact', url: 'https://www.supermicro.com/en/contact' },
    inputs: ['GPUs, CPUs, memory, cooling and networking'], outputs: ['AI servers and rack systems'],
    sites: [['supermicro-san-jose', 'Supermicro San Jose', 'San Jose, California, United States', 'north-america', [-121.89, 37.33], 'Supermicro is headquartered and integrates AI servers in San Jose.', 'AI servers']],
  },
  {
    company: 'Celestica', layer: 'accelerator', kind: 'AI hardware manufacturing',
    source: { label: 'Celestica · contact', url: 'https://www.celestica.com/contact' },
    inputs: ['GPUs, CPUs, memory, cooling and networking'], outputs: ['AI hardware and systems'],
    sites: [['celestica-toronto', 'Celestica Toronto', 'Toronto, Ontario, Canada', 'north-america', [-79.38, 43.65], 'Celestica is headquartered in Toronto and manufactures AI hardware.', 'AI systems']],
  },
  {
    company: 'Bull', layer: 'accelerator', kind: 'AI systems integration',
    source: { label: 'Bull · contact', url: 'https://www.bull.com/en/contact' },
    inputs: ['NVIDIA platforms, cooling and networking'], outputs: ['European-built AI systems'],
    sites: [['bull-paris', 'Bull Paris', 'Paris, France', 'europe', [2.35, 48.86], 'Bull and Foxconn build NVIDIA Vera Rubin systems in Europe.', 'AI systems']],
  },
  {
    company: 'Arista Networks', layer: 'compute', kind: 'Data-center networking',
    source: { label: 'Arista · contact', url: 'https://www.arista.com/en/company/contact' },
    inputs: ['Switch silicon, optics and software'], outputs: ['Data-center Ethernet switches'],
    sites: [['arista-santa-clara', 'Arista Santa Clara', 'Santa Clara, California, United States', 'north-america', [-121.97, 37.39], 'Arista designs data-center networking systems in Santa Clara.', 'Ethernet switching']],
  },
  {
    company: 'Coherent', layer: 'compute', kind: 'Optical components',
    source: { label: 'Coherent · contact', url: 'https://www.coherent.com/company/contact' },
    inputs: ['Compound semiconductors, lasers and optics'], outputs: ['Optical transceivers and laser components'],
    sites: [['coherent-saxonburg', 'Coherent Saxonburg', 'Saxonburg, Pennsylvania, United States', 'north-america', [-79.81, 40.75], 'Coherent produces optical and laser components in Saxonburg.', 'VCSELs and optics']],
  },
  {
    company: 'Lumentum', layer: 'compute', kind: 'Optical components',
    source: { label: 'Lumentum · contact', url: 'https://www.lumentum.com/en/contact' },
    inputs: ['Compound semiconductors, lasers and optics'], outputs: ['Optical transceivers and lasers'],
    sites: [['lumentum-san-jose', 'Lumentum San Jose', 'San Jose, California, United States', 'north-america', [-121.89, 37.33], 'Lumentum designs and manufactures optical components in San Jose.', 'Optical transceivers']],
  },
  {
    company: 'Innolight', layer: 'compute', kind: 'Optical transceivers',
    source: { label: 'Innolight · contact', url: 'https://www.innolight.com/en/contact' },
    inputs: ['Lasers, photodiodes and DSPs'], outputs: ['High-speed optical transceivers'],
    sites: [['innolight-suzhou', 'Innolight Suzhou', 'Suzhou, Jiangsu, China', 'east-asia', [120.58, 31.30], 'Innolight manufactures high-speed optical transceivers in Suzhou.', '800G and 1.6T optics']],
  },
  {
    company: 'Eoptolink', layer: 'compute', kind: 'Optical transceivers',
    source: { label: 'Eoptolink · contact', url: 'https://www.eoptolink.com/contact' },
    inputs: ['Lasers, photodiodes and DSPs'], outputs: ['High-speed optical transceivers'],
    sites: [['eoptolink-chengdu', 'Eoptolink Chengdu', 'Chengdu, Sichuan, China', 'east-asia', [104.07, 30.57], 'Eoptolink manufactures high-speed optical transceivers in Chengdu.', '800G and 1.6T optics']],
  },
  {
    company: 'Credo', layer: 'compute', kind: 'High-speed connectivity',
    source: { label: 'Credo · contact', url: 'https://www.credosemi.com/contact' },
    inputs: ['SerDes IP, DSPs and analog circuits'], outputs: ['Active electrical cables and connectivity chips'],
    sites: [['credo-san-jose', 'Credo San Jose', 'San Jose, California, United States', 'north-america', [-121.89, 37.33], 'Credo designs high-speed connectivity solutions in San Jose.', 'AECs and SerDes']],
  },
  {
    company: 'Astera Labs', layer: 'compute', kind: 'Connectivity silicon',
    source: { label: 'Astera Labs · contact', url: 'https://www.asteralabs.com/contact/' },
    inputs: ['SerDes IP and analog circuits'], outputs: ['PCIe, CXL and Ethernet connectivity silicon'],
    sites: [['astera-san-jose', 'Astera Labs San Jose', 'San Jose, California, United States', 'north-america', [-121.89, 37.33], 'Astera Labs designs connectivity silicon in San Jose.', 'PCIe and CXL']],
  },
  {
    company: 'Cisco', layer: 'compute', kind: 'Data-center networking',
    source: { label: 'Cisco · contact', url: 'https://www.cisco.com/c/en/us/about/contact-cisco.html' },
    inputs: ['Switch silicon, optics and software'], outputs: ['Networking systems and AI-factory infrastructure'],
    sites: [['cisco-san-jose', 'Cisco San Jose', 'San Jose, California, United States', 'north-america', [-121.89, 37.33], 'Cisco is headquartered in San Jose and partners on NVIDIA AI-factory networking.', 'Ethernet and optics']],
  },
  {
    company: 'Vertiv', layer: 'power', kind: 'Data-center power and cooling',
    source: { label: 'Vertiv · contact', url: 'https://www.vertiv.com/en-us/about/contact-us/' },
    inputs: ['Power electronics, thermal systems and controls'], outputs: ['AI-factory power and cooling infrastructure'],
    sites: [['vertiv-columbus', 'Vertiv Columbus', 'Columbus, Ohio, United States', 'north-america', [-82.99, 39.96], 'Vertiv is headquartered in Columbus and builds AI-factory power and cooling systems.', 'Power and thermal']],
  },
  {
    company: 'Schneider Electric', layer: 'power', kind: 'Data-center power and cooling',
    source: { label: 'Schneider Electric · contact', url: 'https://www.se.com/ww/en/about-us/contact/' },
    inputs: ['Power electronics, thermal systems and controls'], outputs: ['Data-center power and cooling infrastructure'],
    sites: [['schneider-grenoble', 'Schneider Electric Grenoble', 'Grenoble, France', 'europe', [5.72, 45.19], 'Schneider Electric operates a major data-center infrastructure site in Grenoble.', 'Power and cooling']],
  },
  {
    company: 'nVent Electric', layer: 'power', kind: 'Data-center cooling',
    source: { label: 'nVent · contact', url: 'https://www.nvent.com/en-gb/contact' },
    inputs: ['Thermal systems and electrical enclosures'], outputs: ['Liquid-cooling and enclosure systems'],
    sites: [['nvent-london', 'nVent London', 'London, United Kingdom', 'europe', [-0.13, 51.51], 'nVent supplies data-center liquid-cooling and enclosure systems.', 'Liquid cooling']],
  },
  {
    company: 'CoolIT Systems', layer: 'power', kind: 'Data-center liquid cooling',
    source: { label: 'CoolIT · contact', url: 'https://www.coolitsystems.com/contact' },
    inputs: ['Pumps, cold plates and heat exchangers'], outputs: ['Direct liquid-cooling systems'],
    sites: [['coolit-calgary', 'CoolIT Calgary', 'Calgary, Alberta, Canada', 'north-america', [-114.07, 51.05], 'CoolIT designs direct liquid-cooling systems in Calgary.', 'Direct liquid cooling']],
  },
  {
    company: 'Boyd', layer: 'power', kind: 'Data-center thermal systems',
    source: { label: 'Boyd · contact', url: 'https://www.boydcorp.com/contact' },
    inputs: ['Cold plates, heat sinks and thermal materials'], outputs: ['Thermal-management systems'],
    sites: [['boyd-pleasanton', 'Boyd Pleasanton', 'Pleasanton, California, United States', 'north-america', [-121.87, 37.66], 'Boyd supplies thermal-management systems for AI infrastructure.', 'Cold plates and cooling']],
  },
  {
    company: 'GE Vernova', layer: 'power', kind: 'Generator manufacturing and power services',
    source: { label: 'GE Vernova · Schenectady manufacturing investment', url: 'https://www.gevernova.com/news/press-releases/ge-vernova-plans-new-22-million-investment-schenectady-facility' },
    inputs: ['Generator and turbine components, manufacturing equipment and services'], outputs: ['Generators, steam-turbine services and power equipment'],
    sites: [['gevernova-schenectady', 'GE Vernova Schenectady', 'Schenectady, New York, United States', 'north-america', [-73.94, 42.81], 'GE Vernova identifies Schenectady as a manufacturing and service location, including generator manufacturing. Company-wide backlog is not local production or site revenue.', 'Generator manufacturing and power services']],
  },
  {
    company: 'Siemens Energy', layer: 'power', kind: 'Gas turbines and grid equipment',
    source: { label: 'Siemens Energy · contact', url: 'https://www.siemens-energy.com/global/en/company/contact.html' },
    inputs: ['Turbine components, generators and grid equipment'], outputs: ['Gas turbines, electrolyzers and grid equipment'],
    sites: [['siemens-energy-erlangen', 'Siemens Energy Erlangen', 'Erlangen, Germany', 'europe', [11.00, 49.59], 'Siemens Energy is headquartered in Erlangen and supplies gas turbines and grid equipment.', 'Gas turbines and grid']],
  },
  {
    company: 'Mitsubishi Power', layer: 'power', kind: 'Gas turbines',
    source: { label: 'Mitsubishi Power · contact', url: 'https://power.mhi.com/company/contact' },
    inputs: ['Turbine components and generators'], outputs: ['Gas turbines'],
    sites: [['mitsubishi-power-takasago', 'Mitsubishi Power Takasago', 'Takasago, Hyogo, Japan', 'east-asia', [134.79, 34.76], 'Mitsubishi Power manufactures gas turbines in Takasago.', 'Gas turbines']],
  },
  {
    company: 'Constellation Energy', layer: 'power', kind: 'Nuclear generation',
    source: { label: 'Constellation · contact', url: 'https://www.constellationenergy.com/contact.html' },
    inputs: ['Nuclear fuel, plant equipment and grid interconnection'], outputs: ['Carbon-free electricity and long-term PPAs'],
    sites: [['constellation-baltimore', 'Constellation Baltimore', 'Baltimore, Maryland, United States', 'north-america', [-76.61, 39.29], 'Constellation is headquartered in Baltimore and operates the largest U.S. nuclear fleet.', 'Nuclear power']],
  },
  {
    company: 'Vistra', layer: 'power', kind: 'Nuclear and gas generation',
    source: { label: 'Vistra · contact', url: 'https://www.vistracorp.com/contact/' },
    inputs: ['Nuclear fuel, gas and plant equipment'], outputs: ['Electricity and long-term PPAs'],
    sites: [['vistra-irving', 'Vistra Irving', 'Irving, Texas, United States', 'north-america', [-96.95, 32.81], 'Vistra is headquartered in Irving and operates nuclear and gas generation.', 'Nuclear and gas']],
  },
  {
    company: 'Talen Energy', layer: 'power', kind: 'Corporate office',
    source: { label: 'Talen · corporate offices', url: 'https://www.talenenergy.com/contact-us/' },
    inputs: ['Corporate operations'], outputs: ['Corporate management'],
    sites: [['talen-allentown', 'Talen Allentown office', 'Allentown, Pennsylvania, United States', 'north-america', [-75.49, 40.60], 'Talen lists a corporate office in Allentown. Its principal executive offices are in Houston, Texas.', 'Corporate office']],
  },
  {
    company: 'NextEra Energy', layer: 'power', kind: 'Nuclear and renewable generation',
    source: { label: 'NextEra · contact', url: 'https://www.nexteraenergy.com/contact.html' },
    inputs: ['Nuclear fuel, gas, wind and solar equipment'], outputs: ['Electricity and PPAs'],
    sites: [['nextera-juno-beach', 'NextEra Juno Beach', 'Juno Beach, Florida, United States', 'north-america', [-80.06, 26.88], 'NextEra is headquartered in Juno Beach and operates nuclear and renewable generation.', 'Nuclear and renewables']],
  },
  {
    company: 'ERCOT', layer: 'power', kind: 'Grid operator region',
    source: { label: 'ERCOT · contact', url: 'https://www.ercot.com/contact' },
    inputs: ['Generation, transmission and demand data'], outputs: ['Grid coordination and interconnection'],
    sites: [['ercot-austin', 'ERCOT Austin', 'Austin, Texas, United States', 'north-america', [-97.74, 30.27], 'ERCOT operates the Texas electric grid from Austin.', 'Grid operator']],
  },
  {
    company: 'Oklo', layer: 'power', kind: 'Advanced nuclear reactors',
    source: { label: 'Oklo · contact', url: 'https://oklo.com/contact' },
    inputs: ['Nuclear fuel, reactors and licensing'], outputs: ['Planned small modular reactor power'],
    sites: [['oklo-santa-clara', 'Oklo Santa Clara', 'Santa Clara, California, United States', 'north-america', [-121.97, 37.39], 'Oklo designs advanced nuclear reactors for data-center and industrial power.', 'Small modular reactors']],
  },
  {
    company: 'BWX Technologies', layer: 'power', kind: 'Nuclear components and fuel',
    source: { label: 'BWXT · contact', url: 'https://www.bwxt.com/contact' },
    inputs: ['Specialty alloys, nuclear fuel and precision manufacturing'], outputs: ['Nuclear components and fuel'],
    sites: [['bwxt-lynchburg', 'BWXT Lynchburg', 'Lynchburg, Virginia, United States', 'north-america', [-79.14, 37.41], 'BWXT manufactures nuclear components and fuel in Lynchburg.', 'Nuclear components']],
  },
  {
    company: 'Westinghouse', layer: 'power', kind: 'Nuclear reactors and fuel',
    source: { label: 'Westinghouse · contact', url: 'https://www.westinghousenuclear.com/contact-us' },
    inputs: ['Nuclear fuel, reactors and components'], outputs: ['Nuclear reactors and fuel'],
    sites: [['westinghouse-cranberry', 'Westinghouse Cranberry', 'Cranberry Township, Pennsylvania, United States', 'north-america', [-80.10, 40.70], 'Westinghouse is headquartered in Cranberry Township and supplies nuclear reactors and fuel.', 'AP1000 and fuel']],
  },
  {
    company: 'Cameco', layer: 'power', kind: 'Uranium fuel',
    source: { label: 'Cameco · contact', url: 'https://www.cameco.com/contact' },
    inputs: ['Uranium ore and conversion services'], outputs: ['Uranium fuel products'],
    sites: [['cameco-saskatoon', 'Cameco Saskatoon', 'Saskatoon, Saskatchewan, Canada', 'north-america', [-106.65, 52.13], 'Cameco supplies uranium fuel from Saskatoon.', 'Uranium fuel']],
  },
  {
    company: 'Microsoft', layer: 'compute', kind: 'Data center campus',
    source: { label: 'Microsoft · datacenter locations', url: 'https://datacenters.microsoft.com/globe/explore/' },
    inputs: ['Servers, GPUs, power, cooling and networking'], outputs: ['Azure cloud and AI services'],
    sites: [
      ['microsoft-quincy', 'Microsoft Quincy', 'Quincy, Washington, United States', 'north-america', [-119.85, 47.23], 'Microsoft lists Quincy among its data-center regions.', 'Azure'],
      ['microsoft-boydton', 'Microsoft Boydton', 'Boydton, Virginia, United States', 'north-america', [-78.39, 36.67], 'Microsoft lists Boydton among its data-center regions.', 'Azure'],
      ['microsoft-san-antonio', 'Microsoft San Antonio', 'San Antonio, Texas, United States', 'north-america', [-98.49, 29.42], 'Microsoft lists San Antonio among its data-center regions.', 'Azure'],
      ['microsoft-mount-pleasant', 'Microsoft Mount Pleasant', 'Mount Pleasant, Wisconsin, United States', 'north-america', [-87.90, 42.70], 'Microsoft is building a major AI data-center campus in Mount Pleasant.', 'Azure AI'],
      ['microsoft-floyd', 'Microsoft Floyd County', 'Floyd County, Georgia, United States', 'north-america', [-85.20, 34.20], 'Microsoft filed plans for a data-center campus in Floyd County, Georgia.', 'Azure AI', 'Planned'],
    ],
  },
  {
    company: 'Amazon', layer: 'compute', kind: 'Data center campus',
    source: { label: 'AWS · global infrastructure', url: 'https://aws.amazon.com/about-aws/global-infrastructure/' },
    inputs: ['Servers, GPUs, power, cooling and networking'], outputs: ['AWS cloud and AI services'],
    sites: [
      ['aws-ashburn', 'AWS Ashburn', 'Ashburn, Virginia, United States', 'north-america', [-77.49, 39.04], 'AWS lists the Ashburn area among its major U.S. data-center clusters.', 'AWS us-east-1'],
      ['aws-umatilla', 'AWS Umatilla', 'Umatilla, Oregon, United States', 'north-america', [-119.34, 45.92], 'AWS operates data centers in Umatilla, Oregon.', 'AWS us-west-2'],
      ['aws-morrow', 'AWS Morrow County', 'Morrow County, Oregon, United States', 'north-america', [-119.40, 45.70], 'AWS operates data centers in Morrow County, Oregon.', 'AWS us-west-2'],
      ['aws-dublin', 'AWS Dublin', 'Dublin, Ireland', 'europe', [-6.26, 53.35], 'AWS lists Dublin among its European data-center regions.', 'AWS eu-west-1'],
    ],
  },
  {
    company: 'Google', layer: 'compute', kind: 'Data center campus',
    source: { label: 'Google Data Centers · locations', url: 'https://datacenters.google/discover-more/faq/' },
    inputs: ['Servers, TPUs, power, cooling and networking'], outputs: ['Google Cloud and AI services'],
    sites: [['google-new-albany', 'Google New Albany', 'New Albany, Ohio, United States', 'north-america', [-82.81, 40.08], 'Google lists New Albany among its data-center locations.', 'Google Cloud']],
  },
  {
    company: 'Meta', layer: 'compute', kind: 'Data center campus',
    source: { label: 'Meta · data centers', url: 'https://datacenters.atmeta.com/' },
    inputs: ['Servers, GPUs, power, cooling and networking'], outputs: ['Meta AI and platform services'],
    sites: [
      ['meta-prineville', 'Meta Prineville', 'Prineville, Oregon, United States', 'north-america', [-121.17, 44.30], 'Meta lists Prineville among its data-center locations.', 'Meta AI'],
      ['meta-altoona', 'Meta Altoona', 'Altoona, Iowa, United States', 'north-america', [-93.47, 41.65], 'Meta lists Altoona among its data-center locations.', 'Meta AI'],
      ['meta-new-albany', 'Meta New Albany', 'New Albany, Ohio, United States', 'north-america', [-82.81, 40.08], 'Meta lists New Albany among its data-center locations.', 'Meta AI'],
    ],
  },
  {
    company: 'Oracle', layer: 'compute', kind: 'AI data center campus',
    source: { label: 'Crusoe · Abilene campus', url: 'https://www.crusoe.ai/resources/newsroom/crusoe-announces-flagship-abilene-data-center-is-live' },
    inputs: ['NVIDIA GPUs, power, cooling and networking'], outputs: ['OCI AI cloud capacity'],
    sites: [['oracle-abilene', 'Oracle Abilene', 'Abilene, Texas, United States', 'north-america', [-99.73, 32.45], 'The first phase of the Abilene Stargate campus went live on Oracle Cloud Infrastructure in 2025; expansion has continued.', 'OCI AI', 'Operating and expanding']],
  },
  {
    company: 'OpenAI', layer: 'compute', kind: 'AI data center and Stargate buildout',
    source: { label: 'OpenAI · Abilene infrastructure', url: 'https://openai.com/index/building-the-compute-infrastructure-for-the-intelligence-age/' },
    inputs: ['GPUs, power, cooling and networking'], outputs: ['AI training and inference capacity'],
    sites: [['openai-abilene', 'OpenAI Stargate Abilene', 'Abilene, Texas, United States', 'north-america', [-99.73, 32.45], 'Stargate’s Abilene campus operates on Oracle Cloud Infrastructure. Its first phase is online and the campus is expanding.', 'Stargate', 'Operating and expanding']],
  },
  {
    company: 'OpenAI', layer: 'compute', kind: 'AI data center and Stargate buildout',
    source: { label: 'OpenAI · Stargate', url: 'https://openai.com/index/announcing-the-stargate-project/' },
    inputs: ['GPUs, custom accelerators, power, cooling and networking'], outputs: ['AI training and inference capacity'],
    sites: [
      ['openai-shackelford', 'OpenAI Stargate Shackelford', 'Shackelford County, Texas, United States', 'north-america', [-99.30, 32.70], 'OpenAI announced a Stargate site in Shackelford County, Texas.', 'Stargate', 'Announced'],
      ['openai-dona-ana', 'OpenAI Stargate Doña Ana', 'Doña Ana County, New Mexico, United States', 'north-america', [-106.80, 32.30], 'OpenAI announced a Stargate site in Doña Ana County, New Mexico.', 'Stargate', 'Announced'],
      ['openai-lordstown', 'OpenAI Stargate Lordstown', 'Lordstown, Ohio, United States', 'north-america', [-80.86, 41.16], 'OpenAI announced a Stargate site in Lordstown, Ohio.', 'Stargate', 'Announced'],
      ['openai-sf', 'OpenAI San Francisco', 'San Francisco, California, United States', 'north-america', [-122.40, 37.77], 'OpenAI is headquartered in San Francisco. The pin is a company reference.', 'AI research and deployment'],
    ],
  },
  {
    company: 'CoreWeave', layer: 'compute', kind: 'Corporate headquarters',
    source: { label: 'CoreWeave · 2025 annual report', url: 'https://s205.q4cdn.com/133937190/files/doc_financials/2025/q4/CoreWeave-Inc-FY25-10-K-7.pdf' },
    inputs: ['Corporate operations'], outputs: ['Corporate management'],
    sites: [['coreweave-plano', 'CoreWeave headquarters', 'Livingston, New Jersey, United States', 'north-america', [-74.32, 40.79], 'CoreWeave is headquartered in Livingston. This company-reference pin does not represent a data center.', 'Corporate headquarters']],
  },
  {
    company: 'xAI', layer: 'compute', kind: 'AI training cluster',
    source: { label: 'Federal court · Colossus 2 and Southaven power plant', url: 'https://law.justia.com/cases/federal/district-courts/mississippi/msndce/3%3A2026cv00074/52261/139/' },
    inputs: ['GPUs, electricity, cooling and networking'], outputs: ['AI training and inference capacity'],
    sites: [['xai-memphis', 'xAI Colossus 2', 'Memphis, Tennessee, United States', 'north-america', [-90.05, 35.15], 'Colossus 2 is in Memphis. A separate gas plant that supplies the data center is across the state line in Southaven, Mississippi.', 'Colossus 2', 'Operating']],
  },
  {
    company: 'Stargate UAE', layer: 'compute', kind: 'AI data center buildout',
    source: { label: 'Stargate UAE · project', url: 'https://www.stargate.ae/' },
    inputs: ['GPUs, power, cooling and networking'], outputs: ['Planned AI compute capacity'],
    sites: [['stargate-uae', 'Stargate UAE', 'Abu Dhabi, United Arab Emirates', 'middle-east', [54.37, 24.45], 'Stargate UAE is a planned AI data-center campus in Abu Dhabi.', 'Stargate', 'Announced']],
  },
  {
    company: 'Humain', layer: 'compute', kind: 'AI data center buildout',
    source: { label: 'Humain · contact', url: 'https://humain.ai/contact' },
    inputs: ['GPUs, power, cooling and networking'], outputs: ['Planned AI compute capacity'],
    sites: [['humain-riyadh', 'Humain Riyadh', 'Riyadh, Saudi Arabia', 'middle-east', [46.72, 24.71], 'Humain is building AI data-center capacity in Saudi Arabia.', 'AI infrastructure', 'Announced']],
  },
  {
    company: 'IREN', layer: 'compute', kind: 'AI data center',
    source: { label: 'IREN · contact', url: 'https://iren.com/contact' },
    inputs: ['GPUs, power, cooling and networking'], outputs: ['AI cloud compute capacity'],
    sites: [['iren-childress', 'IREN Childress', 'Childress, Texas, United States', 'north-america', [-100.20, 34.43], 'IREN operates a large data-center campus in Childress, Texas.', 'AI cloud']],
  },
];


const companyReferenceSites = new Set([
  'amd-santa-clara', 'broadcom-san-jose', 'foxconn-taipei', 'marvell-santa-clara', 'alchip-taipei', 'mediatek-hsinchu',
  'google-tpu', 'aws-trainium', 'meta-mtia', 'microsoft-maia', 'cerebras-sunnyvale', 'apple-cupertino',
  'huawei-shenzhen', 'tesla-austin', 'openai-sf', 'coreweave-plano',
  'constellation-baltimore', 'vistra-irving', 'talen-allentown', 'nextera-juno-beach', 'oklo-santa-clara',
  'westinghouse-cranberry', 'cameco-saskatoon', 'siemens-energy-erlangen',
]);

export const globalFacilities: Facility[] = [];
export const globalProfiles: Record<string, AssetProfile> = {};

for (const group of groups) {
  for (const [id, name, locality, region, coordinates, summary, technology, status] of group.sites) {
    globalFacilities.push({
      id, name, label: name, locality, region, coordinates, summary, organization: group.company,
      layer: group.layer, kind: group.kind, precision: companyReferenceSites.has(id) ? 'Company reference' : id === 'tsmc-brazos' ? 'Regional' : 'City', sources: [group.source],
    });
    globalProfiles[id] = { operator: group.company, technology, status, inputs: group.inputs, outputs: group.outputs };
  }
}

