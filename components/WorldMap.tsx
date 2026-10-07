"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { CaseMapPoint } from "@/types/case";
import { categoryLabels } from "@/data/taxonomy";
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
  const [flyToNonce, setFlyToNonce] = useState(0);

  const selected = cases.find((c) => c.id === selectedId) ?? null;

  function focusCase(c: CaseMapPoint) {
    setSelectedId(c.id);
    setFlyToNonce((n) => n + 1);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-3">
        <Globe3D
          cases={cases}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
          flyToNonce={flyToNonce}
        />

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
            <svg width="18" height="6" aria-hidden>
              <line x1="0" y1="3" x2="18" y2="3" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
            </svg>
            Route of travel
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
          Many cases turn on trust and power more than location, and some
          involve a network of places, not one spot.
        </p>

        <div className="border-t border-border-strong pt-3">
          <p className="label-caps mb-1 text-ink-faint">
            All cases <span className="num text-ink-faint/70">{cases.length}</span>
          </p>
          <ul
            aria-label="Cases"
            className="max-h-[28rem] overflow-y-auto pr-1"
          >
            {cases.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => focusCase(c)}
                  aria-pressed={c.id === selectedId}
                  className={`focus-ring w-full border-b border-border py-2 pl-2 pr-1 text-left text-sm transition-colors ${
                    c.id === selectedId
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
