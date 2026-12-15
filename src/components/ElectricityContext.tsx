import electricity from '../data/electricity.json';
import plans from '../data/grid-plans.json';
import EvidencePanel from './EvidencePanel';
import { useFilter } from './useFilter';

const regions = {
  'childress-horizon': ['TX', 'Texas'],
  'fairwater-mount-pleasant': ['WI', 'Wisconsin'],
  'hyperion-richland-parish': ['LA', 'Louisiana'],
} as const;
const sectors = { ALL: 'All sectors', RES: 'Residential', COM: 'Commercial', IND: 'Industrial' };
const caution = 'A statewide price change cannot establish that this project caused it. Weather, fuel costs and other customers also affect the totals.';
const format = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const label = (month: string) => format.format(new Date(month + '-01T00:00:00Z'));
const number = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

interface Props {
  id: string;
  through: string;
  events: { sourceDate: string; title: string }[];
  capture: (text: string) => void;
}

export default function ElectricityContext({ id, through, events, capture }: Props) {
  const [sector, setSector] = useFilter<keyof typeof sectors>('delivery.sector', 'ALL', v => typeof v === 'string' && Object.hasOwn(sectors, v));
  const key = id as keyof typeof regions;
  const [state, name] = regions[key];
  const plan = plans[key].sourceDate <= through ? plans[key] : null;
  const rows = electricity.data[state][sector].filter(r => r.month <= through.slice(0,7));
  const [month, select] = useFilter('delivery.month', rows.at(-1)!.month, v => rows.some(r => r.month === v));
  const current = rows.find(r => r.month === month) ?? rows.at(-1)!;
  const prior = rows[rows.indexOf(current) - 12];
  const scope = name + ' statewide · ' + sectors[sector];
  const markers = (m: string) => events.filter(e => e.sourceDate.startsWith(m)).map(e => e.title);
  const describe = (row: typeof current) => label(row.month) + ' · ' + row.price + ' ¢/kWh · ' + row.sales + ' million kWh sold';

  return <section className="power-context">
    <span className="company-kicker">Local economic context</span>
    <h2 className="delivery-title">Electricity in {name}</h2>
    <p>Monthly retail sales measure energy demand across the state. They cannot tell us peak demand, the site’s consumption or its tariff.</p>
    <div className="iq-controls">
      <label>Customer sector<select value={sector} onChange={e => setSector(e.target.value as keyof typeof sectors)}>
        {Object.entries(sectors).map(([code, title]) => <option key={code} value={code}>{title}</option>)}
      </select></label>
      <label>Measurement month<select value={current.month} onChange={e => select(e.target.value)}>
        {rows.map(r => <option key={r.month} value={r.month}>{label(r.month)}</option>)}
      </select></label>
    </div>
    {(['price','sales'] as const).map(metric => {
      const title = metric === 'price' ? 'Average retail price' : 'Retail electricity sales';
      const unit = metric === 'price' ? '¢/kWh' : 'million kWh';
      const peak = Math.max(...rows.map(r => r[metric]));
      return <div key={metric}>
        <div className="power-readout">{title}<strong>{number(current[metric])} {unit}</strong></div>
        {prior && <p>{label(prior.month)} · {number(prior[metric])} {unit}</p>}
        <div className="power-bars" role="group" aria-label={title}>
          {rows.map(r => <button key={r.month} aria-pressed={r === current} onClick={() => select(r.month)}
            title={[describe(r), ...markers(r.month)].join(' · ')} aria-label={label(r.month) + ' ' + number(r[metric]) + ' ' + unit}>
            <i style={{ height: r[metric] / peak * 100 + '%' }} />
            {!!markers(r.month).length && <b />}
          </button>)}
        </div>
        <div className="power-axis"><span>{label(rows[0].month)}</span><span>{label(rows.at(-1)!.month)}</span></div>
      </div>;
    })}
    <p>Gold dots mark project disclosures. Select a bar to inspect that month.</p>
    <p aria-live="polite"><strong>{label(current.month)}</strong> · {markers(current.month).join(' · ') || 'No project disclosure in this timeline.'}</p>
    <p>{caution}</p>
    <p>Retrospective EIA snapshot through the cutoff month, capped at September 2026. Full-month figures may include later days and revisions. 2026 values are preliminary.</p>
    <EvidencePanel period={label(current.month) + (prior ? ' and ' + label(prior.month) : '')}
      scope={scope} category="Reported" publisher="EIA · State electricity data" {...electricity} />
    {plan ? <>
      <h3>{plan.title}</h3><p>{plan.detail}</p>
      <EvidencePanel {...plan} />
    </> : <p>No grid plan in this collection by the selected disclosure date.</p>}
    <button className="button" onClick={() => capture([
      scope + ' · retrospective electricity context through ' + through, describe(current),
      ...(prior ? [describe(prior)] : []), ...markers(current.month), caution,
      'EIA · ' + electricity.sourceDate + ' · ' + electricity.sourceUrl,
      ...(plan ? [plan.title, plan.detail, plan.publisher + ' · ' + plan.sourceDate + ' · ' + plan.sourceUrl] : []),
    ].join('\n'))}>Add electricity context to notes</button>
  </section>;
}
