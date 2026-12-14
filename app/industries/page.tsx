import { notFound } from "next/navigation";
import { Industries } from "@/components/agency-industry";
import { agencySectionMeta } from "@/lib/agency/metadata";
import { getServerSite } from "@/lib/tenant-server";

export async function generateMetadata() {
  return (await getServerSite()) === "energymedia" ? agencySectionMeta("industries") : {};
}

export default async function IndustryDirectory() {
  if ((await getServerSite()) !== "energymedia") notFound();
  return <Industries />;
}
