import EvidencePanel from './EvidencePanel';
import { HbmTimeline } from './HbmTimeline';
import { MemorySignals } from './MemorySignals';
import { useLayoutEffect, useRef, useState } from 'react';
import markets from '../data/memory-prices.json';
import './MemoryPrices.css';

type Market = typeof markets[number];
type Observation = Market['observations'][number];
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function period(row: Observation) {
  const month = monthFormat.format(new Date(row.month + '-01T00:00:00Z'));
  return row.through ? month + ' (1–' + row.through + ' only)' : month;
}

function RamHistory({ market }: { market: Market }) {
  const rows = market.observations;
  const [active, setActive] = useState(rows.length - 1);
  const [indexed, setIndexed] = useState(false);
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(900);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const left = 45;
  const span = width - left - 17;
  const height = width < 550 ? 210 : 275;
  const month = (row: Observation) => Date.parse(row.month + '-01');
  const start = month(rows[0]);
  const x = (row: Observation) => left + span * (month(row) - start) / (month(rows.at(-1)!) - start);
  const value = (row: Observation, i: number) => indexed ? row.prices[i] / rows[0].prices[i] * 100 : row.prices[i];
  const maximum = Math.ceil(Math.max(...rows.flatMap(row => row.prices.map((_, i) => value(row, i)))) / 200) * 200;
  const y = (n: number) => 14 + height * (1 - n / maximum);
  const selected = rows[active];
  const colors = ['var(--accent)', '#fbb975'];
  const step = width < 550 ? 6 : width < 830 ? 4 : 2;
  function inspect(event: React.PointerEvent<SVGSVGElement>) {
    const pos = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setActive(rows.reduce((best, row, i) => Math.abs(x(row) - pos) < Math.abs(x(rows[best]) - pos) ? i : best, 0));
  }
  return <>
    <div className="price-basis">
      <strong>{period(selected)}</strong>
      <div className="metric-range" role="group" aria-label="Chart units">
        <button aria-pressed={!indexed} onClick={() => setIndexed(false)}>USD</button>
        <button aria-pressed={indexed} onClick={() => setIndexed(true)}>Index · Jan 2025 = 100</button>
      </div>
    </div>
    <div className="ram-legend">
      {market.products.map((product, i) => <div key={product} style={{color: colors[i]}}>
        <span>{i ? '◆' : '●'} {product}</span>
        <strong>≈{indexed ? '' : '$'}{Math.round(value(selected, i))}</strong>
      </div>)}
    </div>
    <svg ref={ref} width="100%" height={height + 52} className="ram-history" role="img"
      aria-label="Monthly estimated DDR4 and DDR5 retail prices. Use the slider below to inspect each month."
      onPointerMove={inspect} onPointerDown={inspect}>
      {[0,1,2,3,4].map(tick => {
        const n = tick * maximum / 4;
        return <g key={tick}>
          <line x1={left} x2={width - 17} y1={y(n)} y2={y(n)} stroke="var(--border)" />
          <text x={left-8} y={y(n)+4} textAnchor="end">{!indexed && '$'}{n}</text>
        </g>;
      })}
      {rows.map((row, i) => (i === rows.length - 1 || (i % step === 0 && x(rows.at(-1)!) - x(row) > 82)) &&
        <text key={row.month} x={x(row)} y={height + 40} textAnchor={i === rows.length - 1 ? 'end' : 'middle'}>
          {monthFormat.format(month(row)).replace(' 20', ' ’')}{row.through && '*'}
        </text>)}
      <line x1={x(selected)} x2={x(selected)} y1={14} y2={height+14} stroke="var(--quiet)" strokeDasharray="3 4" />
      {market.products.map((product, i) => <g key={product} stroke={colors[i]} fill={colors[i]}>
        {rows.map((row, j) => {
          const prev = rows[j-1];
          const r = j === active ? 6 : 3;
          return <g key={row.month}>
            {prev && month(row)-month(prev) <= 31*86400000 &&
              <line x1={x(prev)} y1={y(value(prev,i))} x2={x(row)} y2={y(value(row,i))} strokeWidth="2.5" strokeDasharray={row.through ? '5 4' : undefined} />}
            <g transform={`translate(${x(row)} ${y(value(row,i))})`} fill={row.through ? 'var(--panel)' : colors[i]} strokeWidth="1.5">
              {i ? <rect x={-r*.75} y={-r*.75} width={r*1.5} height={r*1.5} transform="rotate(45)" /> : <circle r={r} />}
            </g>
          </g>;
        })}
      </g>)}
    </svg>
    <input type="range" aria-label="Inspect month" min="0" max={rows.length-1} value={active}
      aria-valuetext={period(selected) + ', ' + market.products.map((name,i) => name + ' approximately ' + Math.round(value(selected,i)) + (indexed ? ' index points' : ' dollars')).join(', ')}
      onChange={event => setActive(Number(event.target.value))} />
    <p>* November 2026 covers days 1–22. {market.method}</p>
    <EvidencePanel period={period(selected)} scope={'US retail · ' + market.unit} category={indexed ? 'Derived from estimates' : 'Estimate'}
      sourceUrl={market.url} publisher={market.publisher} sourceDate={market.sourceDate} unit="USD"
      formula={indexed ? 'Monthly estimate ÷ January 2025 estimate × 100' : undefined}
      inputs={indexed ? market.products.flatMap((name, i) => [selected, rows[0]].map(row => ({
        label: name + ' · ' + period(row), value: row.prices[i], sourceDate: market.sourceDate, sourceUrl: market.url,
      }))) : undefined} />
  </>;
}

function Comparison({ market }: { market: Market }) {
  const rows = market.observations;
  const start = 0;
  const end = rows.length - 1;
  const estimate = market.evidenceType === 'estimate';
  const price = (value: number) => estimate ? '≈$' + value : '$' + value.toFixed(2);
  const peak = Math.max(...rows[start].prices, ...rows[end].prices);

  return <div className="price-body">
    <div className="price-basis">
      <span className="evidence-badge" data-evidence-type={market.evidenceType}>{estimate ? 'Estimate' : 'Reported'}</span>
      US retail · USD per {market.unit}
    </div>
    {estimate ? <RamHistory market={market} /> : <>
    <p>{market.method}</p>
    <div className="price-results" aria-live="polite" aria-atomic="true">
      {market.products.map((name, index) => {
        const base = rows[start].prices[index];
        const last = rows[end].prices[index];
        const change = Number(((last / base - 1) * 100).toFixed(estimate ? 0 : 1));
        return <div key={name} className="price-product">
          <h3>{name}</h3>
          {[rows[start], rows[end]].map(row => <div key={row.month} className="price-row">
            <span>{period(row)}</span>
            <div aria-hidden="true"><i style={{ width: row.prices[index] / peak * 100 + '%' }} /></div>
            <strong>{price(row.prices[index])}</strong>
          </div>)}
          <div className="price-change">Derived{estimate && ' from estimates'} · (${last.toFixed(estimate ? 0 : 2)} ÷ ${base.toFixed(estimate ? 0 : 2)} − 1) × 100 = <strong>{estimate && '≈'}{change > 0 && '+'}{change.toFixed(estimate ? 0 : 1)}%</strong></div>
          <EvidencePanel period={period(rows[start]) + ' to ' + period(rows[end])} scope={'US retail · ' + name}
            category="Derived from reported quotes" sourceUrl={market.url} publisher={market.publisher} sourceDate={market.sourceDate}
            formula="(Last price ÷ first price − 1) × 100" unit="USD"
            inputs={[rows[end], rows[start]].map(row => ({
              label: period(row), value: row.prices[index], sourceDate: market.sourceDate, sourceUrl: market.url,
            }))} />
        </div>;
      })}
    </div>
    </>}
    <p>Retail prices alone cannot establish how much AI demand contributed to a change.</p>
    <details>
      <summary>All {rows.length} periods · {estimate ? 'estimated averages' : 'reported quotes'} in USD</summary>
      <div className="metric-table-scroll" role="region" aria-label="Price history" tabIndex={0}>
        <table><thead><tr><th scope="col">Period</th>{market.products.map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead>
          <tbody>{rows.map(row => <tr key={row.month}><th scope="row">{period(row)}</th>
            {row.prices.map((value, i) => <td key={market.products[i]}>{price(value)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </div>;
}

const sections = [['ram', 'RAM prices'], ['ssd', 'SSD prices'], ['hbm', 'HBM timeline'], ['capacity', 'Capacity & contracts']];

export default function MemoryDesk({ panel, onChange }: { panel: string; onChange: (panel: string) => void }) {
  const current = sections.find(([id]) => id === panel)?.[0] ?? 'ram';
  const market = markets.find(item => item.id === current);
  return <div className="memory-desk">
    <header className="memory-heading">
      <h1>Memory &amp; storage</h1>
      <div role="group" aria-label="Memory research" className="memory-tabs">
        {sections.map(([id, label]) => <button key={id} aria-pressed={current === id} onClick={() => onChange(id)}>{label}</button>)}
      </div>
    </header>
    {market ? <section className="research-panel memory-prices">
      <div className="research-panel-title">
        <h2>{current === 'ram' ? 'DDR4 vs DDR5 · Monthly price history' : 'SSD prices · Two retail snapshots'}</h2>
        <span>{market.observations.length} periods</span>
      </div>
      <Comparison key={current} market={market} />
    </section> : current === 'hbm' ? <HbmTimeline /> : <MemorySignals />}
  </div>;
}
