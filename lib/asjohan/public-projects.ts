import { cache } from "react";
import { readPublicProjects } from "@/lib/public-projects";
import { rankProjects } from "@/lib/asjohan/project-relevance";

export const readPortfolio = cache(async (id?: number) =>
  rankProjects(await readPublicProjects("asjohan", id)),
);
