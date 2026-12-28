"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type ScatterPoint = {
  id: string;
  title: string;
  x: number;
  y: number;
  opposition: 0 | 1 | null;
};

const W = 680;
const H = 440;
const M = { top: 16, right: 16, bottom: 46, left: 54 };

/* Categorical slots 1 and 2 of the validated default palette; unknown is a context gray. */
const COLOR = { opposed: "#f47230", unopposed: "#257de0", unknown: "var(--color-ink-faint)" };

function groupOf(p: ScatterPoint) {
  return p.opposition === 1 ? "opposed" : p.opposition === 0 ? "unopposed" : "unknown";
}

export default function CaseScatter({
  points,
  xName,
  yName,
}: {
  points: ScatterPoint[];
  xName: string;
  yName: string;
}) {
  const [hover, setHover] = useState<ScatterPoint | null>(null);
  const ext = useMemo(() => {
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const pad = 0.25;
    return {
      x0: Math.floor((Math.min(...xs) - pad) * 2) / 2,
      x1: Math.ceil((Math.max(...xs) + pad) * 2) / 2,
      y0: Math.floor((Math.min(...ys) - pad) * 2) / 2,
      y1: Math.ceil((Math.max(...ys) + pad) * 2) / 2,
    };
  }, [points]);
  const sx = (v: number) => M.left + ((v - ext.x0) / (ext.x1 - ext.x0)) * (W - M.left - M.right);
  const sy = (v: number) => M.top + (1 - (v - ext.y0) / (ext.y1 - ext.y0)) * (H - M.top - M.bottom);
  const ticks = (a: number, b: number) => {
    const t: number[] = [];
    for (let v = Math.ceil(a); v <= Math.floor(b); v++) t.push(v);
    return t;
  };
  /* Draw unknown first, then the smaller unopposed group last so it stays visible. */
  const order = [...points].sort((a, b) => rank(a) - rank(b));
  const counts = {
    opposed: points.filter((p) => p.opposition === 1).length,
    unopposed: points.filter((p) => p.opposition === 0).length,
    unknown: points.filter((p) => p.opposition === null).length,
  };

  return (
    <figure className="relative">
      <div
        className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted"
        style={{ fontFamily: "var(--font-franklin), sans-serif" }}
      >
        <Key color={COLOR.opposed} label={`Opposition recorded (${counts.opposed})`} />
        <Key color={COLOR.unopposed} label={`No opposition recorded (${counts.unopposed})`} />
        <Key color={COLOR.unknown} hollow label={`Sources silent (${counts.unknown})`} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Cases plotted by ${xName} and ${yName}`}>
        {ticks(ext.x0, ext.x1).map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={M.top} y2={H - M.bottom} stroke={t === 0 ? "var(--color-ink-faint)" : "var(--color-border)"} strokeWidth={t === 0 ? 1 : 0.75} />
            <text x={sx(t)} y={H - M.bottom + 16} textAnchor="middle" className="fill-ink-faint" style={{ font: "500 10px var(--font-franklin), sans-serif" }}>
              {String(t).replace("-", "−")}
            </text>
          </g>
        ))}
        {ticks(ext.y0, ext.y1).map((t) => (
          <g key={`y${t}`}>
            <line x1={M.left} x2={W - M.right} y1={sy(t)} y2={sy(t)} stroke={t === 0 ? "var(--color-ink-faint)" : "var(--color-border)"} strokeWidth={t === 0 ? 1 : 0.75} />
            <text x={M.left - 8} y={sy(t) + 3} textAnchor="end" className="fill-ink-faint" style={{ font: "500 10px var(--font-franklin), sans-serif" }}>
              {String(t).replace("-", "−")}
            </text>
          </g>
        ))}
        <text x={(M.left + W - M.right) / 2} y={H - 8} textAnchor="middle" className="fill-ink-muted" style={{ font: "600 11px var(--font-franklin), sans-serif" }}>
          {xName} →
        </text>
        <text
          transform={`translate(14 ${(M.top + H - M.bottom) / 2}) rotate(-90)`}
          textAnchor="middle"
          className="fill-ink-muted"
          style={{ font: "600 11px var(--font-franklin), sans-serif" }}
        >
          {yName} →
        </text>
        {order.map((p) => {
          const g = groupOf(p);
          const on = hover?.id === p.id;
          return (
            <g key={p.id} onMouseEnter={() => setHover(p)} onMouseLeave={() => setHover(null)}>
              <circle cx={sx(p.x)} cy={sy(p.y)} r={12} fill="transparent" />
              <circle
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={on ? 6.5 : 5}
                fill={g === "unknown" ? "var(--color-paper)" : COLOR[g]}
                stroke={g === "unknown" ? COLOR.unknown : "var(--color-paper)"}
                strokeWidth={g === "unknown" ? 1.5 : 2}
              />
            </g>
          );
        })}
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute rounded-sm border border-border-strong bg-paper px-2.5 py-1.5 text-xs text-ink shadow-sm"
          style={{
            left: `${Math.min((sx(hover.x) / W) * 100, 62)}%`,
            top: `calc(${(sy(hover.y) / H) * 100}% + 2.2rem)`,
            fontFamily: "var(--font-franklin), sans-serif",
          }}
        >
          <span className="font-semibold">{hover.title}</span>
          <br />
          <span className="text-ink-faint">
            {xName} {fmt(hover.x)}, {yName.toLowerCase()} {fmt(hover.y)}
          </span>
        </div>
      )}
      <details className="mt-4 text-sm text-ink-muted" style={{ fontFamily: "var(--font-franklin), sans-serif" }}>
        <summary className="focus-ring cursor-pointer rounded-sm text-ink">Table of all {points.length} cases</summary>
        <table className="mt-3 w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-strong text-ink">
              <th className="py-1.5 pr-3 font-semibold">Case</th>
              <th className="num py-1.5 pr-3 text-right font-semibold">{xName}</th>
              <th className="num py-1.5 pr-3 text-right font-semibold">{yName}</th>
              <th className="py-1.5 font-semibold">Opposition</th>
            </tr>
          </thead>
          <tbody>
            {[...points]
              .sort((a, b) => a.title.localeCompare(b.title))
              .map((p) => (
                <tr key={p.id} className="border-b border-border">
                  <td className="py-1 pr-3">
                    <Link href={`/case/${p.id}`} className="focus-ring rounded-sm hover:text-accent hover:underline">
                      {p.title}
                    </Link>
                  </td>
                  <td className="num py-1 pr-3 text-right">{fmt(p.x)}</td>
                  <td className="num py-1 pr-3 text-right">{fmt(p.y)}</td>
                  <td className="py-1">{p.opposition === 1 ? "recorded" : p.opposition === 0 ? "none recorded" : "sources silent"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function rank(p: ScatterPoint) {
  return p.opposition === null ? 0 : p.opposition === 1 ? 1 : 2;
}

function fmt(v: number) {
  return v.toFixed(2).replace("-", "−");
}

function Key({ color, label, hollow }: { color: string; label: string; hollow?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="10" height="10" aria-hidden>
        <circle cx="5" cy="5" r="4" fill={hollow ? "var(--color-paper)" : color} stroke={color} strokeWidth={hollow ? 1.5 : 0} />
      </svg>
      {label}
    </span>
  );
}
