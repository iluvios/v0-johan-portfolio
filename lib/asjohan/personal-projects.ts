import type { Language } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { growthStories } from "@/lib/asjohan/growth-stories";
import { spanishProject } from "@/lib/asjohan/portfolio-es";

// Headlines on the cards and introductions use the same measures as the cases.
const headlines: Record<number, string> = {
  41: "676 WhatsApp conversations from Google Ads at under $2 each",
  49: "Email opens rose from 12% to 35% and webinar attendance grew fivefold",
  54: "A Shopify launch with creator ads, sales attribution and outreach to med spas",
  29: "Weekly Google clicks grew from 652 to 2,408 after a site migration and SEO work",
  37: "69,400 site visits from $59,800 in donated Google Ads",
  31: "1,100 active students in the first 11 weeks after launch",
  45: "From idea to active users in under two months for an AI reference-checking tool",
  46: "Digital mileage reports replaced paper logs for nonprofit transport providers",
  44: "A new brand, website and copy for an AI software company",
};

// Keep all visual assets attached to the original record. The portfolio only
// supplies localized text. Both editions of featured cases use a single account.
export function personalProject(record: Project, language: Language): Project {
  const project = language === "es" ? spanishProject(record) : record;
  const story = growthStories.find((item) => item.id === project.id);
  if (!story) {
    const headline = language === "en" && headlines[project.id];
    return headline ? { ...project, impact: headline } : project;
  }

  const text = story.copy[language];
  const entry = project.case_study;
  return {
    ...project,
    client: language === "es" && project.id === 50
      ? "Revy Autos (antes Revolve), a través de Pvragon"
      : project.client,
    impact: text.impact,
    description: text.outcome,
    case_study: {
      year: story.period,
      role: text.role,
      work: entry?.work ?? [],
      metrics: text.measures,
      problem: text.problem,
      approach: text.insight + "\n\n" + text.setup,
      learnings: text.lesson,
      testimonial: entry?.testimonial ?? { quote: "", role: "", author: "" },
    },
  };
}
