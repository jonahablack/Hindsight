import type { Metadata } from "next";
import { Suspense } from "react";
import { getCaseSummaries } from "@/data/cases";
import ClassificationTree from "@/components/ClassificationTree";

export const metadata: Metadata = {
  title: "Classification",
  description: "Narrow the archive one question at a time, down to a handful of cases.",
};

export default function ClassificationPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="font-serif-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          Classification
        </h1>
        <p className="mt-4 leading-relaxed text-ink-muted">
          Narrow the archive one question at a time: which part of life a
          new thing changed, which area within it, when it arrived, and how
          far it reached. Each bar is split by how many cases fall on each
          side, and every branch ends in a short list.
        </p>
      </header>
      <div className="mt-10">
        {/* The client reads ?path= itself, which keeps this page static. */}
        <Suspense
          fallback={
            <p className="border-y border-border py-16 text-center text-sm text-ink-faint">
              Loading the classification…
            </p>
          }
        >
          <ClassificationTree cases={getCaseSummaries()} />
        </Suspense>
      </div>
    </div>
  );
}
