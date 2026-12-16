import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllCases, getCaseById } from "@/data/cases";
import {
  categoryLabels,
  coursePhaseHelp,
  coursePhaseLabels,
  coursePhaseOrder,
  themeLabels,
  reversibilityLabels,
  scaleLabels,
} from "@/data/taxonomy";
import ResearchStatusBadge from "@/components/ResearchStatusBadge";
import FootnoteText from "@/components/FootnoteText";

export function generateStaticParams() {
  return getAllCases().map((c) => ({ id: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const caseItem = getCaseById(id);
  if (!caseItem) return { title: "Case not found" };
  return {
    title: caseItem.title,
    description: caseItem.subtitle,
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif-display text-xl font-semibold text-ink">{title}</h2>
      <div className="mt-2 max-w-[68ch] leading-relaxed text-ink-muted">{children}</div>
    </section>
  );
}

function RailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="label-caps text-ink-faint">{label}</dt>
      <dd className="mt-1 text-sm leading-snug text-ink-muted">{children}</dd>
    </div>
  );
}

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const caseItem = getCaseById(id);
  if (!caseItem) notFound();

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <Link
        href="/explore"
        className="focus-ring label-caps rounded-sm text-ink-faint transition-colors hover:text-accent"
      >
        ← Back to the index
      </Link>

      {/* Title block spans the full measure; the rail starts below it. */}
      <header className="mt-6 border-b border-border-strong pb-8">
        <p className="num label-caps text-ink-faint">{caseItem.period}</p>
        <h1 className="mt-2.5 max-w-4xl font-serif-display text-4xl font-medium leading-[1.1] tracking-tight text-ink sm:text-5xl">
          {caseItem.title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
          {caseItem.subtitle}
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
        {/* Metadata rail. On narrow screens it follows the narrative, so a
            reader meets the case before its catalogue data. */}
        <aside className="order-2 lg:order-1 lg:sticky lg:top-24 lg:self-start">
          <dl className="flex flex-col gap-5 border-l border-border-strong pl-4">
            <RailItem label="Classification">
              <span className="text-ink">{themeLabels[caseItem.theme]}</span>
              <span className="block text-ink-faint">
                in {categoryLabels[caseItem.category]}
              </span>
            </RailItem>
            <RailItem label="Geography">{caseItem.geography}</RailItem>
            <RailItem label="Scale">{scaleLabels[caseItem.scale]}</RailItem>
            <RailItem label="Reversibility">
              {reversibilityLabels[caseItem.reversibility]}
            </RailItem>
            <RailItem label="Status">
              <ResearchStatusBadge status={caseItem.researchStatus} />
            </RailItem>
          </dl>

          <div className="mt-6 border-l border-border-strong pl-4">
            <p className="label-caps text-ink-faint">Fact vs. framing</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {caseItem.caution}
            </p>
          </div>
        </aside>

        {/* Narrative */}
        <div className="order-1 min-w-0 lg:order-2">
          {/* The course, in the four phases of a transition. */}
          <nav
            aria-label="Phases of this case"
            className="mb-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3 text-sm"
          >
            {coursePhaseOrder.map((phase, i) => (
              <span key={phase} className="flex items-baseline gap-x-3">
                {i > 0 && <span aria-hidden className="text-border">—</span>}
                <a
                  href={`#${phase}`}
                  className="focus-ring rounded-sm text-ink-muted hover:text-accent hover:underline underline-offset-4"
                >
                  {coursePhaseLabels[phase]}
                </a>
              </span>
            ))}
            <Link
              href="/methodology#course"
              className="focus-ring ml-auto rounded-sm text-ink-faint underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
            >
              About these phases
            </Link>
          </nav>

          <div className="flex flex-col gap-9">
            {coursePhaseOrder.map((phase) => (
              <section key={phase} id={phase} className="scroll-mt-24">
                <h2 className="font-serif-display text-xl font-semibold text-ink">
                  {coursePhaseLabels[phase]}
                </h2>
                <p className="label-caps mt-0.5 text-ink-faint">{coursePhaseHelp[phase]}</p>
                <div className="mt-3 max-w-[68ch] space-y-4 leading-relaxed text-ink-muted">
                  {caseItem.course[phase].split(/\n\n+/).map((para, i) => (
                    <p key={i}>
                      <FootnoteText text={para} />
                    </p>
                  ))}
                </div>
              </section>
            ))}

            <Section title="Questions for the present">
              <ul className="flex flex-col gap-3">
                {caseItem.questionsForPresent.map((q) => (
                  <li
                    key={q}
                    className="border-l-2 border-border pl-4 text-lg italic leading-relaxed text-ink"
                  >
                    <FootnoteText text={q} />
                  </li>
                ))}
              </ul>
            </Section>
          </div>

          {/* Sources */}
          <div className="mt-12 border-t-2 border-border-strong pt-8">
            <h2 className="font-serif-display text-xl font-semibold text-ink">
              Sources
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-faint">
              {caseItem.uncertaintyNotes}
            </p>
            <ol className="mt-6 flex flex-col gap-3">
              {caseItem.sources.length === 0 ? (
                <li className="text-sm italic text-ink-faint">
                  No sources listed yet for this case.
                </li>
              ) : (
                caseItem.sources.map((s, i) => (
                  <li
                    key={i}
                    id={`source-${i + 1}`}
                    className="scroll-mt-24 flex gap-3 text-sm"
                  >
                    <span aria-hidden className="num w-5 shrink-0 text-right text-ink-faint">
                      {i + 1}.
                    </span>
                    <span className="min-w-0">
                      {s.url ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring rounded-sm text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                        >
                          {s.citation}
                        </a>
                      ) : (
                        <span className="text-ink">{s.citation}</span>
                      )}
                      {s.note && (
                        <span className="mt-0.5 block text-ink-faint">{s.note}</span>
                      )}
                    </span>
                  </li>
                ))
              )}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
