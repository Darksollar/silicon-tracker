import { ArrowUpRight } from 'lucide-react';
import { useId, useState } from 'react';
import estimatesJson from '../data/third-party-estimates.json';
import type { ThirdPartyEstimate } from '../data/research-schema';
import { amount, axisCeiling, ordinal, sourceDateLabel } from './MetricChart';

const estimates = estimatesJson as ThirdPartyEstimate[];
type ChartedEstimate = ThirdPartyEstimate & { chart: NonNullable<ThirdPartyEstimate['chart']> };

function hasChart(row: ThirdPartyEstimate): row is ChartedEstimate {
  return row.chart !== undefined;
}

function evidenceLabel(row: ThirdPartyEstimate) {
  return row.estimateKind === 'forecast' ? 'Forecast' : 'Historical estimate';
}

function estimateValue(row: ThirdPartyEstimate) {
  if (row.range) return amount(row.range.low) + '–' + amount(row.range.high);
  const qualifier = row.qualifier ? row.qualifier + ' ' : '';
  return qualifier + amount(row.value!);
}

function EstimateChart({ rows, selected, onSelect }: {
  rows: ChartedEstimate[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const chronological = [...rows].sort((a, b) => ordinal(a.chart) - ordinal(b.chart));
  const periods = [...new Map(chronological.map(({ chart }) => [ordinal(chart), chart])).values()];
  const last = ordinal(periods.at(-1)!);
  const first = ordinal(periods[0]);
  const tickSize = axisCeiling(Math.max(...rows.map(row => row.range?.high ?? row.value!)) / 4);
  const peak = 4 * tickSize;
  const left = 57;
  const right = 410;
  const top = 20;
  const bottom = 155;
  const x = (chart: ChartedEstimate['chart']) => first === last
    ? (left + right) / 2
    : left + (ordinal(chart) - first) / (last - first) * (right - left);
  const y = (value: number) => bottom - value / peak * (bottom - top);
  const labelStep = Math.max(1, Math.ceil((periods.length - 1) / 4));
  const tickPeriods = periods.filter((chart, index) => {
    const distanceFromLast = last - ordinal(chart);
    return distanceFromLast === 0 || (index % labelStep === 0 && distanceFromLast / (last - first) >= 0.16);
  });
  const marks = [...rows.filter(row => row.id !== selected), ...rows.filter(row => row.id === selected)];
  const hasHistoricalPoint = rows.some(row => row.estimateKind === 'historical' && row.value !== null);
  const hasForecastPoint = rows.some(row => row.estimateKind === 'forecast' && row.value !== null);
  const hasHistoricalRange = rows.some(row => row.estimateKind === 'historical' && row.range);
  const hasForecastRange = rows.some(row => row.estimateKind === 'forecast' && row.range);
  const hasLowerBound = rows.some(row => row.qualifier === 'more than');

  return <figure className="estimate-chart">
    <svg className="metric-svg" viewBox="0 0 440 184" role="img" aria-label={rows[0].subject + ' in ' + rows[0].unit + ' by calendar period. Choose a chart marker or use Observation to read its source.'}>
      {[0, .25, .5, .75, 1].map(fraction => <g key={fraction}>
        <line className="metric-grid" x1={left - 4} y1={y(fraction * peak)} x2={right + 5} y2={y(fraction * peak)} />
        <text x={left - 10} y={y(fraction * peak) + 4} textAnchor="end">{amount(fraction * peak)}</text>
      </g>)}
      {tickPeriods.map(chart => <text key={ordinal(chart)} x={x(chart)} y={178} textAnchor="middle">
        {chart.quarter ? 'Q' + chart.quarter + ' ' : ''}{chart.year}
      </text>)}
      {marks.map(row => {
        const isSelected = row.id === selected;
        const low = y(row.range?.low ?? row.value!);
        const high = y(row.range?.high ?? row.value!);
        return <g key={row.id} transform={'translate(' + x(row.chart) + ' 0)'} className="estimate-chart-point"
          data-kind={row.estimateKind} data-selected={isSelected} onClick={() => onSelect(row.id)}>
          <title>{row.period} · {evidenceLabel(row)} · {estimateValue(row)} {row.unit} · Published {sourceDateLabel(row.sourceDate)}</title>
          {isSelected && <line className="metric-selection" y1={top} y2={bottom} />}
          <rect className="estimate-hit-area" x={-12} y={high - 12} width={24} height={low - high + 24} />
          {row.range && <path className="estimate-range" data-kind={row.estimateKind} d={`M-5 ${high} H5 M0 ${high} V${low} M-5 ${low} H5`} />}
          {row.value !== null && <g className="estimate-point-symbol" transform={'translate(0 ' + y(row.value) + ')'}>
            {row.estimateKind === 'forecast' ? <path d="M0 -5 L6 5 H-6 Z" /> : <path d="M0 -6 L6 0 L0 6 L-6 0 Z" />}
            {row.qualifier === 'more than' && <path className="estimate-lower-bound" d="M0 -7 V-14 M-3 -11 L0 -14 L3 -11" />}
          </g>}
        </g>;
      })}
    </svg>
    <figcaption className="estimate-legend">
      {hasHistoricalPoint && <span><b aria-hidden="true">◆</b> Historical estimate</span>}
      {hasForecastPoint && <span><b aria-hidden="true">△</b> Forecast</span>}
      {hasHistoricalRange && <span><b aria-hidden="true">↕</b> Historical estimate range</span>}
      {hasForecastRange && <span><b aria-hidden="true">┆</b> Forecast range</span>}
      {hasLowerBound && <span><b aria-hidden="true">↑</b> Lower bound</span>}
    </figcaption>
  </figure>;
}

export default function ThirdPartyEstimates({ companyId }: { companyId: string }) {
  const rows = estimates.filter(row => row.companyId === companyId);
  const groups = new Map<string, ThirdPartyEstimate[]>();
  for (const row of rows) {
    const key = row.chart?.seriesId ?? row.id;
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  const [groupId, setGroupId] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const id = useId();
  const currentGroup = groups.has(groupId) ? groupId : groups.keys().next().value;
  const observations = [...(groups.get(currentGroup ?? '') ?? [])].sort((a, b) =>
    (b.chart ? ordinal(b.chart) : 0) - (a.chart ? ordinal(a.chart) : 0) || b.sourceDate.localeCompare(a.sourceDate)
  );
  const selected = observations.find(row => row.id === selectedId) ?? observations[0];
  const chartRows = observations.filter(hasChart);

  return <section className="research-panel memory-signals" aria-labelledby={id}>
    <div className="research-panel-title"><h2 id={id}>Independent estimates</h2><span>{rows.length} estimates</span></div>
    {selected ? <div className="estimate-content">
      <div className="estimate-controls">
        {groups.size > 1 && <div className="metric-select-line"><label htmlFor={id + '-metric'}>Estimate series</label>
          <select id={id + '-metric'} value={currentGroup} onChange={event => { setGroupId(event.target.value); setSelectedId(''); }}>
            {[...groups].map(([key, [row]]) => <option key={key} value={key}>{row.subject} · {row.publisher}</option>)}
          </select>
        </div>}
        {observations.length > 1 && <div className="metric-select-line"><label htmlFor={id + '-point'}>Observation</label>
          <select id={id + '-point'} value={selected.id} onChange={event => setSelectedId(event.target.value)}>
            {observations.map(row => <option key={row.id} value={row.id}>
              {row.period} · {evidenceLabel(row)} · {sourceDateLabel(row.sourceDate)}
            </option>)}
          </select>
        </div>}
      </div>
      {chartRows.length > 0 && <EstimateChart rows={chartRows} selected={selected.id} onSelect={setSelectedId} />}
      <article className="memory-signal-card estimate-detail" aria-label="Selected estimate">
        <div className="memory-signal-top"><span className="evidence-badge" data-evidence-type="estimate">{evidenceLabel(selected)}</span><span>{selected.period}</span></div>
        <h3>{selected.subject}</h3>
        <div className="estimate-visual"><strong>{estimateValue(selected)}</strong> <span>{selected.unit}</span>
          {selected.range && selected.value !== null && <small>Point estimate {amount(selected.value)} {selected.unit}</small>}
        </div>
        <div className="memory-signal-scope">
          <p><strong>Publisher</strong> {selected.publisher}</p>
          <p><strong>Scope</strong> {selected.scope}</p>
          <p><strong>Methodology / definition</strong> {selected.methodology}</p>
          {selected.facilitySourceEvidence && <p><strong>Facility attribution</strong> {selected.facilitySourceEvidence}</p>}
        </div>
        <div className="memory-signal-footer">
          <span>Published · <time dateTime={selected.sourceDate}>{sourceDateLabel(selected.sourceDate)}</time></span>
          <a href={selected.sourceUrl} target="_blank" rel="noreferrer">Source <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </article>
    </div> : <p className="coverage-message">No independently sourced estimates have been added for this company.</p>}
  </section>;
}
