import { Story } from "@/components/asjohan/people";
import { Cover } from "@/components/asjohan/cover";
import { SelectedWork } from "@/components/asjohan/selected-work";
import { Approach } from "@/components/asjohan/approach";
import { approach, highlights } from "@/lib/asjohan/approach";
import { growthStories } from "@/lib/asjohan/growth-stories";
import { projectSkills } from "@/lib/asjohan/skills";
import { readPortfolio } from "@/lib/asjohan/public-projects";

export default async function HomePortfolio() {
  const projects = await readPortfolio();
  // Limit the front page to three original covers in relevance order. Full
  // galleries, reports and workflows are loaded on their own project routes.
  const previews = projects.flatMap(({ id, title, image_url }) => {
    if (!highlights[id] || !image_url || image_url.includes("placeholder")) return [];
    const name = growthStories.find((story) => story.id === id)?.name ?? title;
    return [{ id, title: name, image: image_url }];
  }).slice(0, 3);
  const skills = new Set(projects.flatMap(({ id }) => projectSkills(id).map((item) => item.key)));
  const available = approach.map(({ skill }) => skill).filter((skill) => skills.has(skill));
  return (
    <>
      <Cover />
      <Approach visibleSkills={available} />
      <SelectedWork items={previews} count={projects.length} />
      <Story />
    </>
  );
}
