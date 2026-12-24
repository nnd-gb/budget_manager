import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true })
  .filter((p) => statSync("dist/" + p).isFile() && p !== "sw.js" && !p.startsWith("tutoriels"))
  .map((s) => s.replaceAll("\\", "/"))
  .sort();
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync("dist/" + f));
const source = readFileSync("scripts/worker.js", "utf8");
writeFileSync(
  "dist/sw.js",
  "const files=" +
    JSON.stringify(files) +
    ', version="' +
    hash.update(source).digest("hex").slice(0, 16) +
    '";\n' +
    source,
);

// Les vidéos doivent rester accessibles par requêtes Range, sans téléchargement à l’installation.
mkdirSync("dist/tutoriels", { recursive: true });
for (const name of readdirSync("docs/romuald")) {
  if (/^(?:0[1-4]-[a-z-]+\.(?:mp4|vtt)|miniature-[1-4]-[a-z-]+\.png)$/.test(name))
    copyFileSync("docs/romuald/" + name, "dist/tutoriels/" + name);
}
