import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "What Hindsight is and how it is built.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        About
      </h1>
      <div className="mt-7 flex flex-col gap-5 text-lg leading-relaxed text-ink-muted">
        <p>
          Hindsight is an archive of the sciences, technologies, and medicines
          that changed how people live, and of how societies took them in.
        </p>
        <p>
          Each case follows one new thing, such as a vaccine, an instrument,
          a machine, or a network, from its arrival to its acceptance or
          rejection: who adopted it, who resisted, and what had to change.
          Most cases began as entries in Kendall Haven&apos;s{" "}
          <i>100 Greatest Science Discoveries of All Time</i> and Jack
          Challoner&apos;s <i>1001 Inventions That Changed the World</i>; each
          now cites its own sources. The archive is growing, and for now it
          leans toward Europe and the United States.
        </p>
      </div>
    </div>
  );
}
