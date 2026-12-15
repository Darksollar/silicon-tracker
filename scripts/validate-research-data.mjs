import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const series = JSON.parse(readFileSync(resolve(root, 'src/data/series.json'), 'utf8'));
const estimates = JSON.parse(readFileSync(resolve(root, 'src/data/third-party-estimates.json'), 'utf8'));
const hbmEvents = JSON.parse(readFileSync(resolve(root, 'src/data/hbm-disclosures.json'), 'utf8'));
const priceMarkets = JSON.parse(readFileSync(resolve(root, 'src/data/memory-prices.json'), 'utf8'));
const memorySignals = JSON.parse(readFileSync(resolve(root, 'src/data/memory-signals.json'), 'utf8'));
const projects = JSON.parse(readFileSync(resolve(root, 'src/data/data-center-projects.json'), 'utf8'));
const spendingDisclosures = JSON.parse(readFileSync(resolve(root, 'src/data/spending-disclosures.json'), 'utf8'));
const buildoutRoster = JSON.parse(readFileSync(resolve(root, 'src/data/buildout-roster.json'), 'utf8'));
const buildoutFinancials = ['buildout-financials', 'buildout-quarter-review'].flatMap(name => JSON.parse(readFileSync(resolve(root, 'src/data', name + '.json'), 'utf8')));
const buildoutCases = JSON.parse(readFileSync(resolve(root, 'src/data/buildout-milestones.json'), 'utf8'));
const buildoutCompanyContext = JSON.parse(readFileSync(resolve(root, 'src/data/buildout-company-context.json'), 'utf8'));
const financingEvidence = JSON.parse(readFileSync(resolve(root, 'src/data/financing-evidence.json'), 'utf8'));
const financingSupplement = JSON.parse(readFileSync(resolve(root, 'src/data/circular-financing-supplement.json'), 'utf8'));
const financingSites = JSON.parse(readFileSync(resolve(root, 'src/data/circular-financing-sites.json'), 'utf8'));
const financingInstruments = JSON.parse(readFileSync(resolve(root, 'src/data/financing-instruments.json'), 'utf8'));
const evidenceTypes = new Set(['reported', 'derived', 'guidance', 'announced', 'estimate']);
const projectStatuses = new Set(['announced', 'permitted', 'under construction', 'energized', 'operating']);
const projectScopes = new Set(['single campus', 'campus expansion', 'multi-campus program', 'AI cluster']);
const memorySignalKinds = new Set(['capacity_expansion', 'customer_commitment']);
const errors = [];

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function validUrl(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function validSourceDate(value) {
  if (validDate(value)) return true;
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

if (!Array.isArray(series) || !series.length) errors.push('Metric series data must be a non-empty array.');
const seriesIds = new Set();
let observationCount = 0;
let derivedCount = 0;
for (const metric of series) {
  if (seriesIds.has(metric.id)) errors.push('Duplicate metric series id: ' + metric.id);
  seriesIds.add(metric.id);
  if (!metric.unit || !metric.scope) errors.push(metric.id + ' needs a series unit and scope.');
  for (const point of metric.points ?? []) {
    observationCount += 1;
    const label = metric.id + ' ' + point.year + (point.quarter ? ' Q' + point.quarter : '');
    if (!evidenceTypes.has(point.evidenceType)) errors.push(label + ' has an invalid evidence type.');
    if (point.evidenceType === 'estimate') errors.push(label + ' is an estimate: use the separate third-party estimate register.');
    if (!point.unit || !point.scope) errors.push(label + ' is missing its unit or scope.');
    if (!validDate(point.sourceDate)) errors.push(label + ' has an invalid source date.');
    if (!validUrl(point.sourceUrl)) errors.push(label + ' has an invalid source URL.');
    if ('source' in point || 'comparisonSource' in point) errors.push(label + ' uses a legacy source field.');
    if (point.evidenceType === 'derived') {
      derivedCount += 1;
      if (['alphabet-cash-capex-q', 'meta-cash-capex-q', 'micron-capex-q', 'micron-rev-q'].includes(metric.id)) {
        const inputs = point.inputs;
        if (!Array.isArray(inputs) || inputs.length !== 2 || inputs.some((input, i) => {
          const filing = i ? point.comparisonSourceUrl : point.sourceUrl;
          return !input?.label || !Number.isFinite(input.value) || !validUrl(input.sourceUrl) ||
            input.sourceDate !== (i ? point.comparisonSourceDate : point.sourceDate) ||
            input.sourceUrl.slice(0, input.sourceUrl.lastIndexOf('/')) !== filing?.slice(0, filing.lastIndexOf('/'));
        }) || Math.abs(inputs[0].value - inputs[1].value - point.value) > 1e-6) {
          errors.push(label + ' needs two dated cumulative filing inputs that reconcile to the standalone quarter.');
        }
      }
      if (!point.derivationNote || !point.comparisonSourceUrl || !validDate(point.comparisonSourceDate)) {
        errors.push(label + ' is derived but lacks a formula or dated input source.');
      }
    } else if (point.derivationNote) {
      errors.push(label + ' has a derivation note without a derived evidence label.');
    }
    if (point.comparisonSourceUrl && (!validUrl(point.comparisonSourceUrl) || !validDate(point.comparisonSourceDate))) {
      errors.push(label + ' has an invalid comparison source or source date.');
    }
  }
}

if (!Array.isArray(estimates)) errors.push('Third-party estimates must be an array.');
const estimateIds = new Set();
const estimateSeries = new Map();
for (const row of Array.isArray(estimates) ? estimates : []) {
  if (!row.id || estimateIds.has(row.id)) errors.push('Missing or duplicate estimate id: ' + row.id);
  estimateIds.add(row.id);
  if (row.evidenceType !== 'estimate') errors.push(row.id + ' must be labeled estimate.');
  if (!['historical', 'forecast'].includes(row.estimateKind)) errors.push(row.id + ' requires a historical or forecast label.');
  if (![null, 'approximately', 'more than'].includes(row.qualifier)) errors.push(row.id + ' has an invalid estimate qualifier.');
  if (row.range !== null && row.qualifier !== null) errors.push(row.id + ' cannot apply a qualifier to a range.');
  for (const field of ['companyId', 'subject', 'publisher', 'methodology', 'period', 'scope', 'unit']) {
    if (typeof row[field] !== 'string' || !row[field].trim()) errors.push(row.id + ' is missing ' + field + '.');
  }
  if (!validDate(row.sourceDate) || !validUrl(row.sourceUrl)) errors.push(row.id + ' has an invalid publication date or URL.');
  if (!['global', 'company', 'product', 'facility', 'regional'].includes(row.scopeLevel)) errors.push(row.id + ' has an invalid scope level.');
  if (row.scopeLevel === 'facility' && (typeof row.facilitySourceEvidence !== 'string' || !row.facilitySourceEvidence.trim())) errors.push(row.id + ' needs explicit source evidence for facility-level scope.');
  if (row.value !== null && (!Number.isFinite(row.value) || row.value < 0)) errors.push(row.id + ' has an invalid estimate value.');
  if (row.range !== null && (!Number.isFinite(row.range?.low) || !Number.isFinite(row.range?.high) || row.range.low < 0 || row.range.low > row.range.high)) errors.push(row.id + ' has an invalid range.');
  if (row.value === null && row.range === null) errors.push(row.id + ' needs a value or a range.');
  if (row.value !== null && row.range && (row.value < row.range.low || row.value > row.range.high)) errors.push(row.id + ' has a value outside its range.');
  if ('chart' in row) {
    const { seriesId, year, quarter } = row.chart ?? {};
    if (typeof seriesId !== 'string' || !seriesId.trim() || !Number.isInteger(year) || year < 1900 || year > 9999
      || (quarter !== undefined && ![1, 2, 3, 4].includes(quarter))) {
      errors.push(row.id + ' has an invalid chart series or calendar period.');
      continue;
    }
    const definition = JSON.stringify([row.companyId, row.subject, row.publisher, row.scope, row.scopeLevel, row.unit, quarter !== undefined]);
    const series = estimateSeries.get(seriesId) ?? { definition, periods: new Set() };
    estimateSeries.set(seriesId, series);
    if (series.definition !== definition) errors.push(row.id + ' mixes incompatible observations in chart series ' + seriesId + '.');
    const periodAndPublication = [year, quarter, row.sourceDate].join('/');
    if (series.periods.has(periodAndPublication)) errors.push(row.id + ' duplicates a chart period and publication date in ' + seriesId + '.');
    series.periods.add(periodAndPublication);
  }
}

if (!Array.isArray(hbmEvents) || !hbmEvents.length) errors.push('HBM disclosure data must be a non-empty array.');
const eventIds = new Set();
for (const event of hbmEvents) {
  if (eventIds.has(event.id)) errors.push('Duplicate HBM milestone id: ' + event.id);
  eventIds.add(event.id);
  if (!evidenceTypes.has(event.evidenceType)) errors.push(event.id + ' has an invalid evidence type.');
  if (event.unit !== 'milestone') errors.push(event.id + ' must use the categorical milestone unit.');
  if ('value' in event || 'outputCount' in event) errors.push(event.id + ' must not encode a production or shipment count.');
  if (!validDate(event.sourceDate)) errors.push(event.id + ' has an invalid disclosure date.');
  if (!validUrl(event.sourceUrl)) errors.push(event.id + ' has an invalid source URL.');
  if (!event.companyName || !event.product || !event.scope || !event.milestoneWindow) errors.push(event.id + ' is missing its company, product, scope, or milestone window.');
}

if (!Array.isArray(memorySignals) || !memorySignals.length) errors.push('Memory signal data must be a non-empty array.');
const signalIds = new Set();
for (const signal of memorySignals) {
  if (signalIds.has(signal.id)) errors.push('Duplicate memory signal id: ' + signal.id);
  signalIds.add(signal.id);
  if (!signal.companyId || !signal.companyName || !signal.headline) errors.push(signal.id + ' is missing its company or headline.');
  if (!memorySignalKinds.has(signal.kind)) errors.push(signal.id + ' has an invalid memory signal kind.');
  if (!evidenceTypes.has(signal.evidenceType)) errors.push(signal.id + ' has an invalid evidence type.');
  if (!signal.period || !signal.scope || !signal.scopeLevel || !signal.productScope || !signal.summary) errors.push(signal.id + ' is missing period, scope, scope level, product scope, or summary.');
  if (!['company-wide', 'facility', 'site-program', 'product-portfolio'].includes(signal.scopeLevel)) errors.push(signal.id + ' has an invalid scope level.');
  if (typeof signal.hbmSpecific !== 'boolean') errors.push(signal.id + ' must explicitly state whether it is HBM-specific.');
  if (!signal.hbmSpecific && !/not HBM|no HBM|HBM-specific|product-by-product allocation/i.test(signal.productScope)) {
    errors.push(signal.id + ' is not HBM-specific but does not explain the product allocation limit.');
  }
  if (!validDate(signal.sourceDate) || !validUrl(signal.sourceUrl)) errors.push(signal.id + ' has an invalid source date or URL.');
  if (signal.metric !== null && (!Number.isFinite(signal.metric?.value) || !signal.metric?.unit || signal.metric.value < 0)) {
    errors.push(signal.id + ' has an invalid metric value or unit.');
  }
}

if (!Array.isArray(projects) || !projects.length) errors.push('Data-center project data must be a non-empty array.');
const projectIds = new Set();
for (const project of projects) {
  if (projectIds.has(project.id)) errors.push('Duplicate data-center project id: ' + project.id);
  projectIds.add(project.id);
  if (!project.name || !project.location || !project.country || !project.owner) errors.push(project.id + ' is missing a name, location, country, or owner/sponsor statement.');
  if (!Array.isArray(project.partners) || !Array.isArray(project.capacities)) errors.push(project.id + ' must include partners and capacity arrays.');
  if (!projectStatuses.has(project.status)) errors.push(project.id + ' has an invalid pipeline status.');
  if (!projectScopes.has(project.scope)) errors.push(project.id + ' has an invalid pipeline scope.');
  if (!project.expectedDates || !project.statusNote) errors.push(project.id + ' needs an expected-date disclosure and a status note.');
  if (!validSourceDate(project.sourceDate) || !validSourceDate(project.statusSourceDate)) errors.push(project.id + ' has an invalid source date.');
  if (!validUrl(project.sourceUrl) || !validUrl(project.statusSourceUrl)) errors.push(project.id + ' has an invalid project or status source URL.');
  for (const source of project.additionalSources ?? []) {
    if (!source.label || (source.date && !validSourceDate(source.date)) || !validUrl(source.url)) errors.push(project.id + ' has an invalid additional source.');
  }
  for (const capacity of project.capacities ?? []) {
    if (!capacity.label || !capacity.basis || !capacity.scope) errors.push(project.id + ' has a capacity item missing its label, basis, or scope.');
    if (capacity.value !== null && (!Number.isFinite(capacity.value) || capacity.value < 0)) errors.push(project.id + ' has an invalid disclosed capacity value.');
    if (capacity.unit !== null && !['MW', 'GW'].includes(capacity.unit)) errors.push(project.id + ' has an unsupported capacity unit.');
    if ((capacity.sourceDate || capacity.sourceUrl) && (!validSourceDate(capacity.sourceDate) || !validUrl(capacity.sourceUrl))) errors.push(project.id + ' has an invalid capacity-specific source or date.');
  }
}

const spendingIds = new Set();
for (const row of spendingDisclosures) {
  if (!row.id || spendingIds.has(row.id)) errors.push('Missing or duplicate spending disclosure id: ' + row.id);
  spendingIds.add(row.id);
  if (!row.companyId || !['guidance', 'reported'].includes(row.type) || !row.period || !row.value || !row.unit || !row.scope || !row.note) errors.push(row.id + ' has incomplete spending disclosure fields.');
  if (!validDate(row.sourceDate) || !validUrl(row.sourceUrl)) errors.push(row.id + ' has an invalid source date or URL.');
}

const buildoutCompanies = new Set();
for (const row of buildoutRoster) {
  if (!row.id || buildoutCompanies.has(row.id)) errors.push('Missing or duplicate buildout company id: ' + row.id);
  buildoutCompanies.add(row.id);
  if (!row.name || !row.role || !row.coverageNote || !row.signal || !['mag7', 'neocloud', 'other'].includes(row.group) || !['included', 'review'].includes(row.screening)) {
    errors.push(row.id + ' has incomplete buildout roster fields.');
  }
  if (!validDate(row.reviewedOn) || !validDate(row.sourceDate) || row.reviewedOn < row.sourceDate || !validUrl(row.sourceUrl)) {
    errors.push(row.id + ' has an invalid buildout review or source.');
  }
}
const buildoutMetrics = new Set(['cash-capex', 'lease-inclusive-capex', 'finance-lease-additions', 'operating-cash-flow', 'revenue',
  'operating-income', 'cloud-revenue', 'cloud-operating-income', 'accelerated-compute-revenue', 'contract-backlog', 'debt-principal',
  'customer-concentration', 'depreciation', 'ai-hardware-cash-spending', 'compute-operating-expense', 'net-income']);
const buildoutIds = new Set();
const buildoutObservations = new Set();
for (const row of buildoutFinancials) {
  const key = [row.companyId, row.metric, row.periodStart, row.periodEnd, row.comparison].join('|');
  if (!row.id || buildoutIds.has(row.id) || buildoutObservations.has(key)) errors.push('Missing or duplicate buildout observation: ' + row.id);
  buildoutIds.add(row.id);
  buildoutObservations.add(key);
  if (!buildoutCompanies.has(row.companyId) || !buildoutMetrics.has(row.metric) || !row.periodLabel || !row.scope || !row.definition ||
    !Number.isFinite(row.value) || (row.metric === 'customer-concentration' && (row.value < 0 || row.value > 100)) ||
    !['reported', 'derived'].includes(row.evidenceType)) errors.push(row.id + ' has incomplete buildout observation fields.');
  if (!validDate(row.periodStart) || !validDate(row.periodEnd) || !validDate(row.sourceDate) ||
    row.periodStart >= row.periodEnd || row.periodEnd > row.sourceDate || !validUrl(row.sourceUrl)) {
    errors.push(row.id + ' has an invalid buildout period or source.');
  }
  if (row.evidenceType === 'derived' && (!row.formula || !row.inputs?.length ||
    row.inputs.some(input => !input.label || !Number.isFinite(input.value) || !validDate(input.sourceDate) || !validUrl(input.sourceUrl)))) {
    errors.push(row.id + ' is missing a reproducible buildout derivation.');
  }
}
const contextIds = new Set();
for (const row of buildoutCompanyContext) {
  if (!row.id || contextIds.has(row.id) || !buildoutCompanies.has(row.companyId) || !row.title || !row.period || !row.detail ||
    !validDate(row.sourceDate) || !validUrl(row.sourceUrl)) errors.push('Incomplete or duplicate buildout context: ' + row.id);
  contextIds.add(row.id);
}

const caseIds = new Set();
const buildoutEventIds = new Set();
for (const row of buildoutCases) {
  if (!row.id || caseIds.has(row.id) || !row.title || !row.location || !row.roles?.length || !row.events?.length) {
    errors.push('Incomplete or duplicate buildout timeline: ' + row.id);
  }
  caseIds.add(row.id);
  if (!row.companyIds?.length || row.companyIds.some(id => !buildoutCompanies.has(id)) || (row.projectId && !projectIds.has(row.projectId))) {
    errors.push(row.id + ' references an unknown buildout company or pipeline project.');
  }
  for (const event of row.events ?? []) {
    if (!event.id || buildoutEventIds.has(event.id) || !event.title || !event.detail || !event.publisher ||
      !(projectStatuses.has(event.stage) || ['revised', 'contracted'].includes(event.stage))) errors.push('Incomplete or duplicate buildout event: ' + event.id);
    if (row.events.some(item => item.delivery)) {
      const d = event.delivery;
      if (!d?.stage || !d.unknown || !['Reported', 'Announced'].includes(d.evidence) ||
        (d.measure && (!d.measure.bucket || !d.measure.value || !d.measure.scope)) ||
        (d.measure?.bucket === 'Operation' && (event.stage !== 'operating' || d.evidence !== 'Reported'))) {
        errors.push('Incomplete or inconsistent delivery milestone: ' + event.id);
      }
    }
    const { contractedITMW, acceptedITMW, measure } = event.delivery ?? {};
    if (contractedITMW !== undefined && (!Number.isFinite(contractedITMW) || contractedITMW <= 0 || event.stage !== 'contracted' ||
      row.events.filter(item => item.delivery?.contractedITMW !== undefined).length !== 1)) {
      errors.push('Expected one positive contracted IT load per delivery comparison: ' + event.id);
    }
    if (acceptedITMW !== undefined) {
      const contract = row.events.find(item => item.sourceDate <= event.sourceDate && item.delivery?.contractedITMW);
      if (!contract || measure?.bucket !== 'Operation' || !Number.isFinite(acceptedITMW) || acceptedITMW <= 0 ||
        acceptedITMW > contract.delivery.contractedITMW || measure.value !== acceptedITMW + ' MW') {
        errors.push('Accepted IT load must match the operating figure and a disclosed project contract: ' + event.id);
      }
    }
    buildoutEventIds.add(event.id);
    if (!validDate(event.sourceDate) || !validUrl(event.sourceUrl) || (event.eventDate && (!validDate(event.eventDate) || event.eventDate > event.sourceDate))) {
      errors.push(event.id + ' has an invalid buildout milestone date or source.');
    }
  }
}

const financingCases = new Set();
const financingTransactions = new Set();
const coveredFinancingCases = new Set();
const financingUnits = new Set(['USD million', 'USD billion', 'EUR million', 'GW', 'GW IT load', 'GW equivalent',
  'MW', 'MW critical IT capacity', 'million TPUs', 'shares', 'million shares', 'percent']);
const financingDateLabels = new Set(['Agreed', 'Announced', 'As of', 'Closed', 'Issued', 'Period ended']);
const instrumentTypes = ['credit', 'equity', 'services', 'supply'];
const classifiedInstruments = Object.values(financingInstruments).flat();
const instrumentNames = new Set(classifiedInstruments);
if (Object.keys(financingInstruments).sort().join('|') !== instrumentTypes.join('|') ||
  instrumentNames.size !== classifiedInstruments.length || classifiedInstruments.some(name => typeof name !== 'string' || !name)) {
  errors.push('Financing instruments require one supported category each.');
}
if (!validDate(financingEvidence.reviewedOn)) errors.push('Financing evidence requires a review date.');
for (const row of [...financingEvidence.cases, ...financingSupplement.cases]) {
  if (!row.id || financingCases.has(row.id) || !row.title || !row.summary ||
    (row.projectId && !projectIds.has(row.projectId)) || (row.timelineId && !caseIds.has(row.timelineId))) {
    errors.push('Incomplete, duplicate or unlinked financing case: ' + row.id);
  }
  financingCases.add(row.id);
}
for (const row of [...financingEvidence.transactions, ...financingSupplement.transactions]) {
  if (!row.id || financingTransactions.has(row.id) || !financingCases.has(row.case) || !row.from_entity || !row.to_entity ||
    !row.relationship || !row.status || !row.note || !row.source_locator || !validUrl(row.source_url) ||
    (row.supporting_source_url && !validUrl(row.supporting_source_url))) {
    errors.push('Incomplete or duplicate financing record: ' + row.id);
  }
  if (!instrumentNames.has(row.relationship)) errors.push('Unclassified financing instrument: ' + row.id);
  if (row.value === null ? row.unit !== null : !Number.isFinite(row.value) || row.value < 0 || !financingUnits.has(row.unit)) {
    errors.push('Invalid financing amount or unit: ' + row.id);
  }
  if ((row.event_date !== null && (!validDate(row.event_date) || row.event_date > financingEvidence.reviewedOn)) ||
    (row.event_month && (row.event_date !== null || !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.event_month) ||
      row.event_month > financingEvidence.reviewedOn.slice(0, 7))) ||
    (row.date_label && (!financingDateLabels.has(row.date_label) || (!row.event_date && !row.event_month)))) {
    errors.push('Invalid financing date: ' + row.id);
  }
  financingTransactions.add(row.id);
  coveredFinancingCases.add(row.case);
}
for (const id of financingCases) {
  if (!coveredFinancingCases.has(id)) errors.push('Financing case has no transactions: ' + id);
}
for (const [party, entry] of Object.entries(financingSites)) {
  const projects = entry.projectIds ?? [];
  const assets = entry.assetIds ?? [];
  if (!party || !(projects.length || assets.length) || projects.some(id => !projectIds.has(id)) ||
    new Set(projects).size !== projects.length || new Set(assets).size !== assets.length) {
    errors.push('Invalid financing infrastructure links: ' + party);
  }
}

let quoteCount = 0;
const priceTypes = new Map([['ram', 'estimate'], ['ssd', 'reported']]);
for (const market of priceMarkets) {
  const { id, products, observations, sourceDate } = market;
  if (!priceTypes.has(id) || market.evidenceType !== priceTypes.get(id) ||
    !validDate(sourceDate) || !validUrl(market.url) || !market.publisher || !market.method || !market.label || !market.unit ||
    !products.length || products.some(name => !name) || new Set(products).size !== products.length || observations.length < 2) {
    errors.push('Invalid retail price market or source: ' + id);
  }
  priceTypes.delete(id);
  let previous = '';
  for (const { month, through, prices } of observations) {
    const end = month + '-' + String(through ?? 1).padStart(2, '0');
    if (!validDate(end) || month <= previous || end > sourceDate ||
      (through !== undefined && !Number.isInteger(through)) ||
      prices.length !== products.length || prices.some(value => !Number.isFinite(value) || value <= 0)) {
      errors.push('Invalid retail prices or period: ' + id + ' ' + month);
    }
    previous = month;
    quoteCount += prices.length;
  }
}
if (priceTypes.size) errors.push('Missing retail price markets: ' + [...priceTypes.keys()].join(', '));

if (errors.length) {
  process.stderr.write(errors.slice(0, 40).join('\n') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('Validated ' + quoteCount + ' retail prices across ' + priceMarkets.length + ' markets.\n');
  process.stdout.write('Validated ' + series.length + ' series, ' + observationCount + ' observations (' + derivedCount + ' derived), ' + estimates.length + ' independent estimates, ' + hbmEvents.length + ' HBM milestones, ' + memorySignals.length + ' memory signals, and ' + projects.length + ' data-center projects.\n');
  process.stdout.write('Validated ' + buildoutRoster.length + ' buildout companies, ' + buildoutFinancials.length + ' supplemental financial observations, ' + contextIds.size + ' company context records, and ' + buildoutEventIds.size + ' deployment events.\n');
  process.stdout.write('Validated ' + financingCases.size + ' financing cases and ' + financingTransactions.size + ' transaction records.\n');
}
