// Game launching. We inject LEGORacers.js only when the user clicks "Run Game", after
// setting Module.arguments — the Emscripten loader captures argv at script-eval time.
import { gameCrashed } from '../stores.js';
import { pauseInstallAudio } from './audio.js';
import { argsFromConfig } from './config.js';

let launched = false;

// On-screen keyboard bridge for the game's name entry: the engine's touch layer
// focuses the hidden #osk input (Module.racersOskFocus) to summon the mobile
// keyboard, and keystrokes feed back through the exported racers_osk_key (printable
// ASCII, 8 = backspace, 13 = return). stopPropagation keeps the engine's window-level
// key handlers from double-seeing keystrokes while the input is focused; the
// pointerdown retry covers iOS, which only shows the keyboard for a focus() made
// inside a user gesture.
function setupOskBridge() {
    const osk = document.getElementById('osk');
    if (!osk || window.Module.racersOskFocus) return;

    let oskWanted = false;
    window.Module.racersOskFocus = function (on) {
        oskWanted = !!on;
        if (on) { osk.value = ''; osk.focus(); } else { osk.blur(); }
    };
    window.addEventListener('pointerdown', function (e) {
        if (!oskWanted || e.target === osk) return;
        // Re-summon even if still focused: the keyboard's own dismiss key hides it
        // while keeping DOM focus, and focus() alone would not bring it back.
        if (document.activeElement === osk) osk.blur();
        osk.focus();
    }, true);
    // iOS dismisses the keyboard when a tap completes outside a text input
    // (touchend -> click -> focus change) — SDL's pointer handlers cannot cancel
    // that default. Swallow it for canvas taps while the game is editing; event
    // delivery to SDL is unaffected, and page UI outside the canvas keeps working.
    window.addEventListener('touchend', function (e) {
        const canvas = document.getElementById('canvas');
        if (oskWanted && document.activeElement === osk && canvas && canvas.contains(e.target)) e.preventDefault();
    }, { passive: false });
    osk.addEventListener('blur', function () {
        if (!oskWanted) return;
        // Safety net for stray focus steals (pointercancel, browser chrome).
        setTimeout(function () { if (oskWanted && document.activeElement !== osk) osk.focus(); }, 0);
    });
    osk.addEventListener('input', function () {
        const text = osk.value;
        osk.value = '';
        if (!window.Module._racers_osk_key) return;
        for (let i = 0; i < text.length; i++) {
            const c = text.charCodeAt(i);
            if (c >= 32 && c < 127) window.Module._racers_osk_key(c);
        }
    });
    osk.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Backspace' || e.key === 'Enter') {
            if (window.Module._racers_osk_key) window.Module._racers_osk_key(e.key === 'Backspace' ? 8 : 13);
            e.preventDefault();
        }
    });
    osk.addEventListener('keypress', (e) => e.stopPropagation());
    osk.addEventListener('keyup', (e) => e.stopPropagation());
}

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

    setupOskBridge();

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
