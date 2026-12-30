"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type WorkflowCell = { value: string | null; confidence?: string; note?: string };
export type WorkflowRow = { id: string; title: string; cells: Record<string, WorkflowCell> };
export type WorkflowColumn = { key: string; label: string };
export type WorkflowLevel = { label: string; hits: number; total: number };

type Props = {
  columns: WorkflowColumn[];
  rows: WorkflowRow[];
  chosen: string[];
  levels: WorkflowLevel[];
  nUsed: number;
  nCoded: number;
  example: { row: string; column: string };
};

const STEP_MS = 4200;

export default function ResearchWorkflow({ columns, rows, chosen, levels, nUsed, nCoded, example }: Props) {
  const ref = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<{ row: string; column: string } | null>(null);

  const share = (l: WorkflowLevel) => Math.round((100 * l.hits) / l.total);
  const first = levels[0];
  const final = levels[levels.length - 1];
  const steps = [
    {
      title: "The table",
      text: "Each row is a case and each column a variable. Values come from the case's sources, and where the sources are silent the cell is left blank.",
    },
    {
      title: "Pick columns",
      text: "A question requires only some of the columns. The question above requires two of them, cost to adopt and what opposition achieved.",
    },
    {
      title: "Drop blanks",
      text: "Cases with a blank in either column are set aside. Among these eight, no one opposed the Argand lamp, and the sources for the astrolabe do not say how anyone received it.",
    },
    {
      title: "Compare",
      text: `The comparison is then run across every coded case with both values, ${nUsed} of ${nCoded}. Opposition achieved something in ${share(first)} percent of the cheapest technologies and ${share(final)} percent of the costliest.`,
    },
    {
      title: "Check a value",
      text: "Each value carries the coder's note and the sources on which it rests. Select any cell to read them, or open the case.",
    },
  ];
  const last = steps.length - 1;
  const running = playing && step < last;

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setPicked(null);
    setStep(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || step >= last) return;
    timer.current = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [playing, step, last]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (s: number) => {
    stop();
    setPicked(null);
    setStep(Math.max(0, Math.min(last, s)));
  };

  const isChosen = (key: string) => chosen.includes(key);
  const dropped = (row: WorkflowRow) => chosen.some((k) => row.cells[k]?.value == null);
  const focus = picked ?? (step === last ? example : null);
  const focusRow = focus ? rows.find((r) => r.id === focus.row) : null;
  const focusCol = focus ? columns.find((c) => c.key === focus.column) : null;
  const focusCell = focusRow && focusCol ? focusRow.cells[focusCol.key] : null;

  const maxShare = 1;
  const BAR_H = 130;

  return (
    <figure ref={ref} className="not-prose my-2 rounded-sm border border-border bg-paper px-3 pb-4 pt-4 font-sans sm:px-5">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm font-semibold text-ink">How to ask the data a question</p>
        <div className="flex shrink-0 gap-3 text-xs text-ink-faint">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="focus-ring rounded-sm underline decoration-border-strong underline-offset-4 hover:text-accent disabled:opacity-40 disabled:no-underline">
            Back
          </button>
          <button type="button" onClick={() => go(step + 1)} disabled={step === last} className="focus-ring rounded-sm underline decoration-border-strong underline-offset-4 hover:text-accent disabled:opacity-40 disabled:no-underline">
            Next
          </button>
          <button type="button" onClick={running ? stop : play} className="focus-ring rounded-sm underline decoration-border-strong underline-offset-4 hover:text-accent">
            {running ? "Pause" : "Replay"}
          </button>
        </div>
      </div>

      <ol className="mt-3 grid grid-cols-5 gap-1.5" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={i === step ? "step" : undefined}
              className={`focus-ring w-full rounded-sm text-left text-[0.7rem] leading-tight transition-colors duration-300 sm:text-xs ${
                i === step ? "font-semibold text-ink" : i < step ? "text-ink-muted" : "text-ink-faint"
              }`}
            >
              <span
                aria-hidden
                className="mb-1.5 block h-0.5 w-full transition-colors duration-300"
                style={{ background: i === step ? "var(--color-accent)" : i < step ? "var(--color-ink-faint)" : "var(--color-border)" }}
              />
              <span className="num">{i + 1}.</span> {s.title}
            </button>
          </li>
        ))}
      </ol>

      <p className="mt-3 min-h-[3.2rem] text-[0.92rem] leading-snug text-ink-muted" aria-live="polite">
        {steps[step].text}
      </p>

      <div className="relative mt-3">
        <div
          className={`overflow-x-auto transition-opacity duration-500 ${step === 3 ? "pointer-events-none opacity-0" : "opacity-100"}`}
          aria-hidden={step === 3}
        >
          <table className="w-full min-w-[40rem] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-strong">
                <th className="py-1.5 pr-2 font-semibold text-ink">Case</th>
                {columns.map((c) => {
                  const faded = step >= 1 && step <= 2 && !isChosen(c.key);
                  const lit = step >= 1 && step <= 2 && isChosen(c.key);
                  return (
                    <th
                      key={c.key}
                      className={`px-2 py-1.5 font-semibold transition-all duration-500 ${faded ? "text-ink-faint opacity-35" : "text-ink"} ${lit ? "bg-accent-soft" : ""}`}
                    >
                      {c.label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const out = step === 2 && dropped(r);
                return (
                  <tr key={r.id} className={`border-b border-border/70 transition-opacity duration-500 ${out ? "opacity-25" : ""}`}>
                    <th scope="row" className={`py-1 pr-2 font-normal text-ink ${out ? "line-through decoration-ink-faint" : ""}`}>
                      {r.title}
                    </th>
                    {columns.map((c) => {
                      const cell = r.cells[c.key];
                      const faded = step >= 1 && step <= 2 && !isChosen(c.key);
                      const lit = step >= 1 && step <= 2 && isChosen(c.key);
                      const blankHit = step === 2 && isChosen(c.key) && cell?.value == null;
                      const isFocus = focus?.row === r.id && focus?.column === c.key;
                      return (
                        <td key={c.key} className={`p-0 transition-all duration-500 ${lit ? "bg-accent-soft" : ""} ${faded ? "opacity-35" : ""}`}>
                          <button
                            type="button"
                            onClick={() => {
                              stop();
                              setPicked({ row: r.id, column: c.key });
                            }}
                            className={`focus-ring num w-full rounded-sm px-2 py-1 text-left hover:bg-paper-raised ${
                              isFocus ? "outline outline-2 outline-accent" : ""
                            } ${cell?.value == null ? "italic text-ink-faint" : "text-ink-muted"} ${blankHit ? "font-semibold text-accent-strong" : ""}`}
                            aria-label={`${r.title}, ${c.label}: ${cell?.value ?? "blank"}`}
                          >
                            {cell?.value ?? "blank"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div
          className={`absolute inset-0 flex flex-col justify-center transition-opacity duration-500 ${step === 3 ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={step !== 3}
        >
          <p className="mb-6 text-xs font-semibold text-ink">Share of opposed technologies where opposition achieved something, by cost to adopt</p>
          <div className="flex items-end gap-3 sm:gap-6" style={{ height: BAR_H + 56 }}>
            {levels.map((l) => {
              const frac = l.total ? l.hits / l.total : 0;
              return (
                <div key={l.label} className="flex flex-1 flex-col items-center justify-end">
                  <span className="num mb-1 text-xs font-semibold text-ink">{Math.round(frac * 100)}%</span>
                  <div
                    className="w-full max-w-16 rounded-t bg-accent transition-[height] duration-700 ease-out"
                    style={{ height: step === 3 ? (frac / maxShare) * BAR_H : 0 }}
                    title={`${l.label}: opposition achieved something in ${l.hits} of ${l.total} cases`}
                  />
                  <span className="mt-1.5 text-center text-[0.7rem] leading-tight text-ink">{l.label}</span>
                  <span className="num text-[0.7rem] text-ink-faint">
                    {l.hits} of {l.total}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`mt-3 min-h-[5.5rem] rounded-sm bg-paper-raised px-3 py-2.5 text-[0.85rem] leading-snug transition-opacity duration-300 ${focusCell ? "opacity-100" : "opacity-0"}`}>
        {focusRow && focusCol && focusCell && (
          <>
            <p className="font-semibold text-ink">
              {focusRow.title}, {focusCol.label.toLowerCase()}: {focusCell.value ?? "blank"}
              {focusCell.confidence && <span className="font-normal text-ink-faint"> · confidence {focusCell.confidence}</span>}
            </p>
            {focusCell.note && <p className="mt-1 text-ink-muted">Coder&apos;s note: {focusCell.note}</p>}
            <Link href={`/case/${focusRow.id}`} className="mt-1 inline-block text-ink underline decoration-border-strong underline-offset-2 hover:text-accent">
              Open the case and its sources
            </Link>
          </>
        )}
      </div>
    </figure>
  );
}
