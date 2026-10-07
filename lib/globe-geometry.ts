import { Vector3 } from "three";
import type { RouteArc } from "./globe-routes";

export const GLOBE_RADIUS = 100;
export const ROUTE_ALTITUDE = 0.009;
const DEGREES = Math.PI / 180;

export function globeCoords(lat: number, lng: number, altitude = 0): Vector3 {
  const radius = GLOBE_RADIUS * (1 + altitude);
  const latitude = lat * DEGREES;
  const longitude = lng * DEGREES;
  return new Vector3(
    radius * Math.cos(latitude) * Math.sin(longitude),
    radius * Math.sin(latitude),
    radius * Math.cos(latitude) * Math.cos(longitude),
  );
}

export function routePoints(route: RouteArc, segments = 48): Vector3[] {
  const start = globeCoords(route.startLat, route.startLng).normalize();
  const end = globeCoords(route.endLat, route.endLng).normalize();
  const cosine = Math.max(-1, Math.min(1, start.dot(end)));
  const tangent = end.clone().addScaledVector(start, -cosine);
  const sine = tangent.length();
  const angle = Math.atan2(sine, cosine);

  if (sine > 1e-12) {
    tangent.divideScalar(sine);
  } else {
    // Antipodes have no unique great circle. Choose a stable perpendicular
    // direction; the same fallback also keeps coincident endpoints finite.
    const axis = Math.abs(start.x) <= Math.abs(start.y) && Math.abs(start.x) <= Math.abs(start.z)
      ? new Vector3(1, 0, 0)
      : Math.abs(start.y) <= Math.abs(start.z) ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1);
    tangent.copy(axis).addScaledVector(start, -axis.dot(start)).normalize();
  }

  // Bound chord sag even when callers request very few segments. At <=3deg,
  // endpoint clearance is sufficient to keep every segment above the land cap.
  const requested = Number.isFinite(segments) ? Math.max(1, Math.floor(segments)) : 48;
  const count = Math.max(requested, Math.ceil(angle / (3 * DEGREES)));
  const points: Vector3[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const direction = i === 0 ? start.clone() : i === count ? end.clone()
      : start.clone().multiplyScalar(Math.cos(angle * t)).addScaledVector(tangent, Math.sin(angle * t)).normalize();
    // Keep the existing .12 automatic altitude scale, with an explicitly
    // spherical path so intercontinental routes cannot cut through the globe.
    const altitude = ROUTE_ALTITUDE + angle / 2 * 0.12 * Math.sin(Math.PI * t);
    points.push(direction.multiplyScalar(GLOBE_RADIUS * (1 + altitude)));
  }
  return points;
}

export function graticulePositions(): number[] {
  const positions: number[] = [];
  const segment = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    positions.push(...globeCoords(lat1, lng1, 0.001).toArray(), ...globeCoords(lat2, lng2, 0.001).toArray());
  };
  for (let latitude = -80; latitude <= 80; latitude += 10) {
    for (let longitude = -180; longitude < 180; longitude++) {
      segment(latitude, longitude, latitude, longitude + 1);
    }
  }
  for (let longitude = -180; longitude < 180; longitude += 10) {
    for (let latitude = -90; latitude < 90; latitude++) {
      segment(latitude, longitude, latitude + 1, longitude);
    }
  }
  return positions;
}
