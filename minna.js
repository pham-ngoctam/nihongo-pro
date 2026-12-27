/* Nihongo Pro — Học theo giáo trình Minna no Nihongo (初級Ⅰ・Ⅱ, bài 1–50).
   - Từ vựng theo bài (minna-data*.js) + ngữ pháp theo bài (NP_MINNA trong grammar-groups.js).
   - Kiểm tra tự gõ đáp án: nhìn nghĩa → gõ từ, nhìn chữ Hán → gõ cách đọc, nghe → gõ lại. Gõ hiragana hoặc romaji đều được.
     Từ trả lời sai được hỏi lại cuối lượt cho tới khi đúng; app ghi nhớ “từ hay sai” để ôn riêng.
   - Người học tự thêm từ còn thiếu cho từng bài (lưu trên máy, đồng bộ theo tài khoản). */
(function () {
"use strict";
const A = window.NP_API;
const { $, $$, esc, store, toast, kataToHira, romajiVariants, isRomaji, speakBtn, tts, views, main, pageHead, addXP, save, shuffle, sample, go } = A;
const RAW = window.NP_MINNA_VOCAB || {}, GLESSON = new Map((window.NP_MINNA || []).map(([n, ks]) => [n, ks]));
const hasK = (s) => /[一-鿿々]/.test(s);
const M = () => { const p = A.P; if (!p.minna) p.minna = {}; const m = p.minna; m.best ||= {}; m.miss ||= {}; m.custom ||= {};
  // mã từ cũ dạng "bài:số thứ tự" (bản đầu) không còn khớp → bỏ
  Object.keys(m.miss).forEach((k) => { if (/^\d+:(u)?\d+$/.test(k) || !(m.miss[k] > 0)) delete m.miss[k]; });
  return m; };

/* ---------- dữ liệu ---------- */
/* Ký hiệu như trong sách:
   ［お］土産 → có thể lược ; 撮ります［写真を～］ → ngữ cảnh (không phải gõ) ; だれ（どなた）→ cách nói khác ; 夫／主人 → gõ một trong các từ */
const CTX = /［([^］]*[～〜][^］]*)］/g;
const ctxOf = (s) => [...String(s || "").matchAll(CTX)].map((m) => m[1]).join(" ");
const clean = (s, keep) => String(s).replace(/[\s　～〜－ー「」『』。、？！?!…・]/g, (c) => c === "ー" || (keep && c === "、") ? c : "").replace(/^ー+/, "").replace(/^、|、$/g, ""); // ー個 = －個 (chỗ trống cho số)
function expand(s, keep) {
  s = String(s || "").replace(CTX, "").trim(); if (!s) return [];
  const alts = [];
  s = s.replace(/（([^）]*)）/g, (_, x) => { if (!/[０-９0-9／/]/.test(x)) alts.push(x); return ""; });
  const opt = (t) => { const m = /［([^］]*)］/.exec(t); if (!m) return [t]; const w = opt(t.replace(m[0], m[1])), wo = opt(t.replace(m[0], "")); return m[1] === "な" ? [...wo, ...w] : [...w, ...wo]; }; // 静か［な］: dạng chính là しずか
  const out = [s, ...alts].flatMap((x) => x.split(/[／/]/)).flatMap(opt).map((x) => clean(x, keep)).filter(Boolean);
  return [...new Set(out)];
}
const parse = (n) => String(RAW[n] || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
  let [r, k, m] = l.split("|"); r = r.trim(); k = (k || "").trim(); m = (m || "").trim();
  const proper = m.startsWith("@"); if (proper) m = m.slice(1).trim();
  return mk({ id: `${n}:${r}|${k}`, n: +n, r, k, m, proper });
}).filter((x, i, a) => x.r && x.m && a.findIndex((y) => y.r === x.r && y.k === x.k) === i);
// pr/pk: cách đọc / cách viết chính (bỏ ký hiệu) ; ctx: ngữ cảnh dùng
function mk(w) {
  const k = /、/.test(w.k) && !/、/.test(w.r) ? w.k.replace(/、/g, "／") : w.k; // 暑い、熱い = hai cách viết
  w.rs = expand(w.r); w.ks = expand(k); w.show = expand(k, true)[0] || ""; w.pr = w.rs[0] || clean(w.r); w.pk = w.ks[0] || ""; w.ctx = ctxOf(w.k) || ctxOf(w.r); return w; }
const BOOK = {}; Object.keys(RAW).forEach((n) => { BOOK[n] = parse(n); });
const LESSONS = Object.keys(RAW).map(Number).sort((a, b) => a - b);
const custom = (n) => (M().custom[n] || []).map((x, i) => mk({ id: `${n}:u:${x[0]}|${x[1] || ""}`, ci: i, n: +n, r: x[0], k: x[1] || "", m: x[2], mine: true }));
const wordsOf = (n) => [...(BOOK[n] || []), ...custom(n)];
// "1-5" | "3" | "miss"
function wordsOfRange(key) {
  if (key === "miss") { const miss = M().miss; return LESSONS.flatMap(wordsOf).filter((w) => (miss[w.id] || 0) > 0); }
  const [a, b] = String(key).split("-").map(Number); return LESSONS.filter((n) => n >= a && n <= (b || a)).flatMap(wordsOf);
}
const label = (key) => key === "miss" ? "Từ hay sai" : String(key).includes("-") ? `Bài ${key.replace("-", "–")}` : `Bài ${key}`;
const shown = (w) => w.pk || w.pr;                       // cách viết chính
const testable = (w) => !w.proper;                        // tên riêng: chỉ hiện trong bảng, không kiểm tra
const VOW = {}; ["あかさたなはまやらわがざだばぱぁゃ", "いきしちにひみりぎじぢびぴぃ", "うくすつぬふむゆるぐずづぶぷぅゅゔ", "えけせてねへめれげぜでべぺぇ", "おこそとのほもよろをごぞどぼぽぉょ"].forEach((row, i) => [...row].forEach((c) => { VOW[c] = "あいうえお"[i]; }));
// ノート = のおと, えっ = え: trường âm "ー" đổi thành nguyên âm đứng trước, bỏ っ cuối từ
const norm = (s) => { const h = kataToHira(String(s).normalize("NFKC").replace(/[\s　。、．，,.!！?？'’]/g, "").replace(/[～〜]/g, "")).toLowerCase().replace(/[-－]/g, "ー");
  let o = ""; for (const c of h) o += c === "ー" && VOW[o.slice(-1)] ? VOW[o.slice(-1)] : c; return o.replace(/っ$/, "").replace(/[ぁぃぅぇぉ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 1)); };
const accepted = (w) => new Set([...w.rs, ...w.ks].map(norm).filter(Boolean));
function guesses(input) {
  const t = String(input).trim(); if (!t) return [];
  const r = t.toLowerCase().replace(/[,.!?;:、。！？]/g, " ").replace(/\s+/g, "");
  if (isRomaji(r)) {
    // ā ī ū ē ō, ra-men (gạch nối = trường âm), ti/di của katakana (ティ ディ)
    const base = r.replace(/([aiueo])[-ー]/g, "$1$1");
    const forms = new Set([base, base.replace(/[āâ]/g, "aa").replace(/[īî]/g, "ii").replace(/[ūû]/g, "uu").replace(/[ēê]/g, "ee").replace(/[ōô]/g, "ou"), base.replace(/[āâ]/g, "aa").replace(/[īî]/g, "ii").replace(/[ūû]/g, "uu").replace(/[ēê]/g, "ei").replace(/[ōô]/g, "oo")]);
    [...forms].forEach((f) => { if (/[td]i/.test(f)) forms.add(f.replace(/ti/g, "thi").replace(/di/g, "dhi")); });
    const out = new Set(); forms.forEach((f) => { const v = romajiVariants(f); [...(v.main || []), ...(v.long || [])].forEach((x) => out.add(norm(x))); const k = A.romajiToKana(f); if (k) out.add(norm(k)); });
    out.add(norm(t)); return [...out];               // CD, ATM… gõ nguyên chữ cái
  }
  return [norm(t)];
}
/* chấm nghĩa tiếng Việt: khớp một trong các nghĩa (tách theo , ; /), bỏ phần trong ngoặc; gõ không dấu cũng được */
// dấu thanh đặt ở đâu trong âm tiết (toà / tòa, thuỷ / thủy) cũng coi là một: tách dấu thanh ra cuối âm tiết
const TONE = /[\u0300\u0301\u0303\u0309\u0323]/g;
const toneEnd = (s) => s.normalize("NFD").split(/(\s+)/).map((w) => { const t = (w.match(TONE) || []).join(""); return w.replace(TONE, "") + t; }).join("").normalize("NFC");
const vnorm = (s, noTone) => { s = toneEnd(String(s).toLowerCase().normalize("NFC")).replace(/[“”"'.!?…~～]/g, " ").replace(/\s+/g, " ").trim(); return noTone ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d") : s; };
function meanOk(input, m) {
  const t0 = vnorm(input); if (!t0) return false;
  const noTone = t0 === vnorm(input, true);
  const base = m.replace(/\([^)]*\)/g, " ");
  const parts = [m, base, ...base.split(/[,;/]| hoặc /)].map((x) => vnorm(x, noTone)).filter(Boolean);
  const t = vnorm(input, noTone);
  return parts.some((p) => p === t || (t.length >= 4 && t.length * 2 >= p.length && (" " + p + " ").includes(" " + t + " ")) || (t.length >= 3 && (p.replace(/^(cái|con|người|sự|việc|cuộc|quả|chiếc|tờ|bức|môn|ngôi|ông|bà) /, "") === t.replace(/^(cái|con|người|sự|việc|cuộc|quả|chiếc|tờ|bức|môn|ngôi|ông|bà) /, ""))));
}
// câu có chỗ trống ở giữa (こちらは ～さんです) → đọc ngắt nghỉ ở chỗ trống
const spoken = (w) => { const t = String(w.r).replace(CTX, "").replace(/（[^）]*）/g, "").split(/[／/]/)[0].replace(/［な］/g, "").replace(/[［］「」…・\s　]/g, "").replace(/^[～〜－ー]+|[～〜－]+$/g, "").replace(/[～〜－]+/g, "、").replace(/[。？！]+$/, ""); return t || w.pr; };
// CD, ATM, iPS… đọc theo cách đánh vần tiếng Nhật; ２、３ → に、さん
const ABC = "エー ビー シー ディー イー エフ ジー エイチ アイ ジェー ケー エル エム エヌ オー ピー キュー アール エス ティー ユー ブイ ダブリュー エックス ワイ ゼット".split(" ");
const NUM = "ぜろ いち に さん よん ご ろく なな はち きゅう".split(" ");
const sayText = (w) => spoken(w).replace(/[A-Za-zＡ-Ｚａ-ｚ]/g, (c) => ABC[c.normalize("NFKC").toUpperCase().charCodeAt(0) - 65]).replace(/^([０-９0-9])、([０-９0-9])$/, (_, x, y) => NUM[+x.normalize("NFKC")] + "、" + NUM[+y.normalize("NFKC")]);
const say = (w) => { tts.stop(); tts.say(sayText(w)); };
const rubyOf = (w) => hasK(w.pk) ? A.ruby(w.pk, w.pr) : esc(w.pr);
const ctxHTML = (w) => w.ctx ? ` <span class="mn-ctx jp">［${esc(w.ctx)}］</span>` : "";

/* ---------- trang danh sách bài ---------- */
function home() {
  const m = M(), best = m.best, nMiss = wordsOfRange("miss").length;
  const tile = (n) => {
    const v = best[`v${n}`], g = best[`g${n}`], done = v != null && v >= 80 && (!(GLESSON.get(n) || []).length || (g != null && g >= 80));
    return `<a class="mn-tile ${done ? "done" : ""}" href="#/minna/${n}"><b>Bài ${n}</b><small>${wordsOf(n).length} từ</small>
      <span class="mn-score">${v != null ? `<i title="Từ vựng">✍️ ${v}%</i>` : ""}${g != null ? `<i title="Ngữ pháp">📘 ${g}%</i>` : ""}</span></a>`;
  };
  main(`${pageHead("MINNA NO NIHONGO", "Học theo giáo trình Minna no Nihongo", "Từ vựng và ngữ pháp sắp xếp theo đúng bài trong sách 初級Ⅰ (bài 1–25) và 初級Ⅱ (bài 26–50). Mỗi bài có bài kiểm tra <b>tự gõ đáp án</b>: nhìn nghĩa gõ từ, nhìn chữ Hán gõ cách đọc, nghe rồi gõ lại — giúp nhớ mặt chữ.")}
  <article class="content-card mn-how"><b>Cách dùng:</b> học xong bài nào trên lớp thì mở bài đó → xem lại từ (có thể che nghĩa để tự kiểm tra) → làm <b>✍️ Kiểm tra từ vựng</b> và <b>📘 Kiểm tra ngữ pháp</b>. Gõ bằng bàn phím tiếng Nhật hoặc gõ romaji (vd: <span class="jp">gakusei</span> → がくせい) đều được. Từ sai sẽ được hỏi lại cho tới khi đúng.</article>
  <div class="mn-actions">
    <form class="mn-range" id="mnRange"><span>Ôn nhiều bài:</span> từ <input type="number" id="mnA" min="1" max="50" value="1"> đến <input type="number" id="mnB" min="1" max="50" value="5"> <button class="secondary-btn">✍️ Kiểm tra</button></form>
    ${nMiss ? `<a class="primary-btn" href="#/minna/miss/type">🔁 Ôn ${nMiss} từ hay sai</a>` : ""}
  </div>
  <h2>初級Ⅰ · Bài 1–25</h2><section class="mn-grid">${LESSONS.filter((n) => n <= 25).map(tile).join("")}</section>
  <h2>初級Ⅱ · Bài 26–50</h2><section class="mn-grid">${LESSONS.filter((n) => n > 25).map(tile).join("")}</section>
  <p class="tiny muted">Danh sách và thứ tự từ theo sách <b>第2版</b> (đối chiếu với bộ dữ liệu cộng đồng <a href="https://github.com/vitto4/MinnaNoDS" target="_blank" rel="noopener">MinnaNoDS</a>); nghĩa tiếng Việt do Nihongo Pro biên soạn. Ký hiệu như trong sách: <span class="jp">［お］</span> có thể lược, <span class="jp">［写真を～］</span> là ngữ cảnh dùng (không cần gõ), <span class="jp">（どなた）</span> là cách nói khác — gõ cách nào cũng được. Tên riêng (công ty, địa danh… trong bài) chỉ hiện trong bảng, không đưa vào bài kiểm tra. Việc chọn từ thuộc về nhà xuất bản 3A Corporation — mục này để ôn tập <b>kèm sách</b>, Nihongo Pro không liên kết với nhà xuất bản. Thiếu từ nào thì mở bài và bấm <b>＋ Thêm từ</b>.</p>`);
  $("#mnRange").onsubmit = (e) => { e.preventDefault(); let a = Math.max(1, Math.min(50, +$("#mnA").value || 1)), b = Math.max(1, Math.min(50, +$("#mnB").value || a)); if (b < a) [a, b] = [b, a]; go(`#/minna/${a}-${b}/type`); };
}

/* ---------- trang một bài ---------- */
let hideMode = "";
function lesson(n) {
  n = +n; if (!BOOK[n]) return go("#/minna");
  const W = wordsOf(n), m = M(), ks = GLESSON.get(n) || [], G = ks.map((k) => A.GKEY[k]).filter(Boolean);
  const row = (w) => `<tr class="${w.mine ? "mine" : ""}${w.proper ? " proper" : ""}"><td class="mn-w"><div class="jp mn-wk">${w.k ? esc(w.k) : esc(w.r)}</div>${w.k ? `<div class="mn-r jp">${esc(w.r)}</div>` : ""}</td><td class="mn-m">${w.proper ? `<span class="mn-prop">tên riêng</span> ` : ""}${esc(w.m)}</td>
    <td class="nowrap"><button class="icon-btn sm" data-mn-say="${esc(w.id)}" aria-label="Nghe">🔊</button>${w.mine ? `<button class="icon-btn sm" data-mn-del="${esc(w.id)}" aria-label="Xóa từ" title="Xóa từ bạn thêm">✕</button>` : ""}${(m.miss[w.id] || 0) > 0 ? `<span class="mn-missdot" title="Từ bạn hay sai">●</span>` : ""}</td></tr>`;
  const v = m.best[`v${n}`], g = m.best[`g${n}`];
  main(`<a class="text-btn" href="#/minna">← Danh sách bài</a>${pageHead(`MINNA · BÀI ${n}`, `Bài ${n}${n <= 25 ? " · 初級Ⅰ" : " · 初級Ⅱ"}`, `${W.length} từ vựng${G.length ? ` · ${G.length} mẫu ngữ pháp` : ""}${v != null ? ` · Từ vựng tốt nhất: ${v}%` : ""}${g != null ? ` · Ngữ pháp: ${g}%` : ""}`)}
  <article class="content-card"><h2>Kiểm tra</h2>
    <div class="mn-tests">
      <a class="quick-card" href="#/minna/${n}/type/vi"><b>✍️ Nhìn nghĩa → gõ từ</b><small>Hiện nghĩa tiếng Việt, bạn gõ từ tiếng Nhật (hiragana hoặc romaji)</small></a>
      <a class="quick-card" href="#/minna/${n}/type/read"><b>漢 Nhìn chữ Hán → gõ cách đọc</b><small>Nhớ mặt chữ: hiện chữ Hán và nghĩa, bạn gõ cách đọc — quên thì bấm 🔊 nghe</small></a>
      <a class="quick-card" href="#/minna/${n}/type/mean"><b>📖 Nhìn từ (có furigana) → gõ nghĩa</b><small>Hiện từ chữ Hán kèm cách đọc, bạn gõ nghĩa tiếng Việt (không dấu cũng được)</small></a>
      <a class="quick-card" href="#/minna/${n}/type/listen"><b>🎧 Nghe → gõ lại</b><small>Nghe phát âm, gõ lại bằng hiragana</small></a>
      <a class="quick-card" href="#/minna/${n}/type/mix"><b>🔀 Tổng hợp từ vựng</b><small>Trộn các dạng trên</small></a>
      ${G.length ? `<a class="quick-card" href="#/minna/${n}/grammar"><b>📘 Kiểm tra ngữ pháp</b><small>${G.length} mẫu của bài: nghĩa, điền vào chỗ trống, nhận diện mẫu</small></a>` : ""}
    </div></article>
  <article class="content-card"><h2>Từ vựng (${W.length})</h2>
    <div class="toolbar"><span class="muted tiny">Tự kiểm tra:</span>
      <button class="chip ${hideMode === "m" ? "active" : ""}" data-mn-hide="m">Che nghĩa</button><button class="chip ${hideMode === "r" ? "active" : ""}" data-mn-hide="r">Che cách đọc</button><button class="chip ${hideMode === "w" ? "active" : ""}" data-mn-hide="w">Che từ</button>
      <span class="tiny muted">(bấm vào ô bị che để xem)</span></div>
    <div class="table-wrap"><table class="vocab-table mn-table ${hideMode ? "hide-" + hideMode : ""}"><thead><tr><th>Từ · cách đọc</th><th>Nghĩa</th><th></th></tr></thead><tbody>${W.map(row).join("")}</tbody></table></div>
    <details class="mn-add"><summary>＋ Thêm từ còn thiếu so với sách</summary>
      <form id="mnAdd" class="mn-addform" novalidate><input id="mnAR" placeholder="Cách đọc (hiragana / romaji)" required autocomplete="off" autocapitalize="off"><input id="mnAK" placeholder="Chữ Hán (nếu có)" autocomplete="off"><input id="mnAM" placeholder="Nghĩa tiếng Việt" required autocomplete="off"><button class="secondary-btn">Thêm</button></form>
      <p class="tiny muted">Từ bạn thêm chỉ lưu cho bạn (đồng bộ theo tài khoản nếu đã đăng nhập) và được đưa vào bài kiểm tra của bài này.</p></details>
  </article>
  ${G.length ? `<article class="content-card"><h2>Ngữ pháp bài ${n}</h2>${G.map((x) => A.grammarCard(x, false)).join("")}</article>` : ""}
  <div class="inline-actions">${n > 1 ? `<a class="ghost-btn dark" href="#/minna/${n - 1}">← Bài ${n - 1}</a>` : ""}${n < 50 ? `<a class="ghost-btn dark" href="#/minna/${n + 1}">Bài ${n + 1} →</a>` : ""}</div>`);
  const byId = new Map(W.map((w) => [w.id, w]));
  $("#main").onclick = (e) => {
    const t = e.target.closest("[data-mn-say],[data-mn-hide],[data-mn-del],td"); if (!t) return;
    if (t.dataset.mnSay) { const w = byId.get(t.dataset.mnSay); if (w) say(w); return; }
    if (t.dataset.mnHide) { hideMode = hideMode === t.dataset.mnHide ? "" : t.dataset.mnHide; $(".mn-table").className = `vocab-table mn-table ${hideMode ? "hide-" + hideMode : ""}`; $$("[data-mn-hide]").forEach((b) => b.classList.toggle("active", b.dataset.mnHide === hideMode)); $$(".mn-table td.shown").forEach((c) => c.classList.remove("shown")); return; }
    if (t.dataset.mnDel) { const w = byId.get(t.dataset.mnDel); if (!w) return; const L = M().custom[n] || []; L.splice(w.ci, 1); M().custom[n] = L; delete M().miss[w.id]; save(); lesson(n); return; }
    if (t.tagName === "TD" && hideMode) t.classList.toggle("shown");
  };
  $("#mnAdd").onsubmit = (e) => {
    e.preventDefault(); let r = $("#mnAR").value.trim(); const k = $("#mnAK").value.trim(), mm = $("#mnAM").value.trim();
    if (isRomaji(r)) r = A.romajiToKana(r) || r;
    if (!r || !mm) { toast("Cần nhập cách đọc và nghĩa"); (r ? $("#mnAM") : $("#mnAR")).focus(); return; }
    (M().custom[n] ||= []).push([r, k, mm]); save(); toast("Đã thêm từ"); lesson(n);
  };
}

/* ---------- kiểm tra tự gõ ---------- */
function typing(key, kind, only) {
  kind = ["vi", "read", "listen", "mean", "mix"].includes(kind) ? kind : "mix";
  let pool = (only || wordsOfRange(key)).filter(testable);
  if (kind === "read" || kind === "mean") pool = pool.filter((w) => hasK(w.pk));
  if (!pool.length) { main(`<a class="text-btn" href="#/minna">← Danh sách bài</a><article class="content-card"><p>${kind === "read" ? "Bài này không có từ viết bằng chữ Hán." : kind === "mean" ? "Bài này không có từ viết bằng chữ Hán." : "Chưa có từ nào để kiểm tra."}</p></article>`); return; }
  const back = key === "miss" || String(key).includes("-") ? "#/minna" : `#/minna/${key}`;
  const limit = !only && (key === "miss" || String(key).includes("-")) ? 30 : 999;
  const kinds = (w) => kind !== "mix" ? kind : hasK(w.pk) ? ["vi", "read", "mean", "listen"][Math.floor(Math.random() * 4)] : ["vi", "listen"][Math.floor(Math.random() * 2)];
  const items = shuffle(pool).slice(0, limit).map((w) => ({ w, k: kinds(w), tries: 0, ok: null }));
  const total = items.length; let queue = items.slice(), cur = null, firstOk = 0, done = 0, hint = 0, state = "ask";
  const m = M();
  const prompt = (it) => {
    const w = it.w;
    if (it.k === "read") return `<div class="mn-q-lab">Gõ cách đọc (hiragana) của từ:</div><div class="mn-q-big jp mn-kq">${esc(w.show || w.pk)}<button type="button" class="icon-btn mn-ear" data-mn-play aria-label="Nghe cách đọc" title="Nghe cách đọc">🔊</button></div><div class="tiny muted">Nghĩa: ${esc(w.m)} · Chưa nhớ thì bấm 🔊 để nghe rồi gõ lại</div>`;
    if (it.k === "mean") return `<div class="mn-q-lab">Gõ nghĩa tiếng Việt của từ này:</div><div class="mn-q-big jp mn-kq"><span>${rubyOf(w)}</span><button type="button" class="icon-btn mn-ear" data-mn-play aria-label="Nghe" title="Nghe">🔊</button></div>`;
    if (it.k === "listen") return `<div class="mn-q-lab">Nghe và gõ lại từ:</div><div class="mn-q-big"><button class="primary-btn mn-play" data-mn-play>🔊 Nghe lại</button></div><div class="tiny muted">Gợi ý nghĩa: ${esc(w.m)}</div>`;
    return `<div class="mn-q-lab">Gõ từ tiếng Nhật có nghĩa:</div><div class="mn-q-big">${esc(w.m)}</div>${w.ctx ? `<div class="tiny muted">Ngữ cảnh: <span class="jp">${esc(w.ctx)}</span></div>` : ""}${/^[ァ-ヺー]+$/.test(w.pr) ? `<div class="tiny muted">(từ viết bằng katakana — gõ hiragana hay romaji cũng được)</div>` : ""}`;
  };
  const answerHTML = (w) => `<div class="mn-ans"><span class="jp mn-ans-w">${rubyOf(w)}</span>${ctxHTML(w)} ${speakBtn(sayText(w))}<div>${esc(w.m)}</div></div>`;
  const render = () => {
    if (!queue.length) return finish();
    cur = queue[0]; hint = 0; state = "ask";
    main(`<a class="text-btn" href="${back}">← Thoát</a>${pageHead(`${label(key).toUpperCase()} · ✍️ TỰ GÕ`, `Kiểm tra từ vựng — ${label(key)}`, "")}
    <div class="progress-track"><div class="progress-fill" style="width:${done / total * 100}%"></div></div>
    <p class="tiny muted mn-stat">Đã thuộc ${done}/${total} · Đúng ngay lần đầu: ${firstOk}${cur.tries ? " · <b>Hỏi lại từ sai</b>" : ""}${done || items.some((x) => x.tries) ? ` · <button type="button" class="text-btn tiny" id="mnEnd">⏹ Dừng và xem kết quả</button>` : ""}</p>
    <article class="study-card mn-card">${prompt(cur)}
      <form id="mnForm" autocomplete="off">${cur.k === "mean" ? `<input id="mnIn" class="mn-input" lang="vi" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Gõ nghĩa tiếng Việt…">` : `<input id="mnIn" class="mn-input jp" lang="ja" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Gõ hiragana hoặc romaji…">`}
      <div id="mnPrev" class="mn-prev tiny muted"></div>
      <div class="inline-actions left mn-btns"><button class="primary-btn" id="mnOk">Kiểm tra</button><button type="button" class="secondary-btn" id="mnHint">💡 Gợi ý</button><button type="button" class="ghost-btn dark" id="mnSkip">🙈 Không biết</button></div></form>
      <div id="mnFb"></div></article>`);
    const inp = $("#mnIn"); setTimeout(() => inp.focus(), 30);
    if (cur.k === "listen") setTimeout(() => say(cur.w), 250);
    if (cur.k === "mean") $("#mnHint").hidden = true;
    inp.oninput = () => { if (cur.k === "mean") return; const v = inp.value.trim(), k = v && isRomaji(v) ? A.romajiToKana(v) || "" : ""; $("#mnPrev").textContent = k && /^[ぁ-ゖー]+$/.test(k) ? "→ " + k : ""; };
    $("#mnForm").onsubmit = (e) => { e.preventDefault(); if (state === "ask") check(inp.value); else next(); };
    $("#mnHint").onclick = () => { const a = norm(cur.w.pr); hint = Math.min(hint + 1, [...a].length); $("#mnPrev").innerHTML = `Gợi ý: <b class="jp">${esc([...a].slice(0, hint).join(""))}</b>${"＿".repeat(Math.max(0, [...a].length - hint))}`; inp.focus(); };
    $("#mnSkip").onclick = () => check(null);
    const end = $("#mnEnd"); if (end) end.onclick = () => { tts.stop(); finish(true); };
    $$("[data-mn-play]").forEach((b) => { b.onclick = () => { say(cur.w); inp.focus(); }; });
  };
  const check = (val) => {
    if (state !== "ask") return;
    const acc = accepted(cur.w), g = val == null ? [] : guesses(val);
    if (cur.k === "vi") pool.filter((w) => w !== cur.w && w.m === cur.w.m).forEach((w) => accepted(w).forEach((x) => acc.add(x))); // cùng nghĩa → từ nào cũng đúng
    if (val != null && !String(val).trim()) { $("#mnIn").focus(); return; }
    const ok = cur.k === "mean" ? val != null && meanOk(val, cur.w.m) : g.some((x) => acc.has(x));
    state = "fb"; cur.tries++;
    const fb = $("#mnFb");
    if (ok) {
      if (cur.tries === 1 && !hint) { firstOk++; addXP(1); }
      if (cur.tries === 1 && !hint && m.miss[cur.w.id]) { m.miss[cur.w.id] = Math.max(0, m.miss[cur.w.id] - 1); if (!m.miss[cur.w.id]) delete m.miss[cur.w.id]; }
      done++; queue.shift();
      fb.innerHTML = `<div class="mn-fb ok">✅ Chính xác!${hint ? " <small>(có dùng gợi ý — sẽ chưa tính là thuộc)</small>" : ""}</div>${answerHTML(cur.w)}`;
      if (hint) { cur.ok = false; m.miss[cur.w.id] = (m.miss[cur.w.id] || 0) + 1; }
      else if (cur.tries === 1) cur.ok = true;
      say(cur.w);
    } else {
      cur.ok = false; m.miss[cur.w.id] = Math.min(5, (m.miss[cur.w.id] || 0) + 1);
      queue.shift(); queue.splice(Math.min(queue.length, 3), 0, cur); // hỏi lại sau vài câu
      fb.innerHTML = `<div class="mn-fb bad">${val == null ? "Đáp án là:" : `❌ Chưa đúng${String(val).trim() ? ` — bạn gõ: <span class="${cur.k === "mean" ? "" : "jp"}">${esc(val)}</span>` : ""}`}</div>${answerHTML(cur.w)}
        ${val != null ? `<button type="button" class="text-btn tiny" id="mnMine">${cur.k === "mean" ? "Nghĩa tôi gõ cũng đúng — tính là đúng" : "Tôi gõ đúng (cách viết khác) — tính là đúng"}</button>` : ""}<p class="tiny muted">Từ này sẽ được hỏi lại.</p>`;
      say(cur.w);
      const mine = $("#mnMine"); if (mine) mine.onclick = () => { queue.splice(queue.indexOf(cur), 1); done++; m.miss[cur.w.id] = Math.max(0, (m.miss[cur.w.id] || 1) - 1); if (!m.miss[cur.w.id]) delete m.miss[cur.w.id]; if (cur.tries === 1) { firstOk++; cur.ok = true; } next(); };
    }
    save();
    $("#mnIn").readOnly = true; $("#mnOk").textContent = queue.length ? "Câu tiếp →" : "Xem kết quả"; $("#mnHint").hidden = true; $("#mnSkip").hidden = true; $("#mnOk").focus();
  };
  const next = () => { tts.stop(); render(); };
  const finish = (early) => {
    const pct = Math.round(firstOk / total * 100), wrong = items.filter((x) => x.ok === false);
    if (!early && !only && !String(key).includes("-") && key !== "miss") { const b = m.best; b[`v${key}`] = Math.max(b[`v${key}`] || 0, pct); }
    A.P.quizHistory.push({ tag: `minna ${label(key)} gõ`, score: firstOk, total, date: A.today() }); A.P.quizHistory = A.P.quizHistory.slice(-50);
    if (!early && pct >= 80) addXP(5); save();
    main(`<a class="text-btn" href="${back}">← Quay lại</a>${pageHead("RESULT", `Kiểm tra từ vựng — ${label(key)}`, "")}
    <article class="study-card center"><div class="score-big">${firstOk}/${total}</div>${early ? `<p class="tiny muted">Đã dừng giữa chừng (đã thuộc ${done}/${total} từ) — điểm của bài chưa được lưu.</p>` : ""}<p>Đúng ngay lần đầu ${pct}% ${pct === 100 ? "— Xuất sắc! 🎉" : pct >= 80 ? "— Tốt lắm! 👍" : "— Cố gắng thêm nhé! 💪"}</p>
    <div class="inline-actions"><button class="primary-btn" data-again>Làm lại</button>${wrong.length ? `<button class="secondary-btn" data-again-wrong>Làm lại ${wrong.length} từ sai</button>` : ""}<a class="secondary-btn" href="${back}">Quay lại</a></div></article>
    ${wrong.length ? `<article class="content-card"><h2>Từ cần ôn thêm (${wrong.length})</h2><div class="table-wrap"><table class="vocab-table"><tbody>${wrong.map(({ w }) => `<tr><td class="jp-cell">${rubyOf(w)}</td><td>${esc(w.m)}</td><td>${speakBtn(sayText(w))}</td></tr>`).join("")}</tbody></table></div><p class="tiny muted">Các từ này được lưu vào mục “Từ hay sai” ở trang Minna để ôn riêng.</p></article>` : ""}`);
    $("[data-again]").onclick = () => typing(key, kind);
    const aw = $("[data-again-wrong]"); if (aw) aw.onclick = () => typing(key, kind, wrong.map((x) => x.w));
  };
  render();
}

/* ---------- kiểm tra ngữ pháp theo bài ---------- */
function grammarTest(key) {
  const [a, b] = String(key).split("-").map(Number), ns = LESSONS.filter((n) => n >= a && n <= (b || a));
  const keys = ns.flatMap((n) => GLESSON.get(n) || []), G = keys.map((k) => [k, A.GKEY[k]]).filter((x) => x[1]);
  if (!G.length) return go(`#/minna/${a}`);
  // đáp án nhiễu: ngữ pháp của các bài đến bài này (đúng phạm vi đã học), thêm cùng cấp nếu thiếu
  const upto = LESSONS.filter((n) => n <= (b || a) + 3).flatMap((n) => GLESSON.get(n) || []).map((k) => A.GKEY[k]).filter(Boolean);
  const qs = G.flatMap(([k, g], i) => {
    // bỏ khỏi đáp án nhiễu những mẫu có chung dạng với mẫu đang hỏi (～ていただけませんか ⊂ ～てもらえませんか／～ていただけませんか)
    const core = (x) => x[0].replace(/（[^）]*）/g, "").split("／").map((t) => t.replace(/[～〜\s]/g, "")).filter((t) => t.length > 1);
    const mine = core(g), clash = (x) => core(x).some((t) => mine.some((u) => t.includes(u) || u.includes(t)));
    const lv = k.split(":")[0], pool = [...new Set([...upto, ...(A.C.grammar[lv] || [])])].filter((x) => x === g || !clash(x));
    return [A.grammarQ(g, pool, "mean"), A.grammarQ(g, pool, i % 2 ? "which" : "fill")];
  });
  A.runQuiz({ title: `Ngữ pháp — ${label(key)}`, back: String(key).includes("-") ? "#/minna" : `#/minna/${a}`, qs: shuffle(qs), xp: 2, tag: `minna ${label(key)} ngữ pháp`,
    onFinish(score, total) { const pct = Math.round(score / total * 100); if (!String(key).includes("-")) { const bb = M().best; bb[`g${a}`] = Math.max(bb[`g${a}`] || 0, pct); save(); } return pct >= 80 ? "🎉 Đạt! Bạn đã nắm ngữ pháp bài này." : "Xem lại phần ngữ pháp của bài rồi làm lại nhé 💪"; } });
}

views.minna = (n, mode, kind) => {
  if (!n) return home();
  if (n === "miss") return typing("miss", "mix");
  if (mode === "type") return typing(n, kind);
  if (mode === "grammar") return grammarTest(n);
  if (String(n).includes("-")) return typing(n, "mix");
  return lesson(n);
};
if (location.hash.startsWith("#/minna")) A.router(); // mở thẳng link #/minna (module tải sau app.js)
// cho công cụ âm thanh/furigana
window.NP_MINNA_WORDS = () => LESSONS.flatMap((n) => BOOK[n]).map((w) => ({ ...w, say: sayText(w) }));
})();
