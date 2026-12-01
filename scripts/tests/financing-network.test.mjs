import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles: [bundle] } = await build({
  stdin: {
    contents: `
      export * from './src/data/financing-network';
      export * from './src/data/financing-selection';
      export { default as atlas } from './src/data/facilities';
      export { default as canonical } from './src/data/financing-evidence.json';
    `,
    resolveDir: process.cwd(),
  },
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const { financingRecords, financingCases, financingGraph, financingAmount, financingDate, financingParty, financingInfrastructure,
  instrumentKind, defaultFinancingSelection, readFinancingSelection, writeFinancingSelection, atlas, canonical } =
  await import('data:text/javascript;base64,' + Buffer.from(bundle.text).toString('base64'));

test('every record appears once on a correctly directed and classified edge', () => {
  const graph = financingGraph(financingRecords);
  const projected = graph.edges.flatMap(edge => edge.records);
  assert.deepEqual([...projected].sort((a, b) => a.id.localeCompare(b.id)),
    [...financingRecords].sort((a, b) => a.id.localeCompare(b.id)));
  assert.equal(new Set(projected.map(record => record.id)).size, projected.length);
  assert(canonical.transactions.every(record => projected.includes(record)));
  const nodeIds = new Set(graph.nodes.map(node => node.id));
  for (const edge of graph.edges) {
    assert(nodeIds.has(edge.from) && nodeIds.has(edge.to));
    for (const row of edge.records) {
      assert.equal(financingParty(row.from_entity, row.case).id, edge.from);
      assert.equal(financingParty(row.to_entity, row.case).id, edge.to);
      assert.equal(instrumentKind(row.relationship), edge.kind);
    }
  }
});

test('reciprocal and overlapping disclosures keep their original values', () => {
  const rows = financingRecords.filter(row => row.case === 'amazon-anthropic');
  const { edges } = financingGraph(rows);
  assert(edges.some(edge => edge.from === 'anthropic' && edge.to === 'amazon' && edge.kind === 'services'));
  assert(edges.some(edge => edge.from === 'amazon' && edge.to === 'anthropic' && edge.kind === 'equity'));
  const revolving = edges.find(edge => edge.from === 'amazon' && edge.to === 'anthropic' && edge.kind === 'credit');
  assert.deepEqual(revolving.records.filter(row => row.id === 'amazon-anthropic-conditional' || row.id === 'amazon-anthropic-remaining')
    .map(row => financingAmount(row)), ['$20 billion', '$15 billion']);
  const shares = financingRecords.find(row => row.id === 'amd-openai-warrant');
  assert.equal(financingAmount(shares), '160 million shares');
  const facility = financingRecords.find(row => row.id === 'nebius-aib-clt1');
  assert.equal(financingAmount(facility), '50 MW critical IT capacity');
  const oracle = financingRecords.find(row => row.id === 'openai-oracle-stargate-capacity');
  assert.equal(financingAmount(oracle), '4.5 GW');
});

test('company display groups keep exact parties and preserve separate legal and unnamed entities', () => {
  const { nodes } = financingGraph(financingRecords);
  assert.deepEqual(nodes.find(node => node.id === 'amazon').aliases, ['Amazon', 'Amazon Web Services']);
  for (const id of ['amazon-com-nv-investment-holdings', 'sb-energy', 'sb-energy-affiliates', 'nscale',
    'nscale-ward-county-borrower-spv', 'coreweave', 'coreweave-financing-ddtl-v-v-llc', 'xai', 'spacexai']) {
    assert(nodes.some(node => node.id === id), id);
  }
  assert.notEqual(financingParty('Unnamed customers', 'first').id, financingParty('Unnamed customers', 'second').id);
});

test('date precision and selections round trip without inventing amounts or dates', () => {
  const closing = financingRecords.find(row => row.id === 'google-anthropic-placement-close');
  assert.equal(financingDate(closing), 'Closed Nov 20, 2026');
  const month = financingRecords.find(row => row.id === 'microsoft-iren-contract');
  assert.equal(financingDate(month), 'Announced Nov 2025');
  const ppa = financingRecords.find(row => row.id === 'google-sb-energy-orion-ppa');
  assert.equal(financingDate(ppa), '');
  assert.equal(financingAmount(ppa), 'Amount undisclosed');
  const params = new URLSearchParams({ view: 'circular-financing' });
  const selection = { ...defaultFinancingSelection, caseId: 'nvidia-ohio', relationship: 'nvidia~sb-energy~credit', kind: 'credit' };
  writeFinancingSelection(params, selection);
  assert.deepEqual(readFinancingSelection(new URLSearchParams(params.toString())), selection);
});

test('active facility links resolve to tracked assets', () => {
  const ids = new Set(atlas.facilities.map(asset => asset.id));
  const cases = new Set(financingCases.map(item => item.id));
  for (const entry of Object.values(financingInfrastructure)) {
    for (const id of entry.assetIds ?? []) assert(ids.has(id), id);
  }
  assert(financingRecords.every(row => cases.has(row.case)));
});
