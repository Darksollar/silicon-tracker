import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Maximize, Minus, Plus } from 'lucide-react';
import { relationshipKinds } from '../data/financing-network';
import type { FinancingEdge, FinancingNode } from '../data/financing-network';

const width = 1080;
const height = 750;
const cx = width / 2;
const cy = height / 2;
const rx = 464;
const ry = 302;

type Point = { x: number; y: number };

const anchorOrder = ['openai', 'nvidia', 'microsoft', 'oracle', 'coreweave', 'nebius', 'nscale', 'amazon', 'alphabet', 'anthropic', 'amd', 'meta'];
const order = (id: string) => {
  const index = anchorOrder.indexOf(id);
  return index < 0 ? anchorOrder.length : index;
};

function ring(nodes: FinancingNode[], scale: number, shift: number) {
  const steps = Array.from({ length: 361 }, (_, index) => {
    const angle = index * Math.PI / 180 - Math.PI / 2 + shift;
    return { x: cx + rx * scale * Math.cos(angle), y: cy + ry * scale * Math.sin(angle), distance: 0 };
  });
  for (let i = 1; i < steps.length; i++) {
    steps[i].distance = steps[i - 1].distance + Math.hypot(steps[i].x - steps[i - 1].x, steps[i].y - steps[i - 1].y);
  }
  const total = steps[steps.length - 1].distance;
  return nodes.map((node, i) => [node.id, steps.find(step => step.distance >= total * i / nodes.length) ?? steps[0]] as const);
}

function orbit(nodes: FinancingNode[]) {
  const ordered = [...nodes].sort((a, b) => order(a.id) - order(b.id) || a.name.localeCompare(b.name));
  if (ordered.length === 1) return new Map([[ordered[0].id, { x: cx, y: cy }]]);
  if (ordered.length === 2) return new Map(ordered.map((node, i) => [node.id, { x: cx + (i ? 1 : -1) * 218, y: cy }]));
  if (ordered.length > 29) return new Map([...ring(ordered.slice(12), 1, .13), ...ring(ordered.slice(0, 12), .62, 0)]);
  return new Map(ring(ordered, ordered.length <= 5 ? .58 : ordered.length <= 10 ? .79 : 1, 0));
}

function edgePath(start: Point, end: Point, offset: number, radius: number) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0) {
    return `M ${start.x - 20} ${start.y - 24} C ${start.x - 82} ${start.y - 94}, ${start.x + 82} ${start.y - 94}, ${start.x + 20} ${start.y - 24}`;
  }
  const control = { x: (start.x + end.x) / 2 - dy / distance * offset, y: (start.y + end.y) / 2 + dx / distance * offset };
  function trim(point: Point, amount: number) {
    const length = Math.hypot(control.x - point.x, control.y - point.y);
    const factor = Math.min(.8, amount / length);
    return `${point.x + (control.x - point.x) * factor} ${point.y + (control.y - point.y) * factor}`;
  }
  return `M ${trim(start, radius + 2)} Q ${control.x} ${control.y} ${trim(end, radius + 7)}`;
}

function activate(event: KeyboardEvent<SVGGElement>, action: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    action();
  }
}

interface Props {
  nodes: FinancingNode[];
  edges: FinancingEdge[];
  organization: string;
  relationship: string;
  onOrganization: (id: string) => void;
  onRelationship: (id: string) => void;
}

export function FinancingGraph({ nodes, edges, organization, relationship, onOrganization, onRelationship }: Props) {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: cx, y: cy });
  const drag = useRef<{ id: number; x: number; y: number; origin: Point } | null>(null);
  const positions = useMemo(() => orbit(nodes), [nodes]);
  const small = nodes.length <= 5;
  const radius = small ? 56 : 31;
  const selectedEdge = edges.find(edge => edge.id === relationship);
  const activeNodes = new Set<string>();
  for (const edge of edges) {
    if (edge.id === relationship || (organization && (edge.from === organization || edge.to === organization))) {
      activeNodes.add(edge.from);
      activeNodes.add(edge.to);
    }
  }
  if (organization) activeNodes.add(organization);
  const focused = activeNodes.size > 0;
  const paths = useMemo(() => {
    const byPair = new Map<string, FinancingEdge[]>();
    for (const edge of edges) {
      const key = [edge.from, edge.to].sort().join('~');
      const group = byPair.get(key) ?? [];
      group.push(edge);
      byPair.set(key, group);
    }
    return [...byPair.values()].flatMap(group => group.map((edge, i) => ({
      ...edge,
      path: edgePath(positions.get(edge.from)!, positions.get(edge.to)!,
        (32 + (i - (group.length - 1) / 2) * 20) * (group.length === 1 ? 1 : edge.from < edge.to ? 1 : -1), radius),
    })));
  }, [edges, positions, radius]);
  const highlighted = (edge: FinancingEdge) => edge.id === relationship || !!organization && (edge.from === organization || edge.to === organization);
  const orderedPaths = [...paths].sort((a, b) => Number(highlighted(a)) - Number(highlighted(b)));
  const fieldWidth = small ? 760 : width;
  const fieldHeight = small ? 540 : height;
  const viewWidth = fieldWidth / zoom;
  const viewHeight = fieldHeight / zoom;

  function bounded(point: Point, scale: number) {
    const travelX = (fieldWidth - fieldWidth / scale) / 2;
    const travelY = (fieldHeight - fieldHeight / scale) / 2;
    return { x: Math.max(cx - travelX, Math.min(cx + travelX, point.x)), y: Math.max(cy - travelY, Math.min(cy + travelY, point.y)) };
  }

  function zoomBy(amount: number) {
    const next = Math.min(2.4, Math.max(1, zoom + amount));
    setZoom(next);
    setCenter(bounded(positions.get(organization || selectedEdge?.from || '') ?? center, next));
  }

  function startPan(event: PointerEvent<SVGSVGElement>) {
    if (zoom === 1 || event.button !== 0 || (event.target as Element).closest('[data-graph-target]')) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: center };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePan(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const scale = event.currentTarget.getScreenCTM()?.a ?? 1;
    setCenter(bounded({ x: start.origin.x + (start.x - event.clientX) / scale, y: start.origin.y + (start.y - event.clientY) / scale }, zoom));
  }

  return <div className="financing-graph" data-zoomed={zoom > 1} data-small={small}>
    <svg viewBox={`${center.x - viewWidth / 2} ${center.y - viewHeight / 2} ${viewWidth} ${viewHeight}`}
      role="group" aria-label="Interactive financing relationships" onPointerDown={startPan} onPointerMove={movePan}
      onLostPointerCapture={() => { drag.current = null; }}>
      <defs>
        {Object.keys(relationshipKinds).map(kind => <marker key={kind} id={'financing-arrow-' + kind} viewBox="0 0 9 8" refX="8" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 0 L 9 4 L 0 8 L 2.4 4 Z" className="financing-arrow" data-kind={kind} />
        </marker>)}
        <radialGradient id="financing-bubble"><stop offset="0" stopColor="#204762" /><stop offset="1" stopColor="#102539" /></radialGradient>
      </defs>
      <g className="financing-orbits" aria-hidden="true">
        <ellipse cx={cx} cy={cy} rx={rx + 41} ry={ry + 41} />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        <ellipse cx={cx} cy={cy} rx={rx * .79} ry={ry * .79} />
        <ellipse cx={cx} cy={cy} rx={rx * .62} ry={ry * .62} />
        <ellipse cx={cx} cy={cy} rx={rx * .58} ry={ry * .58} />
        <path d={`M 38 ${cy} H ${width - 38} M ${cx} 32 V ${height - 32}`} />
      </g>
      {orderedPaths.map(edge => <path key={edge.id} d={edge.path} className="financing-edge" data-kind={edge.kind}
        data-active={highlighted(edge)} data-muted={focused && !highlighted(edge)}
        markerEnd={`url(#financing-arrow-${edge.kind})`} aria-hidden="true" />)}
      {orderedPaths.map(edge => <path key={edge.id} data-graph-target="" d={edge.path} className="financing-edge-hit" aria-hidden="true"
        onClick={() => onRelationship(edge.id)} />)}
      {nodes.map(node => {
        const point = positions.get(node.id)!;
        const lines = node.label ?? [node.name];
        return <g key={node.id} className="financing-node" data-graph-target="" data-selected={organization === node.id}
          data-muted={focused && !activeNodes.has(node.id)} transform={`translate(${point.x} ${point.y})`}
          role="button" tabIndex={0} aria-label={node.name} aria-pressed={organization === node.id}
          onClick={() => onOrganization(node.id)} onKeyDown={event => activate(event, () => onOrganization(node.id))}>
          <title>{node.name}</title>
          {small && <circle r={radius + 10} fill="transparent" />}
          <circle className="financing-node-ring" r={radius + 5} />
          <circle className="financing-node-core" r={radius} />
          <text textAnchor="middle" aria-hidden="true">{lines.map((line, index) => (
            <tspan key={index} x="0" y={(small ? 6 : 5) + (index - (lines.length - 1) / 2) * (small ? 24 : 16)}>{line}</tspan>
          ))}</text>
        </g>;
      })}
    </svg>
    {!nodes.length && <p className="financing-no-graph">No records match these filters.</p>}
    <div className="financing-zoom" aria-label="Network zoom">
      <button type="button" title="Zoom in" aria-label="Zoom in" disabled={zoom >= 2.4} onClick={() => zoomBy(.35)}><Plus size={17} /></button>
      <button type="button" title="Zoom out" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => zoomBy(-.35)}><Minus size={17} /></button>
      <button type="button" title="Reset view" aria-label="Reset view" disabled={zoom === 1} onClick={() => { setZoom(1); setCenter({ x: cx, y: cy }); }}><Maximize size={16} /></button>
    </div>
  </div>;
}
