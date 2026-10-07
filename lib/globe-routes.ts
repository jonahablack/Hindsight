import type { CaseMapPoint, CaseLocation } from "../types/case";

export interface RouteArc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  caseId: string;
  caseTitle: string;
  selected: boolean;
}

export function validLocation(location: CaseLocation) {
  return Number.isFinite(location.latitude) && Math.abs(location.latitude) <= 90
    && Number.isFinite(location.longitude) && Math.abs(location.longitude) <= 180;
}

export function buildRoutes(cases: CaseMapPoint[], selectedId: string | null, showAllRoutes: boolean): RouteArc[] {
  const routes: RouteArc[] = [];
  for (const c of cases) {
    if ((!showAllRoutes && c.id !== selectedId) || !validLocation(c.primaryLocation)) continue;
    const seen = new Set<string>();
    for (const location of c.relatedLocations) {
      const key = `${location.latitude},${location.longitude}`;
      if (!validLocation(location) || seen.has(key)
        || (location.latitude === c.primaryLocation.latitude && location.longitude === c.primaryLocation.longitude)) continue;
      seen.add(key);
      routes.push({
        startLat: c.primaryLocation.latitude,
        startLng: c.primaryLocation.longitude,
        endLat: location.latitude,
        endLng: location.longitude,
        caseId: c.id,
        caseTitle: c.title,
        selected: c.id === selectedId,
      });
    }
  }
  return routes;
}
