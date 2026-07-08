// Game launching. We inject LEGORacers.js only when the user clicks "Run Game", after
// setting Module.arguments — the Emscripten loader captures argv at script-eval time.
import { gameCrashed } from '../stores.js';
import { pauseInstallAudio } from './audio.js';
import { argsFromConfig } from './config.js';

let launched = false;

export function launchGame() {
    if (launched || !window.Module) return;
    launched = true;

    pauseInstallAudio();

    // Config → argv, read once by the loader below.
    window.Module.arguments = argsFromConfig();
    window.Module.running = true;

    const mainContainer = document.getElementById('main-container');
    const canvasWrapper = document.getElementById('canvas-wrapper');
    const canvas = document.getElementById('canvas');

    if (mainContainer) mainContainer.style.display = 'none';
    if (canvasWrapper) canvasWrapper.style.display = 'grid';

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    // Prevent trackpad pinch-zoom from zooming the page (browsers send wheel events with
    // ctrlKey:true; Safari fires proprietary gesture events). Allow normal UI scrolling.
    document.addEventListener('wheel', function (event) {
        if (event.ctrlKey || event.target === canvas) event.preventDefault();
    }, { passive: false });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());

    if (canvas) canvas.focus();

    // Inject the loader now. It reads Module.arguments, adopts Module.canvas, and boots
    // straight into the game (intro videos unless -novideo) — no interstitial screen.
    const script = document.createElement('script');
    script.src = '/LEGORacers.js';
    script.async = true;
    document.body.appendChild(script);
}

// The engine / Emscripten dispatches a 'game-crash' window event on abort/abnormal exit.
export function setupCrashHandling() {
    let crashed = false;
    window.addEventListener('game-crash', function (event) {
        if (crashed) return;
        crashed = true;
        gameCrashed.set({ stack: event.detail?.stack || 'Unknown error' });
    });
}
