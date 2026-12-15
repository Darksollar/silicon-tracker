import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles: [file] } = await build({
  stdin: {
    contents: `export { default as atlas } from './src/data/facilities';
      export { corporations } from './src/data/corporations';
      export { assetConnections, assetRoutes, mappedConnections } from './src/data/connections';`,
    resolveDir: process.cwd(),
  },
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const { atlas, corporations, assetConnections, assetRoutes, mappedConnections } = await import('data:text/javascript;base64,' + Buffer.from(file.contents).toString('base64'));
const sites = new Map(atlas.facilities.map(site => [site.id, site]));
const endpoints = new Set([...sites.keys(), ...corporations.map(company => company.id)]);
const edges = atlas.relationships;

test('Atlas connections have distinct IDs, resolvable endpoints and public citations', () => {
  assert.equal(new Set(edges.map(edge => edge.id)).size, edges.length);
  for (const edge of edges) {
    assert.ok(endpoints.has(edge.from) && endpoints.has(edge.to), edge.id);
    assert.notEqual(edge.from, edge.to);
    assert.ok(edge.sources.length && edge.sources.every(source => source.label && /^https?:$/.test(new URL(source.url).protocol)), edge.id);
  }
  for (const trace of atlas.traces) {
    for (const id of trace.relationships) assert.ok(edges.some(edge => edge.id === id), id);
  }
});

test('Site links stay local and company context resolves the opposite party', () => {
  for (const site of sites.values()) {
    const entries = assetConnections(site, sites, edges);
    assert.equal(new Set(entries.map(item => item.edge.id)).size, entries.length);
    for (const {edge, otherId, exact, incoming} of entries) {
      assert.equal(otherId, incoming ? edge.from : edge.to);
      assert.equal(exact, [edge.from, edge.to].includes(site.id));
    }
  }
  const links = assetConnections(sites.get('tsmc-nanjing'), sites, edges);
  assert.ok(links.some(item => item.edge.id === 'tsmc-award-asml' && !item.exact && item.otherId === 'veldhoven'));
  assert.ok(!links.some(item => item.edge.id === 'phoenix-amkor'));
});

test('Mapped links prefer site evidence and omit company-only endpoints and coincident pins', () => {
  const base = edges.find(edge => edge.id === 'phoenix-amkor');
  const result = mappedConnections([
    { ...base, scope: 'Company', from: base.to, to: base.from },
    base,
    { ...base, to: 'nvidia' },
    { ...base, from: 'gb200', to: 'rubin' },
  ], sites);
  assert.deepEqual(result.map(link => [link.id, link.scope]), [['phoenix-amkor', 'site']]);
});

test('Every inspector connection maps from the selected pin, with indirect links dashed', () => {
  for (const site of sites.values()) {
    const entries = assetConnections(site, sites, edges);
    const routes = assetRoutes(site, entries, sites);
    assert.equal(routes.length, entries.length, site.id);
    for (const [i, route] of routes.entries()) {
      assert.equal(route.id, entries[i].edge.id);
      assert.ok(route.from === site || route.to === site);
      if (!entries[i].exact || !sites.has(entries[i].otherId)) assert.equal(route.scope, 'context');
    }
  }
});
