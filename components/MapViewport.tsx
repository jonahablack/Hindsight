"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { containMapWheel } from "@/lib/map-wheel";

export default function MapViewport({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = ref.current;
    if (!viewport) return;
    const onWheel = (event: WheelEvent) => containMapWheel(event, viewport);
    // React's delegated wheel listener can be passive. The native listener
    // explicitly allows preventDefault, including over marker overlays.
    viewport.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => viewport.removeEventListener("wheel", onWheel, { capture: true });
  }, []);
  return <div ref={ref} className="min-w-0 overscroll-contain">{children}</div>;
}
