export const dynamic = "force-static";

/**
 * Generates a build-versioned Service Worker (`/sw.js` or `/asifisme/sw.js`).
 * - Serves pages, RSC `.txt` payloads, fonts, images, and audio instantly from
 *   the local versioned cache whenever no new deployment has been published.
 * - Automatically invalidates old caches and activates cleanly when a new
 *   `NEXT_PUBLIC_BUILD_ID` (Git commit SHA) is deployed.
 * - Supports HTTP Range requests (`206 Partial Content`) from cached full audio
 *   so looping ambient music loads immediately with zero redundant downloads.
 */
export function GET(): Response {
    const buildId = (process.env.NEXT_PUBLIC_BUILD_ID || "v1").replace(
        /[^a-zA-Z0-9._-]/g,
        ""
    );

    const swScript = `/* Smart Versioned Portfolio Service Worker (${buildId}) */
const BUILD_ID = ${JSON.stringify(buildId)};
const CACHE_PREFIX = "asifisme-cache-";
const CACHE_NAME = CACHE_PREFIX + BUILD_ID;
const inFlightWarmups = new Set();

const CORE_RELATIVE_PATHS = [
  "./",
  "./about/",
  "./work/",
  "./services/",
  "./thoughts/",
  "./archive/",
  "./resume/",
  "./index.txt",
  "./about/index.txt",
  "./work/index.txt",
  "./services/index.txt",
  "./thoughts/index.txt",
  "./archive/index.txt",
  "./resume/index.txt",
  "./manifest.webmanifest",
  "./og-image.png",
];

function resolveScopedUrl(relPath) {
  return new URL(relPath, self.registration.scope).toString();
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_RELATIVE_PATHS.map((rel) =>
          fetch(resolveScopedUrl(rel), { cache: "reload" }).then((res) => {
            if (res && res.ok && res.status === 200) {
              return cache.put(resolveScopedUrl(rel), res);
            }
          }),
        ),
      ),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function handleRangeAudioRequest(request, cache) {
  const cleanUrl = request.url;
  const cachedFull = await cache.match(cleanUrl, { ignoreVary: true });
  const rangeHeader = request.headers.get("range");

  if (cachedFull && rangeHeader) {
    const buffer = await cachedFull.arrayBuffer();
    const totalSize = buffer.byteLength;
    const match = /bytes=(\\d*)-(\\d*)/.exec(rangeHeader);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2]
        ? Math.min(parseInt(match[2], 10), totalSize - 1)
        : totalSize - 1;

      if (start >= 0 && start <= end && start < totalSize) {
        const chunk = buffer.slice(start, end + 1);
        return new Response(chunk, {
          status: 206,
          statusText: "Partial Content",
          headers: {
            "Content-Type":
              cachedFull.headers.get("Content-Type") || "audio/mpeg",
            "Content-Range": "bytes " + start + "-" + end + "/" + totalSize,
            "Content-Length": String(chunk.byteLength),
            "Accept-Ranges": "bytes",
          },
        });
      }
    }
  }

  // Warm the full audio file once in background for future instant cached/offline loops
  if (!cachedFull && !inFlightWarmups.has(cleanUrl)) {
    inFlightWarmups.add(cleanUrl);
    fetch(cleanUrl, { cache: "default" })
      .then((fullRes) => {
        if (fullRes && fullRes.ok && fullRes.status === 200) {
          return cache.put(cleanUrl, fullRes);
        }
      })
      .catch(() => {})
      .finally(() => {
        inFlightWarmups.delete(cleanUrl);
      });
  }

  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never serve cached version checks or the service worker script itself
  if (
    url.pathname.endsWith("/sw.js") ||
    url.pathname.endsWith("/version.json")
  ) {
    return;
  }

  // Keep request within this deployment scope
  const scopePathname = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePathname)) return;

  // Audio range requests (Chrome/Safari media streaming)
  if (request.headers.has("range")) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => handleRangeAudioRequest(request, cache)),
    );
    return;
  }

  // Smart versioned cache-first: instant load from local cache until a new BUILD_ID deploys
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request, { ignoreVary: true });
      if (cached) {
        return cached;
      }

      try {
        const networkRes = await fetch(request);
        if (
          networkRes &&
          networkRes.ok &&
          networkRes.status === 200 &&
          (networkRes.type === "basic" || networkRes.type === "default")
        ) {
          cache.put(request, networkRes.clone()).catch(() => {});
        }
        return networkRes;
      } catch {
        if (request.mode === "navigate") {
          const fallback = await cache.match(resolveScopedUrl("./"));
          if (fallback) return fallback;
        }
        throw new Error("Network unavailable and resource not cached.");
      }
    }),
  );
});
`;

    return new Response(swScript, {
        headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "no-cache, no-store, must-revalidate",
        },
    });
}
