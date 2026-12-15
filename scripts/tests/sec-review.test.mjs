import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

test('scan and review are isolated from publication and approval is bound to the reviewed change', t => {
  const cwd = mkdtempSync(resolve(tmpdir(), 'sec-review-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  cpSync('src/data', resolve(cwd, 'src/data'), { recursive: true });
  const target = resolve(cwd, 'src/data/buildout-quarter-review.json');
  const original = readFileSync(target, 'utf8');
  writeFileSync(resolve(cwd, 'mock.mjs'), `
    globalThis.fetch = async url => {
      const cik = url.match(/CIK(\\d+)/)[1];
      const accn = cik + '-27-000001';
      const filed = '2027-04-20';
      const end = '2027-03-31';
      const recent = { accessionNumber: [accn], form: ['10-Q'], primaryDocument: ['test.htm'], reportDate: [end], filingDate: [filed] };
      const fact = { accn, filed, end, start: '2027-01-01', form: '10-Q', val: 1000000000 };
      return Response.json(url.includes('submissions') ? { cik, filings: { recent } } :
        { cik, facts: { 'us-gaap': { NetCashProvidedByUsedInOperatingActivities: { units: { USD: [fact] } } } } });
    };
  `);
  function run(...args) {
    return spawnSync(process.execPath, ['--import', './mock.mjs', resolve('scripts/sec-update.mjs'), ...args],
      { cwd, encoding: 'utf8', env: { ...process.env, SEC_USER_AGENT: 'Test test@example.invalid' } });
  }
  const scan = run('scan');
  assert.equal(scan.status, 0, scan.stderr);
  const key = scan.stdout.match(/alphabet .*operating-cash-flow new .* (\w+)/)[1];
  const blocked = scan.stdout.match(/alphabet .*cash-capex blocked .* (\w+)/)[1];
  assert.equal(run('approve', blocked, 'Test', 'Check').status, 1);
  assert.equal(run('approve', key).status, 1);
  assert.match(run('show', key).stdout, /NetCashProvidedByUsedInOperatingActivities/);
  assert.equal(readFileSync(target, 'utf8'), original);
  const approved = run('approve', key, 'Test', 'Checked fiscal period');
  assert.equal(approved.status, 0, approved.stderr);
  const rows = JSON.parse(readFileSync(target));
  assert.equal(rows.length, JSON.parse(original).length + 1);
  assert.equal(rows.at(-1).review.reviewer, 'Test');
  assert.equal(run('approve', key, 'Test', 'Replay').status, 1);
});
