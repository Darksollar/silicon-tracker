import { geoDistance, geoEquirectangular, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import type { GeoProjection } from 'd3-geo';
import { layerById } from '../data/catalog';
import type { Coordinates, Facility, MarkerShape } from '../data/schema';
import { graticule } from './geography';
import type { AtlasGeography } from './geography';

export type Projection = 'globe' | 'flat';
export interface MapConnection { from: Coordinates; to: Coordinates; contextual: boolean }
export interface Camera { center: Coordinates; zoom: number }
export interface MarkerHit { x: number; y: number; label?: Rectangle; sites: Facility[] }
type Rectangle = [number, number, number, number];
type Canvas = CanvasRenderingContext2D;

const sphere = { type: 'Sphere' } as const;
const radians = Math.PI / 180;
const textures = new WeakMap<Canvas, CanvasPattern>();
const geometryCache = new WeakMap<MapConnection, { type: 'LineString'; coordinates: Coordinates[] }>();

function fillTexture(context: Canvas, width: number, height: number) {
  let pattern = textures.get(context);
  if (!pattern) {
    const tile = document.createElement('canvas');
    tile.width = 8;
    tile.height = 8;
    const surface = tile.getContext('2d');
    if (!surface) return;
    surface.fillStyle = '#9bc8dd49';
    surface.fillRect(0, 0, 1, 1);
    surface.fillRect(4, 4, 1, 1);
    pattern = context.createPattern(tile, 'repeat') ?? undefined;
    if (pattern) textures.set(context, pattern);
  }
  if (!pattern) return;
  context.fillStyle = pattern;
  context.fillRect(0, 0, width, height);
}

function renderConnections(context: Canvas, project: GeoProjection, connections: MapConnection[]) {
  const path = geoPath(project, context);
  for (const edge of connections) {
    let geometry = geometryCache.get(edge);
    if (!geometry) {
      const trace = geoInterpolate(edge.from, edge.to);
      geometry = { type: 'LineString', coordinates: Array.from({ length: 29 }, (_, index) => trace(index / 28)) };
      geometryCache.set(edge, geometry);
    }
    context.beginPath();
    path(geometry);
    context.lineWidth = edge.contextual ? 1 : 1.5;
    context.strokeStyle = edge.contextual ? '#95b5df9e' : '#67e8cfdf';
    context.setLineDash(edge.contextual ? [5, 5] : []);
    if (!edge.contextual) {
      context.shadowColor = '#43ebc8';
      context.shadowBlur = 8;
    }
    context.stroke();
    context.shadowBlur = 0;
    context.setLineDash([]);
  }
}
const geoLabels: { label: string; position: Coordinates }[] = [
  { label: 'PACIFIC OCEAN', position: [164, 7] },
  { label: 'INDIAN OCEAN', position: [85, -27] },
  { label: 'ATLANTIC OCEAN', position: [-36, 13] },
  { label: 'NORTH AMERICA', position: [-109, 55] },
  { label: 'EUROPE', position: [19, 65] },
  { label: 'CENTRAL ASIA', position: [86, 46] },
  { label: 'AUSTRALIA', position: [133, -24] },
];

function backdrop(context: Canvas, width: number, height: number, cx: number, cy: number, radius: number, globe: boolean) {
  const haze = context.createRadialGradient(cx, cy, radius * .16, cx, cy, Math.max(width, height) * .66);
  haze.addColorStop(0, '#111e30');
  haze.addColorStop(.53, '#0a1320');
  haze.addColorStop(1, '#070c14');
  context.fillStyle = haze;
  context.fillRect(0, 0, width, height);

  context.fillStyle = 'rgba(144,183,194,.16)';
  for (let y = 10; y < height; y += 20) {
    for (let x = 10; x < width; x += 20) context.fillRect(x, y, 1, 1);
  }

  if (!globe) return;
  context.lineWidth = 1;
  [18, 42, 77, 119].forEach((padding, index) => {
    context.beginPath();
    context.strokeStyle = index === 0 ? '#29404e' : '#172534';
    context.arc(cx, cy, radius + padding, 0, Math.PI * 2);
    context.stroke();
  });
  context.beginPath();
  context.strokeStyle = '#1b2b3a';
  context.setLineDash([3, 6]);
  context.moveTo(cx - radius - 130, cy);
  context.lineTo(cx + radius + 130, cy);
  context.moveTo(cx, cy - radius - 120);
  context.lineTo(cx, cy + radius + 120);
  context.stroke();
  context.setLineDash([]);
}

function renderShape(context: Canvas, shape: MarkerShape, x: number, y: number, color: string) {
  context.beginPath();
  context.fillStyle = color;
  if (shape === 'circle') {
    context.arc(x, y, 4, 0, Math.PI * 2);
  } else if (shape === 'square') {
    context.rect(x - 3.5, y - 3.5, 7, 7);
  } else if (shape === 'cross') {
    context.fillRect(x - 4.5, y - 1.5, 9, 3);
    context.fillRect(x - 1.5, y - 4.5, 3, 9);
  } else {
    const sides = shape === 'triangle' ? 3 : shape === 'diamond' ? 4 : 6;
    for (let index = 0; index < sides; index++) {
      const angle = Math.PI * (2 * index / sides - .5);
      const point = [x + 5 * Math.cos(angle), y + 5 * Math.sin(angle)] as const;
      if (index === 0) context.moveTo(...point);
      else context.lineTo(...point);
    }
    context.closePath();
  }
  context.fill();
}

function placeMarkers(project: GeoProjection, visible: (point: Coordinates) => boolean, sites: Facility[], selected: string | null, width: number, height: number, zoom: number) {
  const priority = (site: Facility) => site.id === selected ? 2 : Number(Boolean(site.featured));
  const hits: MarkerHit[] = [];
  const clusterDistance = zoom < 1.45 ? 12 : zoom < 2.3 ? 9 : 7;
  for (const site of [...sites].sort((a, b) => priority(b) - priority(a))) {
    if (!visible(site.coordinates)) continue;
    const point = project(site.coordinates);
    if (!point) continue;
    const [x, y] = point;
    if (x < 9 || x > width - 9 || y < 9 || y > height - 9) continue;
    const match = hits.find(hit => Math.hypot(hit.x - x, hit.y - y) < clusterDistance);
    if (match) match.sites.push(site);
    else hits.push({ x, y, sites: [site] });
  }
  return hits;
}

function overlaps(first: Rectangle, second: Rectangle) {
  const [x, y, w, h] = first;
  const [otherX, otherY, otherW, otherH] = second;
  return x < otherX + otherW + 4 && x + w + 4 > otherX && y < otherY + otherH + 4 && y + h + 4 > otherY;
}

function renderMarkers(context: Canvas, hits: MarkerHit[], selected: string | null, width: number, height: number) {
  const labels: Rectangle[] = [];
  for (const hit of [...hits].reverse()) {
    const { x, y, sites } = hit;
    const site = sites[0];
    const { shape, color } = layerById[site.layer];
    const active = site.id === selected;
    context.beginPath();
    context.fillStyle = active ? '#75efc229' : color + '20';
    context.arc(x, y, active ? 16 : 11, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.strokeStyle = active ? '#8ff2cd' : color + '76';
    context.lineWidth = 1;
    context.arc(x, y, active ? 10.5 : 8, 0, Math.PI * 2);
    context.stroke();
    renderShape(context, shape, x, y, color);
  }

  for (const hit of hits) {
    const { x, y, sites } = hit;
    const site = sites[0];
    const active = site.id === selected;
    if (!active && !site.featured) continue;
    const { color } = layerById[site.layer];
    const message = sites.length > 1 ? site.label + ' +' + (sites.length - 1) : site.label;
    context.font = (active ? '700 12px ' : '600 11px ') + '"Manrope Variable", system-ui';
    context.textAlign = 'left';
    const w = context.measureText(message).width + 19;
    const h = 24;
    const candidates: Rectangle[] = [
      [x + (active ? 22 : 17), y - 13, w, h],
      [x - w - 17, y - 13, w, h],
      [x + 15, y + 14, w, h],
      [x - w / 2, y - 39, w, h],
    ];
    const rect = candidates.find(box => {
      const [bx, by] = box;
      return bx >= 12 && bx + w <= width - 12 && by >= 59 && by + h < height - 50 &&
        !labels.some(previous => overlaps(box, previous)) &&
        !hits.some(other => other !== hit && overlaps(box, [other.x - 5, other.y - 5, 10, 10]));
    });
    if (!rect) continue;
    hit.label = rect;
    labels.push(rect);
    const [bx, by] = rect;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(Math.min(bx + w, Math.max(bx, x)), Math.min(by + h, Math.max(by, y)));
    context.strokeStyle = color + '87';
    context.stroke();
    context.beginPath();
    context.roundRect(bx, by, w, h, 6);
    context.fillStyle = active ? '#112c2b' : '#101c29';
    context.fill();
    context.strokeStyle = active ? '#68e7c4' : '#3f5d73';
    context.stroke();
    context.fillStyle = active ? '#b5ffde' : '#e2f0f0';
    context.textBaseline = 'middle';
    context.fillText(message, bx + 9, by + h / 2);
  }
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.font = '500 9px "IBM Plex Mono", monospace';
  context.fillStyle = '#d5e4f1';
  for (const hit of hits) {
    if (hit.sites.length > 1 && !hit.label) context.fillText(String(hit.sites.length), hit.x + 9, hit.y - 7);
  }
}

export function drawAtlas(context: Canvas, width: number, height: number, mode: Projection, camera: Camera, geography: AtlasGeography, sites: Facility[], selected: string | null, connections: MapConnection[], inset: number): MarkerHit[] {
  const globe = mode === 'globe';
  const usable = width - inset;
  const cx = usable / 2 + (width > 710 ? 50 : 0);
  const cy = height / 2 - (width > 710 ? 25 : 0);
  const scale = (globe ? Math.min(height * .477, usable * .465) : Math.min(usable / (2 * Math.PI + .03), height / (Math.PI + .24))) * camera.zoom;
  const project = globe
    ? geoOrthographic().rotate([-camera.center[0], -camera.center[1]]).translate([cx, cy]).scale(scale).precision(.45)
    : geoEquirectangular().rotate([-camera.center[0], 0]).translate([cx, cy + camera.center[1] * radians * scale]).scale(scale).precision(.45);

  backdrop(context, width, height, cx, cy, scale, globe);
  const path = geoPath(project, context);
  context.save();
  context.beginPath();
  path(sphere);
  context.clip();

  const water = context.createRadialGradient(cx - scale * .4, cy - scale * .46, scale * .03, cx, cy, scale * 1.28);
  water.addColorStop(0, '#1c344b');
  water.addColorStop(.58, '#14283e');
  water.addColorStop(1, '#0a1526');
  context.fillStyle = water;
  context.fillRect(0, 0, width, height);

  context.beginPath();
  path(graticule);
  context.lineWidth = .55;
  context.strokeStyle = '#5a88a674';
  context.stroke();

  const terrain = context.createLinearGradient(cx - scale, cy - scale, cx + scale, cy + scale);
  terrain.addColorStop(0, '#4e7282');
  terrain.addColorStop(.52, '#35586b');
  terrain.addColorStop(1, '#1e3749');
  context.beginPath();
  path(geography.land);
  context.fillStyle = terrain;
  context.fill();
  context.strokeStyle = '#8aaebaa8';
  context.lineWidth = .68;
  context.stroke();

  context.save();
  context.clip();
  fillTexture(context, width, height);
  context.restore();

  context.beginPath();
  path(geography.borders);
  context.strokeStyle = '#102a3ec9';
  context.lineWidth = .72;
  context.stroke();

  if (globe) {
    const shadow = context.createRadialGradient(cx - scale * .19, cy - scale * .24, scale * .39, cx + scale * .05, cy + scale * .06, scale * 1.03);
    shadow.addColorStop(0, '#09182300');
    shadow.addColorStop(.76, '#09182322');
    shadow.addColorStop(1, '#07131b99');
    context.fillStyle = shadow;
    context.fillRect(0, 0, width, height);
  }
  context.restore();

  if (globe) {
    context.beginPath();
    context.arc(cx, cy, scale, 0, Math.PI * 2);
    context.strokeStyle = '#74b6d699';
    context.shadowColor = '#60d8d9';
    context.shadowBlur = 21;
    context.lineWidth = 1.2;
    context.stroke();
    context.shadowBlur = 0;
  }
  renderConnections(context, project, connections);
  const visible = (point: Coordinates) => !globe || geoDistance(camera.center, point) < Math.PI / 2 - .045;
  context.fillStyle = '#b1cbd5b8';
  context.font = '500 9px "IBM Plex Mono", monospace';
  context.textAlign = 'center';
  for (const { label, position } of geoLabels) {
    if (!visible(position)) continue;
    const point = project(position);
    if (point) context.fillText(label, ...point);
  }

  const hits = placeMarkers(project, visible, sites, selected, usable, height, camera.zoom);
  renderMarkers(context, hits, selected, usable, height);
  return hits;
}

export function hitAt(hits: MarkerHit[], x: number, y: number) {
  return hits.find(hit => {
    if (hit.label) {
      const [bx, by, width, height] = hit.label;
      if (x >= bx && x <= bx + width && y >= by && y <= by + height) return true;
    }
    return Math.hypot(hit.x - x, hit.y - y) < 13;
  });
}
