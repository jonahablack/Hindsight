import type { Metadata } from "next";
import { Suspense } from "react";
import { getCaseSummaries } from "@/data/cases";
import ExploreClient from "./ExploreClient";

export const metadata: Metadata = {
  title: "Explore",
  description: "Browse and compare cases, grouped by category.",
};

export default function ExplorePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header>
        <p className="label-caps text-accent">The index</p>
        <h1 className="mt-3 font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          Explore the cases
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
          Cases are grouped by what kind of new thing arrived, not by when
          or where it happened. Use the filters to sort by scale, how easy
          it was to undo, or research status.
        </p>
      </header>
      <div className="mt-10">
        {/* The client reads ?category= itself, which keeps this page static. */}
        <Suspense
          fallback={
            <p className="label-caps border-y border-border py-16 text-center text-ink-faint">
              Loading the index…
            </p>
          }
        >
          <ExploreClient cases={getCaseSummaries()} />
        </Suspense>
      </div>
    </div>
  );
}
