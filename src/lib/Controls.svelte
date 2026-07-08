<script>
    import { showGoodbyePopup } from '../stores.js';
    import { launchGame } from '../core/emscripten.js';
    import { navigateTo } from '../core/navigation.js';
    import Button from './Button.svelte';

    const buttons = [
        { label: 'Run Game', color: 'green', action: launchGame },
        { label: 'Configuration', color: 'blue', action: () => navigateTo('configure') },
        { label: 'Read Me', color: 'yellow', action: () => navigateTo('read-me') },
        { label: 'Cancel', color: 'red', action: () => showGoodbyePopup.set(true) }
    ];
</script>

<div id="controls-wrapper">
    {#each buttons as btn}
        <Button label={btn.label} color={btn.color} onclick={btn.action} />
    {/each}
</div>
