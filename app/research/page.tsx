import type { Metadata } from "next";
import Link from "next/link";
import LoadingChart, { type LoadingRow } from "@/components/research/LoadingChart";
import CaseScatter, { type ScatterPoint } from "@/components/research/CaseScatter";
import { cases } from "@/data/cases";
import result from "@/data/analysis/technology-traits.json";
import coding from "@/data/coding.json";

export const metadata: Metadata = {
  title: "Research",
  description: "What the coded cases can be used for, with one worked example: a factor analysis of technology traits.",
};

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

const titleById = new Map(cases.map((c) => [c.id, c.title]));

type CodingEntry = { variables: Record<string, { value: unknown }> };
const codingById = coding as unknown as Record<string, CodingEntry>;
const nVariables = Object.keys(Object.values(codingById)[0]?.variables ?? {}).length;

function pct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function num(v: number, d = 2) {
  return v.toFixed(d).replace("-", "−");
}

export default function ResearchPage() {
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

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">Research</h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        Each case in the archive is also coded on the same {nVariables} variables, from when it was invented to who
        opposed it and what it changed. That makes the archive a dataset as well as a set of stories. This page
        works through one small example of what the data can be used for.
      </p>

      <div className="mt-10 flex flex-col gap-9 leading-relaxed text-ink-muted">
        <section>
          <h2 className={H2}>The data</h2>
          <p className="mt-2">
            Coders read each case and its sources and record values such as the year of invention, whether the
            state funded it, who objected and on what grounds, and how much the technology cost one adopter. Each
            value cites the source it rests on, and a value the sources do not settle is left blank rather than
            guessed. A random quarter of the cases are coded twice by coders working separately, to check that the
            rules give the same answer in different hands. {r.nCasesCoded} cases are coded so far, set in{" "}
            {countries.size} present-day countries and running from Mesopotamian cuneiform to the shipping
            container.
          </p>
        </section>

        <section>
          <h2 className={H2}>An example: factor analysis</h2>
          <p className="mt-2">
            Factor analysis asks whether many measurements are really a few. If cost, complexity and need for
            infrastructure tend to rise and fall together across cases, they may all be signs of one underlying
            property, and the analysis finds that property and shows how strongly each measurement tracks it. It
            is a standard first step with a new dataset, because it shows which variables carry separate
            information and which repeat each other.
          </p>
          <p className="mt-3">
            Coders rate every technology on twelve traits, most of them from Everett Rogers&apos;s study of how
            innovations spread: cost to adopt, ease of trying it, need for a shared standard, and so on. The
            example asks a simple question of these traits:
          </p>
          <p className="mt-3 border-l-2 border-accent pl-4 text-lg text-ink">
            Are there a few basic kinds of technology, and were the ones people fought over a different kind?
          </p>
        </section>

        <section>
          <h2 className={H2}>The result</h2>
          <p className="mt-2">
            The twelve traits reduce to two dimensions that hold up when the analysis is repeated on resampled
            data.{" "}
            {r.nCasesUsed} cases have all twelve traits coded.
          </p>
          <div className="mt-6">
            <LoadingChart rows={rows} factors={FACTORS} />
            <p className="mt-2 text-sm text-ink-faint">
              How strongly each trait tracks each dimension, with 95% intervals from 1,000 resamples. Dark marks are
              the traits that clearly belong to the dimension.
            </p>
          </div>
          <p className="mt-5">
            <span className="font-semibold text-ink">Heaviness</span> combines cost to adopt, complexity and need
            for outside infrastructure, and is low where a technology was easy to try. The heaviest cases are{" "}
            {list(e1.high)}; the lightest are {list(e1.low)}.
          </p>
          <p className="mt-3">
            <span className="font-semibold text-ink">Coordination</span> combines network effects and the need for a
            shared standard. It separates {nCoord} technologies that were worth more to each user as others adopted
            them, such as {list(e2.high)}, from the rest.
          </p>
          <div className="mt-6">
            <CaseScatter points={points} xName="Heaviness" yName="Coordination" />
          </div>
        </section>

        <section>
          <h2 className={H2}>What it shows</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              Twelve traits carry about two dimensions&apos; worth of information. Analyses that use them can start
              from heaviness and coordination instead of twelve overlapping variables.
            </li>
            <li>
              The two dimensions are independent (correlation {num(scoreCorr)}). Alphabets, Braille and the metric
              system needed coordination but cost little; {list(heavyLone)} were heavy but needed no coordination;
              canals and railways were both.
            </li>
            <li>
              Novelty, the science base, clear advantage and fit with existing practice belong to neither dimension.
              A technology&apos;s newness, for instance, tells nothing about how heavy it was.
            </li>
            <li>
              Opposed technologies were not detectably heavier or more coordination-dependent than unopposed ones
              (average heaviness {num(c1.meanOpposed)} against {num(c1.meanUnopposed)}; a gap this size arises by
              chance {pct(c1.permutationP)} of the time). Neither dimension predicts how quickly a technology found
              its first adopters. Opposition, on this evidence, depended on something other than what kind of
              technology it was.
            </li>
          </ul>
          <p className="mt-4">
            The last point is the weakest. Only {r.opposition.nUnopposed} cases record no opposition, against{" "}
            {r.opposition.nOpposed} that record some, because the archive began as a collection of contested
            adoptions. The traits are coders&apos; judgments on short scales, the sample leans toward Europe and North
            America, and {r.nCasesUsed} cases is small for this method. The result will be rerun as more cases are
            coded.
          </p>
        </section>

        <section>
          <h2 className={H2}>Other studies the data supports</h2>
          <p className="mt-2">Factor analysis is one method. The same codings can answer other kinds of question:</p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <span className="font-semibold text-ink">Timing.</span> Cases date invention, first use and the phases
              of adoption where the sources allow, so survival analysis can ask what shortened the wait between invention and
              routine use, and whether the wait has shrunk over the centuries.
            </li>
            <li>
              <span className="font-semibold text-ink">Opposition.</span> Cases record who objected, on what
              grounds, by what means and with what result, so regression can ask which opponents managed to delay
              or ban a technology, and whether objections on moral grounds fared differently from objections on
              cost.
            </li>
            <li>
              <span className="font-semibold text-ink">The state.</span> Codes for state funding, bans, standards
              and licensing allow comparisons of technologies the state promoted with those it left alone or
              resisted.
            </li>
            <li>
              <span className="font-semibold text-ink">Origins.</span> Codes for rival inventors, earlier failed
              attempts and the inventor&apos;s background allow tests of how often inventions were made
              independently by more than one person.
            </li>
            <li>
              <span className="font-semibold text-ink">Spread.</span> Where the sources show it, a case records how a
              technology left its country of origin and how long it took, which can be mapped as a network of transfers between
              regions.
            </li>
            <li>
              <span className="font-semibold text-ink">Comparison with other data.</span> Countries and dates are
              coded in standard forms, and occupations, industries and technologies use international
              classifications, so the cases can be joined to historical economic and political datasets.
            </li>
          </ul>
        </section>

        <section>
          <h2 className={H2}>Method and data</h2>
          <p className="mt-2 text-sm">
            Spearman rank correlations; principal-axis factoring with iterated communalities; varimax rotation;
            number of factors by Horn&apos;s parallel analysis on 1,000 shuffles, which supported{" "}
            {r.method.factorsRetained}; only the first two were stable across 1,000 bootstrap resamples (median
            congruence {num(r.bootstrapCongruenceMedian[0])} and {num(r.bootstrapCongruenceMedian[1])}, against{" "}
            {num(r.bootstrapCongruenceMedian[2])} for the third) and together they explain{" "}
            {pct(r.varianceExplained[0] + r.varianceExplained[1])} of the variance; sampling adequacy (KMO){" "}
            {num(r.kmo)}; regression factor scores; permutation tests with 10,000 shuffles; time to first adoption
            correlated with each score across {r.takeOffLag.n} cases (Spearman {num(l1.spearmanRho)} and{" "}
            {num(l2.spearmanRho)}). Agreement between independent coders on the twelve traits: weighted kappa 0.63
            to 0.94. The script is <code>research/analysis/fa_technology_traits.py</code>, the codings are in{" "}
            <code>data/coding.json</code>, and the variables and coding rules are in{" "}
            <code>research/CODEBOOK.md</code>, all in the{" "}
            {ext("https://github.com/jonahablack/Hindsight", "project repository")}.
          </p>
        </section>
      </div>
    </div>
  );
}
