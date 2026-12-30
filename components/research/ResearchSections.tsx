import type { ReactNode } from "react";
import Link from "next/link";
import LoadingChart, { type LoadingRow } from "@/components/research/LoadingChart";
import ScoreStrip, { type ScorePoint } from "@/components/research/ScoreStrip";
import ResearchWorkflow, { type WorkflowColumn, type WorkflowRow } from "@/components/research/ResearchWorkflow";
import { cases } from "@/data/cases";
import result from "@/data/analysis/technology-traits.json";
import coding from "@/data/coding.json";

const TRAIT_LABELS: Record<string, string> = {
  novelty: "Novelty",
  infrastructureDependence: "Needs outside infrastructure",
  trialability: "Easy to try",
  networkEffects: "Network effects",
  standardRequired: "Needs a shared standard",
  knowledgeBase: "Rests on science",
  relativeAdvantage: "Clear advantage",
  compatibility: "Fits existing practice",
  complexity: "Complexity",
  observability: "Results visible",
  adoptionCost: "Cost to adopt",
  pervasiveness: "Used across many fields",
};

const FACTORS = [
  { index: 0, name: "Cost and difficulty" },
  { index: 1, name: "Reliance on other users" },
];

type Named = { id: string; title: string };
type CodedValue = { value: unknown; confidence?: string; note?: string };

const WORKFLOW_CASES = [
  "stethoscope-mediated-listening",
  "hangul-alphabet-joseon-korea",
  "barbed-wire-enclosing-the-plains",
  "argand-lamp-whale-oil-lighting",
  "astrolabe",
  "gunpowder",
  "shipping-container-us-ports",
  "wusong-railway-qing-china",
];

// Ordinal labels only, pending the v0.2.5 definition of adoptionCost.
const COST_LABELS = ["Very low", "Low", "High", "Very high"];
const OUTCOME_LABELS: Record<string, string> = {
  "no-effect": "No effect",
  delayed: "Delayed it",
  modified: "Changed it",
  restricted: "Restricted it",
  blocked: "Stopped it",
};
const COMPLEXITY_LABELS = ["Simple", "Needs instruction", "Needs specialists"];

const WORKFLOW_COLUMNS: (WorkflowColumn & { show: (v: unknown) => string })[] = [
  { key: "inventionYear", label: "Invented", show: (v) => (Number(v) < 0 ? `${-Number(v)} BCE` : String(v)) },
  { key: "adoptionCost", label: "Cost to adopt", show: (v) => COST_LABELS[Number(v)] },
  { key: "complexity", label: "Complexity", show: (v) => COMPLEXITY_LABELS[Number(v)] },
  { key: "networkEffects", label: "Network effects", show: (v) => (v ? "Yes" : "No") },
  { key: "oppositionPresent", label: "Opposed", show: (v) => (v ? "Yes" : "No") },
  { key: "oppositionOutcome", label: "Opposition achieved", show: (v) => OUTCOME_LABELS[String(v)] ?? String(v) },
];

const titleById = new Map(cases.map((c) => [c.id, c.title]));

type CodingEntry = { variables: Record<string, CodedValue> };
const codingById = coding as unknown as Record<string, CodingEntry>;
const nVariables = Object.keys(Object.values(codingById)[0]?.variables ?? {}).length;

export default function ResearchSections({ rogers }: { rogers: ReactNode }) {
  const r = result;
  const rows: LoadingRow[] = r.traits.map((t) => ({
    trait: t,
    label: TRAIT_LABELS[t] ?? t,
    values: (r.loadings as Record<string, { value: number; ci: number[] }[]>)[t].map((v) => ({
      value: v.value,
      ci: [v.ci[0], v.ci[1]] as [number, number],
    })),
  }));
  const countries = new Set<string>();
  for (const s of r.scores) {
    const v = codingById[s.id]?.variables.countryOfCase?.value;
    if (Array.isArray(v)) v.forEach((c) => countries.add(String(c)));
  }
  const caseLink = (p: Named) => (
    <Link key={p.id} href={`/case/${p.id}`} className="underline decoration-border-strong underline-offset-2 hover:text-accent">
      {p.title}
    </Link>
  );
  const list = (ps: Named[]) =>
    ps.map((p, i) => (
      <span key={p.id}>
        {i > 0 && (i === ps.length - 1 ? (ps.length === 2 ? " and " : ", and ") : ", ")}
        {caseLink(p)}
      </span>
    ));

  const H2 = "font-serif-display text-lg font-semibold text-ink";
  const ext = (href: string, text: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
      {text}
    </a>
  );


  const wfRows: WorkflowRow[] = WORKFLOW_CASES.map((id) => {
    const v = codingById[id].variables;
    return {
      id,
      title: titleById.get(id) ?? id,
      cells: Object.fromEntries(
        WORKFLOW_COLUMNS.map((c) => {
          const cv = v[c.key];
          return [c.key, { value: cv?.value == null ? null : c.show(cv.value), confidence: cv?.confidence, note: cv?.note }];
        }),
      ),
    };
  });
  const allCoded = Object.values(codingById);
  const both = allCoded.filter((e) => e.variables.adoptionCost?.value != null && e.variables.oppositionOutcome?.value != null);
  const levels = COST_LABELS.map((label, i) => {
    const at = both.filter((e) => e.variables.adoptionCost.value === i);
    return { label, total: at.length, hits: at.filter((e) => e.variables.oppositionOutcome.value !== "no-effect").length };
  });

  const REPO = "https://github.com/jonahablack/Hindsight/blob/main";
  const P = "mt-3 leading-relaxed text-ink-muted";
  const o = r.oppositionOutcome;
  const third = (name: string) => o.thirds.find((t) => t.third === name)!;
  const share = (t: { n: number; achieved: number }) => `${Math.round((100 * t.achieved) / t.n)} percent`;
  const chance = (p: number) => (p < 0.01 ? "less than once in 100 tries" : `about ${Math.round(p * 100)} times in 100 tries`);
  const stripPoints: ScorePoint[] = r.scores
    .filter((s) => s.oppositionOutcome != null)
    .map((s) => ({
      id: s.id,
      title: titleById.get(s.id) ?? s.id,
      x: s.scores[0],
      group: s.oppositionOutcome === "no-effect" ? "none" : "some",
    }));
  const cheapHit = list([
    { id: "hangul-alphabet-joseon-korea", title: "the Korean alphabet" },
    { id: "paper-money-tang-song-china", title: "paper money in China" },
  ]);
  const costlyMiss = list([
    { id: "railways-british-india", title: "railways in British India" },
    { id: "canal-mesopotamia-to-railroad-decline", title: "the canal" },
  ]);

  return (
    <>
      <section id="coding" className="scroll-mt-24">
        <h2 className={H2}>Coding the cases</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          We code every case on the same {nVariables} variables&mdash;covering the invention, adoption, opposition,
          the state&apos;s role, and outcomes. Every value cites the case sources; if a detail isn&apos;t settled, we
          leave it blank. Language-model agents do the coding from a written codebook. To check their work, agents
          code a random quarter of the cases twice, blind, and we settle disagreements against the sources. Still,
          two agents can share the same blind spots, so humans will recode a sample before we publish anything as a
          finding. So far, we have coded {r.nCasesCoded} cases across {countries.size} present-day countries. See{" "}
          {ext(`${REPO}/research/CODING.md`, "How values are assigned")}, the{" "}
          <Link href="/methodology/variables" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
            definitions of every variable
          </Link>
          , and the {ext(`${REPO}/research/CODEBOOK.md`, "codebook")} for details.
        </p>
      </section>

      <section id="research" className="scroll-mt-24">
        <h2 className={H2}>Using the data</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          To use the dataset, you start with a question, pull the variables you need, and drop any cases with blank
          entries. Take this one.
        </p>
        <p className="mt-3 border-l-2 border-accent pl-4 text-lg font-semibold text-ink">{o.question}</p>
        <p className={P}>
          A canal or a railway might seem the easier target, since someone has to approve and pay for it, while a
          cheap tool can pass from hand to hand. There are at least two ways to find out.
        </p>

        <h3 className="mt-7 font-semibold text-ink">A simple tally</h3>
        <p className="mt-2 leading-relaxed text-ink-muted">
          The simplest approach compares one coded variable, cost to adopt, with what the opposition achieved, as
          the walkthrough below shows with eight cases.
        </p>
        <div className="mt-5">
          <ResearchWorkflow
            columns={WORKFLOW_COLUMNS.map(({ key, label }) => ({ key, label }))}
            rows={wfRows}
            chosen={["adoptionCost", "oppositionOutcome"]}
            levels={levels}
            nUsed={both.length}
            nCoded={allCoded.length}
            example={{ row: "barbed-wire-enclosing-the-plains", column: "adoptionCost" }}
          />
        </div>
        <p className="mt-5 leading-relaxed text-ink-muted">
          Opposition counts as achieving something if it delayed a technology, forced a change in it, restricted it
          by law, or stopped it. By that measure, opposition achieved something against {levels[0].hits} of the{" "}
          {levels[0].total} technologies rated very low in cost but only {levels[3].hits} of the {levels[3].total}{" "}
          rated very high. Yet the tally rests on a single judgment per case, and cost alone says little about how
          hard a technology was to take up.
        </p>

        <h3 className="mt-7 font-semibold text-ink">A combined score</h3>
        <p className="mt-2 leading-relaxed text-ink-muted">
          Variables can also be combined. Coders rate every technology on twelve traits&mdash;most taken from Everett
          Rogers&apos;s work on diffusion&mdash;such as cost, difficulty to learn, and trialability.{rogers} Using
          factor analysis, we group traits that move together into a single score. Across the {r.nCasesUsed} cases
          with all twelve traits coded, two groups emerge:
        </p>
        <ul className="mt-3 space-y-2 border-l border-border pl-4 leading-relaxed text-ink-muted">
          <li>
            <span className="font-semibold text-ink">Cost and difficulty:</span> High for technologies that were
            expensive, hard to learn, tied to outside infrastructure, and hard to try out (e.g., the canal, the
            shipping container).
          </li>
          <li>
            <span className="font-semibold text-ink">Reliance on other users:</span> High for technologies that
            became more valuable as more people adopted them, or required a common standard (e.g., a script, the
            metric system).
          </li>
        </ul>
        <div className="mt-5">
          <LoadingChart rows={rows} factors={FACTORS} />
          <p className="mt-2 text-sm text-ink-faint">
            How closely each trait goes with each score. A dot to the right means the trait raises the score, a dot
            to the left that it lowers it; the line around each dot shows the range in which it fell in 95 percent
            of 1,000 reanalyses of resampled cases.
          </p>
        </div>
        <p className="mt-5 leading-relaxed text-ink-muted">
          Using the cost-and-difficulty score in place of cost alone gives a sharper answer. Split into thirds by
          score, opposition achieved something against {share(third("lowest"))} of the cheapest and easiest
          technologies, such as {cheapHit}. In the middle third the figure was {share(third("middle"))}, and in the
          costliest and hardest third, which includes {costlyMiss}, it fell to {share(third("highest"))}. A gap this
          large would turn up by chance {chance(o.permutationP)}. The pattern also holds when cost is left out of
          the score, so it does not depend on that one variable.
        </p>
        <div className="mt-5">
          <ScoreStrip
            points={stripPoints}
            groups={[
              { key: "some", label: "Achieved something" },
              { key: "none", label: "No effect" },
            ]}
            title="Cost-and-difficulty score of each opposed technology, by what its opposition achieved"
            description="Strip chart of cost-and-difficulty scores for opposed technologies. Technologies whose opposition achieved something score lower on average than those whose opposition had no effect."
            groupHeading="Opposition"
          />
        </div>
        <p className={P}>
          Treat this as preliminary, though. We found the pattern while comparing the scores with many recorded
          outcomes, so it needs to hold up on new cases before we can call it a finding. Costly technologies also
          tended to have states or investors behind them, and that backing, rather than cost itself, may be what
          wore the opposition down. The analysis script is{" "}
          {ext(`${REPO}/research/analysis/fa_technology_traits.py`, "fa_technology_traits.py")}.
        </p>
      </section>

      <section id="other-uses" className="scroll-mt-24">
        <h2 className={H2}>Other ways to use the data</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted marker:text-ink-faint">
          <li>
            <span className="font-semibold text-ink">Time to catch on.</span> Measure the years from invention to
            first use, take-off, and routine use, and test what shortened the wait.
          </li>
          <li>
            <span className="font-semibold text-ink">Who got their way.</span> Compare craft workers, guilds,
            landowners, clergy, and officials by what their opposition achieved and the methods they used.
          </li>
          <li>
            <span className="font-semibold text-ink">What governments did.</span> Set technologies the state
            promoted beside those it restricted or banned, and compare the tools it used, from grants to laws to
            public ownership.
          </li>
          <li>
            <span className="font-semibold text-ink">Crossing borders.</span> Trace how technologies reached new
            countries, whether by trade, migration, conquest, or print, and how long the move took.
          </li>
          <li>
            <span className="font-semibold text-ink">Whose work changed.</span> List the occupations each
            technology displaced or created. Because they are coded in a standard scheme (HISCO), they can be
            matched to census records.
          </li>
          <li>
            <span className="font-semibold text-ink">Whether the fears came true.</span> Check the harms opponents
            predicted against what the sources say happened.
          </li>
          <li>
            <span className="font-semibold text-ink">Kinds of transition.</span> Group cases by the path they
            followed, for instance whether newcomers displaced the old producers or the old producers adapted.
          </li>
          <li>
            <span className="font-semibold text-ink">Linking outside data.</span> Join cases to datasets on wages,
            trade, and population through their country, industry, and occupation codes.
          </li>
        </ul>
      </section>
    </>
  );
}
