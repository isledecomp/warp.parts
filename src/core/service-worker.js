// Service worker registration + offline-install messaging.
import { showUpdatePopup, installState } from '../stores.js';

let downloaderWorker = null;

export async function registerServiceWorker() {
    if (import.meta.env.DEV || !('serviceWorker' in navigator)) {
        return null;
    }

    try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;

        if (registration.waiting) {
            showUpdatePopup.set(true);
        }

        registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdatePopup.set(true);
                    }
                });
            }
        });

        navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
        navigator.serviceWorker.addEventListener('controllerchange', () => checkCacheStatus());

        return registration;
    } catch (error) {
        console.error('Service worker registration failed:', error);
        return null;
    }
}

function handleServiceWorkerMessage(event) {
    const { action, isInstalled, success, missingFiles } = event.data || {};
    switch (action) {
        case 'cache_status':
            installState.update(state => ({
                ...state,
                installed: isInstalled,
                missingFiles: missingFiles || []
            }));
            break;
        case 'uninstall_complete':
            installState.update(state => ({ ...state, installed: !success, installing: false }));
            checkCacheStatus();
            break;
    }
}

export function checkCacheStatus() {
    navigator.serviceWorker?.controller?.postMessage({ action: 'check_cache_status' });
}

export async function startInstall(missingFiles) {
    await requestPersistentStorage();

    if (downloaderWorker) downloaderWorker.terminate();
    downloaderWorker = new Worker(new URL('./downloader.worker.js', import.meta.url));
    downloaderWorker.onmessage = handleWorkerMessage;

    installState.update(state => ({ ...state, installing: true, progress: 0 }));
    downloaderWorker.postMessage({ action: 'install', missingFiles });
}

export function startUninstall() {
    navigator.serviceWorker?.controller?.postMessage({ action: 'uninstall_data' });
}

export async function requestPersistentStorage() {
    try {
        if (navigator.storage && navigator.storage.persist) {
            const isPersisted = await navigator.storage.persisted();
            if (!isPersisted) await navigator.storage.persist();
        }
    } catch (e) {
        console.warn('Failed to request persistent storage:', e);
    }
}

function handleWorkerMessage(event) {
    const { action, progress, success } = event.data || {};
    switch (action) {
        case 'install_progress':
            installState.update(state => ({ ...state, installing: true, progress }));
            break;
        case 'install_complete':
            installState.update(state => ({ ...state, installed: success, installing: false }));
            if (downloaderWorker) downloaderWorker.terminate();
            checkCacheStatus();
            break;
        case 'install_failed':
            installState.update(state => ({ ...state, installing: false }));
            if (downloaderWorker) downloaderWorker.terminate();
            break;
    }
}
