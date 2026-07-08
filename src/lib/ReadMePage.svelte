<script>
    import BackButton from './BackButton.svelte';
</script>

<div id="read-me-page" class="page-content">
    <BackButton />
    <div class="page-inner-content">
        <h1>Read Me</h1>

        <p>Play the classic 1999 <strong>LEGO Racers</strong> — right in your browser. This is a faithful recreation
            of the original PC game, rebuilt with Emscripten and WebAssembly to run on modern devices without any
            installation.</p>

        <p>This project was made possible by the <a href="https://github.com/isledecomp/racers" target="_blank"
                rel="noopener noreferrer">LEGO Racers decompilation</a>, a reverse-engineered reconstruction of the
            original source code. That work was then transformed into a <a
                href="https://github.com/isledecomp/racers-portable" target="_blank" rel="noopener noreferrer">portable
                version</a> that replaces every Windows-specific dependency with modern, cross-platform alternatives —
            from graphics and audio to input and configuration — and that is what runs here in your browser.</p>

        <p>The original game data (the archive, music, and movies) is streamed on demand as you play. You can also
            install it for offline play from the <a href="#configure">Configuration</a> screen, after which the game
            launches with no connection at all. Your saved games and settings are kept locally in your browser.</p>

        <p>Play with a keyboard and mouse — controls can be reconfigured in the game itself. Set the aspect ratio,
            resolution, and fullscreen from the <a href="#configure">Configuration</a> screen. If you don't hear music,
            click the speaker icon on the logo — browsers block audio until you interact with the page.</p>

        <p>The original LEGO Racers instruction manual is included —
            <a href="pdf/manual.pdf" target="_blank" rel="noopener noreferrer">open the manual (PDF)</a>.</p>

        <p>This is an unofficial, open-source fan project and is still in active development, so you may run into the
            occasional bug — your patience and feedback are appreciated.</p>
    </div>
</div>
