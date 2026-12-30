"use client";

import Link from "next/link";
import { useState } from "react";

export type ScorePoint = { id: string; title: string; x: number; group: string };
export type ScoreGroup = { key: string; label: string };

type Props = {
  points: ScorePoint[];
  groups: ScoreGroup[];
  title: string;
  description: string;
  groupHeading: string;
};

const W = 640;
const ROW = 52;
const M = { top: 10, right: 16, bottom: 34, left: 150 };
const X0 = -2.5;
const X1 = 2.5;

export default function ScoreStrip({ points, groups, title, description, groupHeading }: Props) {
  const [hover, setHover] = useState<ScorePoint | null>(null);
  const H = M.top + ROW * groups.length + M.bottom;
  const x = (v: number) => M.left + ((v - X0) / (X1 - X0)) * (W - M.left - M.right);
  const rowY = (i: number) => M.top + ROW * i + ROW / 2;
  const byGroup = groups.map((g) => points.filter((p) => p.group === g.key).sort((a, b) => a.x - b.x));
  const mean = (ps: ScorePoint[]) => ps.reduce((t, p) => t + p.x, 0) / ps.length;

  return (
    <figure className="not-prose font-sans">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full select-none" role="img" aria-label={description}>
          {[-2, -1, 0, 1, 2].map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={M.top} y2={H - M.bottom} stroke="var(--color-border)" strokeWidth={t === 0 ? 1 : 0.6} />
              <text x={x(t)} y={H - M.bottom + 15} fontSize={11} textAnchor="middle" fill="var(--color-ink-faint)">
                {t.toString().replace("-", "−")}
              </text>
            </g>
          ))}
          <text x={x(0)} y={H - 4} fontSize={11} fontWeight={600} textAnchor="middle" fill="var(--color-ink-muted)">
            Cost-and-difficulty score (0 = average case) →
          </text>
          {groups.map((l, i) => {
            const ps = byGroup[i];
            const m = ps.length ? mean(ps) : null;
            return (
              <g key={l.key}>
                <text x={M.left - 12} y={rowY(i) - 2} fontSize={12} textAnchor="end" fill="var(--color-ink)">
                  {l.label}
                </text>
                <text x={M.left - 12} y={rowY(i) + 13} fontSize={11} textAnchor="end" fill="var(--color-ink-faint)">
                  {ps.length} cases
                </text>
                {m != null && (
                  <line x1={x(m)} x2={x(m)} y1={rowY(i) - 17} y2={rowY(i) + 17} stroke="var(--color-ink)" strokeWidth={2} />
                )}
                {ps.map((p, k) => {
                  const dy = ((k % 3) - 1) * 8;
                  const on = hover?.id === p.id;
                  return (
                    <g key={p.id} onPointerEnter={() => setHover(p)} onPointerLeave={() => setHover(null)}>
                      <circle cx={x(p.x)} cy={rowY(i) + dy} r={12} fill="transparent" />
                      <circle
                        cx={x(p.x)}
                        cy={rowY(i) + dy}
                        r={on ? 6 : 4.5}
                        fill="var(--color-accent)"
                        fillOpacity={on ? 1 : 0.8}
                        stroke="var(--color-paper)"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
        {hover && (
          <div
            className="pointer-events-none absolute rounded-sm border border-border bg-paper px-2 py-1 text-xs text-ink shadow-sm"
            style={{ left: `${(x(hover.x) / W) * 100}%`, top: 0, transform: "translateX(-50%)" }}
          >
            <span className="font-semibold">{hover.title}</span> · {hover.x.toFixed(2).replace("-", "−")}
          </div>
        )}
      </div>
      <p className="mt-1 text-xs text-ink-faint">Each dot is a case; the dark line marks each group&apos;s average.</p>
      <details className="mt-2 text-xs text-ink-muted">
        <summary className="focus-ring w-fit cursor-pointer rounded-sm hover:text-ink">Table of the {points.length} cases</summary>
        <table className="mt-2 w-full max-w-lg text-left">
          <thead>
            <tr className="border-b border-border text-ink">
              <th className="py-1 font-semibold">Case</th>
              <th className="py-1 font-semibold">{groupHeading}</th>
              <th className="py-1 text-right font-semibold">Score</th>
            </tr>
          </thead>
          <tbody>
            {groups.flatMap((l, i) =>
              byGroup[i].map((p) => (
                <tr key={p.id} className="border-b border-border/60">
                  <td className="py-0.5">
                    <Link href={`/case/${p.id}`} className="underline decoration-border-strong underline-offset-2 hover:text-accent">
                      {p.title}
                    </Link>
                  </td>
                  <td className="py-0.5">{l.label}</td>
                  <td className="num py-0.5 text-right">{p.x.toFixed(2).replace("-", "−")}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
