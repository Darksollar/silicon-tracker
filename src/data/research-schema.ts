import type { Source } from './schema';

export interface Corporation {
  id: string;
  name: string;
  ticker?: string;
  sector: string;
  headquarters: string;
  aliases: string[];
  description: string;
  disclosure: string;
  source: Source;
}

export interface MetricPoint {
  year: number;
  quarter?: number;
  value: number;
  source: string;
  comparisonSource?: string;
}

export interface MetricSeries {
  id: string;
  company: string;
  name: string;
  unit: string;
  cadence: 'quarterly' | 'annual';
  calendar?: 'fiscal';
  kind: 'Shipments' | 'Unit sales' | 'Revenue' | 'Segment revenue' | 'Revenue mix' | 'Capacity' | 'Utilization' | 'Capital spending' | 'Backlog' | 'Power' | 'Price' | 'Employment';
  scope: string;
  definition: string;
  points: MetricPoint[];
}

export interface SiteObservation {
  title: string;
  value: string;
  scope: string;
  period: string;
  basis: 'Reported' | 'Reported agreement' | 'Management guidance' | 'Market estimate' | 'Undisclosed';
  detail: string;
  source?: Source;
}
