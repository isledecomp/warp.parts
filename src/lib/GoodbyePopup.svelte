<script>
    import { showGoodbyePopup, goodbyeProgress } from '../stores.js';

    let timeout = null;
    let raf = null;

    $: if ($showGoodbyePopup) startCountdown();

    function startCountdown() {
        const duration = 4000;
        const startTime = performance.now();
        function animate(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            goodbyeProgress.set(progress * 100);
            if (progress < 1) raf = requestAnimationFrame(animate);
        }
        raf = requestAnimationFrame(animate);
        timeout = setTimeout(() => {
            window.location.href = 'https://legoisland.org';
        }, duration);
    }

    function cancel() {
        if (timeout) { clearTimeout(timeout); timeout = null; }
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        goodbyeProgress.set(0);
        showGoodbyePopup.set(false);
    }
</script>

{#if $showGoodbyePopup}
    <div id="goodbye-popup" class="notification-popup">
        <div class="notification-popup-content">
            <button class="update-dismiss-btn" aria-label="Cancel" onclick={cancel}>×</button>
            <p class="update-message">See you at the finish line!</p>
            <div class="goodbye-progress">
                <div class="goodbye-progress-bar" style="width: {$goodbyeProgress}%"></div>
            </div>
        </div>
    </div>
{/if}

<style>
    .goodbye-progress {
        width: 100%;
        height: 4px;
        background: var(--color-border-dark);
        border-radius: 2px;
        margin-top: 12px;
        overflow: hidden;
    }
    .goodbye-progress-bar {
        height: 100%;
        width: 0%;
        background: var(--color-primary);
        border-radius: 2px;
        transition: width 0.1s linear;
    }
</style>
