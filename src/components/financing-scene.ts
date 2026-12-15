import { financingAmount } from '../data/financing-network';
import type { FinancingEdge, FinancingNode, RelationshipKind } from '../data/financing-network';

export type Point = { x: number; y: number };
export type Bounds = { left: number; right: number; top: number; bottom: number };
type Vertex = Point & { radius: number };
export type Camera = { zoom: number; pan: Point };
export const homeCamera: Camera = { zoom: 1, pan: { x: 0, y: 0 } };
export const minZoom = .72;
export const maxZoom = 3;
const tau = Math.PI * 2;

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function quadratic(start: Point, control: Point, end: Point, t: number) {
  return {
    x: (1 - t) ** 2 * start.x + 2 * t * (1 - t) * control.x + t * t * end.x,
    y: (1 - t) ** 2 * start.y + 2 * t * (1 - t) * control.y + t * t * end.y,
  };
}

function ring(nodes: FinancingNode[], orbit: number, radius: number, phase = 0) {
  return nodes.map((node, i) => {
    const angle = tau * i / nodes.length - Math.PI / 2 + phase;
    return [node.id, { x: orbit * Math.cos(angle), y: orbit * Math.sin(angle), radius }] as const;
  });
}

export function layoutFinancingScene(nodes: FinancingNode[], edges: FinancingEdge[]) {
  const degree = new Map<string, number>();
  for (const edge of edges) {
    degree.set(edge.from, (degree.get(edge.from) ?? 0) + 1);
    if (edge.from !== edge.to) degree.set(edge.to, (degree.get(edge.to) ?? 0) + 1);
  }
  const ordered = [...nodes].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) || a.name.localeCompare(b.name));
  const count = nodes.length;
  const core = new Set<string>();
  let positions: Map<string, Vertex>;
  if (count < 3) {
    positions = new Map(ordered.map((node, i) => [node.id, { x: count === 1 ? 0 : (i ? .57 : -.57), y: 0, radius: .19 }]));
  } else if (count > 18) {
    const inner = Math.min(12, Math.ceil(count * .33));
    const hubs = ordered.slice(0, inner);
    for (const node of hubs) core.add(node.id);
    positions = new Map([...ring(hubs, .52, .094), ...ring(ordered.slice(inner), .91, .084, .058)]);
  } else {
    positions = new Map(ring(ordered, count < 6 ? .63 : .79, count < 6 ? .148 : count < 12 ? .098 : .068, count < 6 ? .13 : 0));
  }

  const pairs = new Map<string, FinancingEdge[]>();
  for (const edge of edges) {
    const key = [edge.from, edge.to].sort().join('~');
    const group = pairs.get(key) ?? [];
    group.push(edge);
    pairs.set(key, group);
  }

  const curves = [...pairs.values()].flatMap(group => group.map((edge, i) => {
    const from = positions.get(edge.from)!;
    const to = positions.get(edge.to)!;
    const offset = .055 + (i - (group.length - 1) / 2) * (count <= 4 ? .24 : .135);
    const dx = to.x - from.x, dy = to.y - from.y;
    const distance = Math.hypot(dx, dy) || 1;
    const sign = edge.from < edge.to ? 1 : -1;
    const control = {
      x: (from.x + to.x) / 2 - dy * offset * sign / distance,
      y: (from.y + to.y) / 2 + dx * offset * sign / distance,
    };
    const loop = .14 + i * .05;
    const points = Array.from({ length: 65 }, (_, step) => {
      const t = step / 64;
      if (edge.from === edge.to) return { x: from.x + loop * Math.sin(t * tau), y: from.y - loop * (1 - Math.cos(t * tau)) };
      return quadratic(from, control, to, t);
    });
    return { edge, points };
  }));
  return { positions, curves, core };
}

function trim(points: Point[], from: Vertex, to: Vertex) {
  function cut(chain: Point[], node: Vertex, gap: number) {
    const outside = (point: Point) => Math.hypot(point.x - node.x, point.y - node.y) >= node.radius + gap;
    const i = chain.findIndex(outside);
    if (i === -1) return [];
    if (i === 0) return chain;
    let low = 0, high = 1;
    const a = chain[i - 1], b = chain[i];
    for (let step = 0; step < 9; step++) {
      const t = (low + high) / 2;
      if (outside({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) })) high = t;
      else low = t;
    }
    return [{ x: a.x + high * (b.x - a.x), y: a.y + high * (b.y - a.y) }, ...chain.slice(i)];
  }
  return cut(cut(points, from, 2).reverse(), to, 4).reverse();
}

export function projectFinancingScene(scene: ReturnType<typeof layoutFinancingScene>, size: Point, camera: Camera) {
  const compact = size.x < 620;
  const field = Math.min(size.x - (compact ? 24 : 70), size.y - (compact ? 102 : 34)) * .5 * camera.zoom;
  const center = { x: size.x * .5 + camera.pan.x, y: size.y * .5 + camera.pan.y };
  const mapPoint = ({ x, y }: Point) => ({ x: center.x + x * field, y: center.y + y * field });
  const vertices = new Map([...scene.positions].map(([id, p]) => [id, {
    ...mapPoint(p), radius: Math.max(6, p.radius * field),
  }]));
  const routes = scene.curves.flatMap(({ edge, points }) => {
    const chain = trim(points.map(mapPoint), vertices.get(edge.from)!, vertices.get(edge.to)!);
    return chain.length > 1 ? [{ edge, points: chain }] : [];
  });
  return { vertices, routes, field, center, compact };
}

export type ProjectedScene = ReturnType<typeof projectFinancingScene>;
type Route = ProjectedScene['routes'][number];
function edgeAnnotation(edge: FinancingEdge) {
  if (edge.records.length !== 1) return { recordId: '', amount: edge.records.length + ' records', description: '' };
  const [record] = edge.records;
  const amount = financingAmount(record);
  return {
    recordId: record.id,
    amount: amount.replace(/^([$€][\d.,]+) billion$/, '$1B').replace(/^([$€][\d.,]+) million$/, '$1M'),
    description: amount + ' · ' + record.status,
  };
}
type Annotation = ReturnType<typeof edgeAnnotation>;
export type PlacedAnnotation = Annotation & { edge: FinancingEdge; position: Point; anchorPoint: Point; box: Bounds };

const overlaps = (a: Bounds, b: Bounds) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const bounds = (point: Point, width: number, height: number) => ({
  left: point.x - width * .5, right: point.x + width * .5, top: point.y - height * .5, bottom: point.y + height * .5,
});
const fit = (box: Bounds, size: Point) => box.left >= 3 && box.right <= size.x - 3 && box.top >= 3 && box.bottom <= size.y - 3;

export function placeFinancingAnnotations(
  scene: ProjectedScene, size: Point, routes: Route[], overlay?: Bounds,
) {
  const occupied = overlay ? [overlay] : [];
  const nodes = [...scene.vertices.values()].map(point => bounds(point, point.radius * 2 + 8, point.radius * 2 + 8));
  const list: PlacedAnnotation[] = [];
  for (const { edge, points } of routes) {
    const annotation = edgeAnnotation(edge);
    const width = annotation.amount.length * (scene.compact ? 5.7 : 7.6) + 16;
    const offsets = scene.compact ? [0, 18, -18, 27, -27, 39, -39, 52, -52] : [0, 18, -18, 28, -28, 43, -43, 58, -58, 69, -69];
    const trials = offsets.flatMap(offset => [0, .08, -.08, .17, -.17, .26, -.26].map(delta => ({ offset, delta })));
    for (const { offset, delta } of trials) {
      const at = Math.round((points.length - 1) * clamp(.5 + delta, .11, .89));
      const anchorPoint = points[at];
      const a = points[Math.max(0, at - 1)], b = points[Math.min(points.length - 1, at + 1)];
      const dx = b.x - a.x, dy = b.y - a.y;
      const length = Math.hypot(dx, dy) || 1;
      const position = { x: anchorPoint.x - offset * dy / length, y: anchorPoint.y + offset * dx / length };
      const box = bounds(position, width + 5, 31);
      if (!fit(box, size) || occupied.some(other => overlaps(other, box)) || nodes.some(other => overlaps(other, box))) continue;
      occupied.push(box);
      list.push({ ...annotation, edge, position, anchorPoint, box });
      break;
    }
  }
  return list;
}

export function placePeripheralLabels(
  scene: ProjectedScene, size: Point, labels: { id: string; text: string }[], overlay: Bounds | undefined, annotations: PlacedAnnotation[],
) {
  const occupied = overlay ? [overlay] : [];
  for (const item of annotations) occupied.push(item.box);
  const bubbles = [...scene.vertices].map(([id, point]) => ({ id, ...bounds(point, point.radius * 2 + 4, point.radius * 2 + 4) }));
  const placements = new Map<string, string>();
  for (const { id, text } of labels) {
    const point = scene.vertices.get(id)!;
    const width = Math.max(27, text.length * (scene.compact ? 5.8 : 6.5) + 8);
    const gap = point.radius + 5;
    const choices = [
      { side: 'bottom', x: point.x, y: point.y + gap + 8 },
      { side: 'top', x: point.x, y: point.y - gap - 8 },
      { side: 'right', x: point.x + gap + width / 2, y: point.y },
      { side: 'left', x: point.x - gap - width / 2, y: point.y },
    ];
    for (const choice of choices) {
      const box = bounds(choice, width, 17);
      if (!fit(box, size) || occupied.some(other => overlaps(other, box)) || bubbles.some(other => other.id !== id && overlaps(other, box))) continue;
      occupied.push(box);
      placements.set(id, choice.side);
      break;
    }
  }
  return placements;
}

const dashes: Record<RelationshipKind, number[]> = { equity: [], services: [7, 4], credit: [2, 4.5], supply: [7, 4, 2, 4] };

export function drawFinancingScene(
  ctx: CanvasRenderingContext2D, size: Point, scene: ProjectedScene, colors: Record<RelationshipKind, string>,
  isActive: (edge: FinancingEdge) => boolean, focused: boolean, hovered: string, annotations: PlacedAnnotation[],
) {
  ctx.clearRect(0, 0, size.x, size.y);
  const { center, field } = scene;
  const ground = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, field);
  ground.addColorStop(0, '#20353c');
  ground.addColorStop(1, '#162832');
  ctx.beginPath();
  ctx.arc(center.x, center.y, field, 0, tau);
  ctx.fillStyle = ground;
  ctx.fill();
  ctx.strokeStyle = '#3e5661';
  ctx.lineWidth = 1;
  ctx.stroke();

  const priority = (edge: FinancingEdge) => edge.id === hovered ? 2 : Number(isActive(edge));
  const ordered = [...scene.routes].sort((a, b) => priority(a.edge) - priority(b.edge));
  for (const { edge, points } of ordered) {
    const active = priority(edge) > 0;
    const opacity = active ? 1 : focused ? .12 : scene.routes.length > 25 ? .43 : .72;
    const color = colors[edge.kind];
    ctx.lineWidth = active ? 2.3 : 1.2;
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.setLineDash(dashes[edge.kind]);
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const tip = points.at(-1)!;
    const tail = points.at(-2)!;
    const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
    const length = active ? 9 : scene.compact ? 6 : 8;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x - length * Math.cos(angle - .40), tip.y - length * Math.sin(angle - .40));
    ctx.lineTo(tip.x - length * Math.cos(angle + .40), tip.y - length * Math.sin(angle + .40));
    ctx.closePath();
    ctx.fill();
  }
  for (const { edge, position, anchorPoint } of annotations) {
    if (position.x === anchorPoint.x && position.y === anchorPoint.y) continue;
    ctx.globalAlpha = priority(edge) ? .95 : .65;
    ctx.strokeStyle = colors[edge.kind];
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(position.x, position.y);
    ctx.lineTo(anchorPoint.x, anchorPoint.y);
    ctx.stroke();
    ctx.fillStyle = colors[edge.kind];
    ctx.beginPath();
    ctx.arc(anchorPoint.x, anchorPoint.y, 2, 0, tau);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function findFinancingRoute(projected: ProjectedScene, point: Point, isActive: (edge: FinancingEdge) => boolean) {
  let best: FinancingEdge | undefined;
  let distance = 7;
  for (const route of projected.routes) {
    const penalty = isActive(route.edge) ? -1.7 : 0;
    for (let i = 1; i < route.points.length; i++) {
      const a = route.points[i - 1], b = route.points[i];
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const next = Math.hypot(point.x - (a.x + dx * t), point.y - (a.y + dy * t)) + penalty;
      if (next >= distance) continue;
      best = route.edge;
      distance = next;
    }
  }
  return best;
}
