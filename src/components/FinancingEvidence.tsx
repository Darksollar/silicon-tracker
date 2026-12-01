import { ArrowRight, ArrowUpRight, Link2 } from 'lucide-react';
import financingEvidence from '../data/financing-evidence.json';
import { buildoutDate } from '../data/buildout';

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function formatAmount(value: number, unit: string) {
  if (unit.startsWith('USD ')) return '$' + number.format(value) + ' ' + unit.slice(4);
  if (unit.startsWith('EUR ')) return '€' + number.format(value) + ' ' + unit.slice(4);
  if (unit === 'percent') return number.format(value) + '%';
  return number.format(value) + ' ' + unit;
}

export function FinancingEvidence({ selection, onSelect, permalink, timelineLink }: {
  selection?: string;
  onSelect: (id: string) => void;
  permalink: (id: string) => string;
  timelineLink: (project: string, financing: string) => string;
}) {
  const selected = financingEvidence.cases.find(item => item.id === selection) ?? financingEvidence.cases[0];
  const records = financingEvidence.transactions.filter(row => row.case === selected.id);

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
            {financingEvidence.cases.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
      </div>
      <div className="buildout-financing-case">
        <h3>{selected.title}</h3>
        <p>{selected.summary}</p>
        <p>Amounts use each disclosure’s basis and can overlap. The arrows follow the stated relationship between parties. They do not trace individual payments.</p>
        <div className="buildout-project-links">
          <a href={permalink(selected.id)}><Link2 size={14} aria-hidden="true" /> Case permalink</a>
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
              <strong>{row.value != null && row.unit ? formatAmount(row.value, row.unit) : 'Amount undisclosed'}</strong>
              <span>{row.status}</span>
              {row.event_date && <time dateTime={row.event_date}>{row.date_label && row.date_label + ' '}{buildoutDate(row.event_date)}</time>}
              {!row.event_date && row.event_month && <time dateTime={row.event_month}>{row.date_label && row.date_label + ' '}{month.format(new Date(row.event_month + '-01T00:00:00Z'))}</time>}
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
      <p className="buildout-locator">Research reviewed {buildoutDate(financingEvidence.reviewedOn)}.</p>
    </section>
  );
}
