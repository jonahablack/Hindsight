import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { GLOBE_RADIUS, ROUTE_ALTITUDE, globeCoords, routePoints, graticulePositions } from '../lib/globe-geometry.ts';

const route = (startLat, startLng, endLat, endLng) => ({ startLat, startLng, endLat, endLng, caseId: 'test', caseTitle: 'Test', selected: false });
const close = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);
const closestSegmentRadius = (a, b) => {
  const delta = b.clone().sub(a);
  const t = delta.lengthSq() ? Math.max(0, Math.min(1, -a.dot(delta) / delta.lengthSq())) : 0;
  return a.clone().addScaledVector(delta, t).length();
};

test('coordinates use the land mesh orientation and radius-relative altitude', () => {
  assert.ok(globeCoords(0, 0).distanceTo(new Vector3(0, 0, 100)) < 1e-9);
  assert.ok(globeCoords(0, 90).distanceTo(new Vector3(100, 0, 0)) < 1e-9);
  assert.ok(globeCoords(90, -72).distanceTo(new Vector3(0, 100, 0)) < 1e-9);
  close(globeCoords(-27, 140, ROUTE_ALTITUDE).length(), GLOBE_RADIUS * (1 + ROUTE_ALTITUDE));
});

test('routes preserve their geographic endpoints and automatic arch altitude', () => {
  const data = route(0, 0, 0, 90);
  const points = routePoints(data);
  assert.equal(points.length, 49);
  assert.ok(points[0].distanceTo(globeCoords(0, 0, ROUTE_ALTITUDE)) < 1e-9);
  assert.ok(points.at(-1).distanceTo(globeCoords(0, 90, ROUTE_ALTITUDE)) < 1e-9);
  close(points[24].length(), 100 * (1 + ROUTE_ALTITUDE + Math.PI / 2 / 2 * 0.12));
  close(points[24].clone().normalize().angleTo(globeCoords(0, 45).normalize()), 0, 1e-7);
});

test('date-line routes take the short great-circle path', () => {
  const points = routePoints(route(12, 179, 12, -179));
  assert.ok(points.every(point => point.z < -98));
  const distance = points.slice(1).reduce((sum, point, i) => sum + point.angleTo(points[i]), 0);
  close(distance, points[0].angleTo(points.at(-1)), 1e-7);
});

test('coincident, polar, nearly antipodal and exact antipodal routes stay finite and clear land', () => {
  const routes = [route(0, 0, 0, 0), route(90, 30, 90, -150), route(90, 0, -90, 0),
    route(0, 0, 0, 180), route(30, 45, -30, -135), route(0, 0, 0.000001, 179.999999),
    route(40, -75, -33, 151), route(12, 179, 12, -179)];
  for (const data of routes) {
    const points = routePoints(data, 1);
    assert.ok(points.every(point => point.toArray().every(Number.isFinite)));
    assert.ok(points[0].distanceTo(globeCoords(data.startLat, data.startLng, ROUTE_ALTITUDE)) < 1e-8);
    assert.ok(points.at(-1).distanceTo(globeCoords(data.endLat, data.endLng, ROUTE_ALTITUDE)) < 1e-8);
    for (let i = 1; i < points.length; i++) assert.ok(closestSegmentRadius(points[i - 1], points[i]) > 100.615);
  }
});

test('antipodal interpolation is deterministic and follows a half-circle', () => {
  const first = routePoints(route(0, 0, 0, 180));
  assert.deepEqual(first, routePoints(route(0, 0, 0, 180)));
  const distance = first.slice(1).reduce((sum, point, i) => sum + point.angleTo(first[i]), 0);
  close(distance, Math.PI, 1e-7);
  assert.ok(first[Math.floor(first.length / 2)].length() > 118);
});

test('graticules contain independent one-degree segments at radius 100.1', () => {
  const positions = graticulePositions();
  assert.equal(positions.length, (17 * 360 + 36 * 180) * 6);
  for (let i = 0; i < positions.length; i += 6) {
    const a = new Vector3().fromArray(positions, i), b = new Vector3().fromArray(positions, i + 3);
    close(a.length(), 100.1);
    close(b.length(), 100.1);
    assert.ok(a.angleTo(b) <= Math.PI / 180 + 1e-10);
    assert.ok(closestSegmentRadius(a, b) > 100);
  }
});
