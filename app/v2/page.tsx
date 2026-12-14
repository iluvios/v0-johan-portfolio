import { notFound } from "next/navigation";
import { Cinema } from "@/components/agency/cinema";
import copy from "@/docs/energy-media/copy/cinema.json";
import { agencyMeta } from "@/lib/agency/metadata";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import "./cinema.css";

export async function generateMetadata() {
  if ((await getServerSite()) !== "energymedia") return {};
  const lang = await getServerLanguage();
  const { title, chapters } = copy[lang];
  return {
    ...agencyMeta(lang, "/", title, chapters[0].line),
    robots: { index: false, follow: false },
  };
}

export default async function SecondHomepage() {
  if ((await getServerSite()) !== "energymedia") notFound();
  return <Cinema />;
}
