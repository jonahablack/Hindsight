"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CaseSummary } from "@/types/case";
import { themeDomain, themeLabels, themeOrder } from "@/data/taxonomy";
import { walkTree, type TreeColumn } from "@/lib/classification-tree";

const LIST_PAGE = 10;

/** What sits inside a domain, shown in its segment so a reader knows before clicking. */
function hintFor(levelKey: string, groupId: string): string | null {
  if (levelKey !== "domain") return null;
  return themeOrder
    .filter((t) => themeDomain[t] === groupId)
    .map((t) => themeLabels[t])
    .join(" · ");
}

function readPath(raw: string | null): string[] {
  return raw ? raw.split("/").filter(Boolean) : [];
}

/**
 * The archive as a zoomable bar. The current question is one full-width bar
 * split by case count; choosing a segment zooms into it. Every answer so far
 * stays above as a thin bar, so the path costs one line per step and any
 * sibling is still one click away.
 */
export default function ClassificationTree({
  cases,
  syncUrl = true,
}: {
  cases: CaseSummary[];
  /** Off where the tree is embedded in another page. */
  syncUrl?: boolean;
}) {
  const searchParams = useSearchParams();
  const [path, setPath] = useState<string[]>(() =>
    syncUrl ? readPath(searchParams.get("path")) : []
  );
  const [listEarly, setListEarly] = useState(() => syncUrl && searchParams.get("list") === "1");

  const tree = useMemo(() => walkTree(cases, path), [cases, path]);
  const answered = tree.columns.filter((c) => c.selectedId !== null);
  const current = tree.isLeaf ? null : tree.columns[tree.columns.length - 1];
  const showCases = tree.isLeaf || listEarly;

  useEffect(() => {
    if (!syncUrl) return;
    const params = new URLSearchParams(window.location.search);
    if (tree.path.length) params.set("path", tree.path.join("/"));
    else params.delete("path");
    if (listEarly && !tree.isLeaf) params.set("list", "1");
    else params.delete("list");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [syncUrl, tree.path, tree.isLeaf, listEarly]);

  function choose(depth: number, id: string) {
    setListEarly(false);
    setPath([...tree.path.slice(0, depth), id]);
  }

  function goTo(depth: number) {
    setListEarly(false);
    setPath(tree.path.slice(0, depth));
  }

  const themeChosen = tree.path.some((id) => id in themeLabels);

  return (
    <div>
      {/* The path so far: one thin bar per answer. */}
      {answered.length > 0 && (
        <div className="mb-5">
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <button
              type="button"
              onClick={() => goTo(0)}
              className="focus-ring rounded-sm text-ink-muted underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
            >
              All {cases.length} cases
            </button>
          </div>
          <ol className="flex flex-col gap-1.5">
            {answered.map((column, depth) => (
              <PathRow
                key={column.level.key}
                column={column}
                depth={depth}
                onReopen={() => goTo(depth)}
                onChoose={choose}
              />
            ))}
          </ol>
        </div>
      )}

      {/* The current question. */}
      {current && (
        <section aria-labelledby={`tree-q-${current.level.key}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3
              id={`tree-q-${current.level.key}`}
              className="font-serif-display text-lg font-semibold text-ink"
            >
              {current.level.question}
            </h3>
            {!showCases && answered.length > 0 && (
              <button
                type="button"
                onClick={() => setListEarly(true)}
                className="focus-ring rounded-sm text-sm text-accent underline decoration-1 underline-offset-4 hover:text-accent-strong"
              >
                List all {current.cases.length}
              </button>
            )}
          </div>
          <SegmentBar column={current} depth={answered.length} onChoose={choose} />
        </section>
      )}

      {showCases && (
        <CaseList
          key={tree.path.join("/")}
          cases={tree.cases}
          showTheme={!themeChosen}
          onNarrow={listEarly && !tree.isLeaf ? () => setListEarly(false) : undefined}
        />
      )}
    </div>
  );
}

/** A step already taken: its answer, a thin bar of the alternatives, and the count. */
function PathRow({
  column,
  depth,
  onReopen,
  onChoose,
}: {
  column: TreeColumn;
  depth: number;
  onReopen: () => void;
  onChoose: (depth: number, id: string) => void;
}) {
  const chosen = column.options.find((o) => o.group.id === column.selectedId)!;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[15rem_minmax(0,1fr)_3rem]">
      <button
        type="button"
        onClick={onReopen}
        title={`Change ${column.level.noun.toLowerCase()}`}
        className="focus-ring group min-w-0 rounded-sm text-left text-sm"
      >
        <span className="text-ink-faint">{column.level.noun}: </span>
        <span className="font-semibold text-ink group-hover:text-accent group-hover:underline decoration-1 underline-offset-4">
          {chosen.group.label}
        </span>
      </button>
      <div className="order-last col-span-2 flex h-2 gap-px sm:order-none sm:col-span-1" role="group" aria-label={`Other ${column.level.noun.toLowerCase()} choices`}>
        {column.options.map((option) => {
          const selected = option.group.id === column.selectedId;
          return (
            <button
              key={option.group.id}
              type="button"
              onClick={() => onChoose(depth, option.group.id)}
              aria-pressed={selected}
              aria-label={`${option.group.label}, ${option.cases.length} cases`}
              title={`${option.group.label} · ${option.cases.length}`}
              style={{ flexGrow: option.cases.length, flexBasis: 0 }}
              className={`focus-ring min-w-1 transition-colors ${
                selected ? "bg-accent" : "bg-border hover:bg-ink-faint"
              }`}
            />
          );
        })}
      </div>
      <span className="num text-right text-sm text-ink-faint">{chosen.cases.length}</span>
    </li>
  );
}

/** The question being answered: one bar, split by case count, every segment a choice. */
function SegmentBar({
  column,
  depth,
  onChoose,
}: {
  column: TreeColumn;
  depth: number;
  onChoose: (depth: number, id: string) => void;
}) {
  const total = column.cases.length;
  return (
    <ul className="mt-3 flex flex-col gap-1 sm:flex-row sm:gap-[3px]">
      {column.options.map((option) => {
        const count = option.cases.length;
        const share = count / total;
        const hint = hintFor(column.level.key, option.group.id);
        return (
          <li
            key={option.group.id}
            style={{ flexGrow: count, flexBasis: 0 }}
            className="min-w-0 sm:min-w-[5.5rem]"
          >
            <button
              type="button"
              onClick={() => onChoose(depth, option.group.id)}
              title={`${option.group.label} · ${count} cases`}
              className="focus-ring group relative flex h-11 w-full items-center justify-between gap-3 overflow-hidden bg-paper-raised px-3 text-left transition-colors hover:bg-accent-soft sm:h-full sm:min-h-[4.25rem] sm:flex-col sm:items-start sm:justify-start sm:gap-1 sm:py-2.5"
            >
              {/* On narrow screens the segments stack, so the share is drawn as a fill. */}
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 bg-border/50 sm:hidden"
                style={{ width: `${share * 100}%` }}
              />
              {/* On wide screens the segment's width is the share; a rule marks the top. */}
              <span aria-hidden className="absolute inset-x-0 top-0 hidden h-[3px] bg-ink/80 group-hover:bg-accent sm:block" />
              <span className="relative flex w-full items-baseline justify-between gap-2">
                <span className="line-clamp-2 text-sm font-medium leading-snug text-ink group-hover:text-accent-strong">
                  {option.group.label}
                </span>
                <span className="num shrink-0 text-xs text-ink-faint">{count}</span>
              </span>
              {hint && (
                <span className="relative hidden text-xs leading-snug text-ink-faint sm:line-clamp-3">
                  {hint}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function CaseList({
  cases,
  showTheme,
  onNarrow,
}: {
  cases: CaseSummary[];
  showTheme: boolean;
  onNarrow?: () => void;
}) {
  const [shown, setShown] = useState(LIST_PAGE);
  const sorted = useMemo(
    () => [...cases].sort((a, b) => a.periodStartYear - b.periodStartYear),
    [cases]
  );
  const visible = sorted.slice(0, shown);

  return (
    <section aria-labelledby="tree-cases" className="mt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border-strong pb-2">
        <h3 id="tree-cases" className="font-serif-display text-lg font-semibold text-ink">
          {sorted.length === 1 ? "1 case" : `${sorted.length} cases`}
          <span className="font-normal text-ink-faint">, oldest first</span>
        </h3>
        {onNarrow && (
          <button
            type="button"
            onClick={onNarrow}
            className="focus-ring rounded-sm text-sm text-accent underline decoration-1 underline-offset-4 hover:text-accent-strong"
          >
            Narrow further
          </button>
        )}
      </div>
      <ol>
        {visible.map((c) => (
          <li key={c.id} className="index-row relative border-b border-border px-1 py-3">
            <div className="flex items-baseline justify-between gap-4">
              <Link
                href={`/case/${c.id}`}
                className="focus-ring rounded-sm font-serif-display font-semibold leading-snug text-ink after:absolute after:inset-0 hover:text-accent hover:underline decoration-1 underline-offset-4"
              >
                {c.title}
              </Link>
              <span className="num label-caps shrink-0 text-ink-faint">{c.period}</span>
            </div>
            <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">
              {showTheme && <span className="text-ink-faint">{themeLabels[c.theme]} · </span>}
              {c.subtitle}
            </p>
          </li>
        ))}
      </ol>
      {sorted.length > shown && (
        <button
          type="button"
          onClick={() => setShown((n) => n + LIST_PAGE * 2)}
          className="focus-ring mt-3 rounded-sm text-sm text-ink-muted underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
        >
          Show {Math.min(sorted.length - shown, LIST_PAGE * 2)} more
          <span className="num text-ink-faint"> of {sorted.length - shown}</span>
        </button>
      )}
    </section>
  );
}
