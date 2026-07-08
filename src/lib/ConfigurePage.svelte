<script>
    import { onMount } from 'svelte';
    import BackButton from './BackButton.svelte';
    import { gameConfig, installState } from '../stores.js';
    import { DEFAULT_CONFIG, saveConfig } from '../core/config.js';
    import { checkCacheStatus, startInstall, startUninstall } from '../core/service-worker.js';
    import { showToast } from '../core/toast.js';

    // Offline install relies on the service worker, which only runs in the built app.
    const offlineAvailable = import.meta.env.PROD && 'serviceWorker' in navigator;

    let cfg = { ...DEFAULT_CONFIG };
    let loaded = false;
    // Copy persisted settings into the form once available (loaded in App.onMount).
    $: if ($gameConfig && !loaded) {
        cfg = { ...DEFAULT_CONFIG, ...$gameConfig };
        loaded = true;
    }

    // Fullscreen is a live, non-persistent browser toggle (needs a user gesture).
    let fullscreenSupported = false;
    let isFullscreen = false;

    onMount(() => {
        checkCacheStatus();
        fullscreenSupported = !!document.documentElement.requestFullscreen;
        const onFsChange = () => { isFullscreen = !!document.fullscreenElement; };
        document.addEventListener('fullscreenchange', onFsChange);
        onFsChange();
        return () => document.removeEventListener('fullscreenchange', onFsChange);
    });

    function onChange() {
        saveConfig(cfg);
        showToast('Settings saved');
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
            document.exitFullscreen?.();
        }
    }

    function install() {
        if (!$installState.missingFiles.length) return;
        startInstall($installState.missingFiles);
    }
    function uninstall() {
        if (confirm('Remove the offline game data from this device?')) startUninstall();
    }
</script>

<div id="configure-page" class="page-content">
    <BackButton />
    <div class="page-inner-content">
        <h1>Configuration</h1>

        <div class="settings-card">
            <div class="field">
                <label for="aspect-select">Aspect ratio</label>
                <select id="aspect-select" bind:value={cfg.scale} onchange={onChange}>
                    <option value="letterbox">Letterbox (original 4:3)</option>
                    <option value="stretch">Stretch to fill</option>
                </select>
            </div>

            <div class="field">
                <label for="resolution-select">Render resolution</label>
                <select id="resolution-select" bind:value={cfg.resolution} onchange={onChange}>
                    <option value="native">Native (window size)</option>
                    <option value="original">Original (640×480, upscaled)</option>
                </select>
            </div>

            <div class="field field-row">
                <span class="field-label">
                    <label for="skip-videos">Skip intro videos</label>
                    <span class="hint">Jump straight past the startup movies.</span>
                </span>
                <input id="skip-videos" type="checkbox" class="toggle" bind:checked={cfg.skipVideos} onchange={onChange}>
            </div>

            {#if fullscreenSupported}
                <div class="field field-row">
                    <span class="field-label">
                        <label for="fullscreen-toggle">Fullscreen</label>
                        <span class="hint">Fill your screen. Not saved.</span>
                    </span>
                    <input id="fullscreen-toggle" type="checkbox" class="toggle" checked={isFullscreen} onchange={toggleFullscreen}>
                </div>
            {/if}
        </div>

        <div class="settings-card offline-card">
            <h2 class="card-heading">Offline play</h2>
            {#if !offlineAvailable}
                <p class="hint">Offline install runs in the built app — the service worker is disabled during development. Try <code>npm run preview</code>.</p>
            {:else if $installState.installing}
                <p class="hint">Downloading game data… {Math.round($installState.progress)}%</p>
                <div class="progress-track"><div class="progress-fill" style="width: {$installState.progress}%"></div></div>
            {:else if $installState.installed}
                <p class="hint">✅ Installed — LEGO Racers is available offline.</p>
                <button type="button" class="ghost-btn" onclick={uninstall}>Remove offline data</button>
            {:else}
                <p class="hint">Download the original game data (~111 MB) to play without a connection.</p>
                <button type="button" class="primary-btn" onclick={install}>Install for offline play</button>
            {/if}
        </div>
    </div>
</div>

<style>
    .settings-card {
        background: var(--gradient-panel);
        border: 1px solid var(--color-border-dark);
        border-radius: 12px;
        padding: 4px 20px;
        margin-bottom: 18px;
        text-align: left;
    }

    .field {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 16px 0;
        border-bottom: 1px solid var(--color-border-dark);
    }
    .settings-card .field:last-child { border-bottom: none; }

    .field-row {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
    }
    .field-label { display: flex; flex-direction: column; gap: 4px; }

    label { font-weight: 600; color: var(--color-text-light); font-size: 0.98rem; }

    .hint { margin: 0; color: var(--color-text-muted); font-size: 0.82rem; line-height: 1.45; }
    .hint code { background: var(--color-bg-input); padding: 1px 5px; border-radius: 4px; font-size: 0.92em; }

    select {
        background: var(--color-bg-input);
        color: var(--color-text-light);
        border: 1px solid var(--color-border-medium);
        border-radius: 8px;
        padding: 10px 12px;
        font-size: 0.95rem;
        font-family: inherit;
        cursor: pointer;
    }
    select:focus { outline: 2px solid var(--color-primary); border-color: var(--color-primary); }

    .toggle {
        appearance: none;
        width: 46px;
        height: 26px;
        border-radius: 13px;
        background: var(--color-border-medium);
        position: relative;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.2s ease;
    }
    .toggle::after {
        content: '';
        position: absolute;
        top: 3px;
        left: 3px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #fff;
        transition: transform 0.2s ease;
    }
    .toggle:checked { background: var(--color-primary-dark); }
    .toggle:checked::after { transform: translateX(20px); }

    .card-heading { margin: 12px 0 6px; font-size: 1.05rem; color: var(--color-text-light); }
    .offline-card { padding: 14px 20px 20px; }

    .primary-btn, .ghost-btn {
        margin-top: 12px;
        padding: 10px 18px;
        border-radius: 8px;
        font-weight: 700;
        font-family: inherit;
        cursor: pointer;
        font-size: 0.9rem;
    }
    .primary-btn { background: var(--color-primary); color: #1a1a1a; border: none; }
    .primary-btn:hover { background: #fff; }
    .ghost-btn { background: transparent; color: var(--color-text-medium); border: 1px solid var(--color-border-medium); }
    .ghost-btn:hover { color: var(--color-text-light); border-color: var(--color-border-light); }

    .progress-track { margin-top: 10px; height: 8px; background: var(--color-border-dark); border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--color-primary); border-radius: 4px; transition: width 0.15s linear; }
</style>
