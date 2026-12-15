import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { build } from 'esbuild';
import { issuers, propose, measures, amazonPurchases } from './sec-facts.mjs';

const [command, ...args] = process.argv.slice(2);
const queue = '.sec-review/queue.json';
const target = 'src/data/buildout-quarter-review.json';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
function save(path, data) {
  const temp = path + '.' + process.pid + '.tmp';
  writeFileSync(temp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  renameSync(temp, path);
}
function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);
}

async function baseline() {
  // Use the same series precedence and period mapping as the cash investigation.
  const { outputFiles } = await build({ entryPoints: ['src/data/buildout.ts'], bundle: true,
    write: false, format: 'esm', platform: 'node' });
  const { buildoutObservations } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
  return buildoutObservations(read('src/data/series.json'));
}

async function download(path) {
  const agent = process.env.SEC_USER_AGENT;
  if (!agent?.includes('@')) throw Error('Set SEC_USER_AGENT to your organization and contact email before scanning.');
  await wait(250);
  const response = await fetch('https://data.sec.gov/' + path, {
    headers: { 'User-Agent': agent }, signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw Error(path + ' returned HTTP ' + response.status);
  return response.json();
}

function review(snapshot, rows) {
  return Object.entries(snapshot.companies).flatMap(([id, { submissions, facts }]) =>
    propose(id, submissions, facts, rows).map(item => {
      const prior = rows.find(r => r.companyId === id && r.metric === item.metric && !r.comparison &&
        r.periodEnd === item.periodEnd && r.periodStart === item.row?.periodStart);
      return { ...item, prior, key: digest([item, prior]) };
    }));
}

function print(snapshot, entries) {
  console.log('Scan', snapshot.scanned, '· US$ billions');
  for (const e of entries) {
    const fresh = snapshot.fresh.includes(e.accession);
    if (!fresh && e.status === 'unchanged') continue;
    console.log(fresh ? 'FIRST SEEN' : '          ', e.companyId, e.form, e.accession, e.periodEnd, e.metric,
      e.status, e.reason ?? ((e.previous ?? '—') + ' → ' + e.row.value), e.key);
  }
  console.log('Inspect evidence with npm run sec -- show <key>');
}

async function main() {
  const rows = await baseline();
  if (command === 'scan') {
    const seen = new Set(existsSync(queue) ? read(queue).seen : []);
    const snapshot = { scanned: new Date().toISOString(), companies: {}, fresh: [] };
    for (const [id, [, cik]] of Object.entries(issuers)) {
      const submissions = await download('submissions/CIK' + cik + '.json');
      const facts = await download('api/xbrl/companyfacts/CIK' + cik + '.json');
      if (+submissions.cik !== +cik || +facts.cik !== +cik) throw Error('Unexpected SEC response for ' + id);
      const gaap = facts.facts['us-gaap'];
      const tags = [...Object.values(measures), amazonPurchases].map(([tag]) => tag);
      for (const tag of Object.keys(gaap)) {
        if (!tags.includes(tag)) delete gaap[tag];
      }
      snapshot.companies[id] = { submissions: { cik, filings: { recent: submissions.filings.recent } },
        facts: { cik, facts: { 'us-gaap': gaap } } };
    }
    const entries = review(snapshot, rows);
    for (const { accession } of entries) {
      if (!seen.has(accession)) snapshot.fresh.push(accession);
      seen.add(accession);
    }
    snapshot.seen = [...seen];
    mkdirSync('.sec-review', { recursive: true });
    save(queue, snapshot);
    return print(snapshot, entries);
  }
  if (!['list', 'show', 'approve'].includes(command) || !existsSync(queue)) {
    throw Error('Start with npm run sec -- scan, then list, show <key> or approve <key> <reviewer> "<reason>".');
  }
  const snapshot = read(queue);
  const entries = review(snapshot, rows);
  if (command === 'list') return print(snapshot, entries);
  const [key, reviewer, reason] = args;
  const entry = entries.find(e => e.key === key);
  if (!entry) throw Error('Unknown or stale review key. Run list again.');
  if (command === 'show') return console.log(JSON.stringify(entry, null, 2));
  if (!['new', 'changed'].includes(entry.status) || args.length !== 3 || !reviewer?.trim() || !reason?.trim()) {
    throw Error('Approval requires one new or changed key, reviewer and quoted rationale.');
  }
  const data = read(target);
  const { row } = entry;
  const index = data.findIndex(r => r.companyId === row.companyId && r.metric === row.metric &&
    r.periodStart === row.periodStart && r.periodEnd === row.periodEnd && !r.comparison);
  const approved = { ...row, review: { reviewer, reason, approvedAt: new Date().toISOString(),
    accession: entry.accession, previous: entry.previous, previousSource: entry.prior?.sourceUrl } };
  if (index < 0) data.push(approved);
  else data[index] = approved;
  save(target, data);
  console.log('Approved locally', row.id, '· inspect the diff and run npm run check before release.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
