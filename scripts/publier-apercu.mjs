// Publie l'aperçu du site sur GitHub Pages (branche gh-pages du dépôt « origin »).
// Usage : npm run publier:apercu
// Le build est fait avec APERCU=1 : servi sous /napoletano-site/, noindex, robots.txt fermé.
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const racine = process.cwd();
const dist = join(racine, "dist");
// Le shell ne sert qu'à npm (npm.cmd sous Windows) : il découperait les arguments de git contenant des espaces.
const npm = (args, env) =>
  execFileSync("npm", args, { cwd: racine, env, stdio: "inherit", shell: process.platform === "win32" });
const git = (args, cwd = dist) =>
  execFileSync("git", ["-c", "core.autocrlf=false", ...args], { cwd, stdio: "inherit" });
const lire = (args) => execFileSync("git", args, { cwd: racine, encoding: "utf8" }).trim();

const origine = lire(["remote", "get-url", "origin"]);
const version = lire(["rev-parse", "--short", "HEAD"]);

npm(["run", "build"], { ...process.env, APERCU: "1" });

// Aperçu seulement : il ne doit pas concurrencer le vrai site dans les moteurs de recherche.
writeFileSync(join(dist, "robots.txt"), "User-agent: *\nDisallow: /\n");
// Sans ce fichier, GitHub Pages passe le site dans Jekyll, qui ignore le dossier _astro.
writeFileSync(join(dist, ".nojekyll"), "");

rmSync(join(dist, ".git"), { recursive: true, force: true });
git(["init", "-q", "-b", "gh-pages"]);
git(["add", "-A"]);
git(["commit", "-q", "-m", `Aperçu du site (${version})`]);
git(["push", "-q", "--force", origine, "gh-pages"]);
rmSync(join(dist, ".git"), { recursive: true, force: true });

console.log("Aperçu publié : https://vbarbanneau.github.io/napoletano-site/");
