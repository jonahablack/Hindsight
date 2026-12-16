// Core data model for a case in the "Knowing Enough to Act" archive.
// Every field here is meant to stay legible to a non-technical contributor
// editing data/cases.ts by hand — see CONTRIBUTING.md.
//
// The project's question: what happens after a society acquires a new
// capability, before it has learned how to live with it? Each case follows one
// science, technology, or system of knowledge from its
// arrival in an existing social world through what had to change around
// it.

/**
 * The four domains of life a new thing could change. They are meant to be
 * as mutually exclusive as possible: a case belongs to exactly one.
 * See data/taxonomy.ts for labels and guiding questions.
 */
export type CaseCategory =
  | "the-body"
  | "knowledge-and-communication"
  | "work-and-materials"
  | "power-and-order";

/** The narrower theme inside a domain. Each theme belongs to one domain (see themeDomain in data/taxonomy.ts). */
export type CaseTheme =
  // The body
  | "medicine-and-surgery"
  | "public-health"
  | "reproduction-and-sexuality"
  | "food-drink-and-drugs"
  | "appearance-and-care"
  // Knowledge and communication
  | "writing-print-and-post"
  | "signals-sound-and-broadcast"
  | "computing-and-networks"
  | "instruments-and-images"
  | "measures-and-standards"
  | "sciences-and-theories"
  // Work and materials
  | "farming-and-food-supply"
  | "factories-and-machines"
  | "energy-and-power"
  | "materials-and-chemistry"
  | "building-and-infrastructure"
  | "transport"
  | "home-and-leisure"
  // Power and order
  | "war-and-weapons"
  | "money-and-commerce"
  | "law-and-administration";

/** How far the new thing's reach extended, as a rough secondary filter. */
export type Scale =
  | "individual-household"
  | "local-institution"
  | "city-regional-authority"
  | "national-government"
  | "international-transnational-network"
  | "civilizational-long-horizon";

/** How hard the new thing was to undo once it took hold. */
export type Reversibility =
  | "easily-reversible"
  | "reversible-with-cost"
  | "hard-to-reverse"
  | "effectively-irreversible";

export type ResearchStatus =
  | "prototype-verification-in-progress"
  | "research-backed-sources-linked"
  | "interpretive-framing-under-development";

/**
 * The four phases of a sociotechnical transition (Rotmans, Kemp, and van
 * Asselt 2001; Geels 2002). Each is one or more paragraphs; separate
 * paragraphs with a blank line ("\n\n"). Inline citation markers like
 * "[2]" point into the case's `sources`.
 */
export interface CourseNarrative {
  /** What arrived, and the established order it entered: habits, institutions, authorities. */
  predevelopment: string;
  /** Who took it up first and what they promised; who resisted, and why. */
  takeOff: string;
  /** The turning point, and what had to change around it. */
  acceleration: string;
  /** The new normal, and what people at the time could not yet see. */
  stabilization: string;
}

export interface CaseLocation {
  label: string;
  latitude: number;
  longitude: number;
  /** This point's role in the case, e.g. "origin", "a site of resistance", "where it was first adopted". */
  role?: string;
}

export interface CaseSource {
  citation: string;
  url?: string;
  note?: string;
}

export interface Case {
  id: string;
  title: string;
  subtitle: string;

  /** The domain. Must match the domain of `theme`. */
  category: CaseCategory;
  theme: CaseTheme;
  scale: Scale;
  reversibility: Reversibility;
  researchStatus: ResearchStatus;

  /** Human-readable historical period, e.g. "1517–1534" or "1960". Kept as text, not a strict date. */
  period: string;
  /** Approximate start year, used only for optional secondary sorting/filtering. */
  periodStartYear: number;

  /** Human-readable geography or network description. */
  geography: string;
  /** Primary marker location for the map. */
  primaryLocation: CaseLocation;
  /** Additional points along the route of circulation, adoption, or resistance. */
  relatedLocations: CaseLocation[];

  /** The case's course, in the four phases of a transition. */
  course: CourseNarrative;
  /** Open questions this case raises, not conclusions. */
  questionsForPresent: string[];

  /** Distinguishes established historical fact from this project's interpretive framing. */
  caution: string;
  uncertaintyNotes: string;

  sources: CaseSource[];
}

/* --- Projections -----------------------------------------------------------
   A full Case is large, and the whole set is ~1.7MB. Client components get
   only the fields they actually render, so browsing the index or the globe
   does not ship every narrative section of all 257 cases. */

/** What the explore index row and the filter logic read. */
export type CaseSummary = Pick<
  Case,
  | "id"
  | "title"
  | "subtitle"
  | "period"
  | "periodStartYear"
  | "geography"
  | "category"
  | "theme"
  | "scale"
  | "reversibility"
  | "researchStatus"
>;

/** What the globe and its sidebar read. */
export type CaseMapPoint = Pick<
  Case,
  | "id"
  | "title"
  | "period"
  | "periodStartYear"
  | "geography"
  | "category"
  | "theme"
  | "researchStatus"
  | "primaryLocation"
  | "relatedLocations"
>;

/** What the side-by-side comparison table reads, fetched on demand. */
export type CaseComparison = Pick<
  Case,
  | "id"
  | "title"
  | "period"
  | "category"
  | "theme"
  | "scale"
  | "reversibility"
  | "researchStatus"
  | "course"
  | "questionsForPresent"
>;
