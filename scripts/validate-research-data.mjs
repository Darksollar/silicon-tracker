import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const series = JSON.parse(readFileSync(resolve(root, 'src/data/series.json'), 'utf8'));
const hbmEvents = JSON.parse(readFileSync(resolve(root, 'src/data/hbm-disclosures.json'), 'utf8'));
const evidenceTypes = new Set(['reported', 'derived', 'guidance', 'announced', 'estimate']);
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

if (errors.length) {
  process.stderr.write(errors.slice(0, 40).join('\n') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('Validated ' + series.length + ' series, ' + observationCount + ' observations (' + derivedCount + ' derived), and ' + hbmEvents.length + ' dated HBM milestones.\n');
}
