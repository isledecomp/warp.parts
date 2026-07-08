import App from './App.svelte';
import { mount } from 'svelte';
import './app.css';

function signalCrash(stack) {
    window.dispatchEvent(new CustomEvent('game-crash', {
        detail: { stack }
    }));
}

// Global Module object required by Emscripten — must exist before LEGORacers.js loads.
// NOTE: Module.arguments is set from the config at launch time (core/emscripten.js),
// immediately before the loader script is injected, because Emscripten copies
// Module.arguments into argv at script-eval time (LEGORacers.js reads it once, early).
window.Module = {
    running: false,
    canvas: null, // set after mount
    printErr: function (text) {
        console.error(text);
    },
    setStatus: function () {},
    onAbort: function (what) {
        signalCrash(String(what || 'Unknown error'));
    },
    onExit: function (code) {
        if (code !== 0) {
            signalCrash('Game exited with code ' + code);
        } else {
            window.location.reload();
        }
    }
};

// Catch worker errors that bypass abort() (e.g. WASM trap instructions)
window.addEventListener('unhandledrejection', function (event) {
    if (window.Module.running && event.reason?.message?.includes('Aborted')) {
        signalCrash(event.reason?.stack || event.reason?.message || 'Unknown error');
    }
});
window.addEventListener('error', function (event) {
    if (window.Module.running && event.message?.includes('RuntimeError')) {
        signalCrash(event.error?.stack || event.message || 'Unknown error');
    }
});

const app = mount(App, {
    target: document.getElementById('app')
});

// Canvas exists (hidden) from first render; the game adopts it on launch.
window.Module.canvas = document.getElementById('canvas');

export default app;
