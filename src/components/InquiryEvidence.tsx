import EvidencePanel from './EvidencePanel';
import { useFilter } from './useFilter';
import { useMemo } from 'react';
import { buildoutObservations, comparisonPeriodLabel, periodKey } from '../data/buildout';
import type { BuildoutObservation } from '../data/buildout';
import type { MetricSeries } from '../data/research-schema';
import Delivery from './Delivery';
import markets from '../data/memory-prices.json';
import './InquiryEvidence.css';

const companies = ['Alphabet', 'Amazon', 'Meta', 'Microsoft'];
const ram = markets.find(market => market.id === 'ram')!;
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const months = ram.observations.map(({ month, prices, through }) => ({
  month, prices, gap: prices[1] - prices[0],
  label: monthFormat.format(new Date(month + '-01T00:00:00Z')) + (through ? ' (1–' + through + ')' : ''),
}));

const thresholds = [50, 100, 150, 200, 250, 300, 350, 400];
type Capture = { capture: (text: string) => void };

function Premium({ capture }: Capture) {
  const index = (month: string) => months.findIndex(row => row.month === month);
  const [[from, to], setRange] = useFilter('ram.months', [months[0].month, months.at(-1)!.month],
    v => Array.isArray(v) && v.length === 2 && index(v[0]) >= 0 && index(v[1]) > index(v[0]));
  const start = index(from);
  const end = index(to);
  const [threshold, setThreshold] = useFilter('ram.threshold', 100, value => thresholds.includes(value));
  const [focus, setFocus] = useFilter('ram.focus', to, v => index(v) >= start && index(v) <= end,
    v => months[Math.min(end, Math.max(start, index(v)))].month);
  const window = months.slice(start, end + 1);
  const first = window.find(row => row.gap >= threshold);
  const selected = months[Math.min(end, Math.max(start, index(focus)))];
  const scale = Math.max(1, ...window.map(row => Math.abs(row.gap)));
  return <>
    <div className="iq-controls">
      <label>From<select value={start} onChange={e => setRange([months[Number(e.target.value)].month, to])}>
        {months.map(({ label }, i) => i < end && <option key={label} value={i}>{label}</option>)}
      </select></label>
      <label>Through<select value={end} onChange={e => setRange([from, months[Number(e.target.value)].month])}>
        {months.map(({ label }, i) => i > start && <option key={label} value={i}>{label}</option>)}
      </select></label>
      <label>Gap of at least<select value={threshold} onChange={e => setThreshold(Number(e.target.value))}>
        {thresholds.map(n => <option value={n} key={n}>${n}</option>)}
      </select></label>
    </div>
    <p role="status">{first ? <>First month in this window at or above ${threshold} · <strong>{first.label} (≈${first.gap})</strong></> :
      <>No month in this window reached a ${threshold} premium.</>}</p>
    <div className="iq-bars" role="group" aria-label="Monthly DDR5 premium in US dollars">
      {threshold <= scale && <i aria-hidden="true" style={{ bottom: threshold / scale * 100 + '%' }} />}
      {window.map(row => <button key={row.month} aria-pressed={row === selected} data-above={row.gap >= threshold}
        aria-label={row.label + ' estimated premium $' + row.gap}
        onClick={() => setFocus(row.month)} onFocus={() => setFocus(row.month)}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setFocus(row.month); }}>
        <span style={{ height: Math.abs(row.gap) / scale * 100 + '%' }} />
      </button>)}
    </div>
    <div className="iq-axis"><span>{window[0].label}</span><span>{window.at(-1)!.label}</span></div>
    <p aria-live="polite"><strong>{selected.label}</strong> · DDR5 ${selected.prices[1]} − DDR4 ${selected.prices[0]} ≈ <strong>${selected.gap}</strong> per kit</p>
    <p>Inspect a bar to see the inputs. Mint bars meet your threshold. A month already above it at the start may have crossed earlier.</p>
    <button className="button" onClick={() => capture([
      'US retail estimates per 32 GB kit · ' + window[0].label + ' to ' + window.at(-1)!.label,
      'First premium of at least $' + threshold + ' in this window · ' + (first ? first.label + ' (≈$' + first.gap + ')' : 'none'),
      selected.label + ' · ' + ram.products[1] + ' $' + selected.prices[1] + ' − ' + ram.products[0] + ' $' + selected.prices[0] + ' ≈ $' + selected.gap,
      ram.publisher + ' · ' + ram.sourceDate + ' · ' + ram.url,
    ].join('\n'))}>Add price evidence to notes</button>
    <EvidencePanel period={selected.label} sourceDate={ram.sourceDate} sourceUrl={ram.url} publisher={ram.publisher}
      scope="US retail · 32 GB desktop kits" category="Derived from estimates" unit="USD"
      formula="DDR5 price less DDR4 price" inputs={ram.products.map((label, i) => ({ label, value: selected.prices[i], sourceUrl: ram.url }))} />
    <details><summary>Estimates and source</summary>
      <p>US retail · {ram.unit} · {ram.products.join(' and ')}. {ram.method} November 2026 covers days 1–22. Retail prices alone cannot isolate AI demand.</p>
      <a href={ram.url} target="_blank" rel="noreferrer">{ram.publisher} · {ram.sourceDate} ↗</a>
    </details>
  </>;
}

function Filing({ row }: { row: BuildoutObservation }) {
  return <div>
    <p><strong>{row.metric === 'cash-capex' ? 'Cash capex' : 'Operating cash flow'}</strong> · {row.evidenceType} · {row.periodLabel} · {row.value} US$ bn</p>
    <p>{row.definition}</p>
    <EvidencePanel {...row} period={row.periodLabel} category={row.evidenceType} unit="US$ bn" />
  </div>;
}

function Cash({ series, capture }: Capture & { series: MetricSeries[] }) {
  const [chosen, setChosen] = useFilter('cash.companies', companies,
    value => Array.isArray(value) && value.length > 0 && new Set(value).size === value.length &&
      value.every(name => companies.includes(name)));
  const rows = useMemo(() => buildoutObservations(series), [series]);
  const balances = rows.filter(row => row.metric === 'cash-flow-after-ppe' && companies.some(name => name.toLowerCase() === row.companyId));
  const windows = [...new Set(balances.map(periodKey))].filter(key =>
    companies.every(name => balances.some(row => row.companyId === name.toLowerCase() && periodKey(row) === key))
  ).sort().reverse();
  const [period, setPeriod] = useFilter('cash.period', windows[0] ?? '', value => windows.includes(value));
  if (!windows.length) return <p>No shared reporting windows are available.</p>;
  const current = windows.includes(period) ? period : windows[0];
  const matches = chosen.map(name => {
    const entries = rows.filter(row => row.companyId === name.toLowerCase() && periodKey(row) === current && !row.comparison);
    const cash = entries.find(row => row.metric === 'operating-cash-flow')!;
    const capex = entries.find(row => row.metric === 'cash-capex')!;
    const balance = entries.find(row => row.metric === 'cash-flow-after-ppe')!;
    return { name, cash, capex, balance };
  });
  const max = Math.max(1, ...matches.flatMap(({ cash, capex }) => [cash.value, capex.value]));
  return <>
    <div className="iq-controls">
      <label>Calendar quarter<select value={current} onChange={e => setPeriod(e.target.value)}>
        {windows.map(key => <option value={key} key={key}>{comparisonPeriodLabel(key)}</option>)}
      </select></label>
      <div role="group" aria-label="Included companies">
        {companies.map(name => <button key={name} aria-pressed={chosen.includes(name)}
          disabled={chosen.length === 1 && chosen.includes(name)}
          onClick={() => setChosen(companies.filter(item => item === name ? !chosen.includes(item) : chosen.includes(item)))}>{name}</button>)}
      </div>
    </div>
    <p role="status"><strong>{matches.filter(({ balance }) => balance.value >= 0).length} of {matches.length}</strong> covered cash capital spending in {comparisonPeriodLabel(current)}.</p>
    <p>US$ billions · <strong>Operating cash flow</strong> minus <span className="iq-capex">cash capex</span> · Derived</p>
    {matches.map(({ name, cash, capex, balance }) => <details key={balance.id}>
      <summary>{name} · {cash.value} − {capex.value} = <span className={balance.value < 0 ? 'iq-capex' : ''}>{balance.value}</span>
        <span className="iq-pair" aria-hidden="true">
          <i style={{ width: cash.value / max * 100 + '%' }} /><i style={{ width: capex.value / max * 100 + '%' }} />
        </span>
      </summary>
      <Filing row={cash} /><Filing row={capex} />
    </details>)}
    <button className="button" onClick={() => capture([
      comparisonPeriodLabel(current) + ' · Consolidated operating cash flow less cash capex (US$ bn)',
      ...matches.flatMap(({ name, cash, capex, balance }) => [
        name + ' · ' + cash.value + ' − ' + capex.value + ' = ' + balance.value + ' (derived)',
        ...new Set([cash, capex].flatMap(row => [row.sourceUrl, ...(row.inputs ?? []).map(input => input.sourceUrl)])),
      ]),
    ].join('\n'))}>Add comparison to notes</button>
    <p>Expand a company to check its filings. A negative balance means spending exceeded operating cash for that quarter. These consolidated figures precede lease principal payments and cannot isolate AI returns.</p>
  </>;
}

export default function InquiryEvidence({ topic, series, capture }: Capture & { topic: 'cash' | 'ram' | 'delivery'; series: MetricSeries[] | null }) {
  return <div className="iq-data">
    {topic === 'delivery' ? <Delivery capture={capture} /> : topic === 'ram' ? <Premium capture={capture} /> : series ? <Cash series={series} capture={capture} /> : <p role="status">Loading company filings…</p>}
  </div>;
}
