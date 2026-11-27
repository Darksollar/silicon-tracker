import type { EvidenceTier } from './schema';

export interface VerificationRecord {
  tier: EvidenceTier;
  note: string;
}

const primary = 'Primary filing, company release, regulator or company document.';
const secondary = 'Secondary reporting or research; not a company filing.';
const estimate = 'Market estimate, channel check or reported plan.';
const inferred = 'Industry-structure inference; no disclosed contract or shipment.';

export const relationshipVerification: Record<string, VerificationRecord> = {
  'zeiss-asml-optics': { tier: 'Primary', note: 'ZEISS and ASML collaboration disclosure.' },
  'tsmc-esmc-venture': { tier: 'Primary', note: 'TSMC joint-venture groundbreaking release.' },
  'phoenix-amkor': { tier: 'Primary', note: 'TSMC and Amkor 2024 Arizona memorandum.' },
  'sk-rubin': { tier: 'Primary', note: 'SK hynix and NVIDIA letters of intent.' },
  'rubin-dalles': { tier: 'Primary', note: 'Google Cloud availability documentation.' },
  'phoenix-blackwell': { tier: 'Primary', note: 'NVIDIA first U.S. Blackwell wafer disclosure.' },
  'blackwell-ashburn': { tier: 'Primary', note: 'Google Cloud A4X availability documentation.' },
  'sk-nvidia': { tier: 'Primary', note: 'NVIDIA supplier disclosure naming SK hynix.' },
  'tsmc-packaging': { tier: 'Secondary', note: 'Technology context; specific GB200 packaging site undisclosed.' },
  'asml-tsmc': { tier: 'Primary', note: 'TSMC EUV customer co-investment release.' },
  'sk-tsmc-hbm4': { tier: 'Primary', note: 'SK hynix and TSMC HBM4 memorandum.' },
  'asml-intel-highna': { tier: 'Primary', note: 'ASML/Intel High-NA high-volume logic release.' },
  'tsmc-asml-photomask': { tier: 'Secondary', note: 'Trade-press report of a joint photomask initiative.' },
  'trumpf-asml-laser': { tier: 'Secondary', note: 'Digitimes describes TRUMPF as an ASML supplier.' },
  'cymer-asml-source': { tier: 'Primary', note: 'ASML owns Cymer and operates the San Diego light-source site.' },
  'applied-tsmc-epic': { tier: 'Primary', note: 'Applied Materials and TSMC joint EPIC Center release.' },
  'tsmc-award-applied': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-asm': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-asml': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-kla': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-lam': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-shinetsu': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-sumco': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-tel': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-tok': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'tsmc-award-spil': { tier: 'Secondary', note: 'TSMC award list republished by Design & Reuse.' },
  'asml-skhynix-euv': { tier: 'Primary', note: 'SK hynix release says ASML EXE:5200B High-NA EUV was assembled at M16 in Icheon.' },
  'nvidia-semco-abf': { tier: 'Primary', note: 'SEMCO and NVIDIA ABF substrate release.' },
  'nvidia-ibiden-abf': { tier: 'Primary', note: 'NVIDIA release names Ibiden as a supply-chain partner.' },
  'nvidia-unimicron-abf': { tier: 'Primary', note: 'NVIDIA release names Unimicron as a supply-chain partner.' },
  'nvidia-amkor-packaging': { tier: 'Primary', note: 'NVIDIA release names Amkor as a supply-chain partner.' },
  'nvidia-spil-packaging': { tier: 'Primary', note: 'NVIDIA release names Siliconware as a supply-chain partner.' },
  'nvidia-kyec-test': { tier: 'Primary', note: 'NVIDIA release names King Yuan Electronics as a supply-chain partner.' },
  'tsmc-apple-arizona': { tier: 'Secondary', note: 'Reuters-sourced report of more than 100 million Apple chips in 2026.' },
  'amkor-apple-arizona': { tier: 'Secondary', note: 'Reported Apple early-customer role at Amkor Peoria.' },
  'tsmc-amkor-10yr': { tier: 'Secondary', note: 'Reported 10-year Arizona packaging agreement.' },
  'tsmc-openai-investment': { tier: 'Secondary', note: 'Reported board approval of up to $1 billion in OpenAI and Anthropic investments.' },
  'tsmc-nvidia-cowos': { tier: 'Estimate', note: 'Channel-check report of CoWoS capacity and pricing pressure.' },
  'samsung-taylor-amd': { tier: 'Estimate', note: 'Reported Fab 2 allocation; not confirmed by AMD or Samsung filings.' },
  'samsung-taylor-nvidia': { tier: 'Estimate', note: 'Reported Fab 2 HBM base-die link; not confirmed by NVIDIA or Samsung filings.' },
  'skhynix-nvidia-hbm4': { tier: 'Primary', note: 'SK hynix HBM4 ramp and NVIDIA Rubin HBM4 specification.' },
  'micron-nvidia-hbm': { tier: 'Primary', note: 'NVIDIA supplier disclosure naming Micron and Micron filing.' },
  'cxmt-huawei-hbm': { tier: 'Estimate', note: 'Reported Huawei HBM shipments and CXMT yield; direct supply link unconfirmed.' },
  'amd-openai-6gw': { tier: 'Primary', note: 'AMD and OpenAI 6 GW agreement release.' },
  'broadcom-openai-jalapeno': { tier: 'Primary', note: 'OpenAI and Broadcom custom accelerator release.' },
  'google-openai-tpu': { tier: 'Estimate', note: 'Bloomberg-reported plan; not confirmed by Google or OpenAI.' },
  'stargate-abilene-oracle-oci': { tier: 'Primary', note: 'Crusoe, OpenAI and Oracle disclosures establish OCI operation and rack deployment at the Abilene Stargate campus; this does not establish Oracle ownership.' },
  'openai-stargate-abilene': { tier: 'Primary', note: 'OpenAI and Oracle identify Abilene as the same Stargate/Oracle campus and document their distinct project and workload roles.' },
  'samsung-taylor-tesla': { tier: 'Primary', note: 'Samsung’s official disclosure confirms the company-level contract with Tesla; product, factory and delivery terms are not disclosed.' },
  'nvidia-coreweave-rubin': { tier: 'Primary', note: 'NVIDIA release says Vera Rubin is running at CoreWeave.' },
  'nvidia-oracle-rubin': { tier: 'Primary', note: 'NVIDIA confirms Vera Rubin availability on OCI; the disclosure does not identify an Oracle campus or rack route.' },
  'nvidia-microsoft-rubin': { tier: 'Primary', note: 'NVIDIA release says Vera Rubin is running at Microsoft Azure.' },
  'foxconn-nvidia-racks': { tier: 'Secondary', note: 'Foxconn AI-server reporting and Foxconn/Bull release naming NVIDIA.' },
  'foxconn-bull-europe': { tier: 'Primary', note: 'Foxconn and Bull European Vera Rubin release.' },
  'vertiv-nvidia-dsx': { tier: 'Primary', note: 'Vertiv and NVIDIA DSX reference-design release.' },
  'constellation-microsoft': { tier: 'Secondary', note: 'Reported 20-year Crane nuclear PPA; not the companies’ filing.' },
  'constellation-google': { tier: 'Secondary', note: 'Reported 3.6 GW, 20-year power agreement.' },
  'constellation-amazon': { tier: 'Secondary', note: 'Reported 20-year, 690 MW nuclear agreement.' },
  'gevernova-pjm': { tier: 'Secondary', note: 'Market context from GE Vernova backlog reporting and PJM monitor coverage.' },
};
