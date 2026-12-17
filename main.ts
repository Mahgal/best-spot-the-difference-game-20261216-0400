// Second Glance: The Clockmaker's Arcade — hand-in program (Node 22,
// standard library only). The game is this directory's game/ folder:
// plain static files a desktop browser loads offline (game/index.html
// plus its ES modules, no library, no network request). This program
// copies game/ and screenshots/ beside it into /output and writes
// /output/dossier.json with the vendored make.fun library — the summary
// the judge reads. Output is deterministic: no timestamps, no random
// values, sorted walks, so two runs write identical bytes.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:  node serve.ts   then open http://localhost:8080
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: dossier source text, at most
// four screenshots of 256 KiB, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  cpSync(from, join(out, name), { recursive: true });
}

// Sorted recursive listing of the output, for the digest audit line.
function listOutput(dir: string, base = dir): string[] {
  const names: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) names.push(...listOutput(path, base));
    else if (entry.isFile()) names.push(relative(base, path));
  }
  return names;
}

function digestOutput(): { files: number; bytes: number; sha256: string } {
  const hash = createHash('sha256');
  let bytes = 0;
  const files = listOutput(out);
  for (const rel of files) {
    const data = readFileSync(join(out, rel));
    bytes += data.length;
    hash.update(rel); hash.update('\0'); hash.update(data); hash.update('\0');
  }
  return { files: files.length, bytes, sha256: hash.digest('hex') };
}

function selftest(): void {
  // The entry must be complete before anything is handed in: the page,
  // every module it loads, and 3-4 screenshots within the size cap.
  const required = [
    'game/index.html', 'game/src/main.js', 'game/src/config.js',
    'game/src/scenes.js', 'game/src/differences.js', 'game/src/render.js',
    'game/src/input.js', 'game/src/audio.js', 'game/src/hud.js',
    'game/src/shots.js', 'game/src/random.js',
  ];
  for (const rel of required) {
    if (!existsSync(join(here, rel))) throw new Error(`main.ts selftest: missing ${rel}`);
  }
  const shots = readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4)
    throw new Error(`main.ts selftest: screenshots/ holds ${shots.length} images, want 3 or 4`);
  for (const name of shots) {
    const size = statSync(join(here, 'screenshots', name)).size;
    if (size > 262144) throw new Error(`main.ts selftest: screenshots/${name} is ${size} bytes, over 262144`);
  }
}

selftest();
mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else throw err;
}
if (process.exitCode !== 1) {
  const d = digestOutput();
  console.log(`Second Glance handed in: ${d.files} files, ${d.bytes} bytes, sha256 ${d.sha256.slice(0, 16)}`);
}
