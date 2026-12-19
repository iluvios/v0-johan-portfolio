import type { Project } from "./projects"
import published from "./asjohan-projects.json"

// The same project records and media URLs served by the public A.S. Johan catalog.
// A successful live response always wins, even when the editor hides a project.
const portfolio: Project[] = published

// Use the full snapshot on both sites. Keep offline edits to each list independent.
const agency: Project[] = [...portfolio]

export function fallbackProjects(site: "asjohan" | "energymedia" = "asjohan") {
  return site === "energymedia" ? agency : portfolio
}
