import Link from "next/link";
import type { ReactNode } from "react";
import type { CaseComparison } from "@/types/case";
import {
  categoryLabels,
  themeLabels,
  reversibilityLabels,
  scaleLabels,
} from "@/data/taxonomy";
import ResearchStatusBadge from "./ResearchStatusBadge";

/** Compare view has no per-case source list to link to, so footnote markers are dropped rather than shown as dead links. */
function stripFootnotes(text: string) {
  return text.replace(/\[\d+\]/g, "");
}

interface CompareRow {
  label: string;
  render: (c: CaseComparison) => ReactNode;
}

const rows: CompareRow[] = [
  { label: "Domain", render: (c) => categoryLabels[c.category] },
  { label: "Theme", render: (c) => themeLabels[c.theme] },
  { label: "Scale", render: (c) => scaleLabels[c.scale] },
  { label: "Reversibility", render: (c) => reversibilityLabels[c.reversibility] },
  { label: "What arrived", render: (c) => stripFootnotes(c.whatArrived) },
  { label: "What it entered", render: (c) => stripFootnotes(c.whatItEntered) },
  { label: "First promise", render: (c) => stripFootnotes(c.firstPromise) },
  { label: "First resistance", render: (c) => stripFootnotes(c.firstResistance) },
  { label: "What had to change", render: (c) => stripFootnotes(c.whatHadToChange) },
  { label: "The turning point", render: (c) => stripFootnotes(c.turningPoint) },
  { label: "Questions for the present", render: (c) => (
      <ul className="list-disc space-y-1 pl-4">
        {c.questionsForPresent.map((q) => <li key={q}>{stripFootnotes(q)}</li>)}
      </ul>
    ) },
];

export default function CompareView({ cases }: { cases: CaseComparison[] }) {
  if (cases.length < 2) {
    return (
      <p className="border-y border-border py-10 text-center text-sm text-ink-muted">
        Select at least two cases to compare them side by side.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] table-fixed border-collapse text-sm">
        <caption className="label-caps mb-5 text-left text-ink-faint">
          Set side by side. No score, no rank.
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="label-caps w-36 border-b-2 border-border-strong pb-3 text-left align-bottom text-ink-faint"
            >
              Dimension
            </th>
            {cases.map((c) => (
              <th
                key={c.id}
                scope="col"
                className="border-b-2 border-border-strong px-4 pb-3 text-left align-bottom"
              >
                <p className="num mb-1 text-xs text-ink-faint">{c.period}</p>
                <Link
                  href={`/case/${c.id}`}
                  className="focus-ring rounded-sm font-serif-display text-base font-semibold text-ink transition-colors hover:text-accent-strong"
                >
                  {c.title}
                </Link>
                <div className="mt-2">
                  <ResearchStatusBadge status={c.researchStatus} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th
                scope="row"
                className="label-caps border-b border-border py-4 pr-4 text-left align-top text-ink-faint"
              >
                {row.label}
              </th>
              {cases.map((c) => (
                <td
                  key={c.id}
                  className="border-b border-border px-4 py-4 align-top leading-relaxed text-ink-muted"
                >
                  {row.render(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
