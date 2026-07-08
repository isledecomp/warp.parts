<script>
    /** @type {string} */
    export let label;
    /** @type {'yellow' | 'red' | 'blue' | 'green'} */
    export let color = 'yellow';
    export let onclick = () => {};
</script>

<button type="button" class="brick brick-{color}" {onclick}>
    <span class="brick-label">{label}</span>
</button>

<style>
    .brick {
        position: relative;
        min-width: 156px;
        padding: 24px 22px 16px;
        border: none;
        border-radius: 9px;
        color: #1a1a1a;
        font-family: inherit;
        font-weight: 800;
        font-size: 1.05rem;
        letter-spacing: 0.01em;
        cursor: pointer;
        box-shadow: inset 0 -6px 0 rgba(0, 0, 0, 0.22), 0 6px 16px rgba(0, 0, 0, 0.45);
        transition: transform 0.1s ease, box-shadow 0.1s ease, filter 0.1s ease;
        text-shadow: 0 1px 0 rgba(255, 255, 255, 0.25);
    }

    /* Row of LEGO studs across the top */
    .brick::before {
        content: '';
        position: absolute;
        top: 7px;
        left: 14px;
        right: 14px;
        height: 12px;
        background-image: radial-gradient(circle at 15px 6px, rgba(255, 255, 255, 0.5) 0 4px, rgba(0, 0, 0, 0.12) 5px 6px, transparent 7px);
        background-size: 30px 12px;
        background-repeat: repeat-x;
        opacity: 0.75;
        pointer-events: none;
    }

    .brick-label { position: relative; }

    .brick:hover { transform: translateY(-2px) scale(1.04); filter: brightness(1.06); }
    .brick:active {
        transform: translateY(1px) scale(0.99);
        box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.22), 0 3px 8px rgba(0, 0, 0, 0.45);
    }
    .brick:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }

    .brick-yellow { background: linear-gradient(180deg, #ffd21e, #f5b300); }
    .brick-red { background: linear-gradient(180deg, #ef3d33, #cf1a12); color: #fff; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.28); }
    .brick-blue { background: linear-gradient(180deg, #1f86d6, #0d69b4); color: #fff; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.28); }
    .brick-green { background: linear-gradient(180deg, #35a866, #1f7a41); color: #fff; text-shadow: 0 1px 0 rgba(0, 0, 0, 0.28); }

    @media (max-width: 640px) {
        .brick { min-width: 132px; padding: 20px 16px 14px; font-size: 0.95rem; }
    }
</style>
