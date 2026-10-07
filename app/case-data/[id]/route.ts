import { getAllCases, getCaseComparison } from "@/data/cases";

/**
 * Comparison data for a single case, prerendered to a static file at build
 * time (one per case). The explore index only ships summary fields, so the
 * compare view fetches the narrative sections for the two or three cases a
 * reader actually selected rather than all 257 up front.
 */
export function generateStaticParams() {
  return getAllCases().map((c) => ({ id: c.id }));
}

export const dynamicParams = false;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const comparison = getCaseComparison(id);
  if (!comparison) {
    return Response.json({ error: "Case not found" }, { status: 404 });
  }
  return Response.json(comparison);
}
