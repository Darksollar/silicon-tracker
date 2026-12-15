import './ProjectPipeline.css';
import EvidencePanel from './EvidencePanel';
import { ArrowUpRight, ChevronDown, Link2, MapPin, Search } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { DataCenterProject, DataCenterProjectStatus } from '../data/research-schema';
import type { Facility } from '../data/schema';

interface Props {
  projects: DataCenterProject[];
  sites: Facility[];
  linkedProject: string | null;
  allProjectsHref: string;
  onAsset: (site: Facility) => void;
}

const statuses: DataCenterProjectStatus[] = ['announced', 'permitted', 'under construction', 'energized', 'operating'];
const statusLabels: Record<DataCenterProjectStatus, string> = {
  announced: 'Announced',
  permitted: 'Permitted',
  'under construction': 'Under construction',
  energized: 'Energized',
  operating: 'Operating',
};

export function ProjectPipeline({ projects, sites, linkedProject, allProjectsHref, onAsset }: Props) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<DataCenterProjectStatus | 'all'>('all');
  const [capacity, setCapacity] = useState('all');
  const [owner, setOwner] = useState('all');
  const search = useRef<HTMLInputElement>(null);
  const hasFilters = !!query.trim() || status !== 'all' || owner !== 'all' || capacity !== 'all';
  const byId = useMemo(() => new Map(sites.map(site => [site.id, site])), [sites]);
  const owners = useMemo(() => [...new Set(projects.map(project => project.owner))].sort(), [projects]);
  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter(project => {
      const matchesCapacity = capacity === 'all' || (capacity === 'disclosed' ? project.capacities.length > 0 : !project.capacities.length);
      const matchesOwner = owner === 'all' || project.owner === owner;
      const haystack = [project.name, project.location, project.country, project.owner, project.partners.join(' '), project.statusNote, ...project.capacities.map(row => row.label)].join(' ').toLowerCase();
      return (!linkedProject || project.id === linkedProject) && matchesCapacity && matchesOwner && (!term || haystack.includes(term));
    }).sort((a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) || a.name.localeCompare(b.name));
  }, [linkedProject, owner, projects, query, capacity]);
  const filtered = status === 'all' ? matches : matches.filter(project => project.status === status);
  const stages = statuses.map(stage => ({
    stage,
    count: matches.filter(project => project.status === stage).length,
  }));

  function resetFilters() {
    setQuery('');
    setStatus('all');
    setCapacity('all');
    setOwner('all');
    search.current?.focus();
  }

  const reviewDate = <p className="pipeline-asof">Source review <time dateTime="2026-12-01">Dec 1, 2026</time></p>;

  return (
    <section className="pipeline-page" data-record={!!linkedProject}>
      {linkedProject ? <div className="pipeline-back"><a className="button" href={allProjectsHref}>← Browse all projects</a>{reviewDate}</div> : <>
        <header className="pipeline-heading">
          <div className="pipeline-intro">
            <div>
              <h1>Data-center project pipeline</h1>
              <p className="pipeline-description">Explore publicly disclosed projects by stage, sponsor, and capacity.</p>
            </div>
            {reviewDate}
          </div>
          <div className="pipeline-stages" role="group" aria-label="Filter by stage">
            <button type="button" aria-pressed={status === 'all'} onClick={() => setStatus('all')}>
              <strong>{matches.length}</strong>All stages
            </button>
            {stages.map(({ stage, count }) => (
              <button key={stage} type="button" aria-pressed={status === stage}
                className={'status-' + stage.replaceAll(' ', '-')} onClick={() => setStatus(stage)}
                disabled={!count && status !== stage}>
                <strong>{count}</strong>{statusLabels[stage]}
              </button>
            ))}
          </div>
        </header>
        <div className="pipeline-controls">
          <label className="pipeline-search-field">
            <span>Search projects</span>
            <span className="pipeline-search"><Search size={17} aria-hidden="true" /><input ref={search} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Project, place, owner or partner" /></span>
          </label>
          <label><span>Capacity</span><select value={capacity} onChange={event => setCapacity(event.target.value)}>
            <option value="all">All projects</option>
            <option value="disclosed">Disclosed</option>
            <option value="undisclosed">Undisclosed</option>
          </select></label>
          <label><span>Owner / sponsor</span><select value={owner} onChange={event => setOwner(event.target.value)}><option value="all">All owners</option>{owners.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
          <div className="pipeline-results">
            <span role="status">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</span>
            {hasFilters && <button type="button" onClick={resetFilters}>Reset filters</button>}
          </div>
        </div>
      </>}
      <div className="pipeline-grid">
        {filtered.map(project => {
          const related = project.relatedAssetIds?.map(id => byId.get(id)).filter((site): site is Facility => !!site) ?? [];
          return (
            <article className="pipeline-card" key={project.id}>
              <header className="pipeline-card-heading">
                <div className="pipeline-card-top"><span className="pipeline-scope">{project.scope}</span><span className={'pipeline-status status-' + project.status.replaceAll(' ', '-')}>{statusLabels[project.status]}</span></div>
                {linkedProject ? <h1>{project.name}</h1> : <h2>
                  <a href={'?view=pipeline&project=' + encodeURIComponent(project.id)}>
                    {project.name} <Link2 size={17} aria-hidden="true" />
                  </a>
                </h2>}
                <p className="pipeline-location"><MapPin size={16} aria-hidden="true" />{project.location}</p>
              </header>
              <dl className="pipeline-owner"><dt>Owner / sponsor</dt><dd>{project.owner}</dd></dl>
              <section className="pipeline-capacities">
                {linkedProject ? <h2>Capacity disclosure</h2> : <h3>Capacity disclosure</h3>}
                {project.capacities.length ? project.capacities.map((capacity, index) => (
                  <div className="pipeline-capacity" key={index}>
                    <strong>{capacity.label}</strong>
                    <span>{capacity.basis}</span>
                    <EvidencePanel period={'Project schedule · ' + project.expectedDates} scope={capacity.scope}
                      category={capacity.basis.startsWith('accelerator count') || capacity.basis.includes('lease/offtake agreement')
                        ? 'Reported' : capacity.basis === 'expected first phase' ? 'Guidance' : 'Announced'}
                      sourceUrl={capacity.sourceUrl ?? project.sourceUrl} sourceDate={capacity.sourceDate ?? project.sourceDate} />
                  </div>
                )) : <p className="pipeline-undisclosed">Site-level MW or GW unavailable in the reviewed sources.</p>}
              </section>
              <details className="pipeline-details" open={!!linkedProject}>
                <summary>Project details <ChevronDown size={16} aria-hidden="true" /></summary>
                <dl className="pipeline-meta">
                  <div><dt>Partners</dt><dd>{project.partners.length ? project.partners.join(' · ') : 'Not publicly named'}</dd></div>
                </dl>
                <p className="pipeline-status-note">{project.statusNote}</p>
                <EvidencePanel period={'Project schedule · ' + project.expectedDates} scope={project.scope + ' · ' + statusLabels[project.status]}
                  category={project.status === 'announced' ? 'Announced' : 'Reported'}
                  sourceUrl={project.statusSourceUrl} sourceDate={project.statusSourceDate} />
              </details>
              <div className="pipeline-source-row">
                <a href={project.sourceUrl} target="_blank" rel="noreferrer">Project source · {project.sourceDate} <ArrowUpRight size={13} aria-hidden="true" /></a>
                {project.additionalSources?.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                  {source.label}{source.date && ' · ' + source.date} <ArrowUpRight size={13} aria-hidden="true" />
                </a>)}
                {related.map(site => <button key={site.id} aria-label={`Locate on atlas (${site.name})`} onClick={() => onAsset(site)}>Locate on atlas <MapPin size={13} aria-hidden="true" /></button>)}
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && <p className="pipeline-empty">{linkedProject ? 'This project record is unavailable.' : 'No projects match those filters. Choose All stages or reset your filters.'}</p>}
      <footer className="pipeline-footnote">
        <p>Projects come from public company, operator or government disclosures. Each stage reflects the latest verified evidence. Capacity can describe a plan, a contract or operating equipment. Regional totals cover multiple campuses. “Not publicly named” means the reviewed disclosure did not identify the partner or owner.</p>
      </footer>
    </section>
  );
}
