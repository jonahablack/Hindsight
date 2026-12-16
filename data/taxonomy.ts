// Labels, guiding questions, and ordering for every controlled vocabulary
// used across the archive. Keeping this separate from data/cases.ts means
// the filter UI and case detail pages always render consistent language.

import type {
  AdjustmentStage,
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

export const adjustmentStageLabels: Record<AdjustmentStage, string> = {
  "new-thing": "New thing introduced",
  "existing-habits": "Existing habits and institutions",
  "early-adopters": "Early adopters",
  "opposition-or-hesitation": "Opposition or hesitation",
  "new-practices-and-infrastructures": "New practices and infrastructures",
  "longer-term-consequences": "Longer-term consequences",
};

export const adjustmentStageOrder: AdjustmentStage[] = [
  "new-thing",
  "existing-habits",
  "early-adopters",
  "opposition-or-hesitation",
  "new-practices-and-infrastructures",
  "longer-term-consequences",
];

export const adjustmentStageHelp: Record<AdjustmentStage, string> = {
  "new-thing": "The science, technology, or system of knowledge that arrived.",
  "existing-habits": "The habits, institutions, beliefs, and forms of authority already in place when it arrived.",
  "early-adopters": "Who took it up first, and why.",
  "opposition-or-hesitation": "Who hesitated or resisted, and on what grounds.",
  "new-practices-and-infrastructures": "What had to be built, trained, licensed, or rebuilt around it.",
  "longer-term-consequences": "What followed later, including effects early adopters could not see coming.",
};

/* --- Course of a technology -------------------------------------------------
   The adjustment stages are read through the discovery → invention →
   innovation → diffusion sequence (Wissler, Dixon, Linton; Schumpeter;
   Rogers). See the methodology page for the references and the framework's
   known limits. */

export type CoursePhase = "origin" | "innovation" | "diffusion" | "consequences";

export const coursePhaseOrder: CoursePhase[] = ["origin", "innovation", "diffusion", "consequences"];

export const coursePhaseLabels: Record<CoursePhase, string> = {
  origin: "Discovery or invention",
  innovation: "Innovation",
  diffusion: "Diffusion",
  consequences: "Consequences",
};

export const coursePhaseHelp: Record<CoursePhase, string> = {
  origin: "Something about nature is found out, or a new device or process is made.",
  innovation: "It is put to use in a particular setting, by particular people, against what was already there.",
  diffusion: "It spreads, or fails to, through imitation, adaptation, resistance, and the building of what it needs.",
  consequences: "What its adoption changed, including what no one intended.",
};

export const adjustmentStagePhase: Record<AdjustmentStage, CoursePhase> = {
  "new-thing": "origin",
  "existing-habits": "innovation",
  "early-adopters": "innovation",
  "opposition-or-hesitation": "diffusion",
  "new-practices-and-infrastructures": "diffusion",
  "longer-term-consequences": "consequences",
};
