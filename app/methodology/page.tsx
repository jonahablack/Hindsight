import type { Metadata } from "next";
import WhatChangedPathway from "@/components/WhatChangedPathway";
import {
  adjustmentStageLabels,
  adjustmentStageOrder,
  adjustmentStagePhase,
  coursePhaseHelp,
  coursePhaseLabels,
  coursePhaseOrder,
} from "@/data/taxonomy";

const references = [
  <>Clark Wissler, <i>Man and Culture</i> (New York: Thomas Y. Crowell, 1923).</>,
  <>Roland B. Dixon, <i>The Building of Cultures</i> (New York: Charles Scribner&apos;s Sons, 1928).</>,
  <>Ralph Linton, <i>The Study of Man: An Introduction</i> (New York: D. Appleton-Century, 1936).</>,
  <>
    Joseph A. Schumpeter, <i>The Theory of Economic Development</i>, trans.
    Redvers Opie (Cambridge, MA: Harvard University Press, 1934; first
    published in German, 1911).
  </>,
  <>Everett M. Rogers, <i>Diffusion of Innovations</i> (New York: Free Press, 1962; 5th ed., 2003).</>,
  <>
    Benoît Godin, &ldquo;The Linear Model of Innovation: The Historical
    Construction of an Analytical Framework,&rdquo; <i>Science, Technology,
    &amp; Human Values</i> 31, no. 6 (2006): 639&ndash;667.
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
  description: "How this project picks, builds, and labels its cases, and what its limits are.",
};

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        Methodology
      </h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        This project traces the recurring patterns in how new technologies unsettle existing norms.
      </p>

      <div className="mt-10 flex flex-col gap-9">
        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            The question
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Each case in our archive follows
            one science or technology, from its arrival in an existing
            social world through what had to change around it. Through these cases, we aim to give a broad account of
            what happens after a society acquires a new capability, and how the innovation is received.
          </p>
        </section>

        <section id="reading">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            How to read a case
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Each case moves from what arrived, through the first promise and
            the first resistance, to what had to change and what people could
            not yet see. Every case shows its own research status and lists
            the sources behind it. Select a stage below to see what it asks.
          </p>
          <div className="mt-6">
            <WhatChangedPathway />
          </div>
        </section>

        <section id="course" className="scroll-mt-24">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            The course of a technology
          </h2>
          <div className="mt-2 space-y-4 leading-relaxed text-ink-muted">
            <p>
              Each case describes the public course of a new thing with a
              sequence long used in anthropology, economics, and the study of
              technology: discovery, invention, innovation, and diffusion.
            </p>
            <dl className="space-y-3 border-l border-border pl-4">
              <div>
                <dt className="font-semibold text-ink">Discovery</dt>
                <dd>
                  Finding out something about nature that already existed but
                  was unknown, through observation, reasoning, or experiment,
                  as when Galileo first saw the moons of Jupiter.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Invention</dt>
                <dd>
                  Making a new device or process by applying knowledge in a new
                  way, usually first as a prototype that is then improved.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Innovation</dt>
                <dd>
                  Putting a discovery or an invention to use for a particular
                  purpose, in a particular setting.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Diffusion</dt>
                <dd>
                  The spread of an innovation through firms and societies by
                  imitation, adaptation, and adoption.
                </dd>
              </div>
            </dl>
            <p>
              The sequence goes back to early twentieth-century
              anthropologists studying how cultures change. Clark Wissler,
              Roland Dixon, and Ralph Linton treated discovery, invention, and
              diffusion as the main ways a culture comes to hold something
              new.<Ref n={1} /><Ref n={2} /><Ref n={3} /> Joseph Schumpeter
              separated invention from innovation: until an invention is
              carried into practice, it changes nothing in economic
              life.<Ref n={4} /> Everett Rogers&apos;s <i>Diffusion of
              Innovations</i> drew these traditions together and gave
              diffusion its working vocabulary, including adopter categories
              such as innovators and early adopters, and the consequences of
              adoption.<Ref n={5} />
            </p>
            <p>
              On each case page, the six stages of the Social Adjustment Map
              are grouped under these phases:
            </p>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border-strong text-left">
                  <th scope="col" className="py-2 pr-4 font-semibold text-ink">Phase</th>
                  <th scope="col" className="py-2 pr-4 font-semibold text-ink">Stages in a case</th>
                </tr>
              </thead>
              <tbody>
                {coursePhaseOrder.map((phase) => (
                  <tr key={phase} className="border-b border-border align-top">
                    <th scope="row" className="py-2.5 pr-4 text-left font-normal">
                      <span className="block italic text-ink">{coursePhaseLabels[phase]}</span>
                      <span className="mt-0.5 block text-xs text-ink-faint">{coursePhaseHelp[phase]}</span>
                    </th>
                    <td className="py-2.5 pr-4">
                      {adjustmentStageOrder
                        .filter((stage) => adjustmentStagePhase[stage] === phase)
                        .map((stage) => adjustmentStageLabels[stage])
                        .join("; ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Historians of science and technology have criticized reading
              this sequence as a one-way pipeline from laboratory to society,
              often called the linear model of innovation.<Ref n={6} /> Real
              cases loop back, skip steps, and run phases at the same time. A
              technology can spread long before anyone understands why it
              works, as aspirin did. The archive uses the four phases as a way
              to organize evidence, not as a claim that every technology
              passed through them in order.
            </p>
          </div>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Categories
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Cases are classified by the part of life a new thing
            changed, not by when or where it appeared. There are four
            domains, chosen to overlap as little as possible: the body;
            knowledge and communication; work and materials; and power
            and order. Each domain is split into a handful of themes. A
            telescope and a Polaroid camera, centuries apart, both sit
            under <i>knowledge and communication</i>, in{" "}
            <i>instruments and images</i>. Era and reach are not
            assigned by hand; they come from each case&apos;s dates and
            scale.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            What belongs here
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            A case belongs when a claim, a device, an infrastructure, or
            a system of knowledge entered an established social setting
            and forced people to revise how they understood authority,
            risk, communication, work, or ordinary practice. As such, purely
            political or biographical episodes do not qualify unless a
            concrete science or technology sits at the center of the
            story.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Two seed lists
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            We currently draw cases from the following two works.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            <li>
              Kendall Haven&apos;s{" "}
              <span className="text-ink">100 Greatest Science Discoveries of All Time</span>{" "}
              covers discoveries in a narrow sense, facts found out about
              nature. Only a fraction of the list becomes a full case.
              See{" "}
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
              Jack Challoner&apos;s{" "}
              <span className="text-ink">1,001 Inventions That Changed the World</span>{" "}
              covers inventions, and its short chapters often describe
              adoption or resistance directly. About a quarter of its
              entries were flagged as worth a closer look. See{" "}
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

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Why this focus
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            The clearest record of a new capability entering an
            established order, who adopted it, who resisted it, what had
            to change, comes from science and technology. Readers are
            free to draw their own connections to what is arriving now.
          </p>
        </section>

        <section id="contribute">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Contribute
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            If you know a source that should be added, a claim that
            needs a fix, or a case that belongs here, see{" "}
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
            What&apos;s next
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            <li>Check each case against scholarly sources, and add primary sources where they exist.</li>
            <li>Add cases from parts of the world this project has not reached yet; the current set leans toward Europe and the United States.</li>
            <li>Build a clearer way to handle facts that sources disagree on.</li>
            <li>Open a public way for readers to send in sources and fixes.</li>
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
