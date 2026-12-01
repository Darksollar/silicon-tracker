import { ArrowRight, ArrowUpRight, Link2 } from 'lucide-react';
import { financingAmount, financingCases, financingDate, financingRecords } from '../data/financing-network';

export function FinancingEvidence({ selection, onSelect, permalink, timelineLink }: {
  selection?: string;
  onSelect: (id: string) => void;
  permalink: (id: string) => string;
  timelineLink: (project: string, financing: string) => string;
}) {
  const selected = financingCases.find(item => item.id === selection) ?? financingCases[0];
  const records = financingRecords.filter(row => row.case === selected.id);

  return (
    <section id="buildout-financing" className="buildout-panel buildout-financing" aria-labelledby="buildout-financing-title">
      <div className="buildout-section-heading">
        <div>
          <h2 id="buildout-financing-title">Financing relationships</h2>
          <p>Follow financing, purchase commitments and infrastructure delivery through the original disclosures.</p>
        </div>
        <label className="buildout-project-select">
          <span>Financing case</span>
          <select value={selected.id} onChange={event => onSelect(event.target.value)}>
            {financingCases.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
      </div>
      <div className="buildout-financing-case">
        <h3>{selected.title}</h3>
        <p>{selected.summary}</p>
        <p>Amounts use each disclosure’s basis and can overlap. The arrows follow the stated relationship between parties. They do not trace individual payments.</p>
        <div className="buildout-project-links">
          <a href={permalink(selected.id)}><Link2 size={14} aria-hidden="true" /> Case permalink</a>
          <a href={'?view=circular-financing&case=' + encodeURIComponent(selected.id)}>Explore relationship map <ArrowUpRight size={14} aria-hidden="true" /></a>
          {selected.projectId && <a href={'?view=pipeline&project=' + encodeURIComponent(selected.projectId)}>
            Pipeline project <ArrowUpRight size={14} aria-hidden="true" />
          </a>}
          {selected.timelineId && <a href={timelineLink(selected.timelineId, selected.id)}>
            Deployment timeline <ArrowUpRight size={14} aria-hidden="true" />
          </a>}
        </div>
      </div>
      <ul className="buildout-financing-records">
        {records.map(row => (
          <li key={row.id}>
            <div className="buildout-financing-amount">
              <strong>{financingAmount(row)}</strong>
              <span>{row.status}</span>
              {(row.event_date || row.event_month) && <time dateTime={row.event_date ?? row.event_month}>{financingDate(row)}</time>}
            </div>
            <div>
              <h4>{row.from_entity} <ArrowRight size={15} role="img" aria-label="to" /> {row.to_entity}</h4>
              <p className="buildout-financing-instrument">{row.relationship}</p>
              <p>{row.note}</p>
              <div className="buildout-project-links">
                <a href={row.source_url} target="_blank" rel="noreferrer">
                  {row.source_locator} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                {row.supporting_source_url && <a href={row.supporting_source_url} target="_blank" rel="noreferrer">
                  Supporting disclosure <ArrowUpRight size={14} aria-hidden="true" />
                </a>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
