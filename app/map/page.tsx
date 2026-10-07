import type { Metadata } from "next";
import { getCaseMapPoints } from "@/data/cases";
import WorldMap from "@/components/WorldMap";

export const metadata: Metadata = {
  title: "Routes and Networks",
  description: "Where each case originated, traveled, and met resistance or adoption.",
};

export default function MapPage() {
  const cases = getCaseMapPoints();

  return (
    <div className="w-full px-2 py-4 sm:px-4 sm:py-5">
      <header className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <p className="label-caps text-accent">Geography</p>
        <h1 className="font-serif-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
          Routes and Networks
        </h1>
      </header>
      <div>
        <WorldMap cases={cases} />
      </div>
      <details className="mt-6 border-t border-border pt-3">
        <summary className="focus-ring w-fit cursor-pointer rounded-sm text-sm text-ink-muted hover:text-ink">About this map</summary>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-muted">
          This map shows, in a rough way, where each case originated, where
          it traveled, and which places played a part in its adoption or
          its resistance. Geography is a secondary lens here. It does not
          explain why a society accepted or resisted something on its
          own, and several cases involve a network of places and
          institutions that one point on a map cannot fully show.
        </p>
      </details>
    </div>
  );
}
