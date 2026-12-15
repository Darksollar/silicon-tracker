import { ArrowRight, Columns2, ExternalLink, Link2, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import type { AtlasDataset, Facility } from '../data/schema';
import { filterSites } from './SearchDialog';
import { LayerMark } from './LayerMark';
import './AssetComparison.css';

interface Props {
  dataset: AtlasDataset;
  first: Facility;
  second?: Facility;
  onChange: (site?: Facility) => void;
  onClose: () => void;
  onOpen: (site: Facility) => void;
}

export function AssetComparison({ dataset, first, second, onChange, onClose, onOpen }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState('');
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.scrollTop = 0;
    element.querySelector<HTMLElement>(second ? 'h2' : 'input')?.focus({ preventScroll: true });
    setFeedback('');
  }, [second]);

  const pair = second ? [first, second] : [];
  const matches = second ? [] : filterSites(dataset.facilities, query)
    .filter(site => site.id !== first.id)
    .sort((a, b) => Number(b.layer === first.layer) - Number(a.layer === first.layer));
  const facts = pair.map(site => {
    const profile = dataset.profiles[site.id];
    return {
      'Location': site.locality,
      'Site type': site.kind,
      'Operator': profile?.operator ?? site.organization,
      'Owner / parent': profile?.owner,
      'Status': profile?.status,
      'Technology': profile?.technology,
      'Map precision': site.precision,
      'Inputs': profile?.inputs.join(', '),
      'Outputs': profile?.outputs.join(', '),
      'Overview': site.summary,
    };
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      setFeedback('Comparison link copied');
    } catch {
      setFeedback('Copy the address from your browser to share this comparison.');
    }
  }

  return <dialog className="asset-compare" ref={dialog} aria-labelledby="compare-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header>
      <Columns2 size={20} aria-hidden="true" />
      <h2 id="compare-title" tabIndex={-1}>Compare assets</h2>
      <button className="icon-button" aria-label="Close comparison" onClick={onClose}><X size={20} /></button>
    </header>
    {!second ? <div className="compare-picker">
      <p>Compare <strong>{first.name}</strong> with another asset. Assets in the same layer appear first.</p>
      <input type="search" placeholder="Search assets, operators or locations" aria-label="Find a second asset"
        value={query} onChange={event => setQuery(event.target.value)} />
      <div role="status">{matches.length ? matches.length + ' available' : 'No other assets match. Try a different name or place.'}</div>
      <div className="compare-options" key={query}>
        {matches.map(site => <button key={site.id} onClick={() => onChange(site)}>
          <LayerMark id={site.layer} luminous /><span>{site.name}<small>{site.locality}</small></span><ArrowRight size={15} />
        </button>)}
      </div>
    </div> : <>
      <div className="compare-actions">
        <button className="button" onClick={() => { setQuery(''); onChange(); }}>Change asset</button>
        <button className="button" onClick={copy}><Link2 size={16} /> Copy link</button>
        <span role="status">{feedback}</span>
      </div>
      <div className="compare-pair">
        {pair.map(site => <button key={site.id} title="View on atlas" onClick={() => onOpen(site)}>
          <LayerMark id={site.layer} luminous /> {site.name} <ArrowRight size={15} />
        </button>)}
      </div>
      <dl>
        {(Object.keys(facts[0]) as (keyof typeof facts[number])[]).filter(key => facts.some(item => item[key])).map(key =>
          <div key={key}><dt>{key}</dt>{facts.map((item, i) => <dd key={pair[i].id}>{item[key] || 'Not documented'}</dd>)}</div>)}
        <div><dt>Sources</dt>{pair.map(site => <dd key={site.id}>{site.sources.map((source, i) =>
          <a key={i} href={source.url} target="_blank" rel="noreferrer">{source.label} <ExternalLink size={12} /></a>)}</dd>)}</div>
      </dl>
    </>}
  </dialog>;
}
