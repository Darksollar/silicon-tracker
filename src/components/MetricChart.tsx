import EvidencePanel from './EvidencePanel';
import './MetricChart.css';
import { BarChart3, FileText } from 'lucide-react';
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
const markerPaths: Record<EvidenceType, string> = {
  reported: 'M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  derived: 'M0 -5L5 0L0 5L-5 0Z',
  guidance: 'M0 -5L5 4H-5Z',
  announced: 'M-4 -4H4V4H-4Z',
  estimate: 'M-5 -1.5H-1.5V-5H1.5V-1.5H5V1.5H1.5V5H-1.5V1.5H-5Z',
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

function PointEvidence({ point, series }: { point: MetricPoint; series: MetricSeries }) {
  return <EvidencePanel {...point} period={period(point, series)} category={point.evidenceType}
    formula={point.derivationNote} inputs={point.inputs ?? (point.comparisonSourceUrl ? [{
      sourceUrl: point.comparisonSourceUrl, sourceDate: point.comparisonSourceDate, label: 'Supporting input',
    }] : undefined)} />;
}

function historical(point: MetricPoint) {
  return point.evidenceType === 'reported' || point.evidenceType === 'derived';
}

function change(current: number, base: number | undefined, percentage: boolean) {
  if (base === undefined || (!percentage && base <= 0)) return '—';
  const delta = percentage ? current - base : (current / base - 1) * 100;
  const rounded = Number(delta.toFixed(1));
  return (rounded > 0 ? '+' : '') + rounded.toFixed(1) + (percentage ? ' pp' : '%');
}

export function MetricChart({ series, compact = false }: { series: MetricSeries; compact?: boolean }) {
  const chart = useRef<SVGSVGElement>(null);
  const pinned = useRef(false);
  const [width, setWidth] = useState(compact ? 330 : 760);
  const [horizon, setHorizon] = useState<number>(0);
  const [selection, setSelection] = useState<number | null>(null);
  const gradientId = useId().replace(/[^\w-]/g, '');
  const points = useMemo(() => [...series.points].sort((a, b) => ordinal(a) - ordinal(b)), [series]);
  const latest = points[points.length - 1];
  const hasPoints = points.length > 0;
  useLayoutEffect(() => {
    const svg = chart.current;
    if (!svg) return;
    function measure(value: number) {
      const pixels = Math.floor(value);
      if (pixels > 0) setWidth(pixels);
    }
    measure(svg.clientWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    observer.observe(svg);
    return () => observer.disconnect();
  }, [hasPoints]);
  if (!latest) return null;
  const interval = series.cadence === 'quarterly' ? 1 : 4;
  const maxOrdinal = ordinal(latest);
  const cutoff = horizon ? maxOrdinal - horizon * 4 + interval : 0;
  const filtered = points.filter(point => ordinal(point) >= cutoff);
  const selected = filtered.find(point => ordinal(point) === selection) ?? latest;
  const lastOrdinal = ordinal(filtered[0]);
  const span = Math.max(interval, maxOrdinal - lastOrdinal);
  const percentage = series.kind === 'Utilization' || series.kind === 'Revenue mix';
  const comparisons = (series.cadence === 'quarterly' ? [1, 4] : [4]).map(offset => {
    const base = points.find(point => ordinal(point) === ordinal(selected) - offset && historical(point));
    const label = offset === 1 ? 'Quarter over quarter' : 'Year over year';
    return { label, base, delta: change(selected.value, base?.value, percentage) };
  });
  const evidenceTypes = [...new Set(filtered.map(point => point.evidenceType))];
  const values = filtered.map(point => point.value);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const tickSize = axisCeiling((max - min || 1) / (compact ? 3 : 4));
  const firstTick = Math.floor(min / tickSize);
  const lastTick = Math.max(firstTick + 1, Math.ceil(max / tickSize));
  const ticks = Array.from({ length: lastTick - firstTick + 1 }, (_, index) => (firstTick + index) * tickSize);
  const axisLabel = (point: MetricPoint) => compact && point.quarter ? `Q${point.quarter} ’${String(point.year).slice(-2)}` : period(point, series);
  const glyphWidth = compact ? 6 : 7.2;
  const labelWidth = Math.max(...filtered.map(point => axisLabel(point).length)) * glyphWidth;
  const height = compact ? 142 : Math.min(274, Math.max(202, Math.round(width * .33)));
  const left = Math.ceil(Math.max(labelWidth / 2 + 5, Math.max(...ticks.map(tick => amount(tick).length)) * glyphWidth + 11));
  const top = 13;
  const bottom = height - 30;
  const right = width - Math.ceil(labelWidth / 2 + 5);
  const x = (point: MetricPoint) => left + (ordinal(point) - lastOrdinal) / span * (right - left);
  const y = (value: number) => bottom - (value / tickSize - firstTick) / (lastTick - firstTick) * (bottom - top);
  const zero = y(0);
  const segments: MetricPoint[][] = [];
  for (const point of filtered) {
    const tail = segments.at(-1)?.at(-1);
    if (!tail || !historical(tail) || !historical(point) || ordinal(point) - ordinal(tail) > interval) segments.push([point]);
    else segments.at(-1)?.push(point);
  }
  const labelGap = Math.max(labelWidth + 12, (right - left) / (compact ? 3 : 7));
  const dates = [filtered[0]];
  for (const point of filtered.slice(1, -1)) {
    if (x(point) - x(dates.at(-1)!) >= labelGap && x(latest) - x(point) >= labelGap) dates.push(point);
  }
  if (x(latest) - x(dates.at(-1)!) >= labelGap) dates.push(latest);
  const MetricTitle = compact ? 'h4' : 'h3';

  return (
    <div className={compact ? 'metrics-chart is-compact' : 'metrics-chart'}>
      <div className="metric-heading">
        <div><MetricTitle className="metric-title">{series.name}</MetricTitle><span className="metric-cadence">{series.kind} · {selected.scope}</span></div>
        {!compact && <div className="metric-range" role="group" aria-label="Chart range">
          {[{ years: 0, label: 'All history' }, { years: 3, label: '3 years' }, { years: 1, label: '1 year' }].map(option => <button key={option.years} aria-pressed={horizon === option.years} onClick={() => { setHorizon(option.years); setSelection(null); }}>{option.label}</button>)}
        </div>}
      </div>
      <div className="metric-readouts">
        <div className="metric-current-readout">
          <span>{period(selected, series)} <EvidenceTag type={selected.evidenceType} /></span>
          <strong>{amount(selected.value)} <small>{selected.unit}</small></strong>
        </div>
        {!compact && historical(selected) && comparisons.map(({ label, delta }) =>
          <div key={label}><span>{label}</span><strong>{delta}</strong></div>)}
      </div>
      <svg ref={chart} onPointerLeave={() => { pinned.current = false; }} className="metric-svg" viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label={series.name + ' in ' + series.unit + ' from ' + period(filtered[0], series) + ' through ' + period(latest, series)}>
        <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop stopColor="var(--accent)" stopOpacity=".22" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".04" /></linearGradient></defs>
        {ticks.map(tick => <g key={tick}>
          <line x1={left} y1={y(tick)} x2={right} y2={y(tick)} className={tick === 0 ? 'metric-grid metric-zero' : 'metric-grid'} />
          <text x={left - 7} y={y(tick) + 4} textAnchor="end">{amount(tick)}</text>
        </g>)}
        {dates.map(point => <text key={ordinal(point)} x={x(point)} y={height - 8} textAnchor="middle">{axisLabel(point)}</text>)}
        {segments.map(segment => {
          const path = segment.map((point, index) => (index === 0 ? 'M' : 'L') + x(point) + ' ' + y(point.value)).join(' ');
          return <g key={ordinal(segment[0])}>
            {segment.length > 1 && <path d={path + ' L' + x(segment.at(-1)!) + ' ' + zero + ' L' + x(segment[0]) + ' ' + zero + ' Z'} fill={'url(#' + gradientId + ')'} />}
            <path d={path} className="metric-line" />
          </g>;
        })}
        <line className="metric-selection" x1={x(selected)} x2={x(selected)} y1={top} y2={bottom} />
        {filtered.map(point => <g key={ordinal(point)}>
          <g transform={`translate(${x(point)} ${y(point.value)})`}>
            {point === selected && <circle className="metric-ring" r={7} />}
            <path className="metric-mark" data-type={point.evidenceType} d={markerPaths[point.evidenceType]} />
            <circle r={11} fill="transparent" cursor="pointer" onPointerEnter={event => {
              if (!pinned.current && event.pointerType === 'mouse') setSelection(ordinal(point));
            }} onClick={() => { pinned.current = true; setSelection(ordinal(point)); }} />
          </g>
        </g>)}
      </svg>
      <div className="metric-tools">
        <div className="metric-legend">
          {evidenceTypes.map(type => <span key={type}>
            <svg width="14" height="14" viewBox="-7 -7 14 14" aria-hidden="true"><path className="metric-mark" data-type={type} d={markerPaths[type]} /></svg>
            {evidenceLabels[type]}
          </span>)}
        </div>
        <select aria-label={series.name + ' observation period'} value={ordinal(selected)} onChange={event => setSelection(Number(event.target.value))}>
          {filtered.map(point => <option key={ordinal(point)} value={ordinal(point)}>{period(point, series)}</option>)}
        </select>
        <span className="screen-reader" role="status">{period(selected, series)}, {amount(selected.value)} {selected.unit}, {evidenceLabels[selected.evidenceType]}</span>
      </div>
      <div className="metric-evidence">
        <PointEvidence point={selected} series={series} />
        {!compact && historical(selected) && comparisons.some(row => row.delta !== '—') &&
          <details>
            <summary>Derived changes and inputs</summary>
            {comparisons.map(({ label, base, delta }) => base && delta !== '—' && <div key={label}>
              <strong>{label}</strong> · {percentage
                ? `${amount(selected.value)}% − ${amount(base.value)}%`
                : `(${amount(selected.value)} ÷ ${amount(base.value)} − 1) × 100`} = {delta}
              <p>Base · {period(base, series)} · {amount(base.value)} {base.unit} <EvidenceTag type={base.evidenceType} /></p>
              <PointEvidence point={base} series={series} />
            </div>)}
          </details>}
      </div>
      <p className="metric-definition"><BarChart3 size={15} aria-hidden="true" />{series.definition}</p>
      {!compact && <details className="metric-table">
        <summary>Observations and source documents</summary>
        <div className="metric-table-scroll" role="region" tabIndex={0} aria-label="Observation table">
          <table><thead><tr><th scope="col">Period</th><th scope="col">Value ({series.unit})</th><th scope="col">Evidence</th><th scope="col">Source date</th><th scope="col">Disclosure</th></tr></thead>
            <tbody>{[...filtered].reverse().map(point => <tr key={ordinal(point)}>
              <th scope="row"><button onClick={() => setSelection(ordinal(point))} aria-pressed={point === selected}>{period(point, series)}</button></th>
              <td>{amount(point.value)} <small>{point.unit}</small></td>
              <td><EvidenceTag type={point.evidenceType} /></td>
              <td><time dateTime={point.sourceDate}>{sourceDateLabel(point.sourceDate)}</time></td>
              <td>
                <a href={point.sourceUrl} target="_blank" rel="noreferrer" title={point.scope}><FileText size={14} aria-hidden="true" /> Source</a>
                {point.comparisonSourceUrl && point.comparisonSourceUrl !== point.sourceUrl && <a href={point.comparisonSourceUrl} target="_blank" rel="noreferrer" title={point.derivationNote ?? 'Supporting input for the derived observation'}>Calculation input</a>}
              </td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>}
    </div>
  );
}
