/* Nihongo Pro — service worker (PWA, dùng offline).
   - Khung ứng dụng (index.html + file có ?v=): lưu khi cài, đổi phiên bản là thay mới.
   - Dữ liệu lớn (audio/, dict/, kvg/, vendor/, icons/, phông chữ): lưu khi dùng hoặc khi tải trước ở trang “Cài ứng dụng”.
   Phiên bản lấy từ URL đăng ký: sw.js?v=… */
const VER = new URL(self.location).searchParams.get("v") || "0";
const SHELL = "np-shell-" + VER;
const DATA = "np-data-v1";
const DATA_RE = /\/(audio|dict|kvg|vendor|icons)\//;

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    const res = await fetch("./index.html", { cache: "reload" });
    const html = await res.clone().text();
    await c.put("./index.html", res);
    const urls = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]).filter((u) => !/^\/\//.test(u));
    await Promise.all([...new Set([...urls, "manifest.webmanifest", "icons/icon-192.png", "icons/apple-touch-icon.png"])].map((u) => c.add(u).catch(() => {})));
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("np-shell-") && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

// Safari cần trả lời đúng yêu cầu Range (phát âm thanh) từ bản đã lưu
async function rangeResponse(req, res) {
  const range = req.headers.get("range"); if (!range || !res || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range); if (!m) return res;
  const size = buf.byteLength, start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "audio/mpeg", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}
async function cacheFirst(req, cacheName) {
  const key = new Request(req.url); // bỏ Range khi tra/lưu
  const c = await caches.open(cacheName);
  let res = await c.match(key);
  if (!res) {
    res = await fetch(key);
    if (res.ok || res.type === "opaque") c.put(key, res.clone()).catch(() => {});
  }
  return rangeResponse(req, res);
}

self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  // phông chữ Google: dùng bản đã lưu, cập nhật ngầm
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => { const c = await caches.open(DATA); const hit = await c.match(req); const net = fetch(req).then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { // trang chính: ưu tiên mạng để nhận bản mới, mất mạng thì dùng bản đã lưu
    e.respondWith((async () => {
      try { const r = await fetch(req); if (r.ok) (await caches.open(SHELL)).put("./index.html", r.clone()); return r; }
      catch (_) { return (await caches.match("./index.html")) || Response.error(); }
    })());
    return;
  }
  if (DATA_RE.test(url.pathname) && !url.search) { e.respondWith(cacheFirst(req, DATA)); return; }
  if (url.search.includes("v=") || /manifest\.webmanifest$/.test(url.pathname)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || Response.error())));
});
