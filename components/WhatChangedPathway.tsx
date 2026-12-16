"use client";

import { useState } from "react";
import {
  adjustmentStageHelp,
  adjustmentStageLabels,
  adjustmentStageOrder,
  adjustmentStagePhase,
  coursePhaseLabels,
} from "@/data/taxonomy";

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
        {adjustmentStageOrder.map((stage) => {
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
                  ? "bg-paper text-ink font-semibold border-l-2 border-l-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <span className="text-base">
                {adjustmentStageLabels[stage]}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="lg:pt-2">
        <p className="label-caps text-ink-faint">
          Stage {activeIndex + 1} of {adjustmentStageOrder.length} ·{" "}
          {coursePhaseLabels[adjustmentStagePhase[active]]}
        </p>
        <p className="mt-3 max-w-xl font-serif-display text-xl leading-relaxed text-ink">
          {adjustmentStageHelp[active]}
        </p>
      </div>
    </div>
  );
}
