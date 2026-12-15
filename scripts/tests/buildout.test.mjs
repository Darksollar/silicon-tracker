import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles: [bundle] } = await build({
  entryPoints: ['src/data/buildout.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
});
const { buildoutObservations, buildoutComparisonRows, buildoutCsv, periodKey } =
  await import('data:text/javascript;base64,' + Buffer.from(bundle.text).toString('base64'));

const series = JSON.parse(readFileSync('src/data/series.json', 'utf8'));
const companies = ['alphabet', 'amazon', 'meta', 'microsoft'];
const rows = buildoutObservations(series).filter(row => companies.includes(row.companyId));
const windowRows = (metric, window) => rows.filter(row => row.metric === metric && periodKey(row) === window);

test('four consolidated histories align on actual dates including June fiscal year end', () => {
  const windows = [
    '2024-10-01/2024-12-31', '2025-01-01/2025-03-31', '2025-04-01/2025-06-30', '2025-07-01/2025-09-30',
    '2025-10-01/2025-12-31', '2026-01-01/2026-03-31', '2026-04-01/2026-06-30', '2026-07-01/2026-09-30',
  ];
  for (const window of windows) {
    for (const metric of ['revenue', 'operating-income', 'operating-cash-flow', 'cash-flow-after-ppe']) {
      const compared = buildoutComparisonRows(windowRows(metric, window));
      assert.deepEqual(compared.map(row => row.companyId).sort(), companies, metric + ' ' + window);
    }
  }
  const microsoft = windowRows('revenue', windows[0]).find(row => row.companyId === 'microsoft');
  assert.equal(microsoft.periodLabel, 'FY2025 Q2');
  assert.equal(microsoft.value, 69.632);
});

test('reviewed disclosures supersede overlapping series with original IDs, locators and inputs', () => {
  const reviewed = JSON.parse(readFileSync('src/data/buildout-quarter-review.json', 'utf8'));
  const expected = reviewed.find(row => row.id === 'alphabet-operating-cash-flow-2026-sep');
  const matching = windowRows(expected.metric, periodKey(expected)).filter(row => row.companyId === expected.companyId);
  assert.deepEqual(matching, [expected]);
});

test('derived cash flow retains the same-quarter inputs and supporting filings through export', () => {
  const window = '2024-10-01/2024-12-31';
  const alphabet = metric => windowRows(metric, window).find(row => row.companyId === 'alphabet');
  const cash = alphabet('operating-cash-flow');
  const capex = alphabet('cash-capex');
  const result = alphabet('cash-flow-after-ppe');
  assert.equal(result.evidenceType, 'derived');
  assert.equal(result.value, Number((cash.value - capex.value).toFixed(6)));
  const csv = buildoutCsv([result]);
  for (const row of [cash, capex]) {
    assert(csv.includes(row.formula));
    assert(result.inputs.some(input => input.value === row.value && input.sourceUrl === row.sourceUrl));
    for (const input of row.inputs) assert(csv.includes(input.sourceUrl));
  }
});

test('incompatible units, calendars and annual series stay out of comparisons', () => {
  const revenue = series.find(entry => entry.id === 'microsoft-quarterly-consolidated-revenue');
  for (const patch of [{ calendar: undefined }, { unit: 'US$ million' }, { cadence: 'annual' }]) {
    assert.deepEqual(buildoutObservations([{ ...revenue, ...patch }]), buildoutObservations([]));
  }
});

test('cash capex exports retain both cumulative filing amounts and dates', () => {
  const row = windowRows('cash-capex', '2020-04-01/2020-06-30').find(item => item.companyId === 'alphabet');
  assert.equal(row.value, 5.391);
  const csv = buildoutCsv([row]);
  for (const input of row.inputs) {
    assert.ok(csv.includes(input.sourceUrl) && csv.includes(input.sourceDate) && csv.includes(String(input.value)));
  }
  assert.deepEqual(row.inputs.map(input => input.value), [11.396, 6.005]);
});
