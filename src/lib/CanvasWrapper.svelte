<script>
    // Canvas for the Emscripten game. Hidden until "Run Game" is clicked, at which point
    // core/emscripten.js reveals it and injects the loader — the game boots straight in,
    // no interstitial loading screen.
</script>

<div id="canvas-wrapper">
    <canvas id="canvas" oncontextmenu={(e) => e.preventDefault()} tabindex="-1"></canvas>
</div>
