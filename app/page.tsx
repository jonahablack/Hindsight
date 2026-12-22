import Link from "next/link";
import { getAllCases, getCaseSummaries } from "@/data/cases";
import { Suspense } from "react";
import { categoryOrder, coursePhaseLabels, coursePhaseOrder } from "@/data/taxonomy";
import ClassificationTree from "@/components/ClassificationTree";

const featuredCaseId = "germ-theory-antisepsis-hospital-practice";

/** Facts from re-sourced cases; each is stated, with its source, in the case. */
const examples = [
  {
    id: "hindu-arabic-numerals-europe",
    year: "1299",
    text: "Florence's money-changers' guild barred its members from writing account-book entries in the new Hindu-Arabic numerals.",
  },
  {
    id: "colonial-boston-smallpox-inoculation-1721",
    year: "1721",
    text: "Zabdiel Boylston inoculated 247 Bostonians against smallpox. Six died, about 1 in 40; of those who caught it naturally, 1 in 6 or 7 died.",
  },
  {
    id: "ac-power-war-of-currents",
    year: "1889",
    text: "Harold Brown, who had electrocuted dogs in Thomas Edison's laboratory with equipment Edison lent him, argued in print that alternating current was too dangerous for city streets.",
  },
  {
    id: "internet-collapse-editorial-scarcity",
    year: "1998",
    text: "The Drudge Report, a website, revealed that Newsweek was holding Michael Isikoff's reporting on Monica Lewinsky.",
  },
];

/** The opening sentence of a phase, without its citation markers. */
function firstSentence(text: string) {
  const plain = text.replace(/\[\d+\]/g, "").split(/\n\n/)[0];
  return plain.split(/(?<=[.!?])\s+(?=[A-Z])/)[0];
}

function formatYear(year: number) {
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}

export default function HomePage() {
  // Only the featured case needs full narrative; the rest is index data.
  const featured = getAllCases().find((c) => c.id === featuredCaseId)!;
  const cases = getCaseSummaries();

  const years = cases.map((c) => c.periodStartYear);
  const earliest = Math.min(...years);
  const latest = Math.max(...years);


  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b border-border-strong">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="max-w-4xl font-serif-display text-5xl font-medium leading-[1.05] tracking-tight text-ink sm:text-6xl">
            An Archive of Disruptive Innovations
          </h1>
          <p className="mt-7 max-w-2xl text-xl leading-relaxed text-ink-muted">
            Case histories of new sciences and technologies: who adopted
            them, who opposed them, and which laws, trades, and habits
            changed around them.
          </p>
          <ul className="mt-8 max-w-2xl divide-y divide-border border-y border-border">
            {examples.map((ex) => (
              <li key={ex.id}>
                <Link
                  href={`/case/${ex.id}`}
                  className="focus-ring group flex gap-5 rounded-sm py-3 leading-relaxed text-ink-muted"
                >
                  <span className="num w-12 shrink-0 pt-px text-sm text-ink-faint">{ex.year}</span>
                  <span className="group-hover:text-ink">{ex.text}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href="/explore"
              className="focus-ring rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent"
            >
              Browse the cases
            </Link>
            <Link
              href="/methodology"
              className="underline decoration-1 underline-offset-4 focus-ring label-caps rounded-sm text-ink-muted transition-colors hover:text-accent"
            >
              Read the methodology
            </Link>
          </div>

          <p className="mt-12 border-t border-border pt-5 text-sm text-ink-faint">
            <span className="num">{cases.length}</span> cases in{" "}
            {categoryOrder.length} domains of life, from{" "}
            <span className="num">{formatYear(earliest)}</span> to{" "}
            <span className="num">{formatYear(latest)}</span>.
          </p>
        </div>
      </section>

      {/* Browse: the classification tree, compact enough to live on the home page */}
      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b-2 border-border-strong pb-2">
          <h2 className="font-serif-display text-2xl font-semibold text-ink">
            Find a case
          </h2>
          <Link
            href="/classification"
            className="focus-ring rounded-sm text-sm text-ink-muted underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
          >
            Open the full classification
          </Link>
        </div>
        <Suspense fallback={<div className="h-28" />}>
          <ClassificationTree cases={cases} syncUrl={false} />
        </Suspense>
      </section>

      {/* Featured case */}
      <section className="border-t border-border-strong bg-paper-raised">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="label-caps font-medium text-ink-faint">Featured case</p>
          <div className="mt-6 grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="num text-xs text-ink-faint">{featured.period}</p>
              <h3 className="mt-2 font-serif-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                {featured.title}
              </h3>
              <p className="mt-4 text-lg leading-relaxed text-ink-muted">
                {featured.subtitle}
              </p>

              <Link
                href={`/case/${featured.id}`}
                className="underline decoration-1 underline-offset-4 focus-ring label-caps mt-7 inline-block rounded-sm text-accent transition-colors hover:text-accent-strong"
              >
                Read the full case
              </Link>
            </div>
            <div className="border-l border-border-strong pl-6 lg:pl-10">
              <p className="label-caps mb-5 text-ink-faint">In four phases</p>
              <ol className="flex flex-col gap-5">
                {coursePhaseOrder.map((phase) => (
                  <li key={phase}>
                    <h4 className="font-serif-display font-semibold italic text-ink">
                      {coursePhaseLabels[phase]}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {firstSentence(featured.course[phase])}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
