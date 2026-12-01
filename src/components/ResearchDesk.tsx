import { ArrowUpRight, BarChart3, MapPin, Search } from 'lucide-react';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import type { Corporation, MetricSeries } from '../data/research-schema';
import type { ChainRelationship, Facility } from '../data/schema';
import { corporationFor, corporations, researchAsOf } from '../data/corporations';
import { HbmTimeline } from './HbmTimeline';
import { MemorySignals } from './MemorySignals';
import { MetricChart } from './MetricChart';
import { SpendingDisclosures } from './SpendingDisclosures';

const ThirdPartyEstimates = lazy(() => import('./ThirdPartyEstimates'));

interface Props {
  company: Corporation;
  series: MetricSeries[];
  pending: boolean;
  error: boolean;
  sites: Facility[];
  relationships: ChainRelationship[];
  onCompany: (company: string) => void;
  onAsset: (site: Facility) => void;
}

export default function ResearchDesk({ company, series, pending, error, sites, relationships, onCompany, onAsset }: Props) {
  const [query, setQuery] = useState('');
  const [metric, setMetric] = useState('');
  const companyList = useRef<HTMLUListElement>(null);
  const eligible = useMemo(() => corporations.filter(row => (row.name + ' ' + row.sector + ' ' + (row.ticker ?? '')).toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const available = series.filter(row => row.company === company.id).sort((a, b) => (a.cadence === 'quarterly' ? 0 : 1) - (b.cadence === 'quarterly' ? 0 : 1));
  const current = available.find(row => row.id === metric) ?? available[0];
  const mapped = sites.filter(site => corporationFor(site.organization)?.id === company.id);
  const mappedIds = new Set(mapped.map(site => site.id));
  const related = relationships.filter(edge => mappedIds.has(edge.from) || mappedIds.has(edge.to));

  return (
    <div className="research-desk">
      <aside className="company-index" aria-label="Corporation directory">
        <div className="company-index-header"><h2 id="company-directory-title">Corporations</h2><span>{eligible.length}</span></div>
        <label className="company-search">
          <Search size={16} aria-hidden="true" />
          <input value={query} placeholder="Filter corporations" aria-label="Filter corporations" aria-controls="company-results"
            onChange={event => {
              setQuery(event.target.value);
              if (companyList.current) companyList.current.scrollTop = 0;
            }}
          />
        </label>
        <ul id="company-results" ref={companyList} className="company-list" tabIndex={eligible.length ? 0 : undefined} aria-labelledby="company-directory-title">
          {eligible.map(row => <li key={row.id}><button aria-pressed={row.id === company.id} onClick={() => { setMetric(''); onCompany(row.id); }}>
            <strong>{row.name}</strong><span>{row.sector}</span>
          </button></li>)}
        </ul>
        {eligible.length === 0 && <p className="no-results" role="status">No corporations match this search.</p>}
      </aside>
      <section className="company-workspace" aria-label="Corporation profile">
        <header className="company-heading">
          <div>
            <p className="company-kicker"><BarChart3 size={16} aria-hidden="true" /> Corporate research</p>
            <h1>{company.name}</h1>
            <div className="company-subhead">
              {company.ticker && <span>{company.ticker}</span>}
              <span><MapPin size={14} aria-hidden="true" /> {company.headquarters}</span>
            </div>
            <p className="company-description">{company.description}</p>
          </div>
          <a className="button" href={company.source.url} target="_blank" rel="noreferrer">Disclosures <ArrowUpRight size={14} aria-hidden="true" /></a>
        </header>
        <div className="research-grid">
          <div className="research-primary">
            <section className="research-panel chart-panel" aria-label="Reported historical data">
              <div className="research-panel-title"><h2>Reported history</h2><span>Source review · {researchAsOf}</span></div>
              {pending && <p className="coverage-message" role="status">Loading source-backed series…</p>}
              {error && <p className="coverage-message" role="alert">Historical series could not be loaded. Reload to retry.</p>}
              {!pending && !error && !current && <p className="coverage-message">Chart coverage is open for this company. The published corporate disclosures and mapped sites are available below.</p>}
              {current && <>
                <div className="metric-select-line"><label htmlFor="research-metric">Metric</label><select id="research-metric" value={current.id} onChange={event => setMetric(event.target.value)}>
                  {available.map(row => <option key={row.id} value={row.id}>{row.name} · {row.cadence}</option>)}
                </select></div>
                <MetricChart key={current.id} series={current} />
              </>}
            </section>
            <SpendingDisclosures companyId={company.id} />
            <Suspense fallback={<p className="coverage-message" role="status">Loading independent estimates…</p>}>
              <ThirdPartyEstimates key={company.id} companyId={company.id} />
            </Suspense>
          </div>
          <div className="research-secondary">
            <section className="research-panel"><div className="research-panel-title"><h2>Disclosure scope</h2></div><p className="coverage-message">{company.disclosure}</p></section>
            <section className="research-panel">
              <div className="research-panel-title"><h2>Mapped footprint</h2><span>{mapped.length} assets</span></div>
              <ul className="company-assets">{mapped.map(site => <li key={site.id}><button onClick={() => onAsset(site)}>
                <MapPin size={15} aria-hidden="true" /><span><strong>{site.name}</strong><small>{site.locality}</small></span>
              </button></li>)}</ul>
            </section>
            {related.length > 0 && <section className="research-panel">
              <div className="research-panel-title"><h2>Disclosed connections</h2><span>{related.length}</span></div>
              <ul className="research-connections">{related.map(edge => <li key={edge.id}>
                <strong>{edge.title}</strong><small>{edge.kind} · {edge.scope}</small><a href={edge.sources[0].url} target="_blank" rel="noreferrer">Source <ArrowUpRight size={13} aria-hidden="true" /></a>
              </li>)}</ul>
            </section>}
          </div>
        </div>
        <HbmTimeline />
        <MemorySignals />
      </section>
    </div>
  );
}
