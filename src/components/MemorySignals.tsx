import { ArrowUpRight, Cpu, Handshake, MemoryStick } from 'lucide-react';
import { useMemo, useState } from 'react';
import memorySignalsJson from '../data/memory-signals.json';
import type { MemorySignal } from '../data/research-schema';

const memorySignals = memorySignalsJson as MemorySignal[];

export function MemorySignals() {
  const [company, setCompany] = useState('all');
  const companies = useMemo(() => [...new Map(memorySignals.map(signal => [signal.companyId, signal.companyName])).entries()], []);
  const visible = company === 'all' ? memorySignals : memorySignals.filter(signal => signal.companyId === company);

  return (
    <section className="research-panel memory-signals" aria-labelledby="memory-signals-title">
      <div className="research-panel-title memory-signals-title">
        <div><span className="hbm-kicker">Memory market signals</span><h2 id="memory-signals-title">Capacity &amp; customer commitments</h2></div>
        <span>{visible.length} disclosures</span>
      </div>
      <p className="memory-signals-intro">Company filings and releases, separated by product scope. Company-wide figures are marked when the source does not allocate them to HBM. Investment dollars, customer deposits, guidance, and output capacity are different measures.</p>
      <div className="memory-signal-filters" aria-label="Filter memory signals by company">
        <button type="button" aria-pressed={company === 'all'} onClick={() => setCompany('all')}>All companies</button>
        {companies.map(([id, name]) => <button key={id} type="button" aria-pressed={company === id} onClick={() => setCompany(id)}>{name}</button>)}
      </div>
      <ul className="memory-signal-list">
        {visible.map(signal => (
          <li className="memory-signal-card" key={signal.id}>
            <div className="memory-signal-top">
              <span className="memory-company">{signal.companyName}</span>
              <span className="memory-kind">{signal.kind === 'capacity_expansion' ? <MemoryStick size={13} aria-hidden="true" /> : <Handshake size={13} aria-hidden="true" />}{signal.kind === 'capacity_expansion' ? 'Capacity expansion' : 'Customer commitment'}</span>
            </div>
            <h3>{signal.headline}</h3>
            <div className="memory-signal-metric">
              {signal.metric ? <><strong>{signal.metric.qualifier ?? ''}{signal.metric.value}{signal.metric.unit}</strong><span>{signal.metric.label}</span></> : <><Cpu size={15} aria-hidden="true" /><span>No numeric output capacity disclosed</span></>}
            </div>
            <p className="memory-signal-period"><strong>Period</strong>{signal.period}</p>
            <p className="memory-signal-summary">{signal.summary}</p>
            <div className="memory-signal-scope">
              <span className={signal.hbmSpecific ? 'scope-tag hbm' : signal.scopeLevel === 'company-wide' ? 'scope-tag portfolio' : 'scope-tag evidence'}>{signal.hbmSpecific ? 'HBM-specific' : signal.scopeLevel === 'company-wide' ? 'Company-wide · not HBM-specific' : 'Not HBM-specific'}</span>
              <span className="scope-tag evidence">{signal.evidenceType}</span>
              <p><strong>Scope</strong> {signal.scope}</p>
              <p><strong>Product scope</strong> {signal.productScope}</p>
            </div>
            <div className="memory-signal-footer"><span>Source · {signal.sourceDate}</span><a href={signal.sourceUrl} target="_blank" rel="noreferrer">Primary disclosure <ArrowUpRight size={13} aria-hidden="true" /></a></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
