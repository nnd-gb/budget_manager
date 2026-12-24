// Fontshare autorise l’auto-hébergement pour notre application.
// Les fichiers WOFF2 restent hors du dépôt et proviennent des archives officielles.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const families = [
  ["satoshi", "Satoshi", "e739aff9b4d02c264341d6d4872edcda28e79373aeda936f659566a1cd3eb47f"],
  ["clash-display", "ClashDisplay", "dbe4b338d40d727ba0f342228d3c53d5429995264cf031fd975f6265a57da662"],
];
const digest = (data) => createHash("sha256").update(data).digest("hex");
for (const [slug, name, hash] of families) {
  const file = name + "-Variable.woff2";
  const dest = resolve("public/vendor", file);
  if (existsSync(dest) && digest(readFileSync(dest)) === hash) continue;
  const archive = resolve("node_modules", slug + ".zip");
  if (!existsSync(archive)) {
    const url = "https://api.fontshare.com/v2/fonts/download/" + slug;
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(name + " · Fontshare HTTP " + response.status);
    writeFileSync(archive, new Uint8Array(await response.arrayBuffer()));
  }
  const entry = name + "_Complete/Fonts/WEB/fonts/" + file;
  const data =
    process.platform === "win32"
      ? execFileSync("tar.exe", ["-xOf", archive, entry], { windowsHide: true })
      : execFileSync("unzip", ["-p", archive, entry]);
  if (digest(data) !== hash)
    throw Error(
      "Fichier différent de la version vérifiée. Vérifie la version et la licence de " +
        name +
        " sur Fontshare.",
    );
  writeFileSync(dest, data);
}
