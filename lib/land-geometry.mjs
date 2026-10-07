import { geoArea, geoEquirectangular, geoStream } from 'd3-geo';
import { BufferGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshPhongMaterial, ShapeUtils, Uint32BufferAttribute, Vector2 } from 'three';
import { LAND_ALTITUDE, LAND_CURVATURE_RESOLUTION, landCapColor, landStrokeColor } from './globe-land.ts';

const area = (ring) => ring.reduce((sum, p, i) => {
  const q = ring[(i + 1) % ring.length];
  return sum + p[0] * q[1] - q[0] * p[1];
}, 0) / 2;
const inside = (p, ring) => {
  let result = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) result = !result;
  }
  return result;
};
const edgeSize = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const sphericalEdgeSize = (p, q) => Math.max(Math.abs(p[1] - q[1]), Math.abs(p[0] - q[0]) * Math.cos((p[1] + q[1]) * Math.PI / 360));
const cartesian = ([lng, lat], radius) => {
  const phi = lat * Math.PI / 180, theta = lng * Math.PI / 180;
  return [radius * Math.cos(phi) * Math.sin(theta), radius * Math.sin(phi), radius * Math.cos(phi) * Math.cos(theta)];
};

export function buildLandGeometry(land, sphericalResolution = false) {
  // Clip at the date line before planar constrained triangulation, including
  // polar closure. The same clipped rings drive both the cap and its outline.
  const rings = [];
  let ring = [];
  const projection = geoEquirectangular().scale(180 / Math.PI).translate([0, 0]).precision(0);
  geoStream(land, projection.stream({
    polygonStart() {}, polygonEnd() {},
    lineStart() { ring = []; },
    lineEnd() { if (ring.length >= 3) rings.push(ring); },
    point(x, y) { ring.push([x, -y]); },
  }));
  const polygons = rings.filter((r) => area(r) < 0).map((outer) => ({ outer, holes: [] }));
  for (const hole of rings.filter((r) => area(r) > 0)) {
    const parent = polygons.filter((p) => inside(hole[0], p.outer)).sort((a, b) => Math.abs(area(a.outer)) - Math.abs(area(b.outer)))[0];
    if (parent) parent.holes.push(hole);
  }
  const positions = [], indices = [], outlinePositions = [];
  const vertices = new Map();
  const vertex = (p) => {
    const position = cartesian(p, 100 * (1 + LAND_ALTITUDE));
    // Share seam/pole vertices and remove floating point midpoint differences.
    const key = position.map((value) => value.toFixed(8)).join(',');
    if (!vertices.has(key)) {
      vertices.set(key, positions.length / 3);
      positions.push(...position);
    }
    return vertices.get(key);
  };
  const refine = (a, b, c) => {
    // Longitude degrees converge near the poles. Use surface distance for
    // historical polygons so detailed Antarctic coasts do not over-subdivide.
    const size = sphericalResolution ? sphericalEdgeSize : edgeSize;
    const lengths = [size(a, b), size(b, c), size(c, a)];
    const longest = Math.max(...lengths);
    if (longest > LAND_CURVATURE_RESOLUTION) {
      const i = lengths.indexOf(longest);
      const [p, q, r] = i === 0 ? [a, b, c] : i === 1 ? [b, c, a] : [c, a, b];
      const m = midpoint(p, q);
      refine(p, m, r); refine(m, q, r);
      return;
    }
    const ia = vertex(a), ib = vertex(b), ic = vertex(c);
    const p = positions.slice(ia * 3, ia * 3 + 3);
    const q = positions.slice(ib * 3, ib * 3 + 3);
    const r = positions.slice(ic * 3, ic * 3 + 3);
    const u = q.map((v, i) => v - p[i]), v = r.map((value, i) => value - p[i]);
    const facing = (u[1] * v[2] - u[2] * v[1]) * p[0]
      + (u[2] * v[0] - u[0] * v[2]) * p[1]
      + (u[0] * v[1] - u[1] * v[0]) * p[2];
    // Ignore collapsed polar faces and make every surviving face point out.
    if (Math.abs(facing) > 1e-8) indices.push(...(facing > 0 ? [ia, ib, ic] : [ic, ib, ia]));
  };
  let planarArea = 0, triangleArea = 0;
  for (const { outer, holes } of polygons) {
    const contour = outer.map((p) => new Vector2(...p));
    const holeVectors = holes.map((h) => h.map((p) => new Vector2(...p)));
    const triangles = ShapeUtils.triangulateShape(contour, holeVectors);
    const coords = [...contour, ...holeVectors.flat()].map((p) => [p.x, p.y]);
    planarArea += Math.abs(area(outer)) - holes.reduce((sum, h) => sum + Math.abs(area(h)), 0);
    for (const triangle of triangles) {
      const [a, b, c] = triangle.map((i) => coords[i]);
      triangleArea += Math.abs(area([a, b, c]));
      refine(a, b, c);
    }
  }
  // Derive the coastline from the cap's actual boundary edges. This also
  // keeps collinear vertices removed by Earcut from leaving stray strokes.
  const edges = new Map();
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j], b = indices[i + (j + 1) % 3];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      const edge = edges.get(key);
      if (edge) edge.count++;
      else edges.set(key, { a, b, count: 1 });
    }
  }
  for (const { a, b, count } of edges.values()) {
    if (count !== 1) continue;
    const offset = (100 * (1 + LAND_ALTITUDE) + 0.015) / (100 * (1 + LAND_ALTITUDE));
    for (const id of [a, b]) outlinePositions.push(...positions.slice(id * 3, id * 3 + 3).map((value) => value * offset));
  }
  return { positions, indices, outlinePositions, planarArea, triangleArea };
}

export function createLandObject(land) {
  const { positions, indices, outlinePositions } = buildLandGeometry(land);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const outline = new BufferGeometry();
  outline.setAttribute('position', new Float32BufferAttribute(outlinePositions, 3));
  const group = new Group();
  group.add(new Mesh(geometry, new MeshPhongMaterial({ color: landCapColor(), shininess: 2 })));
  group.add(new LineSegments(outline, new LineBasicMaterial({ color: landStrokeColor() })));
  return group;
}

/** Land fill and political/coastal outlines from the very same mesh edges. */
export function buildHistoricalGeometry(map) {
  const positions = [], indices = [], precise = [], approximate = [];
  const outlines = new Map();
  for (const feature of map.features) {
    const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
    // Source snapshots mix winding conventions, sometimes within one country.
    // Normalize each ring for D3 so an island cannot fill the rest of the globe.
    const coordinates = polygons.map((polygon) => polygon.map((ring, i) => {
      const area = geoArea({ type: 'Polygon', coordinates: [ring] });
      return (i === 0 ? area > 2 * Math.PI : area < 2 * Math.PI) ? [...ring].reverse() : ring;
    }));
    const mesh = buildLandGeometry({ type: 'MultiPolygon', coordinates }, true);
    const offset = positions.length / 3;
    for (const value of mesh.positions) positions.push(value);
    for (const index of mesh.indices) indices.push(index + offset);
    for (let i = 0; i < mesh.outlinePositions.length; i += 6) {
      const a = mesh.outlinePositions.slice(i, i + 3), b = mesh.outlinePositions.slice(i + 3, i + 6);
      // The projection cuts date-line polygons for triangulation. That cut
      // is not a coastline or political boundary in the source GeoJSON.
      if (Math.abs(a[0]) < 1e-7 && Math.abs(b[0]) < 1e-7 && a[2] < 0 && b[2] < 0) continue;
      const ak = a.map((v) => v.toFixed(7)).join(','), bk = b.map((v) => v.toFixed(7)).join(',');
      const key = ak < bk ? `${ak}|${bk}` : `${bk}|${ak}`;
      const isPrecise = feature.properties.BORDERPRECISION === 3;
      const existing = outlines.get(key);
      if (existing) existing.precise &&= isPrecise;
      else outlines.set(key, { values: [...a, ...b], precise: isPrecise });
    }
  }
  for (const edge of outlines.values()) (edge.precise ? precise : approximate).push(...edge.values);
  return { positions, indices, precise, approximate };
}

const historicalGeometryCache = new WeakMap();
/** @param {object} map @param {import('./historical-geometry').HistoricalGeometry | null} [supplied] */
export function createHistoricalLandObject(map, supplied = null) {
  let prepared = supplied ?? historicalGeometryCache.get(map);
  if (!prepared) {
    prepared = buildHistoricalGeometry(map);
    historicalGeometryCache.set(map, prepared);
  }
  const { positions, indices, precise, approximate } = prepared;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(new Uint32BufferAttribute(indices, 1));
  // All territories share a sphere and color. Radial normals keep lighting
  // continuous at shared boundaries and overlapping source regions.
  geometry.setAttribute('normal', new Float32BufferAttribute(prepared.normals ?? positions.map((v) => v / (100 * (1 + LAND_ALTITUDE))), 3));
  const group = new Group();
  group.add(new Mesh(geometry, new MeshPhongMaterial({ color: landCapColor(), shininess: 2 })));
  for (const [values, opacity] of [[precise, 0.55], [approximate, 0.28]]) {
    if (!values.length) continue;
    const outline = new BufferGeometry();
    outline.setAttribute('position', new Float32BufferAttribute(values, 3));
    group.add(new LineSegments(outline, new LineBasicMaterial({ color: '#d6c49a', transparent: true, opacity })));
  }
  return group;
}
