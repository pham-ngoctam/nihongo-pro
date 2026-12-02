/* Nihongo Pro — tính năng mở rộng: từ điển JMdict đầy đủ, dịch máy sang tiếng Việt,
   thứ tự nét viết (KanjiVG) và vẽ tay tra kanji (KanjiCanvas).
   Dùng chung các hàm của app.js qua window.NP_API. */
(function () {
"use strict";
const { $, $$, esc, store, toast, openModal, DICT, KANJI_MAP, kataToHira, romajiToKana, speakBtn, meanHTML, fold, tts } = window.NP_API;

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
  const loc = jmdLocal(e);
  const senses = e[3].map(([p, g], k) => `<li><span class="pos">${esc(posVi(p) || p)}</span> ${esc(g)}</li>`).join("");
  return `<article class="jmd-entry">
    <div class="jmd-head"><span class="jmd-word jp">${esc(main)}</span>${forms.length ? `<span class="jmd-read">${esc(reads.join("、"))}</span>` : ""}
      ${e[4] ? '<span class="badge">thông dụng</span>' : ""}${loc ? `<span class="badge">${loc.lv === "START" ? "入門" : loc.lv}</span>` : ""}
      <span class="jmd-act">${speakBtn(reads[0])}</span></div>
    ${forms.length > 1 ? `<div class="tiny muted">Cách viết khác: ${esc(forms.slice(1).join("、"))}</div>` : ""}
    ${loc ? `<div class="jmd-vi"><b>Nghĩa:</b> ${meanHTML(loc.m)}</div>` : ""}
    <details ${loc ? "" : "open"}><summary class="tiny">${loc ? "Nghĩa tiếng Anh (JMdict)" : "Nghĩa (tiếng Anh, JMdict)"}</summary><ol class="jmd-senses">${senses}</ol></details>
    ${loc ? "" : `<button class="chip" data-mt-en="${i}">🌐 Dịch nghĩa sang tiếng Việt</button><div class="mt-box" hidden></div>`}
  </article>`;
}
let jmdToken = 0, jmdLast = [];
async function jmdSearchInto(q) {
  const box = $("#jmdOut"); if (!box) return;
  q = (q || "").trim();
  let qq = q; if (/^[a-z' -]+$/i.test(q)) { const k = romajiToKana(q.toLowerCase()); if (/^[ぁ-ゖー]+$/.test(k)) qq = k; else qq = ""; }
  if (!qq || !/[぀-ヿ㐀-鿿豈-﫿々]/.test(qq)) { box.innerHTML = ""; return; }
  const tok = ++jmdToken; box.innerHTML = `<article class="content-card"><p class="muted">Đang tìm trong từ điển JMdict…</p></article>`;
  try {
    const r = await JMD.search(qq); if (tok !== jmdToken) return; jmdLast = r.list;
    box.innerHTML = `<article class="content-card"><h2>Từ điển đầy đủ · JMdict (${r.list.length}${r.list.length >= 40 ? "+" : ""})</h2>
      <p class="tiny muted">${JMD.index.count.toLocaleString("vi-VN")} mục từ. Từ có trong giáo trình JLPT của trang hiện nghĩa tiếng Việt; các từ khác hiện nghĩa tiếng Anh, bấm “Dịch nghĩa” để dịch máy sang tiếng Việt.${r.short ? ` Gõ thêm chữ để xem các từ bắt đầu bằng “${esc(qq)}”.` : ""}</p>
      ${r.list.length ? r.list.map(jmdRow).join("") : `<p class="muted">Không có mục nào bắt đầu bằng “${esc(qq)}”.</p>`}</article>`;
  } catch (e) { if (tok === jmdToken) box.innerHTML = `<article class="content-card"><p class="muted">Không tải được dữ liệu từ điển (${esc(e.message)}). Kiểm tra kết nối mạng.</p></article>`; }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mt-en]"); if (!b) return;
  const en = jmdLast[+b.dataset.mtEn]; if (!en) return;
  const text = en[3].map(([, g], k) => `${k + 1}. ${g}`).join("\n");
  mtInto(b.nextElementSibling, text, "en"); b.hidden = true;
});

window.mtInto = mtInto; window.mtNote = mtNote; window.jmdSearchInto = jmdSearchInto; window.MT = MT; window.JMD = JMD;
})();
