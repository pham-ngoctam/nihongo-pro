/* Nihongo Pro — service worker (PWA, dùng offline).
   - Khung ứng dụng (index.html + file có ?v=): mở ngay bằng bản đã lưu, cập nhật ngầm.
   - Dữ liệu lớn chia thành nhiều kho nhỏ (shard): iPhone phải đọc toàn bộ danh mục một kho khi mở nó,
     nên một kho 30.000 tệp làm app mở chậm 15–30 giây. Mỗi kho ở đây chỉ vài trăm tệp.
   Phiên bản lấy từ URL đăng ký: sw.js?v=… */
const VER = new URL(self.location).searchParams.get("v") || "0";
const SHELL = "np-shell-" + VER;
const MISC = "np-misc";

// cùng quy tắc với pwa.js (NP_CACHE_FOR)
function cacheFor(pathname) {
  const m = /\/(audio\/w|audio|dict|kvg|vendor|icons)\/(.+)$/.exec(pathname); if (!m) return null;
  const name = m[2]; let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  if (m[1] === "audio/w") return "np-aw-" + (h % 32);
  if (m[1] === "audio") return "np-a-" + (h % 8);
  if (m[1] === "dict") return "np-dict-" + (h % 2);
  if (m[1] === "kvg") return "np-kvg-" + (h % 8);
  if (m[1] === "vendor") return "np-ocr";
  return MISC;
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    const res = await fetch("./index.html", { cache: "reload" });
    const html = await res.clone().text();
    await c.put("./index.html", res);
    const urls = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]).filter((u) => !/^\/\//.test(u));
    await Promise.all([...new Set([...urls, "manifest.webmanifest"])].map((u) => c.add(u).catch(() => {})));
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith("np-shell-") && k !== SHELL) await caches.delete(k);
      if (k === "np-data-v1") await caches.delete(k); // kho cũ (một kho lớn) → bỏ, tải lại theo kho mới
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

async function rangeResponse(req, res) {
  const range = req.headers.get("range"); if (!range || !res || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range); if (!m) return res;
  const size = buf.byteLength, start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "audio/mpeg", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}
async function cacheFirst(req, cacheName) {
  const key = new Request(req.url);
  const c = await caches.open(cacheName);
  let res = await c.match(key);
  if (!res) {
    res = await fetch(key);
    if (res.ok || res.type === "opaque") c.put(key, res.clone()).catch(() => {});
  }
  return rangeResponse(req, res);
}
// trang chính: trả ngay bản đã lưu, tải bản mới ngầm; nếu khác thì báo trang hiện nút “Cập nhật”
async function navigate(e) {
  const c = await caches.open(SHELL);
  const cached = await c.match("./index.html");
  const net = fetch(e.request).then(async (r) => {
    if (!r.ok) return r;
    const fresh = await r.clone().text();
    const old = cached ? await cached.clone().text() : null;
    await c.put("./index.html", r.clone());
    if (old && old !== fresh) (await self.clients.matchAll()).forEach((cl) => cl.postMessage({ type: "np-new-version" }));
    return r;
  });
  if (cached) { e.waitUntil(net.catch(() => {})); return cached; }
  return net.catch(() => Response.error());
}

self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => { const c = await caches.open(MISC); const hit = await c.match(req); const net = fetch(req).then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net; })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { e.respondWith(navigate(e)); return; }
  const shard = !url.search && cacheFor(url.pathname);
  if (shard) { e.respondWith(cacheFirst(req, shard)); return; }
  if (url.search.includes("v=") || /manifest\.webmanifest$/.test(url.pathname)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || Response.error())));
});
