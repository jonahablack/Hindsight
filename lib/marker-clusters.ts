export interface MapPoint {
  lat: number;
  lng: number;
  label: string;
  isPrimary: boolean;
  caseId: string;
  caseTitle: string;
}
export interface ProjectedPoint extends MapPoint { x: number; y: number }
export interface MarkerCluster {
  key: string;
  x: number;
  y: number;
  points: ProjectedPoint[];
}

export type ClusterTier = 0 | 1 | 2 | 3;
const ZOOM_THRESHOLDS = [0.35, 0.9, 1.8];
const TIER_DIAMETERS = [0, 0.95, 3.75, 10];

export function getClusterTier(altitude: number, previous?: ClusterTier): ClusterTier {
  if (previous === undefined) return ZOOM_THRESHOLDS.filter((threshold) => altitude >= threshold).length as ClusterTier;
  let tier: number = previous;
  // Hysteresis keeps wheel movement/damping near a boundary from flickering.
  while (tier < 3 && altitude > ZOOM_THRESHOLDS[tier] * 1.1) tier++;
  while (tier > 0 && altitude < ZOOM_THRESHOLDS[tier - 1] * 0.9) tier--;
  return tier as ClusterTier;
}

const normalizedLng = (lng: number) => ((lng + 180) % 360 + 360) % 360 - 180;
const sameLocation = (a: MapPoint, b: MapPoint) => a.lat === b.lat &&
  (Math.abs(a.lat) === 90 || normalizedLng(a.lng) === normalizedLng(b.lng));
function geographicDistance(a: MapPoint, b: MapPoint) {
  const radians = Math.PI / 180;
  const latDelta = (a.lat - b.lat) * radians;
  const lngDelta = (a.lng - b.lng) * radians;
  const h = Math.sin(latDelta / 2) ** 2 + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(lngDelta / 2) ** 2;
  return 2 * Math.asin(Math.sqrt(Math.min(1, h))) / radians;
}

// Build nested, deterministic geographic groups rather than pixel groups.
// Camera rotation and zoom within a tier cannot change their membership.
export function clusterMarkers(points: MapPoint[], tier: ClusterTier = 3): MarkerCluster[] {
  let groups: MapPoint[][] = [[...points].sort((a, b) => a.lat - b.lat || normalizedLng(a.lng) - normalizedLng(b.lng) || a.caseId.localeCompare(b.caseId))];
  for (let level = 3; level >= tier; level--) {
    const refined: MapPoint[][] = [];
    for (const parent of groups) {
      const children: MapPoint[][] = [];
      for (const point of parent) {
        const group = children.find((child) => child.every((member) => level === 0
          ? sameLocation(point, member)
          : geographicDistance(point, member) < TIER_DIAMETERS[level]));
        if (group) group.push(point);
        else children.push([point]);
      }
      refined.push(...children);
    }
    groups = refined;
  }
  return groups.map((members) => ({
    key: [...new Set(members.map((p) => `${p.caseId}:${p.lat}:${p.lng}`))].sort().join('|'),
    x: 0,
    y: 0,
    points: members.map((point) => ({ ...point, x: 0, y: 0 })),
  }));
}

export function clusterCases(cluster: MarkerCluster) {
  const cases = new Map<string, ProjectedPoint>();
  for (const point of cluster.points) {
    if (!cases.has(point.caseId) || point.isPrimary) cases.set(point.caseId, point);
  }
  return [...cases.values()];
}

export function isFrontFacing(point: { x: number; y: number; z: number }, camera: { x: number; y: number; z: number }, radius: number) {
  const length = Math.hypot(point.x, point.y, point.z);
  // Horizon test: hide markers occluded by the globe, including the far rim.
  return (point.x * camera.x + point.y * camera.y + point.z * camera.z) / length > radius;
}
