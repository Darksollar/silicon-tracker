import supplemental from './buildout-financials.json';
import reviewedQuarter from './buildout-quarter-review.json';
import rosterData from './buildout-roster.json';
import milestoneData from './buildout-milestones.json';
import contextData from './buildout-company-context.json';
import type { BuildoutMetric } from './buildout-selection';
import type { MetricSeries } from './research-schema';

interface EvidenceInput {
  label: string;
  value?: number;
  sourceDate?: string;
  sourceUrl: string;
}

export interface BuildoutObservation {
  id: string;
  companyId: string;
  metric: BuildoutMetric;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  value: number;
  sourceDate: string;
  sourceUrl: string;
  scope: string;
  definition: string;
  evidenceType: 'reported' | 'derived';
  inputs?: EvidenceInput[];
  locator?: string;
  formula?: string;
  comparison?: string;
}

interface BuildoutCompany {
  id: string;
  name: string;
  group: 'mag7' | 'neocloud' | 'other';
  role: string;
  coverageNote: string;
  sourceUrl: string;
  sourceDate?: string | null;
  signal: string;
  screening: 'included' | 'review';
  reviewedOn: string;
}

interface BuildoutMilestone {
  delivery?: {
    stage: string;
    evidence: 'Reported' | 'Announced';
    unknown: string;
    contractedITMW?: number;
    acceptedITMW?: number;
    measure?: { bucket: string; value: string; scope: string };
  };
  id: string;
  stage: string;
  title: string;
  detail: string;
  eventDate?: string;
  sourceDate: string;
  publisher: string;
  sourceUrl: string;
  locator?: string;
}

interface BuildoutProject {
  id: string;
  title: string;
  location: string;
  companyIds: string[];
  roles: string[];
  projectId?: string;
  assetId?: string;
  events: BuildoutMilestone[];
}

export const buildoutRoster = rosterData as BuildoutCompany[];
export const buildoutProjects = milestoneData as BuildoutProject[];
export const buildoutCompanyContext = contextData;
export const includedBuildoutCompanies = buildoutRoster.filter(company => company.screening === 'included');

const importedSeries = new Map<string, BuildoutMetric>([
  ['alphabet-cash-capex-q', 'cash-capex'],
  ['amzn-capex-q', 'cash-capex'],
  ['meta-cash-capex-q', 'cash-capex'],
  ['msft-capex-q', 'cash-capex'],
  ['google-cloud-q', 'cloud-revenue'],
  ['aws-q', 'cloud-revenue'],
]);

// These consolidated results share calendar quarters. Microsoft names the same
// windows by its June-ending fiscal year. Other issuers need their own date review.
for (const company of ['alphabet', 'amazon', 'meta', 'microsoft']) {
  importedSeries.set(company + '-quarterly-consolidated-revenue', 'revenue');
  importedSeries.set(company + '-quarterly-operating-income', 'operating-income');
  importedSeries.set(company + '-quarterly-operating-cash-flow', 'operating-cash-flow');
}

function isoDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

export const periodKey = (row: BuildoutObservation) => row.periodStart + '/' + row.periodEnd;

export function buildoutComparisonRows(rows: BuildoutObservation[]) {
  const byBasis = new Map<string, BuildoutObservation[]>();
  for (const row of rows) {
    const basis = row.comparison ?? 'standard';
    const group = byBasis.get(basis) ?? [];
    group.push(row);
    byBasis.set(basis, group);
  }
  const standard = byBasis.get('standard') ?? [];
  if (new Set(standard.map(row => row.companyId)).size > 1) return standard;

  // Favor a shared basis when reported alternatives sit beside the comparable rows.
  let best = standard;
  let companyCount = 1;
  for (const group of byBasis.values()) {
    const size = new Set(group.map(row => row.companyId)).size;
    if (size > companyCount) {
      best = group;
      companyCount = size;
    }
  }
  return byBasis.size === 1 ? rows : best;
}

export function buildoutObservations(series: MetricSeries[]) {
  const observations = series.flatMap(entry => {
    const metric = importedSeries.get(entry.id);
    if (!metric || entry.cadence !== 'quarterly' || entry.unit !== 'US$ bn') return [];
    if ((entry.calendar === 'fiscal') !== (entry.company === 'microsoft')) return [];
    return entry.points.flatMap((point): BuildoutObservation[] => {
      if (!point.quarter || (point.evidenceType !== 'reported' && point.evidenceType !== 'derived')) return [];
      const month = entry.calendar === 'fiscal' ? (point.quarter - 1) * 3 - 6 : (point.quarter - 1) * 3;
      return [{
        id: entry.id + '-' + point.year + '-q' + point.quarter,
        companyId: entry.company,
        metric,
        periodLabel: entry.calendar === 'fiscal' ? 'FY' + point.year + ' Q' + point.quarter : 'Q' + point.quarter + ' ' + point.year,
        periodStart: isoDate(point.year, month, 1),
        periodEnd: isoDate(point.year, month + 3, 0),
        value: point.value,
        sourceDate: point.sourceDate,
        sourceUrl: point.sourceUrl,
        scope: point.scope,
        definition: entry.definition,
        evidenceType: point.evidenceType,
        formula: point.derivationNote,
        inputs: point.inputs ?? (point.comparisonSourceUrl ? [
          { label: 'Current cumulative filing', sourceDate: point.sourceDate, sourceUrl: point.sourceUrl },
          { label: 'Previous cumulative filing', sourceDate: point.comparisonSourceDate, sourceUrl: point.comparisonSourceUrl },
        ] : undefined),
      }];
    });
  });
  const indexed = new Map<string, BuildoutObservation>();
  for (const row of [...observations, ...supplemental as BuildoutObservation[], ...reviewedQuarter as BuildoutObservation[]]) {
    indexed.set([row.companyId, row.metric, periodKey(row), row.comparison ?? 'standard'].join('|'), row);
  }
  const cashFlow = [...indexed.values()].flatMap((row): BuildoutObservation[] => {
    if (row.metric !== 'operating-cash-flow' || row.comparison) return [];
    const capex = indexed.get([row.companyId, 'cash-capex', periodKey(row), 'standard'].join('|'));
    if (!capex) return [];
    return [{
      ...row,
      id: row.id + '-less-capex',
      metric: 'cash-flow-after-ppe',
      value: Number((row.value - capex.value).toFixed(6)),
      sourceDate: row.sourceDate > capex.sourceDate ? row.sourceDate : capex.sourceDate,
      sourceUrl: row.sourceDate > capex.sourceDate ? row.sourceUrl : capex.sourceUrl,
      definition: 'Operating cash flow less cash capex, before finance lease principal payments. Capex basis: ' + capex.definition,
      evidenceType: 'derived',
      locator: undefined,
      formula: [
        'Quarterly operating cash flow minus the quarterly cash capex input.',
        row.formula && 'Operating cash flow: ' + row.formula,
        capex.formula && 'Cash capex: ' + capex.formula,
      ].filter(Boolean).join(' '),
      inputs: [
        { label: 'Quarterly operating cash flow', value: row.value, sourceDate: row.sourceDate, sourceUrl: row.sourceUrl },
        ...row.inputs?.map(input => ({ ...input, label: 'Operating cash flow · ' + input.label })) ?? [],
        { label: 'Quarterly cash capex', value: capex.value, sourceDate: capex.sourceDate, sourceUrl: capex.sourceUrl },
        ...capex.inputs?.map(input => ({ ...input, label: 'Cash purchases · ' + input.label })) ?? [],
      ],
    }];
  });
  return [...indexed.values(), ...cashFlow];
}

export function comparisonPeriodLabel(key: string) {
  const [start, end] = key.split('/');
  if (!start || !end) return '';
  const year = Number(start.slice(0, 4));
  const month = Number(start.slice(5, 7)) - 1;
  if (month % 3 === 0 && start === isoDate(year, month, 1) && end === isoDate(year, month + 3, 0)) {
    return 'Q' + (month / 3 + 1) + ' ' + year;
  }
  return buildoutDate(start) + ' – ' + buildoutDate(end);
}

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export function buildoutDate(iso: string) {
  return dateFormat.format(new Date(iso + 'T00:00:00Z'));
}

export function buildoutCsv(rows: BuildoutObservation[]) {
  const fields = ['id', 'company', 'metric', 'period label', 'period start', 'period end', 'value', 'unit', 'scope', 'definition', 'comparison basis', 'evidence type', 'source date', 'source URL', 'locator', 'formula', 'inputs'];
  const records = rows.map(row => [
    row.id, row.companyId, row.metric, row.periodLabel, row.periodStart, row.periodEnd, row.value,
    row.metric === 'customer-concentration' ? 'percent' : 'USD billions',
    row.scope, row.definition, row.comparison ?? 'standard', row.evidenceType, row.sourceDate, row.sourceUrl,
    row.locator, row.formula, row.inputs ? JSON.stringify(row.inputs) : '',
  ]);
  return csv([fields, ...records]);
}

export function buildoutTimelineCsv(project: BuildoutProject) {
  return csv([
    ['project', 'site or program', 'location', 'event id', 'stage', 'event date', 'disclosure date', 'title', 'detail', 'publisher', 'source URL', 'locator', 'tracked companies', 'roles'],
    ...project.events.map(event => [project.id, project.title, project.location, event.id, event.stage, event.eventDate, event.sourceDate,
      event.title, event.detail, event.publisher, event.sourceUrl, event.locator, project.companyIds.join(' / '), project.roles.join(' / ')]),
  ]);
}

function csv(records: (string | number | undefined)[][]) {
  return records.map(record => record.map(cell => {
    let string = String(cell ?? '');
    if (typeof cell === 'string' && /^[=+\-@\t\r]/.test(string)) string = "'" + string;
    return '"' + string.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n') + '\r\n';
}
