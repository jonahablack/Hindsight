"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GlobeRenderer } from "@/lib/globe-renderer";
import type { GlobeView, RouteHover } from "@/lib/globe-view";
import GlobeMarkers from "./GlobeMarkers";
import type { MapPoint } from "@/lib/marker-clusters";
import type { CaseMapPoint } from "@/types/case";
import { buildRoutes, validLocation } from "@/lib/globe-routes";
import { useHistoricalMap } from "@/lib/use-historical-map";
import { formatTimelineYear } from "@/lib/map-timeline";
import GlobeCountryLabels from "./GlobeCountryLabels";

export default function Globe3D({
  cases,
  selectedId,
  onSelect,
  flyToNonce,
  showAllRoutes,
  mapYear = null,
}: {
  cases: CaseMapPoint[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  flyToNonce: number;
  showAllRoutes: boolean;
  mapYear?: number | null;
}) {
  const globeRef = useRef<GlobeView | undefined>(undefined);
  const rendererRef = useRef<GlobeRenderer | undefined>(undefined);
  const hostRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef(onSelect);
  useLayoutEffect(() => { selectRef.current = onSelect; }, [onSelect]);
  const lastFlyToNonce = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 520 });
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [routeHover, setRouteHover] = useState<RouteHover | null>(null);
  const history = useHistoricalMap(mapYear);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let failed = false;
    let renderer: GlobeRenderer | undefined;
    setReady(false);
    setStatus("loading");
    setRouteHover(null);
    const release = (renderer: GlobeRenderer) => {
      void Promise.resolve(renderer.dispose()).catch(() => {});
    };
    const fail = () => {
      if (cancelled || failed) return;
      failed = true;
      globeRef.current = undefined;
      rendererRef.current = undefined;
      setReady(false);
      setRouteHover(null);
      setStatus("error");
      if (renderer) release(renderer);
    };
    try {
      renderer = new GlobeRenderer(host, {
        onSelect: (id) => { if (!cancelled && !failed) selectRef.current(id); },
        onHover: (hover) => { if (!cancelled && !failed) setRouteHover(hover); },
        onError: fail,
      });
      rendererRef.current = renderer;
      const activeRenderer = renderer;
      void renderer.init().then(() => {
        if (cancelled || failed) return;
        globeRef.current = activeRenderer;
        setReady(true);
        setStatus("ready");
      }).catch(fail);
    } catch {
      fail();
    }
    return () => {
      cancelled = true;
      if (rendererRef.current === renderer) rendererRef.current = undefined;
      if (globeRef.current === renderer) globeRef.current = undefined;
      if (renderer) release(renderer);
    };
  }, [attempt]);

  // Avoid spending GPU time when the map is off screen or the tab is hidden.
  useEffect(() => {
    if (!ready || !containerRef.current) return;
    let visible = true;
    const sync = () => {
      rendererRef.current?.setPaused(!visible || document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(containerRef.current);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ready]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 800;
      const next = { width: Math.round(width), height: Math.round(Math.max(360, Math.min(600, width * 0.68))) };
      setSize((previous) => previous.width === next.width && previous.height === next.height ? previous : next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ready || flyToNonce === lastFlyToNonce.current) return;
    lastFlyToNonce.current = flyToNonce;
    const c = cases.find((x) => x.id === selectedId);
    if (!c || !validLocation(c.primaryLocation) || !rendererRef.current) return;
    rendererRef.current.pointOfView(
      { lat: c.primaryLocation.latitude, lng: c.primaryLocation.longitude, altitude: 1.4 },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900
    );
  }, [cases, selectedId, flyToNonce, ready]);

  const points = useMemo<MapPoint[]>(() => {
    const pts: MapPoint[] = [];
    for (const c of cases) {
      if (!validLocation(c.primaryLocation)) continue;
      pts.push({
        lat: c.primaryLocation.latitude,
        lng: c.primaryLocation.longitude,
        label: c.primaryLocation.label,
        isPrimary: true,
        caseId: c.id,
        caseTitle: c.title,
      });
      if (!showAllRoutes && c.id !== selectedId) continue;
      for (const loc of c.relatedLocations) {
        if (!validLocation(loc)) continue;
        pts.push({
          lat: loc.latitude,
          lng: loc.longitude,
          label: loc.label,
          isPrimary: false,
          caseId: c.id,
          caseTitle: c.title,
        });
      }
    }
    return pts;
  }, [cases, selectedId, showAllRoutes]);

  const arcs = useMemo(() => buildRoutes(cases, selectedId, showAllRoutes), [cases, selectedId, showAllRoutes]);

  useEffect(() => {
    if (ready) rendererRef.current?.resize(size.width, size.height);
  }, [ready, size]);

  useEffect(() => {
    if (ready) rendererRef.current?.setHistoricalMap(history.data, history.geometry);
  }, [ready, history.data, history.geometry]);

  useEffect(() => {
    if (ready) {
      rendererRef.current?.setRoutes(arcs);
    }
  }, [ready, arcs]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-sm border border-border bg-paper-raised"
      role="group"
      aria-label="An interactive 3D globe. Each case has a marker at its approximate point of origin. A curved arc links a marker to any related place along its route of travel, adoption, or resistance. Drag to rotate, scroll to zoom, and select a case from the list to fly to it."
    >
      <div ref={hostRef} style={{ width: size.width, height: size.height }} aria-hidden="true" />
      {status === "loading" && <p role="status" className="absolute inset-0 flex items-center justify-center text-sm text-ink-muted">Loading globe…</p>}
      {status === "error" && (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-ink-muted">
          <p>The interactive globe could not start. You can still choose cases from the list.</p>
          <button type="button" className="focus-ring rounded-sm border border-border px-3 py-2 text-ink" onClick={() => setAttempt((previous) => previous + 1)}>Retry globe</button>
        </div>
      )}
      {ready && <GlobeMarkers globeRef={globeRef} ready={ready} points={points} selectedId={selectedId} onSelect={onSelect} width={size.width} height={size.height} />}
      {ready && history.data && <GlobeCountryLabels globeRef={globeRef} labels={history.data.labels} width={size.width} height={size.height} />}
      {ready && mapYear !== null && (
        <div className="absolute left-3 top-3 z-10 max-w-[calc(100%-24px)] rounded-sm border border-border bg-paper-raised/90 px-2.5 py-1.5 text-xs text-ink-muted" aria-live="polite">
          {history.displayedSnapshot && <>Historical regions · circa {formatTimelineYear(history.displayedSnapshot.year)}{history.status !== "ready" && <br />}</>}
          {history.status === "loading" && <>Loading historical regions · {history.snapshot && formatTimelineYear(history.snapshot.year)}…</>}
          {history.status === "off" && <>No historical snapshot available for this date.</>}
          {history.status === "error" && <>Historical regions could not load. <button type="button" onClick={history.retry} className="focus-ring rounded-sm text-accent underline">Retry</button></>}
        </div>
      )}
      {ready && routeHover && (
        <div role="tooltip" className="pointer-events-none absolute z-20 max-w-55 rounded-sm border border-border-strong bg-paper-raised px-2.5 py-1.5 text-xs shadow-xl" style={{ left: Math.max(8, Math.min(size.width - 228, routeHover.x + 12)), top: Math.max(8, Math.min(size.height - 64, routeHover.y + 12)) }}>
          <p className="font-medium">{routeHover.route.caseTitle}</p>
          <p className="mt-0.5 text-ink-muted">Direction of spread · origin → related place</p>
        </div>
      )}
    </div>
  );
}
