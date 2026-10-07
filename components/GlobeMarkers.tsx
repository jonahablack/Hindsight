"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { placeClusterChooser } from "@/lib/cluster-chooser";
import type { GlobeView } from "@/lib/globe-view";
import { clusterCases, clusterMarkers, getClusterTier, isFrontFacing, type MapPoint, type MarkerCluster, type ClusterTier } from "@/lib/marker-clusters";

export default function GlobeMarkers({ globeRef, ready, points, selectedId, onSelect, width, height }: {
  globeRef: React.RefObject<GlobeView | undefined>;
  ready: boolean;
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  width: number;
  height: number;
}) {
  const tooltipId = useId();
  const chooserId = useId();
  const chooserRef = useRef<HTMLDivElement>(null);
  const [clusters, setClusters] = useState<MarkerCluster[]>([]);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [opened, setOpened] = useState<MarkerCluster | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const markerNodes = useRef(new Map<string, { node: HTMLButtonElement; cluster: MarkerCluster }>());

  // Position existing buttons in the same camera-change event as the globe.
  // React owns their contents; it does not need to commit for them to move.
  const syncPositions = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const camera = globe.camera();
    // OrbitControls changes the camera before the renderer updates its matrix.
    camera.updateMatrixWorld();
    const visible: { node: HTMLButtonElement; x: number; y: number }[] = [];
    for (const { node, cluster } of markerNodes.current.values()) {
      let x = 0, y = 0, count = 0;
      for (const point of cluster.points) {
        if (!isFrontFacing(globe.getCoords(point.lat, point.lng, 0.009), camera.position, globe.getGlobeRadius())) continue;
        const projected = globe.getScreenCoords(point.lat, point.lng, 0.009);
        if (projected.x < 0 || projected.x > width || projected.y < 0 || projected.y > height) continue;
        x += projected.x; y += projected.y; count++;
      }
      node.hidden = count === 0;
      if (count) {
        node.style.left = `${x / count}px`;
        node.style.top = `${y / count}px`;
        visible.push({ node, x: x / count, y: y / count });
      }
    }
    for (const marker of visible) {
      const nearest = Math.min(...visible.filter((other) => other !== marker).map((other) => Math.hypot(other.x - marker.x, other.y - marker.y)));
      const hitSize = Math.max(16, Math.min(32, nearest));
      marker.node.style.width = `${hitSize}px`;
      marker.node.style.height = `${hitSize}px`;
    }
    const chooser = chooserRef.current;
    if (chooser) {
      const marker = markerNodes.current.get(chooser.dataset.markerKey ?? "")?.node;
      chooser.hidden = !marker || marker.hidden;
      if (marker && !marker.hidden) {
        const position = { x: parseFloat(marker.style.left), y: parseFloat(marker.style.top) };
        const viewport = { width, height };
        const initial = placeClusterChooser(position, viewport, 0);
        chooser.style.width = `${initial.width}px`;
        chooser.style.maxHeight = `${initial.maxHeight}px`;
        const placement = placeClusterChooser(position, viewport, chooser.offsetHeight);
        chooser.style.left = `${placement.left}px`;
        chooser.style.top = `${placement.top}px`;
      }
    }
  }, [globeRef, width, height]);

  // A cluster regroup can commit after another camera change. Position new
  // buttons using the latest camera before that commit is painted.
  useLayoutEffect(() => { syncPositions(); }, [clusters, opened, syncPositions]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!ready || !globe) return;
    let frame = 0;
    let tier: ClusterTier | undefined;
    const updateTier = () => {
      frame = 0;
      const altitude = globe.camera().position.length() / globe.getGlobeRadius() - 1;
      const nextTier = getClusterTier(altitude, tier);
      if (nextTier !== tier) {
        tier = nextTier;
        setOpened(null);
        setClusters(clusterMarkers(points, tier));
      }
    };
    const schedule = () => {
      syncPositions();
      if (!frame) frame = requestAnimationFrame(updateTier);
    };
    const controls = globe.controls();
    const dismissHover = () => setHovered(null);
    controls.addEventListener("start", dismissHover);
    controls.addEventListener("change", schedule);
    schedule();
    return () => { controls.removeEventListener("start", dismissHover); controls.removeEventListener("change", schedule); cancelAnimationFrame(frame); };
  }, [globeRef, ready, points, width, height, syncPositions]);

  useEffect(() => { if (opened) closeRef.current?.focus(); }, [opened]);

  const showPreview = (key: string, node: HTMLButtonElement) => {
    setHoverPosition({ x: parseFloat(node.style.left), y: parseFloat(node.style.top) });
    setHovered(key);
  };
  const hover = clusters.find((c) => c.key === hovered);
  const preview = hover ? clusterCases(hover) : [];
  const close = () => { setOpened(null); triggerRef.current?.focus(); };

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {clusters.map((cluster) => {
        const cases = clusterCases(cluster);
        const isOpen = opened?.key === cluster.key;
        const selected = cases.some((p) => p.caseId === selectedId);
        const primary = cluster.points.some((p) => p.isPrimary);
        const label = cases.length > 1 ? `${cases.length} cases near ${cases[0].label}. Open case list.` : `${cases[0].caseTitle} — ${cases[0].label}`;
        return (
          <button
            key={cluster.key}
            type="button"
            className={`globe-marker ${selected ? "is-selected" : ""} ${isOpen ? "is-open" : ""} ${!primary ? "is-related" : ""} ${cases.length > 1 ? "is-cluster" : ""}`}
            ref={(node) => {
              if (node) markerNodes.current.set(cluster.key, { node, cluster });
              else markerNodes.current.delete(cluster.key);
            }}
            aria-label={label}
            aria-pressed={selected}
            aria-describedby={hovered === cluster.key && !opened ? tooltipId : undefined}
            aria-haspopup={cases.length > 1 ? "dialog" : undefined}
            aria-expanded={cases.length > 1 ? isOpen : undefined}
            aria-controls={isOpen ? chooserId : undefined}
            onPointerDown={(event) => event.stopPropagation()}
            onMouseEnter={(event) => showPreview(cluster.key, event.currentTarget)}
            onMouseLeave={() => setHovered(null)}
            onFocus={(event) => showPreview(cluster.key, event.currentTarget)}
            onBlur={() => setHovered(null)}
            onClick={(event) => {
              setHovered(null);
              if (cases.length === 1) { setOpened(null); onSelect(cases[0].caseId); }
              else { triggerRef.current = event.currentTarget; setOpened(isOpen ? null : cluster); }
            }}
          >
            <span className="globe-marker-dot" aria-hidden="true">{cases.length > 1 ? cases.length : ""}</span>
          </button>
        );
      })}
      {hover && !opened && (
        <div id={tooltipId} className="globe-marker-preview" role="tooltip" style={{ left: Math.max(8, Math.min(width - 248, hoverPosition.x - 120)), top: hoverPosition.y > 190 ? hoverPosition.y - 16 : hoverPosition.y + 22, transform: hoverPosition.y > 190 ? "translateY(-100%)" : undefined }}>
          <p className="mb-1 text-xs text-accent">{preview.length > 1 ? `${preview.length} cases in this area` : preview[0].label}</p>
          {preview.slice(0, 3).map((p) => <p key={p.caseId} className="line-clamp-2 text-sm leading-snug">{p.caseTitle}</p>)}
          <p className="mt-2 text-xs text-ink-faint">{preview.length > 1 ? "Click to choose a case" : "Click to show this case’s routes"}</p>
        </div>
      )}
      {opened && (
        <div ref={chooserRef} id={chooserId} data-marker-key={opened.key} role="dialog" aria-label="Cases at this marker" className="globe-cluster-chooser pointer-events-auto absolute z-30 overflow-y-auto overscroll-contain rounded-sm border border-accent/60 bg-paper-raised p-3 shadow-xl" onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">Choose a case · {clusterCases(opened).length}</p>
            <button ref={closeRef} type="button" className="focus-ring rounded-sm px-2 py-1 text-sm text-ink-faint hover:text-ink" onClick={close} aria-label="Close case list">✕</button>
          </div>
          {clusterCases(opened).map((point) => (
            <button key={point.caseId} type="button" className={`focus-ring block w-full rounded-sm border-t border-border px-2 py-2.5 text-left text-sm hover:bg-accent-soft ${point.caseId === selectedId ? "text-accent" : "text-ink"}`} onClick={() => { onSelect(point.caseId); close(); }}>
              <span className="block">{point.caseTitle}</span>
              <span className="mt-1 block text-xs text-ink-faint">{point.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
