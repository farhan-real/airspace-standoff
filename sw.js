/* Service worker for offline caching (network-first on localhost and LAN dev) */

const CACHE_NAME = 'airspace-standoff-app-v39';
const CACHE_PREFIX = 'airspace-standoff-app-';
const FONT_CACHE = 'airspace-standoff-fonts-v1';
const MANIFEST_KEY = './__as_manifest__';
const LEGACY_MANIFEST_KEY = './__sw_manifest__';
const FALLBACK_SHELL = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './asset-manifest.json'];

const HOST = self.location.hostname;
const IS_LOCAL_DEV = HOST === 'localhost'
  || HOST === '127.0.0.1'
  || HOST === '[::1]'
  || HOST.endsWith('.local')
  || /^10\./.test(HOST)
  || /^192\.168\./.test(HOST)
  || /^172\.(1[6-9]|2\d|3[0-1])\./.test(HOST);

function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: new Headers(res.headers)
  });
}

function isFontRequest(url) {
  return url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com';
}

function isIgnoredLocalPath(pathname) {
  return pathname.endsWith('/sw.js') || pathname.endsWith('/inspect_output.txt');
}

function cacheVersionNumber(name) {
  const m = name.match(/-v(\d+)$/);
  return m ? Number(m[1]) : -1;
}

async function openPreviousCache() {
  const keys = (await caches.keys())
    .filter((k) => k !== CACHE_NAME && k.startsWith(CACHE_PREFIX))
    .sort((a, b) => cacheVersionNumber(b) - cacheVersionNumber(a));
  if (!keys.length) return null;
  return caches.open(keys[0]);
}

async function matchFromCache(cache, u) {
  const abs = new URL(u, self.location.href).href;
  return (await cache.match(u)) || (await cache.match(abs));
}

async function precacheFromManifest(cache) {
  const prevCache = await openPreviousCache();
  try {
    const res = await fetch('./asset-manifest.json', { cache: 'no-cache' });
    if (!res || !res.ok) {
      if (prevCache) throw new Error(`Manifest fetch failed: ${res ? res.status : 'no response'}`);
      return;
    }

    const next = await res.clone().json();
    let prev = null;
    if (prevCache) {
      const prevRes = (await prevCache.match(MANIFEST_KEY)) || (await prevCache.match(LEGACY_MANIFEST_KEY));
      if (prevRes && prevRes.ok) prev = await prevRes.json();
    }

    const urls = ['./', ...Object.keys(next)];
    const saved = {};
    const toFetch = [];

    for (const u of urls) {
      const key = u === './' ? './index.html' : u;
      const hash = next[key];
      const existing = await matchFromCache(cache, u);
      if (existing && existing.ok) {
        if (hash) saved[key] = hash;
        continue;
      }

      if (prevCache && prev && hash && prev[key] === hash) {
        const reused = await matchFromCache(prevCache, u);
        if (reused && reused.ok) {
          await cache.put(u, reused);
          saved[key] = hash;
          continue;
        }
      }

      toFetch.push(u);
    }

    const batchSize = 6;
    const failed = new Set();
    for (let i = 0; i < toFetch.length; i += batchSize) {
      const slice = toFetch.slice(i, i + batchSize);
      await Promise.allSettled(
        slice.map(async (u) => {
          const key = u === './' ? './index.html' : u;
          try {
            const fetched = await fetch(new Request(u, { cache: 'no-cache' }));
            if (fetched && fetched.ok) {
              await cache.put(u, cleanResponse(fetched));
              if (next[key] && !failed.has(key)) saved[key] = next[key];
            } else {
              failed.add(key);
              delete saved[key];
            }
          } catch (_) {
            failed.add(key);
            delete saved[key];
          }
        })
      );
    }

    await cache.put('./asset-manifest.json', res);
    await cache.put(MANIFEST_KEY, new Response(JSON.stringify(saved), {
      headers: { 'Content-Type': 'application/json' }
    }));
  } catch (err) {
    if (prevCache) throw err;
    await Promise.allSettled(
      FALLBACK_SHELL.map(async (u) => {
        const fetched = await fetch(new Request(u, { cache: 'no-cache' }));
        if (fetched && fetched.ok) await cache.put(u, cleanResponse(fetched));
      })
    );
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (!IS_LOCAL_DEV) await precacheFromManifest(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k !== CACHE_NAME && k !== FONT_CACHE).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (isFontRequest(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(FONT_CACHE);
      const cached = await cache.match(req);
      const netPromise = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      if (cached) {
        event.waitUntil(netPromise);
        return cached;
      }
      const netRes = await netPromise;
      return netRes || new Response('', { status: 504 });
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (isIgnoredLocalPath(url.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      if (!IS_LOCAL_DEV) {
        const cached = (await cache.match('./')) || (await cache.match('./index.html'));
        if (cached) return cached;
      }
      try {
        const res = await fetch(new Request('./', { cache: 'no-cache' }));
        if (res && res.ok) {
          const clean = cleanResponse(res);
          await cache.put('./', clean.clone());
          await cache.put('./index.html', clean.clone());
          return clean;
        }
      } catch (_) {}
      return (await cache.match('./')) || (await cache.match('./index.html')) || fetch(req);
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (!IS_LOCAL_DEV) {
      const cached = await cache.match(req);
      if (cached) return cached;
    }
    try {
      const res = await fetch(req, IS_LOCAL_DEV ? { cache: 'no-cache' } : undefined);
      if (res && res.ok) {
        await cache.put(req, res.clone());
        return res;
      }
      const fallback = await cache.match(req);
      return fallback || res;
    } catch (_) {
      const fallback = await cache.match(req);
      return fallback || new Response('Offline resource unavailable', { status: 503 });
    }
  })());
});
