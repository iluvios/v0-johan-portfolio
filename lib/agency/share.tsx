import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { homepage } from "./content";
import cinema from "@/docs/energy-media/copy/cinema.json";
import { getIndustry } from "./industries";
import type { Language } from "@/lib/i18n";

export async function agencyShare(language: Language, slug?: string, tour = false) {
  const sector = slug && getIndustry(slug);
  const industry = sector ? sector[language] : null;
  const headline = industry?.title.replace(/ (\S+)$/, "\u00a0$1");
  const hero = homepage(language);
  const [first, finish] = tour ? cinema[language].chapters[0].headline : hero.title.split(". ");
  const root = join(process.cwd(), "public/brand/energy");
  // Checked-in crops avoid loading native image libraries in the page renderer.
  const image = sector ? sector.slug : tour ? "tour" : "home";
  const [font, signature, photo] = await Promise.all([
    readFile(join(root, "bricolage-share.ttf")),
    readFile(join(process.cwd(), "docs/energy-media/assets/marks/signature-night.png")),
    readFile(join(process.cwd(), "docs/energy-media/assets/share", image + ".jpg")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          position: "relative",
          background: "#080E1C",
          color: "#fff",
          fontFamily: "Bricolage",
          fontWeight: 700,
        }}
      >
        <img
          width={sector ? 540 : 1200}
          height={630}
          src={"data:image/jpeg;base64," + photo.toString("base64")}
          alt=""
          style={{ position: "absolute", top: 0, right: 0 }}
        />
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "54px 64px",
            background: industry
              ? "linear-gradient(90deg,#080e1c 55%,rgba(8,14,28,0) 72%)"
              : "linear-gradient(90deg,rgba(8,14,28,.93),rgba(8,14,28,0))",
          }}
        >
          <img
            width={214}
            height={56}
            src={"data:image/png;base64," + signature.toString("base64")}
            alt="Energy Media"
          />
          {industry ? (
            <div style={{ display: "flex", flexDirection: "column", width: 618 }}>
              <div style={{ fontSize: 28, color: "#63E4F8", marginBottom: 22 }}>{industry.name}</div>
              <div
                style={{
                  fontSize: industry.title.length > 49 ? 55 : 62,
                  lineHeight: 1.01,
                  letterSpacing: "-.012em",
                }}
              >
                {headline}
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: language === "es" ? 73 : 66,
                lineHeight: 1.01,
                letterSpacing: "-.012em",
                width: 710,
              }}
            >
              <div>{!tour && finish ? first + "." : first}</div>
              {finish && <div style={{ color: "#63E4F8" }}>{finish}</div>}
            </div>
          )}
          <div style={{ fontSize: 27 }}>{hero.role}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Bricolage", data: font, weight: 700 }] },
  );
}
