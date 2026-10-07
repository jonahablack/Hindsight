"use client";

import { useEffect, useState } from "react";
import { historicalSnapshot, type HistoricalMap, type HistoricalSnapshot } from "./historical-map";
import { prepareHistoricalGeometry } from "./prepare-historical-geometry";
import type { HistoricalGeometry } from "./historical-geometry";

const cache = new Map<string, HistoricalMap>();
export function useHistoricalMap(year: number | null) {
  const snapshot = historicalSnapshot(year);
  const filename = snapshot?.filename;
  const [loaded, setLoaded] = useState<{ snapshot: HistoricalSnapshot; data: HistoricalMap; geometry: HistoricalGeometry }>();
  const [failure, setFailure] = useState<{ filename: string; attempt: number }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!filename || !snapshot) return;
    const cached = cache.get(filename);
    const controller = new AbortController();
    // Start each snapshot as soon as the slider crosses its date, including
    // during a drag. Keep the visible map until this request finishes.
    const request = cached ? Promise.resolve(cached) : fetch(`/data/historical/${filename}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Historical map unavailable");
        return response.json() as Promise<HistoricalMap>;
      });
    request.then(async (data) => {
      if (controller.signal.aborted) return;
      if (data.type !== "FeatureCollection" || !Array.isArray(data.features) || !Array.isArray(data.labels)) throw new Error("Invalid historical map");
      const geometry = await prepareHistoricalGeometry(data, controller.signal);
      if (controller.signal.aborted) return;
      cache.set(filename, data);
      // Bound memory when exploring the full timeline.
      if (cache.size > 4) cache.delete(cache.keys().next().value!);
      setLoaded({ snapshot, data, geometry });
    })
      .catch(() => {
        if (!controller.signal.aborted) setFailure({ filename, attempt });
      });
    return () => controller.abort();
  }, [filename, snapshot, attempt]);
  const ready = loaded?.snapshot.filename === filename;
  const failed = failure?.filename === filename && failure?.attempt === attempt;
  return {
    snapshot, displayedSnapshot: filename ? loaded?.snapshot : undefined,
    // Keep borders and labels together until the requested snapshot is ready.
    data: filename ? loaded?.data : undefined,
    geometry: filename ? loaded?.geometry : undefined,
    status: !filename ? "off" : ready ? "ready" : failed ? "error" : "loading",
    retry: () => { setAttempt((value) => value + 1); },
  };
}
