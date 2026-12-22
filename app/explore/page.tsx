import type { Metadata } from "next";
import { Suspense } from "react";
import { getCaseSummaries } from "@/data/cases";
import ExploreClient from "./ExploreClient";

export const metadata: Metadata = {
  title: "Explore",
  description: "Browse, filter, and compare cases.",
};

export default function ExplorePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header>
        <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          Explore the cases
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
          Cases are grouped by the part of life they changed. Filter by
          theme, scale, reversibility, or research status.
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
