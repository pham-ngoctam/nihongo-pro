/* Nihongo Pro — PWA: đăng ký service worker, báo bản mới, trang “Cài ứng dụng & offline”. */
(function () {
  const A = window.NP_API; if (!A) return;
  const { $, esc, toast, views, main, pageHead, router } = A;
  const VER = (document.querySelector("script[src*='app.js']")?.src.split("v=")[1]) || "0";
  /* Dữ liệu offline lớn nằm trong IndexedDB "np-data" (khóa = pathname) — xem ghi chú đầu sw.js. */
  let DBP = null;
  const db = () => DBP || (DBP = new Promise((ok, no) => { const r = indexedDB.open("np-data", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); DBP = null; }; ok(r.result); }; r.onerror = () => { DBP = null; no(r.error); }; }));
  const txDone = (tx) => new Promise((ok, no) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error); });
  async function idbPutMany(list) { if (!list.length) return; const tx = (await db()).transaction("f", "readwrite"), st = tx.objectStore("f"); list.forEach(([k, v]) => st.put(v, k)); return txDone(tx); }
  async function idbKeys() { const d = await db(); return new Promise((ok, no) => { const q = d.transaction("f").objectStore("f").getAllKeys(); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); }
  const packPaths = (p) => p.files.map((f) => new URL(p.dir + f, location.href).pathname);
  let KEYS = null; // tập khóa đã có (đọc một lần khi mở trang “Cài ứng dụng”)
  async function cachedSet() { if (!KEYS) KEYS = new Set(await idbKeys()); return KEYS; }
  /* Chuyển dữ liệu từ kho Cache Storage cũ sang IndexedDB (một lần, chạy ngầm, làm tiếp được nếu bị ngắt). */
  const OLD_RE = /^np-(aw|a|dict|kvg)-\d+$|^np-ocr$/;
  async function migrate() {
    if (!("caches" in window) || !("indexedDB" in window) || A.store.get("nihongoPro.idbMigrated", false)) return;
    const names = (await caches.keys()).filter((k) => OLD_RE.test(k));
    for (const n of names) {
      const c = await caches.open(n), reqs = await c.keys();
      for (let i = 0; i < reqs.length; i += 40) {
        const part = await Promise.all(reqs.slice(i, i + 40).map(async (r) => { const res = await c.match(r); return res ? [new URL(r.url).pathname, { b: await res.blob(), t: res.headers.get("Content-Type") || "" }] : null; }));
        await idbPutMany(part.filter(Boolean));
      }
      await caches.delete(n);
    }
    A.store.set("nihongoPro.idbMigrated", true); KEYS = null;
    if (names.length && location.hash.startsWith("#/app")) views.app();
  }
  window.addEventListener("load", () => setTimeout(() => migrate().catch(() => {}), 8000));
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let installEvt = null, waitingSW = null;

  /* ---------- service worker ---------- */
  function showUpdate(sw) {
    waitingSW = sw;
    if ($("#swUpdate")) return;
    const bar = document.createElement("div"); bar.id = "swUpdate"; bar.className = "sw-update";
    bar.innerHTML = `<span>🎉 Đã có bản cập nhật mới.</span><button class="primary-btn" id="swReload">Cập nhật ngay</button><button class="icon-btn sm" id="swLater" aria-label="Để sau">✕</button>`;
    document.body.appendChild(bar);
    $("#swReload").onclick = () => { if (waitingSW) waitingSW.postMessage("skipWaiting"); else location.reload(); };
    $("#swLater").onclick = () => bar.remove();
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    let reloading = false;
    navigator.serviceWorker.addEventListener("message", (e) => { if (e.data && e.data.type === "np-new-version") showUpdate(null); });
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading) return; reloading = true; location.reload(); });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js?v=" + VER).then((reg) => {
        const hadController = !!navigator.serviceWorker.controller;
        if (reg.waiting && hadController) showUpdate(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing; if (!nw) return;
          nw.addEventListener("statechange", () => { if (nw.state === "installed" && navigator.serviceWorker.controller) showUpdate(nw); });
        });
        setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000); // kiểm tra bản mới mỗi giờ khi mở lâu
      }).catch(() => {});
    });
  }
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; const b = $("#pwaInstall"); if (b) b.hidden = false; });
  window.addEventListener("appinstalled", () => { installEvt = null; toast("Đã cài Nihongo Pro! 🎉"); if (location.hash.startsWith("#/app")) views.app(); });

  /* ---------- tải trước dữ liệu offline ---------- */
  let OFF = null, busy = null;
  const mb = (b) => (b / 1e6).toFixed(b < 1e7 ? 1 : 0) + " MB";
  async function loadOff() { if (!OFF) OFF = await fetch("offline.json?v=" + VER).then((r) => r.json()); return OFF; }
  async function cachedCount(p) { const have = await cachedSet(); return packPaths(p).filter((u) => have.has(u)).length; }
  async function downloadPack(p, onProg) {
    const have = await cachedSet();
    const todo = packPaths(p).filter((u) => !have.has(u));
    let done = p.files.length - todo.length, fail = 0, i = 0;
    onProg(done, fail);
    const worker = async () => {
      while (i < todo.length) {
        if (busy && busy.cancel) return;
        const u = todo[i++];
        try { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw 0; const b = await r.blob(); await idbPutMany([[u, { b, t: r.headers.get("Content-Type") || "" }]]); have.add(u); done++; } catch (_) { fail++; }
        if ((done + fail) % 25 === 0 || i >= todo.length) onProg(done, fail);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    onProg(done, fail);
    return fail;
  }
  async function removePack(p) {
    const tx = (await db()).transaction("f", "readwrite"), st = tx.objectStore("f"), have = await cachedSet();
    packPaths(p).forEach((k) => { st.delete(k); have.delete(k); }); await txDone(tx);
  }
  async function storageLine() {
    if (!navigator.storage || !navigator.storage.estimate) return "";
    const e = await navigator.storage.estimate();
    return `Đang dùng <b>${mb(e.usage || 0)}</b>${e.quota ? ` / khoảng ${mb(e.quota)} trình duyệt cho phép` : ""}.`;
  }

  /* ---------- trang Cài ứng dụng & offline ---------- */
  views.app = async () => {
    const swOK = "serviceWorker" in navigator && "caches" in window && "indexedDB" in window;
    main(`${pageHead("APP", "Cài ứng dụng & dùng offline", "Cài Nihongo Pro lên màn hình chính như một ứng dụng: mở nhanh, toàn màn hình, học được cả khi không có mạng.")}
    <article class="content-card"><h2>📲 Cài lên thiết bị</h2>
      ${standalone() ? `<p>✅ Bạn đang dùng Nihongo Pro dạng ứng dụng.</p>` : isIOS ? `
        <ol class="pwa-steps">
          <li>Mở trang này bằng <b>Safari</b>.</li>
          <li>Bấm nút <b>Chia sẻ</b> <span class="pwa-ico">⬆︎</span> (ở thanh dưới cùng trên iPhone, góc trên bên phải trên iPad).</li>
          <li>Kéo xuống, chọn <b>“Thêm vào MH chính”</b> (Add to Home Screen) → <b>Thêm</b>.</li>
          <li>Mở <b>Nihongo Pro</b> từ biểu tượng 日 trên màn hình chính.</li>
        </ol>
        <p class="tiny muted">Trên iOS 26 trở lên, Safari có thể hiện mục “Mở dưới dạng ứng dụng web” — hãy bật để mở toàn màn hình.</p>` : `
        <p><button class="primary-btn" id="pwaInstall" ${installEvt ? "" : "hidden"}>📲 Cài ứng dụng</button></p>
        <p class="muted" ${installEvt ? "hidden" : ""} id="pwaManual">Nếu không thấy nút cài: trên <b>Chrome/Edge (Android, máy tính)</b> mở menu ⋮ → <b>“Cài đặt ứng dụng”</b> / <b>“Thêm vào màn hình chính”</b>; hoặc bấm biểu tượng cài 🖥️⬇ trên thanh địa chỉ.</p>`}
      <p class="tiny muted">Tiến độ học vẫn lưu trên thiết bị như khi dùng web. Ứng dụng tự cập nhật khi có bản mới (sẽ hiện thông báo “Cập nhật ngay”).</p>
    </article>
    <article class="content-card"><h2>📦 Dùng khi không có mạng</h2>
      ${swOK ? `<p>Các trang và nội dung bạn đã mở được lưu tự động. Muốn học offline đầy đủ, tải trước các gói dưới đây (cần Wi-Fi):</p>
      <div id="packs"><p class="muted">Đang kiểm tra…</p></div>
      <p class="tiny muted" id="pwaStore"></p>
      <p class="tiny muted">Trên iPhone/iPad: hãy <b>cài lên màn hình chính</b> rồi tải trong ứng dụng — Safari có thể tự xóa dữ liệu của trang web không được mở trong vài tuần, còn ứng dụng đã cài thì không.</p>`
      : `<p class="muted">Trình duyệt này không hỗ trợ dùng offline.</p>`}
    </article>`);
    const ib = $("#pwaInstall");
    if (ib) ib.onclick = async () => { if (!installEvt) return; installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; ib.hidden = true; if (r.outcome !== "accepted") $("#pwaManual").hidden = false; };
    if (!swOK) return;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) { }
    let off; try { off = await loadOff(); } catch (_) { $("#packs").innerHTML = `<p class="muted">Không tải được danh sách gói (đang offline?).</p>`; return; }
    if (!location.hash.startsWith("#/app")) return;
    const box = $("#packs");
    box.innerHTML = off.packs.map((p) => `<div class="pack-row" data-pack="${p.id}"><div><b>${esc(p.name)}</b><small>${esc(p.desc)} · ${mb(p.bytes)}</small><div class="progress-track"><div class="progress-fill" style="width:0%"></div></div><small class="pack-st muted">…</small></div>
      <div class="pack-act"><button class="secondary-btn" data-pack-dl="${p.id}">⬇ Tải</button><button class="icon-btn sm" data-pack-rm="${p.id}" aria-label="Xóa gói" title="Xóa gói">🗑</button></div></div>`).join("")
      + `<div class="inline-actions left"><button class="primary-btn" data-pack-dl="__all">⬇ Tải tất cả (${mb(off.packs.reduce((a, p) => a + p.bytes, 0))})</button></div>`;
    const row = (id) => box.querySelector(`[data-pack="${id}"]`);
    const show = (p, n, fail) => { const r = row(p.id); if (!r) return; const pct = Math.round(n / p.files.length * 100); r.querySelector(".progress-fill").style.width = pct + "%"; r.querySelector(".pack-st").textContent = n >= p.files.length ? "✅ Đã tải — dùng được offline" : n ? `${pct}% (${n}/${p.files.length} tệp)${fail ? ` · ${fail} lỗi` : ""}` : "Chưa tải"; };
    const refreshStore = async () => { const s = $("#pwaStore"); if (s) s.innerHTML = await storageLine(); };
    for (const p of off.packs) cachedCount(p).then((n) => show(p, n, 0));
    refreshStore();
    box.onclick = async (e) => {
      const dl = e.target.closest("[data-pack-dl]"), rm = e.target.closest("[data-pack-rm]");
      if (dl) {
        if (busy) { toast("Đang tải một gói khác, vui lòng chờ."); return; }
        const list = dl.dataset.packDl === "__all" ? off.packs : off.packs.filter((p) => p.id === dl.dataset.packDl);
        busy = {}; box.querySelectorAll("[data-pack-dl]").forEach((b) => (b.disabled = true));
        let fails = 0;
        for (const p of list) fails += await downloadPack(p, (n, f) => show(p, n, f));
        busy = null; box.querySelectorAll("[data-pack-dl]").forEach((b) => (b.disabled = false));
        refreshStore(); toast(fails ? `Tải xong, ${fails} tệp lỗi — bấm Tải lần nữa để thử lại.` : "Đã tải xong — dùng được offline! ✅");
      }
      if (rm) {
        const p = off.packs.find((x) => x.id === rm.dataset.packRm); if (!p || busy) return;
        if (!confirm(`Xóa gói “${p.name}” khỏi thiết bị? (Vẫn dùng được khi có mạng.)`)) return;
        await removePack(p); show(p, await cachedCount(p), 0); refreshStore();
      }
    };
  };
  if (location.hash.startsWith("#/app")) router();
  // gợi ý cài ở trang chủ trên điện thoại (một lần)
  if (!standalone() && /Mobi|iP(hone|od)|Android/.test(navigator.userAgent) && !A.store.get("nihongoPro.pwaHint", false)) {
    setTimeout(() => { if (location.hash === "" || location.hash === "#/home") { toast("📲 Mẹo: cài Nihongo Pro lên màn hình chính để học cả khi offline — xem mục “Cài ứng dụng”."); A.store.set("nihongoPro.pwaHint", true); } }, 4000);
  }
})();
