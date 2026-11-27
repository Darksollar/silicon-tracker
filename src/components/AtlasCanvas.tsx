import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { geoDistance } from 'd3-geo';
import { Compass, Crosshair, Globe2, Map, Minus, Plus, X } from 'lucide-react';
import type { Coordinates, Facility } from '../data/schema';
import { drawAtlas, hitAt } from '../globe/renderer';
import type { Camera, MapConnection, MarkerHit, Projection } from '../globe/renderer';
import { LayerMark } from './LayerMark';
import { loadGeography } from '../globe/geography';
import type { AtlasGeography } from '../globe/geography';

interface Props {
  sites: Facility[];
  selected: string | null;
  projection: Projection;
  setProjection: (projection: Projection) => void;
  focus: { center: Coordinates; zoom: number } | null;
  onSelect: (site: Facility) => void;
  onList: () => void;
  connections: MapConnection[];
  reserveInspector: boolean;
}

const initialCamera: Camera = { center: [-137, 36], zoom: 1 };
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const wrap = (longitude: number) => ((longitude + 180) % 360 + 360) % 360 - 180;

export function AtlasCanvas({ sites, selected, projection, setProjection, focus, onSelect, onList, connections, reserveInspector }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<Camera>(projection === 'globe' ? initialCamera : { ...initialCamera, center: [initialCamera.center[0], 0] });
  const dimensions = useRef({ width: 0, height: 0, density: 1 });
  const hits = useRef<MarkerHit[]>([]);
  const geography = useRef<AtlasGeography | null>(null);
  const detailedGeography = useRef<AtlasGeography | null>(null);
  const interacting = useRef(false);
  const drag = useRef({ x: 0, y: 0, distance: 0 });
  const repaintFrame = useRef(0);
  const travelFrame = useRef(0);
  const [cluster, setCluster] = useState<MarkerHit | null>(null);
  const [mapStatus, setMapStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [dragging, setDragging] = useState(false);
  const props = useRef({ sites, selected, projection, connections, reserveInspector });
  props.current = { sites, selected, projection, connections, reserveInspector };

  const repaint = useCallback(() => {
    if (repaintFrame.current) return;
    repaintFrame.current = requestAnimationFrame(() => {
      repaintFrame.current = 0;
      const context = canvas.current?.getContext('2d');
      const { width, height, density } = dimensions.current;
      if (!context || !geography.current || width === 0 || height === 0) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      const { projection, sites, selected, connections, reserveInspector } = props.current;
      const detail = interacting.current || travelFrame.current ? geography.current : detailedGeography.current ?? geography.current;
      const sidebar = reserveInspector && width > 710 ? Math.min(418, Math.max(320, width * .285)) + 24 : 0;
      hits.current = drawAtlas(context, width, height, projection, camera.current, detail, sites, selected, connections, sidebar);
    });
  }, []);

  useEffect(() => {
    const element = stage.current;
    const surface = canvas.current;
    if (!element || !surface?.getContext('2d')) {
      setMapStatus('error');
      return;
    }
    const observer = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      dimensions.current = { width, height, density };
      surface.width = Math.round(width * density);
      surface.height = Math.round(height * density);
      repaint();
    });
    observer.observe(element);
    let current = true;
    void loadGeography().then(data => {
      if (!current) return;
      geography.current = data;
      setMapStatus('ready');
      repaint();
      void loadGeography(true).then(data => {
        if (!current) return;
        detailedGeography.current = data;
        repaint();
      }, () => { /* Keep the overview geometry if the detail asset is unavailable. */ });
    }, () => { if (current) setMapStatus('error'); });
    void document.fonts.ready.then(() => { if (current) repaint(); });
    return () => {
      current = false;
      observer.disconnect();
      cancelAnimationFrame(repaintFrame.current);
      cancelAnimationFrame(travelFrame.current);
      repaintFrame.current = 0;
    };
  }, [repaint]);

  const moveTo = useCallback((target: Camera, animate = true) => {
    cancelAnimationFrame(travelFrame.current);
    travelFrame.current = 0;
    setCluster(null);
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.current = target;
      repaint();
      return;
    }
    const start = performance.now();
    const from = camera.current;
    const delta = wrap(target.center[0] - from.center[0]);
    function travel(now: number) {
      const progress = clamp((now - start) / 430, 0, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      camera.current = {
        center: [wrap(from.center[0] + delta * ease), from.center[1] + (target.center[1] - from.center[1]) * ease],
        zoom: from.zoom + (target.zoom - from.zoom) * ease,
      };
      repaint();
      travelFrame.current = progress < 1 ? requestAnimationFrame(travel) : 0;
    }
    travelFrame.current = requestAnimationFrame(travel);
  }, [repaint]);

  useEffect(() => {
    if (focus) moveTo(focus);
  }, [focus, moveTo]);

  useEffect(() => {
    setCluster(null);
    repaint();
  }, [projection, sites, selected, connections, reserveInspector, repaint]);

  function zoomBy(factor: number) {
    moveTo({ ...camera.current, zoom: clamp(camera.current.zoom * factor, .72, 4.8) });
  }

  function shift(dx: number, dy: number) {
    cancelAnimationFrame(travelFrame.current);
    travelFrame.current = 0;
    const current = camera.current;
    const scale = (projection === 'flat' ? .34 : .28) / current.zoom;
    const latitude = 82;
    camera.current = {
      zoom: current.zoom,
      center: [wrap(current.center[0] - dx * scale), clamp(current.center[1] + dy * scale, -latitude, latitude)],
    };
    repaint();
  }

  function pointerPosition(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { ...pointerPosition(event), distance: 0 };
    setDragging(true);
    setCluster(null);
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const { x, y } = pointerPosition(event);
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.style.cursor = hitAt(hits.current, x, y) ? 'pointer' : 'grab';
      return;
    }
    const dx = x - drag.current.x;
    const dy = y - drag.current.y;
    const distance = drag.current.distance + Math.hypot(dx, dy);
    drag.current = { x, y, distance };
    if (distance > 4) { interacting.current = true; shift(dx, dy); }
  }

  function pick(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
    interacting.current = false;
    repaint();
    if (drag.current.distance > 4) return;
    const { x, y } = pointerPosition(event);
    const hit = hitAt(hits.current, x, y);
    if (!hit) return;
    if (hit.sites.length > 1) setCluster(hit);
    else onSelect(hit.sites[0]);
  }

  function keyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    const vectors: Record<string, [number, number]> = {
      ArrowLeft: [52, 0], ArrowRight: [-52, 0], ArrowUp: [0, 52], ArrowDown: [0, -52],
    };
    if (vectors[event.key]) shift(...vectors[event.key]);
    else if (event.key === '+' || event.key === '=') zoomBy(1.33);
    else if (event.key === '-') zoomBy(1 / 1.33);
    else if (event.key === 'Home') resetView();
    else return;
    event.preventDefault();
  }

  function resetView() {
    moveTo(projection === 'globe' ? initialCamera : { ...initialCamera, center: [initialCamera.center[0], 0] });
  }

  function changeProjection(next: Projection) {
    if (next === projection) return;
    const site = sites.find(item => item.id === selected);
    if (next === 'flat' && camera.current.zoom <= 1.08) {
      moveTo({ ...camera.current, center: [camera.current.center[0], 0] }, false);
    } else if (next === 'globe' && site && geoDistance(camera.current.center, site.coordinates) > Math.PI / 2 - .09) {
      moveTo({ center: site.coordinates, zoom: 1 }, false);
    }
    setProjection(next);
  }

  return (
    <div className={dragging ? 'atlas-stage is-dragging' : 'atlas-stage'} ref={stage}>
      <canvas
        ref={canvas}
        tabIndex={mapStatus === 'ready' ? 0 : -1}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={pick}
        onLostPointerCapture={() => { setDragging(false); interacting.current = false; repaint(); }}
        onKeyDown={keyboard}
        aria-label={projection === 'globe' ? 'Interactive globe' : 'Interactive world map'}
        aria-describedby="atlas-map-instructions"
      />
      <p className="screen-reader" id="atlas-map-instructions">
        Use the arrow keys to move, plus and minus to zoom, and Home to reset. Open Assets for keyboard access to every location.
      </p>
      <div className="projection" aria-label="Projection">
        <button type="button" aria-pressed={projection === 'globe'} onClick={() => changeProjection('globe')}>
          <Globe2 size={16} /> Globe
        </button>
        <button type="button" aria-pressed={projection === 'flat'} onClick={() => changeProjection('flat')}>
          <Map size={16} /> Flat map
        </button>
      </div>
      <div className="map-compass" aria-hidden="true"><Compass size={17} /> <span>N</span></div>
      <div className="map-controls" aria-label="Map controls">
        <button type="button" onClick={() => zoomBy(1.33)} title="Zoom in" aria-label="Zoom in"><Plus size={19} /></button>
        <button type="button" onClick={() => zoomBy(1 / 1.33)} title="Zoom out" aria-label="Zoom out"><Minus size={19} /></button>
        <button type="button" onClick={resetView} title="Reset view" aria-label="Reset view"><Crosshair size={18} /></button>
      </div>
      <div className="map-caption"><span className="map-cursor" aria-hidden="true">+</span>{projection === 'globe' ? 'Drag to rotate' : 'Drag to pan'}</div>
      <a className="map-credit" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>
      {mapStatus === 'loading' && <div className="canvas-loading" role="status">Loading geography…</div>}
      {mapStatus === 'error' && <div className="canvas-error"><p>Map rendering is unavailable in this browser.</p><button className="button" onClick={onList}>Browse locations</button></div>}
      {cluster && (
        <div className="cluster" aria-label="Locations in this area">
          <div className="cluster-head"><strong>{cluster.sites.length} nearby locations</strong><button autoFocus aria-label="Close nearby locations" onClick={() => setCluster(null)}><X size={16} /></button></div>
          {cluster.sites.map(site => (
            <button key={site.id} className="cluster-site" onClick={() => { setCluster(null); onSelect(site); }}>
              <LayerMark id={site.layer} /> <span>{site.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
