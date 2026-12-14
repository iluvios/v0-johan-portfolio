import type { Project } from "@/lib/projects";

// Editorial order for a senior growth / martech hiring audience. Keep these
// preferences local to the public portfolio, independent of the admin sort.
const priorities = [
  [50, 28, 25, 43], // Acquisition, sales operations, ecommerce and lifecycle marketing.
  [41, 49, 54],     // Hands-on paid media, CRM, email and B2B demand generation.
  [29, 37, 31],     // Measured SEO, nonprofit and platform growth.
  [45, 46, 44],     // Product launches, outbound and AI-assisted work.
  [42, 53, 52, 48, 47, 38, 30, 40, 51, 35, 33, 32], // Web, commerce and design.
];

type Rank = readonly [tier: number, position: number];
const ranks = new Map<number, Rank>();
priorities.forEach((group, tier) =>
  group.forEach((id, position) => ranks.set(id, [tier, position])),
);

function relevance(project: Project): Rank {
  const rank = ranks.get(project.id);
  if (rank) return rank;

  // Append future work to the most appropriate group until curated.
  const evidence = Boolean(project.case_study?.metrics.length);
  const last = Number.MAX_SAFE_INTEGER;
  if (project.featured && evidence) return [0, last];
  if (project.category === "Growth marketing") return [1, last];
  if (evidence) return [2, last];
  if (project.featured || project.category === "Apps & platforms") return [3, last];
  return [4, last];
}

// Stable ties retain the catalog order. Never mutate admin or agency data.
export function rankProjects(projects: readonly Project[]) {
  return [...projects].sort((a, b) => {
    const [tierA, indexA] = relevance(a);
    const [tierB, indexB] = relevance(b);
    return tierA - tierB || indexA - indexB;
  });
}
