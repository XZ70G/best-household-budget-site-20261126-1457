// Hearth & Ledger — hand-in program (Node 22, standard library only).
//
// The site itself is the plain static files in app/ next to this file:
// index.html plus its stylesheets and ES modules, no build step, and
// nothing loaded over the network. This program hands the site in: it
// copies app/ and screenshots/ into the output directory and writes
// dossier.json there, the summary the judge reads (the screenshots,
// the first load's files and bytes, and the site's source), using the
// vendored make.fun library. vendor/makefun-frontend.ts is left exactly
// as the kit shipped it: the scorer requires dossier.json to be byte
// for byte what its own copy of that library writes.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container MAKEFUN_OUTPUT_DIR is unset and the
// output directory is /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Directory holding this file (the entry repository root).
const repoRoot = fileURLToPath(new URL(".", import.meta.url));

// The grader supplies /output; outside it MAKEFUN_OUTPUT_DIR stands in.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(repoRoot, "screenshots");
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

// The scorer's own caps, from the kit's RULES.txt: the dossier text is
// capped at 160 KiB; screenshots at 4 files of 256 KiB; app/ at 993
// files and directories and 16 MiB in all. buildDossier refuses an
// entry past any of those, so a bad entry fails loudly here instead
// of silently reaching the judge.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, dossierOptions),
);
