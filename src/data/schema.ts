export type Coordinates = [longitude: number, latitude: number];
export type LayerId = 'foundry' | 'memory' | 'equipment' | 'packaging' | 'compute' | 'power' | 'materials' | 'accelerator';
export type RegionId = 'east-asia' | 'north-america' | 'europe' | 'south-america' | 'middle-east' | 'south-asia';
export type MarkerShape = 'circle' | 'diamond' | 'square' | 'triangle' | 'hexagon' | 'cross' | 'frame' | 'chevron';

export interface Layer {
  id: LayerId;
  label: string;
  shortLabel: string;
  color: string;
  ink: string;
  shape: MarkerShape;
}

export interface Source {
  label: string;
  url: string;
  asOf?: string;
}

export interface Facility {
  id: string;
  name: string;
  label: string;
  organization: string;
  locality: string;
  region: RegionId;
  layer: LayerId;
  coordinates: Coordinates;
  precision: 'Campus' | 'City' | 'Regional' | 'Cloud zone' | 'Company reference';
  kind: string;
  summary: string;
  sources: Source[];
  featured?: boolean;
  image?: { src: string; alt: string; caption: string; credit: string; source: string; license: string; licenseUrl?: string };
}

export interface Region {
  id: RegionId;
  name: string;
  description: string;
  coordinates: Coordinates;
}

export interface AssetProfile {
  owner?: string;
  operator?: string;
  address?: string;
  status?: string;
  technology?: string;
  inputs: string[];
  outputs: string[];
  milestones?: { date: string; description: string; source: Source; guidance?: boolean }[];
  notes?: string[];
}

export type EvidenceBasis = 'Reported' | 'Reported agreement' | 'Management guidance' | 'Market estimate' | 'Inferred context';
export type EvidenceTier = 'Primary' | 'Secondary' | 'Estimate' | 'Inferred';

export interface ChainRelationship {
  id: string;
  from: string;
  to: string;
  kind: 'Manufacturing' | 'Supply' | 'Partnership' | 'Technology context' | 'Cloud availability' | 'Power supply' | 'Customer';
  scope: 'Facility' | 'Company' | 'Product' | 'Cloud zone' | 'Site' | 'Market';
  title: string;
  detail: string;
  sources: Source[];
  basis?: EvidenceBasis;
  asOf?: string;
}

export interface SupplyTrace {
  id: string;
  name: string;
  summary: string;
  mainSite: string;
  relationships: string[];
  stages: { label: string; shortLabel: string; detail: string; symbol: LayerId | 'retirement'; site?: string }[];
}

export interface AtlasDataset {
  id: string;
  mode: 'preview' | 'published';
  facilities: Facility[];
  profiles: Record<string, AssetProfile>;
  relationships: ChainRelationship[];
  traces: SupplyTrace[];
}

export interface AtlasDataProvider {
  load(): Promise<AtlasDataset>;
}
