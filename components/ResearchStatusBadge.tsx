import { researchStatusLabels } from "@/data/taxonomy";
import type { ResearchStatus } from "@/types/case";

const dotColor: Record<ResearchStatus, string> = {
  "prototype-verification-in-progress": "bg-warn",
  "research-backed-sources-linked": "bg-accent",
  "interpretive-framing-under-development": "bg-ink-faint",
};

/**
 * Research status is metadata, not a headline. It reads as a quiet marker
 * next to the text it qualifies rather than a filled badge competing with
 * the case title.
 */
export default function ResearchStatusBadge({
  status,
  className = "",
}: {
  status: ResearchStatus;
  className?: string;
}) {
  return (
    <span
      className={`label-caps inline-flex items-center gap-2 text-ink-faint ${className}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dotColor[status]}`} />
      {researchStatusLabels[status]}
    </span>
  );
}
