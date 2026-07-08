<script>
    import { onMount } from 'svelte';
    import { soundEnabled } from '../stores.js';
    import { getInstallAudio, toggleInstallAudio } from '../core/audio.js';

    onMount(() => {
        const audio = getInstallAudio();
        if (audio) {
            audio.addEventListener('play', () => soundEnabled.set(true));
            audio.addEventListener('pause', () => soundEnabled.set(false));
        }
    });
</script>

<div id="top-content">
    <div class="logo-wrap">
        <img id="racers-logo" src="images/racers-logo.webp" width="832" height="236" alt="LEGO Racers" fetchpriority="high">
        <span
            id="sound-toggle-emoji"
            title={$soundEnabled ? 'Pause music' : 'Play music'}
            onclick={toggleInstallAudio}
            role="button"
            tabindex="0"
            onkeydown={(e) => e.key === 'Enter' && toggleInstallAudio()}
        >
            {$soundEnabled ? '🔊' : '🔇'}
        </span>
    </div>
</div>
