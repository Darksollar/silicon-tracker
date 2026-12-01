import register from './financing-evidence.json';
import supplement from './circular-financing-supplement.json';
import infrastructure from './circular-financing-sites.json';
import instrumentGroups from './financing-instruments.json';

export interface FinancingRecord {
  id: string;
  case: string;
  from_entity: string;
  to_entity: string;
  relationship: string;
  value: number | null;
  unit: string | null;
  status: string;
  event_date: string | null;
  event_month?: string;
  date_label?: string;
  source_url: string;
  supporting_source_url?: string;
  source_locator: string;
  note: string;
}

export interface FinancingCase {
  id: string;
  title: string;
  summary: string;
  projectId?: string;
  timelineId?: string;
}

export const relationshipKinds = {
  equity: { label: 'Equity & warrants' },
  services: { label: 'Cloud & capacity' },
  credit: { label: 'Credit & guarantees' },
  supply: { label: 'Hardware & power' },
} as const;
export type RelationshipKind = keyof typeof relationshipKinds;

const instrumentKinds = new Map(Object.entries(instrumentGroups).flatMap(([kind, instruments]) =>
  instruments.map(instrument => [instrument, kind as RelationshipKind] as const),
));

export function instrumentKind(instrument: string) {
  return instrumentKinds.get(instrument);
}

export const financingCases: FinancingCase[] = [...register.cases, ...supplement.cases];
export const financingRecords: FinancingRecord[] = [...register.transactions, ...supplement.transactions];
export const financingInfrastructure: Record<string, { projectIds?: string[]; assetIds?: string[] }> = infrastructure;

interface Party {
  id: string;
  name: string;
  label?: string[];
}

// These display groups retain the legal party on every transaction.
const displayGroups: Record<string, Party> = {
  Amazon: { id: 'amazon', name: 'Amazon / AWS', label: ['Amazon', 'AWS'] },
  'Amazon Web Services': { id: 'amazon', name: 'Amazon / AWS', label: ['Amazon', 'AWS'] },
  Google: { id: 'alphabet', name: 'Google / Alphabet', label: ['Google'] },
  'Google Cloud': { id: 'alphabet', name: 'Google / Alphabet', label: ['Google'] },
  'Microsoft Azure': { id: 'microsoft', name: 'Microsoft' },
  'Nebius Inc.': { id: 'nebius', name: 'Nebius' },
};

const shortLabels: Record<string, string[]> = {
  'amd-and-approved-providers': ['AMD +', 'providers'],
  'amd-and-unnamed-neocloud': ['AMD +', 'neocloud'],
  'amazon-com-nv-investment-holdings': ['Amazon NV', 'Holdings'],
  'broadcom-and-financing-entities': ['Broadcom +', 'lessors'],
  'broadcom-or-designated-financial-partner': ['Broadcom /', 'partner'],
  'coreweave-financing-ddtl-v-v-llc': ['CoreWeave', 'SPV'],
  'nscale-ward-county-borrower-spv': ['Ward County', 'SPV'],
  'sb-energy-affiliates': ['SB Energy', 'affiliates'],
};

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function financingParty(name: string, caseId: string): Party {
  const group = Object.hasOwn(displayGroups, name) ? displayGroups[name] : undefined;
  if (group) return group;
  const id = slug(name);
  // The same generic label in another filing need not identify the same party.
  if (/^Unnamed\b|\blenders$/i.test(name)) {
    const label = name.startsWith('Unnamed') ? ['Unnamed', name.replace(/^Unnamed /, '').replace(/^AI cloud partners$/, 'cloud firms')] :
      [/ward county/i.test(name) ? 'Ward County' : 'Facility', 'lenders'];
    return { id: slug(caseId) + '--' + id, name, label };
  }
  const words = name.split(' ');
  return { id, name, label: shortLabels[id] ?? (name.length > 11 && words.length > 1 ? [words[0], words.slice(1).join(' ')] : [name]) };
}

export interface FinancingNode extends Party {
  aliases: string[];
}

export interface FinancingEdge {
  id: string;
  from: string;
  to: string;
  kind: RelationshipKind;
  records: FinancingRecord[];
}

export function financingGraph(records: FinancingRecord[]) {
  const parties = new Map<string, FinancingNode>();
  const edges = new Map<string, FinancingEdge>();
  for (const record of records) {
    const kind = instrumentKind(record.relationship);
    if (!kind) throw new Error('Unclassified financing instrument: ' + record.relationship);
    const from = financingParty(record.from_entity, record.case);
    const to = financingParty(record.to_entity, record.case);
    for (const [party, alias] of [[from, record.from_entity], [to, record.to_entity]] as const) {
      const node = parties.get(party.id) ?? { ...party, aliases: [] };
      if (!node.aliases.includes(alias)) node.aliases.push(alias);
      parties.set(party.id, node);
    }
    const id = [from.id, to.id, kind].join('~');
    const edge = edges.get(id) ?? { id, from: from.id, to: to.id, kind, records: [] };
    edge.records.push(record);
    edges.set(id, edge);
  }
  return { nodes: [...parties.values()], edges: [...edges.values()] };
}

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function financingAmount(row: Pick<FinancingRecord, 'value' | 'unit'>) {
  const { value, unit } = row;
  if (value === null || unit === null) return 'Amount undisclosed';
  if (unit.startsWith('USD ')) return '$' + number.format(value) + ' ' + unit.slice(4);
  if (unit.startsWith('EUR ')) return '€' + number.format(value) + ' ' + unit.slice(4);
  if (unit === 'percent') return number.format(value) + '%';
  return number.format(value) + ' ' + unit;
}

export function financingDate(row: FinancingRecord) {
  const prefix = row.date_label ? row.date_label + ' ' : '';
  if (row.event_date) return prefix + day.format(new Date(row.event_date + 'T00:00:00Z'));
  if (row.event_month) return prefix + month.format(new Date(row.event_month + '-01T00:00:00Z'));
  return '';
}
