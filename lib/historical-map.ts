import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import manifest from "../public/data/historical/manifest.json";

export interface HistoricalLabel { name: string; lat: number; lng: number; area: number }
export type HistoricalMap = FeatureCollection<Polygon | MultiPolygon, { NAME: string; SUBJECTO: string; BORDERPRECISION: number }> & { labels: HistoricalLabel[] };
export interface HistoricalSnapshot { year: number; filename: string }
export const historicalSnapshots: readonly HistoricalSnapshot[] = manifest.snapshots;

/** Use an actual source snapshot; never interpolate or borrow future borders. */
export function historicalSnapshot(year: number | null): HistoricalSnapshot | null {
  if (year === null || !Number.isFinite(year)) return null;
  let selected: HistoricalSnapshot | null = null;
  for (const snapshot of historicalSnapshots) {
    if (snapshot.year > year) break;
    selected = snapshot;
  }
  return selected;
}
