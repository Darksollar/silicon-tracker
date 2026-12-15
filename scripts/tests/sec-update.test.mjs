import assert from 'node:assert/strict';
import { test } from 'node:test';
import { propose } from '../sec-facts.mjs';

// Synthetic USD amounts. Microsoft's year starts July 1.
const recent = {
  accessionNumber: ['0000950170-25-099999', '0000950170-25-055555'],
  form: ['10-K', '10-Q'],
  reportDate: ['2025-06-30', '2025-03-31'],
  filingDate: ['2025-07-30', '2025-04-30'],
  primaryDocument: ['msft-20250630.htm', 'msft-20250331.htm'],
};
function fact(index, billions) {
  return {
    start: '2024-07-01', end: recent.reportDate[index], val: billions * 1e9,
    accn: recent.accessionNumber[index], form: recent.form[index], filed: recent.filingDate[index],
    fy: 2025, fp: index ? 'Q3' : 'FY',
  };
}
function proposals(cash, purchases = [], baseline = []) {
  const facts = { 'us-gaap': {
    NetCashProvidedByUsedInOperatingActivities: { units: { USD: cash } },
    PaymentsToAcquirePropertyPlantAndEquipment: { units: { USD: purchases } },
  } };
  return propose('microsoft', { cik: '0000789019', filings: { recent } }, { cik: 789019, facts }, baseline)
    .filter(item => item.accession === recent.accessionNumber[0]);
}

test('Microsoft June quarter subtracts nine months from full year and preserves both filing dates', () => {
  const results = proposals([fact(1, 75), fact(0, 101.25)], [fact(0, 37), fact(1, 26)]);
  const cash = results.find(item => item.metric === 'operating-cash-flow');
  assert.equal(cash.status, 'new');
  assert.equal(cash.row.periodStart, '2025-04-01');
  assert.equal(cash.row.periodEnd, '2025-06-30');
  assert.equal(cash.row.evidenceType, 'derived');
  assert.equal(cash.row.value, 26.25);
  assert.deepEqual(cash.row.inputs.map(input => input.value), [101.25, 75]);
  assert.deepEqual(cash.row.inputs.map(input => input.sourceDate), recent.filingDate);
  assert.equal(results.find(item => item.metric === 'cash-capex').row.value, 11);
});

test('flags changes against the same quarter and metric without mutating reviewed rows', () => {
  const cash = [fact(1, 75), fact(0, 101)];
  const purchases = [fact(0, 37), fact(1, 26)];
  const baseline = proposals(cash, purchases).map(item => item.row);
  const before = structuredClone(baseline);
  const results = proposals([fact(1, 75), fact(0, 102)], purchases, baseline);
  const changed = results.find(item => item.metric === 'operating-cash-flow');
  assert.equal(changed.status, 'changed');
  assert.equal(changed.previous, 26);
  assert.equal(changed.row.value, 27);
  assert.equal(results.find(item => item.metric === 'cash-capex').status, 'unchanged');
  assert.deepEqual(baseline, before);
});

test('blocks conflicting facts and missing cumulative inputs instead of guessing a quarterly figure', () => {
  const results = proposals([fact(1, 75), fact(0, 101), fact(0, 100)], [fact(0, 37)]);
  assert.equal(results.length, 2);
  for (const item of results) {
    assert.equal(item.status, 'blocked');
    assert.ok(item.reason);
    assert.equal(item.row, undefined);
  }
});

test('Amazon uses productive assets and an amendment supersedes the original filing', () => {
  const filings = {
    ...recent, form: ['10-Q/A', '10-Q'], reportDate: ['2025-03-31', '2025-03-31'],
  };
  const item = { ...fact(0, 42), start: '2025-01-01', end: '2025-03-31', form: '10-Q/A' };
  const results = propose('amazon', { filings: { recent: filings } }, { facts: { 'us-gaap': {
    PaymentsToAcquireProductiveAssets: { units: { USD: [item] } },
    PaymentsToAcquirePropertyPlantAndEquipment: { units: { USD: [{ ...item, val: 7e9 }] } },
  } } }, []).filter(e => e.metric === 'cash-capex');
  assert.equal(results[0].row.value, 42);
  assert.equal(results[0].row.evidenceType, 'reported');
  assert.equal(results[1].status, 'blocked');
});
