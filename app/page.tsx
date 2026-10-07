import Link from "next/link";
import { getAllCases, getCaseSummaries } from "@/data/cases";
import { categoryExamples, categoryGuidingQuestion, categoryLabels, categoryOrder } from "@/data/taxonomy";
import CaseIndexRow from "@/components/CaseIndexRow";
import SocialAdjustmentMap from "@/components/SocialAdjustmentMap";
import WhatChangedPathway from "@/components/WhatChangedPathway";

const featuredCaseId = "germ-theory-antisepsis-hospital-practice";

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

  const countByCategory = Object.fromEntries(
    categoryOrder.map((cat) => [cat, cases.filter((c) => c.category === cat).length])
  ) as Record<(typeof categoryOrder)[number], number>;

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b border-border-strong">
        <div className="paper-texture mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <h1 className="max-w-4xl font-serif-display text-5xl font-semibold leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
            An Archive of Disruptive Innovations
          </h1>
          <p className="mt-7 max-w-2xl text-xl leading-relaxed text-ink-muted">
            Mapping how historical societies adapted to the introduction and
            spread of new sciences and technologies.
          </p>
          <p className="mt-5 max-w-2xl leading-relaxed text-ink-faint">
            Over the course of history, many innovations have disrupted
            established ways of life, challenging predominant social habits,
            institutions, ways of thinking, and forms of authority. This
            project tracks the course of several notable innovations over the
            course of history including the circumstances that shaped their
            reception, manners of adaption and resistance, and the aftermath
            of their implementation.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href="/explore"
              className="focus-ring label-caps rounded-sm bg-accent px-6 py-3 text-paper transition-colors hover:bg-accent-strong"
            >
              Enter the index
            </Link>
            <Link
              href="/methodology"
              className="focus-ring label-caps rounded-sm border-b border-dotted border-ink-faint pb-1 text-ink-muted transition-colors hover:border-accent hover:text-accent"
            >
              Read the methodology
            </Link>
          </div>

          {/* Holdings line: gives the archive a sense of scale at a glance. */}
          <dl className="mt-14 flex flex-wrap gap-x-12 gap-y-5 border-t border-border pt-6">
            <div>
              <dt className="label-caps text-ink-faint/70">Cases</dt>
              <dd className="num mt-1 text-2xl text-ink">{cases.length}</dd>
            </div>
            <div>
              <dt className="label-caps text-ink-faint/70">Categories</dt>
              <dd className="num mt-1 text-2xl text-ink">{categoryOrder.length}</dd>
            </div>
            <div>
              <dt className="label-caps text-ink-faint/70">Span</dt>
              <dd className="num mt-1 text-2xl text-ink">
                {formatYear(earliest)}
                <span className="text-ink-faint"> – </span>
                {formatYear(latest)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Categories, as an index rather than a card grid */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-border-strong pb-2">
          <h2 className="font-serif-display text-2xl font-semibold text-ink">
            Start from a category
          </h2>
          <span className="label-caps text-ink-faint">What kind of thing arrived</span>
        </div>

        <div>
          {categoryOrder.map((cat, i) => (
            <Link
              key={cat}
              href={`/explore?category=${cat}`}
              className="index-row focus-ring group flex gap-4 border-b border-border px-3 py-5 sm:gap-6 sm:px-4"
            >
              <span aria-hidden className="num w-8 shrink-0 pt-1 text-xs text-ink-faint/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="sm:flex sm:items-baseline sm:gap-8">
                  <h3 className="min-w-0 font-serif-display text-lg font-semibold text-ink transition-colors group-hover:text-accent-strong sm:w-56 sm:shrink-0">
                    {categoryLabels[cat]}
                  </h3>
                  <p className="mt-1 min-w-0 flex-1 text-sm leading-relaxed text-ink-muted sm:mt-0">
                    {categoryGuidingQuestion[cat]}
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-faint/60">
                  {categoryExamples[cat]}
                </p>
              </div>
              <span className="num shrink-0 pt-1 text-xs text-ink-faint">
                {countByCategory[cat]}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured case */}
      <section className="border-y border-border-strong bg-paper-raised">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="label-caps text-accent">Featured case</p>
          <div className="mt-6 grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="num text-xs text-ink-faint">{featured.period}</p>
              <h3 className="mt-2 font-serif-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                {featured.title}
              </h3>
              <p className="mt-4 text-lg leading-relaxed text-ink-muted">
                {featured.subtitle}
              </p>
              <p className="mt-4 leading-relaxed text-ink-faint">
                {featured.whatArrived.replace(/\[\d+\]/g, "")}
              </p>
              <Link
                href={`/case/${featured.id}`}
                className="focus-ring label-caps mt-7 inline-block rounded-sm border-b border-dotted border-accent/60 pb-1 text-accent transition-colors hover:border-accent hover:text-accent-strong"
              >
                Read the full case →
              </Link>
            </div>
            <div className="border-l border-border-strong pl-6 lg:pl-10">
              <p className="label-caps mb-5 text-ink-faint/70">
                Social Adjustment Map
              </p>
              <SocialAdjustmentMap steps={featured.adjustmentMap} />
            </div>
          </div>
        </div>
      </section>

      {/* How to read a case */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <h2 className="border-b-2 border-border-strong pb-2 font-serif-display text-2xl font-semibold text-ink">
          How to read a case
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-3">
          {[
            {
              title: "Nine sections, one path",
              body: "Each case moves from what arrived, through the first promise and the first resistance, to what had to change and what people could not yet see.",
            },
            {
              title: "Grouped by category",
              body: "Cases are grouped by what kind of new thing arrived: a way of seeing, healing, communicating, measuring, making, knowing, or organizing.",
            },
            {
              title: "Sourced and labeled",
              body: "Every case shows its own research status and lists the sources behind it.",
            },
          ].map((item, i) => (
            <div key={item.title} className="flex gap-4">
              <span aria-hidden className="num shrink-0 pt-1 text-xs text-accent/60">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-serif-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
        <Link
          href="/methodology"
          className="focus-ring label-caps mt-8 inline-block rounded-sm border-b border-dotted border-accent/60 pb-1 text-accent transition-colors hover:border-accent hover:text-accent-strong"
        >
          Read the full methodology →
        </Link>
      </section>

      {/* What changed? interactive pathway */}
      <section className="border-y border-border-strong bg-paper-raised">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="font-serif-display text-2xl font-semibold text-ink">
            What changed?
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-muted">
            Every case in this archive follows the same rough path. Select a
            stage to see what it asks.
          </p>
          <div className="mt-8">
            <WhatChangedPathway />
          </div>
        </div>
      </section>

      {/* Recently added */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-2 border-border-strong pb-2">
          <h2 className="font-serif-display text-2xl font-semibold text-ink">
            Recently added
          </h2>
          <Link
            href="/explore"
            className="focus-ring label-caps rounded-sm border-b border-dotted border-accent/60 pb-0.5 text-accent transition-colors hover:border-accent hover:text-accent-strong"
          >
            All {cases.length} cases →
          </Link>
        </div>
        <div>
          {cases
            .slice(-8)
            .reverse()
            .map((c, i) => (
              <CaseIndexRow key={c.id} caseItem={c} index={i + 1} />
            ))}
        </div>
      </section>
    </div>
  );
}
