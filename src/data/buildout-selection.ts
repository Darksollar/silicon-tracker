export const buildoutMetrics = {
  'cash-capex': { label: 'Cash capital spending', detail: 'Cash purchases of property and equipment across the company. Noncash lease additions and payment of lease principal are accounted for separately.' },
  'ai-hardware-cash-spending': { label: 'Cash spending on AI hardware', detail: 'The disclosed cash outlay for AI hardware. It can be a component of broader property and equipment purchases.' },
  'compute-operating-expense': { label: 'Compute and infrastructure operating expense', detail: 'Infrastructure costs recognized as operating expenses during the period. Capital spending and future commitments have separate measures.' },
  'lease-inclusive-capex': { label: 'Lease-inclusive capital spending', detail: 'Company-defined capital spending including leases. Check how each issuer treats payments and additions.' },
  'finance-lease-additions': { label: 'Finance lease additions', detail: 'Property and equipment acquired through finance leases during the quarter.' },
  'operating-cash-flow': { label: 'Operating cash flow', detail: 'Consolidated net cash from operating activities.' },
  'cash-flow-after-ppe': { label: 'Operating cash flow less cash capex', detail: 'Operating cash flow minus cash purchases of property and equipment, before lease principal. An explicitly defined free cash flow measure.' },
  revenue: { label: 'Company revenue', detail: 'Consolidated revenue across all businesses.' },
  'operating-income': { label: 'Company operating income', detail: 'Consolidated operating income or loss.' },
  'net-income': { label: 'Company net income or loss', detail: 'Reported net income after nonoperating items and tax. Check whether the issuer reports continuing operations or the whole company.' },
  'cloud-revenue': { label: 'Cloud business revenue', detail: 'Revenue for the named cloud business. Product and service boundaries vary by company.' },
  'cloud-operating-income': { label: 'Cloud segment operating income', detail: 'Operating income for the named cloud segment, using the company’s allocation of costs.' },
  'accelerated-compute-revenue': { label: 'Accelerated compute and hardware revenue', detail: 'Reported accelerator, data center hardware or GPU cloud revenue. Check which products and services each figure covers.' },
  'contract-backlog': { label: 'Contract backlog', detail: 'Contract balance at period end. Check the scope and definition, since remaining performance obligations and issuer-defined backlog can overlap.' },
  'debt-principal': { label: 'Outstanding debt principal', detail: 'Outstanding debt principal as of period end, before deferred financing costs and discounts.' },
  'customer-concentration': { label: 'Largest customer’s share of revenue', detail: 'Share of consolidated quarterly revenue from the largest customer disclosed for that period.' },
  depreciation: { label: 'Depreciation and amortization', detail: 'Check whether the figure includes amortization. Different bases are shown alongside the comparison.' },
};

export type BuildoutMetric = keyof typeof buildoutMetrics;

export interface BuildoutSelection {
  companies: string[];
  measure: BuildoutMetric;
  period: string;
  evidence: string;
  project: string;
  financing?: string;
}

export const defaultBuildoutSelection: BuildoutSelection = {
  companies: ['amazon', 'alphabet', 'microsoft', 'meta'],
  measure: 'cash-capex',
  period: '',
  evidence: '',
  project: '',
};

export function readBuildoutSelection(params: URLSearchParams): BuildoutSelection {
  const measure = params.get('measure') ?? '';
  return {
    companies: params.has('companies') ? [...new Set((params.get('companies') ?? '').split(','))].filter(Boolean) : defaultBuildoutSelection.companies,
    measure: Object.hasOwn(buildoutMetrics, measure) ? measure as BuildoutMetric : defaultBuildoutSelection.measure,
    period: params.get('period') ?? '',
    evidence: params.get('evidence') ?? '',
    project: params.get('case') ?? '',
    financing: params.get('financing') ?? undefined,
  };
}

export function writeBuildoutSelection(params: URLSearchParams, selection: BuildoutSelection) {
  params.set('companies', selection.companies.join(','));
  params.set('measure', selection.measure);
  if (selection.period) params.set('period', selection.period);
  if (selection.evidence) params.set('evidence', selection.evidence);
  if (selection.project) params.set('case', selection.project);
  if (selection.financing) params.set('financing', selection.financing);
}
