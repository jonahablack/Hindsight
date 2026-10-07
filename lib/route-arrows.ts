import { PerspectiveCamera, Triangle, Vector3 } from "three";
import { GLOBE_RADIUS } from "./globe-geometry";

interface ArrowAnchor { position: Vector3; tangent: Vector3 }
export interface RouteArrowLayout { points: Vector3[]; distances: number[]; length: number }
export const ROUTE_ARROW_FLOATS = 9; // XYZ for one triangle.
export const ROUTE_ARROW_COLORS = 12; // RGBA for one triangle.
// World distances, scaled to the Earth model rather than the viewport.
export const ROUTE_ARROW_SPEED = GLOBE_RADIUS * 0.04;
export const ROUTE_ARROW_SPACING = GLOBE_RADIUS * 0.18;
const FADE_DISTANCE = GLOBE_RADIUS * 0.02;
const MIN_ROUTE_LENGTH = GLOBE_RADIUS * 0.001;

export function routeArrowLayout(points: Vector3[]): RouteArrowLayout {
  const distances = [0];
  for (let i = 1; i < points.length; i++) distances.push(distances[i - 1] + points[i].distanceTo(points[i - 1]));
  return { points, distances, length: distances.at(-1) ?? 0 };
}

export function routeArrowCapacity(layout: RouteArrowLayout) {
  return layout.length < MIN_ROUTE_LENGTH ? 0 : Math.ceil(layout.length / ROUTE_ARROW_SPACING);
}

export function routeArrowAnchorAtDistance(layout: RouteArrowLayout, distance: number): ArrowAnchor {
  const { points, distances } = layout;
  let low = 1, high = points.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (distances[middle] < distance) low = middle + 1;
    else high = middle;
  }
  const span = distances[low] - distances[low - 1];
  const fraction = span > 0 ? Math.max(0, Math.min(1, (distance - distances[low - 1]) / span)) : 0;
  return { position: points[low - 1].clone().lerp(points[low], fraction), tangent: points[low].clone().sub(points[low - 1]).normalize() };
}

/** Travel and spacing use 3D arc length. Only the glyph's readability uses pixels. */
export function writeRouteArrows(layout: RouteArrowLayout, camera: PerspectiveCamera, height: number, selected: boolean, positions: Float32Array, offset = 0, options: { elapsedSeconds?: number; colors?: Float32Array; colorOffset?: number; capacity?: number } = {}) {
  const capacity = options.capacity ?? routeArrowCapacity(layout);
  positions.fill(0, offset, offset + capacity * ROUTE_ARROW_FLOATS);
  const colorOffset = options.colorOffset ?? 0;
  if (options.colors) for (let vertex = 0; vertex < capacity * 3; vertex++) options.colors[colorOffset + vertex * 4 + 3] = 0;
  if (!routeArrowCapacity(layout) || height <= 0) return 0;
  const animated = options.elapsedSeconds !== undefined;
  const travel = animated ? options.elapsedSeconds! * ROUTE_ARROW_SPEED : Math.min(ROUTE_ARROW_SPACING / 2, layout.length / 2);
  const phase = (travel % ROUTE_ARROW_SPACING + ROUTE_ARROW_SPACING) % ROUTE_ARROW_SPACING;
  const fadeDistance = Math.min(FADE_DISTANCE, layout.length / 4);
  const tip = new Vector3(), left = new Vector3(), right = new Vector3();
  const triangle = new Triangle(tip, left, right), origin = new Vector3(), closest = new Vector3();
  let written = 0, cursor = offset;
  for (let distance = phase; distance < layout.length && written < capacity; distance += ROUTE_ARROW_SPACING) {
    const fade = animated ? Math.max(0, Math.min(1, distance / fadeDistance, (layout.length - distance) / fadeDistance)) : 1;
    const opacity = fade * fade * (3 - 2 * fade);
    if (opacity < 0.002) continue;
    const anchor = routeArrowAnchorAtDistance(layout, distance);
    const depth = -anchor.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
    if (depth <= camera.near) continue;
    const projected = anchor.position.clone().project(camera);
    const ahead = anchor.position.clone().addScaledVector(anchor.tangent, 0.1).project(camera);
    const direction = new Vector3((ahead.x - projected.x) * camera.aspect, ahead.y - projected.y, 0);
    if (direction.lengthSq() < 1e-12) continue;
    direction.normalize();
    const sideways = new Vector3(-direction.y, direction.x, 0).applyQuaternion(camera.quaternion);
    direction.applyQuaternion(camera.quaternion);
    const length = selected ? 10 : 8, halfWidth = selected ? 3.5 : 3;
    let scale = Math.min(2 * depth * Math.tan(camera.fov * Math.PI / 360) / height, layout.length / (length * 3));
    tip.copy(anchor.position);
    // Shrink screen-facing glyphs that would intersect land near the limb,
    // while their tips remain fixed at the same physical route positions.
    for (let attempt = 0; attempt < 8; attempt++) {
      left.copy(tip).addScaledVector(direction, -length * scale).addScaledVector(sideways, halfWidth * scale);
      right.copy(tip).addScaledVector(direction, -length * scale).addScaledVector(sideways, -halfWidth * scale);
      triangle.closestPointToPoint(origin, closest);
      if (closest.length() > GLOBE_RADIUS + 0.65) break;
      scale *= 0.6;
    }
    if (closest.length() <= GLOBE_RADIUS + 0.65) continue;
    for (const point of [tip, left, right]) { point.toArray(positions, cursor); cursor += 3; }
    if (options.colors) for (let vertex = 0; vertex < 3; vertex++) options.colors[colorOffset + (written * 3 + vertex) * 4 + 3] = opacity;
    written++;
  }
  return written;
}
