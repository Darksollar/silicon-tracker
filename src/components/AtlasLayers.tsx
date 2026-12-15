import { Layers3 } from 'lucide-react';
import { useId } from 'react';
import { layers } from '../data/catalog';
import type { Facility, LayerId } from '../data/schema';
import { LayerMark } from './LayerMark';

export function AtlasLayers({ active, onChange, sites }: { sites?: Facility[]; active: LayerId | null; onChange: (id: LayerId | null) => void }) {
  const selectId = useId();
  const counts = new Map<LayerId, number>();
  for (const site of sites ?? []) counts.set(site.layer, (counts.get(site.layer) ?? 0) + 1);
  return (
    <div className="atlas-layers" role="group" aria-label="Filter by layer" data-map-overlay>
      <span className="layer-heading"><Layers3 size={16} /> Layers</span>
      <div className="layer-select">
        <label htmlFor={selectId}>Layer</label>
        <select id={selectId} value={active ?? ''} onChange={event => onChange(layers.find(layer => layer.id === event.target.value)?.id ?? null)}>
          <option value="">All layers</option>
          {layers.map(layer => <option key={layer.id} value={layer.id}>{layer.label}</option>)}
        </select>
      </div>
      <div className="layer-options">
        <button className="layer-filter all-layers" aria-pressed={!active} onClick={() => onChange(null)}>
          All {sites && <span className="layer-count">{sites.length}</span>}
        </button>
        {layers.map(layer => (
          <button key={layer.id} className="layer-filter" aria-pressed={active === layer.id} onClick={() => onChange(active === layer.id ? null : layer.id)}>
            <LayerMark id={layer.id} luminous /> {layer.label}
            {sites && <span className="layer-count">{counts.get(layer.id) ?? 0}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
