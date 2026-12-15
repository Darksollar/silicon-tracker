import { Search } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Facility } from '../data/schema';
import { layerById } from '../data/catalog';
import { LayerMark } from './LayerMark';
import { filterSites } from './SearchDialog';

export function LocationList({ sites, selected, onSelect }: { sites: Facility[]; selected: string | null; onSelect: (site: Facility) => void }) {
  const [query, setQuery] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const filtered = filterSites(sites, query);

  function updateQuery(value: string) {
    setQuery(value);
    if (list.current) list.current.scrollTop = 0;
  }

  return (
    <section className="locations" aria-label="Locations directory">
      <div className="list-header">
        <label className="list-search"><Search size={17} aria-hidden="true" /><input ref={input} id="location-filter" type="search" aria-label="Filter assets" placeholder="Asset, operator or location" value={query} onChange={event => updateQuery(event.target.value)} /></label>
        {query.trim() && <span className="list-result-count" role="status">{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</span>}
      </div>
      <ul className="location-list" ref={list}>
        {filtered.map(site => (
          <li key={site.id}>
            <button id={'asset-' + site.id} type="button" onClick={() => onSelect(site)} className="list-row" aria-pressed={selected === site.id}>
              <span className="list-marker"><LayerMark id={site.layer} luminous /></span>
              <span className="list-name"><strong>{site.name}</strong><small>{site.locality}</small></span>
              <span className="list-layer">{layerById[site.layer].shortLabel}</span>
            </button>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <div className="no-results empty-actions">
        <p>No assets match your filters.</p>
        {query.trim() && <button className="button" type="button" onClick={() => { updateQuery(''); input.current?.focus(); }}>Clear search</button>}
      </div>}
    </section>
  );
}
