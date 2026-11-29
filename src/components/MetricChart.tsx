import { BarChart3, FileText } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import type { EvidenceType, MetricPoint, MetricSeries } from '../data/research-schema';

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
export const amount = (value: number) => number.format(value);
export const ordinal = (point: Pick<MetricPoint, 'year' | 'quarter'>) => point.year * 4 + (point.quarter ?? 0);
const evidenceLabels: Record<EvidenceType, string> = {
  reported: 'Reported',
  derived: 'Derived',
  guidance: 'Guidance',
  announced: 'Announced',
  estimate: 'Estimate',
};
function EvidenceTag({ type }: { type: EvidenceType }) {
  return <span className="evidence-badge" data-evidence-type={type}>{evidenceLabels[type]}</span>;
}
export function sourceDateLabel(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(value + 'T00:00:00Z'));
}
export function period(point: MetricPoint, series: MetricSeries) {
  const year = (series.calendar === 'fiscal' ? 'FY' : '') + point.year;
  return point.quarter ? 'Q' + point.quarter + ' ' + year : year;
}

export function axisCeiling(value: number) {
  const step = 10 ** Math.floor(Math.log10(value || 1));
  return Math.ceil(value / (step / 2)) * step / 2 || 1;
}

function change(current: number, base: number | undefined, percentage: boolean) {
  if (base === undefined || (!percentage && base === 0)) return '—';
  const delta = percentage ? current - base : (current / base - 1) * 100;
  const rounded = Number(delta.toFixed(1));
  return (rounded > 0 ? '+' : '') + rounded.toFixed(1) + (percentage ? ' pp' : '%');
}

export function MetricChart({ series, compact = false }: { series: MetricSeries; compact?: boolean }) {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 710px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 710px)');
    const update = () => setNarrow(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [horizon, setHorizon] = useState<number>(0);
  const [selection, setSelection] = useState<number | null>(null);
  const gradientId = useId().replace(/[^\w-]/g, '');
  const points = useMemo(() => [...series.points].sort((a, b) => ordinal(a) - ordinal(b)), [series]);
  const latest = points[points.length - 1];
  if (!latest) return null;
  const interval = series.cadence === 'quarterly' ? 1 : 4;
  const maxOrdinal = ordinal(latest);
  const cutoff = horizon ? maxOrdinal - horizon * 4 + interval : 0;
  const filtered = points.filter(point => ordinal(point) >= cutoff);
  const selected = filtered.find(point => ordinal(point) === selection) ?? latest;
  const lastOrdinal = ordinal(filtered[0]);
  const span = Math.max(interval, maxOrdinal - lastOrdinal);
  const prior = points.find(point => ordinal(point) === ordinal(selected) - interval);
  const priorYear = points.find(point => ordinal(point) === ordinal(selected) - 4);
  const peak = axisCeiling(Math.max(...filtered.map(point => point.value)));
  const width = compact ? 330 : narrow ? 470 : 880;
  const height = compact ? 128 : narrow ? 225 : 290;
  const left = compact ? 40 : 62;
  const top = 11;
  const bottom = height - 28;
  const right = width - (compact ? 21 : 39);
  const x = (point: MetricPoint) => left + (ordinal(point) - lastOrdinal) / span * (right - left);
  const y = (value: number) => bottom - (value / peak) * (bottom - top);
  const segments: MetricPoint[][] = [];
  for (const point of filtered) {
    const tail = segments.at(-1)?.at(-1);
    if (!tail || ordinal(point) - ordinal(tail) > interval) segments.push([point]);
    else segments.at(-1)?.push(point);
  }
  const step = Math.max(1, Math.ceil(filtered.length / (compact ? 3 : narrow ? 4 : 7)));
  const years = filtered.filter((_, index) => index === 0 || index % step === 0 && index < filtered.length - 1);
  if (filtered.length > 1 && x(latest) - x(years.at(-1)!) > 52) years.push(latest);

  return (
    <div className={compact ? 'metrics-chart is-compact' : 'metrics-chart'}>
      <div className="metric-heading">
        <div><span className="metric-cadence">{series.kind} · {series.scope} · {series.unit}</span><h2>{series.name}</h2></div>
        {!compact && <div className="metric-range" role="group" aria-label="Chart range">
          {[{ years: 0, label: 'All history' }, { years: 3, label: '3 years' }, { years: 1, label: '1 year' }].map(option => <button key={option.years} aria-pressed={horizon === option.years} onClick={() => { setHorizon(option.years); setSelection(null); }}>{option.label}</button>)}
        </div>}
      </div>
      <div className="metric-readouts">
        <div className="metric-current-readout">
          <span>{period(selected, series)} <EvidenceTag type={selected.evidenceType} /></span>
          <strong>{amount(selected.value)} <small>{selected.unit}</small></strong>
          <small className="metric-readout-scope">{selected.scope}</small>
        </div>
        {!compact && <><div><span>{series.cadence === 'quarterly' ? 'Quarter over quarter' : 'Year over year'}</span><strong>{change(selected.value, prior?.value, series.kind === 'Utilization' || series.kind === 'Revenue mix')}</strong></div>
          {series.cadence === 'quarterly' && <div><span>Year over year</span><strong>{change(selected.value, priorYear?.value, series.kind === 'Utilization' || series.kind === 'Revenue mix')}</strong></div>}</>}
      </div>
      <svg className="metric-svg" viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label={series.name + ' in ' + series.unit + ' from ' + period(filtered[0], series) + ' through ' + period(latest, series)}>
        <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop stopColor="var(--accent)" stopOpacity=".26" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".025" /></linearGradient></defs>
        {[0, .25, .5, .75, 1].map(tick => <g key={tick}>
          <line x1={left} y1={y(tick * peak)} x2={right} y2={y(tick * peak)} className="metric-grid" />
          <text x={left - 7} y={y(tick * peak) + 4} textAnchor="end">{amount(tick * peak)}</text>
        </g>)}
        {years.map(point => <text key={ordinal(point)} x={x(point)} y={height - 8} textAnchor="middle">{compact ? String(point.year) : period(point, series)}</text>)}
        {segments.map(segment => {
          const path = segment.map((point, index) => (index === 0 ? 'M' : 'L') + x(point) + ' ' + y(point.value)).join(' ');
          return <g key={ordinal(segment[0])}>
            {segment.length > 1 && <path d={path + ' L' + x(segment.at(-1)!) + ' ' + bottom + ' L' + x(segment[0]) + ' ' + bottom + ' Z'} fill={'url(#' + gradientId + ')'} />}
            <path d={path} className="metric-line" />
          </g>;
        })}
        <line className="metric-selection" x1={x(selected)} x2={x(selected)} y1={top} y2={bottom} />
        {filtered.map(point => <g key={ordinal(point)}>
          <circle cx={x(point)} cy={y(point.value)} r={point === selected ? 4.5 : 2.5} className={point === selected ? 'selected-point' : 'metric-point'} />
          <circle cx={x(point)} cy={y(point.value)} r={11} fill="transparent" onPointerEnter={() => setSelection(ordinal(point))} onClick={() => setSelection(ordinal(point))} />
        </g>)}
      </svg>
      <p className="metric-definition"><BarChart3 size={15} aria-hidden="true" />{series.definition}</p>
      {!compact && <details className="metric-table">
        <summary>Observations and source documents</summary>
        <div className="metric-table-scroll">
          <table><thead><tr><th scope="col">Period</th><th scope="col">Value ({series.unit})</th><th scope="col">Evidence</th><th scope="col">Source date</th><th scope="col">Disclosure</th></tr></thead>
            <tbody>{[...filtered].reverse().map(point => <tr key={ordinal(point)}>
              <th scope="row"><button onClick={() => setSelection(ordinal(point))} aria-pressed={point === selected}>{period(point, series)}</button></th>
              <td>{amount(point.value)} <small>{point.unit}</small></td>
              <td><EvidenceTag type={point.evidenceType} /></td>
              <td><time dateTime={point.sourceDate}>{sourceDateLabel(point.sourceDate)}</time></td>
              <td>
                <a href={point.sourceUrl} target="_blank" rel="noreferrer" title={point.scope}><FileText size={14} aria-hidden="true" /> Source</a>
                {point.comparisonSourceUrl && <a href={point.comparisonSourceUrl} target="_blank" rel="noreferrer" title={point.derivationNote ?? 'Supporting input for the derived observation'}>Calculation input</a>}
              </td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>}
    </div>
  );
}
