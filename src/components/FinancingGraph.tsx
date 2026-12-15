import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { relationshipKinds } from '../data/financing-network';
import type { FinancingEdge, FinancingNode, RelationshipKind } from '../data/financing-network';
import { clamp, drawFinancingScene, findFinancingRoute, homeCamera, layoutFinancingScene, maxZoom, minZoom, placeFinancingAnnotations, placePeripheralLabels, projectFinancingScene } from './financing-scene';
import type { Bounds, Camera, Point } from './financing-scene';

interface Props {
  nodes: FinancingNode[];
  edges: FinancingEdge[];
  organization: string;
  relationship: string;
  onOrganization: (id: string) => void;
  onRelationship: (id: string, record?: string) => void;
}

type Gesture = {
  origin: Point;
  camera: Camera;
  mode: 'pan' | 'pinch';
  distance: number;
  moved: boolean;
};

function pointerGeometry(pointers: Map<number, Point>) {
  const [a, b] = pointers.values();
  if (!b) return { center: a, distance: 1 };
  return { center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
}

const label = (node: FinancingNode) => node.label?.join(' ') ?? node.name;
const nodeShowsNameInside = (radius: number) => radius >= 26;

const compactNames: Record<string, string> = {
  amazon: 'AWS', alphabet: 'GOOG', anthropic: 'ANTH', openai: 'OAI',
  nvidia: 'NVDA', microsoft: 'MSFT', coreweave: 'CRWV', nscale: 'NSCL',
  'sb-energy': 'SBE', 'sb-energy-affiliates': 'SBE+', lambda: 'Lamb', spacexai: 'SpXA',
  cerebras: 'CBRS', oracle: 'ORCL', nebius: 'NBIS', 'mistral-ai': 'Mist',
  'core-scientific': 'CORZ', 'aib-clt1-llc': 'AIB', wistron: 'WIST', foxconn: 'FOX',
  tiktok: 'TT', crusoe: 'CRUS', 'coreweave-financing-ddtl-v-v-llc': 'CSPV',
  'amazon-com-nv-investment-holdings': 'ANVH', 'amd-and-approved-providers': 'AMD+',
  'amd-and-unnamed-neocloud': 'AMDN', 'broadcom-and-financing-entities': 'AV+',
  'broadcom-or-designated-financial-partner': 'AV/P', 'nscale-ward-county-borrower-spv': 'WSPV',
  'nvidia-cloud-model--unnamed-ai-cloud-partners': 'UCP', 'nvidia-cloud-model--unnamed-third-parties': 'UTP',
  'nvidia-nscale--ward-county-facility-lenders': 'WFL',
  'coreweave-credit--secured-credit-facility-lenders': 'SFL', 'oracle-prepayments--unnamed-customers': 'UC',
};

const shortNames: Record<string, string[]> = {
  'core-scientific': ['Core', 'Sci.'],
  'aib-clt1-llc': ['AIB', 'CLT1'],
  'amazon-com-nv-investment-holdings': ['Amazon', 'NV Hldg.'],
  'broadcom-and-financing-entities': ['Broadcom', 'lessors'],
  'broadcom-or-designated-financial-partner': ['Broadcom', 'partner'],
  'coreweave-financing-ddtl-v-v-llc': ['CRWV', 'SPV'],
  'sb-energy-affiliates': ['SB Energy', 'affiliate'],
  'nvidia-cloud-model--unnamed-ai-cloud-partners': ['Cloud', 'partners'],
  'nvidia-cloud-model--unnamed-third-parties': ['Third', 'parties'],
  'nvidia-nscale--ward-county-facility-lenders': ['Ward', 'lenders'],
  'oracle-prepayments--unnamed-customers': ['Unnamed', 'buyers'],
};

function fitDenseLabel(node: FinancingNode, radius: number, lines: string[]) {
  // The top and bottom lines have less width available at the rim of a circle.
  const fontSize = (candidate: string[]) => Math.min(14, ...candidate.map((line, i) => {
    const halfWidth = line.length * (/^[A-Z0-9+]+$/.test(line) ? .36 : .32);
    const vertical = Math.abs(i - (candidate.length - 1) / 2) * 1.12 + .65;
    return (radius - 2) / Math.hypot(halfWidth, vertical);
  }));
  const originalSize = fontSize(lines);
  if (originalSize >= 8) return { lines, size: originalSize };
  const stacked = lines.flatMap(line => line.length > 9 ? line.split(' ') : line);
  const separator = stacked.findIndex(line => line === '+' || line === '/');
  if (separator >= 0 && separator + 1 < stacked.length) {
    stacked.splice(separator, 2, stacked[separator] + ' ' + stacked[separator + 1]);
  }
  const stackedSize = fontSize(stacked);
  if (stackedSize >= 8) return { lines: stacked, size: stackedSize };
  const shortened = shortNames[node.id];
  if (shortened && fontSize(shortened) >= 7.4) return { lines: shortened, size: fontSize(shortened) };
  const compact = [compactNames[node.id] ?? node.name.slice(0, 4)];
  return { lines: compact, size: fontSize(compact) };
}

export function FinancingGraph({ nodes, edges, organization, relationship, onOrganization, onRelationship }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cameraControls = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const helpId = useId();
  const [{ size, overlay }, setViewport] = useState<{ size: Point; overlay?: Bounds }>({ size: { x: 1, y: 1 } });
  const [camera, setCamera] = useState(homeCamera);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState<{ id: string; point: Point; annotation?: boolean } | null>(null);
  const dense = nodes.length > 18;
  const scene = useMemo(() => layoutFinancingScene(nodes, edges), [nodes, edges]);
  const projected = useMemo(() => size.x > 90 && size.y > 90 ? projectFinancingScene(scene, size, camera) : null, [scene, size, camera]);

  const { activeNodes, activeEdges, degree } = useMemo(() => {
    const activeNodes = new Set<string>();
    const activeEdges = new Set<string>();
    const degree = new Map<string, number>();
    if (organization) activeNodes.add(organization);
    for (const edge of edges) {
      degree.set(edge.from, (degree.get(edge.from) ?? 0) + 1);
      if (edge.from !== edge.to) degree.set(edge.to, (degree.get(edge.to) ?? 0) + 1);
      if (edge.id !== relationship && (!organization || (edge.from !== organization && edge.to !== organization))) continue;
      activeEdges.add(edge.id);
      activeNodes.add(edge.from);
      activeNodes.add(edge.to);
    }
    return { activeNodes, activeEdges, degree };
  }, [edges, organization, relationship]);
  const focused = activeNodes.size > 0;
  const peripheralLabels = useMemo(() => {
    if (!projected || dense) return [];
    return [...nodes].filter(node => !nodeShowsNameInside(projected.vertices.get(node.id)!.radius))
      .sort((a, b) => Number(b.id === organization) - Number(a.id === organization)
        || Number(activeNodes.has(b.id)) - Number(activeNodes.has(a.id))
        || (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0))
      .map(node => ({ id: node.id, text: label(node) }));
  }, [projected, nodes, organization, activeNodes, degree, dense]);
  const annotations = useMemo(() => {
    if (!projected) return [];
    const eligible = focused ? projected.routes.filter(route => activeEdges.has(route.edge.id)) : projected.routes;
    if (!focused && eligible.length > 9) return [];
    const sorted = [...eligible].sort((a, b) => Number(b.edge.id === relationship) - Number(a.edge.id === relationship));
    return placeFinancingAnnotations(projected, size, sorted, overlay);
  }, [projected, focused, activeEdges, relationship, size, overlay]);

  useLayoutEffect(() => {
    const element = stage.current;
    const controls = cameraControls.current;
    if (!element || !controls) return;
    function measure(frame: DOMRect, panel: DOMRect) {
      setViewport({
        size: { x: frame.width, y: frame.height },
        overlay: {
          left: panel.left - frame.left - 4, right: panel.right - frame.left + 4,
          top: panel.top - frame.top - 4, bottom: panel.bottom - frame.top + 4,
        },
      });
    }
    const observe = new ResizeObserver(() => measure(element.getBoundingClientRect(), controls.getBoundingClientRect()));
    measure(element.getBoundingClientRect(), controls.getBoundingClientRect());
    observe.observe(element);
    observe.observe(controls);
    return () => observe.disconnect();
  }, []);

  useLayoutEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx || !projected) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(size.x * density);
    const height = Math.round(size.y * density);
    if (element.width !== width) element.width = width;
    if (element.height !== height) element.height = height;
    ctx.setTransform(density, 0, 0, density, 0, 0);
    const styles = getComputedStyle(element);
    const colors = Object.fromEntries(Object.keys(relationshipKinds).map(kind => [kind, styles.getPropertyValue('--' + kind).trim()])) as Record<RelationshipKind, string>;
    drawFinancingScene(ctx, size, projected, colors, edge => activeEdges.has(edge.id), focused, hover?.id ?? '', annotations);
  }, [size, projected, activeEdges, focused, hover, annotations]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    function scrollZoom(event: WheelEvent) {
      if (document.activeElement !== element || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const change = event.deltaY * (event.deltaMode === 1 ? .032 : .0016);
      setCamera(current => ({ ...current, zoom: clamp(current.zoom * Math.exp(-change), minZoom, maxZoom) }));
      setHover(null);
    }
    element.addEventListener('wheel', scrollZoom, { passive: false });
    return () => element.removeEventListener('wheel', scrollZoom);
  }, []);

  function zoomBy(amount: number) {
    setCamera(current => ({ ...current, zoom: clamp(current.zoom + amount, minZoom, maxZoom) }));
    setHover(null);
  }

  function reset() {
    setCamera(homeCamera);
    setHover(null);
  }

  function panFrom(camera: Camera, x: number, y: number) {
    return {
      x: clamp(camera.pan.x + x, -size.x * .65, size.x * .65),
      y: clamp(camera.pan.y + y, -size.y * .65, size.y * .65),
    };
  }

  function onMapKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    const directions: Record<string, Point> = {
      ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
    };
    const direction = Object.hasOwn(directions, event.key) ? directions[event.key] : undefined;
    if (direction) {
      setCamera(current => ({ ...current, pan: panFrom(current, direction.x * 35, direction.y * 35) }));
      setHover(null);
    } else if (event.key === '+' || event.key === '=') zoomBy(.25);
    else if (event.key === '-') zoomBy(-.25);
    else if (event.key === 'Home') reset();
    else return;
    event.preventDefault();
  }

  function pointOf(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointers.current.size >= 2) return;
    pointers.current.set(event.pointerId, pointOf(event));
    const { center, distance } = pointerGeometry(pointers.current);
    const pinch = pointers.current.size === 2;
    gesture.current = { origin: center, camera, mode: pinch ? 'pinch' : 'pan', distance, moved: pinch };
    suppressClick.current = pinch;
    if (pinch) {
      for (const id of pointers.current.keys()) event.currentTarget.setPointerCapture(id);
      setDragging(true);
      setHover(null);
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const point = pointOf(event);
    const start = gesture.current;
    if (pointers.current.has(event.pointerId) && start) {
      pointers.current.set(event.pointerId, point);
      const { center, distance } = pointerGeometry(pointers.current);
      const dx = center.x - start.origin.x;
      const dy = center.y - start.origin.y;
      if (!start.moved && Math.hypot(dx, dy) < 5) return;
      if (!start.moved) {
        start.moved = true;
        suppressClick.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
        setHover(null);
      }
      setCamera({
        ...start.camera,
        zoom: start.mode === 'pinch' ? clamp(start.camera.zoom * distance / start.distance, minZoom, maxZoom) : start.camera.zoom,
        pan: panFrom(start.camera, dx, dy),
      });
      return;
    }
    if ((event.target as Element).closest('.financing-annotation')) return;
    const edge = projected && event.pointerType === 'mouse' && !(event.target as Element).closest('button') &&
      findFinancingRoute(projected, point, edge => activeEdges.has(edge.id));
    setHover(edge ? { id: edge.id, point } : null);
  }

  function end(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    if (!pointers.current.delete(event.pointerId)) return;
    const start = gesture.current;
    if (!cancelled && start && !start.moved && projected && !(event.target as Element).closest('button')) {
      const edge = findFinancingRoute(projected, pointOf(event), edge => activeEdges.has(edge.id));
      if (edge) {
        setHover(null);
        onRelationship(edge.id);
      }
    }
    if (pointers.current.size && start) {
      const { center, distance } = pointerGeometry(pointers.current);
      gesture.current = { origin: center, camera, distance, mode: 'pan', moved: true };
    } else {
      gesture.current = null;
      setDragging(false);
    }
  }

  const labelSides = useMemo(() => projected
    ? placePeripheralLabels(projected, size, peripheralLabels, overlay, annotations) : null,
  [projected, size, peripheralLabels, overlay, annotations]);

  function keepInFrame(element: HTMLElement, point: Point) {
    if (!element.matches(':focus-visible')) return;
    const x = clamp(point.x, 64, size.x - 64) - point.x;
    const y = clamp(point.y, 44, size.y - 50) - point.y;
    if (x || y) setCamera(current => ({ ...current, pan: panFrom(current, x, y) }));
  }

  const hoveredEdge = edges.find(edge => edge.id === hover?.id);
  const names = useMemo(() => new Map(nodes.map(node => [node.id, node.name])), [nodes]);

  return <div className="financing-graph" data-compact={projected?.compact}>
    <div className="financing-scene" ref={stage} role="group" aria-label="Interactive financing relationships"
      aria-describedby={helpId} tabIndex={0} data-dragging={dragging} data-route-hover={!!hover}
      onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerLeave={event => {
        setHover(null);
        if (!gesture.current?.moved) end(event, true);
      }}
      onPointerCancel={event => end(event, true)} onLostPointerCapture={event => {
        // Capturing a touch from a node also releases its implicit capture on that node.
        if (event.target === event.currentTarget) end(event, true);
      }} onKeyDown={onMapKey}>
      <canvas ref={canvas} style={projected ? { width: size.x, height: size.y } : undefined} aria-hidden="true" />
      {projected && nodes.map(node => {
        const point = projected.vertices.get(node.id)!;
        const selected = organization === node.id;
        const active = activeNodes.has(node.id);
        const named = dense || nodeShowsNameInside(point.radius);
        const name = node.label ?? [node.name];
        const lineLength = Math.max(...name.map(part => part.length));
        const { lines, size: nameSize } = dense ? fitDenseLabel(node, point.radius, name) : {
          lines: name, size: Math.max(9, Math.min(15, point.radius * .55, point.radius * 3.2 / lineLength)),
        };
        const style = {
          '--node-x': point.x + 'px', '--node-y': point.y + 'px', '--node-radius': point.radius + 'px',
          '--node-type': nameSize + 'px',
        } as CSSProperties;
        return <button key={node.id} type="button" className="financing-node" style={style} aria-label={node.name}
          title={node.name} aria-pressed={selected} data-active={active} data-muted={focused && !active} data-node={node.id}
          data-core={scene.core.has(node.id)}
          data-label={named ? 'inside' : labelSides?.get(node.id) ?? 'hidden'}
          onFocus={event => keepInFrame(event.currentTarget, point)}
          onClick={event => { if (!event.detail || !suppressClick.current) { setHover(null); onOrganization(node.id); } }}>
          <span className="financing-node-disc" aria-hidden="true" />
          <span className="financing-node-label" aria-hidden="true">{lines.map((part, i) => <span key={i}>{part}</span>)}</span>
        </button>;
      })}
      {annotations.map(item => <button key={item.edge.id} type="button" className="financing-annotation"
        style={{ left: item.position.x, top: item.position.y }} data-kind={item.edge.kind} data-record={item.recordId} data-edge={item.edge.id}
        aria-label={names.get(item.edge.from) + ' to ' + names.get(item.edge.to) + ': ' + (item.description || item.amount)}
        title={names.get(item.edge.from) + ' → ' + names.get(item.edge.to)}
        aria-pressed={item.edge.id === relationship}
        onPointerEnter={() => setHover({ id: item.edge.id, point: item.position, annotation: true })}
        onPointerLeave={() => setHover(null)}
        onFocus={event => keepInFrame(event.currentTarget, item.position)}
        onClick={event => { if (!event.detail || !suppressClick.current) { setHover(null); onRelationship(item.edge.id, item.recordId); } }}>
        <strong>{item.amount}</strong>
      </button>)}
    </div>
    {hover && !hover.annotation && hoveredEdge && <div className="financing-route-tooltip" role="presentation" data-kind={hoveredEdge.kind}
      style={{ left: clamp(hover.point.x, 110, size.x - 110), top: Math.max(64, hover.point.y) }}>
      <strong>{names.get(hoveredEdge.from)} → {names.get(hoveredEdge.to)}</strong>
      <span>{relationshipKinds[hoveredEdge.kind].label}</span>
    </div>}
    <div className="financing-camera" ref={cameraControls} role="group" aria-label="Map camera">
      <button type="button" title="Zoom in" aria-label="Zoom in" disabled={camera.zoom >= maxZoom} onClick={() => zoomBy(.25)}><Plus size={18} /></button>
      <output aria-label="Zoom level">{Math.round(camera.zoom * 100)}%</output>
      <button type="button" title="Zoom out" aria-label="Zoom out" disabled={camera.zoom <= minZoom} onClick={() => zoomBy(-.25)}><Minus size={18} /></button>
      <button type="button" title="Reset view" aria-label="Reset view" disabled={camera === homeCamera} onClick={reset}><RotateCcw size={16} /></button>
    </div>
    <p id={helpId} className="screen-reader">Drag or use the arrow keys to pan. With the map focused, use the scroll wheel or plus and minus to zoom. Press Home to reset. Open a participant or deal value to browse its evidence.</p>
    <div className="financing-camera-hint" aria-hidden="true">
      <span className="financing-desktop-hint">Drag to pan</span>
      <span className="financing-touch-hint">Drag to pan <i /> Pinch to zoom</span>
    </div>
  </div>;
}
