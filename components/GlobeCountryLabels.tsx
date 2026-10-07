"use client";

import { useEffect, useRef } from "react";
import type { GlobeView } from "@/lib/globe-view";
import type { HistoricalLabel } from "@/lib/historical-map";
import { placeCountryLabels, type LabelBox } from "@/lib/country-labels";

export default function GlobeCountryLabels({ globeRef, labels, width, height }: {
  globeRef: React.RefObject<GlobeView | undefined>;
  labels: HistoricalLabel[];
  width: number;
  height: number;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLSpanElement>());
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const sync = () => {
      // Case markers always take precedence over decorative country names.
      const occupied: LabelBox[] = [{ left: 0, top: 0, right: width, bottom: 48 }];
      for (const marker of overlayRef.current?.parentElement?.querySelectorAll<HTMLButtonElement>(".globe-marker:not([hidden])") ?? []) {
        const x = parseFloat(marker.style.left), y = parseFloat(marker.style.top);
        if (Number.isFinite(x) && Number.isFinite(y)) occupied.push({ left: x - 20, right: x + 20, top: y - 20, bottom: y + 20 });
      }
      for (const node of nodes.current.values()) node.hidden = true;
      for (const { label, x, y } of placeCountryLabels(globe, labels, width, height, occupied)) {
        const node = nodes.current.get(label.name);
        if (!node) continue;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        node.hidden = false;
      }
    };
    const controls = globe.controls();
    controls.addEventListener("change", sync);
    // Marker positions settle first on mount or after timeline/size updates.
    const frame = requestAnimationFrame(sync);
    return () => { controls.removeEventListener("change", sync); cancelAnimationFrame(frame); };
  }, [globeRef, labels, width, height]);
  return (
    <div ref={overlayRef} className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
      {labels.map((label) => <span key={label.name} hidden className="globe-country-label" ref={(node) => { if (node) nodes.current.set(label.name, node); else nodes.current.delete(label.name); }}>{label.name}</span>)}
    </div>
  );
}
