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

/**
 * EvidenceType describes the relationship between a displayed claim and its source.
 * reported is a value published by the named issuer or data publisher; derived is a
 * reproducible calculation from cited inputs; guidance is forward-looking management
 * direction; announced is a company milestone statement; and estimate is an external
 * estimate rather than a company-reported result.
 */
export type EvidenceType = 'reported' | 'derived' | 'guidance' | 'announced' | 'estimate';

export interface MetricPoint {
  year: number;
  quarter?: number;
  value: number;
  evidenceType: EvidenceType;
  unit: string;
  scope: string;
  /** ISO date the linked source was published or filed, separate from the observation period. */
  sourceDate: string;
  sourceUrl: string;
  /** Supporting YTD or prior-period input for a derived observation. */
  comparisonSourceUrl?: string;
  comparisonSourceDate?: string;
  derivationNote?: string;
}

/**
 * A dated company disclosure about product status. The categorical unit makes clear
 * that a milestone is not an output count, a shipment quantity, or fab capacity.
 */
export type HbmMilestoneType =
  | 'sample_shipment'
  | 'development_complete'
  | 'production_readiness'
  | 'volume_production'
  | 'mass_production'
  | 'commercial_shipment'
  | 'shipment_start'
  | 'shipment_ramp'
  | 'production_ramp';

export interface HbmDisclosureEvent {
  id: string;
  companyId: string;
  companyName: string;
  product: string;
  milestoneType: HbmMilestoneType;
  title: string;
  milestoneWindow: string;
  evidenceType: EvidenceType;
  unit: 'milestone';
  scope: string;
  /** ISO publication date of the linked company statement. */
  sourceDate: string;
  summary: string;
  sourceUrl: string;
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
  basis: 'Reported' | 'Reported agreement' | 'Management guidance' | 'Market estimate' | 'Target' | 'Undisclosed';
  detail: string;
  source?: Source;
}
