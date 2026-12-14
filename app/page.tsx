import HomePortfolio from "@/components/home-portfolio";
import { Cinema } from "@/components/agency/cinema";
import { getServerSite } from "@/lib/tenant-server";
import "./v2/cinema.css";

export default async function HomePage() {
  const site = await getServerSite();
  return site === "energymedia" ? <Cinema /> : <HomePortfolio />;
}
