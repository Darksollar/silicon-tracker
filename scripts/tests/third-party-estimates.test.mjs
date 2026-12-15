import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

function validate(estimates, alterSeries = false, alterPrices) {
  const dir = mkdtempSync(join(tmpdir(), 'silicon-estimates-'));
  try {
    mkdirSync(join(dir, 'src/data'), { recursive: true });
    mkdirSync(join(dir, 'scripts'), { recursive: true });
    for (const file of ['series.json', 'hbm-disclosures.json', 'memory-signals.json', 'memory-prices.json', 'data-center-projects.json', 'spending-disclosures.json',
      'buildout-roster.json', 'buildout-financials.json', 'buildout-quarter-review.json', 'buildout-milestones.json', 'buildout-company-context.json',
      'financing-evidence.json', 'circular-financing-supplement.json', 'circular-financing-sites.json', 'financing-instruments.json']) {
      copyFileSync(resolve('src/data', file), join(dir, 'src/data', file));
    }
    if (alterPrices) {
      const path = join(dir, 'src/data/memory-prices.json');
      const markets = JSON.parse(awaitRead(path, 'utf8'));
      alterPrices(markets);
      writeFileSync(path, JSON.stringify(markets));
    }
    if (alterSeries) {
      const data = JSON.parse((awaitRead(join(dir, 'src/data/series.json'))));
      data[0].points[0].evidenceType = 'estimate';
      writeFileSync(join(dir, 'src/data/series.json'), JSON.stringify(data));
    }
    writeFileSync(join(dir, 'src/data/third-party-estimates.json'), JSON.stringify(estimates));
    copyFileSync(resolve('scripts/validate-research-data.mjs'), join(dir, 'scripts/validate-research-data.mjs'));
    return spawnSync(process.execPath, [join(dir, 'scripts/validate-research-data.mjs')], { encoding: 'utf8' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
import { readFileSync as awaitRead } from 'node:fs';
const sample = { id: 'example', companyId: 'nvidia', subject: 'Accelerator shipments', evidenceType: 'estimate', estimateKind: 'historical', qualifier: null, publisher: 'Research publisher', sourceDate: '2026-01-12', sourceUrl: 'https://example.org/report', methodology: 'Publisher model based on supply checks', period: '2025', scope: 'Global shipments of specified products', scopeLevel: 'product', unit: 'units', value: 110, range: { low: 100, high: 120 } };
test('accepts a sourced range and empty register', () => { assert.equal(validate([]).status, 0); assert.equal(validate([sample]).status, 0); });
test('rejects missing publisher, methodology, date and invalid ranges', () => {
  for (const patch of [{ publisher: '' }, { methodology: '' }, { sourceDate: '2026-02-30' }, { range: { low: 120, high: 100 } }, { value: 200 }]) assert.notEqual(validate([{ ...sample, ...patch }]).status, 0);
});
test('requires explicit source attribution for facility scope', () => { assert.notEqual(validate([{ ...sample, scopeLevel: 'facility' }]).status, 0); assert.equal(validate([{ ...sample, scopeLevel: 'facility', facilitySourceEvidence: 'Publisher expressly names the facility.' }]).status, 0); });
test('rejects estimates in reported series', () => { assert.notEqual(validate([], true).status, 0); });

test('validates comparable chart periods and preserves dated revisions', () => {
  const first = { ...sample, chart: { seriesId: 'training-gpus', year: 2025 } };
  const revision = { ...first, id: 'revision', sourceDate: '2026-02-12' };
  assert.equal(validate([first, revision]).status, 0);
  assert.match(validate([first, { ...first, id: 'duplicate' }]).stderr, /duplicates a chart period/);
  assert.match(validate([{ ...first, chart: { ...first.chart, quarter: 5 } }]).stderr, /invalid chart series or calendar period/);
  for (const patch of [
    { publisher: 'Different publisher' },
    { scope: 'Different product scope' },
    { unit: 'revenue' },
    { chart: { ...first.chart, quarter: 1 } },
  ]) assert.match(validate([first, { ...revision, ...patch }]).stderr, /mixes incompatible observations/);
});

test('retail prices preserve evidence type, publication limits and one quote per product per period', () => {
  const invalid = mutate => validate([], false, mutate).stderr;
  assert.match(invalid(([ram]) => { ram.evidenceType = 'reported'; }), /Invalid retail price market/);
  assert.match(invalid(([ram]) => { ram.observations.at(-1).through = 31; }), /Invalid retail prices/);
  assert.match(invalid(([, ssd]) => { ssd.observations[0].prices.pop(); }), /Invalid retail prices/);
  assert.match(invalid(([, ssd]) => { ssd.observations[1].month = ssd.observations[0].month; }), /Invalid retail prices/);
});
