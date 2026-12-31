import type { Metadata } from "next";
import Link from "next/link";
import book from "@/research/codebook.json";

export const metadata: Metadata = {
  title: "Variables",
  description: "Definitions of every coded variable and the thresholds for each of its values.",
};

type Level = [string | number, string];
type Spec = {
  group: string;
  type: string;
  label: string;
  definition: string;
  levels?: Level[];
  framework?: string;
  codedUnder?: { version: string; wording: string };
  basis: { kind: "convention" | "framework" | "rationale"; text: string };
};

const BASIS: Record<Spec["basis"]["kind"], string> = {
  convention: "Established convention.",
  framework: "Published framework.",
  rationale: "Our definition.",
};

const GROUP_NAMES: Record<string, string> = {
  timing: "Timing",
  breakthrough: "Breakthrough",
  technology: "Technology",
  origin: "Origin",
  transition: "Transition",
  classification: "Classification codes",
  opposition: "Opposition",
  state: "State",
  diffusion: "Diffusion",
  "effects-economic": "Economic effects",
  "effects-political": "Political effects",
  "effects-social": "Social effects",
  "effects-cultural": "Cultural effects",
  "effects-general": "General effects",
};

const TYPE_NOTES: Record<string, string> = {
  year: "A year; before the common era is negative.",
  integer: "A whole number.",
  multi: "Every value that applies.",
  codes: "Every code that applies, most important first.",
  code: "One code.",
};

const REPO = "https://github.com/jonahablack/Hindsight/blob/main";

function show(v: string | number) {
  return typeof v === "number" ? String(v).replace("-", "−") : v;
}

export default function VariablesPage() {
  const vars = Object.entries(book.variables as unknown as Record<string, Spec>);
  const groups = (book.groups as string[]).map((g) => ({ key: g, vars: vars.filter(([, s]) => s.group === g) }));
  const tightened = vars.filter(([, s]) => s.codedUnder).length;
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-sm text-ink-faint">
        <Link href="/methodology" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
          Methodology
        </Link>
      </p>
      <h1 className="mt-2 font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">Variables</h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        Every case is coded on the same {vars.length} variables. Below is what each one measures and the threshold for
        each of its values. A value is left blank when the case&apos;s sources do not settle it.
      </p>

      <div className="mt-8 space-y-3 leading-relaxed text-ink-muted">
        <p>
          The coding procedure is described in{" "}
          <a href={`${REPO}/research/CODING.md`} target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
            How values are assigned
          </a>
          , and the rules for hard cases in the{" "}
          <a href={`${REPO}/research/CODEBOOK.md`} target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
            codebook
          </a>
          . The definitions on this page are also published in machine-readable form in{" "}
          <a href={`${REPO}/research/codebook.json`} target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
            codebook.json
          </a>
          .
        </p>
        <p>
          Each variable also says what its values rest on. Some follow an established convention, such as the UN&apos;s
          country groupings or a standard occupational classification. Some follow a concept defined in published
          research, with levels we set so that a source can settle them. The rest are our own definitions, each with
          the reason for it.
        </p>
        <p>
          We tightened {tightened} of these definitions after the first cases were coded.
          For those variables, the current codes still follow the earlier wording, which is shown beneath the new
          definition, until the cases are recoded.
        </p>
      </div>

      <nav aria-label="Groups" className="mt-8 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {groups.map((g) => (
          <a key={g.key} href={`#${g.key}`} className="text-ink-muted underline decoration-border-strong underline-offset-2 hover:text-accent">
            {GROUP_NAMES[g.key] ?? g.key}
          </a>
        ))}
      </nav>

      <div className="mt-10 flex flex-col gap-12">
        {groups.map((g) => (
          <section key={g.key} id={g.key} className="scroll-mt-24">
            <h2 className="border-b border-border pb-2 font-serif-display text-2xl font-semibold text-ink">
              {GROUP_NAMES[g.key] ?? g.key}
            </h2>
            <div className="mt-5 flex flex-col gap-7">
              {g.vars.map(([name, s]) => (
                <article key={name} id={name} className="scroll-mt-24">
                  <h3 className="font-semibold text-ink">
                    {s.label} <code className="ml-1 text-xs font-normal text-ink-faint">{name}</code>
                  </h3>
                  <p className="mt-1 leading-relaxed text-ink-muted">
                    {s.definition}
                    {TYPE_NOTES[s.type] && <span className="text-ink-faint"> {TYPE_NOTES[s.type]}</span>}
                  </p>
                  {s.levels && (
                    <dl className="mt-2 grid grid-cols-[minmax(2.5rem,auto)_1fr] gap-x-4 gap-y-1.5 border-l border-border pl-4 text-[0.95rem] leading-snug">
                      {s.levels.map(([v, text]) => (
                        <div key={String(v)} className="contents">
                          <dt className="num text-ink">{show(v)}</dt>
                          <dd className="text-ink-muted">{text}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-2 text-sm leading-snug text-ink-faint">
                    <span className="font-semibold text-ink-muted">{BASIS[s.basis.kind]}</span> {s.basis.text}
                  </p>
                  {s.codedUnder && (
                    <p className="mt-2 rounded-sm bg-paper-raised px-3 py-2 text-sm leading-snug text-ink-muted">
                      Current codes follow the earlier definition (v{s.codedUnder.version}), which read &ldquo;{s.codedUnder.wording}&rdquo;
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
