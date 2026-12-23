import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true })
  .filter((p) => statSync("dist/" + p).isFile() && p !== "sw.js")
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
