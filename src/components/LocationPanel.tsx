import EvidencePanel from './EvidencePanel';
import { ArrowDownLeft, ArrowUpRight, Copy, FileText, Globe2, MapPin, X } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { layerById } from '../data/catalog';
import type { AssetProfile, Facility, Source, SupplyTrace } from '../data/schema';
import { siteObservations } from '../data/corporations';
import type { Corporation, MetricSeries } from '../data/research-schema';
import { MetricChart } from './MetricChart';
import { LayerMark } from './LayerMark';

import type { assetConnections } from '../data/connections';

const FinancingLinks = lazy(() => import('./FinancingLinks'));
const additionalParties: Record<string, string> = {
  'iren-childress': 'iren', 'sb-energy-orion-solar-belt': 'sb-energy', 'cerebras-sunnyvale': 'cerebras',
};

type InspectorView = 'asset' | 'metrics' | 'connections' | 'sources';
type Stage = SupplyTrace['stages'][number];

interface Props {
  site: Facility | null;
  profile?: AssetProfile;
  onMapLink: (id: string) => void;
  related: ReturnType<typeof assetConnections>;
  sites: Map<string, Facility>;
  corporations: Corporation[];
  stage: Stage | null;
  company?: Corporation;
  series: MetricSeries[];
  seriesStatus: 'loading' | 'ready' | 'error';
  onMetrics: () => void;
  onLocate?: (site: Facility) => void;
  onCompany: (id: string) => void;
  onSelect: (site: Facility) => void;
  onCompare: () => void;
  onClose: () => void;
  onBrowse: () => void;
}

function coordinateLabel(site: Facility) {
  const [longitude, latitude] = site.coordinates;
  const decimals = site.precision === 'Campus' ? 4 : 1;
  return [Math.abs(latitude).toFixed(decimals) + '° ' + (latitude < 0 ? 'S' : 'N'), Math.abs(longitude).toFixed(decimals) + '° ' + (longitude < 0 ? 'W' : 'E')].join(' · ');
}

function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ul className="source-list">
      {sources.map(source => (
        <li key={source.url}><a href={source.url} className="source" target="_blank" rel="noreferrer">
          <FileText size={15} aria-hidden="true" /><span>{source.label}</span><ArrowUpRight size={14} aria-hidden="true" />
        </a></li>
      ))}
    </ul>
  );
}

export function LocationPanel({ onCompare, onMapLink, site, profile, related, sites, corporations, stage, company, series, seriesStatus, onMetrics, onLocate, onCompany, onSelect, onClose, onBrowse }: Props) {
  const [view, setView] = useState<InspectorView>('asset');
  const [filter, setFilter] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const content = useRef<HTMLDivElement>(null);

  function showView(next: InspectorView, moveFocus = false) {
    setView(next);
    if (next === 'metrics' && company) onMetrics();
    if (moveFocus) requestAnimationFrame(() => content.current?.focus());
  }

  if (!site) {
    return (
      <section id="location-details" className="location-panel empty-panel" tabIndex={-1} aria-labelledby="location-title">
        <div className="inspector-label">{stage ? 'Trace stage' : 'Asset inspector'}<button className="icon-button" onClick={onClose} aria-label="Close inspector"><X size={17} /></button></div>
        <div className="inspector-empty-content">
          <h2 id="location-title">{stage?.label ?? 'Select an asset'}</h2>
          <p>{stage?.detail ?? 'Choose a pin, open the asset directory, or follow a stage in the supply chain.'}</p>
          <button className="button" onClick={onBrowse}>Browse assets</button>
        </div>
      </section>
    );
  }

  const layer = layerById[site.layer];
  const corporationById = new Map(corporations.map(item => [item.id, item] as const));
  const party = company?.id ?? additionalParties[site.id];
  const matches = related.filter(({edge, otherId}) =>
    [edge.title, edge.detail, edge.kind, edge.scope, sites.get(otherId)?.name, corporationById.get(otherId)?.name]
      .join(' ').toLowerCase().includes(filter.trim().toLowerCase()));
  const observations = siteObservations[site.id] ?? [];
  const tabs: { id: InspectorView; label: string }[] = [
    { id: 'asset', label: 'Asset' }, { id: 'metrics', label: 'Metrics' }, { id: 'connections', label: 'Connections' }, { id: 'sources', label: 'Sources' },
  ];
  const sources = [...new Map(site.sources.map(source => [source.url, source])).values()];
  const facts = [
    ['Owner / parent', profile?.owner ?? 'Undisclosed or multiple'],
    ['Operator', profile?.operator ?? site.organization],
    ['Site type', site.kind],
    ['Location precision', site.precision],
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus('Asset link copied');
    } catch {
      setShareStatus('Copy the address from your browser to share this asset.');
    }
  }

  return (
    <section id="location-details" className="location-panel" tabIndex={-1} aria-labelledby="location-title">
      <div className="inspector-label">
        <span>Asset inspector</span>
        {!onLocate && <button className="back-to-map" onClick={() => {
          const map = document.querySelector<HTMLCanvasElement>('.atlas-stage canvas');
          map?.focus({ preventScroll: true });
          map?.scrollIntoView({ block: 'center' });
        }}><Globe2 size={16} aria-hidden="true" /> Back to map</button>}
        <div className="inspector-actions">
          <button className="button compare-trigger" onClick={onCompare}>Compare</button>
          <button className="icon-button" onClick={copyLink} title="Copy asset link" aria-label="Copy asset link"><Copy size={15} /></button>
          <button className="icon-button" onClick={onClose} title="Close inspector" aria-label="Close inspector"><X size={19} /></button>
        </div>
      </div>
      {site.image && <figure className="location-image">
        <img src={site.image.src} alt={site.image.alt} width="880" height="580" />
        <figcaption>
          <span>{site.image.caption}</span>
          <span>
            <a href={site.image.source} title="Original photo and attribution. Display image resized and reformatted." target="_blank" rel="noreferrer">{site.image.credit}</a>
            {' · '}{site.image.licenseUrl
              ? <a href={site.image.licenseUrl} target="_blank" rel="noreferrer">{site.image.license}</a> : site.image.license}
          </span>
        </figcaption>
      </figure>}
      <div className="location-top">
        <div className="location-meta">
          <span className="layer-tag"><LayerMark id={layer.id} luminous />{layer.shortLabel}</span>
          {profile?.status && <span className="asset-state">{profile.status}</span>}
        </div>
        <h2 id="location-title">{site.name}</h2>
        <p className="place"><MapPin size={14} aria-hidden="true" />{site.locality}</p>
        {onLocate && <button type="button" className="button" onClick={() => onLocate(site)}><Globe2 size={15} aria-hidden="true" /> Show on atlas</button>}
      </div>
      <div className="inspector-tabs" role="group" aria-label="Inspector section">
        {tabs.map(tab => <button key={tab.id} aria-pressed={view === tab.id} onClick={() => showView(tab.id)}>
          {tab.label}{tab.id === 'connections' && <span>{related.length}</span>}
        </button>)}
      </div>
      <div className="inspector-scroll" key={view} ref={content} role="region" tabIndex={0} aria-label={tabs.find(tab => tab.id === view)?.label + ' details'}>
        {view === 'asset' && (
          <>
            <p className="location-summary">{site.summary}</p>
            <dl className="asset-facts">
              {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              {profile?.address && <div className="wide"><dt>Published location</dt><dd>{profile.address}</dd></div>}
              <div className="wide"><dt>Map coordinates</dt><dd className="mono">{coordinateLabel(site)}</dd></div>
            </dl>
            {profile?.technology && <section className="inspector-section"><h3>Process &amp; technology</h3><p>{profile.technology}</p></section>}
            {profile && <section className="inspector-section io">
              <div><h3><ArrowDownLeft size={15} /> Inputs</h3><ul>{profile.inputs.map(item => <li key={item}>{item}</li>)}</ul></div>
              <div><h3><ArrowUpRight size={15} /> Outputs</h3><ul>{profile.outputs.map(item => <li key={item}>{item}</li>)}</ul></div>
            </section>}
            {stage && <section className="inspector-section"><h3>{stage.label} in this trace</h3><p>{stage.detail}</p></section>}
            {profile?.notes?.map(note => <p key={note} className="asset-note">{note}</p>)}
            {(company || observations.length > 0) && <button className="button inspector-more" onClick={() => showView('metrics', true)}>View metrics</button>}
            {related.length > 0 && <button className="button inspector-more" onClick={() => showView('connections', true)}>Explore documented connections</button>}
          </>
        )}
        {view === 'metrics' && (
          <>
            <section className="inspector-section source-section">
              <h3>Site &amp; local operation</h3>
              {!observations.length && <p>There is no quantitative site disclosure in this record. See Asset and Sources for operating details.</p>}
              <ul className="site-metrics">{observations.map(observation => <li key={observation.title + observation.period}>
                <div className="site-observation-head"><span>{observation.title}</span><span data-basis={observation.basis}>{observation.basis}</span></div>
                <strong>{observation.value}</strong><small>{observation.scope} · {observation.period}</small>
                <p>{observation.detail}</p>
                {observation.source && <EvidencePanel period={observation.period} scope={observation.scope} category={observation.basis} sourceUrl={observation.source.url} publisher={observation.source.label} />}
              </li>)}</ul>
            </section>
            {company && <section className="inspector-section parent-metrics">
              <h3>{company.name} corporate disclosures</h3>
              <p>Corporate context for this location. Check the reporting scope before using a figure as a site measure.</p>
              <button className="button inspector-more" onClick={() => onCompany(company.id)}>Open corporation profile</button>
              {seriesStatus === 'loading' && <p role="status">Loading corporate history…</p>}
              {seriesStatus === 'error' && <p role="alert">Corporate history could not load. Reload to try again.</p>}
              {series[0] && <MetricChart key={series[0].id} compact series={series[0]} />}
            </section>}
          </>
        )}
        {view === 'connections' && (
          <div className="connections-list">
            {party && <Suspense fallback={null}><FinancingLinks party={party} /></Suspense>}
            <p className="asset-note">Company and product links give context. They do not confirm a shipment at this pin.</p>
            {related.length > 4 && <input type="search" className="connection-search" aria-label="Filter connections" placeholder="Filter by partner, product or scope" value={filter} onChange={e => setFilter(e.target.value)} />}
            {!matches.length && <p className="location-summary">{related.length ? 'No matching connections.' : 'No documented supply-chain links for this asset yet.'}</p>}
            {matches.map(({edge, incoming, otherId, exact}) => {
              const other = sites.get(otherId);
              const otherCompany = corporationById.get(otherId);
              if (!other && !otherCompany) return null;
              return <article className="connection-card" key={edge.id}>
                <div className="connection-meta"><span>{exact ? edge.kind : 'Company context'}</span><span>{edge.scope}</span></div>
                <h3>{edge.title}</h3>
                {!exact && <small>Via {company?.name} · {edge.kind}</small>}
                {(edge.basis || edge.asOf) && <small>{[edge.basis, edge.asOf].filter(Boolean).join(' · ')}</small>}
                <button className="counterparty" onClick={() => other ? onSelect(other) : onCompany(otherCompany!.id)}>
                  {incoming ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                  <span>{other?.name ?? otherCompany?.name}</span>
                </button>
                <p>{edge.detail}</p>
                {otherCompany && !other && <small>Map reference · {otherCompany.headquarters} (HQ)</small>}
                  <button className="counterparty" onClick={() => onMapLink(edge.id)}><Globe2 size={15} /> Show link on Atlas</button>
                <SourceList sources={edge.sources} />
              </article>;
            })}
          </div>
        )}
        {view === 'sources' && (
          <>
            <section className="inspector-section source-section"><h3>Asset sources</h3><SourceList sources={sources} /></section>
            {profile?.milestones?.length ? <section className="inspector-section">
              <h3>Disclosed milestones</h3>
              <ol className="milestones">{profile.milestones.map(item => <li key={item.date}>
                <span>{item.date}{item.guidance ? ' · Management guidance' : ''}</span>
                <a href={item.source.url} target="_blank" rel="noreferrer">{item.description}</a>
              </li>)}</ol>
            </section> : null}
          </>
        )}
      </div>
      <p className={shareStatus ? 'share-status' : 'screen-reader'} role="status">{shareStatus}</p>
    </section>
  );
}
