import Link from "next/link";
import type { CaseSummary } from "@/types/case";
import { reversibilityLabels, scaleLabels, themeLabels } from "@/data/taxonomy";

/**
 * One line in the archive index. Reads as a row in a printed catalogue:
 * the title, a dateline, and the classification marks.
 */
export default function CaseIndexRow({
  caseItem,
  compareMode = false,
  selected = false,
  selectionDisabled = false,
  onToggleSelect,
}: {
  caseItem: CaseSummary;
  compareMode?: boolean;
  selected?: boolean;
  selectionDisabled?: boolean;
  onToggleSelect?: () => void;
}) {
  return (
    <article
      className={`index-row group relative border-b border-border ${
        selected ? "bg-accent-soft" : ""
      }`}
    >
      <div className="flex gap-4 px-2 py-4">

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-x-8 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="min-w-0 font-serif-display text-lg font-semibold leading-snug text-ink group-hover:underline decoration-1 underline-offset-4">
              <Link
                href={`/case/${caseItem.id}`}
                className="focus-ring rounded-sm transition-colors group-hover:text-accent"
              >
                {caseItem.title}
                <span className="absolute inset-0" aria-hidden />
              </Link>
            </h3>
            <span className="num label-caps max-w-[14rem] shrink-0 leading-snug text-ink-faint sm:text-right">
              {caseItem.period}
            </span>
          </div>

          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
            {caseItem.subtitle}
          </p>

          <div className="label-caps mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-faint">
            <span className="text-ink-muted">{themeLabels[caseItem.theme]}</span>
                <span aria-hidden className="text-border">
                  ·
                </span>
            <span>{scaleLabels[caseItem.scale]}</span>
            <span aria-hidden className="text-border">
              ·
            </span>
            <span>{reversibilityLabels[caseItem.reversibility]}</span>
          </div>

          {compareMode && (
            <label className="underline decoration-1 underline-offset-4 focus-ring relative z-10 mt-3 inline-flex cursor-pointer items-center gap-2 text-xs text-ink-muted hover:text-accent">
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
