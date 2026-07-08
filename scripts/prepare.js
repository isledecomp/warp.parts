// Dev setup: symlink the prebuilt Emscripten binaries from racers-portable/build-web
// into the project root, where Vite serves them at /LEGORacers.js and /LEGORacers.wasm
// (and the build step copies them into dist/). The ~111 MB game data is NOT copied here —
// it's served from RACERS_DATA_DIR by the dev/preview middleware in vite.config.js.
import { existsSync, rmSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const buildWeb = process.env.RACERS_BUILD_WEB || '/Users/foxtacles/Projects/racers-portable/build-web';

let ok = true;
for (const name of ['LEGORacers.js', 'LEGORacers.wasm', 'LEGORacers.wasm.map']) {
    const src = join(buildWeb, name);
    const dst = join(root, name);
    if (!existsSync(src)) {
        if (name.endsWith('.map')) continue; // source map is optional
        console.error(`✗ Missing ${src}\n  Build the racers-portable web target first.`);
        ok = false;
        continue;
    }
    try { rmSync(dst, { force: true }); } catch {}
    symlinkSync(src, dst);
    console.log(`✓ linked ${name}`);
}

if (!ok) process.exit(1);
console.log('Done. Game data is served from RACERS_DATA_DIR (see vite.config.js) in dev.');
