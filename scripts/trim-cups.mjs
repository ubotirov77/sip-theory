// Crops the transparent margin around each cup render in public/assets/cups/,
// so the cup fills its box. Safe to run more than once.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "assets", "cups");
for (const name of (await readdir(dir)).filter((n) => n.endsWith(".png"))) {
  const file = join(dir, name);
  const input = await readFile(file);
  const { data, info } = await sharp(input).trim({ threshold: 10 }).png({ compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
  const pad = Math.round(info.height * 0.015);
  const out = await sharp(data)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(file, out);
  console.log(`trimmed ${name}: ${info.width + 2 * pad}x${info.height + 2 * pad}`);
}
