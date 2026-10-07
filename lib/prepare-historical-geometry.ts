import type { HistoricalMap } from "./historical-map";
import type { HistoricalGeometry } from "./historical-geometry";

const cache = new WeakMap<HistoricalMap, HistoricalGeometry>();

export function prepareHistoricalGeometry(map: HistoricalMap, signal: AbortSignal): Promise<HistoricalGeometry> {
  if (signal.aborted) return Promise.reject(new DOMException("Cancelled", "AbortError"));
  const prepared = cache.get(map);
  if (prepared) return Promise.resolve(prepared);
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./historical-geometry.worker.ts", import.meta.url), { type: "module" });
    let finished = false;
    const finish = (geometry?: HistoricalGeometry, error?: Error) => {
      if (finished) return;
      finished = true;
      signal.removeEventListener("abort", abort);
      worker.terminate();
      if (geometry) { cache.set(map, geometry); resolve(geometry); }
      else reject(error ?? new Error("Historical geometry could not be prepared"));
    };
    const abort = () => finish(undefined, new DOMException("Cancelled", "AbortError"));
    signal.addEventListener("abort", abort, { once: true });
    worker.onmessage = ({ data }: MessageEvent<{ geometry?: HistoricalGeometry; error?: string }>) => {
      finish(data.geometry, data.error ? new Error(data.error) : undefined);
    };
    worker.onerror = (event) => finish(undefined, new Error(event.message || "Historical geometry worker failed"));
    try { worker.postMessage(map); }
    catch (error) { finish(undefined, error instanceof Error ? error : new Error(String(error))); }
  });
}
