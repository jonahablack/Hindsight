import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllCases, getCaseById } from "@/data/cases";
import {
  categoryLabels,
  reversibilityLabels,
  scaleLabels,
} from "@/data/taxonomy";
import ResearchStatusBadge from "@/components/ResearchStatusBadge";
import SocialAdjustmentMap from "@/components/SocialAdjustmentMap";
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

/** A numbered section with the numeral hanging in the left margin. */
function Section({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-border pt-7">
      <div className="flex gap-4 sm:gap-6">
        <span aria-hidden className="num w-6 shrink-0 pt-1 text-xs text-accent/60">
          {String(number).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif-display text-xl font-semibold text-ink">
            {title}
          </h2>
          <div className="mt-2.5 leading-relaxed text-ink-muted">{children}</div>
        </div>
      </div>
    </section>
  );
}

function RailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="label-caps text-ink-faint/70">{label}</dt>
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
        <p className="num text-xs text-accent/70">{caseItem.period}</p>
        <h1 className="mt-2.5 max-w-4xl font-serif-display text-4xl font-semibold leading-[1.1] text-ink sm:text-5xl">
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
              <span className="text-accent/90">
                {categoryLabels[caseItem.category]}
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

          <div className="mt-6 border-l border-accent/30 pl-4">
            <p className="label-caps text-ink-faint/70">Fact vs. framing</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {caseItem.caution}
            </p>
          </div>
        </aside>

        {/* Narrative */}
        <div className="order-1 min-w-0 lg:order-2">
          <div className="flex flex-col gap-7">
            <Section number={1} title="What arrived">
              <p className="drop-cap">
                <FootnoteText text={caseItem.whatArrived} />
              </p>
            </Section>

            <Section number={2} title="What it entered">
              <p><FootnoteText text={caseItem.whatItEntered} /></p>
            </Section>

            <Section number={3} title="The first promise">
              <p><FootnoteText text={caseItem.firstPromise} /></p>
            </Section>

            <Section number={4} title="The first resistance">
              <p><FootnoteText text={caseItem.firstResistance} /></p>
            </Section>

            <Section number={5} title="What had to change">
              <p><FootnoteText text={caseItem.whatHadToChange} /></p>
            </Section>

            <Section number={6} title="What people could not yet see">
              <p><FootnoteText text={caseItem.whatPeopleCouldNotYetSee} /></p>
            </Section>

            <Section number={7} title="The turning point">
              <p><FootnoteText text={caseItem.turningPoint} /></p>
            </Section>

            <Section number={8} title="Questions for the present">
              <ul className="flex flex-col gap-3">
                {caseItem.questionsForPresent.map((q) => (
                  <li
                    key={q}
                    className="border-l-2 border-accent/30 pl-4 font-serif-display text-lg leading-relaxed text-ink/90"
                  >
                    <FootnoteText text={q} />
                  </li>
                ))}
              </ul>
            </Section>
          </div>

          {/* Social Adjustment Map */}
          <div className="mt-12 border-t-2 border-border-strong pt-8">
            <h2 className="font-serif-display text-xl font-semibold text-ink">
              Social Adjustment Map
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-faint">
              A path from arrival to consequence. Stages often overlap or run
              in parallel.
            </p>
            <div className="mt-6">
              <SocialAdjustmentMap steps={caseItem.adjustmentMap} />
            </div>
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
                    <span aria-hidden className="num shrink-0 text-xs text-accent/60">
                      {i + 1}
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
