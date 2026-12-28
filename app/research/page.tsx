import type { Metadata } from "next";
import Link from "next/link";
import LoadingChart, { type LoadingRow } from "@/components/research/LoadingChart";
import CaseScatter, { type ScatterPoint } from "@/components/research/CaseScatter";
import { cases } from "@/data/cases";
import result from "@/data/analysis/technology-traits.json";
import coding from "@/data/coding.json";

export const metadata: Metadata = {
  title: "Research",
  description: "A first analysis of the coded cases: what kinds of technology are there, and were the contested ones different?",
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
  const [c1, c2] = r.opposition.comparisons;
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

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">Research</h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        Every case in the archive is also coded on {nVariables} variables, so the
        collection can be studied as a dataset. This page reports a first, deliberately small analysis.
      </p>

      <div className="mt-10 flex flex-col gap-9 leading-relaxed text-ink-muted">
        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">The question</h2>
          <p className="mt-2">
            Coders rate each technology on twelve traits, most of them taken from Everett Rogers&apos;s{" "}
            <i>Diffusion of Innovations</i>: how much it cost one adopter, how hard it was to try, whether it needed a
            shared standard, and so on. Two questions follow. Do the twelve traits measure twelve separate things, or a
            few underlying ones? And were the technologies that people opposed a different kind of technology from the
            ones nobody opposed?
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">The data</h2>
          <p className="mt-2">
            {r.nCasesCoded} cases had been re-sourced and coded when this analysis was run, and {r.nCasesUsed} of them
            have all twelve traits coded. They run from Mesopotamian cuneiform to twentieth-century container shipping
            and cover {countries.size} present-day countries, but Britain, the United States and France account for the largest
            share. A random quarter of the cases were coded twice, by coders working separately; on these twelve
            traits the two codings agreed closely (weighted kappa between 0.63 for complexity and 0.94 for the
            science base).
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">Two dimensions</h2>
          <p className="mt-2">
            A factor analysis looks for a small number of hidden variables that would account for how the observed
            ones move together. Parallel analysis, which compares the data with shuffled copies of itself, supported{" "}
            {r.method.factorsRetained} factors. Only the first two came back in nearly the same form when the cases
            were resampled 1,000 times (median congruence {num(r.bootstrapCongruenceMedian[0])} and{" "}
            {num(r.bootstrapCongruenceMedian[1])}; {num(r.bootstrapCongruenceMedian[2])} for the third), so only those
            two are reported here. Together they account for {pct(r.varianceExplained[0] + r.varianceExplained[1])}{" "}
            of the variation in the twelve traits.
          </p>
          <div className="mt-6">
            <LoadingChart rows={rows} factors={FACTORS} />
            <p className="mt-2 text-sm text-ink-faint">
              Loadings of each trait on the two factors, with 95% bootstrap intervals. Dark marks: loading of at least
              0.4 whose interval excludes zero.
            </p>
          </div>
          <p className="mt-5">
            <span className="font-semibold text-ink">Heaviness</span> gathers cost to adopt, complexity and dependence
            on outside infrastructure, against ease of trial. The heaviest technologies in the archive are{" "}
            {list(e1.high)}; the lightest are {list(e1.low)}.
          </p>
          <p className="mt-3">
            <span className="font-semibold text-ink">Coordination</span> gathers network effects, the need for a
            shared standard, and use across many fields. Because the first two are yes-or-no codes, it splits the
            cases into two groups rather than spreading them along a scale: {nCoord} technologies that were worth
            more to each user as others adopted them, such as {list(e2.high)}, and the rest.
          </p>
          <p className="mt-3">
            The two dimensions are unrelated to each other (correlation {num(scoreCorr)}). The coordination group
            includes both light technologies, such as alphabets, Braille and the metric system, and heavy ones, such
            as canals, railways and container ports; heavy technologies such as{" "}
            {list(heavyLone)} needed no coordination at all. Novelty, the science base, relative advantage and
            compatibility load on neither dimension, so in this sample they vary independently of both.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">Were contested technologies different?</h2>
          <div className="mt-4">
            <CaseScatter points={points} xName="Heaviness" yName="Coordination" />
          </div>
          <p className="mt-5">
            Not detectably. Technologies that met recorded opposition scored {num(c1.meanOpposed)} on heaviness on
            average, against {num(c1.meanUnopposed)} for those that met none; a permutation test puts the chance of a
            gap this large arising at random at {pct(c1.permutationP)}. On coordination the averages are{" "}
            {num(c2.meanOpposed)} and {num(c2.meanUnopposed)} ({pct(c2.permutationP)}). Neither dimension predicts
            how long a technology took to go from invention to first adopters either (rank correlations of{" "}
            {num(l1.spearmanRho)} and {num(l2.spearmanRho)} across {r.takeOffLag.n} cases).
          </p>
          <p className="mt-3">
            The comparison is weak. Only {r.opposition.nUnopposed} cases record no opposition at all, against{" "}
            {r.opposition.nOpposed} that record some, because the archive began as a collection of contested
            adoptions; in {r.opposition.nUnknown} more the sources are silent. A real difference of moderate size
            could go undetected with groups this unequal.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">Limits</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              The traits are coders&apos; judgments from the case sources, on scales of two to four points, not
              measurements. The factor structure is only as good as those judgments.
            </li>
            <li>
              {r.nCasesUsed} cases is a small sample for a factor analysis of twelve variables, and the overall
              sampling adequacy (KMO {num(r.kmo)}) is mediocre. The two dimensions are stable under resampling; the
              rest of the structure is not.
            </li>
            <li>
              The cases are not a random sample of technologies. They lean toward Western Europe and North America and
              toward technologies that someone opposed.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">Method and data</h2>
          <p className="mt-2">
            Spearman rank correlations; principal-axis factoring with iterated communalities; varimax rotation;
            number of factors by Horn&apos;s parallel analysis (95th percentile of 1,000 shuffles); 1,000 bootstrap
            resamples matched to the full-sample solution by Tucker congruence; factor scores by the regression
            method; permutation tests with 10,000 shuffles. The script is{" "}
            <code className="text-sm">research/analysis/fa_technology_traits.py</code> in the{" "}
            <a
              href="https://github.com/jonahablack/Hindsight"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-border-strong underline-offset-2 hover:text-accent"
            >
              project repository
            </a>
            , and the codings it reads are in <code className="text-sm">data/coding.json</code>. The variables and
            coding rules are described in <code className="text-sm">research/CODEBOOK.md</code>.
          </p>
          <p className="mt-3">
            The same codings support other questions: whether state funding at the origin changed how fast a
            technology spread, which kinds of opponent succeeded in delaying adoption, or how often an invention had
            independent co-discoverers. As more cases are coded, those analyses will be added here.
          </p>
        </section>
      </div>
    </div>
  );
}
