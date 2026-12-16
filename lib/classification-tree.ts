import type { CaseSummary } from "@/types/case";
import { categoryLabels, categoryOrder, themeLabels, themeOrder } from "@/data/taxonomy";

/**
 * The classification tree narrows the archive one question at a time:
 * which domain of life a new thing changed, which theme within it, when it
 * arrived, and how far it reached. Domain and theme come from each case's
 * own tags; era and reach are derived, so they need no upkeep.
 */

export interface TreeGroup {
  id: string;
  label: string;
  match: (c: CaseSummary) => boolean;
}

export interface TreeLevel {
  key: string;
  /** The question a column asks. */
  question: string;
  /** Short name used in the path summary. */
  noun: string;
  groups: TreeGroup[];
}

/** A branch with this many cases or fewer lists them rather than splitting again. */
export const LEAF_SIZE = 8;

export const treeLevels: TreeLevel[] = [
  {
    key: "domain",
    question: "What part of life did it change?",
    noun: "Domain",
    groups: categoryOrder.map((cat) => ({
      id: cat,
      label: categoryLabels[cat],
      match: (c) => c.category === cat,
    })),
  },
  {
    key: "theme",
    question: "Which area?",
    noun: "Theme",
    groups: themeOrder.map((theme) => ({
      id: theme,
      label: themeLabels[theme],
      match: (c) => c.theme === theme,
    })),
  },
  {
    key: "era",
    question: "When did it arrive?",
    noun: "Era",
    groups: [
      { id: "before-1500", label: "Before 1500", match: (c) => c.periodStartYear < 1500 },
      { id: "1500-1749", label: "1500–1749", match: (c) => c.periodStartYear >= 1500 && c.periodStartYear < 1750 },
      { id: "1750-1849", label: "1750–1849", match: (c) => c.periodStartYear >= 1750 && c.periodStartYear < 1850 },
      { id: "1850-1913", label: "1850–1913", match: (c) => c.periodStartYear >= 1850 && c.periodStartYear < 1914 },
      { id: "1914-1944", label: "1914–1944", match: (c) => c.periodStartYear >= 1914 && c.periodStartYear < 1945 },
      { id: "since-1945", label: "Since 1945", match: (c) => c.periodStartYear >= 1945 },
    ],
  },
  {
    key: "reach",
    question: "How far did it reach?",
    noun: "Reach",
    groups: [
      {
        id: "local",
        label: "Household, institution, or city",
        match: (c) =>
          c.scale === "individual-household" ||
          c.scale === "local-institution" ||
          c.scale === "city-regional-authority",
      },
      { id: "national", label: "A nation", match: (c) => c.scale === "national-government" },
      {
        id: "global",
        label: "Across borders or civilizations",
        match: (c) =>
          c.scale === "international-transnational-network" ||
          c.scale === "civilizational-long-horizon",
      },
    ],
  },
];

export interface BranchOption {
  group: TreeGroup;
  cases: CaseSummary[];
}

export interface TreeColumn {
  level: TreeLevel;
  /** Cases arriving at this column, i.e. the parent branch. */
  cases: CaseSummary[];
  options: BranchOption[];
  selectedId: string | null;
}

export interface TreeState {
  columns: TreeColumn[];
  /** The path actually applied, after dropping ids that no longer match. */
  path: string[];
  /** Cases at the end of the path. */
  cases: CaseSummary[];
  /** True when the branch is small enough, or deep enough, to stop splitting. */
  isLeaf: boolean;
}

function optionsFor(level: TreeLevel, cases: CaseSummary[]): BranchOption[] {
  return level.groups
    .map((group) => ({ group, cases: cases.filter(group.match) }))
    .filter((option) => option.cases.length > 0);
}

/**
 * Walk the tree along `path`. Levels where every case would fall into a
 * single branch are skipped, since a choice of one is not a choice.
 */
export function walkTree(all: CaseSummary[], path: string[]): TreeState {
  const columns: TreeColumn[] = [];
  const applied: string[] = [];
  let cases = all;
  let step = 0;

  for (const level of treeLevels) {
    if (cases.length <= LEAF_SIZE) break;
    const options = optionsFor(level, cases);
    if (options.length < 2) continue;

    const wanted = path[step];
    const chosen = options.find((o) => o.group.id === wanted) ?? null;
    columns.push({ level, cases, options, selectedId: chosen?.group.id ?? null });
    if (!chosen) {
      return { columns, path: applied, cases, isLeaf: false };
    }
    applied.push(chosen.group.id);
    cases = chosen.cases;
    step++;
  }

  return { columns, path: applied, cases, isLeaf: true };
}
