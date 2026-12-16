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

        <section id="course" className="scroll-mt-24">
          <h2 className="font-serif-display text-lg font-semibold text-ink">
            How a case is told
          </h2>
          <div className="mt-2 space-y-4 leading-relaxed text-ink-muted">
            <p>
              Every case follows one new thing through four phases, taken from
              research on sociotechnical transitions: how a society moves from
              one established way of doing things to another.<Ref n={1} /><Ref n={2} />{" "}
              That research starts from the same question as this archive. A
              new technology does not arrive in empty space; it meets a
              &ldquo;regime&rdquo; of habits, institutions, industries, and
              authorities that already works, that resists, and that has to
              reorganize before the new thing becomes ordinary.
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
              Rotmans, Kemp, and van Asselt describe these phases as an
              S-shaped curve: a long stretch in which the established order
              hardly moves, a take-off as change begins, an acceleration in
              which changes in technology, markets, rules, and culture
              reinforce one another, and a stabilization at a new
              equilibrium.<Ref n={1} /> The curve echoes Everett
              Rogers&apos;s S-curve of adoption, whose terms, such as early
              adopters and the consequences of innovations, the cases also
              use.<Ref n={5} /> Frank Geels built the approach out of
              historical cases, including the shift from horse-drawn carriages
              to automobiles, and later showed that transitions follow
              several different pathways rather than one.<Ref n={3} /><Ref n={4} />
            </p>
            <p>
              An older sequence, discovery, invention, innovation, and
              diffusion, informs the archive&apos;s vocabulary. It goes back
              to the anthropologists Clark Wissler, Roland Dixon, and Ralph
              Linton, who treated discovery, invention, and diffusion as the
              main ways a culture comes to hold something
              new,<Ref n={6} /><Ref n={7} /><Ref n={8} /> and to Joseph
              Schumpeter, who separated invention from innovation: until an
              invention is carried into practice, it changes nothing in
              economic life.<Ref n={9} /> The archive uses the transition
              phases instead because that sequence says little about
              resistance, or about what an established society had to change.
              Read as a one-way pipeline from laboratory to society, it has
              also been widely criticized.<Ref n={10} />
            </p>
            <p>
              The phases are a way to organize evidence, not a claim that
              every technology passed through them in order. Real cases loop
              back, stall, and overlap, and a technology can spread long before
              anyone understands why it works, as aspirin did. Each case ends
              with open questions for the present rather than conclusions.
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
