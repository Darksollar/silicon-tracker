import type { AtlasDataProvider, Layer, LayerId, Region } from './schema';

export const layers: Layer[] = [
  { id: 'materials', label: 'Wafers & materials', shortLabel: 'Materials', color: '#7ac6de', ink: '#4c98ab', shape: 'square' },
  { id: 'foundry', label: 'Logic fabs', shortLabel: 'Foundry', color: '#74efc0', ink: '#126451', shape: 'circle' },
  { id: 'memory', label: 'Memory', shortLabel: 'Memory', color: '#ffd084', ink: '#885518', shape: 'diamond' },
  { id: 'equipment', label: 'Equipment', shortLabel: 'Equipment', color: '#9fc3ff', ink: '#365d9a', shape: 'frame' },
  { id: 'packaging', label: 'Packaging', shortLabel: 'Packaging', color: '#f1a3c5', ink: '#9a4269', shape: 'triangle' },
  { id: 'accelerator', label: 'GPU systems', shortLabel: 'Accelerator', color: '#c9f681', ink: '#7eb144', shape: 'chevron' },
  { id: 'compute', label: 'Data centers', shortLabel: 'Data center', color: '#c5b1fc', ink: '#6846a5', shape: 'hexagon' },
  { id: 'power', label: 'Power', shortLabel: 'Power', color: '#ffa18a', ink: '#9b442e', shape: 'cross' },
];

export const layerById = Object.fromEntries(layers.map(layer => [layer.id, layer])) as Record<LayerId, Layer>;

export const regions: Region[] = [
  { id: 'east-asia', name: 'Asia-Pacific', description: 'Leading-edge logic, memory and packaging', coordinates: [122, 26] },
  { id: 'north-america', name: 'North America', description: 'Fabs, hyperscale campuses and power', coordinates: [-104, 36] },
  { id: 'europe', name: 'Europe', description: 'Lithography, equipment and cloud infrastructure', coordinates: [14, 49] },
  { id: 'south-america', name: 'South America', description: 'Cloud infrastructure', coordinates: [-64, -23] },
  { id: 'south-asia', name: 'South Asia', description: 'Semiconductor assembly and test', coordinates: [77, 23] },
  { id: 'middle-east', name: 'Middle East', description: 'Logic manufacturing', coordinates: [35, 31] },
];

export const previewProvider: AtlasDataProvider = {
  async load() {
    const { default: dataset } = await import('./facilities');
    return dataset;
  },
};
