import type { ChainRelationship } from './schema';

// Company and product links use the mapped endpoint only as a reference.
// A site link requires a disclosure that names the project itself.
function connection(
  from: string, to: string, kind: ChainRelationship['kind'], scope: ChainRelationship['scope'],
  title: string, detail: string, label: string, url: string,
  basis: ChainRelationship['basis'] = 'Reported', asOf?: string,
): ChainRelationship {
  return {
    id: 'cloud-' + from + '-' + to, from, to, kind, scope, title, detail, basis, asOf,
    sources: [{ label, url, asOf }],
  };
}

const nuclear = 'https://about.fb.com/news/2026/01/meta-nuclear-energy-projects-power-american-ai-leadership/';
const stargate = 'https://openai.com/index/five-new-stargate-sites/';
const uae = 'https://openai.com/index/introducing-stargate-uae/';
const childress = 'https://www.sec.gov/Archives/edgar/data/1878848/000114036125040072/ef20058139_ex99-1.htm';
const humain = 'https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2026/m08/amd-cisco-and-humain-expand-saudi-arabia-ai-infrastructure.html';

const processors = [
  ['microsoft', 'Microsoft'], ['coreweave-plano', 'CoreWeave'], ['oracle', 'Oracle Cloud Infrastructure'],
  ['alphabet', 'Google Cloud'], ['amazon', 'AWS'],
] as const;

export const cloudConnections: ChainRelationship[] = [
  connection('constellation-baltimore', 'meta', 'Power supply', 'Company', 'Clinton nuclear energy agreement',
    'Meta contracted for output from Constellation’s Clinton plant in Illinois for 20 years. The Baltimore marker represents the operator.',
    'Constellation · Clinton agreement', 'https://investors.constellationenergy.com/news-releases/news-release-details/constellation-meta-sign-20-year-deal-clean-reliable-nuclear', 'Reported agreement', '2025-06-03'),
  connection('vistra-irving', 'meta', 'Power supply', 'Company', 'Vistra nuclear fleet agreements',
    'Meta disclosed agreements covering Perry and Davis-Besse in Ohio and additional output from planned upgrades, including at Beaver Valley in Pennsylvania.',
    'Meta · nuclear energy agreements', nuclear, 'Reported agreement'),
  connection('oklo-santa-clara', 'meta', 'Partnership', 'Company', 'Advanced reactor development',
    'Meta announced support for Oklo’s advanced nuclear development. The agreement concerns future generating capacity. No operating reactor or specific data-center load is implied.',
    'Meta · nuclear energy agreements', nuclear, 'Reported agreement'),
  connection('talen-allentown', 'amazon', 'Power supply', 'Company', 'Susquehanna power purchase agreement',
    'Talen agreed to supply Amazon’s campus beside the Susquehanna nuclear plant and potentially other Pennsylvania sites. The map pin marks a Talen office.',
    'Talen · expanded AWS agreement', 'https://ir.talenenergy.com/news-releases/news-release-details/talen-energy-expands-nuclear-energy-relationship-amazon', 'Reported agreement', '2025-06-11'),
  connection('nextera-juno-beach', 'alphabet', 'Power supply', 'Company', 'Google contracts for Duane Arnold output',
    'Google signed a 25-year power agreement tied to the planned restart of the Duane Arnold plant in Iowa. No individual Google campus allocation is assumed.',
    'NextEra · nuclear restart agreement', 'https://www.investor.nexteraenergy.com/news-and-events/news-releases/2025/10-27-2025-203948689', 'Reported agreement', '2025-10-27'),
  connection('sb-energy-orion-solar-belt', 'alphabet', 'Power supply', 'Site', 'Orion Solar Belt offtake',
    'SB Energy names Google as the anchor buyer for the Texas solar projects. The disclosure does not allocate power to individual data centers.',
    'SB Energy · Orion I, II and III', 'https://sbenergy.com/project/orion-i-orion-ii-and-orion-iii/', 'Reported agreement'),

  connection('gb200', 'stargate-abilene', 'Supply', 'Site', 'GB200 systems at Stargate I',
    'OpenAI identifies NVIDIA GB200 equipment running at the Abilene campus on Oracle Cloud Infrastructure.',
    'OpenAI · Abilene infrastructure', 'https://openai.com/index/building-the-compute-infrastructure-for-the-intelligence-age/'),
  connection('nvidia', 'microsoft-mount-pleasant', 'Supply', 'Site', 'NVIDIA accelerators for Wisconsin Fairwater',
    'Microsoft identified NVIDIA GPUs in the design of the Mount Pleasant AI training facility. The source describes the planned scale of the cluster.',
    'Microsoft · Wisconsin datacenter', 'https://blogs.microsoft.com/on-the-issues/2025/09/18/made-in-wisconsin-the-worlds-most-powerful-ai-datacenter/', 'Management guidance', '2025-09-18'),
  connection('oracle', 'openai-shackelford', 'Partnership', 'Site', 'Oracle and OpenAI plan Shackelford County capacity',
    'OpenAI included the Texas site in its expansion with Oracle. The combined program target cannot be assigned to this one project.',
    'OpenAI · Stargate expansion', stargate, 'Reported agreement'),
  connection('oracle', 'openai-dona-ana', 'Partnership', 'Site', 'Oracle and OpenAI plan Doña Ana capacity',
    'OpenAI named the New Mexico site in its joint expansion with Oracle. The announcement covers multiple campuses and gives no proof of operation here.',
    'OpenAI · Stargate expansion', stargate, 'Reported agreement'),
  ...(['oracle', 'nvidia', 'cisco-san-jose'] as const).map((id, index) => {
    const name = ['Oracle', 'NVIDIA', 'Cisco'][index];
    return connection(id, 'stargate-uae', 'Partnership', 'Site', name + ' joins Stargate UAE',
      'OpenAI names ' + name + ' as a partner in the Abu Dhabi project. Membership alone establishes neither delivered equipment nor operating capacity.',
      'OpenAI · Stargate UAE', uae, 'Reported agreement', '2025-05-22');
  }),
  connection('iren-childress', 'microsoft', 'Cloud availability', 'Site', 'Horizon compute for Microsoft',
    'IREN contracted to provide Microsoft with dedicated GPU access at its Childress campus in phases. The contract covers Horizon 1 through 4.',
    'IREN · Microsoft agreement filed with SEC', childress, 'Reported agreement'),
  connection('dell-round-rock', 'iren-childress', 'Supply', 'Site', 'Dell equipment order for Horizon',
    'IREN contracted with Dell for the GPUs and supporting equipment for the planned Microsoft deployment at Childress. Dell’s marker represents its headquarters.',
    'IREN · equipment purchase agreement', childress, 'Reported agreement'),
  connection('nvidia', 'iren-childress', 'Supply', 'Site', 'GB300 deployment plan at Childress',
    'IREN identified NVIDIA GB300 GPUs for its Horizon deployment. Dell is the disclosed equipment vendor. The plan does not establish a direct purchase from NVIDIA.',
    'IREN · Horizon deployment plan', childress, 'Management guidance'),
  connection('amd-santa-clara', 'humain-riyadh', 'Supply', 'Company', 'AMD Instinct systems at HUMAIN',
    'Cisco and AMD reported MI355X systems in service with HUMAIN in Saudi Arabia. The Riyadh pin represents the company.',
    'Cisco · HUMAIN AI infrastructure', humain),
  connection('cisco-san-jose', 'humain-riyadh', 'Supply', 'Company', 'Cisco networking for HUMAIN',
    'Cisco disclosed its N9000 network and optics connecting AMD accelerators for HUMAIN. The site of each installation remains unspecified here.',
    'Cisco · HUMAIN AI infrastructure', humain),
  connection('nvidia', 'humain-riyadh', 'Partnership', 'Company', 'Saudi Blackwell deployment plan',
    'NVIDIA announced plans with HUMAIN for a GB300 cluster and InfiniBand networking in Saudi Arabia. The first phase describes planned equipment.',
    'NVIDIA · Saudi AI factories', 'https://nvidianews.nvidia.com/news/saudi-arabia-and-nvidia-to-build-ai-factories-to-power-next-wave-of-intelligence-for-the-age-of-reasoning', 'Management guidance'),
  connection('amazon', 'humain-riyadh', 'Partnership', 'Company', 'AWS and HUMAIN Saudi AI Zone',
    'AWS and HUMAIN announced capacity plans for the Saudi AI Zone. The commitment does not establish which workloads are running.',
    'AWS · Saudi cloud region', 'https://www.aboutamazon.com/news/aws/aws-cloud-region-saudi-arabia', 'Reported agreement'),

  connection('gb200', 'amazon', 'Cloud availability', 'Product', 'AWS EC2 P6e UltraServers',
    'AWS announced general availability of P6e-GB200 UltraServers built on NVIDIA GB200 NVL72.',
    'AWS · EC2 P6e launch', 'https://aws.amazon.com/about-aws/whats-new/2025/07/amazon-p6e-gb200-ultraservers-gpu-performance-ec2/', 'Reported', '2025-07-09'),
  connection('gb200', 'microsoft', 'Cloud availability', 'Product', 'Azure ND GB200 V6',
    'Microsoft lists GB200 NVL72 as the accelerator platform for its ND GB200 V6 virtual machines. Availability varies by region.',
    'Microsoft · Azure ND GB200 V6', 'https://azure.microsoft.com/en-us/blog/microsoft-and-nvidia-accelerate-ai-development-and-performance/'),
  connection('gb200', 'oracle', 'Cloud availability', 'Product', 'Oracle Cloud GB200 racks',
    'Oracle describes GB200 NVL72 racks in its cloud regions. This link covers the platform across OCI.',
    'Oracle · AI infrastructure', 'https://www.oracle.com/ai-infrastructure/'),
  connection('gb200', 'coreweave-plano', 'Cloud availability', 'Product', 'CoreWeave lists GB200 NVL72',
    'CoreWeave publishes pricing for GB200 NVL72 instances. The Plano pin identifies its headquarters and gives no location for these racks.',
    'CoreWeave · instance pricing', 'https://wf.coreweave.com/pricing'),
  connection('rubin', 'meta', 'Partnership', 'Product', 'Meta plans Vera Rubin clusters',
    'Meta described plans to use Vera Rubin clusters under its long-term collaboration with NVIDIA. The companies did not assign this commitment to one campus.',
    'Meta · NVIDIA collaboration', 'https://about.fb.com/news/2026/02/meta-nvidia-announce-long-term-infrastructure-partnership/', 'Reported agreement', '2026-02-17'),
  connection('amd-santa-clara', 'meta', 'Supply', 'Company', 'AMD Instinct agreement with Meta',
    'AMD and Meta announced a multigeneration accelerator agreement. The headline power figure describes the program, with deliveries over time.',
    'AMD · Meta agreement', 'https://ir.amd.com/financial-information/sec-filings/content/0000002488-26-000045/pressreleasedatedfebruary2.htm', 'Reported agreement', '2026-02-24'),
  connection('amd-santa-clara', 'oracle', 'Partnership', 'Company', 'Oracle plans AMD Instinct MI450 infrastructure',
    'Oracle named AMD as the accelerator partner for a planned MI450 cloud supercluster. The launch announcement describes a deployment plan.',
    'Oracle · AMD collaboration', 'https://www.oracle.com/news/announcement/ai-world-oracle-and-amd-expand-partnership-to-help-customers-achieve-next-generation-ai-scale-2025-10-14/', 'Management guidance', '2025-10-14'),
  connection('amd-santa-clara', 'microsoft', 'Cloud availability', 'Product', 'Azure MI300X virtual machines',
    'AMD documents how to provision Instinct MI300X GPUs on Microsoft Azure through the ND MI300X v5 series.',
    'AMD · Azure documentation', 'https://instinct.docs.amd.com/projects/instinct-azure/latest/mi300x.html'),
  connection('amd-santa-clara', 'alphabet', 'Cloud availability', 'Product', 'Google Cloud C3D processors',
    'Google Cloud specifies AMD EPYC Genoa CPUs for its C3D virtual machines.',
    'Google Cloud · Compute Engine specifications', 'https://docs.cloud.google.com/compute/docs/general-purpose-machines'),
  connection('amd-santa-clara', 'amazon', 'Cloud availability', 'Product', 'AWS C6a processors',
    'Amazon documents third-generation AMD EPYC processors in EC2 C6a instances.',
    'AWS · EC2 C6a specifications', 'https://aws.amazon.com/ec2/instance-types/c6a/'),

  connection('cerebras-sunnyvale', 'openai-sf', 'Partnership', 'Company', 'Cerebras inference for OpenAI',
    'OpenAI announced a partnership to use Cerebras compute for inference. The agreement spans capacity deployed in stages.',
    'OpenAI · Cerebras partnership', 'https://openai.com/index/cerebras-partnership/', 'Reported agreement', '2026-01-14'),
  connection('aws-trainium', 'openai-sf', 'Partnership', 'Product', 'OpenAI commits to AWS Trainium',
    'Amazon announced an OpenAI commitment to use Trainium capacity through AWS. The target measures contracted infrastructure rather than installed chips.',
    'Amazon · OpenAI strategic partnership', 'https://press.aboutamazon.com/2026/2/openai-and-amazon-announce-strategic-partnership', 'Reported agreement'),
  connection('microsoft-maia', 'openai-sf', 'Technology context', 'Product', 'Maia 200 for OpenAI models',
    'Microsoft named GPT-5.2 among workloads it planned to run on Maia 200. This describes hosting models and does not imply that OpenAI buys the chips.',
    'Microsoft · Maia 200', 'https://news.microsoft.com/source/emea/features/maia-200-microsoft-ai-accelerator-azure-3/', 'Management guidance'),
  ...processors.map(([id, name]) => connection(id, 'openai-sf', 'Cloud availability', 'Company', name + ' infrastructure for OpenAI',
    'OpenAI lists ' + name + ' as a cloud infrastructure provider for its API and business ChatGPT services. The list identifies processing countries without assigning individual requests to a location.',
    'OpenAI · sub-processor list', 'https://platform.openai.com/subprocessors/', 'Reported', '2026-10-14')),
];
