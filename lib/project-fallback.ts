import type { Project } from "./projects"
import published from "./asjohan-projects.json"

// The same project records and media URLs served by the public A.S. Johan catalog.
// A successful live response always wins, even when the editor hides a project.
const portfolio: Project[] = published

// Keep the agency's existing offline selection and ordering independent.
const agency: Project[] = [
  {
    id: 45,
    title: "Refio.so",
    client: "Pvragon",
    impact: "Built end to end with AI, from idea to active users in under 2 months",
    description:
      "Reference checking platform for hiring teams. I built the whole platform with AI coding tools on Next.js and Supabase, with Twilio for messaging, and took it from idea to a working product with active users in under two months.",
    image_url: "/media/blog-images/1788994715822-refio.so-home.png",
    category: "Apps & platforms",
    tags: ["Next.js", "Supabase", "Twilio", "Figma", "Framer"],
    gallery: [],
    website_url: "https://refio.so/",
    featured: true,
    case_study: null,
    order_index: 0,
    created_at: "2026-01-15T00:00:00.000Z",
    updated_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: 46,
    title: "Milo Track",
    client: "Pvragon",
    impact: "Mileage logging and reporting for nonprofit health providers",
    description:
      "Mileage tracking app for nonprofit health service providers. It makes it easy to log transportation miles and produce accurate, fast reports for insurance companies and government agencies.",
    image_url: "/media/blog-images/1788994834852-Milotrack.png",
    category: "Apps & platforms",
    tags: ["Next.js", "Supabase", "Mailchimp", "v0"],
    gallery: [],
    website_url: "https://getmilotrack.com/",
    featured: true,
    case_study: null,
    order_index: 1,
    created_at: "2026-01-10T00:00:00.000Z",
    updated_at: "2026-01-10T00:00:00.000Z",
  },
  {
    id: 44,
    title: "Agentic Software",
    client: "Agus",
    impact: "Complete brand and website revamp",
    description: null,
    image_url: "/media/blog-images/1788994150369-agentic-software.png",
    category: "Websites",
    tags: ["Lovable", "AI content generation"],
    gallery: [],
    website_url: "https://agenticsoftwareinc.com/",
    featured: true,
    case_study: null,
    order_index: 2,
    created_at: "2026-01-05T00:00:00.000Z",
    updated_at: "2026-01-05T00:00:00.000Z",
  },
  {
    id: 43,
    title: "International Nurses",
    client: "International Nurses",
    impact: "Professional services platform",
    description:
      "Consulting platform for Latin American nurses seeking to work in the United States.",
    image_url: "/media/portfolio-images/international-nurses.png",
    category: "Growth marketing",
    tags: ["Healthcare", "Professional Services", "Consulting"],
    gallery: [],
    website_url: "https://international-nurses.com/",
    featured: false,
    case_study: null,
    order_index: 3,
    created_at: "2024-02-01T00:00:00.000Z",
    updated_at: "2024-02-01T00:00:00.000Z",
  },
  {
    id: 28,
    title: "Savant International",
    client: "Savant International",
    impact: "Business process outsourcing website",
    description:
      "Corporate website for an international BPO offering RPA, automation services, and business process optimization.",
    image_url: "/media/portfolio-images/savant-international.png",
    category: "Websites",
    tags: ["BPO", "Automation", "Corporate Website"],
    gallery: [],
    website_url: "https://www.savant-international.com/",
    featured: false,
    case_study: null,
    order_index: 4,
    created_at: "2024-01-02T00:00:00.000Z",
    updated_at: "2024-01-02T00:00:00.000Z",
  },
]

export function fallbackProjects(site: "asjohan" | "energymedia" = "asjohan") {
  return site === "energymedia" ? agency : portfolio
}
