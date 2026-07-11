<script>
    // Canvas for the Emscripten game. Hidden until "Run Game" is clicked, at which point
    // core/emscripten.js reveals it and injects the loader — the game boots straight in,
    // no interstitial loading screen.
</script>

<div id="canvas-wrapper">
    <canvas id="canvas" oncontextmenu={(e) => e.preventDefault()} tabindex="-1"></canvas>
    <!-- Hidden input that summons the mobile on-screen keyboard for the game's name
         entry (the engine's touch layer drives it via Module.racersOskFocus; see
         core/emscripten.js). -->
    <input id="osk" type="text" tabindex="-1" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" />
</div>
