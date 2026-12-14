import { agencySectionMeta } from "@/lib/agency/metadata";
import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import CVDocument from "@/components/cv-document";
import AgencyAbout from "@/components/agency-about";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSite();
  if (site === "energymedia") return agencySectionMeta("about");
  const es = (await getServerLanguage()) === "es";
  const title = es ? "Trayectoria y CV" : "Experience and CV";
  const description = es
    ? "Conoce la experiencia de Johan Alvarez liderando equipos de marketing, campañas, CRM y automatización. Puedes imprimir la hoja de vida o guardarla como PDF."
    : "Explore Johan Alvarez’s experience leading growth teams and running campaigns, CRM and automation. Print the CV or save a copy as a PDF.";
  return portfolioMetadata({ path: "/about", title, description, type: "profile" });
}

export default async function AboutPage() {
  const site = await getServerSite();
  return site === "energymedia" ? <AgencyAbout /> : <CVDocument embedded />;
}
