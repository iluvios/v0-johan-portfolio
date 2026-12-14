import { notFound } from "next/navigation";
import AgencyHome from "@/components/agency-home";
import { agencyMeta } from "@/lib/agency/metadata";
import { agencyMetadata, agencyPageCopy } from "@/lib/agency/content";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";

export async function generateMetadata() {
  if ((await getServerSite()) !== "energymedia") return {};
  const lang = await getServerLanguage();
  return {
    ...agencyMeta(lang, "/v1", agencyPageCopy(lang).nav.how, agencyMetadata(lang).description),
    robots: { index: false, follow: true },
  };
}

export default async function FullOverview() {
  if ((await getServerSite()) !== "energymedia") notFound();
  return <AgencyHome />;
}
