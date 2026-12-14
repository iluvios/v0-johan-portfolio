// Prepare the photos before deployment. The server renders localized text only.
import { strict as assert } from "node:assert";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const kit = join(root, "docs/energy-media");
const destination = join(kit, "assets/share");
const source = join(root, "public/brand/energy");
const sectors = JSON.parse(await readFile(join(kit, "copy/industries.json"), "utf8"));
const check = process.argv.includes("--check");
if (!check) await mkdir(destination, { recursive: true });
const images = [
  ["home", "after-hours.webp", 1200],
  ["tour", "cinema/wide-0.webp", 1200],
  ...sectors.map(({ slug }) => [slug, "industries/" + slug + ".webp", 540]),
];
for (const [name, image, width] of images) {
  const path = join(destination, name + ".jpg");
  const photo = await sharp(join(source, image))
    .resize(width, 630, { position: name === "tour" ? "west" : "centre" })
    .jpeg({ quality: 90 })
    .toBuffer();
  if (check) {
    assert(photo.equals(await readFile(path)), "Run npm run build:energy-share to refresh " + name);
  } else {
    await writeFile(path, photo);
  }
}
console.log("Energy Media · " + images.length + " social card photographs " + (check ? "verified" : "prepared"));
