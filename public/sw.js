/* HFUT-CS-Online · PWA Service Worker
 *
 * 页面导航：network-first，在线优先获取最新 HTML，离线回退到已缓存页面。
 * 构建静态资源：cache-first，只缓存当前站点作用域内的脚本、样式、字体和图片。
 * 动态请求、带 Authorization 的请求、附件下载及跨域请求不进入 Cache Storage。
 * 缓存名带构建号；新版本激活后回收本作用域旧缓存。
 */
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const SW_PATH = new URL('sw.js', self.registration.scope).pathname;
const SCOPE_ID =
  SCOPE_PATH.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'root';
const BUILD = new URL(self.location.href).searchParams.get('b') || 'dev';
const CACHE_PREFIX = 'hb-offline-' + SCOPE_ID + '-';
const CACHE = CACHE_PREFIX + BUILD;
const LEGACY_CACHE = 'hb-offline-v1';
const MAX_CACHED_BYTES = 4 * 1024 * 1024;
const STATIC_ASSET =
  /\.(?:avif|css|eot|gif|ico|jpe?g|js|mjs|otf|png|svg|ttf|wasm|webm|webmanifest|webp|woff2?)$/i;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name !== CACHE &&
            (name === LEGACY_CACHE || name.startsWith(CACHE_PREFIX)))
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE_PATH)) return;

  // 页面导航：保留最新 HTML；离线时回退到已访问过的入口文档。
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(event));
    return;
  }

  // 大型课程附件由浏览器 HTTP 缓存管理，不占用应用离线缓存空间。
  if (url.pathname.includes('/attachments/')) return;

  // 只缓存构建产物和静态图标，不缓存同源 API、用户数据或其他动态响应。
  if (url.pathname === SW_PATH || !STATIC_ASSET.test(url.pathname)) return;
  if (req.headers.has('authorization') || req.cache === 'no-store') return;

  event.respondWith(cacheFirst(event));
});

async function networkFirst(event) {
  const req = event.request;
  try {
    const response = await fetch(req, { cache: 'no-store' });
    if (response && response.status === 200) {
      event.waitUntil(putSafe(req, response.clone()));
    }
    return response;
  } catch {
    return (await matchSafe(req)) ?? offlineFallback();
  }
}

async function cacheFirst(event) {
  const req = event.request;
  const cached = await matchSafe(req);
  if (cached) return cached;

  try {
    const response = await fetch(req);
    if (response && response.status === 200) {
      event.waitUntil(putSafe(req, response.clone()));
    }
    return response;
  } catch {
    return Response.error();
  }
}

async function matchSafe(req) {
  try {
    const cache = await caches.open(CACHE);
    return await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
  } catch {
    return undefined;
  }
}

/** 缓存写入失败或响应不适合持久化时，不影响当前页面请求。 */
async function putSafe(req, response) {
  try {
    const cacheControl = (response.headers.get('cache-control') || '').toLowerCase();
    if (cacheControl.includes('no-store') || cacheControl.includes('private')) return;

    const lengthHeader = response.headers.get('content-length');
    if (lengthHeader) {
      const size = Number(lengthHeader);
      if (Number.isFinite(size) && size > MAX_CACHED_BYTES) return;
    }

    const cache = await caches.open(CACHE);
    await cache.put(req, response);
  } catch {
    // 配额不足、隐私模式或 Cache Storage 不可用时，继续正常联网使用。
  }
}

function offlineFallback() {
  return new Response(
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta name="theme-color" content="#17191f"><title>暂时离线 · HFUT-CS-Online</title>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f5f7;color:#1d1d1f;font:16px/1.7 system-ui,-apple-system,sans-serif">' +
      '<main style="max-width:420px;padding:36px 24px;text-align:center">' +
      '<div style="font-size:40px;margin-bottom:12px">⌁</div>' +
      '<h1 style="font-size:22px;margin:0 0 8px">当前处于离线状态</h1>' +
      '<p style="color:#6e6e73;margin:0">这个页面尚未缓存。请联网打开一次，之后即可离线访问已缓存的课程内容。</p>' +
      '<button onclick="location.reload()" style="margin-top:20px;padding:9px 18px;border:0;border-radius:999px;background:#1d1d1f;color:#fff;font:inherit">重新尝试</button>' +
      '</main></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}
