// Downloads the six Higgsfield cup renders into public/assets/cups/.
// Run once on your own computer: npm run fetch-cups
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const base = "https://d8j0ntlcm91z4.cloudfront.net/user_3NYpRgTPmXRbpxq7hvFfWMRIIRR/";
const CUPS = {
  matcha: "hf_20261217_144507_309c38d6-343d-45f3-9fb1-d8a3417cdd36.5749208df5c819fa0bcba3d0350a0b876a966851f86520c697f4d892c2c3fd17.png",
  caramel: "hf_20261217_144557_0f16fc0a-a466-4130-845d-ce502ba5d249.4389214a460c2ec90abd25a9f3eb3be86b307c43b6720b2ee99313b37719c1d7.png",
  strawberry: "hf_20261217_150731_4038fb87-ffbf-44d0-bf4f-3644d9963e5d.4104b061ccc41181f291d721b07e9abd7060f2f3035620979cb67d1dbe85a329.png",
  mango: "hf_20261217_153243_46068e64-5a62-4d09-9408-28b843e3c398.4a4ac2c3c3196019adf52a39ba89d663fa312162815522eb8f10862f2c27864d.png",
  berry: "hf_20261217_154745_6eaad117-73b4-4494-adfd-34efd803e06e.912ba5216b8ab6d8e1b152e27432f2b98074b00dcbe4467a10bf63816d670448.png",
  mocha: "hf_20261217_155244_869e27c6-8927-46da-84b8-4bca1d898fc1.a9a8172528752c5f4fcf66d62cf328e63d7c81041322f1365f2f0ef5d7819df1.png",
};

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "assets", "cups");
await mkdir(outDir, { recursive: true });
let failed = 0;
for (const [id, file] of Object.entries(CUPS)) {
  try {
    const res = await fetch(base + file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(join(outDir, `${id}.png`), buf);
    console.log(`saved ${id}.png (${Math.round(buf.length / 1024)} KB)`);
  } catch (e) {
    failed++;
    console.error(`could not download ${id}: ${e.message}. Download it from your Higgsfield library and save it as public/assets/cups/${id}.png`);
  }
}
process.exit(failed ? 1 : 0);
