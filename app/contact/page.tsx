import { agencySectionMeta } from "@/lib/agency/metadata";
import { getIndustry } from "@/lib/agency/industries";
import AgencyContact from "@/components/agency/contact";
import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import ContactPortfolio from "@/components/contact-portfolio";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSite();
  if (site === "energymedia") return agencySectionMeta("contact");
  const es = (await getServerLanguage()) === "es";
  return portfolioMetadata({
    path: "/contact",
    title: es ? "Hablemos" : "Let’s talk",
    description: es
      ? "Habla con Johan Alvarez sobre tu equipo y tus planes de marketing. Trabaja desde Medellín en horario de EE. UU."
      : "Get in touch with Johan Alvarez about leading growth marketing or setting up marketing technology for your team. Based in Medellín, working US hours.",
  });
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ industry?: string | string[] }>;
}) {
  if ((await getServerSite()) !== "energymedia") return <ContactPortfolio />;
  const { industry } = await searchParams;
  return (
    <AgencyContact industry={typeof industry === "string" ? getIndustry(industry)?.slug : undefined} />
  );
}
