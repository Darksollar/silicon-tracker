import EvidencePanel from './EvidencePanel';
import observations from '../data/spending-disclosures.json';

export function SpendingDisclosures({ companyId }: { companyId: string }) {
  const rows = observations.filter(row => row.companyId === companyId);
  if (!rows.length) return null;
  return <section className="research-panel memory-signals" aria-labelledby="spending-disclosures-title">
    <div className="research-panel-title"><h2 id="spending-disclosures-title">Spending guidance &amp; infrastructure mix</h2><span>{rows.length} disclosures</span></div>
    <p className="memory-signals-intro">Separate company statements from the historical chart. Guidance is forward-looking; technical infrastructure can serve uses beyond AI. Definitions, including finance leases, may differ from filed cash capex.</p>
    {rows.length ? <ul className="memory-signal-list">{rows.map(row => <li className="memory-signal-card" key={row.id}>
      <div className="memory-signal-top"><span className="memory-company">{row.type === 'guidance' ? 'Guidance · plan' : 'Reported · breakdown'}</span><span>{row.period}</span></div>
      <h3>{row.value}</h3><p className="memory-signal-summary">{row.note}</p>
      <div className="memory-signal-scope"><p><strong>Unit</strong> {row.unit}</p></div>
      <EvidencePanel period={row.period} scope={row.scope} category={row.type} sourceDate={row.sourceDate} sourceUrl={row.sourceUrl} />
    </li>)}</ul> : <p className="coverage-message">No separately verified guidance or infrastructure breakdown has been added for this company yet.</p>}
  </section>;
}
