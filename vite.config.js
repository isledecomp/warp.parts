import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createReadStream, statSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';

const buildTime = new Date().toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC');
const buildVersion = process.env.BUILD_VERSION || null;

// Original LEGO Racers game data (LEGO.JAM, *.tun, *.avi). The WASM build streams these
// over HTTP from /racers/ using Range requests. They are far too large to bundle through
// Vite, so we serve them straight from disk (dev + preview) with Range + a same-origin
// CORP header (required under COOP/COEP cross-origin isolation). Mirrors
// racers-portable/LEGORacers/emscripten/serve.py. In production, host /racers/ separately.
const RACERS_DATA_DIR = process.env.RACERS_DATA_DIR || '/Users/foxtacles/Projects/LEGO Racers';

const MIME = { '.avi': 'video/x-msvideo' };

function serveRacersData(req, res, next) {
    let rel;
    try {
        rel = normalize(decodeURIComponent((req.url || '/').split('?')[0])).replace(/^(\.\.[/\\])+/, '');
    } catch {
        return next();
    }
    const filePath = join(RACERS_DATA_DIR, rel);
    let stat;
    try {
        stat = statSync(filePath);
    } catch {
        res.statusCode = 404;
        return res.end('Not found');
    }
    if (!stat.isFile()) {
        res.statusCode = 404;
        return res.end('Not found');
    }

    const total = stat.size;
    res.setHeader('Content-Type', MIME[extname(filePath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-cache');

    const range = req.headers.range;
    if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (m && !(m[1] === '' && m[2] === '')) {
            let start = m[1] === '' ? total - parseInt(m[2], 10) : parseInt(m[1], 10);
            let end = m[1] === '' ? total - 1 : (m[2] === '' ? total - 1 : parseInt(m[2], 10));
            start = Math.max(0, start);
            end = Math.min(end, total - 1);
            if (start > end) {
                res.statusCode = 416;
                res.setHeader('Content-Range', `bytes */${total}`);
                return res.end();
            }
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
            res.setHeader('Content-Length', end - start + 1);
            return createReadStream(filePath, { start, end }).pipe(res);
        }
    }
    res.statusCode = 200;
    res.setHeader('Content-Length', total);
    createReadStream(filePath).pipe(res);
}

function racersDataPlugin() {
    return {
        name: 'racers-data',
        configureServer(server) {
            server.middlewares.use('/racers', serveRacersData);
        },
        configurePreviewServer(server) {
            server.middlewares.use('/racers', serveRacersData);
        }
    };
}

const crossOriginIsolation = {
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp'
};

export default defineConfig(({ mode }) => ({
    plugins: [svelte(), racersDataPlugin()],
    define: {
        __BUILD_TIME__: mode === 'development' ? null : JSON.stringify(buildTime),
        __BUILD_VERSION__: mode === 'development' ? null : JSON.stringify(buildVersion)
    },
    worker: {
        rollupOptions: {
            output: {
                entryFileNames: '[name].js'
            }
        }
    },
    build: {
        outDir: 'dist',
        assetsDir: '.',
        minify: 'terser',
        terserOptions: {
            compress: {
                passes: 2
            }
        },
        rolldownOptions: {
            checks: {
                pluginTimings: false
            },
            output: {
                entryFileNames: 'app.js',
                chunkFileNames: '[name].js',
                assetFileNames: '[name][extname]'
            }
        }
    },
    server: { headers: crossOriginIsolation },
    preview: { headers: crossOriginIsolation }
}));
