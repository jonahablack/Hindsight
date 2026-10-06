"use client";

import { useState } from "react";
import { adjustmentStageHelp, adjustmentStageLabels, adjustmentStageOrder } from "@/data/taxonomy";

export default function WhatChangedPathway() {
  const [active, setActive] = useState(adjustmentStageOrder[0]);
  const activeIndex = adjustmentStageOrder.indexOf(active);

  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div
        className="flex flex-col border-t border-border"
        role="tablist"
        aria-label="Stages of a case"
      >
        {adjustmentStageOrder.map((stage, i) => {
          const isActive = active === stage;
          return (
            <button
              key={stage}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(stage)}
              className={`focus-ring group flex items-baseline gap-3 border-b border-border px-2 py-3 text-left transition-colors ${
                isActive
                  ? "bg-accent-soft/60 text-accent-strong"
                  : "text-ink-muted hover:bg-accent-soft/25 hover:text-ink"
              }`}
            >
              <span
                aria-hidden
                className={`num text-[11px] ${isActive ? "text-accent" : "text-ink-faint/60"}`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-serif-display text-base font-medium">
                {adjustmentStageLabels[stage]}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="lg:pt-2">
        <p className="label-caps text-accent/70">
          Stage {String(activeIndex + 1).padStart(2, "0")}
        </p>
        <p className="mt-3 max-w-xl font-serif-display text-2xl leading-relaxed text-ink/90">
          {adjustmentStageHelp[active]}
        </p>
      </div>
    </div>
  );
}
