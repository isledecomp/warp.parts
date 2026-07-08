import { writable } from 'svelte/store';

const PAGE_MAP = {
    '#configure': 'configure',
    '#read-me': 'read-me'
};

// Map a URL hash to a page name — used on load, on hashchange (in-page links like
// <a href="#configure">), and on popstate (browser back/forward).
export function pageForHash(hash) {
    return PAGE_MAP[hash] || 'main';
}

function parseRoute() {
    if (typeof window === 'undefined') return 'main';
    return pageForHash(window.location.hash);
}

// Which page is showing (main / configure / read-me)
export const currentPage = writable(parseRoute());

// Menu music playing?
export const soundEnabled = writable(false);

// Popups
export const showUpdatePopup = writable(false);
export const showGoodbyePopup = writable(false);
export const goodbyeProgress = writable(0);

// Offline install state (game data cached for offline play)
export const installState = writable({
    installed: false,
    installing: false,
    progress: 0,
    missingFiles: []
});

// Config toast
export const configToastVisible = writable(false);
export const configToastMessage = writable('Settings saved');

// Crash state — set when the game aborts/exits abnormally
export const gameCrashed = writable(null);

// Launch configuration (persisted to localStorage; see core/config.js)
export const gameConfig = writable(null);
