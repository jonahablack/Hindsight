import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { historicalSnapshot, historicalSnapshots } from '../lib/historical-map.ts';
import { buildHistoricalGeometry } from '../lib/land-geometry.mjs';
import { placeCountryLabels } from '../lib/country-labels.ts';
import { globeCoords } from '../lib/globe-geometry.ts';
import { PerspectiveCamera } from 'three';
import { Triangle, Vector3 } from 'three';

test('snapshot selection uses the latest past year, including BCE and dataset limits', () => {
  assert.equal(historicalSnapshots.length, 54);
  assert.equal(historicalSnapshot(1800).year, 1800);
  assert.equal(historicalSnapshot(1807).year, 1800);
  assert.equal(historicalSnapshot(1815).year, 1815);
  assert.equal(historicalSnapshot(-250).year, -300);
  assert.equal(historicalSnapshot(0).year, -1);
  assert.equal(historicalSnapshot(2026).year, 2010);
  assert.equal(historicalSnapshot(-200000), null);
  assert.equal(historicalSnapshot(null), null);
  assert.equal(historicalSnapshot(NaN), null);
});

test('all bundled snapshots contain valid geometry and unique historical label anchors', () => {
  for (const snapshot of historicalSnapshots) {
    const data = JSON.parse(readFileSync(new URL(`../public/data/historical/${snapshot.filename}`, import.meta.url)));
    assert.equal(data.type, 'FeatureCollection');
    assert.ok(data.features.length);
    assert.ok(data.labels.length);
    assert.equal(new Set(data.labels.map((label) => label.name)).size, data.labels.length);
    for (const label of data.labels) {
      assert.ok(label.name.trim());
      assert.ok(label.lat >= -90 && label.lat <= 90);
      assert.ok(label.lng >= -180 && label.lng <= 180);
      assert.ok(label.area > 0);
    }
    for (const feature of data.features) {
      assert.ok(['Polygon', 'MultiPolygon'].includes(feature.geometry.type));
      const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
      for (const polygon of polygons) for (const ring of polygon) {
        assert.ok(ring.length >= 4);
        assert.deepEqual(ring[0], ring.at(-1));
        for (const [lng, lat] of ring) assert.ok(Number.isFinite(lng) && Number.isFinite(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90);
      }
    }
  }
  const map1800 = JSON.parse(readFileSync(new URL('../public/data/historical/world_1800.geojson', import.meta.url)));
  assert.ok(map1800.labels.some((label) => label.name === 'Ottoman Empire'));
});

test('borders deduplicate shared edges, distinguish approximate boundaries, and stay above land across the date line', () => {
  const makeFeature = (coordinates, precision = 3) => ({ type: 'Feature', properties: { BORDERPRECISION: precision }, geometry: { type: 'Polygon', coordinates: [coordinates] } });
  const ring = [[179, 0], [-179, 0], [-179, 1], [179, 1], [179, 0]];
  const one = buildHistoricalGeometry({ features: [makeFeature(ring)] });
  const shared = buildHistoricalGeometry({ features: [makeFeature(ring), makeFeature([...ring].reverse())] });
  assert.deepEqual(shared.precise, one.precise);
  assert.ok(one.precise.length < 200, 'Date-line edges must take the short arc');
  const uncertain = buildHistoricalGeometry({ features: [makeFeature(ring), makeFeature(ring, 1)] });
  assert.equal(uncertain.precise.length, 0);
  assert.deepEqual(uncertain.approximate, one.precise);
  for (let i = 0; i < one.precise.length; i += 6) {
    const a = one.precise.slice(i, i + 3), b = one.precise.slice(i + 3, i + 6);
    assert.ok(a[2] < -100 && b[2] < -100);
    assert.ok(Math.hypot(...a.map((value, j) => (value + b[j]) / 2)) > 100.4);
  }
});

test('labels hide behind the globe, avoid collisions and markers, and reveal small regions on zoom', () => {
  const camera = new PerspectiveCamera(50, 800 / 520, 0.1, 2000);
  const globe = { camera: () => camera, getGlobeRadius: () => 100, getCoords: globeCoords, getScreenCoords: (...args) => {
    const point = globeCoords(...args).project(camera);
    return { x: (point.x + 1) * 400, y: (1 - point.y) * 260 };
  } };
  camera.position.set(0, 0, 340); camera.lookAt(0, 0, 0);
  const labels = [{ name: 'Large', lat: 0, lng: 0, area: 1000 }, { name: 'Overlap', lat: 0, lng: 1, area: 500 }, { name: 'Back', lat: 0, lng: 180, area: 1000 }, { name: 'Small', lat: 0, lng: 18, area: 8 }];
  assert.deepEqual(placeCountryLabels(globe, labels, 800, 520).map((p) => p.label.name), ['Large']);
  assert.equal(placeCountryLabels(globe, [labels[0]], 800, 520, [{ left: 380, right: 420, top: 240, bottom: 280 }]).length, 0);
  camera.position.copy(globeCoords(0, 18, 0.3)); camera.lookAt(0, 0, 0);
  assert.equal(placeCountryLabels(globe, [labels[3]], 800, 520)[0].label.name, 'Small');
});

test('1800 coastlines and borders follow the actual filled mesh, retaining fine islands', () => {
  const map = JSON.parse(readFileSync(new URL('../public/data/historical/world_1800.geojson', import.meta.url)));
  const mesh = buildHistoricalGeometry(map);
  const key = (point) => {
    const radius = Math.hypot(...point);
    return point.map((value) => (value / radius).toFixed(7)).join(',');
  };
  const edges = new Set();
  const triangle = new Triangle(), normal = new Vector3(), center = new Vector3();
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const points = mesh.indices.slice(i, i + 3).map((id) => mesh.positions.slice(id * 3, id * 3 + 3));
    const keys = points.map(key);
    for (let j = 0; j < 3; j++) edges.add([keys[j], keys[(j + 1) % 3]].sort().join('|'));
    triangle.a.fromArray(points[0]); triangle.b.fromArray(points[1]); triangle.c.fromArray(points[2]);
    assert.ok(triangle.getNormal(normal).dot(triangle.getMidpoint(center)) > 0);
  }
  for (const outline of [mesh.precise, mesh.approximate]) {
    for (let i = 0; i < outline.length; i += 6) {
      const a = key(outline.slice(i, i + 3)), b = key(outline.slice(i + 3, i + 6));
      assert.ok(edges.has([a, b].sort().join('|')), 'Every coastline and border must follow an edge of its filled polygon');
    }
  }
  // The fine source contains many islands absent from the old coarse land.
  const vertexKeys = new Set();
  for (let i = 0; i < mesh.positions.length; i += 3) vertexKeys.add(key(mesh.positions.slice(i, i + 3)));
  let islandVertices = 0;
  for (const feature of map.features) for (const polygon of feature.geometry.coordinates) {
    for (const [lng, lat] of polygon[0]) {
      if (lng > 23 && lng < 28 && lat > 35 && lat < 39 && vertexKeys.has(key(globeCoords(lat, lng, 0.006).toArray()))) islandVertices++;
    }
  }
  assert.ok(islandVertices > 100, 'Fine Aegean coastline vertices must remain in the land fill');
});

test('mixed source winding renders islands and holes without filling their complements', () => {
  const outer = [[20, 10], [24, 10], [24, 14], [20, 14], [20, 10]];
  const hole = [[21, 11], [23, 11], [23, 13], [21, 13], [21, 11]];
  const makeMap = (rings) => ({ features: [{ properties: { BORDERPRECISION: 3 }, geometry: { type: 'Polygon', coordinates: rings } }] });
  const a = buildHistoricalGeometry(makeMap([outer, hole]));
  const b = buildHistoricalGeometry(makeMap([[...outer].reverse(), [...hole].reverse()]));
  assert.equal(a.indices.length, b.indices.length);
  assert.ok(a.indices.length > 0);
  for (const mesh of [a, b]) for (let i = 0; i < mesh.positions.length; i += 3) {
    const point = new Vector3().fromArray(mesh.positions, i);
    const lat = Math.asin(point.y / point.length()) * 180 / Math.PI;
    const lng = Math.atan2(point.x, point.z) * 180 / Math.PI;
    assert.ok(lat >= 10 - 1e-8 && lat <= 14 + 1e-8 && lng >= 20 - 1e-8 && lng <= 24 + 1e-8);
  }
});
