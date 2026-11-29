import { Layers3 } from 'lucide-react';
import { layers } from '../data/catalog';
import type { LayerId } from '../data/schema';
import { LayerMark } from './LayerMark';

export function AtlasLayers({ active, onChange }: { active: LayerId | null; onChange: (id: LayerId | null) => void }) {
  return (
    <div className="atlas-layers" role="group" aria-label="Filter by layer" data-map-overlay>
      <span className="layer-heading"><Layers3 size={16} /> Layers</span>
      <div className="layer-options">
        <button className="layer-filter all-layers" aria-pressed={!active} onClick={() => onChange(null)}>All</button>
        {layers.map(layer => (
          <button key={layer.id} className="layer-filter" aria-pressed={active === layer.id} onClick={() => onChange(active === layer.id ? null : layer.id)}>
            <LayerMark id={layer.id} luminous /> {layer.label}
          </button>
        ))}
      </div>
    </div>
  );
}
