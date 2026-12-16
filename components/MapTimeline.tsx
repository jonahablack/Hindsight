"use client";

import { useId } from "react";
import { formatTimelineYear, timelineWindow, type TimeWindow } from "@/lib/map-timeline";

export default function MapTimeline({ centerYear, window, minYear, maxYear, count, total, onYearChange, onWindowChange }: {
  centerYear: number;
  window: TimeWindow;
  minYear: number;
  maxYear: number;
  count: number;
  total: number;
  onYearChange: (year: number) => void;
  onWindowChange: (window: TimeWindow) => void;
}) {
  const id = useId();
  const range = timelineWindow(centerYear, window);
  const disabled = minYear === maxYear;
  const move = (direction: number) => onYearChange(Math.max(minYear, Math.min(maxYear, centerYear + direction * window)));

  return (
    <section aria-label="Map timeline" className="rounded-sm border border-border bg-paper-raised px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <label htmlFor={`${id}-year`} className="label-caps font-medium text-ink">Timeline</label>
          <p className="mt-1 text-sm text-ink">
            {formatTimelineYear(range.start)} – {formatTimelineYear(range.end)}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs text-ink-muted" htmlFor={`${id}-window`}>
          Time window
          <select id={`${id}-window`} value={window} className="select-field focus-ring rounded-sm border border-border-strong bg-paper px-3 py-1.5 pr-8 text-sm text-ink" onChange={(event) => onWindowChange(Number(event.target.value) as TimeWindow)}>
            <option value={100}>100 years (century)</option>
            <option value={500}>500 years</option>
            <option value={1000}>1,000 years</option>
          </select>
        </label>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" aria-label="Previous time window" disabled={disabled || centerYear <= minYear} onClick={() => move(-1)} className="focus-ring h-8 w-8 shrink-0 rounded-sm border border-border-strong text-ink-muted hover:text-ink disabled:cursor-default disabled:opacity-30">←</button>
        <input id={`${id}-year`} type="range" min={minYear} max={maxYear} step={1} value={centerYear} disabled={disabled} aria-label="Timeline center year" aria-valuetext={formatTimelineYear(centerYear)} onInput={(event) => onYearChange(Number(event.currentTarget.value))} className="timeline-range focus-ring w-full min-w-0 cursor-pointer rounded-sm accent-accent disabled:cursor-default disabled:opacity-35" />
        <button type="button" aria-label="Next time window" disabled={disabled || centerYear >= maxYear} onClick={() => move(1)} className="focus-ring h-8 w-8 shrink-0 rounded-sm border border-border-strong text-ink-muted hover:text-ink disabled:cursor-default disabled:opacity-30">→</button>
      </div>
      <div className="mt-1 flex justify-between gap-2 text-xs text-ink-faint">
        <span>{formatTimelineYear(minYear)}</span>
        <span className="num text-ink-muted">Centered on {formatTimelineYear(centerYear)}</span>
        <span>{formatTimelineYear(maxYear)}</span>
      </div>
      <p className="mt-2 text-xs text-ink-faint" aria-live="polite">{count} of {total} cases shown · Cases whose approximate periods overlap this window.</p>
    </section>
  );
}
