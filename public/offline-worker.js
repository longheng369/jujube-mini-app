/* global version */
const cachePrefix = "jujube-offline-";
const cacheName = cachePrefix + version;
const shellPath = "/offline";
const appRoute = /^\/(?:staff(?:\/[^/]+(?:\/expense)?)?\/?)?$/;

function staticAsset(url) {
  return url.origin === self.location.origin && url.pathname.startsWith("/_next/static/");
}

function shellAsset(url) {
  return staticAsset(url) || (
    url.origin === self.location.origin && ["/favicon.ico", "/manifest.webmanifest"].includes(url.pathname)
  );
}

async function cacheShell() {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(shellPath, { cache: "reload" });
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
      throw new Error("Could not download the offline app.");
    }

    const html = await response.clone().text();
    const assets = new Set();
    for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const url = new URL(path, response.url);
      if (shellAsset(url)) assets.add(url.href);
    }
    if (![...assets].some((asset) => staticAsset(new URL(asset)))) {
      throw new Error("The offline app has no static assets.");
    }

    await cache.addAll([...assets].map((url) => new Request(url, { cache: "reload" })));
    const fonts = new Set();
    for (const asset of assets) {
      if (!new URL(asset).pathname.endsWith(".css")) continue;
      const css = await (await cache.match(asset)).text();
      for (const [, path] of css.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) {
        const url = new URL(path, asset);
        if (staticAsset(url) && /\.woff2?$/.test(url.pathname) && !assets.has(url.href)) {
          fonts.add(url.href);
        }
      }
    }
    await cache.addAll([...fonts].map((url) => new Request(url, { cache: "reload" })));
    await cache.put(shellPath, response);
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function navigate(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.status < 500) return response;
  } catch {
    // An offline launch uses the same app screens with data from IndexedDB.
  } finally {
    clearTimeout(timeout);
  }

  const shell = await (await caches.open(cacheName)).match(shellPath);
  if (!shell) return Response.error();
  return new Response(shell.body, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate" && appRoute.test(url.pathname)) {
    event.respondWith(navigate(request));
  } else if (shellAsset(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) ?? fetch(request);
    })());
  }
});
