// Cuts Sweet June's three engraved plates for How it works and saves each as
// one flattened image (table shadow under the object) in the widths the image
// loader serves, under public/photos/plates.
//
//   node scripts/plates/build.mjs            all three
//   node scripts/plates/build.mjs syrups     only plates whose name contains "syrups"
//
// About 15 seconds a plate. Scratch files go to $PLATE_TMP (default D:/claude-scratch/tmp).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = "public/photos/plates";
const WIDTHS = [384, 640, 828, 1200];
export const PLATES = [
  { script: "plate-quote.mjs", out: "sealed-envelope-with-a-heart-seal-and-lavender" },
  { script: "plate-syrups.mjs", out: "three-bottles-of-house-made-syrup" },
  { script: "plate-sip.mjs", out: "two-lattes-with-hearts" },
];

const only = process.argv[2];
const tmp = fs.mkdtempSync(path.join(process.env.PLATE_TMP || "D:/claude-scratch/tmp", "plates-"));
fs.mkdirSync(OUT, { recursive: true });
for (const p of PLATES) {
  if (only && !p.script.includes(only) && !p.out.includes(only)) continue;
  const prefix = path.join(tmp, path.basename(p.script, ".mjs"));
  execFileSync(process.execPath, ["--max-old-space-size=6000", path.join(here, p.script), prefix], { stdio: "inherit", env: { ...process.env, PLATE_S: "2" } });
  const flat = await sharp(`${prefix}-ground.png`).composite([{ input: `${prefix}-object.png` }]).png().toBuffer();
  for (const w of WIDTHS) {
    await sharp(flat).resize(w).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, `${p.out}.w${w}.webp`));
  }
  console.log("plate", p.out, "done");
}
fs.rmSync(tmp, { recursive: true, force: true });
