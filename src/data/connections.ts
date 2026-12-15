import type { MapConnection } from '../globe/renderer';
import { corporations, corporationFor } from './corporations';
import type { ChainRelationship, Facility } from './schema';

type Entry = { edge: ChainRelationship; incoming: boolean; otherId: string; exact: boolean };

export function assetConnections(site: Facility, sites: Map<string, Facility>, edges: ChainRelationship[]) {
  const company = corporationFor(site.organization)?.id;
  const belongs = (id: string) => {
    const endpoint = sites.get(id);
    return company && (company === id || (endpoint && corporationFor(endpoint.organization)?.id === company));
  };
  const direct: Entry[] = [];
  const context: Entry[] = [];
  for (const edge of edges) {
    const exact = edge.from === site.id || edge.to === site.id;
    const companyEndpoint = company && (edge.from === company || edge.to === company);
    const shared = edge.scope === 'Company' && (belongs(edge.from) || belongs(edge.to));
    if (!exact && !companyEndpoint && !shared) continue;
    const incoming = exact ? edge.to === site.id : companyEndpoint ? edge.to === company : !!belongs(edge.to);
    const entry = { edge, incoming, otherId: incoming ? edge.from : edge.to, exact };
    (exact ? direct : context).push(entry);
  }
  return [...direct, ...context];
}

export function mappedConnections(edges: ChainRelationship[], sites: Map<string, Facility>) {
  const corridors = new Map<string, MapConnection>();
  for (const edge of edges) {
    const from = sites.get(edge.from);
    const to = sites.get(edge.to);
    if (!from || !to || (from.coordinates[0] === to.coordinates[0] && from.coordinates[1] === to.coordinates[1])) continue;
    const scope = ['Site', 'Facility', 'Cloud zone'].includes(edge.scope) ? 'site' : 'context';
    const key = [from.id, to.id].sort().join('/');
    if (!corridors.has(key) || scope === 'site') corridors.set(key, { id: edge.id, from, to, scope });
  }
  return [...corridors.values()];
}

// Approximate city centers for the headquarters named in company profiles.
// These are context anchors, never production sites or shipment destinations.
const headquarters: Record<string, [number, number]> = {
  oracle: [-97.74, 30.27], openai: [-122.42, 37.77], samsung: [127.03, 37.26],
  tesla: [-97.74, 30.27], nvidia: [-121.96, 37.35], intel: [-121.96, 37.35],
  globalfoundries: [-73.79, 42.97], stmicro: [6.14, 46.2], infineon: [11.68, 48.08],
  bosch: [9.06, 48.8], nxp: [5.48, 51.44], coherent: [-79.81, 40.75],
  umc: [120.97, 24.81], tower: [35.24, 32.68], ase: [120.3, 22.63],
  ats: [15.09, 47.38], foxconn: [121.56, 25.04], quanta: [121.3, 24.99],
  'sk-hynix': [127.44, 37.27], unimicron: [120.97, 24.81], wistron: [120.97, 24.81],
  micron: [-116.2, 43.62], tsmc: [120.97, 24.81], cisco: [-121.89, 37.34],
  amkor: [-111.94, 33.43], spil: [120.68, 24.15], meta: [-122.18, 37.45],
  amazon: [-122.33, 47.61], alphabet: [-122.08, 37.39], microsoft: [-122.12, 47.67],
  xai: [-122.14, 37.44], smic: [121.47, 31.23],
};

export function assetRoutes(site: Facility, entries: Entry[], sites: Map<string, Facility>) {
  const routes: MapConnection[] = [];
  for (const { edge, exact, incoming, otherId } of entries) {
    const otherSite = sites.get(otherId);
    const company = corporations.find(item => item.id === otherId);
    const coordinates = headquarters[otherId];
    const other = otherSite ?? (company && coordinates && {
      id: 'hq:' + otherId, label: company.name + ' HQ', name: company.name + ' · ' + company.headquarters,
      coordinates, headquarters: true as const,
    });
    if (!other) continue;
    const scope = exact && otherSite && ['Site', 'Facility', 'Cloud zone'].includes(edge.scope) ? 'site' : 'context';
    routes.push({ id: edge.id, scope, from: incoming ? other : site, to: incoming ? site : other });
  }
  return routes;
}
