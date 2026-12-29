import type { ReactNode } from "react";
import Link from "next/link";
import LoadingChart, { type LoadingRow } from "@/components/research/LoadingChart";
import CaseScatter, { type ScatterPoint } from "@/components/research/CaseScatter";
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
  { index: 0, name: "Heaviness" },
  { index: 1, name: "Coordination" },
];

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
  const points: ScatterPoint[] = r.scores.map((s) => ({
    id: s.id,
    title: titleById.get(s.id) ?? s.id,
    x: s.scores[0],
    y: s.scores[1],
    opposition: s.oppositionPresent === 1 ? 1 : s.oppositionPresent === 0 ? 0 : null,
  }));
  const countries = new Set<string>();
  for (const s of r.scores) {
    const v = codingById[s.id]?.variables.countryOfCase?.value;
    if (Array.isArray(v)) v.forEach((c) => countries.add(String(c)));
  }
  const [c1] = r.opposition.comparisons;
  const [l1, l2] = r.takeOffLag.correlations;
  const extremes = (j: number) => {
    const s = [...points].sort((a, b) => (j ? a.y - b.y : a.x - b.x));
    return { low: s.slice(0, 3), high: s.slice(-3).reverse() };
  };
  const e1 = extremes(0);
  const nCoord = points.filter((p) => p.y > 1).length;
  const heavyLone = [...points].filter((p) => p.y < 0).sort((a, b) => b.x - a.x).slice(0, 2);
  const mean = (a: number[]) => a.reduce((t, v) => t + v, 0) / a.length;
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  const scoreCorr =
    points.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0) /
    Math.sqrt(points.reduce((t, p) => t + (p.x - mx) ** 2, 0) * points.reduce((t, p) => t + (p.y - my) ** 2, 0));
  const e2 = extremes(1);
  const caseLink = (p: ScatterPoint) => (
    <Link key={p.id} href={`/case/${p.id}`} className="underline decoration-border-strong underline-offset-2 hover:text-accent">
      {p.title}
    </Link>
  );
  const list = (ps: ScatterPoint[]) =>
    ps.map((p, i) => (
      <span key={p.id}>
        {i > 0 && (i === ps.length - 1 ? ", and " : ", ")}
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

  return (
    <>
      <section id="coding" className="scroll-mt-24">
        <h2 className={H2}>Coding the cases</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          In order to permit statistical comparison, each case is also coded on a common set of {nVariables}{" "}
          variables. These describe the invention, the technology itself, the course of its adoption, the opposition
          it met, the role of the state, and its economic, political, social, and cultural effects. Each value rests
          on one or more of the case&apos;s sources and is stored together with a confidence rating and a note
          explaining the evidence for it. Where the sources do not settle a value, it is left blank.
        </p>
        <p className={P}>
          The coding is carried out by language-model agents, each of which works from the case, its sources, and a
          written codebook. A randomly selected quarter of the cases is coded a second time by a separate agent
          working blind, and disagreements between the two codings are settled by reference to the sources.
          Agreement on these cases is reported for every variable. Because two agents may share blind spots that two
          people would not, we plan to have a sample of cases recoded by people before any result is presented as a
          finding. The procedure is set out in {ext(`${REPO}/research/CODING.md`, "How values are assigned")}, and
          the variables and the rules for choosing their values in the {ext(`${REPO}/research/CODEBOOK.md`, "codebook")}.
        </p>
        <p className={P}>
          At the time of writing, {r.nCasesCoded} cases have been coded. They are set in {countries.size} present-day
          countries and range from Mesopotamian cuneiform to the shipping container.
        </p>
      </section>

      <section id="research" className="scroll-mt-24">
        <h2 className={H2}>Using the data</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          A researcher can move from a question to a result in a small number of steps. The researcher selects the
          variables relevant to the question, sets aside cases with blank values in those variables, and runs the
          comparison across the cases that remain. Any value that contributes to the result can then be traced back
          to its note and its sources. The walkthrough below illustrates these steps with eight real cases and their
          coded values.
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
      </section>

      <section id="example" className="scroll-mt-24">
        <h2 className={H2}>A longer example: factor analysis</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          The following example demonstrates a longer analysis. Because it rests on only {r.nCasesUsed} cases, its
          results should be regarded as provisional, and the analysis will be rerun as further cases are coded.
        </p>
        <p className={P}>
          Factor analysis asks whether a large number of measurements reflect a smaller number of underlying
          properties. If cost, complexity, and the need for outside infrastructure tend to rise and fall together
          across cases, for example, they may all be signs of a single property of the technology. The analysis
          estimates such properties, which are called factors, along with the strength with which each measurement
          tracks each one.
        </p>
        <p className={P}>
          Coders rate every technology on twelve traits, most of them drawn from Everett Rogers&apos;s study of how
          innovations spread.{rogers} They include the cost of adoption, the ease of trying the technology, and the
          need for a shared standard. The example asks one question:
        </p>
        <p className="mt-3 border-l-2 border-accent pl-4 text-lg text-ink">
          Were the technologies people opposed harder to adopt than the ones nobody opposed?
        </p>
        <p className={P}>
          By harder to adopt we mean costlier, more complex, or more dependent on other people adopting the
          technology as well. Of the coded cases, {r.nCasesUsed} have all twelve traits coded. Within them, the
          traits reduce to two factors that remain the same when the analysis is repeated on resampled data.
        </p>
        <div className="mt-6">
          <LoadingChart rows={rows} factors={FACTORS} />
          <p className="mt-2 text-sm text-ink-faint">
            How strongly each trait tracks each factor, with 95 percent intervals from 1,000 resamples. Dark marks
            show traits with a loading of at least 0.4 whose interval excludes zero.
          </p>
        </div>
        <p className="mt-5 leading-relaxed text-ink-muted">
          The first factor, which we refer to as <span className="font-semibold text-ink">heaviness</span>, combines
          the cost of adoption, complexity, and the need for outside infrastructure, and is low where a technology
          was easy to try. The heaviest cases are {list(e1.high)}; the lightest are {list(e1.low)}.
        </p>
        <p className={P}>
          The second, which we refer to as <span className="font-semibold text-ink">coordination</span>, combines
          network effects with the need for a shared standard. It separates {nCoord} technologies that became more
          valuable to each user as others adopted them, among them {list(e2.high)}, from the remainder.
        </p>
        <div className="mt-6">
          <CaseScatter points={points} xName="Heaviness" yName="Coordination" />
        </div>
        <h3 className="mt-6 font-semibold text-ink">What the example shows</h3>
        <p className="mt-2 leading-relaxed text-ink-muted">
          The two factor scores can stand in for the traits that load on them in later analyses. Scores on the two
          factors are uncorrelated ({num(scoreCorr)}). Braille and the metric system, for instance, score high on
          coordination and low on heaviness, {list(heavyLone)} show the reverse pattern, and the canal and Indian
          railway cases score high on both. Novelty, the science base, clear advantage, and fit with existing
          practice load on neither factor.
        </p>
        <p className={P}>
          With respect to the question posed, opposed technologies were not detectably harder to adopt than
          unopposed ones. Their average heaviness was {num(c1.meanOpposed)}, compared with {num(c1.meanUnopposed)}{" "}
          for unopposed technologies, and a gap of this size arises by chance in {pct(c1.permutationP)} of random
          relabelings. Coordination scores differ even less. Neither factor predicts how quickly a technology found
          its first adopters.
        </p>
        <p className={P}>
          The opposition result is the weakest of these. Only {r.opposition.nUnopposed} cases record no opposition,
          against {r.opposition.nOpposed} that record some, because the archive began as a collection of contested
          adoptions. The traits are, moreover, coders&apos; judgments on short scales, the sample leans toward Europe
          and North America, and {r.nCasesUsed} cases is a small sample for factor analysis.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-ink-faint">
          Method: Spearman rank correlations; principal-axis factoring with iterated communalities; varimax rotation;
          number of factors by Horn&apos;s parallel analysis on 1,000 shuffles, which supported{" "}
          {r.method.factorsRetained}; only the first two were stable across 1,000 bootstrap resamples (median
          congruence {num(r.bootstrapCongruenceMedian[0])} and {num(r.bootstrapCongruenceMedian[1])}, against{" "}
          {num(r.bootstrapCongruenceMedian[2])} for the third) and together they explain{" "}
          {pct(r.varianceExplained[0] + r.varianceExplained[1])} of the variance; sampling adequacy (KMO){" "}
          {num(r.kmo)}; regression factor scores; permutation tests with 10,000 shuffles; time to first adoption
          correlated with each score across {r.takeOffLag.n} cases (Spearman {num(l1.spearmanRho)} and{" "}
          {num(l2.spearmanRho)}). Agreement between independent coders on the twelve traits: weighted kappa 0.63 to
          0.94. The script is {ext(`${REPO}/research/analysis/fa_technology_traits.py`, "fa_technology_traits.py")}.
        </p>
      </section>

      <section id="studies" className="scroll-mt-24">
        <h2 className={H2}>Other lines of research</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          Factor analysis is only one of the methods the data can support. Because cases date invention, first use,
          and each phase of adoption where the sources allow, survival analysis could be used to ask what shortened
          the interval between invention and routine use, and whether that interval has shrunk over the centuries.
          Because cases record who objected, on what grounds, by what means, and with what result, regression could
          be used to ask which opponents succeeded in delaying or banning a technology, and whether objections on
          moral grounds fared differently from objections on grounds of cost.
        </p>
        <p className={P}>
          Codes for state funding, bans, standards, and licensing likewise permit comparison between technologies
          that states promoted and those they left alone or resisted, and codes for rival inventors, earlier failed
          attempts, and inventors&apos; backgrounds permit tests of how often an invention was made independently by
          more than one person. Where the sources allow, cases also record how a technology left its country of
          origin and how long the transfer took, information that could be mapped as a network of transfers between
          regions. Finally, because countries, industries, occupations, and technologies are coded in standard
          classifications, the cases can be joined to existing historical economic and political data sets.
        </p>
      </section>
    </>
  );
}
