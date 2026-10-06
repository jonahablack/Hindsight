import type { AdjustmentStep } from "@/types/case";
import { adjustmentStageLabels } from "@/data/taxonomy";

export default function SocialAdjustmentMap({ steps }: { steps: AdjustmentStep[] }) {
  return (
    <ol className="relative flex flex-col">
      {/* The spine the stages hang from. */}
      <span
        aria-hidden
        className="absolute bottom-3 left-[3px] top-3 w-px bg-gradient-to-b from-accent/50 via-border-strong to-border-strong"
      />
      {steps.map((step, index) => (
        <li key={step.stage} className="relative flex gap-4 pb-7 last:pb-0">
          <span
            aria-hidden
            className="relative z-10 mt-[7px] h-[7px] w-[7px] shrink-0 rounded-full bg-paper ring-1 ring-accent/60"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2.5">
              <span aria-hidden className="num text-[11px] text-accent/50">
                {index + 1}
              </span>
              <h3 className="label-caps text-ink">
                {adjustmentStageLabels[step.stage]}
              </h3>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
              {step.summary}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
