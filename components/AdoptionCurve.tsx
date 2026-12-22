"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Share of US dwellings and farms with electric service, 1907–1956.
 * Source: Bureau of the Census, Historical Statistics of the United States,
 * Colonial Times to 1970 (1975), series S 109 and S 110, p. 827.
 * Values are transcribed from the table; years the table skips are skipped here.
 */
const homes: [number, number][] = [
  [1907, 8.0], [1912, 15.9], [1917, 24.3], [1920, 34.7], [1921, 37.8],
  [1922, 40.0], [1923, 44.2], [1924, 48.6], [1925, 53.2], [1926, 57.9],
  [1927, 63.1], [1928, 65.0], [1929, 67.9], [1930, 68.2], [1931, 67.4],
  [1932, 67.0], [1933, 66.7], [1934, 67.1], [1935, 68.0], [1936, 70.3],
  [1937, 73.1], [1938, 74.9], [1939, 77.3], [1940, 78.7], [1941, 80.0],
  [1942, 81.2], [1943, 81.3], [1944, 84.0], [1945, 85.0], [1946, 85.5],
  [1947, 86.2], [1948, 89.6], [1949, 93.0], [1950, 94.0], [1951, 95.2],
  [1952, 96.1], [1953, 97.2], [1954, 97.9], [1955, 98.4], [1956, 98.8],
];

const farms: [number, number][] = [
  [1920, 1.6], [1921, 2.0], [1922, 2.5], [1923, 3.0], [1924, 3.5],
  [1925, 3.9], [1926, 4.8], [1927, 5.9], [1928, 7.3], [1929, 9.2],
  [1930, 10.4], [1931, 10.7], [1932, 11.2], [1933, 11.8], [1934, 12.1],
  [1935, 12.6], [1936, 14.5], [1937, 18.3], [1938, 23.9], [1939, 27.4],
  [1940, 32.6], [1941, 35.0], [1942, 37.8], [1943, 40.0], [1944, 42.2],
  [1945, 48.0], [1946, 53.3], [1947, 60.2], [1948, 66.8], [1949, 72.9],
  [1950, 77.7], [1951, 82.2], [1952, 86.9], [1953, 91.4], [1954, 93.0],
  [1955, 94.4], [1956, 95.9],
];

/** Phase boundaries are an editorial reading of the all-dwellings line. */
const phases = [
  { label: "Predevelopment", from: 1880, to: 1907 },
  { label: "Take-off", from: 1907, to: 1920 },
  { label: "Acceleration", from: 1920, to: 1940 },
  { label: "Stabilization", from: 1940, to: 1960 },
];

type Marker = { year: number; value: number; text: ReactNode };

const START = 1880;
const END = 1960;
const DURATION_MS = 9000;

/** Viewbox width at full size; narrower screens get a narrower viewbox, so text stays legible. */
const W_MAX = 720;
const W_MIN = 430;
const H = 340;
const M = { top: 34, right: 66, bottom: 30, left: 40 };

function scales(W: number) {
  const x = (year: number) => M.left + ((year - START) / (END - START)) * (W - M.left - M.right);
  const y = (pct: number) => M.top + (1 - pct / 100) * (H - M.top - M.bottom);
  const path = (series: [number, number][]) =>
    series.map(([yr, v], i) => `${i ? "L" : "M"}${x(yr).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return { x, y, path };
}

function valueAt(series: [number, number][], year: number) {
  if (year < series[0][0]) return null;
  for (let i = 1; i < series.length; i++) {
    const [y0, v0] = series[i - 1];
    const [y1, v1] = series[i];
    if (year <= y1) return v0 + ((year - y0) / (y1 - y0)) * (v1 - v0);
  }
  return series[series.length - 1][1];
}

function nearest(series: [number, number][], year: number) {
  let best: [number, number] | null = null;
  for (const p of series) if (!best || Math.abs(p[0] - year) < Math.abs(best[0] - year)) best = p;
  return best && Math.abs(best[0] - year) <= 3 ? best : null;
}

export default function AdoptionCurve({ markers }: { markers: Marker[] }) {
  const ref = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const frame = useRef(0);
  const [year, setYear] = useState(START);
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [W, setW] = useState(W_MAX);
  const { x, y, path } = scales(W);
  /** Text scale: 1 at full width, larger on a phone. */
  const k = W < W_MAX ? 1.12 : 1;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ro = new ResizeObserver(([entry]) => {
      const px = entry.contentRect.width;
      setW(Math.round(Math.min(W_MAX, Math.max(W_MIN, px * 1.15))));
    });
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setYear(END);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / DURATION_MS);
      setYear(START + t * (END - START));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || started) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          play();
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play, started]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const done = year >= END;
  const activePhase = phases.find((p) => year >= p.from && year < p.to) ?? phases[phases.length - 1];
  const shown = markers.filter((m) => m.year <= year);
  const latest = shown[shown.length - 1];
  const headValue = valueAt(homes, Math.min(year, 1956));

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * W;
    const yr = Math.round(START + ((sx - M.left) / (W - M.left - M.right)) * (END - START));
    setHoverYear(yr >= 1905 && yr <= Math.min(1958, year) ? yr : null);
  };

  const hHome = hoverYear != null ? nearest(homes, hoverYear) : null;
  const hFarm = hoverYear != null ? nearest(farms, hoverYear) : null;
  const hYear = hHome?.[0] ?? hFarm?.[0];

  return (
    <figure ref={ref} className="not-prose my-2 rounded-sm border border-border bg-paper px-3 pb-4 pt-4 sm:px-5">
      <div className="flex items-baseline justify-between gap-4 font-sans">
        <p className="text-sm font-semibold text-ink">
          Share of US homes and farms with electric service, 1882–1956
        </p>
        <button
          type="button"
          onClick={play}
          className="focus-ring shrink-0 rounded-sm text-xs text-ink-faint underline decoration-border-strong underline-offset-4 hover:text-accent"
        >
          {done ? "Replay" : "Restart"}
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 w-full touch-none select-none font-sans"
        role="img"
        aria-label="Line chart. The share of US homes with electric service rose from 8 percent in 1907 to 35 percent in 1920 and 68 percent in 1930, stayed near 68 percent until 1935, and reached 99 percent in 1956. Farms followed about twenty years behind, from 1.6 percent in 1920 to 96 percent in 1956."
        onPointerMove={onMove}
        onPointerLeave={() => setHoverYear(null)}
      >
        <defs>
          <clipPath id="adoption-reveal">
            <rect x={0} y={0} width={x(Math.min(year, END))} height={H} />
          </clipPath>
        </defs>

        {phases.map((p, i) => {
          const reached = year >= p.from;
          const active = p === activePhase && !done;
          return (
            <g key={p.label}>
              <rect
                x={x(p.from)}
                y={M.top - 22}
                width={x(p.to) - x(p.from)}
                height={H - M.bottom - M.top + 22}
                fill={active ? "var(--color-accent-soft)" : i % 2 ? "var(--color-paper-raised)" : "transparent"}
                style={{ transition: "fill 400ms ease" }}
              />
              <text
                x={x(p.from) + 6}
                y={M.top - 8}
                fontSize={W < 560 ? 10.5 : 11}
                fontWeight={active ? 700 : 500}
                fill={reached ? "var(--color-ink)" : "var(--color-ink-faint)"}
                opacity={reached ? 1 : 0.45}
                style={{ transition: "opacity 400ms ease" }}
              >
                {p.label}
              </text>
            </g>
          );
        })}

        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={M.left} x2={W - M.right} y1={y(v)} y2={y(v)} stroke="var(--color-border)" strokeWidth={v === 0 ? 1 : 0.6} />
            <text x={M.left - 6} y={y(v) + 3.5} fontSize={10 * k} textAnchor="end" fill="var(--color-ink-faint)">
              {v}%
            </text>
          </g>
        ))}
        {[1880, 1900, 1920, 1940, 1960].map((yr) => (
          <text key={yr} x={x(yr)} y={H - M.bottom + 16} fontSize={10 * k} textAnchor="middle" fill="var(--color-ink-faint)">
            {yr}
          </text>
        ))}

        <g clipPath="url(#adoption-reveal)">
          <path d={path(farms)} fill="none" stroke="var(--color-navy)" strokeWidth={2} strokeDasharray="5 3" strokeLinejoin="round" />
          <path d={path(homes)} fill="none" stroke="var(--color-accent)" strokeWidth={2.25} strokeLinejoin="round" />
        </g>
        {done && (
          <g style={{ animation: "gentle-fade-in 400ms ease both" }}>
            <text x={x(1960) + 4} y={y(98.8) - 2} fontSize={11 * k} fill="var(--color-ink)">All homes</text>
            <text x={x(1960) + 4} y={y(95.9) + 12} fontSize={11 * k} fill="var(--color-ink-muted)">Farms</text>
          </g>
        )}

        {year < 1907 && (
          <text x={x(1894)} y={y(4)} fontSize={10 * k} textAnchor="middle" fill="var(--color-ink-faint)">
            No national figures before 1907
          </text>
        )}

        {headValue != null && year < END && year <= 1956.5 && (
          <circle cx={x(Math.min(year, 1956))} cy={y(headValue)} r={4} fill="var(--color-accent)" stroke="var(--color-paper)" strokeWidth={2} />
        )}

        {markers.map((m, i) =>
          m.year <= year ? (
            <g key={i} style={{ animation: "gentle-fade-in 400ms ease both" }}>
              <circle cx={x(m.year)} cy={y(m.value)} r={8 * k} fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth={1.25} />
              <text x={x(m.year)} y={y(m.value) + 3.5 * k} fontSize={10 * k} fontWeight={700} textAnchor="middle" fill="var(--color-ink)">
                {i + 1}
              </text>
            </g>
          ) : null,
        )}

        {hYear != null && (
          <g pointerEvents="none">
            <line x1={x(hYear)} x2={x(hYear)} y1={M.top} y2={H - M.bottom} stroke="var(--color-ink-faint)" strokeWidth={1} />
            <rect
              x={Math.min(x(hYear) + 8, W - M.right - 112)}
              y={M.top + 4}
              width={112}
              height={hFarm ? 50 : 34}
              rx={2}
              fill="var(--color-paper)"
              stroke="var(--color-border)"
            />
            <text x={Math.min(x(hYear) + 16, W - M.right - 104)} y={M.top + 19} fontSize={11 * k} fontWeight={700} fill="var(--color-ink)">
              {hYear}
            </text>
            {hHome && (
              <text x={Math.min(x(hYear) + 16, W - M.right - 104)} y={M.top + 33} fontSize={11 * k} fill="var(--color-ink-muted)">
                Homes {hHome[1].toFixed(1)}%
              </text>
            )}
            {hFarm && (
              <text x={Math.min(x(hYear) + 16, W - M.right - 104)} y={M.top + 47} fontSize={11 * k} fill="var(--color-ink-muted)">
                Farms {hFarm[1].toFixed(1)}%
              </text>
            )}
          </g>
        )}
      </svg>

      <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-sans text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <svg width="22" height="6" aria-hidden><line x1="0" y1="3" x2="22" y2="3" stroke="var(--color-accent)" strokeWidth="2.25" /></svg>
          All homes
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="22" height="6" aria-hidden><line x1="0" y1="3" x2="22" y2="3" stroke="var(--color-navy)" strokeWidth="2" strokeDasharray="5 3" /></svg>
          Farms
        </span>
      </div>

      <ol className="mt-4 space-y-2 text-[0.95rem] leading-relaxed">
        {markers.map((m, i) => {
          const visible = m.year <= year;
          return (
            <li
              key={i}
              className={`flex gap-3 transition-colors duration-300 ${visible ? (m === latest && !done ? "text-ink" : "text-ink-muted") : "text-ink-faint opacity-40"}`}
            >
              <span className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current font-sans text-[0.7rem] font-bold">
                {i + 1}
              </span>
              <span>{m.text}</span>
            </li>
          );
        })}
      </ol>

      <details className="mt-4 font-sans text-xs text-ink-muted">
        <summary className="focus-ring w-fit cursor-pointer rounded-sm hover:text-ink">Data table</summary>
        <table className="mt-2 w-full max-w-sm text-left">
          <thead>
            <tr className="border-b border-border text-ink">
              <th className="py-1 font-semibold">Year</th>
              <th className="py-1 font-semibold">All homes</th>
              <th className="py-1 font-semibold">Farms</th>
            </tr>
          </thead>
          <tbody className="num">
            {homes.map(([yr, v]) => {
              const f = farms.find((p) => p[0] === yr);
              return (
                <tr key={yr} className="border-b border-border/60">
                  <td className="py-0.5">{yr}</td>
                  <td className="py-0.5">{v.toFixed(1)}%</td>
                  <td className="py-0.5">{f ? `${f[1].toFixed(1)}%` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
