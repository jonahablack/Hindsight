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

  return (
    <>
      <section id="coding" className="scroll-mt-24">
        <h2 className={H2}>Coding the cases</h2>
        <div className="mt-2 space-y-3 leading-relaxed text-ink-muted">
          <p>
            Each case is also coded on the same {nVariables} variables, so that cases can be compared statistically.
            Coders read the case and its sources and record values such as the year of invention, whether the state
            funded it, who objected and on what grounds, and how much the technology cost one adopter. Each value
            cites the source it rests on, and a value the sources do not settle is left blank. A random quarter of
            the cases are coded twice by coders working separately, to measure how often two coders reach the same
            value.
          </p>
          <p>
            {r.nCasesCoded} cases are coded so far, set in {countries.size} present-day countries and running from
            Mesopotamian cuneiform to the shipping container. The codings, the codebook that defines each variable,
            and the rules for coding are in the {ext("https://github.com/jonahablack/Hindsight", "project repository")}.
          </p>
        </div>
      </section>

      <section id="research" className="scroll-mt-24">
        <h2 className={H2}>Using the data</h2>
        <p className="mt-2 leading-relaxed text-ink-muted">
          A study starts from a question, keeps the variables that bear on it, sets aside cases with blanks in those
          variables, and runs the comparison. The example below uses eight real cases and their coded values.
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
        <div className="mt-2 space-y-3 leading-relaxed text-ink-muted">
          <p>
            This example demonstrates a method. With {r.nCasesUsed} cases its results are provisional, and it will
            be rerun as more cases are coded.
          </p>
          <p>
            Factor analysis asks whether many measurements are really a few. If cost, complexity and need for
            infrastructure tend to rise and fall together across cases, they may all be signs of one underlying
            property. The analysis estimates such properties, called factors, and how strongly each measurement
            tracks each one.
          </p>
          <p>
            Coders rate every technology on twelve traits, most of them from Everett Rogers&apos;s study of how
            innovations spread, including cost to adopt, ease of trying it and need for a shared standard.{rogers} The
            example asks:
          </p>
          <p className="border-l-2 border-accent pl-4 text-lg text-ink">
            Were the technologies people opposed costlier, more complex or more dependent on other people adopting
            them than the ones nobody opposed?
          </p>
          <p>
            {r.nCasesUsed} cases have all twelve traits coded. In them the traits reduce to two factors that come
            out the same when the analysis is repeated on resampled data.
          </p>
        </div>
        <div className="mt-6">
          <LoadingChart rows={rows} factors={FACTORS} />
          <p className="mt-2 text-sm text-ink-faint">
            How strongly each trait tracks each factor, with 95% intervals from 1,000 resamples. Dark marks: traits
            with a loading of at least 0.4 whose interval excludes zero.
          </p>
        </div>
        <div className="mt-5 space-y-3 leading-relaxed text-ink-muted">
          <p>
            <span className="font-semibold text-ink">Heaviness</span> combines cost to adopt, complexity and need
            for outside infrastructure, and is low where a technology was easy to try. The heaviest cases are{" "}
            {list(e1.high)}; the lightest are {list(e1.low)}.
          </p>
          <p>
            <span className="font-semibold text-ink">Coordination</span> combines network effects and the need for a
            shared standard. It separates {nCoord} technologies that were worth more to each user as others adopted
            them, such as {list(e2.high)}, from the rest.
          </p>
        </div>
        <div className="mt-6">
          <CaseScatter points={points} xName="Heaviness" yName="Coordination" />
        </div>
        <h3 className="mt-6 font-semibold text-ink">What the example shows</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
          <li>Later analyses can use the two factor scores in place of the traits that load on them.</li>
          <li>
            Heaviness and coordination are uncorrelated ({num(scoreCorr)}). Braille and the metric system score high
            on coordination and low on heaviness, {list(heavyLone)} the reverse, and the canal and Indian railway
            cases high on both.
          </li>
          <li>Novelty, the science base, clear advantage and fit with existing practice load on neither factor.</li>
          <li>
            Opposed technologies were not detectably heavier or more coordination-dependent than unopposed ones
            (average heaviness {num(c1.meanOpposed)} against {num(c1.meanUnopposed)}; a gap this size arises by
            chance {pct(c1.permutationP)} of the time). Neither factor predicts how quickly a technology found its
            first adopters.
          </li>
        </ul>
        <p className="mt-4 leading-relaxed text-ink-muted">
          The opposition result is the weakest. Only {r.opposition.nUnopposed} cases record no opposition, against{" "}
          {r.opposition.nOpposed} that record some, because the archive began as a collection of contested
          adoptions. The traits are coders&apos; judgments on short scales, the sample leans toward Europe and North
          America, and {r.nCasesUsed} cases is a small sample for factor analysis.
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
          0.94. The script is <code>research/analysis/fa_technology_traits.py</code>.
        </p>
      </section>

      <section id="studies" className="scroll-mt-24">
        <h2 className={H2}>Other studies the data supports</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
          <li>
            <span className="font-semibold text-ink">Timing.</span> Cases date invention, first use and the phases of
            adoption where the sources allow, so survival analysis can ask what shortened the wait between invention
            and routine use, and whether the wait has shrunk over the centuries.
          </li>
          <li>
            <span className="font-semibold text-ink">Opposition.</span> Cases record who objected, on what grounds,
            by what means and with what result, so regression can ask which opponents managed to delay or ban a
            technology, and whether objections on moral grounds fared differently from objections on cost.
          </li>
          <li>
            <span className="font-semibold text-ink">The state.</span> Codes for state funding, bans, standards and
            licensing allow comparisons of technologies the state promoted with those it left alone or resisted.
          </li>
          <li>
            <span className="font-semibold text-ink">Origins.</span> Codes for rival inventors, earlier failed
            attempts and the inventor&apos;s background allow tests of how often inventions were made independently
            by more than one person.
          </li>
          <li>
            <span className="font-semibold text-ink">Spread.</span> Where the sources show it, a case records how a
            technology left its country of origin and how long it took, which can be mapped as a network of
            transfers between regions.
          </li>
          <li>
            <span className="font-semibold text-ink">Comparison with other data.</span> Countries and dates are coded
            in standard forms, and occupations, industries and technologies use international classifications, so
            the cases can be joined to historical economic and political datasets.
          </li>
        </ul>
      </section>
    </>
  );
}
