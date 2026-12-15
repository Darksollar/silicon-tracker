import { CircleX, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Facility } from '../data/schema';
import { layerById, regions } from '../data/catalog';
import { LayerMark } from './LayerMark';
import './SearchDialog.css';

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[,./–—-]+/g, ' ').trim();
}

export function filterSites(sites: Facility[], query: string) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return sites;
  return sites.filter(site => {
    const layer = layerById[site.layer];
    const region = regions.find(item => item.id === site.region);
    const text = normalize([site.name, site.label, site.organization, site.locality, site.kind, layer.label, layer.shortLabel, region?.name].join(' '));
    return terms.every(term => text.includes(term));
  });
}

export function SearchDialog({ sites, onSelect, trigger }: { sites: Facility[]; onSelect: (site: Facility) => void; trigger: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const current = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const matches = useMemo(() => {
    if (!open) return [];
    const term = normalize(query);
    const filtered = filterSites(sites, query);
    if (!term) return filtered;
    function rank(site: Facility) {
      const name = normalize(site.name);
      if (name === term) return 0;
      if (name.startsWith(term)) return 1;
      if (name.includes(term)) return 2;
      return 3;
    }
    return filtered.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  }, [sites, query, open]);

  useEffect(() => {
    if (trigger > 0 && dialog.current && !dialog.current.open) {
      setOpen(true);
      dialog.current.showModal();
      field.current?.focus();
    }
  }, [trigger]);

  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest' });
  }, [active, matches]);

  function dismiss() {
    dialog.current?.close();
    setOpen(false);
    setQuery('');
    setActive(0);
  }

  function select(site: Facility) {
    dismiss();
    onSelect(site);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss();
      return;
    }
    if (!matches.length) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    setActive(index => (index + step + matches.length) % matches.length);
  }

  return (
    <dialog className="search-dialog" ref={dialog} aria-label="Asset search"
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="search-surface">
        <form onSubmit={event => { event.preventDefault(); if (matches[active]) select(matches[active]); }}>
          <Search size={20} aria-hidden="true" />
          <input ref={field} type="text" enterKeyHint="go" role="combobox" autoComplete="off" aria-autocomplete="list"
            aria-label="Search by asset, operator or location" placeholder="Asset, operator or location"
            aria-controls="asset-results" aria-expanded={matches.length > 0}
            aria-activedescendant={matches[active] ? 'asset-option-' + active : undefined}
            value={query} onKeyDown={handleKey}
            onChange={event => { setQuery(event.target.value); setActive(0); }} />
          {query && <button type="button" className="icon-button" aria-label="Clear search"
            onClick={() => { setQuery(''); setActive(0); field.current?.focus(); }}><CircleX size={17} /></button>}
          <button type="button" className="icon-button" aria-label="Close search" onClick={dismiss}><X size={19} /></button>
        </form>
        <div className="search-caption">
          <p role="status">{matches.length
            ? `${matches.length} ${query.trim() ? (matches.length === 1 ? 'match' : 'matches') : 'assets'}`
            : query.trim() ? 'No matches. Try another company, city or layer.' : 'No assets available.'}</p>
          {matches.length > 0 && <span className="search-keys" aria-hidden="true">
            <kbd>↑ ↓</kbd> Navigate <kbd>Enter</kbd> Open in atlas <kbd>Esc</kbd> Close
          </span>}
        </div>
        <ul className="quick-results" id="asset-results" role="listbox" aria-label="Assets" hidden={!matches.length}>
          {matches.map((site, index) => (
            <li key={site.id} role="none">
              <button type="button" role="option" id={'asset-option-' + index} tabIndex={-1}
                aria-selected={active === index} ref={active === index ? current : null}
                onMouseDown={event => event.preventDefault()} onClick={() => select(site)}>
                <LayerMark id={site.layer} luminous />
                <span><strong>{site.name}</strong><small>{site.locality}</small></span>
                <small className="result-layer">{layerById[site.layer].shortLabel}</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
