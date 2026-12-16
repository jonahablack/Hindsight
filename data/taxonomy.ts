// Labels, guiding questions, and ordering for every controlled vocabulary
// used across the archive. Keeping this separate from data/cases.ts means
// the filter UI and case detail pages always render consistent language.

import type {
  CourseNarrative,
  CaseCategory,
  CaseTheme,
  ResearchStatus,
  Reversibility,
  Scale,
} from "@/types/case";

export const categoryLabels: Record<CaseCategory, string> = {
  "the-body": "The body",
  "knowledge-and-communication": "Knowledge and communication",
  "work-and-materials": "Work and materials",
  "power-and-order": "Power and order",
};

export const categoryOrder: CaseCategory[] = [
  "the-body",
  "knowledge-and-communication",
  "work-and-materials",
  "power-and-order",
];

export const categoryGuidingQuestion: Record<CaseCategory, string> = {
  "the-body": "How did a new treatment, substance, or product change trust, risk, and the experience of the body?",
  "knowledge-and-communication": "What happened when people could record, send, see, measure, or explain something they could not before?",
  "work-and-materials": "How did new machines, materials, and infrastructure reorganize labor, distance, and daily life?",
  "power-and-order": "How did a technical system redistribute force, money, authority, and accountability?",
};

export const themeLabels: Record<CaseTheme, string> = {
  "medicine-and-surgery": "Medicine and surgery",
  "public-health": "Public health and sanitation",
  "reproduction-and-sexuality": "Reproduction and sexuality",
  "food-drink-and-drugs": "Food, drink, and drugs",
  "appearance-and-care": "Appearance, clothing, and care",
  "writing-print-and-post": "Writing, print, and post",
  "signals-sound-and-broadcast": "Signals, sound, and broadcast",
  "computing-and-networks": "Computing and networks",
  "instruments-and-images": "Instruments and images",
  "measures-and-standards": "Measures and standards",
  "sciences-and-theories": "Sciences and theories",
  "farming-and-food-supply": "Farming and food supply",
  "factories-and-machines": "Factories and machines",
  "energy-and-power": "Energy and power",
  "materials-and-chemistry": "Materials and chemistry",
  "building-and-infrastructure": "Building and infrastructure",
  transport: "Transport",
  "home-and-leisure": "Home and leisure",
  "war-and-weapons": "War and weapons",
  "money-and-commerce": "Money and commerce",
  "law-and-administration": "Law, policing, and administration",
};

/** Which domain each theme sits in; the order here is the display order. */
export const themeDomain: Record<CaseTheme, CaseCategory> = {
  "medicine-and-surgery": "the-body",
  "public-health": "the-body",
  "reproduction-and-sexuality": "the-body",
  "food-drink-and-drugs": "the-body",
  "appearance-and-care": "the-body",
  "writing-print-and-post": "knowledge-and-communication",
  "signals-sound-and-broadcast": "knowledge-and-communication",
  "computing-and-networks": "knowledge-and-communication",
  "instruments-and-images": "knowledge-and-communication",
  "measures-and-standards": "knowledge-and-communication",
  "sciences-and-theories": "knowledge-and-communication",
  "farming-and-food-supply": "work-and-materials",
  "factories-and-machines": "work-and-materials",
  "energy-and-power": "work-and-materials",
  "materials-and-chemistry": "work-and-materials",
  "building-and-infrastructure": "work-and-materials",
  transport: "work-and-materials",
  "home-and-leisure": "work-and-materials",
  "war-and-weapons": "power-and-order",
  "money-and-commerce": "power-and-order",
  "law-and-administration": "power-and-order",
};

export const themeOrder = Object.keys(themeDomain) as CaseTheme[];

export const scaleLabels: Record<Scale, string> = {
  "individual-household": "Individual or household",
  "local-institution": "Local institution",
  "city-regional-authority": "City or regional authority",
  "national-government": "National government",
  "international-transnational-network": "International or transnational network",
  "civilizational-long-horizon": "Civilizational or long-horizon reach",
};

export const scaleOrder: Scale[] = [
  "individual-household",
  "local-institution",
  "city-regional-authority",
  "national-government",
  "international-transnational-network",
  "civilizational-long-horizon",
];

export const reversibilityLabels: Record<Reversibility, string> = {
  "easily-reversible": "Easily reversible",
  "reversible-with-cost": "Reversible with significant cost",
  "hard-to-reverse": "Hard to reverse",
  "effectively-irreversible": "Effectively irreversible",
};

export const reversibilityOrder: Reversibility[] = [
  "easily-reversible",
  "reversible-with-cost",
  "hard-to-reverse",
  "effectively-irreversible",
];

export const researchStatusLabels: Record<ResearchStatus, string> = {
  "prototype-verification-in-progress":
    "Prototype: source verification in progress",
  "research-backed-sources-linked": "Research-backed: sources linked",
  "interpretive-framing-under-development":
    "Interpretive framing: under development",
};

export const researchStatusOrder: ResearchStatus[] = [
  "prototype-verification-in-progress",
  "research-backed-sources-linked",
  "interpretive-framing-under-development",
];

/* --- The course of a case ---------------------------------------------------
   Every case narrates its course in the four phases of a sociotechnical
   transition (Rotmans, Kemp, and van Asselt 2001; Geels 2002; Geels and
   Schot 2007). See the methodology page for references and limits. */

export type CoursePhase = keyof CourseNarrative;

export const coursePhaseOrder: CoursePhase[] = [
  "predevelopment",
  "takeOff",
  "acceleration",
  "stabilization",
];

export const coursePhaseLabels: Record<CoursePhase, string> = {
  predevelopment: "Predevelopment",
  takeOff: "Take-off",
  acceleration: "Acceleration",
  stabilization: "Stabilization",
};

/** What each phase covers in a case, in plain words. */
export const coursePhaseHelp: Record<CoursePhase, string> = {
  predevelopment: "What arrived, and the established order it entered: the habits, institutions, and authorities already in place.",
  takeOff: "Who took it up first and what they promised, and who resisted it, and why.",
  acceleration: "The turning point, and what had to change around it: rules, training, industries, infrastructure.",
  stabilization: "The new normal it settled into, and what people at the time could not yet see.",
};
