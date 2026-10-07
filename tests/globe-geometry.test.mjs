import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { Triangle, Vector3 } from 'three';
import { buildLandGeometry, createLandObject } from '../lib/land-geometry.mjs';

const topology = JSON.parse(readFileSync(new URL('../public/data/land-110m.json', import.meta.url)));
const land = feature(topology, topology.objects.land);
const mesh = buildLandGeometry(land);

test('triangulation covers the complete clipped land area, including coastal concavities', () => {
  assert.ok(mesh.planarArea > 20000);
  assert.ok(Math.abs(mesh.planarArea - mesh.triangleArea) < 1e-7);
});

test('land faces point outward and stay above the ocean sphere', () => {
  const triangle = new Triangle(), origin = new Vector3(), closest = new Vector3();
  const normal = new Vector3(), center = new Vector3();
  let minimumRadius = Infinity;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    triangle.a.fromArray(mesh.positions, mesh.indices[i] * 3);
    triangle.b.fromArray(mesh.positions, mesh.indices[i + 1] * 3);
    triangle.c.fromArray(mesh.positions, mesh.indices[i + 2] * 3);
    triangle.getNormal(normal); triangle.getMidpoint(center);
    assert.ok(normal.dot(center) > 0);
    triangle.closestPointToPoint(origin, closest);
    minimumRadius = Math.min(minimumRadius, closest.length());
  }
  assert.ok(minimumRadius > 100.4);
});

test('land uses two drawable objects regardless of island count', () => {
  const object = createLandObject(land);
  assert.equal(object.children.length, 2);
  assert.ok(object.children[0].geometry.index.count > 0);
  assert.ok(object.children[1].geometry.attributes.position.count > 0);
  object.children.forEach((child) => { child.geometry.dispose(); child.material.dispose(); });
});

test('every outline segment follows an edge of the filled mesh', () => {
  const directionKey = (point) => {
    const radius = Math.hypot(...point);
    return point.map((value) => (value / radius).toFixed(7)).join(',');
  };
  const edgeKey = (a, b) => [a, b].sort().join('|');
  const edges = new Set();
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const points = mesh.indices.slice(i, i + 3).map((id) => directionKey(mesh.positions.slice(id * 3, id * 3 + 3)));
    for (let j = 0; j < 3; j++) edges.add(edgeKey(points[j], points[(j + 1) % 3]));
  }
  for (let i = 0; i < mesh.outlinePositions.length; i += 6) {
    const a = directionKey(mesh.outlinePositions.slice(i, i + 3));
    const b = directionKey(mesh.outlinePositions.slice(i + 3, i + 6));
    assert.ok(edges.has(edgeKey(a, b)));
  }
});
