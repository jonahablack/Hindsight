import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Triangle, Vector3 } from 'three';
import { globeCoords, routePoints } from '../lib/globe-geometry.ts';
import { routeArrowAnchorAtDistance, routeArrowCapacity, routeArrowLayout, writeRouteArrows, ROUTE_ARROW_FLOATS, ROUTE_ARROW_COLORS, ROUTE_ARROW_SPEED, ROUTE_ARROW_SPACING } from '../lib/route-arrows.ts';

const route = (startLat, startLng, endLat, endLng) => ({ startLat, startLng, endLat, endLng });
const cameraAt = (lat, lng, altitude, aspect = 800 / 520) => {
  const camera = new PerspectiveCamera(50, aspect, 0.1, 2000);
  camera.position.copy(globeCoords(lat, lng, altitude));
  camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  return camera;
};
const screen = (point, camera) => {
  const p = point.clone().project(camera);
  return new Vector3(p.x * 400, p.y * 260, 0);
};
const frame = (layout, camera, elapsedSeconds, height = 520) => {
  const capacity = routeArrowCapacity(layout);
  const positions = new Float32Array(capacity * ROUTE_ARROW_FLOATS);
  const colors = new Float32Array(capacity * ROUTE_ARROW_COLORS);
  const count = writeRouteArrows(layout, camera, height, true, positions, 0, { elapsedSeconds, colors });
  return { count, positions, colors, tip: new Vector3().fromArray(positions), alpha: colors[3] };
};
// Measure each rendered tip independently along the route's sampled segments.
const distanceAlongRoute = (layout, point) => {
  let nearest = Infinity, distance = 0;
  for (let i = 1; i < layout.points.length; i++) {
    const a = layout.points[i - 1], delta = layout.points[i].clone().sub(a);
    const fraction = Math.max(0, Math.min(1, point.clone().sub(a).dot(delta) / delta.lengthSq()));
    const error = a.clone().addScaledVector(delta, fraction).distanceToSquared(point);
    if (error < nearest) { nearest = error; distance = layout.distances[i - 1] + delta.length() * fraction; }
  }
  assert.ok(nearest < 1e-8);
  return distance;
};

test('heads face their destination and stay above land on reversed, date-line and polar routes', () => {
  for (const [data, camera] of [
    [route(0, -60, 0, 60), cameraAt(0, 0, 2.4)],
    [route(0, 60, 0, -60), cameraAt(0, 0, 2.4)],
    [route(12, 160, 12, -160), cameraAt(12, 180, 1.4)],
    [route(60, -50, 89, 50), cameraAt(75, 0, 1.4)],
  ]) {
    const layout = routeArrowLayout(routePoints(data));
    const { count, positions } = frame(layout, camera);
    assert.ok(count > 0);
    for (let i = 0; i < count; i++) {
      const tip = new Vector3().fromArray(positions, i * 9);
      const left = new Vector3().fromArray(positions, i * 9 + 3);
      const right = new Vector3().fromArray(positions, i * 9 + 6);
      const anchor = routeArrowAnchorAtDistance(layout, distanceAlongRoute(layout, tip));
      const forward = screen(anchor.position.clone().addScaledVector(anchor.tangent, 0.1), camera).sub(screen(anchor.position, camera));
      const heading = screen(tip, camera).sub(screen(left, camera).add(screen(right, camera)).multiplyScalar(0.5));
      assert.ok(heading.normalize().dot(forward.normalize()) > 0.999);
      assert.ok(new Triangle(tip, left, right).closestPointToPoint(new Vector3(), new Vector3()).length() > 100.64);
    }
  }
});

test('different route lengths have the same physical speed and spacing', () => {
  const camera = cameraAt(0, 0, 2.4);
  for (const degrees of [12, 30, 60]) {
    const layout = routeArrowLayout(routePoints(route(0, -degrees, 0, degrees)));
    const earlier = frame(layout, camera, 1), later = frame(layout, camera, 2);
    assert.ok(earlier.count && later.count);
    assert.ok(Math.abs(distanceAlongRoute(layout, later.tip) - distanceAlongRoute(layout, earlier.tip) - ROUTE_ARROW_SPEED) < 1e-4);
    for (let i = 1; i < earlier.count; i++) {
      const a = new Vector3().fromArray(earlier.positions, (i - 1) * 9);
      const b = new Vector3().fromArray(earlier.positions, i * 9);
      assert.ok(Math.abs(distanceAlongRoute(layout, b) - distanceAlongRoute(layout, a) - ROUTE_ARROW_SPACING) < 1e-4);
    }
  }
  const short = frame(routeArrowLayout(routePoints(route(0, -12, 0, 12))), camera);
  const long = frame(routeArrowLayout(routePoints(route(0, -60, 0, 60))), camera);
  assert.ok(long.count > 3 && long.count > short.count);
});

test('zoom and viewport changes preserve physical arrow count, positions and fade timing', () => {
  const layout = routeArrowLayout(routePoints(route(0, -30, 0, 30)));
  const reference = frame(layout, cameraAt(0, 0, 2.4), 1);
  const capacity = routeArrowCapacity(layout);
  for (const [altitude, width, height] of [[0.6, 800, 520], [1.4, 800, 520], [4, 800, 520], [2.4, 400, 360], [2.4, 1200, 600]]) {
    const result = frame(layout, cameraAt(0, 0, altitude, width / height), 1, height);
    assert.equal(routeArrowCapacity(layout), capacity);
    assert.equal(result.count, reference.count);
    assert.deepEqual(result.colors, reference.colors);
    for (let i = 0; i < result.count; i++) {
      assert.deepEqual(Array.from(result.positions.slice(i * 9, i * 9 + 3)), Array.from(reference.positions.slice(i * 9, i * 9 + 3)), 'Tips stay anchored to the same world coordinates');
    }
  }
});

test('arrows spawn at a fixed interval and fade at fixed physical distances from endpoints', () => {
  const camera = cameraAt(0, 0, 2.4);
  const layout = routeArrowLayout(routePoints(route(0, -4, 0, 4)));
  assert.equal(frame(layout, camera, 0).count, 0);
  const born = frame(layout, camera, 1 / ROUTE_ARROW_SPEED);
  assert.equal(born.count, 1);
  assert.ok(Math.abs(born.alpha - 0.5) < 1e-6);
  const arriving = frame(layout, camera, (layout.length - 1) / ROUTE_ARROW_SPEED);
  assert.ok(Math.abs(arriving.alpha - 0.5) < 1e-6);
  assert.equal(frame(layout, camera, (layout.length + 1) / ROUTE_ARROW_SPEED).count, 0);
  const replacement = frame(layout, camera, (ROUTE_ARROW_SPACING + 1) / ROUTE_ARROW_SPEED);
  assert.ok(replacement.tip.distanceTo(born.tip) < 1e-5);
  assert.ok(Math.abs(replacement.alpha - born.alpha) < 1e-6);
});

test('close views keep finite, bounded geometry without changing the physical route layout', () => {
  const layout = routeArrowLayout(routePoints(route(0, -90, 0, 90)));
  const capacity = routeArrowCapacity(layout), distances = layout.distances;
  for (const altitude of [0.1, 0.2, 1.4, 4]) {
    const result = frame(layout, cameraAt(0, 0, altitude), 1);
    assert.ok(result.positions.every(Number.isFinite));
    assert.equal(result.positions.length, capacity * ROUTE_ARROW_FLOATS);
    assert.equal(layout.distances, distances);
  }
});

test('tiny routes omit heads and batched updates only touch their assigned buffer slot', () => {
  const camera = cameraAt(0, 0, 2.4);
  const positions = new Float32Array(9 * 3).fill(99);
  for (const data of [route(0, 0, 0, 0), route(0, 0, 0, 0.001)]) {
    assert.equal(writeRouteArrows(routeArrowLayout(routePoints(data)), camera, 520, false, positions, 9, { capacity: 1 }), 0);
    assert.ok(positions.slice(9, 18).every((n) => n === 0));
  }
  assert.ok(positions.slice(0, 9).every((n) => n === 99));
  assert.ok(positions.slice(18).every((n) => n === 99));
});
