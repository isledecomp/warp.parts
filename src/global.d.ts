/// <reference types="svelte" />
/// <reference types="vite/client" />

// Injected at build time by Vite `define` (null in dev).
declare const __BUILD_TIME__: string | null;
declare const __BUILD_VERSION__: string | null;

// Emscripten module, defined in main.js before the game loader is injected.
interface Window {
    Module: any;
}
