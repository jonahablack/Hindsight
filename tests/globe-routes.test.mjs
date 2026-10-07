import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRoutes } from '../lib/globe-routes.ts';

const location = (latitude, longitude) => ({ latitude, longitude, label: 'Place' });
const cases = [
  { id: 'a', title: 'A', primaryLocation: location(10, 170), relatedLocations: [location(20, -170), location(20, -170), location(10, 170), location(NaN, 0), location(91, 0)] },
  { id: 'b', title: 'B', primaryLocation: location(0, 0), relatedLocations: [location(30, 40)] },
  { id: 'invalid', title: 'Invalid', primaryLocation: location(0, 181), relatedLocations: [location(30, 40)] },
];

test('selected routes omit duplicates, zero-length routes, and invalid coordinates', () => {
  const routes = buildRoutes(cases, 'a', false);
  assert.equal(routes.length, 1);
  assert.equal(routes[0].caseId, 'a');
  assert.equal(routes[0].selected, true);
  // Keep valid antimeridian crossings for the spherical route renderer.
  assert.equal(routes[0].startLng, 170);
  assert.equal(routes[0].endLng, -170);
});

test('all-routes view retains other cases and selection highlighting', () => {
  const routes = buildRoutes(cases, 'b', true);
  assert.equal(routes.length, 2);
  assert.deepEqual(routes.map((route) => [route.caseId, route.selected]), [['a', false], ['b', true]]);
});

test('clearing selection removes routes only in the selected-case view', () => {
  assert.deepEqual(buildRoutes(cases, null, false), []);
  assert.equal(buildRoutes(cases, null, true).length, 2);
});
