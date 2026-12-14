import { notFound } from "next/navigation";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import { agencyShare } from "@/lib/agency/share";

export const alt = "Energy Media";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function TourShare() {
  if ((await getServerSite()) !== "energymedia") notFound();
  return agencyShare(await getServerLanguage(), undefined, true);
}
