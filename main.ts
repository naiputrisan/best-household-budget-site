// Hearth Ledger — the program that hands the site in (Node 22, stdlib only).
//
// It takes the finished site from beside this file — app/ (the static
// pages, styles and scripts) and screenshots/ (renders of the site
// running) — and lays them out in the output directory exactly as the
// gate expects, then writes dossier.json: the judge's summary of the
// site, built by the vendored make.fun library so the scorer can
// rebuild it byte for byte and compare.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('app');
copyTree('screenshots');

// The site is nothing without its front door: fail loudly here,
// in plain words, rather than handing in an empty app/.
if (!existsSync(join(outDir, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing — the site cannot open');
}

// Refuse to hand in a site with no pictures of itself: the judge
// reads the entry mostly through its screenshots.
const shots = existsSync(join(outDir, 'screenshots'))
  ? readdirSync(join(outDir, 'screenshots')).filter((f) => !f.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Hearth Ledger handed in: ${shots.length} screenshots, dossier written to ${outDir}/dossier.json`);
