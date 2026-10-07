import type { GlobeView } from "./globe-view";
import type { HistoricalLabel } from "./historical-map";
import { isFrontFacing } from "./marker-clusters";

export interface LabelBox { left: number; top: number; right: number; bottom: number }
export interface CountryLabelPlacement { label: HistoricalLabel; x: number; y: number }
const overlaps = (a: LabelBox, b: LabelBox) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

export function placeCountryLabels(globe: GlobeView, labels: HistoricalLabel[], width: number, height: number, occupied: LabelBox[] = []) {
  const camera = globe.camera();
  camera.updateMatrixWorld();
  const radius = globe.getGlobeRadius();
  const scale = height / (2 * Math.tan(camera.fov * Math.PI / 360)) * radius / Math.max(1, camera.position.length() - radius) * Math.PI / 180;
  const boxes = [...occupied];
  const placements: CountryLabelPlacement[] = [];
  for (const label of [...labels].sort((a, b) => b.area - a.area)) {
    const point = globe.getCoords(label.lat, label.lng, 0.007);
    if (!isFrontFacing(point, camera.position, radius * 1.006)) continue;
    const labelWidth = Math.min(152, Math.max(32, label.name.length * 6.5));
    // Small regions earn a label as they gain enough screen area on zoom.
    if (label.area * scale * scale < labelWidth * 28) continue;
    const { x, y } = globe.getScreenCoords(label.lat, label.lng, 0.007);
    const box = { left: x - labelWidth / 2 - 5, right: x + labelWidth / 2 + 5, top: y - 13, bottom: y + 13 };
    if (box.left < 8 || box.right > width - 8 || box.top < 8 || box.bottom > height - 8 || boxes.some((other) => overlaps(box, other))) continue;
    boxes.push(box);
    placements.push({ label, x, y });
    if (placements.length === 80) break;
  }
  return placements;
}
