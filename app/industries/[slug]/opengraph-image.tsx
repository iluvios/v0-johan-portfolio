import { notFound } from "next/navigation";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import { getIndustry } from "@/lib/agency/industries";
import { agencyShare } from "@/lib/agency/share";

export const size = { width: 1200, height: 630 };
export const alt = "Energy Media";
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function IndustryShare({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if ((await getServerSite()) !== "energymedia" || !getIndustry(slug)) notFound();
  return agencyShare(await getServerLanguage(), slug);
}
