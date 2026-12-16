import type { AdjustmentStep } from "@/types/case";
import {
  adjustmentStageLabels,
  adjustmentStagePhase,
  coursePhaseLabels,
  coursePhaseOrder,
} from "@/data/taxonomy";

/**
 * A case's course, with its stages grouped under the discovery → invention →
 * innovation → diffusion sequence described on the methodology page.
 */
export default function SocialAdjustmentMap({ steps }: { steps: AdjustmentStep[] }) {
  const phases = coursePhaseOrder
    .map((phase) => ({
      phase,
      steps: steps.filter((s) => adjustmentStagePhase[s.stage] === phase),
    }))
    .filter((group) => group.steps.length > 0);

  return (
    <ol className="flex flex-col gap-7">
      {phases.map(({ phase, steps: phaseSteps }) => (
        <li key={phase} className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <h3 className="font-serif-display text-base font-semibold italic text-ink sm:pt-px">
            {coursePhaseLabels[phase]}
          </h3>
          <ol className="flex flex-col gap-4 border-l border-border pl-4">
            {phaseSteps.map((step) => (
              <li key={step.stage}>
                <h4 className="label-caps font-semibold text-ink">
                  {adjustmentStageLabels[step.stage]}
                </h4>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">
                  {step.summary}
                </p>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
