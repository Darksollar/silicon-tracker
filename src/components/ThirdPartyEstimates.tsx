import { ArrowUpRight } from 'lucide-react';
import estimatesJson from '../data/third-party-estimates.json';
import type { ThirdPartyEstimate } from '../data/research-schema';

const estimates: ThirdPartyEstimate[] = estimatesJson as ThirdPartyEstimate[];
const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });

export function ThirdPartyEstimates({ companyId }: { companyId: string }) {
  const rows = estimates.filter(row => row.companyId === companyId);
  return <section className="research-panel memory-signals" aria-labelledby="third-party-estimates-title">
    <div className="research-panel-title"><h2 id="third-party-estimates-title">Independent estimates</h2><span>{rows.length} estimates</span></div>
    <p className="memory-signals-intro">Third-party estimates are separate from company-reported history. A publisher's range describes its uncertainty and does not establish facility output.</p>
    {rows.length ? <ul className="memory-signal-list">{rows.map(row => <li className="memory-signal-card" key={row.id}>
      <div className="memory-signal-top"><span className="scope-tag evidence">Independent {row.estimateKind === 'forecast' ? 'forecast' : 'estimate'}</span><span>{row.period}</span></div>
      <h3>{row.subject}</h3>
      <div className="estimate-visual" role="img" aria-label={`${row.subject}: ${row.qualifier ?? ''} ${row.range ? `range ${format.format(row.range.low)} to ${format.format(row.range.high)}` : `estimate ${format.format(row.value!)}`} ${row.unit}`}>
        <span className="estimate-marker" aria-hidden="true">◇</span><strong>{row.qualifier === 'more than' ? '> ' : row.qualifier === 'approximately' ? '≈ ' : ''}{row.range ? `${format.format(row.range.low)}–${format.format(row.range.high)}` : format.format(row.value!)}</strong> <span>{row.unit}</span>
        {row.range && row.value !== null && <small>Point estimate: {format.format(row.value)} {row.unit}</small>}
      </div>
      <div className="memory-signal-scope"><p><strong>Publisher</strong> {row.publisher}</p><p><strong>Scope</strong> {row.scope} ({row.scopeLevel})</p><p><strong>Methodology / definition</strong> {row.methodology}</p>{row.facilitySourceEvidence && <p><strong>Facility attribution</strong> {row.facilitySourceEvidence}</p>}</div>
      <div className="memory-signal-footer"><span>Published · {row.sourceDate}</span><a href={row.sourceUrl} target="_blank" rel="noreferrer">Publisher source <ArrowUpRight size={13} aria-hidden="true" /></a></div>
    </li>)}</ul> : <p className="coverage-message">No independently sourced estimates have been added for this company.</p>}
  </section>;
}
