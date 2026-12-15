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

/** Independent publisher estimates belong in their own register, never in reported series. */
export interface ThirdPartyEstimate {
  id: string;
  companyId: string;
  subject: string;
  evidenceType: 'estimate';
  estimateKind: 'historical' | 'forecast';
  qualifier: 'approximately' | 'more than' | null;
  publisher: string;
  sourceDate: string;
  sourceUrl: string;
  methodology: string;
  period: string;
  scope: string;
  scopeLevel: 'global' | 'company' | 'product' | 'facility' | 'regional';
  /** Required at facility scope: source must explicitly attribute the estimate to this facility. */
  facilitySourceEvidence?: string;
  unit: string;
  value: number | null;
  range: { low: number; high: number } | null;
  /** Calendar period and comparable series. Omit for observations with no fixed calendar period. */
  chart?: { seriesId: string; year: number; quarter?: number };
}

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
  inputs?: { label: string; value: number; sourceDate: string; sourceUrl: string }[];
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

export type MemorySignalKind = 'capacity_expansion' | 'customer_commitment';

export interface MemorySignal {
  id: string;
  companyId: string;
  companyName: string;
  kind: MemorySignalKind;
  headline: string;
  period: string;
  metric: { value: number; unit: string; qualifier?: string; label?: string } | null;
  scope: string;
  scopeLevel: 'company-wide' | 'facility' | 'site-program' | 'product-portfolio';
  productScope: string;
  hbmSpecific: boolean;
  evidenceType: EvidenceType;
  summary: string;
  sourceDate: string;
  sourceUrl: string;
}

export type DataCenterProjectStatus = 'announced' | 'permitted' | 'under construction' | 'energized' | 'operating';

export interface DataCenterCapacityDisclosure {
  /** Original disclosed number; null when a qualitative scale is disclosed without a numeric total. */
  value: number | null;
  unit: 'MW' | 'GW' | null;
  label: string;
  basis: string;
  scope: string;
  /** Optional source for this specific metric when it differs from the project source. */
  sourceDate?: string;
  sourceUrl?: string;
}

export interface DataCenterProject {
  id: string;
  name: string;
  location: string;
  country: string;
  owner: string;
  partners: string[];
  scope: 'single campus' | 'campus expansion' | 'multi-campus program' | 'AI cluster';
  capacities: DataCenterCapacityDisclosure[];
  expectedDates: string;
  status: DataCenterProjectStatus;
  statusNote: string;
  sourceDate: string;
  sourceUrl: string;
  statusSourceDate: string;
  statusSourceUrl: string;
  additionalSources?: { label: string; date?: string; url: string }[];
  relatedAssetIds?: string[];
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
  basis: 'Reported' | 'Reported agreement' | 'Management guidance' | 'Target' | 'Undisclosed';
  detail: string;
  source?: Source;
}
