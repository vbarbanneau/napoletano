// Publie l'aperçu du site sur GitHub Pages (branche gh-pages du dépôt « origin »), protégé par un mot de passe.
// Usage : npm run publier:apercu  (ajouter « -- --local » pour préparer l'aperçu chiffré sans le publier)
//
// - Le build est fait avec APERCU=1 : servi sous /napoletano/, noindex, robots.txt fermé.
// - Le mot de passe est lu dans %USERPROFILE%\.sites-apercus\napoletano.txt : il n'est jamais dans le dépôt.
// - Chaque page HTML est chiffrée avec StatiCrypt (scripts/apercu-protege.html est l'écran de mot de passe) ;
//   les CSS, scripts et images sont copiés tels quels.
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const racine = process.cwd();
const dist = join(racine, "dist");
const chiffre = join(racine, "_apercu");
const publie = join(chiffre, "dist"); // StatiCrypt recrée le nom du dossier d'entrée sous le dossier de sortie

const motDePasse = readFileSync(join(homedir(), ".sites-apercus", "napoletano.txt"), "utf8").trim();
if (!motDePasse) throw new Error("Mot de passe vide dans ~/.sites-apercus/napoletano.txt");

// Le shell ne sert qu'à npm et npx (npm.cmd sous Windows) : il découperait les arguments contenant des espaces,
// d'où les guillemets ajoutés sous Windows.
const win = process.platform === "win32";
const q = (a) => (win ? `"${a}"` : a);
const npm = (args, env) => execFileSync("npm", args, { cwd: racine, env, stdio: "inherit", shell: win });
const git = (args, cwd = publie) =>
  execFileSync("git", ["-c", "core.autocrlf=false", ...args], { cwd, stdio: "inherit" });
const lire = (args) => execFileSync("git", args, { cwd: racine, encoding: "utf8" }).trim();

const origine = lire(["remote", "get-url", "origin"]);
const version = lire(["rev-parse", "--short", "HEAD"]);

npm(["run", "build"], { ...process.env, APERCU: "1" });

// Chiffrement de chaque page HTML.
rmSync(chiffre, { recursive: true, force: true });
execFileSync(
  "npx",
  [
    "--yes", "staticrypt@3.5.4", dist, "--recursive",
    "--directory", chiffre,
    "--config", ".staticrypt.json",
    "--template", join(racine, "scripts", "apercu-protege.html"),
    "--template-title", "Aperçu privé",
    "--template-instructions", "Ce site est un aperçu privé. Saisissez le mot de passe qui vous a été communiqué.",
    "--template-placeholder", "Mot de passe",
    "--template-button", "Ouvrir",
    "--template-remember", "Se souvenir de moi sur cet appareil",
    "--template-error", "Mot de passe incorrect.",
    "--template-toggle-show", "Afficher le mot de passe",
    "--template-toggle-hide", "Masquer le mot de passe",
    "--short",
  ].map(q),
  { cwd: racine, stdio: "inherit", shell: win, env: { ...process.env, STATICRYPT_PASSWORD: motDePasse } },
);

// Aperçu seulement : il ne doit pas concurrencer le vrai site dans les moteurs de recherche.
writeFileSync(join(publie, "robots.txt"), "User-agent: *\nDisallow: /\n");
// Sans ce fichier, GitHub Pages passe le site dans Jekyll, qui ignore le dossier _astro.
writeFileSync(join(publie, ".nojekyll"), "");

if (process.argv.includes("--local")) {
  console.log(`Aperçu chiffré prêt, non publié : ${publie}`);
  process.exit(0);
}

git(["init", "-q", "-b", "gh-pages"]);
git(["add", "-A"]);
git(["commit", "-q", "-m", `Aperçu protégé (${version})`]);
git(["push", "-q", "--force", origine, "gh-pages"]);
rmSync(chiffre, { recursive: true, force: true });

console.log("Aperçu publié : https://vbarbanneau.github.io/napoletano/");
