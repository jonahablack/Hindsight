import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "What Hindsight is and where its cases come from.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
        About
      </h1>
      <div className="mt-7 flex flex-col gap-5 text-lg leading-relaxed text-ink-muted">
        <p>
          Hindsight collects case histories of new sciences and technologies,
          such as the granaries built at Dhra&prime; in the Jordan Valley
          around 9300 BCE and the Drudge Report in 1998. Each case names who took the
          technology up, who opposed it, and which laws, trades, and habits
          changed before it became routine.
        </p>
        <p>
          Most cases began as entries in Kendall Haven&apos;s{" "}
          <i>100 Greatest Science Discoveries of All Time</i> and Jack
          Challoner&apos;s <i>1001 Inventions That Changed the World</i>.
          Each case cites its own sources, primary where possible. Most cases
          are set in Europe and the United States.
        </p>
      </div>
    </div>
  );
}
