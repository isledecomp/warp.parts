importScripts('/workbox/workbox-sw.js');

workbox.setConfig({
    modulePathPrefix: '/workbox/'
});

const { precacheAndRoute, cleanupOutdatedCaches } = workbox.precaching;
const { registerRoute } = workbox.routing;
const { Strategy } = workbox.strategies;
const { RangeRequestsPlugin } = workbox.rangeRequests;

// App shell + LEGORacers.js/.wasm (from the build manifest)
precacheAndRoute(self.__WB_MANIFEST);

const DATA_CACHE = 'racers-data';

// The original game files the WASM build streams from /racers/. Names + casing must match
// racers-portable/LEGORacers/emscripten/filesystem.cpp (g_streamedFiles). These are cached
// as full responses by the offline installer; Range requests are served from them below.
const DATA_FILES = [
    'LEGO.JAM', 'introcmp.avi', 'HVSCmp.avi', 'lmicmp.avi',
    '1st.tun', '2nd.tun', '3rd.tun', 'alien.tun', 'amazon.tun', 'armor.tun', 'bonus.tun',
    'builder.tun', 'cannon.tun', 'Circuit1.tun', 'Circuit2.tun', 'Circuit3.tun', 'Circuit4.tun',
    'Circuit5.tun', 'Circuit6.tun', 'credits.tun', 'docks.tun', 'forest.tun', 'GameIntr.tun',
    'gencar.tun', 'gold.tun', 'hook.tun', 'HvsIntro.tun', 'ice.tun', 'island.tun', 'knight.tun',
    'Lose.tun', 'luck.tun', 'magma.tun', 'meteor.tun', 'moat.tun', 'parrot.tun', 'pyrmid.tun',
    'reward.tun', 'rocket.tun', 'royal.tun', 'RRacer.tun', 'RRCar.tun', 'skull.tun', 'sphinx.tun',
    'stars.tun', 'start.tun', 'test.tun', 'theme.tun', 'tomb.tun', 'ufo.tun', 'VVCar.tun',
    'whip.tun', 'win.tun', 'witch.tun'
].map(name => '/racers/' + name);

const rangeRequestsPlugin = new RangeRequestsPlugin();

// Normalize a request URL to origin + pathname (drop query, collapse double slashes) so
// cache keys are stable between the full-file install and later Range reads.
function normalizeKey(url) {
    const u = new URL(url);
    return new Request(u.origin + u.pathname.replace(/\/{2,}/g, '/'));
}

// Serve /racers/ Range requests from the full cached response (if installed for offline),
// otherwise fall through to the network.
class RacersCacheStrategy extends Strategy {
    async _handle(request, handler) {
        const key = normalizeKey(request.url);
        const cached = await caches.match(key);
        if (cached) {
            return rangeRequestsPlugin.cachedResponseWillBeUsed({ request, cachedResponse: cached });
        }
        return handler.fetch(request);
    }
}

registerRoute(({ url }) => url.pathname.startsWith('/racers/'), new RacersCacheStrategy());

async function checkCacheStatus(client) {
    const cache = await caches.open(DATA_CACHE);
    const keys = await cache.keys();
    const cachedPaths = keys.map(req => new URL(req.url).pathname);
    const missingFiles = DATA_FILES.filter(f => !cachedPaths.includes(f));
    client.postMessage({
        action: 'cache_status',
        isInstalled: missingFiles.length === 0,
        missingFiles
    });
}

async function uninstallData(client) {
    try {
        const deleted = await caches.delete(DATA_CACHE);
        client.postMessage({ action: 'uninstall_complete', success: deleted });
    } catch (error) {
        client.postMessage({ action: 'uninstall_complete', success: false, error: error.message });
    }
}

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    cleanupOutdatedCaches();
    event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
    const action = event.data && event.data.action;
    if (action === 'check_cache_status') {
        checkCacheStatus(event.source);
    } else if (action === 'uninstall_data') {
        uninstallData(event.source);
    }
});
