// Twinlight Tales — a spot-the-difference game (Node 22, standard library only).
//
// The playable game lives in game/ as plain static files (index.html plus ES
// modules, canvas-drawn art, WebAudio-synthesised sound, no network, no
// assets). This program hands the entry in: it copies game/ and screenshots/
// from beside this file into /output (or $MAKEFUN_OUTPUT_DIR outside the
// grader) and writes dossier.json there with the vendored make.fun library,
// which is the summary the judge reads alongside the screenshots.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts        # then open http://localhost:8080 to play locally

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing beside this file');
  process.exit(1);
}

// Fail early, with a readable message, on the screenshot mistakes that are
// easiest to make by hand; buildDossier remains the authority on every cap.
const shotDir = join(here, 'screenshots');
const shots = existsSync(shotDir)
  ? readdirSync(shotDir).filter((name) => !name.startsWith('.')).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  console.error(`main.ts: screenshots/ holds ${shots.length} files; the entry needs 3 or 4`);
  process.exit(1);
}
for (const name of shots) {
  const bytes = statSync(join(shotDir, name)).size;
  if (bytes > 262144) {
    console.error(`main.ts: screenshots/${name} is ${bytes} bytes; the cap is 262144`);
    process.exit(1);
  }
  if (!/\.(jpe?g|png)$/i.test(name)) {
    console.error(`main.ts: screenshots/${name} is not a JPEG or PNG screenshot`);
    process.exit(1);
  }
}
// shots.json documents how each screenshot was staged; keep it honest by
// checking it names exactly the files being handed in, in cover-first order.
try {
  const staged = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')) as { name: string }[];
  const stagedNames = staged.map((s) => s.name);
  if (JSON.stringify(stagedNames) !== JSON.stringify(shots)) {
    console.error(`main.ts: shots.json lists ${stagedNames.join(', ')} but screenshots/ holds ${shots.join(', ')}`);
    process.exit(1);
  }
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
  console.error('main.ts: shots.json is missing beside this file');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

// The scorer's caps: text_max_bytes shapes the dossier text; the rest refuse
// an entry the scorer would refuse (screenshot count/size, game tree size).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Twinlight Tales handed in: game/, ${shots.length} screenshots, dossier.json -> ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
