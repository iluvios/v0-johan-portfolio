import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AgencyServices from "@/components/agency-services";
import { getServerSite } from "@/lib/tenant-server";
import { agencySectionMeta } from "@/lib/agency/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return (await getServerSite()) === "energymedia" ? agencySectionMeta("services") : { title: "Work" };
}

export default async function ServicesPage() {
  if ((await getServerSite()) !== "energymedia") redirect("/projects");
  return <AgencyServices />;
}
