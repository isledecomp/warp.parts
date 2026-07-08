// Navigation utilities — hash-based page switching
import { get } from 'svelte/store';
import { currentPage } from '../stores.js';

export function navigateTo(page) {
    if (get(currentPage) === page) return;
    currentPage.set(page);
    const url = page === 'main' ? location.pathname : '#' + page;
    history.pushState({ page, fromApp: true }, '', url);
}
