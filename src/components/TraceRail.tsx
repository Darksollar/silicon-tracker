import { Boxes, CircuitBoard, Cloud, Cpu, Layers3, MemoryStick, Recycle, Route, ScanLine, Zap } from 'lucide-react';
import type { Facility, SupplyTrace } from '../data/schema';

const stageIcons = {
  materials: Layers3, equipment: ScanLine, foundry: Cpu, memory: MemoryStick, packaging: Boxes,
  accelerator: CircuitBoard, compute: Cloud, power: Zap, retirement: Recycle,
};

interface Props {
  trace: SupplyTrace;
  traces: SupplyTrace[];
  selected: string | null;
  active: boolean;
  onToggle: () => void;
  onTrace: (trace: SupplyTrace) => void;
  onStage: (stage: SupplyTrace['stages'][number]) => void;
  sites: Map<string, Facility>;
}

export function TraceRail({ trace, traces, selected, active, onToggle, onTrace, onStage, sites }: Props) {
  return (
    <section className="trace-rail" aria-label="Supply-chain trace">
      <div className="trace-head">
        <div className="trace-title"><Route size={17} aria-hidden="true" /><div>
          <label htmlFor="trace-select">Supply-chain trace</label>
          <select id="trace-select" value={trace.id} onChange={event => {
            const picked = traces.find(item => item.id === event.target.value);
            if (picked) onTrace(picked);
          }}>
            {traces.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div></div>
        <div className="trace-actions"><span className="route-count">{trace.relationships.length} disclosed or contextual links</span><button aria-pressed={active} onClick={onToggle}>{active ? 'Routes visible' : 'Show routes'}</button></div>
      </div>
      <ol className="trace-stages">
        {trace.stages.map(stage => {
          const Icon = stageIcons[stage.symbol];
          const current = selected === (stage.site ?? 'end-of-life');
          return <li key={stage.label}><button
            aria-label={stage.label + (stage.site ? '' : ', undisclosed')}
            aria-pressed={current}
            className={stage.site ? 'trace-stage' : 'trace-stage has-gap'}
            onClick={() => onStage(stage)}
          >
            <span className="stage-icon"><Icon size={17} aria-hidden="true" /></span>
            <span className="stage-copy"><strong>{stage.shortLabel}</strong><small>{stage.site ? sites.get(stage.site)?.label : 'Undisclosed'}</small></span>
          </button></li>;
        })}
      </ol>
    </section>
  );
}
