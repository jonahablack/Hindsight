import type { ReactNode } from "react";
import Link from "next/link";
import LoadingChart, { type LoadingRow } from "@/components/research/LoadingChart";
import GainsStrip, { type GainsPoint } from "@/components/research/GainsStrip";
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
  "iodized-salt-goiter-united-states",
  "argand-lamp-whale-oil-lighting",
  "eli-whitney-cotton-gin-slavery-expansion",
  "astrolabe",
  "hypodermic-syringe-pravaz-wood",
  "gunpowder",
  "shipping-container-us-ports",
];

const COST_LABELS = ["Trivial", "A household can afford", "Needs a firm's capital", "Needs public finance"];
const COMPLEXITY_LABELS = ["Simple", "Needs instruction", "Needs specialists"];

const WORKFLOW_COLUMNS: (WorkflowColumn & { show: (v: unknown) => string })[] = [
  { key: "inventionYear", label: "Invented", show: (v) => (Number(v) < 0 ? `${-Number(v)} BCE` : String(v)) },
  { key: "adoptionCost", label: "Cost to adopt", show: (v) => COST_LABELS[Number(v)] },
  { key: "complexity", label: "Complexity", show: (v) => COMPLEXITY_LABELS[Number(v)] },
  { key: "networkEffects", label: "Network effects", show: (v) => (v ? "Yes" : "No") },
  { key: "oppositionPresent", label: "Opposed", show: (v) => (v ? "Yes" : "No") },
];

const titleById = new Map(cases.map((c) => [c.id, c.title]));

type CodingEntry = { variables: Record<string, CodedValue> };
const codingById = coding as unknown as Record<string, CodingEntry>;
const nVariables = Object.keys(Object.values(codingById)[0]?.variables ?? {}).length;

function pct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function num(v: number, d = 2) {
  return v.toFixed(d).replace("-", "−");
}

export default function ResearchSections({ rogers, paper }: { rogers: ReactNode; paper: string }) {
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
  const both = allCoded.filter((e) => e.variables.adoptionCost?.value != null && e.variables.oppositionPresent?.value != null);
  const levels = COST_LABELS.map((label, i) => {
    const at = both.filter((e) => e.variables.adoptionCost.value === i);
    return { label, total: at.length, opposed: at.filter((e) => e.variables.oppositionPresent.value === 1).length };
  });

  const REPO = "https://github.com/jonahablack/Hindsight/blob/main";
  const P = "mt-3 leading-relaxed text-ink-muted";
  const g = r.gains;
  const gainsPoints: GainsPoint[] = r.scores
    .filter((s) => s.gainsDistribution != null)
    .map((s) => ({ id: s.id, title: titleById.get(s.id) ?? s.id, x: s.scores[0], level: s.gainsDistribution as 0 | 1 | 2 }));
  const named = (ids: string[]) =>
    list(ids.map((id) => ({ id, title: titleById.get(id) ?? id })));
  const wide = named(["iodized-salt-goiter-united-states", "oral-rehydration-therapy-bangladesh", "secret-ballot-victoria"]);
  const few = named(["newcomen-engine-mine-drainage", "eli-whitney-cotton-gin-slavery-expansion"]);
  const meanOf = (v: number) => g.levels.find((l) => l.value === v)?.meanHeaviness ?? 0;

  return (
    <>
      <section id="coding" className="scroll-mt-24">
        <h2 className={H2}>Coding the cases</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          So that cases can be compared, we code each one on the same {nVariables} variables, which describe the
          invention, the technology, its adoption, the opposition it met, the role of the state, and its effects.
          Every value cites the case sources it rests on, and a value the sources do not settle is left blank. The coding itself is done by language-model agents working from a written codebook. To check their work, a random quarter of the cases is coded
          twice, blind, and disagreements are settled against the sources; because two agents may share blind
          spots, a sample will be recoded by people before any result is reported as a finding. So far, {r.nCasesCoded}{" "}
          cases, set in {countries.size} present-day countries, have been coded. The procedure is described
          in {ext(`${REPO}/research/CODING.md`, "How values are assigned")} and the variables in the{" "}
          {ext(`${REPO}/research/CODEBOOK.md`, "codebook")}.
        </p>
      </section>

      <section id="research" className="scroll-mt-24">
        <h2 className={H2}>Using the data</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          A study begins with a question, keeps the variables that bear on it, and sets aside the cases in which
          those variables are blank, as the walkthrough below shows with eight cases.
        </p>
        <div className="mt-5">
          <ResearchWorkflow
            columns={WORKFLOW_COLUMNS.map(({ key, label }) => ({ key, label }))}
            rows={wfRows}
            chosen={["adoptionCost", "oppositionPresent"]}
            levels={levels}
            nUsed={both.length}
            nCoded={allCoded.length}
            example={{ row: "argand-lamp-whale-oil-lighting", column: "adoptionCost" }}
          />
        </div>
        <p className="mt-6 leading-relaxed text-ink-muted">
          Variables can also be combined. Coders rate every technology on twelve traits, most of them taken from
          Everett Rogers&apos;s study of how innovations spread, among them its cost to one adopter, how hard it was
          to learn, and whether it could be tried out before committing to it.{rogers} Many of these traits move
          together, so that a technology that was expensive also tended to be hard to learn. A statistical method called
          factor analysis finds such groups of traits and combines each group into a single score. Applied to the{" "}
          {r.nCasesUsed} cases with all twelve traits coded, it finds two groups. The first, which we call{" "}
          <span className="font-semibold text-ink">cost and difficulty</span>, is high for technologies that were
          expensive, hard to learn, dependent on outside suppliers or networks, and hard to try out, such as the
          canal and the shipping container. The second, which we call{" "}
          <span className="font-semibold text-ink">reliance on other users</span>, is high for technologies that
          were worth more to each user as more people adopted them, or that worked only once users agreed on a
          common standard, such as a script or the metric system.
        </p>
        <div className="mt-5">
          <LoadingChart rows={rows} factors={FACTORS} />
          <p className="mt-2 text-sm text-ink-faint">
            How closely each trait goes with each score. A dot to the right means the trait raises the score, a dot
            to the left that it lowers it; the line around each dot shows the range in which it fell in 95 percent
            of 1,000 reanalyses of resampled cases.
          </p>
        </div>
        <p className="mt-5 leading-relaxed text-ink-muted">
          Once each technology has a score, the scores can be compared with anything else the cases record, as
          in the following question.
        </p>
        <p className="mt-3 border-l-2 border-accent pl-4 text-lg text-ink">{g.question}</p>
        <p className={P}>
          To answer it, we used the {g.n} cases whose sources say who gained from the technology. Where the gains spread widely, as
          with {wide}, the technologies scored low on cost and difficulty, at {num(meanOf(2))} on average, where zero
          is the average case. By contrast, where the gains were mixed the average was {num(meanOf(1))}, and where they went
          mainly to a few owners, as with {few}, it was {num(meanOf(0))}. If the two had nothing to do with each
          other, a pattern this strong would turn up by chance{" "}
          {g.permutationP < 0.01 ? "less than once in 100 tries" : `in ${pct(g.permutationP)} of tries`}.
        </p>
        <p className={P}>
          Two cautions apply, however. We picked this question after comparing the scores with several recorded effects, so
          the pattern has to hold up on cases coded later before it counts as a finding. Part of it may also be built
          in, since a technology that only a firm could afford was likely to reward the firm.
        </p>
        <div className="mt-5">
          <GainsStrip points={gainsPoints} />
        </div>
        <p className="mt-6 leading-relaxed text-ink-muted">
          Beyond factor analysis, the same data can answer other kinds of question, such as how long each technology took to go from
          invention to routine use and what shortened the wait, which opponents managed to delay or ban a
          technology, how technologies the state promoted differed from those it resisted, and how technologies
          moved from one country to another. Because countries, industries, and occupations are coded in standard
          classifications, the cases can also be joined to historical economic and political data.
        </p>
        <p className={P}>
          For a fuller account, the <a href={paper} className="text-ink underline decoration-border-strong underline-offset-2 hover:text-accent">white paper</a>{" "}
          (PDF) describes the coding procedure, these examples, and their limits in detail. The analysis script is{" "}
          {ext(`${REPO}/research/analysis/fa_technology_traits.py`, "fa_technology_traits.py")}.
        </p>
      </section>
    </>
  );
}
