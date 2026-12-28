"use client";

import { useState } from "react";

export type LoadingRow = {
  trait: string;
  label: string;
  values: { value: number; ci: [number, number] }[];
};

const W = 360;
const ROW = 26;
const M = { top: 28, right: 14, bottom: 26, left: 172 };

/**
 * Factor loadings with 95% bootstrap intervals, one panel per factor.
 * A trait whose interval excludes zero and whose loading is at least 0.4 in
 * absolute value is drawn in ink; the rest are drawn faint.
 */
export default function LoadingChart({
  rows,
  factors,
}: {
  rows: LoadingRow[];
  factors: { index: number; name: string }[];
}) {
  const [hover, setHover] = useState<{ f: number; r: number } | null>(null);
  const H = M.top + rows.length * ROW + M.bottom;
  const x = (v: number) => M.left + ((v + 1) / 2) * (W - M.left - M.right);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {factors.map((f, fi) => (
        <figure key={f.index} className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Loadings on ${f.name}`}>
            <text x={M.left} y={14} className="fill-ink" style={{ font: "600 12px var(--font-franklin), sans-serif" }}>
              {f.name}
            </text>
            {[-1, -0.5, 0, 0.5, 1].map((t) => (
              <g key={t}>
                <line
                  x1={x(t)}
                  x2={x(t)}
                  y1={M.top - 6}
                  y2={H - M.bottom + 4}
                  stroke={t === 0 ? "var(--color-ink-faint)" : "var(--color-border)"}
                  strokeWidth={t === 0 ? 1 : 0.75}
                />
                <text
                  x={x(t)}
                  y={H - 8}
                  textAnchor="middle"
                  className="fill-ink-faint"
                  style={{ font: "500 10px var(--font-franklin), sans-serif" }}
                >
                  {t === 0 ? "0" : t.toFixed(1).replace("-", "−")}
                </text>
              </g>
            ))}
            {rows.map((r, ri) => {
              const { value, ci } = r.values[f.index];
              const strong = Math.abs(value) >= 0.4 && (ci[0] > 0 || ci[1] < 0);
              const y = M.top + ri * ROW + ROW / 2;
              const on = hover?.f === fi && hover.r === ri;
              return (
                <g
                  key={r.trait}
                  onMouseEnter={() => setHover({ f: fi, r: ri })}
                  onMouseLeave={() => setHover(null)}
                >
                  <rect x={0} y={y - ROW / 2} width={W} height={ROW} fill={on ? "var(--color-paper-raised)" : "transparent"} />
                  <text
                    x={M.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className={strong ? "fill-ink" : "fill-ink-faint"}
                    style={{ font: `${strong ? 600 : 400} 11.5px var(--font-franklin), sans-serif` }}
                  >
                    {r.label}
                  </text>
                  <line
                    x1={x(ci[0])}
                    x2={x(ci[1])}
                    y1={y}
                    y2={y}
                    stroke={strong ? "var(--color-ink)" : "var(--color-border)"}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={x(value)}
                    cy={y}
                    r={4.5}
                    fill={strong ? "var(--color-ink)" : "var(--color-ink-faint)"}
                    stroke="var(--color-paper)"
                    strokeWidth={2}
                  />
                </g>
              );
            })}
          </svg>
          {hover && hover.f === fi && (
            <div
              className="pointer-events-none absolute right-0 rounded-sm border border-border-strong bg-paper px-2.5 py-1.5 text-xs text-ink shadow-sm"
              style={{ top: `${((M.top + hover.r * ROW) / H) * 100}%`, fontFamily: "var(--font-franklin), sans-serif" }}
            >
              <span className="font-semibold">{rows[hover.r].label}</span>: {fmt(rows[hover.r].values[f.index].value)}
              <span className="text-ink-faint">
                {" "}
                (95% interval {fmt(rows[hover.r].values[f.index].ci[0])} to {fmt(rows[hover.r].values[f.index].ci[1])})
              </span>
            </div>
          )}
        </figure>
      ))}
    </div>
  );
}

function fmt(v: number) {
  return v.toFixed(2).replace("-", "−");
}
