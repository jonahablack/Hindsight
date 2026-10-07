"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { CaseMapPoint } from "@/types/case";
import { categoryLabels } from "@/data/taxonomy";
import MapTimeline from "./MapTimeline";
import { casePeriodCenter, casesInTimeWindow, timelineBounds, type TimeWindow } from "@/lib/map-timeline";
import MapViewport from "./MapViewport";
import ResearchStatusBadge from "./ResearchStatusBadge";

const Globe3D = dynamic(() => import("./Globe3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center rounded-sm border border-border bg-paper-raised text-sm text-ink-faint sm:h-[480px]">
      Loading globe…
    </div>
  ),
});

export default function WorldMap({ cases }: { cases: CaseMapPoint[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(cases[0]?.id ?? null);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const [flyToNonce, setFlyToNonce] = useState(0);

  const [centerYear, setCenterYear] = useState(cases[0]?.periodStartYear ?? 0);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>(100);
  const bounds = useMemo(() => timelineBounds(cases), [cases]);
  const visibleCases = useMemo(() => casesInTimeWindow(cases, centerYear, timeWindow), [cases, centerYear, timeWindow]);
  const selected = visibleCases.find((c) => c.id === selectedId) ?? visibleCases[0] ?? null;
  const visibleSelectedId = selected?.id ?? null;

  function focusCase(c: CaseMapPoint, flyTo = true) {
    setSelectedId(c.id);
    setCenterYear(casePeriodCenter(c));
    if (flyTo) setFlyToNonce((n) => n + 1);
  }

  function selectMapCase(id: string | null) {
    const c = cases.find((c) => c.id === id);
    if (c) focusCase(c, false);
    else setSelectedId(id);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_288px]">
      <div className="flex min-w-0 flex-col gap-3">
        <MapViewport>
          <Globe3D
            cases={visibleCases}
            selectedId={visibleSelectedId}
            onSelect={selectMapCase}
            flyToNonce={flyToNonce}
            showAllRoutes={showAllRoutes}
            mapYear={centerYear}
          />
        </MapViewport>

        <MapTimeline centerYear={centerYear} window={timeWindow} minYear={bounds.min} maxYear={bounds.max} count={visibleCases.length} total={cases.length} onYearChange={setCenterYear} onWindowChange={setTimeWindow} />

        <p className="text-xs leading-relaxed text-ink-faint">
          Borders and region names use the latest available historical snapshot at or before the center year. Boundaries are approximate; the snapshot date is shown on the globe.{" "}
          Data: <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noreferrer" className="focus-ring rounded-sm underline underline-offset-2">Historical Basemaps</a> by André Ourednik and contributors · <a href="/data/historical/LICENSE" className="focus-ring rounded-sm underline underline-offset-2">GPL-3.0</a>.
        </p>

        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input type="checkbox" checked={showAllRoutes} onChange={(event) => setShowAllRoutes(event.target.checked)} className="accent-accent" />
          Show routes for all cases
        </label>

        <div className="label-caps flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-3 text-ink-faint">
          <span className="flex items-center gap-2">
            <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-navy" />
            Point of origin
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-accent" />
            Selected case
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="inline-block h-2 w-2 rounded-full border border-ink-faint bg-paper" />
            Related place
          </span>
          <span className="flex items-center gap-2">
            <svg width="18" height="8" aria-hidden>
              <path d="M0 4h16m-4-3 4 3-4 3" fill="none" stroke="var(--color-border-strong)" strokeWidth="1" />
            </svg>
            Direction of spread
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {selected && (
          <div className="fade-in border-l-2 border-accent/50 pl-4" aria-live="polite">
            <p className="num text-xs text-ink-faint">{selected.period}</p>
            <h3 className="mt-1 font-serif-display text-xl font-semibold leading-snug text-ink">
              {selected.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              {selected.geography}
            </p>
            <p className="label-caps mt-2.5 text-accent/70">
              {categoryLabels[selected.category]}
            </p>
            <div className="mt-2">
              <ResearchStatusBadge status={selected.researchStatus} />
            </div>
            <Link
              href={`/case/${selected.id}`}
              className="focus-ring label-caps mt-4 inline-block rounded-sm border-b border-dotted border-accent/60 pb-0.5 text-accent transition-colors hover:border-accent hover:text-accent-strong"
            >
              Read the full case →
            </Link>
          </div>
        )}

        <p className="text-xs leading-relaxed text-ink-faint">
          Drag to rotate, scroll to zoom, and select a case to fly to it.
          Numbered markers open a list of nearby cases.
          Routes and related places for the selected case are shown by default.
        </p>

        <div className="border-t border-border-strong pt-3">
          <p className="label-caps mb-1 text-ink-faint">
            Cases in this window <span className="num text-ink-faint/70">{visibleCases.length}</span>
          </p>
          {visibleCases.length === 0 && (
            <p className="py-4 text-sm leading-relaxed text-ink-faint">
              No cases in this time window. Move the slider or choose a wider time window.
            </p>
          )}
          <ul
            aria-label="Cases"
            className="max-h-[28rem] overflow-y-auto overscroll-contain pr-1"
          >
            {visibleCases.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => focusCase(c)}
                  aria-pressed={c.id === visibleSelectedId}
                  className={`focus-ring w-full border-b border-border py-2 pl-2 pr-1 text-left text-sm transition-colors ${
                    c.id === visibleSelectedId
                      ? "bg-accent-soft/60 text-accent-strong"
                      : "text-ink-muted hover:bg-accent-soft/25 hover:text-ink"
                  }`}
                >
                  {c.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
