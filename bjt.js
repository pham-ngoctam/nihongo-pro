/* Nihongo Pro — mục Tiếng Nhật thương mại & BJT: tổng quan, kính ngữ, từ vựng & mẫu câu, email & văn hóa, luyện theo dạng, thi thử. */
(function () {
"use strict";
const A = window.NP_API, D = window.NP_BJT, Q = window.NP_BJT_Q;
if (!A || !D || !Q) return;
const { $, $$, esc, store, toast, tts, views, main, pageHead, addXP, save, shuffle, sample, today, fmtTime, speakBtn } = A;
const BJ = () => { const p = A.P; if (!p.bjt) p.bjt = {}; const b = p.bjt; b.hist ||= []; return b; };
const txt = (s) => esc(s).replace(/\n/g, "<br>");
const TYPES = {
  L1: ["第1部", "場面把握問題", "Nhìn ảnh, chọn câu mô tả đúng", true], L2: ["第1部", "発言聴解問題", "Chọn câu nói / cách đáp phù hợp", true], L3: ["第1部", "総合聴解問題", "Nghe hội thoại tổng hợp", false],
  R1: ["第2部", "状況把握問題", "Nghe hội thoại, nắm bắt tình huống", false], R2: ["第2部", "資料聴読解問題", "Nghe + đọc bảng, biểu đồ", false], R3: ["第2部", "総合聴読解問題", "Nghe + đọc tổng hợp", false],
  D1: ["第3部", "語彙・文法問題", "Từ vựng – ngữ pháp", false], D2: ["第3部", "表現読解問題", "Chọn cách diễn đạt phù hợp", false], D3: ["第3部", "総合読解問題", "Đọc email, thông báo", false]
};

/* ---------- chuẩn hóa câu hỏi ---------- */
function norm(raw, extra = {}) {
  const it = { ...raw, ...extra, kind: "mc" };
  it.c = raw.c.map((x) => x.replace(/^[①-⑨]\s+/, ""));
  const fixed = it.c.every((x) => /^[①-⑨]$/.test(x));
  const idx = it.c.map((_, i) => i);
  it.order = fixed ? idx.sort((x, y) => it.c[x].localeCompare(it.c[y])) : shuffle(idx);
  it.audio = !!(raw.lines && TYPES[it.type] && TYPES[it.type][3]);
  return it;
}
function bank(type) {
  if (type === "D3") return Q.D3.flatMap((r) => r.qs.map((q) => norm(q, { passage: r.p, type })));
  if (type === "L2") return [...Q.L2s, ...Q.L2].map((q) => norm(q, { type }));
  if (type === "KG") return D.keigoQs.map((q) => norm(q, { type: "D1" }));
  return (Q[type] || []).map((q) => norm(q, { type }));
}
const groupPassages = (items) => { const g = []; items.forEach((it) => { const l = g[g.length - 1]; if (l && l[0].passage === it.passage) l.push(it); else g.push([it]); }); return g; };
const pickPassages = (n) => sample(groupPassages(bank("D3")), n).flat();
const isRight = (it, ans) => ans === it.a;

/* ---------- hiển thị ---------- */
function figHTML(f) {
  if (!f) return "";
  if (f.type === "bar") { const mx = Math.max(...f.items.map((x) => x[1])); return `<figure class="eju-fig"><figcaption>${esc(f.title)}</figcaption>${f.items.map(([l, v]) => `<div class="eju-bar bjt-bar"><span>${esc(l)}</span><i style="width:${(v / mx * 100).toFixed(1)}%"></i><b>${v}${esc(f.unit || "")}</b></div>`).join("")}</figure>`; }
  if (f.type === "table") return `<figure class="eju-fig"><figcaption>${esc(f.title)}</figcaption><div class="table-wrap"><table class="score-table"><thead><tr>${f.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${f.rows.map((r) => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></figure>`;
  return `<figure class="eju-fig"><figcaption>${esc(f.title)}</figcaption><ul>${f.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></figure>`;
}
const sceneHTML = (it) => it.sc ? `<div class="bjt-scene">${it.pic ? `<div class="bjt-pic" aria-hidden="true">${it.pic}</div>` : ""}<div><span>📷 写真</span>${esc(it.sc)}</div></div>` : "";
function choicesHTML(it, ans, show, reveal) {
  return `<div class="exam-choices ${it.audio && !show ? "audio-only" : ""}">${it.order.map((ci, k) => `<button class="exam-choice ${ans === ci ? "selected" : ""} ${reveal ? (ci === it.a ? "correct" : ci === ans ? "wrong" : "") : ""}" data-bjpick="${ci}" ${reveal ? "disabled" : ""}><span class="num">${k + 1}</span>${it.audio && !show ? "" : esc(it.c[ci])}</button>`).join("")}</div>`;
}
const scriptHTML = (it) => it.lines ? `<div class="script">${it.lines.map(([w, t]) => `<p><b>${esc(w === "ナ" ? "" : w + "：")}</b>${esc(t)}</p>`).join("")}</div>` : "";
function playItem(it, btn, once) {
  const seq = tts.listenSeq(it.lines, it.q);
  if (it.audio) it.order.forEach((ci, n) => seq.push(["ナ", `${n + 1}、${it.c[ci]}`]));
  if (btn) { btn.textContent = "Đang phát…"; btn.disabled = true; }
  tts.dialogue(seq, () => { if (btn) { btn.textContent = once ? "Đã phát" : "▶ Nghe lại"; btn.disabled = !!once; } });
}
function qBody(it, i, n, opt) {
  const T = TYPES[it.type] || [];
  return `${it.passage ? `<div class="exam-passage bjt-mail">${txt(it.passage)}</div>` : ""}${sceneHTML(it)}${figHTML(it.fig)}
  ${it.lines ? `<div class="listening-panel"><div class="inline-actions left"><button class="primary-btn" data-bjplay ${opt.played ? "disabled" : ""}>${opt.played ? "Đã phát" : "▶ Phát âm thanh"}</button>${opt.once ? "" : `<button class="secondary-btn" data-stop>⏹ Dừng</button>`}</div><small class="muted">${opt.once ? "Như thi thật: chỉ được nghe <b>một lần</b>. " : ""}${it.audio ? "Câu trả lời chỉ được đọc, không in trên đề." : it.fig ? "Nhìn tài liệu trên màn hình trong khi nghe." : "Câu hỏi và lựa chọn có in trên đề."}</small></div>` : ""}
  <div class="q-number"><span class="qn">${i + 1}</span> <small class="muted">/ ${n}</small> <span class="badge">${esc(T[1] || "")}</span></div>
  <p class="exam-prompt">${it.lines && it.audio && !opt.show ? "（Câu hỏi và lựa chọn được đọc trong bài nghe）" : txt(it.q)}</p>`;
}
function feedback(it, s) {
  return `<b>${s.ok ? "✅ Chính xác!" : "❌ Chưa đúng."}</b> ${esc(it.ex || "")}${it.lines ? scriptHTML(it) : ""}${it.audio ? `<p class="tiny muted">Lựa chọn: ${it.order.map((ci, k) => `${k + 1}. ${esc(it.c[ci])}`).join(" ／ ")}</p>` : ""}`;
}
function reviewCard(it, ans, k) {
  const ok = isRight(it, ans);
  return `<article class="exam-question review ${ok ? "ok" : "ng"}"><div class="exam-type"><b>${ok ? "✅" : "❌"} Câu ${k + 1}</b> <span class="badge">${esc((TYPES[it.type] || [])[1] || "")}</span></div>
  ${it.passage ? `<details><summary>Văn bản</summary><div class="exam-passage bjt-mail">${txt(it.passage)}</div></details>` : ""}${sceneHTML(it)}${figHTML(it.fig)}${scriptHTML(it)}
  <p class="exam-prompt">${txt(it.q)}</p>
  <ul class="review-choices">${it.order.map((ci, n) => `<li class="${ci === it.a ? "correct" : ci === ans ? "wrong" : ""}">${n + 1}. ${esc(it.c[ci])}${ci === it.a ? " ✔" : ci === ans ? " ✘ (bạn chọn)" : ""}</li>`).join("")}</ul>
  ${ans == null ? `<p class="muted">Chưa trả lời.</p>` : ""}<div class="explain">💡 ${esc(it.ex || "")}</div></article>`;
}

/* ---------- luyện tập: phản hồi ngay ---------- */
function practice({ title, back, items, tag }) {
  let i = 0, score = 0; const st = items.map(() => ({ ans: null, done: false, ok: false }));
  let showText = store.get("nihongoPro.bjtShowText", false);
  const render = () => {
    if (i >= items.length) {
      const pct = Math.round(score / items.length * 100);
      A.P.quizHistory.push({ tag, score, total: items.length, date: today() }); A.P.quizHistory = A.P.quizHistory.slice(-50); save();
      main(`<a class="text-btn" href="${back}">← Quay lại</a>${pageHead("RESULT", esc(title), "")}<article class="study-card center"><div class="score-big">${score}/${items.length}</div><p>${pct >= 80 ? "Rất tốt! 🎉" : pct >= 60 ? "Khá tốt 👍 — xem lại câu sai bên dưới." : "Cần ôn thêm 💪 — đọc kỹ giải thích."}</p>
      <div class="inline-actions"><button class="primary-btn" id="bjAgain">Lượt mới</button><a class="secondary-btn" href="${back}">Quay lại</a></div></article>
      <h2>Xem lại</h2>${items.map((it, k) => reviewCard(it, st[k].ans, k)).join("")}`);
      $("#bjAgain").onclick = () => A.router();
      return;
    }
    const it = items[i], s = st[i];
    main(`<a class="text-btn" href="${back}">← Thoát</a>${pageHead(`CÂU ${i + 1}/${items.length}`, esc(title), "")}
    <div class="progress-track"><div class="progress-fill" style="width:${i / items.length * 100}%"></div></div>
    <article class="exam-question" id="bjQ">${qBody(it, i, items.length, { reveal: s.done, show: showText || s.done })}
    ${it.audio && !s.done ? `<label class="switch tiny"><input type="checkbox" id="bjShow" ${showText ? "checked" : ""}> Hiện câu hỏi & lựa chọn bằng chữ (dễ hơn đề thật)</label>` : ""}
    ${choicesHTML(it, s.ans, showText || s.done, s.done)}
    <div class="explain" ${s.done ? "" : "hidden"}>${s.done ? feedback(it, s) : ""}</div>
    ${s.done ? `<button class="primary-btn full" id="bjNext">${i + 1 < items.length ? "Câu tiếp →" : "Xem kết quả"}</button>` : ""}</article>`);
    $("#bjShow")?.addEventListener("change", (e) => { showText = e.target.checked; store.set("nihongoPro.bjtShowText", showText); render(); });
    $("#bjNext")?.addEventListener("click", () => { tts.stop(); i++; render(); });
    $("#bjQ").onclick = (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.hasAttribute("data-bjplay")) return playItem(it, t, false);
      if (t.dataset.bjpick && !s.done) { s.ans = +t.dataset.bjpick; s.done = true; s.ok = isRight(it, s.ans); if (s.ok) { score++; addXP(3); } render(); $("#bjNext")?.focus(); }
    };
  };
  render();
}

/* ---------- thi thử ---------- */
let RUN = null, timer = null;
const MOCKS = {
  full: { name: "BJT 模擬テスト（全3部）", vi: "Đề đầy đủ 3 phần (rút gọn)", build: () => [
    { name: "第1部　聴解テスト", min: 20, once: true, items: [...sample(bank("L1"), 3), ...sample(bank("L2"), 6), ...sample(bank("L3"), 4)] },
    { name: "第2部　聴読解テスト", min: 20, once: true, items: [...sample(bank("R1"), 3), ...sample(bank("R2"), 5), ...sample(bank("R3"), 3)] },
    { name: "第3部　読解テスト", min: 25, items: [...sample([...bank("D1"), ...bank("KG")], 6), ...sample(bank("D2"), 5), ...pickPassages(3)] }] },
  listen: { name: "第1部＋第2部（聴解・聴読解）", vi: "Chỉ phần nghe", build: () => MOCKS.full.build().slice(0, 2) },
  read: { name: "第3部（読解）", vi: "Chỉ phần đọc", build: () => MOCKS.full.build().slice(2) }
};
const levelOf = (sc) => D.levelBands.find(([min]) => sc >= min)[1];
function startMock(key) {
  const M = MOCKS[key]; const sections = M.build().map((s) => ({ ...s, ans: s.items.map(() => null), flag: s.items.map(() => false), played: {} }));
  RUN = { key, title: M.name, sections, sec: 0, cur: 0, endAt: Date.now() + sections[0].min * 60e3 };
  A.go("#/bjt/run");
}
function runScreen() {
  if (!RUN) return A.go("#/bjt/mock");
  const S = RUN.sections[RUN.sec];
  const body = S.items.map((it, k) => { const prev = S.items[k - 1], same = it.passage && prev && prev.passage === it.passage;
    return `<div class="exam-q ${S.flag[k] ? "flagged" : ""}" id="bq${k}" data-k="${k}">${qBody(same ? { ...it, passage: null } : it, k, S.items.length, { played: S.once && S.played[k], once: S.once })}
    <div class="row-between"><span></span><button class="chip flag-chip ${S.flag[k] ? "flag-on" : ""}" data-bjflag>🚩 ${S.flag[k] ? "Bỏ đánh dấu" : "Xem lại"}</button></div>${choicesHTML(it, S.ans[k], false, false)}</div>`; }).join("");
  main(`<div class="exam-top"><div><b>${esc(RUN.title)}</b><small>${esc(S.name)} · Phần ${RUN.sec + 1}/${RUN.sections.length}</small></div><div class="timer" id="bjTimer">⏱ ${fmtTime(RUN.endAt - Date.now())}</div></div>
  <details class="marksheet" ${innerWidth > 700 ? "open" : ""}><summary>解答用紙 · Bảng trả lời (<span id="bjCount">${S.ans.filter((x) => x != null).length}</span>/${S.items.length}) · bấm số để đến câu</summary>
   <div class="exam-nav">${S.items.map((x, k) => `<button class="chip ${S.ans[k] != null ? "answered" : ""} ${S.flag[k] ? "flagged" : ""}" data-bjgo="${k}">${k + 1}</button>`).join("")}</div></details>
  <article class="exam-question exam-mondai">${body}</article>
  <div class="exam-actions"><button class="primary-btn" data-bjend>${RUN.sec < RUN.sections.length - 1 ? "Nộp phần này & sang phần tiếp" : "Nộp bài & chấm điểm"}</button></div><div id="bjConfirm"></div>`);
  window.scrollTo(0, 0);
  $("#main").onclick = (e) => {
    const t = e.target.closest("button"); if (!t || !RUN) return;
    const S = RUN.sections[RUN.sec], box = t.closest("[data-k]"), k = box ? +box.dataset.k : -1, it = S.items[k];
    if (t.hasAttribute("data-bjplay")) { if (S.once && S.played[k]) return; tts.stop(); S.played[k] = true; playItem(it, t, S.once); return; }
    if (t.dataset.bjpick) { S.ans[k] = +t.dataset.bjpick; box.querySelectorAll(".exam-choice").forEach((b) => b.classList.toggle("selected", b === t)); $(`[data-bjgo="${k}"]`)?.classList.add("answered"); $("#bjCount").textContent = S.ans.filter((x) => x != null).length; return; }
    if (t.dataset.bjgo) { $("#bq" + t.dataset.bjgo)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.hasAttribute("data-bjflag")) { const on = S.flag[k] = !S.flag[k]; t.classList.toggle("flag-on", on); t.textContent = "🚩 " + (on ? "Bỏ đánh dấu" : "Xem lại"); box.classList.toggle("flagged", on); $(`[data-bjgo="${k}"]`)?.classList.toggle("flagged", on); return; }
    if (t.hasAttribute("data-bjend")) { const left = S.ans.filter((x) => x == null).length; $("#bjConfirm").innerHTML = `<article class="content-card warn"><p>${left ? `Còn <b>${left}</b> câu chưa trả lời. ` : ""}${RUN.sec < RUN.sections.length - 1 ? "Sang phần tiếp thì không quay lại phần này được." : "Nộp bài và xem kết quả?"}</p><div class="inline-actions left"><button class="primary-btn" data-bjok>Xác nhận</button><button class="secondary-btn" data-bjno>Tiếp tục làm</button></div></article>`; $("#bjConfirm").scrollIntoView({ block: "center" }); return; }
    if (t.hasAttribute("data-bjok")) return nextSec();
    if (t.hasAttribute("data-bjno")) { $("#bjConfirm").innerHTML = ""; }
  };
  clearInterval(timer);
  timer = setInterval(() => { const el = $("#bjTimer"); if (!el || !RUN) return clearInterval(timer); const left = RUN.endAt - Date.now(); el.textContent = "⏱ " + fmtTime(left); el.classList.toggle("low", left < 60e3); if (left <= 0) { clearInterval(timer); toast("Hết giờ phần này!"); nextSec(); } }, 500);
}
function nextSec() {
  tts.stop();
  if (RUN.sec < RUN.sections.length - 1) { RUN.sec++; RUN.cur = 0; RUN.endAt = Date.now() + RUN.sections[RUN.sec].min * 60e3; runScreen(); return; }
  clearInterval(timer); const run = RUN; RUN = null; $("#main").onclick = null;
  let tc = 0, tt = 0;
  const rows = run.sections.map((S) => { const c = S.items.filter((it, k) => isRight(it, S.ans[k])).length; tc += c; tt += S.items.length; return { name: S.name, c, t: S.items.length }; });
  const full = run.sections.length === 3, score = Math.round(tc / Math.max(1, tt) * 800), lv = levelOf(score);
  const lvInfo = D.levels.find((x) => x[0] === lv);
  A.P.examHistory.push({ title: "BJT · " + run.title, level: "BJT", score: tc, total: tt, date: new Date().toLocaleString("vi-VN") }); A.P.examHistory = A.P.examHistory.slice(-50);
  BJ().hist.push({ key: run.key, title: run.title, score, lv, c: tc, t: tt, date: today() }); BJ().hist = BJ().hist.slice(-30);
  addXP(tc * 3); save();
  history.replaceState(null, "", "#/bjt/result");
  main(`${pageHead("RESULT", "Kết quả: " + esc(run.title), "")}
  <article class="study-card center score-report"><span class="eyebrow">Điểm ước tính theo thang BJT</span>
  <div class="score-big">${score}<small>/800</small></div><p class="bjt-lv"><b>${esc(lv)}</b> · ${esc(lvInfo[1])} điểm</p><p>${esc(lvInfo[2])}</p>
  <table class="score-table"><thead><tr><th>Phần</th><th>Đúng</th><th>Tỷ lệ</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.c}/${r.t}</td><td><b>${Math.round(r.c / r.t * 100)}%</b></td></tr>`).join("")}</tbody></table>
  <p class="tiny muted">${full ? "" : "Bạn chỉ làm một phần đề — điểm này được quy từ phần đó, chỉ mang tính tham khảo. "}BJT thật dùng lý thuyết ứng đáp câu hỏi (IRT) để tính điểm; ở đây quy tuyến tính theo tỷ lệ câu đúng để bạn theo dõi tiến bộ.</p>
  <div class="inline-actions"><a class="primary-btn" href="#/bjt/mock">Về trang thi thử</a><button class="secondary-btn" id="bjWrong">Chỉ hiện câu sai</button></div></article>
  <h2>Xem lại & giải thích</h2><div id="bjReview">${run.sections.map((S) => `<h3>${esc(S.name)}</h3>${S.items.map((it, k) => reviewCard(it, S.ans[k], k)).join("")}`).join("")}</div>`);
  $("#bjWrong").onclick = (e) => { const on = e.target.classList.toggle("active"); $$("#bjReview .review.ok").forEach((el) => { el.hidden = on; }); e.target.textContent = on ? "Hiện tất cả câu" : "Chỉ hiện câu sai"; };
}
window.NP_BJT_LEAVE = (v, args) => { if (!(v === "bjt" && args[0] === "run")) { clearInterval(timer); } };

/* ---------- các trang ---------- */
const TABS = [["", "Tổng quan"], ["keigo", "Kính ngữ"], ["words", "Từ vựng & mẫu câu"], ["mail", "Email & văn hóa"], ["practice", "Luyện theo dạng"], ["mock", "Thi thử"]];
const head = (cur, lead) => `${pageHead("BJT · ビジネス日本語能力テスト", "Tiếng Nhật thương mại & BJT", lead || "Tiếng Nhật để đi làm: kính ngữ, từ vựng – mẫu câu công sở, email, văn hóa công ty Nhật và luyện thi BJT theo từng dạng câu, có thi thử tính điểm 0–800.")}
  <nav class="toolbar g-modes">${TABS.map(([k, n]) => `<a class="chip ${k === cur ? "active" : ""}" href="#/bjt${k ? "/" + k : ""}">${n}</a>`).join("")}</nav>`;
const card = (h, body, cls = "") => `<article class="content-card ${cls}">${h ? `<h2>${h}</h2>` : ""}${body}</article>`;
const jp = (s) => `<span class="jp-inline">${esc(s)}</span>`;

function pageAbout() {
  const last = BJ().hist[BJ().hist.length - 1];
  main(`${head("")}
  <section class="eju-facts">${D.facts.map(([h, b]) => `<article class="content-card"><h3>${esc(h)}</h3><p>${b}</p></article>`).join("")}</section>
  ${card("Cấu trúc đề thi", `<div class="table-wrap"><table class="score-table eju-subj"><thead><tr><th>Phần</th><th>Dạng câu hỏi</th><th>Thời gian</th></tr></thead><tbody>${D.parts.map(([n, vi, m, subs]) => `<tr><td><b>${jp(n)}</b><br>${esc(vi)}</td><td>${subs.map(([s, d, k]) => `<div>${jp(s)} <small class="muted">· ${esc(d)} (~${k} câu)</small></div>`).join("")}</td><td>${esc(m)}</td></tr>`).join("")}</tbody></table></div><p class="tiny muted">Tổng 80 câu, khoảng 2 tiếng (kể cả hướng dẫn). Đã đối chiếu trang chính thức ngày ${esc(D.checked)}. Ở đề thật, 場面把握・発言聴解・状況把握 dùng <b>ảnh chụp</b>; trên Nihongo Pro ảnh được thay bằng hình minh họa + mô tả ngắn.</p>`)}
  ${card("Thang điểm & cấp độ J5 → J1+", `<div class="table-wrap"><table class="score-table"><thead><tr><th>Cấp</th><th>Điểm</th><th>Mô tả (tóm tắt)</th></tr></thead><tbody>${D.levels.map(([l, s, d]) => `<tr><td><b>${l}</b></td><td>${s}</td><td>${esc(d)}</td></tr>`).join("")}</tbody></table></div>${last ? `<p>Lần thi thử gần nhất của bạn: <b>${last.score}/800 · ${esc(last.lv)}</b> (${esc(last.date)})</p>` : ""}`)}
  ${card("Lộ trình gợi ý", `<ol class="notes">
    <li><b>Nền tảng (N3 → N2):</b> chắc thể lịch sự, động từ thể て/た, mẫu 〜ていただけますか, 〜てもよろしいでしょうか.</li>
    <li><b>Kính ngữ:</b> học bảng động từ đặc biệt ở tab <a href="#/bjt/keigo">Kính ngữ</a>, luyện đến khi đúng ≥ 90%; nắm chắc quy tắc 内・外.</li>
    <li><b>Từ vựng & mẫu câu công sở:</b> điện thoại, họp, tiếp khách, lời đệm クッション言葉.</li>
    <li><b>Email & văn hóa:</b> bố cục email, 報連相, danh thiếp, chỗ ngồi, cách từ chối.</li>
    <li><b>Luyện theo dạng:</b> làm từng dạng câu của 3 phần, đọc giải thích câu sai.</li>
    <li><b>Thi thử:</b> làm đề tính giờ, phần nghe chỉ phát một lần; theo dõi điểm ước tính và cấp J.</li></ol>`)}
  ${card("Nguồn chính thức", `<ul class="notes">${D.links.map(([n, u]) => `<li><a target="_blank" rel="noopener" href="${u}">${esc(n)} ↗</a></li>`).join("")}</ul><p class="tiny muted">Thông tin đã đối chiếu ngày ${esc(D.checked)}; lệ phí, nơi thi và điều kiện visa có thể thay đổi — hãy xem trang chính thức trước khi đăng ký.</p>`)}
  <div class="inline-actions"><a class="primary-btn" href="#/bjt/keigo">Bắt đầu với kính ngữ →</a><a class="secondary-btn" href="#/bjt/mock">Làm thử đề BJT</a></div>`);
}

function keigoDrill(mode) {
  const V = D.keigoVerbs, col = mode === "kenjo" ? 2 : 1, ok = V.filter((v) => v[col] !== "—");
  const items = sample(ok, Math.min(12, ok.length)).map((v) => {
    const right = v[col].split("／")[0];
    const pool = [...new Set(V.flatMap((x) => [x[1], x[2]].filter((y) => y !== "—" && y !== v[col]).map((y) => y.split("／")[0])))].filter((y) => !v[1].includes(y) && !v[2].includes(y));
    const wrongOther = v[col === 1 ? 2 : 1] !== "—" ? v[col === 1 ? 2 : 1].split("／")[0] : null;
    const c = [right, ...(wrongOther ? [wrongOther] : []), ...A.distract.pickSimilar(right, pool.filter((x) => x !== wrongOther), wrongOther ? 2 : 3)];
    return norm({ q: `「${v[0]}」（${v[3]}）の${col === 1 ? "尊敬語" : "謙譲語"}は？`, c, a: 0, ex: `${v[0]}: 尊敬語 ${v[1]} ／ 謙譲語 ${v[2]}` }, { type: "D1" });
  });
  practice({ title: `Kính ngữ · ${mode === "kenjo" ? "謙譲語 (khiêm nhường)" : "尊敬語 (tôn kính)"}`, back: "#/bjt/keigo", items, tag: "BJT-keigo-" + mode });
}
function pageKeigo() {
  main(`${head("keigo", "敬語 là phần quan trọng nhất của BJT: biết ai là người được nâng lên, ai là “bên mình”, và chọn đúng dạng.")}
  <section class="eju-facts">${D.keigoIntro.map(([h, b]) => `<article class="content-card"><h3>${esc(h)}</h3><p>${b}</p></article>`).join("")}</section>
  ${card("Bảng động từ kính ngữ đặc biệt", `<input class="filter-input" id="kgFilter" type="search" placeholder="Lọc… (行く, いらっしゃる, đi…)"><div class="table-wrap"><table class="vocab-table" id="kgTable"><thead><tr><th>Thể thường</th><th>尊敬語 (tôn kính — người khác)</th><th>謙譲語 (khiêm nhường — mình)</th><th>Nghĩa</th></tr></thead><tbody>${D.keigoVerbs.map(([p, s, k, m]) => `<tr><td class="jp-cell">${esc(p)}</td><td>${jp(s)} ${s !== "—" ? speakBtn(s.split("／")[0]) : ""}</td><td>${jp(k)} ${k !== "—" ? speakBtn(k.split("／")[0]) : ""}</td><td>${esc(m)}</td></tr>`).join("")}</tbody></table></div>
   <p class="tiny muted">Động từ khác: 尊敬語 = お＋Vます＋になる (お待ちになる) / V(ら)れる; 謙譲語 = お＋Vます＋する (お持ちする), ご＋N＋する (ご連絡する).</p>`)}
  ${card("Luyện tập", `<div class="quick-grid">
    <a class="quick-card" href="#/bjt/kdrill/sonkei"><b>Tìm 尊敬語</b><small>Cho động từ thường → chọn dạng tôn kính (12 câu)</small></a>
    <a class="quick-card" href="#/bjt/kdrill/kenjo"><b>Tìm 謙譲語</b><small>Cho động từ thường → chọn dạng khiêm nhường (12 câu)</small></a>
    <a class="quick-card" href="#/bjt/kdrill/use"><b>Kính ngữ trong câu</b><small>${D.keigoQs.length} câu tình huống: 内・外, kính ngữ chồng, バイト敬語</small></a></div>`)}`);
  $("#kgFilter").addEventListener("input", (ev) => { const q = A.fold(ev.target.value.trim()); $$("#kgTable tbody tr").forEach((tr) => { tr.hidden = q && !A.fold(tr.textContent).includes(q); }); });
}

function vocabQuiz(cat, mode) {
  const L = D.vocab, src = cat ? L.filter((x) => x[3] === cat) : L;
  const items = sample(src, Math.min(10, src.length)).map(([w, r, m]) => {
    const X = A.distract;
    if (mode === "jp") return norm({ q: `「${m}」は日本語で？`, c: [w, ...X.pickSimilar(w, L.filter((x) => x[0] !== w), 3, { key: (x) => x[0], bad: (x) => X.sameMean(x[2], m) })], a: 0, ex: `${w}（${r}）: ${m}` }, { type: "D1" });
    if (mode === "read") { const f = X.fakeReadings(w, r, 3); if (f.length < 3) f.push(...X.pickSimilar(r, L.map((x) => x[1]), 3 - f.length, { bad: (x) => f.includes(x) })); return norm({ q: `「${w}」の読み方は？`, c: [r, ...f], a: 0, ex: `${w}（${r}）: ${m}` }, { type: "D1" }); }
    return norm({ q: `「${w}」の意味は？`, c: [m, ...X.pickSimilar(m, L.filter((x) => x[0] !== w).map((x) => x[2]), 3)], a: 0, ex: `${w}（${r}）: ${m}` }, { type: "D1" });
  });
  practice({ title: "Từ vựng công sở" + (cat ? " · " + cat : ""), back: "#/bjt/words", items, tag: "BJT-vocab" });
}
function pageWords() {
  const cats = [...new Set(D.vocab.map((x) => x[3]))];
  main(`${head("words", "Từ vựng hay gặp trong công ty và trong đề BJT, cùng mẫu câu theo tình huống. Bấm 🔊 để nghe giọng đọc.")}
  ${card(`Từ vựng công sở · ${D.vocab.length} từ`, `<div class="inline-actions left"><a class="primary-btn" href="#/bjt/vquiz/all/vi">Luyện: Nhật → Việt</a><a class="secondary-btn" href="#/bjt/vquiz/all/jp">Việt → Nhật</a><a class="secondary-btn" href="#/bjt/vquiz/all/read">Cách đọc</a></div>
   <div class="toolbar">${cats.map((c, i) => `<a class="chip" href="#/bjt/vquiz/${i}/vi">${esc(c)}</a>`).join("")}</div>
   <input class="filter-input" id="bvFilter" type="search" placeholder="Lọc… (kanji, cách đọc, nghĩa)">
   <div class="table-wrap"><table class="vocab-table" id="bvTable"><tbody>${D.vocab.map(([w, r, m, c]) => `<tr><td class="jp-cell">${esc(w)}</td><td class="read-cell"><span class="rd">${esc(r)}</span></td><td>${esc(m)}<br><small class="muted">${esc(c)}</small></td><td>${speakBtn(r)}</td></tr>`).join("")}</tbody></table></div>`)}
  <h2>Mẫu câu theo tình huống</h2>
  ${Object.entries(D.phrases).map(([h, list]) => card(esc(h), `<div class="bjt-phrases">${list.map(([j, v, n]) => `<div class="bjt-phrase"><div>${jp(j)} ${speakBtn(j)}</div><div>${esc(v)}${n ? ` <small class="muted">— ${esc(n)}</small>` : ""}</div></div>`).join("")}</div>`)).join("")}`);
  $("#bvFilter").addEventListener("input", (ev) => { const q = A.fold(ev.target.value.trim()); $$("#bvTable tr").forEach((tr) => { tr.hidden = q && !A.fold(tr.textContent).includes(q); }); });
}

function pageMail() {
  main(`${head("mail", "Bố cục email công việc, mẫu email hay dùng và những quy tắc văn hóa công sở Nhật thường xuất hiện trong BJT.")}
  ${card("Bố cục một email công việc", `<ol class="notes"><li><b>件名</b> — tiêu đề cụ thể: 【ご依頼】【御礼】【お詫び】+ nội dung.</li><li><b>宛名</b> — tên công ty, bộ phận, người nhận + 様 (nhiều người: 各位).</li><li><b>あいさつ</b> — いつもお世話になっております (đối tác) / お疲れ様です (nội bộ) / 突然のご連絡失礼いたします (lần đầu).</li><li><b>名乗り</b> — 株式会社○○の△△でございます.</li><li><b>本文</b> — kết luận/yêu cầu trước, chi tiết sau, ngày giờ cụ thể.</li><li><b>結び</b> — よろしくお願いいたします / 取り急ぎ〜まで.</li><li><b>署名</b> — chữ ký: công ty, bộ phận, tên, số điện thoại.</li></ol>`)}
  ${D.emails.map((m) => card(esc(m.title), `<p><b>件名：</b>${jp(m.subj)}</p><pre class="bjt-mailpre">${esc(m.body)}</pre><p class="tiny">${esc(m.vi)}</p><button class="secondary-btn" data-bjcopy="${esc(m.subj + "\n\n" + m.body)}">📋 Sao chép mẫu</button>`)).join("")}
  <h2>Văn hóa công sở Nhật</h2>
  <section class="eju-facts">${D.culture.map(([h, b]) => `<article class="content-card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join("")}</section>`);
  $("#main").onclick = (e) => { const b = e.target.closest("[data-bjcopy]"); if (!b) return; navigator.clipboard?.writeText(b.dataset.bjcopy).then(() => toast("Đã sao chép."), () => toast("Không sao chép được.")); };
}

function pagePractice() {
  const parts = ["第1部", "第2部", "第3部"], vi = { "第1部": "聴解テスト · Nghe", "第2部": "聴読解テスト · Nghe + đọc tài liệu", "第3部": "読解テスト · Đọc" };
  main(`${head("practice", "Luyện riêng từng dạng câu, có giải thích ngay sau mỗi câu. Phần nghe có thể bật hiện chữ khi mới luyện.")}
  ${parts.map((p) => card(`${p}　${esc(vi[p])}`, `<div class="quick-grid">${Object.entries(TYPES).filter(([, t]) => t[0] === p).map(([k, t]) => `<a class="quick-card" href="#/bjt/drill/${k}"><b>${jp(t[1])}</b><small>${esc(t[2])} · ${bank(k).length} câu</small></a>`).join("")}</div>`)).join("")}
  <p class="tiny muted">Câu hỏi do Nihongo Pro tự biên soạn theo dạng đề BJT, không phải đề thật.</p>`);
}

function pageMock() {
  const h = BJ().hist;
  main(`${head("mock", "Thi thử có tính giờ, bảng trả lời, đánh dấu câu; phần nghe chỉ phát một lần. Chấm và quy ra điểm ước tính 0–800 kèm cấp J.")}
  ${RUN ? `<article class="content-card warn"><b>Bạn đang làm dở: ${esc(RUN.title)}</b><div class="inline-actions left"><a class="primary-btn" href="#/bjt/run">Tiếp tục</a><button class="secondary-btn" id="bjAbandon">Hủy bài</button></div></article>` : ""}
  <section class="eju-mocks">${Object.entries(MOCKS).map(([k, M]) => { const secs = M.build(), n = secs.reduce((a, s) => a + s.items.length, 0), min = secs.reduce((a, s) => a + s.min, 0); return `<article class="content-card ${k === "full" ? "eju-rec" : ""}"><div class="row-between"><b>${esc(M.name)}</b><span class="badge">${n} câu · ${min} phút</span></div><p class="muted">${esc(M.vi)} — ${secs.map((s) => esc(s.name)).join(" → ")}</p><button class="primary-btn" data-bjmock="${k}">Bắt đầu →</button></article>`; }).join("")}</section>
  ${card("Lịch sử thi thử BJT", h.length ? h.slice().reverse().map((x) => `<div class="hist-row"><span>${esc(x.title)}</span><b>${x.score}/800 · ${esc(x.lv)}</b><small>${esc(x.date)}</small></div>`).join("") : `<p class="muted">Chưa có bài thi nào.</p>`)}
  <p class="tiny muted">Đề thi thử được rút ngẫu nhiên từ ngân hàng câu tự biên soạn, ngắn hơn đề thật (80 câu: nghe ~45 phút, nghe-đọc ~30 phút, đọc 30 phút); điểm chỉ mang tính ước lượng. Muốn thử giao diện máy thi thật, dùng “テスト体験コーナー (CBT)” trên trang chính thức.</p>`);
  $("#bjAbandon")?.addEventListener("click", () => { RUN = null; pageMock(); });
  $("#main").onclick = (ev) => { const b = ev.target.closest("[data-bjmock]"); if (!b) return; if (RUN && !confirm("Bỏ bài đang làm dở để bắt đầu bài mới?")) return; startMock(b.dataset.bjmock); };
}

views.bjt = (sub, a, b) => {
  const m = $("#main"); if (m) { m.onclick = null; m.onchange = null; }
  if (!sub) return pageAbout();
  if (sub === "keigo") return pageKeigo();
  if (sub === "kdrill") {
    if (a === "use") return practice({ title: "Kính ngữ trong câu", back: "#/bjt/keigo", items: sample(bank("KG"), Math.min(12, D.keigoQs.length)), tag: "BJT-keigo-use" });
    return keigoDrill(a === "kenjo" ? "kenjo" : "sonkei");
  }
  if (sub === "words") return pageWords();
  if (sub === "vquiz") { const cats = [...new Set(D.vocab.map((x) => x[3]))]; return vocabQuiz(a === "all" ? null : cats[+a], ["jp", "read"].includes(b) ? b : "vi"); }
  if (sub === "mail") return pageMail();
  if (sub === "practice") return pagePractice();
  if (sub === "drill" && TYPES[a]) {
    const items = a === "D3" ? pickPassages(4) : sample(bank(a), Math.min(10, bank(a).length));
    return practice({ title: `BJT · ${TYPES[a][1]}`, back: "#/bjt/practice", items, tag: "BJT-" + a });
  }
  if (sub === "mock" || sub === "result") return pageMock();
  if (sub === "run") return runScreen();
  pageAbout();
};
if (location.hash.startsWith("#/bjt")) A.router();
})();
