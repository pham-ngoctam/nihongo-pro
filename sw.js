/* Nihongo Pro — service worker (PWA, dùng offline).
   - Khung ứng dụng (index.html + file có ?v=, vài chục tệp): Cache Storage, mở ngay bằng bản đã lưu.
   - Dữ liệu lớn (âm thanh, từ điển, nét chữ, OCR — hàng chục nghìn tệp): IndexedDB "np-data".
     Lý do: trên iPhone, lần đầu app chạm vào Cache Storage, Safari đọc danh mục của MỌI kho trong đó để tính dung lượng;
     khi kho chứa ~27.000 tệp, việc này làm app mở chậm 5–30 giây. IndexedDB tra theo khóa, không phải duyệt hết.
   Phiên bản lấy từ URL đăng ký: sw.js?v=… */
const VER = new URL(self.location).searchParams.get("v") || "0";
const SHELL = "np-shell-" + VER;
const MISC = "np-misc";
const DATA_RE = /\/(audio|dict|kvg|vendor)\/.+$/; // cùng quy tắc với pwa.js

/* ---------- IndexedDB: khóa = pathname, giá trị = { b: Blob, t: content-type } ---------- */
let DBP = null;
const db = () => DBP || (DBP = new Promise((ok, no) => {
  const r = indexedDB.open("np-data", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("f");
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); DBP = null; }; ok(r.result); }; r.onerror = () => { DBP = null; no(r.error); };
}));
const idbGet = async (k) => { const d = await db(); return new Promise((ok, no) => { const q = d.transaction("f").objectStore("f").get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
const idbPut = async (k, v) => { const d = await db(); return new Promise((ok, no) => { const tx = d.transaction("f", "readwrite"); tx.objectStore("f").put(v, k); tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error); }); };

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    const res = await fetch("./index.html", { cache: "reload" });
    const html = await res.clone().text();
    await c.put("./index.html", res);
    const urls = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]).filter((u) => !/^\/\//.test(u) && !(!u.includes("?") && DATA_RE.test("/" + u)));
    // tệp app tải sau khi mở (danh sách giọng đọc, furigana, gói offline): lưu luôn lúc cài để lúc mở app không phải ghi gì
    const late = ["audio/w/index.js", "furigana.js", "offline.json", "vendor/kuromoji/worker.js", "vendor/kuromoji/kuromoji.js"].map((f) => f + "?v=" + VER);
    await Promise.all([...new Set([...urls, ...late, "manifest.webmanifest"])].map((u) => c.add(u).catch(() => {})));
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith("np-shell-") && k !== SHELL) await caches.delete(k);
      if (k === "np-data-v1") await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

/* ---------- trả lời ---------- */
function blobResponse(req, blob, type) {
  type = type || blob.type || "application/octet-stream";
  const range = req.headers.get("range"), size = blob.size, m = range && /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return new Response(blob, { status: 200, headers: { "Content-Type": type, "Content-Length": String(size), "Accept-Ranges": "bytes" } });
  const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(blob.slice(start, end + 1), { status: 206, headers: { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}
// dữ liệu lớn: IndexedDB trước, không có thì tải mạng rồi lưu lại
async function dataFirst(req, url) {
  const k = url.pathname;
  const hit = await idbGet(k).catch(() => null);
  if (hit && hit.b) return blobResponse(req, hit.b, hit.t);
  let r;
  try { r = await fetch(url.href); }
  catch (err) { // offline và chưa có trong IndexedDB: thử kho cũ (trước khi chuyển dữ liệu)
    const old = await caches.match(url.href).catch(() => null);
    if (old) { const b = await old.blob(); return blobResponse(req, b, old.headers.get("Content-Type")); }
    return Response.error();
  }
  if (!r.ok) return r;
  const t = r.headers.get("Content-Type") || "", b = await r.blob();
  idbPut(k, { b, t }).catch(() => {});
  return blobResponse(req, b, t);
}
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
  return res;
}
/* Trang chính: trả ngay bản đã lưu; vài giây sau mới kiểm tra bản mới, và chỉ ghi khi trang thực sự đổi. */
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
    e.respondWith((async () => { const c = await openCache(MISC); const hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req, r.clone()).catch(() => {}); return r; })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") { e.respondWith(navigate(e)); return; }
  if (!url.search && DATA_RE.test(url.pathname)) { e.respondWith(dataFirst(req, url)); return; }
  if (url.search.includes("v=") || /manifest\.webmanifest$/.test(url.pathname)) { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (/\/icons\/[^/]+$/.test(url.pathname)) { e.respondWith(cacheFirst(req, MISC)); return; }
  e.respondWith(fetch(req).catch(() => caches.match(req).then((r) => r || Response.error())));
});
