// Launch configuration. LEGO Racers has no config file — every player-facing setting is a
// command-line argument, so we persist the choices in localStorage and translate them to a
// Module.arguments array at launch.
import { get } from 'svelte/store';
import { gameConfig } from '../stores.js';

const STORAGE_KEY = 'warp.parts.config';

export const DEFAULT_CONFIG = {
    scale: 'letterbox', // --scale letterbox|stretch
    resolution: 'native', // --resolution native|original
    skipVideos: false // -novideo
};

export function loadConfig() {
    let cfg = { ...DEFAULT_CONFIG };
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) cfg = { ...cfg, ...JSON.parse(raw) };
    } catch {
        // ignore malformed/unavailable storage
    }
    gameConfig.set(cfg);
    return cfg;
}

export function saveConfig(cfg) {
    gameConfig.set({ ...cfg });
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
        // ignore
    }
}

// Build the Emscripten argv from config. Emit ONLY known-good flags — any unknown token
// makes the game abort to a usage screen. We do NOT pass --renderer: the web build has a
// single WebGL2 backend and warns if it's given. `-window` is auto-added on web; never
// pass the dropped `-primary`/`-select3d`/`-alphatrans` flags.
export function argsFromConfig(cfg) {
    const c = cfg || get(gameConfig) || DEFAULT_CONFIG;
    const args = [];
    args.push('--scale', c.scale === 'stretch' ? 'stretch' : 'letterbox');
    args.push('--resolution', c.resolution === 'original' ? 'original' : 'native');
    if (c.skipVideos) args.push('-novideo');
    return args;
}
