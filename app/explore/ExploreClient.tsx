"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { CaseComparison, CaseSummary } from "@/types/case";
import { categoryLabels, categoryOrder } from "@/data/taxonomy";
import { defaultFilters, filterCases, type CaseFilters } from "@/lib/filters";
import FilterBar from "@/components/FilterBar";
import CaseIndexRow from "@/components/CaseIndexRow";
import CompareView from "@/components/CompareView";

const MAX_COMPARE = 3;
const PAGE_SIZE = 12;

/** Query params the home page's category cards and other deep links use. */
const FILTER_PARAMS = [
  "category",
  "scale",
  "reversibility",
  "researchStatus",
] as const;

export default function ExploreClient({ cases }: { cases: CaseSummary[] }) {
  // Read deep-link params on the client so this page can stay static.
  const searchParams = useSearchParams();
  const initialFilters = useMemo(() => {
    const next: Partial<CaseFilters> = {};
    for (const key of FILTER_PARAMS) {
      const value = searchParams.get(key);
      if (value) (next as Record<string, string>)[key] = value;
    }
    return next;
    // Only the first read seeds state; later edits are driven by the UI.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [filters, setFilters] = useState<CaseFilters>({
    ...defaultFilters,
    ...initialFilters,
  });
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comparisons, setComparisons] = useState<Record<string, CaseComparison>>({});
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});

  const filtered = useMemo(() => filterCases(cases, filters), [cases, filters]);

  const grouped = useMemo(() => {
    return categoryOrder
      .map((cat) => ({
        type: cat,
        label: categoryLabels[cat],
        cases: filtered.filter((c) => c.category === cat),
      }))
      .filter((group) => group.cases.length > 0);
  }, [filtered]);

  // Narrative sections are not in the index payload, so pull them for the
  // handful of cases actually selected.
  useEffect(() => {
    const missing = selectedIds.filter((id) => !comparisons[id]);
    if (missing.length === 0) return;
    let cancelled = false;
    Promise.all(
      missing.map((id) =>
        fetch(`/case-data/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    ).then((results) => {
      if (cancelled) return;
      const next: Record<string, CaseComparison> = {};
      for (const result of results) {
        if (result?.id) next[result.id] = result;
      }
      if (Object.keys(next).length > 0) {
        setComparisons((prev) => ({ ...prev, ...next }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedIds, comparisons]);

  const selectedComparisons = selectedIds
    .map((id) => comparisons[id])
    .filter((c): c is CaseComparison => Boolean(c));

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }

  return (
    <div className="flex flex-col gap-10">
      <FilterBar filters={filters} onChange={setFilters} resultCount={filtered.length} />

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-sm text-ink-muted">
          Select two or three cases to read them side by side.
          {compareMode && selectedIds.length > 0 && (
            <span className="num ml-1 text-ink-faint">
              {selectedIds.length}/{MAX_COMPARE} selected
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={() => setCompareMode((v) => !v)}
          className="focus-ring label-caps rounded-sm border-b border-dotted border-accent/50 text-accent transition-colors hover:border-accent hover:text-accent-strong"
          aria-pressed={compareMode}
        >
          {compareMode ? "Exit compare mode" : "Start comparing"}
        </button>
      </div>

      {compareMode && selectedIds.length > 0 && (
        <section aria-label="Case comparison">
          {selectedComparisons.length < selectedIds.length ? (
            <p className="label-caps border-y border-border py-10 text-center text-ink-faint">
              Loading comparison…
            </p>
          ) : (
            <CompareView cases={selectedComparisons} />
          )}
        </section>
      )}

      {filtered.length === 0 ? (
        <p className="border-y border-border py-16 text-center text-sm text-ink-muted">
          No cases match these filters yet. Try clearing one or two.
        </p>
      ) : (
        <div className="flex flex-col gap-12">
          {grouped.map((group) => {
            const visible = visibleCounts[group.type] ?? PAGE_SIZE;
            const shown = group.cases.slice(0, visible);
            const remaining = group.cases.length - shown.length;
            return (
              <section key={group.type} aria-labelledby={`group-${group.type}`}>
                <div className="flex items-baseline justify-between gap-4 border-b-2 border-border-strong pb-2">
                  <h2
                    id={`group-${group.type}`}
                    className="font-serif-display text-xl font-semibold text-ink"
                  >
                    {group.label}
                  </h2>
                  <span className="num text-xs text-ink-faint">
                    {group.cases.length}
                  </span>
                </div>

                <div>
                  {shown.map((c, i) => (
                    <CaseIndexRow
                      key={c.id}
                      caseItem={c}
                      index={i + 1}
                      showCategory={false}
                      compareMode={compareMode}
                      selected={selectedIds.includes(c.id)}
                      selectionDisabled={selectedIds.length >= MAX_COMPARE}
                      onToggleSelect={() => toggleSelect(c.id)}
                    />
                  ))}
                </div>

                {remaining > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCounts((prev) => ({
                        ...prev,
                        [group.type]: visible + PAGE_SIZE * 3,
                      }))
                    }
                    className="focus-ring label-caps mt-4 rounded-sm border-b border-dotted border-border-strong text-ink-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    Show {Math.min(remaining, PAGE_SIZE * 3)} more
                    <span className="num ml-1.5 text-ink-faint">({remaining})</span>
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
