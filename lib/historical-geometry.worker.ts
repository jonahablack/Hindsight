import { buildHistoricalGeometry } from "./land-geometry.mjs";
import { GLOBE_RADIUS } from "./globe-geometry";
import { LAND_ALTITUDE } from "./globe-land";
import type { HistoricalMap } from "./historical-map";
import type { HistoricalGeometry } from "./historical-geometry";

const scope = self as unknown as {
  onmessage: (event: MessageEvent<HistoricalMap>) => void;
  postMessage: (message: { geometry?: HistoricalGeometry; error?: string }, transfer?: ArrayBuffer[]) => void;
};
scope.onmessage = ({ data }) => {
  try {
    const mesh = buildHistoricalGeometry(data);
    const geometry: HistoricalGeometry = {
      positions: new Float32Array(mesh.positions),
      indices: new Uint32Array(mesh.indices),
      normals: new Float32Array(mesh.positions.map((value) => value / (GLOBE_RADIUS * (1 + LAND_ALTITUDE)))),
      precise: new Float32Array(mesh.precise),
      approximate: new Float32Array(mesh.approximate),
    };
    scope.postMessage({ geometry }, Object.values(geometry).map((values) => values.buffer as ArrayBuffer));
  } catch (error) {
    scope.postMessage({ error: error instanceof Error ? error.message : "Historical geometry could not be prepared" });
  }
};
