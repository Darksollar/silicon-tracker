import { Search } from 'lucide-react';
import { useState } from 'react';
import type { Facility } from '../data/schema';
import { layerById } from '../data/catalog';
import { LayerMark } from './LayerMark';
import { filterSites } from './SearchDialog';

export function LocationList({ sites, selected, onSelect }: { sites: Facility[]; selected: string | null; onSelect: (site: Facility) => void }) {
  const [query, setQuery] = useState('');
  const filtered = filterSites(sites, query);
  return (
    <section className="locations" aria-label="Locations directory">
      <div className="list-header">
        <label className="list-search"><Search size={17} aria-hidden="true" /><input type="search" aria-label="Filter location directory" placeholder="Filter locations" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {query.trim() && <span className="list-result-count" role="status">{filtered.length} matches</span>}
      </div>
      <ul className="location-list">
        {filtered.map(site => (
          <li key={site.id}>
            <button type="button" onClick={() => onSelect(site)} className="list-row" aria-pressed={selected === site.id}>
              <span className="list-marker"><LayerMark id={site.layer} luminous /></span>
              <span className="list-name"><strong>{site.name}</strong><small>{site.locality}</small></span>
              <span className="list-layer">{layerById[site.layer].shortLabel}</span>
            </button>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p role="status" className="no-results">No locations match your filters.</p>}
    </section>
  );
}
