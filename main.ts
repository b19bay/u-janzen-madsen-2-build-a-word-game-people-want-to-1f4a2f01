// main.ts — LETTERFALL's hand-in program (Node 22, standard library only).
//
// It copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the
// dossier house library in vendor/makefun-game.ts. It runs twice and both
// runs are byte-identical: the copy is a plain recursive copy and the
// dossier is a pure function of the copied files.
//
// The output directory itself is never removed (the grader mounts it):
// only its contents are emptied before the copy.

import { readdirSync, rmSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

function emptyDirectoryContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  emptyDirectoryContents(outDir);
  cpSync(join(REPO_ROOT, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  });
  // The competition caps the dossier at 1.5 MiB; fail loudly instead of
  // handing in a dossier the grader would refuse.
  if (dossier.length > 1572864) {
    throw new Error(`dossier too large: ${dossier.length} bytes (cap 1572864)`);
  }
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(`dossier.json: ${dossier.length} bytes`);
}

main();
