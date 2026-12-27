/* Nihongo Pro — tính năng mở rộng: từ điển JMdict đầy đủ, dịch máy sang tiếng Việt,
   thứ tự nét viết (KanjiVG) và vẽ tay tra kanji (KanjiCanvas).
   Dùng chung các hàm của app.js qua window.NP_API. */
(function () {
"use strict";
const { $, $$, esc, store, toast, openModal, DICT, KANJI_MAP, kataToHira, deinflect, romajiToKana, romajiVariants, isRomaji, speakBtn, meanHTML, fold, tts } = window.NP_API;

/* ---------- Dịch máy sang tiếng Việt ---------- */
const MT = {
  cache: store.get("nihongoPro.mtCache", {}),
  save() { const k = Object.keys(MT.cache); if (k.length > 400) k.slice(0, k.length - 400).forEach((x) => delete MT.cache[x]); store.set("nihongoPro.mtCache", MT.cache); },
  chunks(text, max) {
    const parts = String(text).split(/(?<=[。！？!?\n])/); const out = []; let cur = "";
    for (const p of parts) {
      if ((cur + p).length > max && cur) { out.push(cur); cur = ""; }
      if (p.length > max) { for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max)); } else cur += p;
    }
    if (cur) out.push(cur); return out.filter((x) => x.trim());
  },
  async builtin(text, from) {
    if (!("Translator" in self)) return null;
    try {
      const av = await Translator.availability({ sourceLanguage: from, targetLanguage: "vi" });
      if (av === "unavailable") return null;
      const tr = await Translator.create({ sourceLanguage: from, targetLanguage: "vi" });
      return await tr.translate(text);
    } catch (e) { return null; }
  },
  async remote(text, from) {
    const max = from === "ja" ? 150 : 400; const out = [];
    for (const c of MT.chunks(text, max)) {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${from}|vi`);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      if (j.responseStatus && +j.responseStatus !== 200) throw new Error(j.responseDetails || "quota");
      out.push(String(j.responseData.translatedText || "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
    }
    return out.join(from === "ja" ? " " : " ");
  },
  // trả về { text, via } ; via: "Chrome (trên máy)" | "MyMemory"
  async translate(text, from = "ja") {
    text = String(text).trim(); if (!text) return { text: "", via: "" };
    const key = from + ":" + text; if (MT.cache[key]) return MT.cache[key];
    let t = await MT.builtin(text, from), via = "Trình duyệt (dịch trên máy)";
    if (!t) { t = await MT.remote(text, from); via = "MyMemory"; }
    const res = { text: t, via }; MT.cache[key] = res; MT.save(); return res;
  },
  gLink: (text, from = "ja") => `https://translate.google.com/?sl=${from}&tl=vi&text=${encodeURIComponent(text)}&op=translate`,
};
const mtNote = `<p class="tiny muted">Bản dịch máy chỉ để tham khảo. Nếu trình duyệt có sẵn bộ dịch (Chrome mới), văn bản được dịch ngay trên máy; nếu không, văn bản được gửi tới dịch vụ dịch MyMemory (miễn phí, có giới hạn lượt mỗi ngày).</p>`;
async function mtInto(box, text, from = "ja") {
  box.hidden = false; box.innerHTML = `<p class="muted">Đang dịch…</p>`;
  try {
    const r = await MT.translate(text, from);
    box.innerHTML = `<div class="mt-out">${esc(r.text).replace(/\n/g, "<br>")}</div><p class="tiny muted">Dịch máy (${esc(r.via)}) · <a target="_blank" rel="noopener" href="${MT.gLink(text, from)}">So sánh với Google Dịch ↗</a></p>`;
  } catch (e) {
    box.innerHTML = `<p>Không dịch được lúc này (${esc(e.message || "lỗi mạng")}). <a target="_blank" rel="noopener" href="${MT.gLink(text, from)}">Mở bằng Google Dịch ↗</a></p>`;
  }
}

/* ---------- Từ điển JMdict đầy đủ (tải theo phần) ---------- */
const JMD = {
  index: null, buckets: new Map(), base: "dict/",
  async init() { if (!JMD.index) { const r = await fetch(JMD.base + "index.json"); JMD.index = await r.json(); JMD.index.splitSet = new Set(JMD.index.split); } return JMD.index; },
  hash(k) { let h = 2166136261; for (const ch of k) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h % JMD.index.nb; },
  leafKey(q) {
    const S = JMD.index.splitSet; let p = [...q][0], exact = false;
    while (S.has(p)) { if ([...q].length > [...p].length) p = [...q].slice(0, [...p].length + 1).join(""); else { exact = true; break; } }
    return [...p].map((c) => c.codePointAt(0).toString(16)).join("_") + (exact ? "_" : "");
  },
  async bucket(n) {
    if (!JMD.buckets.has(n)) JMD.buckets.set(n, fetch(`${JMD.base}b${String(n).padStart(3, "0")}.json`).then((r) => r.json()));
    return JMD.buckets.get(n);
  },
  vi: new Map(),
  viShard(id) { let h = 2166136261; for (const ch of id) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h % (JMD.index.vi || 1); },
  async loadVi(list) {
    if (!JMD.index.vi) return;
    const ns = [...new Set(list.map((e) => JMD.viShard(e[0])))].filter((n) => !JMD.vi.has(n));
    await Promise.all(ns.map((n) => { const p = fetch(`${JMD.base}vi/v${String(n).padStart(2, "0")}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})); JMD.vi.set(n, p); return p.then((o) => JMD.vi.set(n, o)); }));
  },
  viOf(e) { if (!JMD.index || !JMD.index.vi) return ""; const o = JMD.vi.get(JMD.viShard(e[0])); return (o && !o.then && o[e[0]]) || ""; },
  async search(q, limit = 40) {
    await JMD.init(); const qn = kataToHira(q); if (!qn) return { list: [], short: false };
    const key = JMD.leafKey(qn); const obj = await JMD.bucket(JMD.hash(key)); const rows = obj[key] || [];
    const keys = (e) => (e[1] ? e[1].split("|") : []).concat(e[2].split("|")).map(kataToHira);
    const scored = [];
    for (const e of rows) {
      const ks = keys(e); let s = 9;
      if (ks.includes(qn)) s = 0; else if (ks.some((k) => k.startsWith(qn))) s = 1; else continue;
      scored.push([s * 10 - e[4] * 5 + Math.min((e[1] || e[2]).length, 4) * 0.1, e]);
    }
    scored.sort((a, b) => a[0] - b[0]);
    return { list: scored.slice(0, limit).map((x) => x[1]), short: key.endsWith("_") };
  },
};
const VI_LOOKUP = new Map();
DICT.forEach((d) => { d.w.split(/;\s*/).forEach((w) => { const r = kataToHira(d.r.split(/[／;、]\s*/)[0]); if (!VI_LOOKUP.has(w + "|" + r)) VI_LOOKUP.set(w + "|" + r, d); if (!VI_LOOKUP.has(w)) VI_LOOKUP.set(w, d); }); });
function jmdLocal(e) {
  const forms = e[1] ? e[1].split("|") : [], reads = e[2].split("|");
  for (const f of forms.length ? forms : reads) { const d = VI_LOOKUP.get(f + "|" + kataToHira(reads[0])) || (forms.length ? null : VI_LOOKUP.get(f)); if (d && !/^\(EN\)/.test(d.m)) return d; }
  return null;
}
const POS_VI = { n: "danh từ", "adj-i": "tính từ -i", "adj-na": "tính từ -na", "adj-no": "+の", adv: "phó từ", "adv-to": "phó từ +と", v1: "động từ nhóm 2", v5: "động từ nhóm 1", vs: "+する", vi: "tự động từ", vt: "tha động từ", exp: "cụm từ", int: "thán từ", prt: "trợ từ", conj: "liên từ", suf: "hậu tố", pref: "tiền tố", "n-suf": "hậu tố", ctr: "lượng từ", pn: "đại từ", aux: "trợ động từ", "aux-v": "trợ động từ", "adj-pn": "liên thể từ", unc: "khác", cop: "hệ từ", "vs-i": "+する", vk: "động từ くる", vz: "động từ ずる" };
const posVi = (p) => [...new Set(p.split(",").map((x) => POS_VI[x] || POS_VI[x.replace(/[a-z]+$/, "")] || POS_VI[x.split("-")[0]] || "").filter(Boolean))].join(", ");
function jmdRow(e, i) {
  const forms = e[1] ? e[1].split("|") : [], reads = e[2].split("|"); const main = forms[0] || reads[0];
  const loc = jmdLocal(e), vi = loc ? "" : JMD.viOf(e);
  const senses = e[3].map(([p, g], k) => `<li><span class="pos">${esc(posVi(p) || p)}</span> ${esc(g)}</li>`).join("");
  return `<article class="jmd-entry">
    <div class="jmd-head"><span class="jmd-word jp">${esc(main)}</span>${forms.length ? `<span class="jmd-read">${esc(reads.join("、"))}</span>` : ""}
      ${e[4] ? '<span class="badge">thông dụng</span>' : ""}${loc ? `<span class="badge">${loc.lv === "START" ? "入門" : loc.lv}</span>` : ""}
      <span class="jmd-act">${speakBtn(reads[0])}</span></div>
    ${forms.length > 1 ? `<div class="tiny muted">Cách viết khác: ${esc(forms.slice(1).join("、"))}</div>` : ""}
    ${loc ? `<div class="jmd-vi"><b>Nghĩa:</b> ${meanHTML(loc.m)}</div>` : vi ? `<div class="jmd-vi"><b>Nghĩa:</b> ${esc(vi)}</div>` : ""}
    <details ${loc || vi ? "" : "open"}><summary class="tiny">${loc || vi ? "Nghĩa tiếng Anh (JMdict)" : "Nghĩa (tiếng Anh, JMdict)"}</summary><ol class="jmd-senses">${senses}</ol></details>
    ${loc || vi ? "" : `<button class="chip" data-mt-en="${i}">🌐 Dịch nghĩa sang tiếng Việt</button><div class="mt-box" hidden></div>`}
  </article>`;
}
let jmdToken = 0, jmdLast = [];
async function jmdSearchInto(q) {
  const box = $("#jmdOut"); if (!box) return;
  q = (q || "").trim();
  let qq = q, alts = [], longs = [];
  if (isRomaji(q)) { const v = romajiVariants(q); alts = v.main; longs = v.long.slice(0, 8); qq = alts.join("・"); }
  else { alts = [q]; if (/[ぁ-ゖ]$/.test(q)) longs = [...new Set([...deinflect(q), ...deinflect(kataToHira(q))])].slice(0, 12); } // dạng chia → chỉ lấy từ gốc khớp chính xác
  if (!alts.length || !/[぀-ヿ㐀-鿿豈-﫿々]/.test(qq)) { box.innerHTML = ""; return; }
  const tok = ++jmdToken; box.innerHTML = `<article class="content-card"><p class="muted">Đang tìm trong từ điển JMdict…</p></article>`;
  try {
    // tìm mọi cách hiểu romaji, gộp kết quả: khớp nguyên từ trước, từ thông dụng trước
    const exactOf = (e, k) => (e[1] ? e[1].split("|") : []).concat(e[2].split("|")).map(kataToHira).includes(k);
    const res = await Promise.all([...alts.map((k) => JMD.search(k).then((r) => ({ r, k, long: false }))), ...longs.map((k) => JMD.search(k).then((r) => ({ r, k, long: true })))]);
    const seen = new Set(), pool = [];
    res.forEach(({ r, k, long }) => r.list.forEach((e, i) => { const ex = exactOf(e, k); if (long && !ex) return; const id = e[1] + "#" + e[2]; if (seen.has(id)) return; seen.add(id); pool.push([(ex ? 0 : 10) + (long ? 1 : 0) - e[4] * 5 + i * 0.01, e]); }));
    pool.sort((a, b) => a[0] - b[0]);
    const r = { list: pool.slice(0, 40).map((x) => x[1]), short: res.some((x) => !x.long && x.r.short) };
    await JMD.loadVi(r.list); if (tok !== jmdToken) return; jmdLast = r.list;
    box.innerHTML = `<article class="content-card"><h2>Từ điển đầy đủ · JMdict (${r.list.length}${r.list.length >= 40 ? "+" : ""})</h2>
      <p class="tiny muted">${JMD.index.count.toLocaleString("vi-VN")} mục từ. Đã có nghĩa tiếng Việt cho từ trong giáo trình JLPT và ${(JMD.index.viCount || 0).toLocaleString("vi-VN")} từ thông dụng khác (đang bổ sung dần); từ chưa có hiện nghĩa tiếng Anh, bấm “Dịch nghĩa” để dịch máy.${r.short ? ` Gõ thêm chữ để xem các từ bắt đầu bằng “${esc(qq)}”.` : ""}</p>
      ${r.list.length ? r.list.map(jmdRow).join("") : `<p class="muted">Không có mục nào bắt đầu bằng “${esc(qq)}”.</p>`}</article>`;
  } catch (e) { if (tok === jmdToken) box.innerHTML = `<article class="content-card"><p class="muted">Không tải được dữ liệu từ điển (${esc(e.message)}). Kiểm tra kết nối mạng.</p></article>`; }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mt-en]"); if (!b) return;
  const en = jmdLast[+b.dataset.mtEn]; if (!en) return;
  const text = en[3].map(([, g], k) => `${k + 1}. ${g}`).join("\n");
  mtInto(b.nextElementSibling, text, "en"); b.hidden = true;
});

/* ---------- Thứ tự nét viết (KanjiVG, CC BY-SA 3.0) ---------- */
const hexOf = (ch) => ch.codePointAt(0).toString(16).padStart(5, "0");
const strokeCache = new Map();
function loadStrokes(ch) {
  if (!strokeCache.has(ch)) strokeCache.set(ch, fetch(`kvg/${hexOf(ch)}.txt`).then((r) => (r.ok ? r.text() : "")).then((t) => t.split("\n").filter(Boolean)).catch(() => []));
  return strokeCache.get(ch);
}
async function initStrokes(root = document) {
  for (const box of $$(".stroke-box[data-stroke]", root)) {
    if (box.dataset.ready) continue; box.dataset.ready = "1";
    const ch = box.dataset.stroke; const paths = await loadStrokes(ch);
    if (!paths.length) { box.innerHTML = `<p class="tiny muted">Chưa có dữ liệu nét viết cho chữ này.</p>`; continue; }
    const start = (d) => { const m = d.match(/^[Mm]\s*([\d.]+)[,\s]+([\d.]+)/); return m ? [+m[1], +m[2]] : [0, 0]; };
    box.innerHTML = `<div class="stroke-head"><b>Thứ tự nét viết</b> <span class="muted tiny">${paths.length} nét</span>
      <span class="stroke-ctl"><button class="chip" data-st-play>▶ Xem lại</button><button class="chip" data-st-step>⏭ Từng nét</button><button class="chip" data-st-num>① Số nét</button></span></div>
      <svg class="stroke-svg" viewBox="0 0 109 109" aria-label="Thứ tự nét viết ${esc(ch)}">
        <path class="st-grid" d="M54.5 0V109M0 54.5H109"/>
        <g class="st-ghost">${paths.map((d) => `<path d="${d}"/>`).join("")}</g>
        <g class="st-ink">${paths.map((d) => `<path d="${d}"/>`).join("")}</g>
        <g class="st-num">${paths.map((d, i) => { const [x, y] = start(d); return `<text x="${(x - 4).toFixed(1)}" y="${(y - 2).toFixed(1)}">${i + 1}</text>`; }).join("")}</g>
      </svg>
      <div class="stroke-strip">${paths.map((_, i) => `<svg viewBox="0 0 109 109"><g class="st-ghost">${paths.map((d) => `<path d="${d}"/>`).join("")}</g><g class="st-done">${paths.slice(0, i + 1).map((d, j) => `<path d="${d}" class="${j === i ? "cur" : ""}"/>`).join("")}</g></svg>`).join("")}</div>`;
    const ink = $$(".st-ink path", box);
    ink.forEach((p) => { const L = p.getTotalLength ? p.getTotalLength() : 100; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.dataset.len = L; });
    let timer = null, step = 0;
    const reset = () => { clearTimeout(timer); step = 0; ink.forEach((p) => { p.style.transition = "none"; p.style.strokeDashoffset = p.dataset.len; }); };
    const show = (i, dur) => { const p = ink[i]; if (!p) return; void p.getBoundingClientRect(); p.style.transition = `stroke-dashoffset ${dur}ms linear`; p.style.strokeDashoffset = 0; };
    const play = () => { reset(); const go = (i) => { if (i >= ink.length) return; const dur = Math.max(250, Math.min(900, +ink[i].dataset.len * 9)); show(i, dur); step = i + 1; timer = setTimeout(() => go(i + 1), dur + 150); }; timer = setTimeout(() => go(0), 50); };
    box.addEventListener("click", (e) => {
      if (e.target.closest("[data-st-play]")) play();
      if (e.target.closest("[data-st-step]")) { if (step >= ink.length) reset(); clearTimeout(timer); show(step, 500); step++; }
      if (e.target.closest("[data-st-num]")) box.classList.toggle("show-num");
    });
    play();
  }
}

/* ---------- Vẽ tay tra kanji (KanjiCanvas, MIT) ---------- */
let hwLoading = null;
function loadScript(src) { return new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("Không tải được " + src)); document.head.appendChild(s); }); }
function loadKanjiCanvas() {
  if (window.KanjiCanvas && KanjiCanvas.refPatterns) return Promise.resolve();
  if (!hwLoading) hwLoading = loadScript("vendor/kanjicanvas/kanji-canvas.js").then(() => loadScript("vendor/kanjicanvas/ref-patterns.js"));
  return hwLoading;
}
async function openHandwriting(target) {
  openModal(`<h2>✍️ Vẽ tay tra kanji</h2>
    <p class="tiny muted">Viết một chữ vào ô (bằng ngón tay hoặc chuột), rồi chọn chữ đúng trong danh sách gợi ý. Viết đúng số nét sẽ cho kết quả chính xác hơn.</p>
    <div class="hw-wrap"><canvas id="hwCanvas" width="256" height="256"></canvas><div class="hw-loading muted">Đang tải bộ nhận dạng…</div></div>
    <div class="inline-actions left"><button class="secondary-btn" data-hw-undo>↶ Xóa nét cuối</button><button class="secondary-btn" data-hw-clear>✕ Xóa hết</button></div>
    <div class="hw-cands" id="hwCands"><span class="muted tiny">Gợi ý sẽ hiện ở đây.</span></div>
    <div class="hw-picked"><input id="hwPicked" placeholder="Các chữ đã chọn…" readonly><button class="primary-btn" data-hw-search>Tra</button></div>`);
  $("#hwPicked").dataset.target = target || "";
  try { await loadKanjiCanvas(); } catch (e) { $(".hw-loading").textContent = e.message; return; }
  $(".hw-loading")?.remove();
  KanjiCanvas.init("hwCanvas");
  const cv = $("#hwCanvas"); cv.dataset.inited = "1";
  const rec = () => setTimeout(() => {
    if (!KanjiCanvas["recordedPattern_hwCanvas"] || !KanjiCanvas["recordedPattern_hwCanvas"].length) { $("#hwCands").innerHTML = '<span class="muted tiny">Gợi ý sẽ hiện ở đây.</span>'; return; }
    const out = String(KanjiCanvas.recognize("hwCanvas") || "").trim().split(/\s+/).filter(Boolean);
    $("#hwCands").innerHTML = out.length ? out.map((c) => `<button class="hw-cand jp" data-hw-pick="${esc(c)}">${esc(c)}</button>`).join("") : '<span class="muted tiny">Chưa nhận ra — viết rõ hơn hoặc đủ nét.</span>';
  }, 30);
  cv.addEventListener("mouseup", rec); cv.addEventListener("touchend", rec);
  rec.ref = rec; openHandwriting.rec = rec;
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-hw-open]")) { const b = e.target.closest("[data-hw-open]"); openHandwriting(b.dataset.hwOpen || ""); return; }
  if (e.target.closest("[data-hw-undo]") && window.KanjiCanvas) { KanjiCanvas.deleteLast("hwCanvas"); openHandwriting.rec && openHandwriting.rec(); return; }
  if (e.target.closest("[data-hw-clear]") && window.KanjiCanvas) { KanjiCanvas.erase("hwCanvas"); openHandwriting.rec && openHandwriting.rec(); return; }
  const pk = e.target.closest("[data-hw-pick]");
  if (pk) { const inp = $("#hwPicked"); inp.value += pk.dataset.hwPick; KanjiCanvas.erase("hwCanvas"); $("#hwCands").innerHTML = '<span class="muted tiny">Viết chữ tiếp theo hoặc bấm “Tra”.</span>'; return; }
  if (e.target.closest("[data-hw-search]")) {
    const v = $("#hwPicked").value.trim(); if (!v) return;
    const d = $("#modal"); if (d.close) d.close(); else d.removeAttribute("open");
    const q = $("#dictQ");
    if (q) { q.value = (q.value || "") + v; q.dispatchEvent(new Event("input", { bubbles: true })); history.replaceState(null, "", "#/dict/" + encodeURIComponent(q.value)); }
    else location.hash = "#/dict/" + encodeURIComponent(v);
  }
});

window.initStrokes = initStrokes; window.openHandwriting = openHandwriting;
window.mtInto = mtInto; window.mtNote = mtNote; window.jmdSearchInto = jmdSearchInto; window.MT = MT; window.JMD = JMD;
})();
