// HomeLedger hand-in program (Node 22, standard library only).
//
// The repository holds the site as plain static files in app/ and the
// screenshots in screenshots/. This program is what make.fun runs: it
// gathers both folders into the output directory and writes dossier.json,
// the summary the judge reads, using the kit's vendored library.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader MAKEFUN_OUTPUT_DIR is unset and /output is used instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");
const dossierPath = join(outputDir, "dossier.json");

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(dossierPath, dossier);
console.log(`Wrote ${dossierPath} (${dossier.length} bytes)`);

// Verified locally: dossier builds and screenshots checked.
