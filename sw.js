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
    // tệp app tải sau khi mở (danh sách giọng đọc, furigana, gói offline): lưu luôn lúc cài để lúc mở app không phải ghi gì
    const late = ["audio/w/index.js", "furigana.js", "offline.json"].map((f) => f + "?v=" + VER);
    await Promise.all([...new Set([...urls, ...late, "manifest.webmanifest"])].map((u) => c.add(u).catch(() => {})));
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
// Giữ sẵn các kho đã mở (đỡ mở lại kho cho từng tệp khi app khởi động).
const opened = new Map();
const openCache = (name) => { if (!opened.has(name)) opened.set(name, caches.open(name)); return opened.get(name); };
async function cacheFirst(req, cacheName) {
  const key = new Request(req.url);
  const c = await openCache(cacheName);
  let res = await c.match(key);
  if (!res) {
    res = await fetch(key);
    if (res.ok || res.type === "opaque") c.put(key, res.clone()).catch(() => {});
  }
  return rangeResponse(req, res);
}
/* Trang chính: trả ngay bản đã lưu; vài giây sau mới kiểm tra bản mới, và CHỈ ghi vào bộ nhớ khi trang thực sự đổi.
   Lý do: trên iPhone, mỗi lần ghi vào Cache Storage, Safari tính lại dung lượng toàn bộ dữ liệu offline
   (hàng chục nghìn tệp) và các yêu cầu khác phải chờ — ghi lại index.html mỗi lần mở làm app khởi động chậm vài giây. */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function navigate(e) {
  const c = await openCache(SHELL);
  const cached = await c.match("./index.html");
  const keep = cached && cached.clone(); // bản sao để so sánh sau (bản gốc trả cho trang)
  const check = async (delay) => {
    if (delay) await sleep(delay);
    const r = await fetch(e.request.url, { cache: "no-cache" });
    if (!r.ok) return r;
    const fresh = await r.clone().text();
    const old = keep ? await keep.text() : null;
    if (old !== fresh) {
      await c.put("./index.html", r.clone());
      if (old) (await self.clients.matchAll()).forEach((cl) => cl.postMessage({ type: "np-new-version" }));
    }
    return r;
  };
  if (cached) { e.waitUntil(check(6000).catch(() => {})); return cached; }
  return check(0).catch(() => Response.error());
}

self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    // font Google: đã có thì dùng luôn, không tải/ghi lại mỗi lần mở (xem ghi chú ở navigate)
    e.respondWith((async () => { const c = await openCache(MISC); const hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req, r.clone()).catch(() => {}); return r; })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { e.respondWith(navigate(e)); return; }
  const shard = !url.search && cacheFor(url.pathname);
  if (shard) { e.respondWith(cacheFirst(req, shard)); return; }
  if (url.search.includes("v=") || /manifest\.webmanifest$/.test(url.pathname)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || Response.error())));
});
