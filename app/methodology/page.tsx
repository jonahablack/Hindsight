import type { Metadata } from "next";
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
  description: "How cases are chosen, written, and sorted, and the limits of the approach.",
};

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        Methodology
      </h1>
      <p className="mt-4 border-b border-border-strong pb-8 text-xl leading-relaxed text-ink-muted">
        How cases are chosen, written, and sorted, and where the approach
        falls short.
      </p>

      <div className="mt-10 flex flex-col gap-9">
        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            The question
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Each case follows one science or technology from its arrival in
            an established society to the point where it became ordinary, or
            failed to. Together, the cases ask what happens when a society
            gains a new capability.
          </p>
        </section>

        <section id="course" className="scroll-mt-24">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            How a case is told
          </h2>
          <div className="mt-2 space-y-4 leading-relaxed text-ink-muted">
            <p>
              Each case is told in four phases, taken from research on how
              societies move from one way of doing things to
              another.<Ref n={1} /><Ref n={2} /> That research starts where
              this archive does: a new technology meets habits, institutions,
              and industries that already work, that resist it, and that must
              change before it becomes ordinary.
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
              Rotmans, Kemp, and van Asselt describe the phases as an S-curve:
              a long period of little visible change, a take-off, a fast middle
              period in which technical, economic, legal, and cultural changes
              reinforce one another, and a leveling off.<Ref n={1} /> The curve
              matches Everett Rogers&apos;s curve of adoption, and the cases
              borrow his terms, such as early adopters.<Ref n={5} /> Frank
              Geels developed the approach from historical cases, including the
              switch from horse-drawn carriages to cars, and showed that such
              changes can unfold in several distinct ways.<Ref n={3} /><Ref n={4} />
            </p>
            <p>
              An older sequence, discovery, invention, innovation, diffusion,
              shaped the archive&apos;s vocabulary. It comes from the
              anthropologists Clark Wissler, Roland Dixon, and Ralph Linton,
              who saw discovery, invention, and diffusion as the main ways a
              culture acquires something new,<Ref n={6} /><Ref n={7} /><Ref n={8} />{" "}
              and from Joseph Schumpeter, who argued that an invention has no
              economic effect until someone puts it to use.<Ref n={9} /> The
              archive uses the four phases instead because the older sequence
              says little about resistance or about what a society had to
              change. It has also been criticized for treating innovation as a
              one-way pipeline from laboratory to market.<Ref n={10} />
            </p>
            <p>
              The phases organize the evidence. They do not claim that every
              technology moved through them in order: real cases stall,
              reverse, and overlap. Aspirin, for example, was in wide use for
              decades before anyone knew how it worked. Each case ends with
              open questions, not conclusions.
            </p>
          </div>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Categories
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Cases are sorted by the part of life they changed, not by date
            or place. The four domains are the body; knowledge and
            communication; work and materials; and power and order. Each
            is divided into themes: the telescope and the Polaroid camera
            both fall under <i>knowledge and communication</i>, in{" "}
            <i>instruments and images</i>. Era and reach come from each
            case&apos;s dates and scale.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            What belongs here
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            A case qualifies when a device, a method, an infrastructure, or
            a body of knowledge entered an established society and forced
            people to rethink authority, risk, communication, work, or daily
            routine. Political or biographical episodes qualify only if a
            specific science or technology is central to them.
          </p>
        </section>

        <section>
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Where cases come from
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            Most cases began as entries in two books. The books suggested
            topics; each case cites its own sources.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            <li>
              Kendall Haven,{" "}
              <i className="text-ink">100 Greatest Science Discoveries of All Time</i>.
              It covers discoveries about nature, so few entries became cases.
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
              Jack Challoner, ed.,{" "}
              <i className="text-ink">1001 Inventions That Changed the World</i>.
              Its entries often mention adoption or resistance; about a
              quarter became cases. See{" "}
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
            Science and technology leave the clearest record of a new
            capability entering an established order: who adopted it, who
            resisted, and what had to change. Readers can draw their own
            parallels to the present.
          </p>
        </section>

        <section id="contribute">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            Contribute
          </h2>
          <p className="mt-2 leading-relaxed text-ink-muted">
            To suggest a source, a correction, or a new case, see{" "}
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
            <li>Replace general secondary sources with primary and scholarly ones.</li>
            <li>Add cases from outside Europe and the United States, which the current set favors.</li>
            <li>Show where sources disagree.</li>
            <li>Let readers submit sources and corrections on the site.</li>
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
