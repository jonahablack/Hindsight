import Link from "next/link";
import type { CaseSummary } from "@/types/case";
import { categoryLabels, reversibilityLabels, scaleLabels } from "@/data/taxonomy";

/**
 * One line in the archive index. Reads as a row in a printed catalogue:
 * a shelf number, the title, a dateline, and the classification marks.
 */
export default function CaseIndexRow({
  caseItem,
  index,
  showCategory = true,
  compareMode = false,
  selected = false,
  selectionDisabled = false,
  onToggleSelect,
}: {
  caseItem: CaseSummary;
  index: number;
  /** Off inside a category-grouped list, where the heading already says it. */
  showCategory?: boolean;
  compareMode?: boolean;
  selected?: boolean;
  selectionDisabled?: boolean;
  onToggleSelect?: () => void;
}) {
  return (
    <article
      className={`index-row group relative border-b border-border ${
        selected ? "bg-accent-soft/60" : ""
      }`}
    >
      <div className="flex gap-4 px-3 py-4 sm:gap-5 sm:px-4">
        <span
          aria-hidden
          className="num w-8 shrink-0 pt-1 text-xs text-ink-faint/70 tabular-nums sm:w-10"
        >
          {String(index).padStart(3, "0")}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-x-8 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="min-w-0 font-serif-display text-lg font-semibold leading-snug text-ink">
              <Link
                href={`/case/${caseItem.id}`}
                className="focus-ring rounded-sm transition-colors group-hover:text-accent-strong"
              >
                {caseItem.title}
                <span className="absolute inset-0" aria-hidden />
              </Link>
            </h3>
            <span className="num max-w-[14rem] shrink-0 text-xs leading-snug text-ink-faint sm:text-right">
              {caseItem.period}
            </span>
          </div>

          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
            {caseItem.subtitle}
          </p>

          <div className="label-caps mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-faint/80">
            {showCategory && (
              <>
                <span className="text-accent/70">
                  {categoryLabels[caseItem.category]}
                </span>
                <span aria-hidden className="text-border-strong">
                  /
                </span>
              </>
            )}
            <span>{scaleLabels[caseItem.scale]}</span>
            <span aria-hidden className="text-border-strong">
              /
            </span>
            <span>{reversibilityLabels[caseItem.reversibility]}</span>
          </div>

          {compareMode && (
            <label className="focus-ring relative z-10 mt-3 inline-flex cursor-pointer items-center gap-2 border-b border-dotted border-border-strong pb-0.5 text-xs text-ink-muted hover:border-accent hover:text-accent">
              <input
                type="checkbox"
                checked={selected}
                disabled={selectionDisabled && !selected}
                onChange={onToggleSelect}
                className="h-3.5 w-3.5 accent-[var(--color-accent)]"
              />
              {selected ? "Selected for comparison" : "Add to comparison"}
            </label>
          )}
        </div>
      </div>
    </article>
  );
}
