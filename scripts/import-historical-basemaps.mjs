// Reproducible local import. The source data remains licensed under GPL-3.0.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const revision = 'da7a4b735ecef70aebdc9c73e409d8a2500d50f3';
const base = `https://raw.githubusercontent.com/aourednik/historical-basemaps/${revision}`;
const destination = fileURLToPath(new URL('../public/data/historical/', import.meta.url));
const get = async (path) => {
  const response = await fetch(`${base}/${path}`);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.text();
};

// Find an interior label point on the largest polygon. Longitude unwrapping
// handles islands/territories crossing the date line. Holes remain excluded.
function labelPoint(geometry) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const candidates = polygons.map((polygon) => {
    const rings = polygon.map((ring) => {
      let previous = ring[0][0];
      return ring.map(([longitude, latitude]) => {
        let lng = longitude;
        while (lng - previous > 180) lng -= 360;
        while (lng - previous < -180) lng += 360;
        previous = lng;
        return [lng, latitude];
      });
    });
    const ringArea = (ring) => Math.abs(ring.reduce((sum, point, i) => {
      const next = ring[(i + 1) % ring.length];
      return sum + point[0] * next[1] - next[0] * point[1];
    }, 0)) / 2;
    const outer = rings[0];
    const xs = outer.map((p) => p[0]), ys = outer.map((p) => p[1]);
    const bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const area = Math.max(0, ringArea(outer) - rings.slice(1).reduce((sum, ring) => sum + ringArea(ring), 0)) * Math.cos((bounds[1] + bounds[3]) / 2 * Math.PI / 180);
    return { rings, bounds, area };
  }).sort((a, b) => b.area - a.area);
  const polygon = candidates[0];
  if (!polygon || polygon.area <= 0) return null;
  const inRing = ([x, y], ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  };
  const distance = (point) => {
    if (!inRing(point, polygon.rings[0]) || polygon.rings.slice(1).some((ring) => inRing(point, ring))) return -1;
    let best = Infinity;
    for (const ring of polygon.rings) {
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1], b = ring[i];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, (point[0] - a[0] - t * dx) ** 2 + (point[1] - a[1] - t * dy) ** 2);
      }
    }
    return best;
  };
  let bounds = polygon.bounds, point = null, best = -1;
  for (let pass = 0; pass < 4; pass++) {
    const dx = (bounds[2] - bounds[0]) / 12, dy = (bounds[3] - bounds[1]) / 12;
    for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) {
      const candidate = [bounds[0] + (x + 0.5) * dx, bounds[1] + (y + 0.5) * dy];
      const score = distance(candidate);
      if (score > best) { best = score; point = candidate; }
    }
    if (!point) break;
    bounds = [point[0] - dx, point[1] - dy, point[0] + dx, point[1] + dy];
  }
  if (!point) return null;
  return { lng: ((point[0] + 180) % 360 + 360) % 360 - 180, lat: point[1], area: polygon.area };
}

const round = (value) => Math.round(value * 10000) / 10000;
const coordinates = (value) => Array.isArray(value) ? value.map(coordinates) : round(value);
await mkdir(destination, { recursive: true });
const index = JSON.parse(await get('index.json'));
const snapshots = index.years.map(({ year, filename }) => ({ year, filename })).sort((a, b) => a.year - b.year);
await writeFile(`${destination}/LICENSE`, await get('LICENSE'));
await writeFile(`${destination}/manifest.json`, JSON.stringify({ revision, source: 'https://github.com/aourednik/historical-basemaps', snapshots }, null, 2) + '\n');
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < snapshots.length) {
    const { year, filename } = snapshots[next++];
    const original = JSON.parse(await get(`geojson/${filename}`));
    const labelsByName = new Map();
    const features = original.features.filter((f) => f.geometry && ['Polygon', 'MultiPolygon'].includes(f.geometry.type)).map((f) => {
      const name = String(f.properties?.NAME ?? '').trim();
      const anchor = labelPoint(f.geometry);
      if (name && anchor && (!labelsByName.has(name) || labelsByName.get(name).area < anchor.area)) {
        labelsByName.set(name, { name, lat: round(anchor.lat), lng: round(anchor.lng), area: Math.max(0.0001, round(anchor.area)) });
      }
      return { type: 'Feature', properties: { NAME: name, SUBJECTO: f.properties?.SUBJECTO ?? '', BORDERPRECISION: f.properties?.BORDERPRECISION ?? 1 }, geometry: { type: f.geometry.type, coordinates: coordinates(f.geometry.coordinates) } };
    });
    await writeFile(`${destination}/${filename}`, JSON.stringify({ type: 'FeatureCollection', features, labels: [...labelsByName.values()].sort((a, b) => b.area - a.area) }) + '\n');
    console.log(`Imported ${year}: ${features.length} regions, ${labelsByName.size} labels`);
  }
}));
