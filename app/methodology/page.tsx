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
  <>
    Frank W. Geels and Johan Schot, &ldquo;Typology of Sociotechnical
    Transition Pathways,&rdquo; <i>Research Policy</i> 36, no. 3 (2007):
    399&ndash;417.
  </>,
  <>
    Frank W. Geels, &ldquo;The Dynamics of Transitions in Socio-technical
    Systems: A Multi-level Analysis of the Transition Pathway from
    Horse-drawn Carriages to Automobiles (1860&ndash;1930),&rdquo;{" "}
    <i>Technology Analysis &amp; Strategic Management</i> 17, no. 4 (2005):
    445&ndash;476.
  </>,
  <>Everett M. Rogers, <i>Diffusion of Innovations</i> (New York: Free Press, 1962; 5th ed., 2003).</>,
  <>Clark Wissler, <i>Man and Culture</i> (New York: Thomas Y. Crowell, 1923).</>,
  <>Roland B. Dixon, <i>The Building of Cultures</i> (New York: Charles Scribner&apos;s Sons, 1928).</>,
  <>Ralph Linton, <i>The Study of Man: An Introduction</i> (New York: D. Appleton-Century, 1936).</>,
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
  description: "How cases are chosen, sourced, written, sorted and coded, and how to use the coded data for research.",
};

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        Methodology
      </h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        How cases are selected, sourced, narrated, classified and coded, and how to use the data for research.
      </p>

      <div className="mt-10 flex flex-col gap-9">
        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            The question
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Each case traces a single science or technology from its first
            users to the point at which it became routine or was abandoned.
            For each, we record who adopted the technology, who opposed it,
            and which laws, trades, and habits had to change before it was
            accepted.
          </p>
        </section>

        <section id="course" className="scroll-mt-24">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            How a case is told
          </h2>
          <div className="mt-2 space-y-4 leading-relaxed text-ink-muted">
            <p>
              We narrate every case in four phases, which we have adapted from
              the field of transition studies.
            </p>
            <aside className="rounded-sm bg-paper-raised px-5 py-4 text-[0.95rem]">
              <p className="font-semibold text-ink">About transition studies</p>
              <p className="mt-1">
                Transition studies took shape in the late 1990s, in Dutch
                research on energy and environmental policy. Its practitioners,
                chiefly economists, sociologists, and historians of technology,
                examine how a society moves from one means of meeting a basic
                need to another: from sail to steam, from the horse to the
                automobile, from coal to renewable power. Their central finding
                is that a superior technology seldom prevails on its merits
                alone. The regulations, firms, skills, and habits organized
                around the established technology must change as well, and the
                adjustment commonly takes decades.<Ref n={1} /><Ref n={2} />
              </p>
            </aside>
            <dl className="space-y-3 border-l border-border pl-4">
              {coursePhaseOrder.map((phase) => (
                <div key={phase}>
                  <dt className="font-semibold text-ink">{coursePhaseLabels[phase]}</dt>
                  <dd>{coursePhaseHelp[phase]}</dd>
                </div>
              ))}
            </dl>
            <p>
              The phases follow the rate at which a new technology spreads.
              During predevelopment it is used by a small number of people,
              and that number grows slowly, often for many years. At take-off
              its use begins to climb, and during acceleration it spreads
              rapidly, because each change makes the next one easier: cheaper
              production attracts more buyers, a larger market warrants new
              laws and new forms of training, and these in turn draw still more
              users. At stabilization growth slows, since most of those who
              will ever use the technology already do.<Ref n={1} /> Research on
              how new ideas and products spread through a population has found
              the same slow beginning, rapid middle, and gradual close. From
              that research the cases take the term &ldquo;early
              adopters,&rdquo; meaning the first users outside the small group
              that developed a technology.<Ref n={5} />
            </p>
            <p>
              The electrification of American homes and farms between 1882 and
              1956 follows this course.
            </p>
            <AdoptionCurve
              markers={[
                {
                  year: 1882,
                  value: 0,
                  text: <>September 4, 1882: Thomas Edison&apos;s Pearl Street Station in lower Manhattan begins selling electricity to the surrounding blocks.<Ref n={13} /></>,
                },
                {
                  year: 1907,
                  value: 8.0,
                  text: <>1907: 8 percent of American homes have electric service, in the first year for which national figures exist.<Ref n={11} /></>,
                },
                {
                  year: 1920,
                  value: 34.7,
                  text: <>1920: 34.7 percent of homes have electric service, but only 1.6 percent of farms.<Ref n={11} /></>,
                },
                {
                  year: 1930,
                  value: 68.2,
                  text: <>1930&ndash;1935: Through the worst years of the Depression, the share of homes with electricity stays between 66.7 and 68.2 percent.<Ref n={11} /></>,
                },
                {
                  year: 1935,
                  value: 12.6,
                  text: <>May 11, 1935: President Franklin Roosevelt establishes the Rural Electrification Administration to run a program of power projects in rural areas, where 12.6 percent of farms then have electricity. By 1950 the figure is 77.7 percent.<Ref n={11} /><Ref n={12} /></>,
                },
                {
                  year: 1956,
                  value: 98.8,
                  text: <>1956: 98.8 percent of homes and 95.9 percent of farms have electric service.<Ref n={11} /></>,
                },
              ]}
            />
            <p className="text-[0.95rem]">
              The phase boundaries are drawn from the line for all homes. Farms
              passed through the same phases ten to twenty years later.
            </p>
            <p>
              The pattern has been tested against historical transitions, among
              them the replacement of horse-drawn carriages by automobiles
              between 1860 and 1930.<Ref n={2} /><Ref n={4} /> These studies
              show that transitions need not end alike. In some, the new
              technology displaces the old and the firms that made it fail; in
              others, the established industry adopts the new technology and
              survives.<Ref n={3} />
            </p>
            <p>
              Many histories of technology rely instead on an older
              sequence&mdash;<strong className="font-semibold text-ink">discovery,
              invention, innovation, and diffusion</strong>&mdash;in which a
              finding is made, a device is built from it, a business brings the
              device to market, and its use spreads. The sequence draws on
              early twentieth-century anthropology, which asked how cultures
              acquire new things,<Ref n={6} /><Ref n={7} /><Ref n={8} /> and on
              economics, which distinguished the invention of a product from
              its commercial introduction.<Ref n={9} /> Hindsight sets it aside
              because it omits those who opposed a new technology and the laws
              and occupations that changed around it. Historians have also
              observed that few technologies passed in a straight line from
              laboratory to market.<Ref n={10} />
            </p>
            <p>
              The phases are intended to organize the evidence, and in practice
              many cases stall, reverse, or pass through two phases at once.
              The narratives record these departures from the pattern.
            </p>
          </div>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Categories
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            We classify cases by the part of life they altered, under four
            domains: the body; knowledge and communication; work and
            materials; and power and order. Each domain is divided into
            themes, so that <i>instruments and images</i>, for example, falls
            under <i>knowledge and communication</i>. Cases may also be
            filtered by era and by the extent of their spread.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            What belongs here
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            A case requires a specific technology or scientific finding and
            documentary evidence of how people responded to it. Political and
            biographical episodes are included only when a technology stands
            at their center.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Where cases come from
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Most cases began as entries in two books. The books suggested
            subjects; neither is cited as a source.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            <li>
              Kendall Haven,{" "}
              <i className="text-ink">100 Greatest Science Discoveries of All Time</i>.
              Because the book concerns discoveries about nature, few of its
              entries became cases. See{" "}
              <a
                href="https://github.com/jonahablack/Hindsight/blob/main/data/haven-seed-candidates.json"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
              >
                data/haven-seed-candidates.json
              </a>
              .
            </li>
            <li>
              Jack Challoner, ed.,{" "}
              <i className="text-ink">1001 Inventions That Changed the World</i>.
              Its entries frequently mention adoption or opposition, and about
              a quarter of them became cases. See{" "}
              <a
                href="https://github.com/jonahablack/Hindsight/blob/main/data/1001-inventions-seed-candidates.json"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
              >
                data/1001-inventions-seed-candidates.json
              </a>
              .
            </li>
          </ul>
        </section>

        <ResearchSections rogers={<Ref n={5} />} />

        <section id="contribute">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Contribute
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Suggestions of sources, corrections, and new cases are welcome;
            see{" "}
            <a
              href="https://github.com/jonahablack/Hindsight/blob/main/CONTRIBUTING.md"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
            >
              CONTRIBUTING.md
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Further work
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            <li>Re-source the remaining cases on primary and scholarly sources.</li>
            <li>Add cases from outside Europe and the United States, which the present collection favors.</li>
            <li>Indicate where sources disagree.</li>
            <li>Allow readers to submit sources and corrections through the site.</li>
          </ul>
        </section>

        <section id="references" className="scroll-mt-24 border-t border-border-strong pt-6">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            References
          </h2>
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
