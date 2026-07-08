<script>
    import { gameCrashed } from '../stores.js';

    function reload() {
        window.location.reload();
    }
</script>

{#if $gameCrashed}
<div class="crash-overlay">
    <div class="crash-card">
        <div class="crash-emoji" aria-hidden="true">🏁💥</div>
        <div class="crash-body">
            <h2 class="crash-title">Uh oh! The game crashed.</h2>
            <p class="crash-message">Something went wrong and LEGO Racers had to stop. Reloading the page usually gets you back on the track.</p>
            <button class="crash-reload-btn" onclick={reload}>Reload Page</button>
            <p class="crash-report">If this keeps happening, try clearing the site's cached data and reloading.</p>
        </div>
    </div>
</div>
{/if}

<style>
.crash-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100dvh;
    background: rgba(0, 0, 0, 0.88);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10001;
    animation: crash-fade-in 0.4s ease-out;
    padding: 20px;
    box-sizing: border-box;
}

@keyframes crash-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
}

.crash-card {
    background: var(--gradient-panel);
    border: 1px solid var(--color-border-medium);
    border-radius: 16px;
    padding: 32px 28px;
    max-width: 360px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.04);
}

.crash-emoji {
    font-size: 3rem;
    margin-bottom: 18px;
}

.crash-body {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.crash-title {
    color: #ff6b6b;
    font-size: 1.15em;
    font-weight: bold;
    margin: 0 0 12px 0;
}

.crash-message {
    color: var(--color-text-medium);
    font-size: 0.9em;
    margin: 0 0 20px 0;
    line-height: 1.5;
}

.crash-reload-btn {
    width: 100%;
    padding: 12px 20px;
    background-color: var(--color-primary);
    color: #1a1a1a;
    border: none;
    border-radius: 8px;
    font-size: 0.95em;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 2px 8px rgba(255, 207, 0, 0.25);
}

.crash-reload-btn:hover {
    background-color: #fff;
    transform: scale(1.02);
}

.crash-reload-btn:active {
    transform: scale(0.98);
}

.crash-report {
    color: var(--color-text-muted);
    font-size: 0.8em;
    margin: 16px 0 0 0;
    line-height: 1.4;
    border-top: 1px solid var(--color-border-dark);
    padding-top: 16px;
    width: 100%;
}

@media (max-width: 480px) {
    .crash-card { padding: 24px 20px; }
    .crash-title { font-size: 1.05em; }
    .crash-message { font-size: 0.85em; }
}
</style>
