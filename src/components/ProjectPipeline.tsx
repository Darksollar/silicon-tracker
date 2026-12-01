import { ArrowUpRight, ChevronDown, Factory, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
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
  const [status, setStatus] = useState('all');
  const [owner, setOwner] = useState('all');
  const byId = useMemo(() => new Map(sites.map(site => [site.id, site])), [sites]);
  const owners = useMemo(() => [...new Set(projects.map(project => project.owner))].sort(), [projects]);
  const counts = useMemo(() => Object.fromEntries(statuses.map(stage => [stage, projects.filter(project => project.status === stage).length])) as Record<DataCenterProjectStatus, number>, [projects]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter(project => {
      const matchesStatus = status === 'all' || project.status === status;
      const matchesOwner = owner === 'all' || project.owner === owner;
      const haystack = [project.name, project.location, project.country, project.owner, project.partners.join(' '), project.statusNote].join(' ').toLowerCase();
      return (!linkedProject || project.id === linkedProject) && matchesStatus && matchesOwner && (!term || haystack.includes(term));
    }).sort((a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) || a.name.localeCompare(b.name));
  }, [linkedProject, owner, projects, query, status]);
  const capacityDisclosures = projects.filter(project => project.capacities.length > 0).length;

  return (
    <section className="pipeline-page">
      <header className="pipeline-heading">
        <div className="pipeline-intro">
          <div>
            <p className="company-kicker"><Factory size={16} aria-hidden="true" /> AI infrastructure</p>
            <h1>Data-center project pipeline</h1>
            <p className="pipeline-description">Explore publicly disclosed projects by stage, sponsor, and capacity.</p>
          </div>
          <p className="pipeline-asof">Source review <time dateTime="2026-12-01">Dec 1, 2026</time></p>
        </div>
        <dl className="pipeline-summary" aria-label="Project pipeline summary">
          <div><dt>Tracked projects</dt><dd>{projects.length}</dd></div>
          <div><dt>Under construction</dt><dd>{counts['under construction']}</dd></div>
          <div><dt>Operating</dt><dd>{counts.operating}</dd></div>
          <div><dt>With capacity disclosures</dt><dd>{capacityDisclosures}</dd></div>
        </dl>
      </header>
      {linkedProject ? <div className="pipeline-controls"><a className="button" href={allProjectsHref}>Browse all projects</a></div> : <div className="pipeline-controls">
        <label className="pipeline-search-field">
          <span>Search projects</span>
          <span className="pipeline-search"><Search size={17} aria-hidden="true" /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Project, place, owner or partner" /></span>
        </label>
        <label><span>Status</span><select value={status} onChange={event => setStatus(event.target.value)}><option value="all">All stages</option>{statuses.map(stage => <option key={stage} value={stage}>{statusLabels[stage]}</option>)}</select></label>
        <label><span>Owner / sponsor</span><select value={owner} onChange={event => setOwner(event.target.value)}><option value="all">All owners</option>{owners.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
        <span className="pipeline-result-count" role="status">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</span>
      </div>}
      <div className="pipeline-grid">
        {filtered.map(project => {
          const related = project.relatedAssetIds?.map(id => byId.get(id)).filter((site): site is Facility => !!site) ?? [];
          return (
            <article className="pipeline-card" key={project.id}>
              <header className="pipeline-card-heading">
                <div className="pipeline-card-top"><span className="pipeline-scope">{project.scope}</span><span className={'pipeline-status status-' + project.status.replaceAll(' ', '-')}>{statusLabels[project.status]}</span></div>
                <h2>{project.name}</h2>
                <p className="pipeline-location"><MapPin size={16} aria-hidden="true" />{project.location}</p>
              </header>
              <dl className="pipeline-owner"><dt>Owner / sponsor</dt><dd>{project.owner}</dd></dl>
              <section className="pipeline-capacities" aria-label="Disclosed project capacity">
                <h3>Capacity disclosure</h3>
                {project.capacities.length ? project.capacities.map((capacity, index) => (
                  <div className="pipeline-capacity" key={index}>
                    <strong>{capacity.label}</strong>
                    <span>{capacity.basis}</span>
                    <small>{capacity.scope}</small>
                    {capacity.sourceUrl && <a className="pipeline-capacity-source" href={capacity.sourceUrl} target="_blank" rel="noreferrer">Capacity source · {capacity.sourceDate ?? project.sourceDate} <ArrowUpRight size={12} aria-hidden="true" /></a>}
                  </div>
                )) : <p className="pipeline-undisclosed">Site-level MW or GW unavailable in the reviewed sources.</p>}
              </section>
              <details className="pipeline-details">
                <summary>Project details <ChevronDown size={16} aria-hidden="true" /></summary>
                <dl className="pipeline-meta">
                  <div><dt>Partners</dt><dd>{project.partners.length ? project.partners.join(' · ') : 'Not publicly named'}</dd></div>
                  <div><dt>Expected dates</dt><dd>{project.expectedDates}</dd></div>
                </dl>
                <p className="pipeline-status-note">{project.statusNote}</p>
              </details>
              <div className="pipeline-source-row">
                <a href={project.sourceUrl} target="_blank" rel="noreferrer">Project source · {project.sourceDate} <ArrowUpRight size={13} aria-hidden="true" /></a>
                {project.statusSourceUrl !== project.sourceUrl && <a href={project.statusSourceUrl} target="_blank" rel="noreferrer">Stage source · {project.statusSourceDate} <ArrowUpRight size={13} aria-hidden="true" /></a>}
                {project.additionalSources?.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                  {source.label}{source.date && ' · ' + source.date} <ArrowUpRight size={13} aria-hidden="true" />
                </a>)}
                {related.map(site => <button key={site.id} onClick={() => onAsset(site)}>Locate on atlas <MapPin size={13} aria-hidden="true" /></button>)}
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && <p className="pipeline-empty">No projects match those filters.</p>}
      <footer className="pipeline-footnote">
        <p>Inclusion: public company, operator, or government disclosures identifying an AI/data-center campus or a defined multi-campus program. Multi-campus figures remain regional totals, qualitative capacity remains qualitative, and projects with weak stage evidence stay at their last verified stage. “Not publicly named” means the reviewed disclosure did not identify the partner or owner role.</p>
      </footer>
    </section>
  );
}
