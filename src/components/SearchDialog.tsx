import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Facility } from '../data/schema';
import { layerById, regions } from '../data/catalog';
import { LayerMark } from './LayerMark';

function searchText(site: Facility) {
  return [site.name, site.organization, site.locality, site.kind, layerById[site.layer].label, regions.find(region => region.id === site.region)?.name].join(' ').toLocaleLowerCase();
}

export function filterSites(sites: Facility[], query: string) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return sites.filter(site => terms.every(term => searchText(site).includes(term)));
}

export function SearchDialog({ sites, onSelect, trigger }: { sites: Facility[]; onSelect: (site: Facility) => void; trigger: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const results = filterSites(sites, query).slice(0, 8);

  useEffect(() => {
    if (trigger > 0 && dialog.current && !dialog.current.open) {
      setQuery('');
      dialog.current.showModal();
      field.current?.focus();
    }
  }, [trigger]);

  function select(site: Facility) {
    onSelect(site);
    dialog.current?.close();
  }

  return (
    <dialog className="search-dialog" ref={dialog} aria-label="Search locations" onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="search-surface">
        <form onSubmit={event => { event.preventDefault(); if (results[0]) select(results[0]); }}>
          <Search size={20} aria-hidden="true" />
          <input ref={field} aria-label="Search by asset, organization, or layer" placeholder="Search assets or companies" value={query} onChange={event => setQuery(event.target.value)} />
          <button type="button" className="icon-button" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={19} /></button>
        </form>
        <p className="search-caption">{query.trim() ? 'Search results' : 'Start exploring'}</p>
        {results.length ? (
          <ul className="quick-results">
            {results.map(site => (
              <li key={site.id}>
                <button onClick={() => select(site)}>
                  <LayerMark id={site.layer} /><span><strong>{site.name}</strong><small>{site.locality}</small></span>
                  <small className="result-layer">{layerById[site.layer].shortLabel}</small>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="no-results" role="status">No locations match “{query}”.</p>}
      </div>
    </dialog>
  );
}
