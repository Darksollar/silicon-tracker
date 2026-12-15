import { nightEarth } from './nightEarth';
import { geoDistance, geoEquirectangular, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import type { GeoProjection } from 'd3-geo';
import { layerById } from '../data/catalog';
import type { Coordinates, Facility, MarkerShape } from '../data/schema';
import { graticule } from './geography';
import type { AtlasGeography } from './geography';

export type Projection = 'globe' | 'flat';
type Endpoint = Facility | (Pick<Facility, 'id' | 'label' | 'name' | 'coordinates'> & { headquarters: true });
export interface MapConnection { id: string; from: Endpoint; to: Endpoint; scope: 'site' | 'context' }
export interface Camera { center: Coordinates; zoom: number }
export interface MarkerHit { x: number; y: number; radius: number; label?: Rectangle; sites: Facility[] }
export type Rectangle = [number, number, number, number];
interface Frame { width: number; height: number; rail?: number }
type EndpointRole = 'from' | 'to' | 'both';
interface EndpointHit extends MarkerHit {
  color: string;
  role: EndpointRole;
  title: string;
}
type Canvas = CanvasRenderingContext2D;

const sphere = { type: 'Sphere' } as const;
const radians = Math.PI / 180;
const geometryCache = new WeakMap<MapConnection, { type: 'LineString'; coordinates: Coordinates[] }>();

const connectionColor = (scope: MapConnection['scope']) => scope === 'site' ? '#8de9ed' : '#e7afe9';

function renderConnections(context: Canvas, project: GeoProjection, connections: MapConnection[], focused: boolean) {
  const path = geoPath(project, context);
  context.save();
  context.lineCap = 'round';
  const ordered = [...connections.filter(edge => edge.scope === 'context'), ...connections.filter(edge => edge.scope === 'site')];
  for (const edge of ordered) {
    let geometry = geometryCache.get(edge);
    if (!geometry) {
      const trace = geoInterpolate(edge.from.coordinates, edge.to.coordinates);
      geometry = { type: 'LineString', coordinates: Array.from({ length: 29 }, (_, index) => trace(index / 28)) };
      geometryCache.set(edge, geometry);
    }
    context.beginPath();
    const start = project(edge.from.coordinates);
    const end = project(edge.to.coordinates);
    if (start && end && geoDistance(edge.from.coordinates, edge.to.coordinates) < .1 &&
        Math.hypot(start[0] - end[0], start[1] - end[1]) < 55 &&
        path.bounds(geometry)[0][0] !== Infinity) {
      // Separate nearby endpoints whose markers would cover the entire line.
      context.moveTo(...start);
      context.bezierCurveTo(start[0] - 44, start[1] - 65, end[0] + 44, end[1] - 65, ...end);
    } else path(geometry);
    const site = edge.scope === 'site';
    context.setLineDash(site ? [] : [7, 5]);
    context.lineWidth = focused ? 6 : 4.5;
    context.strokeStyle = '#080f1a';
    context.stroke();
    context.lineWidth = focused ? 2.8 : 1.8;
    context.strokeStyle = connectionColor(edge.scope);
    context.shadowColor = context.strokeStyle;
    context.shadowBlur = focused ? 8 : 0;
    context.stroke();
    context.shadowBlur = 0;
  }
  context.restore();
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
  const haze = context.createRadialGradient(cx, cy, radius * .2, cx, cy, Math.max(width, height) * .68);
  haze.addColorStop(0, '#0d1b39');
  haze.addColorStop(.65, '#060c1b');
  haze.addColorStop(1, '#040711');
  context.fillStyle = haze;
  context.fillRect(0, 0, width, height);

  if (!globe) return;
  // Keep the stars fixed as the camera moves.
  context.fillStyle = '#b2daff66';
  for (let i = 1; i < width * height / 1500; i++) {
    const size = i % 9 ? .85 : 1.65;
    context.fillRect((i * 137.53) % width, (i * i * 43.17) % height, size, size);
  }
  const glow = context.createRadialGradient(cx, cy, radius, cx, cy, radius * 1.32);
  glow.addColorStop(0, '#2cbbff77');
  glow.addColorStop(.22, '#117dff32');
  glow.addColorStop(1, '#145cff00');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.beginPath();
  context.arc(cx, cy, radius + 13, 0, Math.PI * 2);
  context.lineWidth = 1;
  context.strokeStyle = '#7ea4b52b';
  context.stroke();
}

function renderShape(context: Canvas, shape: MarkerShape, x: number, y: number, color: string, size: number) {
  context.beginPath();
  context.fillStyle = color;
  switch (shape) {
    case 'circle':
      context.arc(x, y, size * .86, 0, Math.PI * 2);
      break;
    case 'square':
      context.rect(x - size * .75, y - size * .75, size * 1.5, size * 1.5);
      break;
    case 'frame':
      context.strokeStyle = color;
      context.lineWidth = 1.65;
      context.strokeRect(x - size * .75, y - size * .75, size * 1.5, size * 1.5);
      return;
    case 'cross':
      context.fillRect(x - size, y - size * .31, size * 2, size * .62);
      context.fillRect(x - size * .31, y - size, size * .62, size * 2);
      return;
    case 'chevron':
      context.moveTo(x, y - size);
      context.lineTo(x + size, y + size * .13);
      context.lineTo(x + size, y + size * .86);
      context.lineTo(x, y - size * .26);
      context.lineTo(x - size, y + size * .86);
      context.lineTo(x - size, y + size * .13);
      break;
    default: {
      const sides = shape === 'triangle' ? 3 : shape === 'diamond' ? 4 : 6;
      for (let index = 0; index < sides; index++) {
        const angle = Math.PI * (2 * index / sides - (shape === 'hexagon' ? 0 : .5));
        const px = x + size * Math.cos(angle);
        const py = y + size * Math.sin(angle);
        if (index === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
    }
  }
  context.closePath();
  context.fill();
}

function renderMarker(context: Canvas, { x, y, sites }: MarkerHit, active: boolean, related: boolean) {
  const { shape, color } = layerById[sites[0].layer];
  const radius = active ? 10.5 : 8;
  context.beginPath();
  context.arc(x, y, active ? 16 : 11, 0, Math.PI * 2);
  context.fillStyle = active ? '#a4ebcf32' : '#101d2bc9';
  context.fill();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.strokeStyle = active ? '#a4ebcf' : color + 'a0';
  context.lineWidth = active ? 1.4 : 1;
  context.stroke();
  renderShape(context, shape, x, y, color, 5);

  if (related) {
    context.beginPath();
    context.arc(x, y, radius + 3, 0, Math.PI * 2);
    context.setLineDash([3, 3]);
    context.strokeStyle = '#a7faff';
    context.lineWidth = 1.2;
    context.stroke();
    context.setLineDash([]);
  }
}

function overlaps(first: Rectangle, second: Rectangle, padding = 4) {
  const [x, y, w, h] = first;
  const [otherX, otherY, otherW, otherH] = second;
  return x < otherX + otherW + padding && x + w + padding > otherX && y < otherY + otherH + padding && y + h + padding > otherY;
}

function labelPosition({ x, y, radius }: MarkerHit, w: number, h: number, width: number, height: number,
  blocked: Rectangle[], avoid: Rectangle[]) {
  const offset = radius + 6;
  const candidates: Rectangle[] = [
    [x + offset, y - h / 2, w, h], [x - w - offset, y - h / 2, w, h],
    [x - w / 2, y - offset - h, w, h], [x - w / 2, y + offset, w, h],
    [x + offset, y - offset - h, w, h], [x - w - offset, y + offset, w, h],
    [x - w / 2, y - offset - h - 17, w, h], [x - w / 2, y + offset + 17, w, h],
  ];
  return candidates.find(box => {
    const [bx, by] = box;
    return bx >= 6 && bx + w <= width - 6 && by >= 8 && by + h < height - 18 &&
      !blocked.some(rect => overlaps(box, rect, 6)) && !avoid.some(rect => overlaps(box, rect, 3));
  });
}

function markerBounds({ x, y, radius }: MarkerHit): Rectangle {
  return [x - radius, y - radius, radius * 2, radius * 2];
}

function placeEndpoints(context: Canvas, connections: MapConnection[], project: GeoProjection,
  visible: (point: Coordinates) => boolean, width: number, height: number, blocked: Rectangle[], focused: boolean) {
  const sites = new Map<string, { site: Facility; role: EndpointRole; scope: MapConnection['scope'] }>();
  for (const edge of connections) {
    for (const role of ['from', 'to'] as const) {
      const site = edge[role];
      if ('headquarters' in site) continue;
      const previous = sites.get(site.id);
      sites.set(site.id, {
        site, role: previous && previous.role !== role ? 'both' : role,
        scope: previous?.scope === 'site' ? 'site' : edge.scope,
      });
    }
  }
  const hits: EndpointHit[] = [];
  const radius = 10;
  for (const { site, role, scope } of sites.values()) {
    if (!visible(site.coordinates)) continue;
    const point = project(site.coordinates);
    if (!point) continue;
    const [x, y] = point;
    const hit = { x, y, radius, sites: [site], color: connectionColor(scope), role, title: '' };
    if (x < radius || x > width - radius || y < radius || y > height - radius ||
      blocked.some(rect => overlaps(markerBounds(hit), rect))) continue;
    const prefix = focused ? (role === 'from' ? 'From · ' : 'To · ') : '';
    hit.title = prefix + (focused ? site.name : site.label);
    hits.push(hit);
  }

  const labels: Rectangle[] = [];
  const maxWidth = Math.min(width * .49, 340);
  context.font = '700 14px "Manrope Variable", system-ui';
  for (const hit of hits) {
    if (context.measureText(hit.title).width + 22 > maxWidth) {
      let line = hit.title;
      while (line.length && context.measureText(line + '…').width + 22 > maxWidth) line = line.slice(0, -1);
      hit.title = line.trimEnd() + '…';
    }
    const avoid = [...labels, ...hits.filter(other => other !== hit).map(markerBounds)];
    hit.label = labelPosition(hit, context.measureText(hit.title).width + 22, 28, width, height, blocked, avoid);
    if (hit.label) labels.push(hit.label);
  }
  return { sites, hits, labels };
}

function renderEndpoints(context: Canvas, hits: EndpointHit[]) {
  context.save();
  for (const { x, y, label, color, role, title } of hits) {
    if (label) {
      const [bx, by, w, h] = label;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(Math.min(bx + w, Math.max(bx, x)), Math.min(by + h, Math.max(by, y)));
      context.strokeStyle = '#080d1c';
      context.lineWidth = 4;
      context.stroke();
      context.strokeStyle = color;
      context.lineWidth = 1.6;
      context.stroke();
      context.beginPath();
      context.roundRect(bx, by, w, h, [3, 8, 3, 3]);
      context.fillStyle = '#0b1122';
      context.fill();
      context.stroke();
      context.fillStyle = '#f5f6ff';
      context.font = '700 14px "Manrope Variable", system-ui';
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.fillText(title, bx + 11, by + h / 2);
    }
    context.beginPath();
    context.arc(x, y, 8, 0, Math.PI * 2);
    context.fillStyle = '#080d1c';
    context.fill();
    context.strokeStyle = '#080d1c';
    context.lineWidth = 4;
    context.stroke();
    context.beginPath();
    if (role === 'to') context.rect(x - 5, y - 5, 10, 10);
    else if (role === 'both') {
      context.moveTo(x, y - 6);
      context.lineTo(x + 6, y);
      context.lineTo(x, y + 6);
      context.lineTo(x - 6, y);
      context.closePath();
    } else context.arc(x, y, 5.5, 0, Math.PI * 2);
    context.strokeStyle = color;
    context.lineWidth = 2.2;
    context.stroke();
    if (role !== 'from') {
      context.fillStyle = color;
      context.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }
  context.restore();
}

function placeMarkers(project: GeoProjection, visible: (point: Coordinates) => boolean, sites: Facility[],
  selected: string | null, highlighted: ReadonlySet<string>, width: number, height: number, zoom: number, blocked: Rectangle[]) {
  const priority = (site: Facility) => site.id === selected ? 3 : highlighted.has(site.id) ? 2 : Number(Boolean(site.featured));
  const hits: MarkerHit[] = [];
  const clusterDistance = zoom < 1.45 ? 24 : zoom < 2.3 ? 20 : 16;
  for (const site of [...sites].sort((a, b) => priority(b) - priority(a))) {
    if (!visible(site.coordinates)) continue;
    const point = project(site.coordinates);
    if (!point) continue;
    const [x, y] = point;
    if (x < 12 || x > width - 12 || y < 12 || y > height - 12 || blocked.some(rect => overlaps([x - 8, y - 8, 16, 16], rect))) continue;
    let cluster: MarkerHit | undefined;
    let nearest = clusterDistance;
    for (const hit of hits) {
      const distance = Math.hypot(hit.x - x, hit.y - y);
      if (distance >= nearest) continue;
      nearest = distance;
      cluster = hit;
    }
    if (cluster) {
      cluster.sites.push(site);
    } else {
      hits.push({ x, y, radius: 11, sites: [site] });
    }
  }
  return hits;
}

function renderMarkers(context: Canvas, hits: MarkerHit[], selected: string | null, hovered: string | null,
  highlighted: ReadonlySet<string>, width: number, height: number, blocked: Rectangle[]) {
  const labels: Rectangle[] = [];
  const getPriority = ({ sites: [site] }: MarkerHit) => site.id === selected ? 4 : site.id === hovered ? 3
    : highlighted.has(site.id) ? 2 : site.featured ? 1 : 0;
  const ordered = [...hits].sort((a, b) => getPriority(b) - getPriority(a));

  context.save();
  const budget = width < 520 ? 4 : width < 1000 ? 8 : 11;
  for (const hit of ordered) {
    if (!getPriority(hit) || labels.length >= budget) break;
    const { x, y, sites: [site] } = hit;
    const active = site.id === selected || site.id === hovered;
    const { color } = layerById[site.layer];
    const message = hit.sites.length > 1 ? site.label + ' +' + (hit.sites.length - 1) : site.label;
    context.font = (active ? '700 14px ' : '650 13px ') + '"Manrope Variable", system-ui';
    const w = context.measureText(message).width + 21;
    const h = active ? 25 : 23;
    const avoid = [...labels, ...hits.filter(other => other !== hit).map(markerBounds)];
    const rect = labelPosition(hit, w, h, width, height, blocked, avoid);
    if (!rect) continue;
    hit.label = rect;
    labels.push(rect);
    const [bx, by] = rect;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(Math.min(bx + w, Math.max(bx, x)), Math.min(by + h, Math.max(by, y)));
    context.strokeStyle = color + 'a4';
    context.lineWidth = 1;
    context.stroke();
    context.beginPath();
    context.roundRect(bx, by, w, h, 5);
    context.fillStyle = active ? '#213b3b' : '#0a192b';
    context.fill();
    context.strokeStyle = active ? '#a4ebcf' : '#526878';
    context.stroke();
    context.fillStyle = color;
    context.fillRect(bx + 1, by + 5, 2, h - 10);
    context.fillStyle = '#edf4ff';
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.fillText(message, bx + 10, by + h / 2);
  }

  for (const hit of [...ordered].reverse()) {
    const { x, y, sites } = hit;
    const site = sites[0];
    renderMarker(context, hit, site.id === selected || site.id === hovered, highlighted.has(site.id));
    if (sites.length <= 1 || hit.label) continue;
    context.font = '600 11px "IBM Plex Mono", monospace';
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    context.lineWidth = 2.5;
    context.strokeStyle = '#080d1c';
    context.fillStyle = '#eaf3ff';
    const count = String(sites.length);
    const badge: Rectangle = [x + 9, y - 17, context.measureText(count).width + 2, 13];
    if (badge[0] + badge[2] > width || badge[1] < 0 ||
      [...blocked, ...labels].some(rect => overlaps(badge, rect)) ||
      hits.some(other => other !== hit && overlaps(badge, markerBounds(other)))) continue;
    context.strokeText(count, x + 10, y - 6);
    context.fillText(count, x + 10, y - 6);
  }
  context.restore();
}

function projectionFor(mode: Projection, camera: Camera, { width, height, rail = 0 }: Frame) {
  const globe = mode === 'globe';
  const available = width - rail;
  const cx = (width + rail) / 2;
  const inset = globe && available < 730 ? 56 : 0;
  const cy = (height + inset) / 2 - (globe ? 6 : 20);
  const scale = (globe
    ? Math.min((height - inset) * .452, available * .44)
    : Math.min(available / (2 * Math.PI + .03), height / (Math.PI + .24))) * camera.zoom;
  const project = globe
    ? geoOrthographic().rotate([-camera.center[0], -camera.center[1]]).translate([cx, cy]).scale(scale).precision(.45)
    : geoEquirectangular().rotate([-camera.center[0], 0]).translate([cx, cy + camera.center[1] * radians * scale]).scale(scale).precision(.45);
  return { project, cx, cy, scale };
}

export const wrapLongitude = (longitude: number) => ((longitude + 180) % 360 + 360) % 360 - 180;

export function zoomAt(mode: Projection, camera: Camera, frame: Frame, point: [number, number], zoom: number): Camera {
  const next = { ...camera, zoom };
  const { project, cx, cy, scale } = projectionFor(mode, camera, frame);
  const x = point[0] - cx;
  const y = cy - point[1];
  const nextScale = scale * zoom / camera.zoom;
  const anchor = project.invert?.(point);
  if (!anchor?.every(Number.isFinite)) return next;

  if (mode === 'flat') {
    if (Math.abs(x) > Math.PI * Math.min(scale, nextScale) || Math.abs(anchor[1]) > 90) return next;
    return { zoom, center: [wrapLongitude(anchor[0] - x / (nextScale * radians)), Math.max(-82, Math.min(82, anchor[1] - y / (nextScale * radians)))] };
  }

  // Solve the orthographic projection for the new center with the same geographic point under the cursor.
  // Zoom about the current center when the cursor falls off the globe or the fixed north-up orientation cannot hold the point.
  if (Math.hypot(x, y) >= Math.min(scale, nextScale) * .998) return next;
  const latitude = anchor[1] * radians;
  const normalizedX = x / (nextScale * Math.cos(latitude));
  if (Math.abs(normalizedX) >= 1) return next;
  const near = Math.asin(normalizedX) / radians;
  const far = wrapLongitude(180 - near);
  const previous = anchor[0] - camera.center[0];
  const offset = Math.abs(wrapLongitude(near - previous)) < Math.abs(wrapLongitude(far - previous)) ? near : far;
  const a = Math.sin(latitude);
  const b = Math.cos(latitude) * Math.cos(offset * radians);
  const normalizedY = y / (nextScale * Math.hypot(a, b));
  if (!Number.isFinite(normalizedY) || Math.abs(normalizedY) >= 1) return next;
  const centerLatitude = wrapLongitude((Math.atan2(a, b) - Math.asin(normalizedY)) / radians);
  if (Math.abs(centerLatitude) > 82) return next;
  return { zoom, center: [wrapLongitude(anchor[0] - offset), centerLatitude] };
}

export function drawAtlas(context: Canvas, frame: Frame, mode: Projection, camera: Camera, geography: AtlasGeography,
  sites: Facility[], selected: string | null, hovered: string | null, connections: MapConnection[], focusedConnection: boolean,
  highlighted: ReadonlySet<string>, blocked: Rectangle[], moving = false, automatic = false): MarkerHit[] {
  const { width, height } = frame;
  const globe = mode === 'globe';
  const { project, cx, cy, scale } = projectionFor(mode, camera, frame);

  backdrop(context, width, height, cx, cy, scale, globe);
  const path = geoPath(project, context);
  context.save();
  context.beginPath();
  path(sphere);
  context.clip();

  const water = context.createRadialGradient(cx - scale * .4, cy - scale * .46, scale * .03, cx, cy, scale * 1.28);
  water.addColorStop(0, '#123466');
  water.addColorStop(.58, '#061127');
  water.addColorStop(1, '#010510');
  context.fillStyle = water;
  context.fillRect(0, 0, width, height);

  const terrain = context.createLinearGradient(cx - scale, cy - scale, cx + scale, cy + scale);
  terrain.addColorStop(0, globe ? '#215587' : '#51beb9');
  terrain.addColorStop(.45, globe ? '#0c254b' : '#237890');
  terrain.addColorStop(1, globe ? '#091227' : '#183762');
  context.beginPath();
  path(geography.land);
  context.fillStyle = terrain;
  context.fill();
  if (globe) nightEarth(context, camera, cx, cy, scale, width, height, moving);
  context.strokeStyle = '#71b9ff77';
  context.lineWidth = .72;
  context.stroke();

  context.beginPath();
  path(geography.borders);
  context.strokeStyle = '#d4e6df4a';
  context.lineWidth = .72;
  context.stroke();

  context.beginPath();
  path(graticule);
  context.lineWidth = .55;
  context.strokeStyle = '#82bdff20';
  context.stroke();

  if (globe) {
    const shadow = context.createRadialGradient(cx - scale * .19, cy - scale * .24, scale * .39, cx + scale * .05, cy + scale * .06, scale * 1.03);
    shadow.addColorStop(0, '#09182300');
    shadow.addColorStop(.76, '#09182322');
    shadow.addColorStop(1, '#010419a0');
    context.fillStyle = shadow;
    context.fillRect(0, 0, width, height);
  }
  if (globe) {
    const light = context.createRadialGradient(cx, cy, scale * .85, cx, cy, scale);
    light.addColorStop(0, '#005aff00');
    light.addColorStop(.85, '#337dff45');
    light.addColorStop(1, '#80dfff99');
    context.fillStyle = light;
    context.fillRect(0, 0, width, height);
  }
  context.restore();

  if (globe) {
    context.beginPath();
    context.arc(cx, cy, scale, 0, Math.PI * 2);
    const rim = context.createLinearGradient(cx - scale, cy - scale, cx + scale, cy + scale);
    rim.addColorStop(0, '#ccffff');
    rim.addColorStop(.5, '#57c9ff');
    rim.addColorStop(1, '#2159ae');
    context.strokeStyle = rim;
    context.lineWidth = 1.4;
    context.stroke();
  }
  const visible = (point: Coordinates) => !globe || geoDistance(camera.center, point) < Math.PI / 2 - .045;
  context.fillStyle = '#c1d6d8bf';
  context.font = '500 9px "IBM Plex Mono", monospace';
  context.textAlign = 'center';
  for (const { label, position } of geoLabels) {
    if (!visible(position)) continue;
    const point = project(position);
    if (!point) continue;
    const half = context.measureText(label).width / 2;
    if (point[0] < half || point[0] + half > width ||
      blocked.some(rect => overlaps([point[0] - half, point[1] - 10, half * 2, 12], rect))) continue;
    context.fillText(label, ...point);
  }

  renderConnections(context, project, connections, focusedConnection || (automatic && connections.length <= 6));
  // Keep ordinary pins and cluster hit targets while browsing an asset’s links.
  const endpoints = placeEndpoints(context, automatic ? [] : connections, project, visible, width, height, blocked, focusedConnection);
  for (const edge of connections) {
    for (const point of [edge.from, edge.to]) {
      if (!('headquarters' in point) || !visible(point.coordinates)) continue;
      const xy = project(point.coordinates);
      if (!xy) continue;
      const [x, y] = xy;
      context.fillStyle = connectionColor('context');
      context.fillRect(x - 4, y - 4, 8, 8);
      if (focusedConnection) {
        context.font = 'bold 13px "Manrope Variable", sans-serif';
        context.strokeStyle = '#050e1f';
        context.lineWidth = 4;
        context.strokeText(point.label, x, y - 14);
        context.fillText(point.label, x, y - 14);
      }
    }
  }
  const ordinary = endpoints.sites.size ? sites.filter(site => !endpoints.sites.has(site.id)) : sites;
  const hits = placeMarkers(project, visible, ordinary, selected, highlighted, width, height, camera.zoom, blocked);
  renderMarkers(context, hits, selected, hovered, highlighted, width, height, [...blocked, ...endpoints.labels, ...endpoints.hits.map(markerBounds)]);
  renderEndpoints(context, endpoints.hits);
  return [...endpoints.hits, ...hits];
}

export function hitAt(hits: MarkerHit[], x: number, y: number, minRadius = 0) {
  let nearest: MarkerHit | undefined;
  let distance = Infinity;
  for (const hit of hits) {
    if (hit.label) {
      const [bx, by, width, height] = hit.label;
      if (x >= bx && x <= bx + width && y >= by && y <= by + height) return hit;
    }
    const offset = Math.hypot(hit.x - x, hit.y - y);
    if (offset <= Math.max(hit.radius, minRadius) && offset < distance) {
      distance = offset;
      nearest = hit;
    }
  }
  return nearest;
}
