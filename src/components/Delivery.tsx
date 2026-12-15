import ElectricityContext from './ElectricityContext';
import EvidencePanel from './EvidencePanel';
import { BookPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { buildoutDate, buildoutProjects } from '../data/buildout';
import { useFilter } from './useFilter';
import './Delivery.css';

const projects = buildoutProjects.filter(project => project.events.some(event => event.delivery));

export default function Delivery({ capture }: { capture: (text: string) => void }) {
  const [[id, cutoff], choose] = useFilter('delivery.selection', [projects[0].id, ''],
    value => Array.isArray(value) && projects.some(p => p.id === value[0] &&
      (value[1] === '' || p.events.some(e => e.sourceDate === value[1]))),
    ([projectId, date]) => [projectId, date || projects.find(p => p.id === projectId)!.events.map(e => e.sourceDate).sort().at(-1)!]);
  const [expanded, expand] = useFilter('delivery.grid', false as boolean, v => typeof v === 'boolean');
  const project = projects.find(p => p.id === id)!;
  const dates = [...new Set(project.events.map(e => e.sourceDate))].sort();
  const through = cutoff || dates.at(-1)!;
  const dateIndex = dates.indexOf(through);
  const events = project.events.filter(e => e.sourceDate <= through)
    .sort((a, b) => a.sourceDate.localeCompare(b.sourceDate));
  const figures = new Map<string, typeof events[number]>();
  for (const event of events) {
    const measure = event.delivery?.measure;
    if (measure) figures.set(measure.bucket, event);
  }
  const contracted = events.find(e => e.delivery?.contractedITMW)?.delivery?.contractedITMW;
  const accepted = figures.get('Operation')?.delivery?.acceptedITMW;
  const finding = accepted && contracted
    ? 'Derived · ' + accepted + ' MW accepted ÷ ≈' + contracted + ' MW contracted ≈ ' +
      Math.round(100 * accepted / contracted) + '% of contracted IT load. Utilization remains unknown.'
    : figures.has('Operation') ? 'The first facility opened. These sources give no operating IT load in MW.'
    : 'These disclosures do not establish operating capacity. Missing evidence does not imply zero.';
  const limit = 'The share of investment spent on operating assets remains unknown.';
  function save() {
    capture([project.title + ' · ' + project.location + ' · Disclosures through ' + through, finding, limit,
      ...events.map(e => [
        e.sourceDate + ' · ' + e.delivery!.stage + ' · ' + e.delivery!.evidence + (e.eventDate ? ' · Event ' + e.eventDate : ''),
        e.title + '. ' + e.detail, 'Open question · ' + e.delivery!.unknown,
        [e.publisher, e.locator, e.sourceUrl].filter(Boolean).join(' · '),
      ].join('\n')),
    ].join('\n\n'));
  }

  return <>
    <div className="iq-controls">
      <div role="group" aria-label="Project">
        {projects.map(p => <button key={p.id} aria-pressed={p === project}
          onClick={() => { if (p !== project) choose([p.id, '']); }}>{p.location.split(',')[0]}</button>)}
      </div>
      <div className="delivery-date">
        <label htmlFor="disclosure-date">Disclosures through</label>
        <button aria-label="Previous disclosure" disabled={dateIndex === 0}
          onClick={() => choose([id, dates[dateIndex - 1]])}><ChevronLeft size={17} /></button>
        <select id="disclosure-date" value={through} onChange={e => choose([id, e.target.value])}>
          {dates.map(date => <option key={date} value={date}>{buildoutDate(date)}</option>)}
        </select>
        <button aria-label="Next disclosure" disabled={dateIndex === dates.length - 1}
          onClick={() => choose([id, dates[dateIndex + 1]])}><ChevronRight size={17} /></button>
      </div>
    </div>
    <section className="delivery-summary" aria-live="polite">
      <span className="company-kicker">{project.location}</span>
      <h2>{project.title}</h2>
      <div className="delivery-figures">
        {[...figures].map(([bucket, event]) => {
          const measure = event.delivery!.measure!;
          return <a href={'#' + event.id} key={bucket}>{bucket}<strong>{measure.value}</strong>{measure.scope}</a>;
        })}
        {!figures.has('Operation') && <div>Operation<strong>Unknown</strong>No confirmation yet</div>}
      </div>
      <p>{finding} {limit}</p>
    </section>
    <button className="button" onClick={save}><BookPlus size={16} /> Add timeline to notes</button>
    <details className="power-toggle" open={expanded} onToggle={e => expand(e.currentTarget.open)}>
      <summary>Local economic context · Electricity prices, demand and grid plans</summary>
      <ElectricityContext key={id + through} id={id} events={events} through={through} capture={capture} />
    </details>
    <h2 className="delivery-title">Disclosure timeline</h2>
    <p>Each date marks publication. Select a figure above to find its source. Project scopes can overlap, so dollar amounts cannot be added.</p>
    <ol className="delivery-events">
      {events.map(e => <li id={e.id} key={e.id}>
        <div><time dateTime={e.sourceDate}>{buildoutDate(e.sourceDate)}</time> · {e.delivery!.stage} · {e.delivery!.evidence}</div>
        <h3>{e.title}</h3>
        {e.eventDate && e.eventDate !== e.sourceDate && <small>Event on {buildoutDate(e.eventDate)}</small>}
        <p>{e.detail}</p>
        <p><b>Still unknown</b> · {e.delivery!.unknown}</p>
        <EvidencePanel {...e} period={e.eventDate ?? 'Event date unspecified'} scope={project.title}
          category={e.delivery!.evidence} publisher={[e.publisher, e.locator].filter(Boolean).join(' · ')} />
      </li>)}
    </ol>
  </>;
}
