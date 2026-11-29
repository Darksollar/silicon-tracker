import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const series = JSON.parse(readFileSync(resolve(root, 'src/data/series.json'), 'utf8'));
const estimates = JSON.parse(readFileSync(resolve(root, 'src/data/third-party-estimates.json'), 'utf8'));
const hbmEvents = JSON.parse(readFileSync(resolve(root, 'src/data/hbm-disclosures.json'), 'utf8'));
const memorySignals = JSON.parse(readFileSync(resolve(root, 'src/data/memory-signals.json'), 'utf8'));
const projects = JSON.parse(readFileSync(resolve(root, 'src/data/data-center-projects.json'), 'utf8'));
const spendingDisclosures = JSON.parse(readFileSync(resolve(root, 'src/data/spending-disclosures.json'), 'utf8'));
const evidenceTypes = new Set(['reported', 'derived', 'guidance', 'announced', 'estimate']);
const projectStatuses = new Set(['announced', 'permitted', 'under construction', 'energized', 'operating']);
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
  if (!project.expectedDates || !project.statusNote) errors.push(project.id + ' needs an expected-date disclosure and a status note.');
  if (!validSourceDate(project.sourceDate) || !validSourceDate(project.statusSourceDate)) errors.push(project.id + ' has an invalid source date.');
  if (!validUrl(project.sourceUrl) || !validUrl(project.statusSourceUrl)) errors.push(project.id + ' has an invalid project or status source URL.');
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

if (errors.length) {
  process.stderr.write(errors.slice(0, 40).join('\n') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('Validated ' + series.length + ' series, ' + observationCount + ' observations (' + derivedCount + ' derived), ' + estimates.length + ' independent estimates, ' + hbmEvents.length + ' HBM milestones, ' + memorySignals.length + ' memory signals, and ' + projects.length + ' data-center projects.\n');
}
