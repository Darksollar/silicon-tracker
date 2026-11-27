import { ArrowDownLeft, ArrowUpRight, Copy, FileText, MapPin, X } from 'lucide-react';
import { useState } from 'react';
import { layerById } from '../data/catalog';
import type { AssetProfile, ChainRelationship, Facility, Source, SupplyTrace } from '../data/schema';
import { siteObservations } from '../data/corporations';
import type { Corporation, MetricSeries } from '../data/research-schema';
import { MetricChart } from './MetricChart';
import { LayerMark } from './LayerMark';

type InspectorView = 'asset' | 'metrics' | 'connections' | 'sources';
type Stage = SupplyTrace['stages'][number];

interface Props {
  site: Facility | null;
  profile?: AssetProfile;
  related: ChainRelationship[];
  sites: Map<string, Facility>;
  corporations: Corporation[];
  stage: Stage | null;
  company?: Corporation;
  series: MetricSeries[];
  onCompany: (id: string) => void;
  onSelect: (site: Facility) => void;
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

export function LocationPanel({ site, profile, related, sites, corporations, stage, company, series, onCompany, onSelect, onClose, onBrowse }: Props) {
  const [view, setView] = useState<InspectorView>('asset');
  const [shareStatus, setShareStatus] = useState('');
  if (!site) {
    return (
      <aside id="location-details" className="location-panel empty-panel" aria-label="Asset inspector">
        <div className="inspector-label">{stage ? 'Trace stage' : 'Asset inspector'}<button className="icon-button" onClick={onClose} aria-label="Close inspector"><X size={17} /></button></div>
        <div className="inspector-empty-content">
          <h2>{stage?.label ?? 'Select an asset'}</h2>
          <p>{stage?.detail ?? 'Choose a pin, open the asset directory, or follow a stage in the supply chain.'}</p>
          <button className="button" onClick={onBrowse}>Browse assets</button>
        </div>
      </aside>
    );
  }

  const layer = layerById[site.layer];
  const corporationById = new Map(corporations.map(item => [item.id, item] as const));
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
    <aside id="location-details" className="location-panel" aria-label="Asset inspector">
      <div className="inspector-label">
        <span>Asset inspector</span>
        <div className="inspector-actions">
          <button className="icon-button" onClick={copyLink} title="Copy asset link" aria-label="Copy asset link"><Copy size={15} /></button>
          <button className="icon-button" onClick={onClose} title="Close inspector" aria-label="Close inspector"><X size={19} /></button>
        </div>
      </div>
      <div className="location-top">
        <div className="location-meta">
          <span className="layer-tag"><LayerMark id={layer.id} luminous />{layer.shortLabel}</span>
          {profile?.status && <span className="asset-state">{profile.status}</span>}
        </div>
        <h2>{site.name}</h2>
        <p className="place"><MapPin size={14} aria-hidden="true" />{site.locality}</p>
      </div>
      <div className="inspector-tabs" role="group" aria-label="Inspector section">
        {tabs.map(tab => <button key={tab.id} aria-pressed={view === tab.id} onClick={() => setView(tab.id)}>
          {tab.label}{tab.id === 'connections' && <span>{related.length}</span>}
        </button>)}
      </div>
      <div className="inspector-scroll" key={view} tabIndex={0} aria-label={tabs.find(tab => tab.id === view)?.label + ' details'}>
        {view === 'asset' && (
          <>
            {site.image && <figure className="location-image">
              <img src={site.image.src} alt={site.image.alt} width="880" height="580" />
              <figcaption><span>{site.image.caption}</span><span><a href={site.image.source} title="Original photo and attribution. Display image resized and reformatted." target="_blank" rel="noreferrer">{site.image.credit}</a>{' · '}{site.image.licenseUrl
                ? <a href={site.image.licenseUrl} target="_blank" rel="noreferrer">{site.image.license}</a> : site.image.license}</span></figcaption>
            </figure>}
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
            {(company || observations.length > 0) && <button className="button inspector-more" onClick={() => setView('metrics')}>View production &amp; workforce metrics</button>}
            {related.length > 0 && <button className="button inspector-more" onClick={() => setView('connections')}>Explore documented connections</button>}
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
                {observation.source && <SourceList sources={[observation.source]} />}
              </li>)}</ul>
            </section>
            {company && <section className="inspector-section parent-metrics">
              <h3>{company.name} corporate disclosures</h3>
              <p>Corporate context for this location. Check the reporting scope before using a figure as a site measure.</p>
              <button className="button inspector-more" onClick={() => onCompany(company.id)}>Open corporation profile</button>
              {series[0] && <MetricChart key={series[0].id} compact series={series[0]} />}
            </section>}
          </>
        )}
        {view === 'connections' && (
          <div className="connections-list">
            <p className="asset-note">Direction and scope describe the disclosure behind each link.</p>
            {related.length === 0 && <p className="location-summary">No named upstream or downstream counterparty is documented for this asset in the current dataset.</p>}
            {related.map(edge => {
              const incoming = edge.to === site.id;
              const otherId = incoming ? edge.from : edge.to;
              const other = sites.get(otherId);
              const otherCompany = corporationById.get(otherId);
              if (!other && !otherCompany) return null;
              return <article className="connection-card" key={edge.id}>
                <div className="connection-meta"><span>{otherCompany ? 'Related company' : incoming ? 'Upstream' : 'Downstream'} · {edge.kind}</span><span>{edge.scope}</span></div>
                <h3>{edge.title}</h3>
                <button className="counterparty" onClick={() => other ? onSelect(other) : onCompany(otherCompany!.id)}>
                  {incoming ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                  <span>{other?.name ?? otherCompany?.name}</span>
                </button>
                <p>{edge.detail}</p>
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
    </aside>
  );
}
