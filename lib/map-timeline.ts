import type { Case } from "../types/case";

export type TimeWindow = 100 | 500 | 1000;

/** Resolve the bounded dates in the archive's human-readable period labels. */
export function casePeriod(c: Pick<Case, "period" | "periodStartYear">) {
  const start = c.periodStartYear;
  // Notes often mention other dates that are not the period's endpoints.
  const period = (c.period ?? "").replace(/\([^)]*\)/g, "");
  if (/(?:[–—-]|\bto\b)\s*present\b/i.test(period)) {
    return { start, end: Math.max(start, new Date().getFullYear()) };
  }
  const endpoints = [...period.matchAll(/([–—-]|\bto\b|\bby\b)\s*(?:(early|mid|late|c\.)\s*)?(\d[\d,]*)(st|nd|rd|th)?(?:\s+(century|centuries|millennium|millennia))?(s)?\s*(BCE|BC|CE|AD)?/gi)];
  const endpoint = endpoints.at(-1);
  if (!endpoint) return { start, end: start };
  const [, , qualifier, value, , unit, decade, era] = endpoint;
  const prefix = period.slice(0, endpoint.index);
  // A trailing BCE applies to both years in "7000–6600 BCE". A later
  // "to"/"by"/"from" clause without an era uses the archive's CE convention.
  const bce = era ? /^(BCE|BC)$/i.test(era) : start < 0 && !/\b(to|by|from)\b/i.test(prefix + endpoint[1]);
  const number = Number(value.replaceAll(",", ""));
  let end = bce ? -number : number;
  if (unit) {
    const size = /^millenn/i.test(unit) ? 1000 : 100;
    const first = bce ? -number * size : (number - 1) * size;
    const offset = qualifier && /^(early|mid|late)$/i.test(qualifier)
      ? size * ({ early: 0.25, mid: 0.5, late: 0.75 }[qualifier.toLowerCase() as "early" | "mid" | "late"])
      : size - 1;
    end = first + offset;
  } else if (decade) {
    end += 9;
  }
  return { start, end: Math.max(start, Math.round(end)) };
}

export function casePeriodCenter(c: Pick<Case, "period" | "periodStartYear">) {
  const { start, end } = casePeriod(c);
  return Math.round(start + (end - start) / 2);
}

export function timelineBounds(cases: Pick<Case, "period" | "periodStartYear">[]) {
  const years = cases.flatMap((c) => Object.values(casePeriod(c))).filter(Number.isFinite);
  return years.length ? { min: Math.min(...years), max: Math.max(...years) } : { min: 0, max: 0 };
}

export function timelineWindow(center: number, window: TimeWindow) {
  const start = Math.round(center) - window / 2;
  return { start, end: start + window - 1 };
}

export function casesInTimeWindow<T extends Pick<Case, "period" | "periodStartYear">>(cases: T[], center: number, window: TimeWindow) {
  const range = timelineWindow(center, window);
  return cases.filter((c) => {
    const period = casePeriod(c);
    return Number.isFinite(period.start) && period.start <= range.end && period.end >= range.start;
  });
}

export function formatTimelineYear(year: number) {
  if (year === 0) return "Turn of the era";
  return year < 0 ? `${Math.abs(year).toLocaleString("en-US")} BCE` : `${year.toLocaleString("en-US")} CE`;
}
