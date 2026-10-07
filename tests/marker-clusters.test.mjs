import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clusterMarkers, clusterCases, getClusterTier, isFrontFacing } from '../lib/marker-clusters.ts';

const point = (caseId, lat, lng, isPrimary = true) => ({ caseId, caseTitle: caseId, lat, lng, label: 'Place', isPrimary });
const points = [point('a', 0, 0), point('b', 0, 0), point('c', 0, 0.01), point('d', 0, 2), point('e', 0, 6)];

test('four geographic tiers progressively split groups', () => {
  assert.deepEqual([3, 2, 1, 0].map((tier) => clusterMarkers(points, tier).length), [1, 2, 3, 4]);
  for (let tier = 2; tier >= 0; tier--) {
    const parents = clusterMarkers(points, tier + 1);
    for (const child of clusterMarkers(points, tier)) {
      assert.ok(parents.some((parent) => child.points.every((p) => parent.points.some((member) => member.caseId === p.caseId))));
    }
  }
});

test('closest tier only merges exact overlaps, including the date line and poles', () => {
  assert.equal(clusterMarkers([point('a', 0, 0), point('b', 0, 0.000001)], 0).length, 2);
  assert.equal(clusterMarkers([point('a', 0, 180), point('b', 0, -180)], 0).length, 1);
  assert.equal(clusterMarkers([point('a', 90, 30), point('b', 90, -90)], 0).length, 1);
});

test('tier membership ignores screen movement and input order', () => {
  const moved = points.map((p, i) => ({ ...p, x: i * 800, y: i * 100 }));
  assert.deepEqual(clusterMarkers(moved, 2).map((c) => c.key), clusterMarkers(points, 2).map((c) => c.key));
  assert.deepEqual(clusterMarkers([...points].reverse(), 2), clusterMarkers(points, 2));
});

test('zoom thresholds have a buffer to avoid switching back and forth', () => {
  assert.deepEqual([0.2, 0.6, 1.3, 2.4].map((altitude) => getClusterTier(altitude)), [0, 1, 2, 3]);
  assert.equal(getClusterTier(1.79, 3), 3);
  assert.equal(getClusterTier(1.81, 2), 2);
  assert.equal(getClusterTier(1.6, 3), 2);
  assert.equal(getClusterTier(2, 2), 3);
});

test('a cluster lists each case once, preferring its origin label', () => {
  const related = { ...point('a', 0, 0, false), label: 'Related place' };
  const origin = { ...point('a', 0, 0), label: 'Origin' };
  const [cluster] = clusterMarkers([related, origin, point('b', 0, 0)], 0);
  assert.equal(clusterCases(cluster).length, 2);
  assert.equal(clusterCases(cluster)[0].label, 'Origin');
});

test('occluded and horizon markers cannot receive clicks', () => {
  const camera = { x: 0, y: 0, z: 340 };
  assert.equal(isFrontFacing({ x: 0, y: 0, z: 101 }, camera, 100), true);
  assert.equal(isFrontFacing({ x: 0, y: 0, z: -101 }, camera, 100), false);
  assert.equal(isFrontFacing({ x: 101, y: 0, z: 0 }, camera, 100), false);
});
