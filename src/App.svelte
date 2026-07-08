<script>
    import { onMount } from 'svelte';
    import { currentPage, pageForHash } from './stores.js';
    import { registerServiceWorker, checkCacheStatus, requestPersistentStorage } from './core/service-worker.js';
    import { setupCrashHandling } from './core/emscripten.js';
    import { loadConfig } from './core/config.js';
    import TopContent from './lib/TopContent.svelte';
    import Controls from './lib/Controls.svelte';
    import ReadMePage from './lib/ReadMePage.svelte';
    import ConfigurePage from './lib/ConfigurePage.svelte';
    import UpdatePopup from './lib/UpdatePopup.svelte';
    import GoodbyePopup from './lib/GoodbyePopup.svelte';
    import ConfigToast from './lib/ConfigToast.svelte';
    import CanvasWrapper from './lib/CanvasWrapper.svelte';
    import CrashOverlay from './lib/CrashOverlay.svelte';

    onMount(async () => {
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }

        loadConfig();
        setupCrashHandling();

        const registration = await registerServiceWorker();
        if (registration) checkCacheStatus();
        requestPersistentStorage();

        // Keep the page in sync with the URL hash — for in-page links (#configure,
        // #read-me) via hashchange, and for browser back/forward via popstate.
        const syncFromHash = () => currentPage.set(pageForHash(window.location.hash));
        window.addEventListener('hashchange', syncFromHash);
        window.addEventListener('popstate', syncFromHash);
    });

    $: $currentPage, typeof window !== 'undefined' && window.scrollTo(0, 0);
</script>

<!-- Menu music — kept outside page routing so it survives navigation -->
<audio id="install-audio" loop preload="none">
    <source src="audio/theme.mp3" type="audio/mpeg">
</audio>

<GoodbyePopup />
<UpdatePopup />
<ConfigToast />

<main id="main-container">
    <div class="page-wrapper" class:active={$currentPage === 'main'}>
        <TopContent />
        <Controls />
    </div>
    <div class="page-wrapper" class:active={$currentPage === 'read-me'}>
        <ReadMePage />
    </div>
    <div class="page-wrapper" class:active={$currentPage === 'configure'}>
        <ConfigurePage />
    </div>

    <div class="footer-disclaimer">
        <p>LEGO® and LEGO Racers™ are trademarks of The LEGO Group.</p>
        <p>This is an unofficial fan project and is not affiliated with or endorsed by The LEGO Group.</p>
    </div>

    <div class="app-footer">
        {#if __BUILD_TIME__}
            <p>Last updated: {__BUILD_TIME__}{#if __BUILD_VERSION__}&nbsp;({__BUILD_VERSION__}){/if}</p>
        {:else}
            <p><strong>DEVELOPMENT MODE</strong></p>
        {/if}
    </div>
</main>

<CanvasWrapper />
<CrashOverlay />
