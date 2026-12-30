import type { Metadata } from "next";
import AdoptionCurve from "@/components/AdoptionCurve";
import ResearchSections from "@/components/research/ResearchSections";
import { coursePhaseHelp, coursePhaseLabels, coursePhaseOrder } from "@/data/taxonomy";

const references = [
  <>
    Jan Rotmans, René Kemp, and Marjolein van Asselt, &ldquo;More Evolution
    than Revolution: Transition Management in Public Policy,&rdquo;{" "}
    <i>Foresight</i> 3, no. 1 (2001): 15&ndash;31.
  </>,
  <>
    Frank W. Geels, &ldquo;Technological Transitions as Evolutionary
    Reconfiguration Processes: A Multi-Level Perspective and a
    Case-Study,&rdquo; <i>Research Policy</i> 31, no. 8&ndash;9 (2002):
    1257&ndash;1274.
  </>,
  <>Everett M. Rogers, <i>Diffusion of Innovations</i> (New York: Free Press, 1962; 5th ed., 2003).</>,
  <>
    Joseph A. Schumpeter, <i>The Theory of Economic Development</i>, trans.
    Redvers Opie (Cambridge, MA: Harvard University Press, 1934; first
    published in German, 1911).
  </>,
  <>
    Benoît Godin, &ldquo;The Linear Model of Innovation: The Historical
    Construction of an Analytical Framework,&rdquo; <i>Science, Technology,
    &amp; Human Values</i> 31, no. 6 (2006): 639&ndash;667.
  </>,
  <>
    U.S. Bureau of the Census,{" "}
    <a href="https://www2.census.gov/library/publications/1975/compendia/hist_stats_colonial-1970/hist_stats_colonial-1970p2-chS.pdf" target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
      <i>Historical Statistics of the United States, Colonial Times to 1970</i>
    </a>
    , Bicentennial ed., pt. 2 (Washington, DC: Government Printing Office,
    1975), series S 108&ndash;119, p. 827.
  </>,
  <>
    Franklin D. Roosevelt,{" "}
    <a href="https://www.presidency.ucsb.edu/documents/executive-order-7037-establishing-the-rural-electrification-administration" target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
      &ldquo;Executive Order 7037: Establishing the Rural Electrification Administration,&rdquo;
    </a>{" "}
    May 11, 1935, The American Presidency Project, University of California,
    Santa Barbara.
  </>,
  <>
    IEEE History Center,{" "}
    <a href="https://ethw.org/Milestones:Pearl_Street_Station,_1882" target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">
      &ldquo;Milestones: Pearl Street Station, 1882,&rdquo;
    </a>{" "}
    Engineering and Technology History Wiki.
  </>,
];

function Ref({ n }: { n: number }) {
  return (
    <sup className="num text-[0.62em]">
      <a href={`#ref-${n}`} className="focus-ring rounded-sm px-[0.1em] text-accent hover:text-accent-strong">
        {n}
      </a>
    </sup>
  );
}

export const metadata: Metadata = {
  title: "Methodology",
  description: "How cases are selected, written, and coded, and how the coded data can be used for research.",
};

const PAPER = "/hindsight-white-paper.pdf";

export default function MethodologyPage() {
  const P = "mt-2 leading-relaxed text-ink-muted";
  const H2 = "font-serif-display text-lg font-semibold text-ink";
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        Methodology
      </h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        How we select, write, and code cases&mdash;and how researchers can use the resulting data. See the{" "}
        <a href={PAPER} className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent">
          white paper
        </a>{" "}
        (PDF) for details.
      </p>

      <div className="mt-10 flex flex-col gap-9">
        <section>
          <h2 className={H2}>The question</h2>
          <p className={P}>
            Conversations about the socioeconomic impacts of AI center largely on whose work it will replace, who
            will benefit, and how governments will respond to pushback. Hindsight tracks how past technologies
            settled these same questions. Each case follows a single technology from its first users until it
            becomes routine or gets abandoned, recording who adopted it, who opposed it, who profited, and which
            laws, trades, and habits had to shift before it was accepted. Using one format across the board lets
            you compare them side by side.
          </p>
        </section>

        <section>
          <h2 className={H2}>Selecting cases</h2>
          <p className={P}>
            A case requires a specific technology or scientific finding plus documentary evidence of how people
            responded to it. To build our list, we started with Kendall Haven&apos;s{" "}
            <i>100 Greatest Science Discoveries of All Time</i> and Jack Challoner&apos;s{" "}
            <i>1001 Inventions That Changed the World</i>
            {" "}(see the{" "}
            <a href="https://github.com/jonahablack/Hindsight/blob/main/data/haven-seed-candidates.json" target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">Haven</a>{" "}
            and{" "}
            <a href="https://github.com/jonahablack/Hindsight/blob/main/data/1001-inventions-seed-candidates.json" target="_blank" rel="noopener noreferrer" className="underline decoration-border-strong underline-offset-2 hover:text-accent">Challoner</a>{" "}
            lists), though we don&apos;t cite either book. Instead, we build each case from primary documents and
            scholarly histories, footnoting every statement. We sort cases into four domains based on what they
            changed: the body, knowledge and communication, work and materials, and power and order.
          </p>
        </section>

        <section id="course" className="scroll-mt-24">
          <h2 className={H2}>How a case is told</h2>
          <div className="mt-2 space-y-4 leading-relaxed text-ink-muted">
            <p>
              We tell every story in four phases adapted from transition studies, which holds that a better
              technology seldom wins out until the regulations, firms, skills, and habits built around the old one
              change as well.<Ref n={1} /><Ref n={2} />
            </p>
            <dl className="space-y-3 border-l border-border pl-4">
              {coursePhaseOrder.map((phase) => (
                <div key={phase}>
                  <dt className="font-semibold text-ink">{coursePhaseLabels[phase]}</dt>
                  <dd>{coursePhaseHelp[phase]}</dd>
                </div>
              ))}
            </dl>
            <p>
              We borrow the term &ldquo;early adopters&rdquo; from diffusion studies for the first users outside the
              team that developed the technology.<Ref n={3} /> The electrification of American homes and farms
              followed this arc closely.
            </p>
            <AdoptionCurve
              markers={[
                {
                  year: 1882,
                  value: 0,
                  text: <>September 4, 1882: Thomas Edison&apos;s Pearl Street Station in lower Manhattan begins selling electricity to the surrounding blocks.<Ref n={8} /></>,
                },
                {
                  year: 1907,
                  value: 8.0,
                  text: <>1907: 8 percent of American homes have electric service, in the first year for which national figures exist.<Ref n={6} /></>,
                },
                {
                  year: 1920,
                  value: 34.7,
                  text: <>1920: 34.7 percent of homes have electric service, but only 1.6 percent of farms.<Ref n={6} /></>,
                },
                {
                  year: 1930,
                  value: 68.2,
                  text: <>1930&ndash;1935: Through the worst years of the Depression, the share of homes with electricity stays between 66.7 and 68.2 percent.<Ref n={6} /></>,
                },
                {
                  year: 1935,
                  value: 12.6,
                  text: <>May 11, 1935: President Franklin Roosevelt establishes the Rural Electrification Administration to run a program of power projects in rural areas, where 12.6 percent of farms then have electricity. By 1950 the figure is 77.7 percent.<Ref n={6} /><Ref n={7} /></>,
                },
                {
                  year: 1956,
                  value: 98.8,
                  text: <>1956: 98.8 percent of homes and 95.9 percent of farms have electric service.<Ref n={6} /></>,
                },
              ]}
            />
            <p>
              We prefer this model to the older sequence of discovery, invention, innovation, and diffusion,
              <Ref n={4} /><Ref n={5} /> because that leaves out both opposition and the laws and jobs that changed
              around the technology. In practice, many technologies stall, reverse, or pass through two phases at
              once; our narratives note these detours.
            </p>
          </div>
        </section>

        <ResearchSections rogers={<Ref n={3} />} />

        <section id="contribute">
          <h2 className={H2}>Contribute</h2>
          <p className={P}>
            Sources, corrections, and new cases are welcome; see{" "}
            <a
              href="https://github.com/jonahablack/Hindsight/blob/main/CONTRIBUTING.md"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
            >
              CONTRIBUTING.md
            </a>
            . We&apos;re currently rewriting remaining cases from primary and scholarly sources, adding cases from
            outside Europe and North America (and cases without opposition), and recoding a sample by hand.
          </p>
        </section>

        <section id="references" className="scroll-mt-24 border-t border-border-strong pt-6">
          <h2 className={H2}>References</h2>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-ink-muted">
            {references.map((ref, i) => (
              <li key={i} id={`ref-${i + 1}`} className="flex scroll-mt-24 gap-3">
                <span className="num w-5 shrink-0 text-right text-ink-faint">{i + 1}.</span>
                <span>{ref}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
