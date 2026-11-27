import { CalendarDays, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import disclosures from '../data/hbm-disclosures.json';
import type { EvidenceType, HbmDisclosureEvent } from '../data/research-schema';

const events = disclosures as HbmDisclosureEvent[];
const evidenceLabels: Record<EvidenceType, string> = {
  reported: 'Reported',
  derived: 'Derived',
  guidance: 'Guidance',
  announced: 'Announced',
  estimate: 'Estimate',
};
const filters = [
  { id: 'all', label: 'All companies' },
  { id: 'sk-hynix', label: 'SK hynix' },
  { id: 'samsung', label: 'Samsung' },
  { id: 'micron', label: 'Micron' },
];
function dateLabel(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(value + 'T00:00:00Z'));
}

export function HbmTimeline() {
  const [companyFilter, setCompanyFilter] = useState('all');
  const visible = useMemo(() => events
    .filter(event => companyFilter === 'all' || event.companyId === companyFilter)
    .sort((a, b) => b.sourceDate.localeCompare(a.sourceDate) || a.companyName.localeCompare(b.companyName)),
  [companyFilter]);

  return (
    <section className="research-panel hbm-panel" aria-labelledby="hbm-timeline-title">
      <div className="research-panel-title">
        <div><span className="hbm-kicker">Memory product disclosures</span><h2 id="hbm-timeline-title">HBM disclosure timeline</h2></div>
        <span>{visible.length} milestones</span>
      </div>
      <p className="hbm-intro">A dated record of company statements about samples, production status, and shipment ramps. Every entry is a categorical milestone, not a unit-output count, shipment total, or fab-capacity figure.</p>
      <div className="hbm-filters" role="group" aria-label="Filter HBM disclosures by company">
        {filters.map(filter => (
          <button key={filter.id} type="button" aria-pressed={companyFilter === filter.id} onClick={() => setCompanyFilter(filter.id)}>
            {filter.label}
          </button>
        ))}
      </div>
      <ol className="hbm-events">
        {visible.map(event => (
          <li className="hbm-event" key={event.id}>
            <div className="hbm-event-meta">
              <span className="hbm-company-tag" data-company={event.companyId}>{event.companyName}</span>
              <span className="evidence-badge" data-evidence-type={event.evidenceType}>{evidenceLabels[event.evidenceType]}</span>
            </div>
            <p className="hbm-product">{event.product}</p>
            <h3>{event.title}</h3>
            <p className="hbm-summary">{event.summary}</p>
            <p className="hbm-window"><span>Milestone window</span>{event.milestoneWindow}</p>
            <div className="hbm-event-foot">
              <span><CalendarDays size={14} aria-hidden="true" /> Disclosed {dateLabel(event.sourceDate)}</span>
              <a href={event.sourceUrl} target="_blank" rel="noreferrer"><FileText size={14} aria-hidden="true" /> Company source</a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
