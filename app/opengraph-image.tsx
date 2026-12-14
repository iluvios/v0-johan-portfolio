import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import {agencyShare} from "@/lib/agency/share";
import { portfolioCopy } from "@/lib/i18n";
import { PencilLine } from "@/components/asjohan/print";

// Keep each tenant’s share card independent of browser CSS.
export const alt = "Portfolio & Agency";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function OpengraphImage() {
  const site = await getServerSite();
  const language = await getServerLanguage();
  if (site === "energymedia") return agencyShare(language, undefined, true);
  const { role, hero } = portfolioCopy[language];
  const [photo, logo, inter, fraunces] = await Promise.all([
    readFile(join(process.cwd(), "public/images/johan/share.jpg")),
    readFile(join(process.cwd(), "public/brand/asj/wordmark.svg")),
    readFile(join(process.cwd(), "public/brand/asj/inter-share.ttf")),
    readFile(join(process.cwd(), "public/brand/asj/fraunces-share.ttf")),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const cobalt = "#153ec6";
  const es = language === "es";
  const [start, ...end] = hero[1].split(" ");

  return new ImageResponse(
    (
      <div style={{
        display: "flex", alignItems: "center", width: "100%", height: "100%",
        background: "#fdf3df", color: "#141923", fontFamily: "Inter", padding: "57px 49px 57px 62px",
      }}>
        <div style={{ display: "flex", width: 588, height: "100%", flexDirection: "column", justifyContent: "space-between" }}>
          <img src={logoSrc} width={155} height={46} alt="A.S.J." />
          <div style={{ display: "flex", flexDirection: "column", fontSize: es ? 72 : 82, lineHeight: 1.02, letterSpacing: "-.054em" }}>
            <div>{hero[0]}</div>
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <span>{start}</span>
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 17, color: cobalt, fontFamily: "Fraunces", fontSize: es ? 77 : 87 }}>
                <span>{end.join(" ")}</span>
                <PencilLine width={es ? 265 : 327} height={22} fill="#ed5423" />
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 26, letterSpacing: "-.035em", lineHeight: 1.35 }}>
            <span>Johan Alvarez</span>
            <span style={{ color: cobalt }}>{role}</span>
          </div>
        </div>
        <img src={photoSrc} width={501} height={501} alt="" />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: inter, style: "normal", weight: 700 },
        { name: "Fraunces", data: fraunces, style: "normal", weight: 500 },
      ],
    },
  );
}
