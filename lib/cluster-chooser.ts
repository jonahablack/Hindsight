export function placeClusterChooser(marker: { x: number; y: number }, viewport: { width: number; height: number }, measuredHeight: number) {
  const padding = 8, gap = 24;
  const width = Math.min(320, viewport.width - padding * 2);
  const right = marker.x + gap + width <= viewport.width - padding;
  const left = marker.x - gap - width >= padding;
  const side = right ? 'right' : left ? 'left' : marker.y <= viewport.height / 2 ? 'below' : 'above';
  const available = side === 'below' ? viewport.height - marker.y - gap - padding
    : side === 'above' ? marker.y - gap - padding : viewport.height - padding * 2;
  const maxHeight = Math.max(64, Math.min(300, available));
  const height = Math.min(measuredHeight || maxHeight, maxHeight);
  const x = right ? marker.x + gap : left ? marker.x - gap - width : marker.x - width / 2;
  const y = side === 'below' ? marker.y + gap : side === 'above' ? marker.y - gap - height : marker.y - 20;
  return {
    left: Math.max(padding, Math.min(viewport.width - width - padding, x)),
    top: Math.max(padding, Math.min(viewport.height - height - padding, y)),
    width, maxHeight, side,
  };
}
