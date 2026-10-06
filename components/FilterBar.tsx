"use client";

import {
  categoryLabels,
  categoryOrder,
  researchStatusLabels,
  researchStatusOrder,
  reversibilityLabels,
  reversibilityOrder,
  scaleLabels,
  scaleOrder,
} from "@/data/taxonomy";
import { defaultFilters, type CaseFilters } from "@/lib/filters";

interface FilterBarProps {
  filters: CaseFilters;
  onChange: (filters: CaseFilters) => void;
  resultCount: number;
}

function Select({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const active = value !== "all";
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="label-caps text-ink-faint">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`select-field focus-ring w-full cursor-pointer border-b bg-transparent py-1.5 pr-7 text-sm transition-colors ${
          active
            ? "border-accent text-accent-strong"
            : "border-border-strong text-ink hover:border-ink-faint"
        }`}
      >
        <option value="all">All</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function FilterBar({ filters, onChange, resultCount }: FilterBarProps) {
  const hasActiveFilters =
    filters.category !== "all" ||
    filters.scale !== "all" ||
    filters.reversibility !== "all" ||
    filters.researchStatus !== "all" ||
    filters.periodQuery.trim().length > 0;

  return (
    <div className="border-y border-border-strong py-5">
      <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
        <Select
          id="filter-category"
          label="Category"
          value={filters.category}
          onChange={(v) => onChange({ ...filters, category: v as CaseFilters["category"] })}
          options={categoryOrder.map((t) => ({ value: t, label: categoryLabels[t] }))}
        />
        <Select
          id="filter-scale"
          label="Scale"
          value={filters.scale}
          onChange={(v) => onChange({ ...filters, scale: v as CaseFilters["scale"] })}
          options={scaleOrder.map((t) => ({ value: t, label: scaleLabels[t] }))}
        />
        <Select
          id="filter-reversibility"
          label="Reversibility"
          value={filters.reversibility}
          onChange={(v) => onChange({ ...filters, reversibility: v as CaseFilters["reversibility"] })}
          options={reversibilityOrder.map((t) => ({ value: t, label: reversibilityLabels[t] }))}
        />
        <Select
          id="filter-research-status"
          label="Research status"
          value={filters.researchStatus}
          onChange={(v) => onChange({ ...filters, researchStatus: v as CaseFilters["researchStatus"] })}
          options={researchStatusOrder.map((t) => ({ value: t, label: researchStatusLabels[t] }))}
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="filter-period" className="label-caps text-ink-faint">
            Period or place
          </label>
          <input
            id="filter-period"
            type="text"
            placeholder="1844, Vienna…"
            value={filters.periodQuery}
            onChange={(e) => onChange({ ...filters, periodQuery: e.target.value })}
            className={`focus-ring w-full border-b bg-transparent py-1.5 text-sm text-ink transition-colors placeholder:text-ink-faint/60 ${
              filters.periodQuery.trim()
                ? "border-accent"
                : "border-border-strong hover:border-ink-faint"
            }`}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
        <p className="label-caps text-ink-faint" aria-live="polite">
          <span className="num text-sm text-ink">{resultCount}</span>{" "}
          {resultCount === 1 ? "case" : "cases"}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChange({ ...defaultFilters })}
            className="focus-ring label-caps rounded-sm border-b border-dotted border-accent/50 text-accent transition-colors hover:border-accent hover:text-accent-strong"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
