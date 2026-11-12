// Génère le favicon et les icônes d'application à partir du monogramme (blanc sur bleu marine).
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "src/assets/brand/monogramme.png";
const MARINE = "#0d3961";

async function icone(taille, marge = 0.18) {
  const interieur = Math.round(taille * (1 - 2 * marge));
  const mono = await sharp(SOURCE).resize({ height: interieur, width: interieur, fit: "inside" }).toBuffer();
  return sharp({ create: { width: taille, height: taille, channels: 4, background: MARINE } })
    .composite([{ input: mono, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// Fichier .ico contenant une image PNG 32×32 (format accepté par tous les navigateurs actuels).
function ico(png, taille) {
  const entete = Buffer.alloc(22);
  entete.writeUInt16LE(0, 0);
  entete.writeUInt16LE(1, 2);
  entete.writeUInt16LE(1, 4);
  entete.writeUInt8(taille, 6);
  entete.writeUInt8(taille, 7);
  entete.writeUInt16LE(1, 10);
  entete.writeUInt16LE(32, 12);
  entete.writeUInt32LE(png.length, 14);
  entete.writeUInt32LE(22, 18);
  return Buffer.concat([entete, png]);
}

await writeFile("public/favicon.ico", ico(await icone(32, 0.12), 32));
await writeFile("public/apple-touch-icon.png", await icone(180));
await writeFile("public/icon-192.png", await icone(192));
await writeFile("public/icon-512.png", await icone(512, 0.24));
await writeFile(
  "public/manifest.webmanifest",
  `${JSON.stringify(
    {
      name: "Napoletano Deauville",
      short_name: "Napoletano",
      lang: "fr",
      start_url: "/",
      display: "standalone",
      background_color: "#f7f3ec",
      theme_color: MARINE,
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    },
    null,
    2,
  )}\n`,
);
console.log("Icônes générées dans public/");
