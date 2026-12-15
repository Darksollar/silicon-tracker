import { Boxes, CircuitBoard, Cloud, Cpu, Layers3, MemoryStick, Recycle, Route, ScanLine, Zap } from 'lucide-react';
import type { Facility, SupplyTrace } from '../data/schema';
import type { MapConnection } from '../globe/renderer';

const stageIcons = {
  materials: Layers3, equipment: ScanLine, foundry: Cpu, memory: MemoryStick, packaging: Boxes,
  accelerator: CircuitBoard, compute: Cloud, power: Zap, retirement: Recycle,
};

interface Props {
  trace?: SupplyTrace;
  traces: SupplyTrace[];
  selected: string | null;
  active: boolean;
  automatic: boolean;
  hidden: boolean;
  onToggleLinks: () => void;
  onToggle: () => void;
  onTrace: (trace: SupplyTrace | null) => void;
  onStage: (stage: SupplyTrace['stages'][number]) => void;
  sites: Map<string, Facility>;
  connections: MapConnection[];
  focused?: MapConnection;
  onConnection: (id: string | null) => void;
  onEndpoint: (site: Facility) => void;
}

export function TraceRail({ automatic, hidden, onToggleLinks, trace, traces, selected, active, onToggle, onTrace, onStage, sites, connections, focused, onConnection, onEndpoint }: Props) {
  const siteLinks = connections.filter(edge => edge.scope === 'site').length;
  return (
    <section className="trace-rail" data-active={active} aria-label="Supply-chain trace">
      <div className="trace-head">
        <div className="trace-title"><Route size={17} aria-hidden="true" /><div>
          <label htmlFor="trace-select">Supply-chain trace</label>
          <select id="trace-select" value={trace?.id ?? ''} onChange={event => onTrace(traces.find(item => item.id === event.target.value) ?? null)}>
            <option value="">Choose a chain</option>
            {traces.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div></div>
        {automatic && connections.length > 0 && <div className="map-key asset-link-key">
          {!hidden && siteLinks > 0 && <span><i className="site-route" />Site or zone <b>{siteLinks}</b></span>}
          {!hidden && connections.length > siteLinks && <span><i className="context-route" />Context <b>{connections.length - siteLinks}</b></span>}
          <button className="trace-toggle" onClick={onToggleLinks}>{hidden ? 'Show links' : 'Hide links'}</button>
        </div>}
        {trace && <button className="trace-toggle" onClick={onToggle}>{active ? 'Hide routes' : 'Show routes'}</button>}
        {active && connections.length > 0 && <div className="trace-connection">
          <label htmlFor="trace-connection">Mapped relationship</label>
          <select id="trace-connection" value={focused?.id ?? ''} onChange={event => onConnection(event.target.value || null)}>
            <option value="">All relationships</option>
            {connections.map(({ id, from, to }) => <option key={id} value={id}>{from.name} → {to.name}</option>)}
          </select>
        </div>}
      </div>
      {active && <div className="trace-details">
        <div className="map-key" aria-label="Map link key">
          {(!focused || focused.scope === 'site') && <span><i className="site-route" aria-hidden="true" /> Site or zone {!focused && <b>{siteLinks}</b>}</span>}
          {(!focused || focused.scope === 'context') && <span><i className="context-route" aria-hidden="true" /> Company or context {!focused && <b>{connections.length - siteLinks}</b>}</span>}
          {!focused && <><span><i className="route-pin route-pin-from" aria-hidden="true" /> From</span><span><i className="route-pin" aria-hidden="true" /> To</span></>}
        </div>
        {focused && <div className="trace-endpoints" data-scope={focused.scope}>
          <button type="button" onClick={() => 'organization' in focused.from && onEndpoint(focused.from)}><span>From</span> {focused.from.name}</button>
          <button type="button" onClick={() => 'organization' in focused.to && onEndpoint(focused.to)}><span>To</span> {focused.to.name}</button>
        </div>}
      </div>}
      {trace && <ol className="trace-stages">
        {trace.stages.map(stage => {
          const Icon = stageIcons[stage.symbol];
          const current = selected === (stage.site ?? 'end-of-life');
          const asset = stage.site ? sites.get(stage.site) : undefined;
          return <li key={stage.label}><button
            aria-label={stage.label + ', ' + (asset?.name ?? 'undisclosed')}
            aria-pressed={current}
            className={stage.site ? 'trace-stage' : 'trace-stage has-gap'}
            title={asset?.name}
            onClick={() => onStage(stage)}
          >
            <span className="stage-icon"><Icon size={17} aria-hidden="true" /></span>
            <span className="stage-copy"><strong>{stage.shortLabel}</strong><small>{asset?.label ?? 'Undisclosed'}</small></span>
          </button></li>;
        })}
      </ol>}
    </section>
  );
}
