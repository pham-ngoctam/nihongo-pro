/* Nihongo Pro — mục Luyện thi EJU (日本留学試験): tổng quan, lộ trình, tiếng Nhật, 記述, môn chuyên, thuật ngữ, thi thử. */
(function () {
"use strict";
const A = window.NP_API, D = window.NP_EJU;
if (!A || !D) return;
const { $, $$, esc, store, toast, tts, views, main, pageHead, addXP, save, shuffle, sample, today, fmtTime } = A;
const EJ = () => { const p = A.P; if (!p.eju) p.eju = {}; const e = p.eju; e.done ||= {}; e.essays ||= []; e.hist ||= []; return e; };
const txt = (s) => esc(s).replace(/\n/g, "<br>");
const BLANK = /［([A-Z])］/g;
const SETS = { read: "読解", chodoku: "聴読解", chokai: "聴解", math1: D.subj.math1.name, math2: D.subj.math2.name, phys: "物理", chem: "化学", bio: "生物", sogo: "総合科目" };
const SUBJ_KEYS = ["math1", "math2", "phys", "chem", "bio", "sogo"];
const DIGITS = ["-", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/* ---------- chuẩn hóa câu hỏi ---------- */
function norm(raw, extra = {}) {
  const it = { ...raw, ...extra };
  if (raw.t === "fill") { it.kind = "fill"; it.letters = [...raw.q.matchAll(BLANK)].map((m) => m[1]); }
  else { it.kind = "mc"; const idx = raw.c.map((_, i) => i); it.order = raw.c.every((x) => /^[①-⑨]$/.test(x)) ? idx.sort((x, y) => raw.c[x].localeCompare(raw.c[y])) : shuffle(idx); } // lựa chọn ①②③④ trỏ vào tài liệu: giữ thứ tự
  it.audio = !!(raw.lines && !raw.fig); // 聴解: lựa chọn chỉ được đọc
  return it;
}
function bank(set, topic) {
  if (set === "read") return D.ja.read.flatMap((r) => r.qs.map((q) => norm(q, { passage: r.p, set })));
  if (set === "chodoku" || set === "chokai") return D.ja[set].map((q) => norm(q, { set }));
  const S = D.subj[set]; if (!S) return [];
  return S.qs.filter((q) => !topic || q.tp === topic).map((q) => norm(q, { set, subjName: S.name }));
}
const isRight = (it, ans) => it.kind === "fill" ? !!ans && it.letters.every((L, i) => ans[L] === it.ans[i]) : ans === it.a;

/* ---------- hiển thị ---------- */
function figHTML(f) {
  if (!f) return "";
  if (f.type === "bar") { const mx = Math.max(...f.items.map((x) => x[1])); return `<figure class="eju-fig"><figcaption>${esc(f.title)}</figcaption>${f.items.map(([l, v]) => `<div class="eju-bar"><span>${esc(l)}</span><i style="width:${(v / mx * 100).toFixed(1)}%"></i><b>${v}${esc(f.unit || "")}</b></div>`).join("")}</figure>`; }
  if (f.type === "table") return `<figure class="eju-fig"><figcaption>${esc(f.title)}</figcaption><div class="table-wrap"><table class="score-table"><thead><tr>${f.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${f.rows.map((r) => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></figure>`;
  return `<figure class="eju-fig"><figcaption>${esc(f.title)}</figcaption><ul>${f.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></figure>`;
}
const fillQ = (it, vals, check) => esc(it.q).replace(BLANK, (_, L) => { const v = vals && vals[L]; const k = it.letters.indexOf(L); const cls = check ? (v === it.ans[k] ? "ok" : "ng") : v != null ? "set" : ""; return `<span class="eju-box ${cls}">${v != null ? esc(v) : L}</span>`; });
function choicesHTML(it, ans, show, reveal) {
  if (it.kind === "fill") return `<div class="eju-fill">${it.letters.map((L) => `<div class="eju-fillrow"><b>${L}</b>${DIGITS.map((d) => `<button class="eju-d ${ans && ans[L] === d ? "on" : ""}" data-ejfill="${L}:${d}" ${reveal ? "disabled" : ""}>${d === "-" ? "−" : d}</button>`).join("")}</div>`).join("")}</div>`;
  return `<div class="exam-choices ${it.audio && !show ? "audio-only" : ""}">${it.order.map((ci, k) => `<button class="exam-choice ${ans === ci ? "selected" : ""} ${reveal ? (ci === it.a ? "correct" : ci === ans ? "wrong" : "") : ""}" data-ejpick="${ci}" ${reveal ? "disabled" : ""}><span class="num">${k + 1}</span>${it.audio && !show ? "" : esc(it.c[ci])}</button>`).join("")}</div>`;
}
const scriptHTML = (it) => it.lines ? `<div class="script">${it.lines.map(([w, t]) => `<p><b>${esc(w === "ナ" ? "" : w + "：")}</b>${esc(t)}</p>`).join("")}</div>` : "";
function playItem(it, btn, once) {
  const seq = A.tts.listenSeq(it.lines, it.q);
  if (it.audio) it.order.forEach((ci, n) => seq.push(["ナ", `${n + 1}、${it.c[ci]}`]));
  if (btn) { btn.textContent = "Đang phát…"; btn.disabled = true; }
  tts.dialogue(seq, () => { if (btn) { btn.textContent = once ? "Đã phát" : "▶ Nghe lại"; btn.disabled = !!once; } });
}
function qBody(it, i, n, opt) {
  const head = it.set ? `<span class="badge">${esc(it.subjName || SETS[it.set] || "")}</span>` : "";
  return `${it.passage ? `<div class="exam-passage">${txt(it.passage)}</div>` : ""}${figHTML(it.fig)}
  ${it.lines ? `<div class="listening-panel"><div class="inline-actions left"><button class="primary-btn" data-ejplay ${opt.played ? "disabled" : ""}>${opt.played ? "Đã phát" : "▶ Phát âm thanh"}</button>${opt.once ? "" : `<button class="secondary-btn" data-stop>⏹ Dừng</button>`}</div><small class="muted">${opt.once ? "Như thi thật: chỉ được nghe <b>một lần</b>. " : ""}${it.audio ? "聴解: các lựa chọn chỉ được đọc, không in trên đề." : "聴読解: nhìn tài liệu trên đề trong khi nghe."}</small></div>` : ""}
  <div class="q-number"><span class="qn">${i + 1}</span> <small class="muted">/ ${n}</small> ${head}</div>
  <p class="exam-prompt">${it.kind === "fill" ? fillQ(it, opt.ans, opt.reveal) : (it.lines && it.audio && !opt.show ? "（Câu hỏi và lựa chọn được đọc trong bài nghe）" : txt(it.q))}</p>`;
}

/* ---------- luyện tập: phản hồi ngay ---------- */
function practice({ title, back, items, tag }) {
  let i = 0, score = 0; const st = items.map(() => ({ ans: null, done: false, ok: false }));
  let showText = store.get("nihongoPro.ejuShowText", false);
  const render = () => {
    if (i >= items.length) {
      const pct = Math.round(score / items.length * 100);
      A.P.quizHistory.push({ tag, score, total: items.length, date: today() }); A.P.quizHistory = A.P.quizHistory.slice(-50); save();
      main(`<a class="text-btn" href="${back}">← Quay lại</a>${pageHead("RESULT", esc(title), "")}<article class="study-card center"><div class="score-big">${score}/${items.length}</div><p>${pct >= 80 ? "Rất tốt! 🎉" : pct >= 60 ? "Khá tốt 👍 — xem lại câu sai bên dưới." : "Cần ôn thêm 💪 — đọc kỹ giải thích."}</p>
      <div class="inline-actions"><button class="primary-btn" id="ejAgain">Lượt mới</button><a class="secondary-btn" href="${back}">Quay lại</a></div></article>
      <h2>Xem lại</h2>${items.map((it, k) => reviewCard(it, st[k].ans, k)).join("")}`);
      $("#ejAgain").onclick = () => A.router();
      return;
    }
    const it = items[i], s = st[i];
    main(`<a class="text-btn" href="${back}">← Thoát</a>${pageHead(`CÂU ${i + 1}/${items.length}`, esc(title), "")}
    <div class="progress-track"><div class="progress-fill" style="width:${i / items.length * 100}%"></div></div>
    <article class="exam-question" id="ejQ">${qBody(it, i, items.length, { ans: s.ans, reveal: s.done, show: showText || s.done })}
    ${it.audio && !s.done ? `<label class="switch tiny"><input type="checkbox" id="ejShow" ${showText ? "checked" : ""}> Hiện câu hỏi & lựa chọn bằng chữ (dễ hơn đề thật)</label>` : ""}
    ${choicesHTML(it, s.ans, showText || s.done, s.done)}
    ${it.kind === "fill" && !s.done ? `<button class="primary-btn" id="ejCheck">Kiểm tra</button>` : ""}
    <div class="explain" ${s.done ? "" : "hidden"}>${s.done ? feedback(it, s) : ""}</div>
    ${s.done ? `<button class="primary-btn full" id="ejNext">${i + 1 < items.length ? "Câu tiếp →" : "Xem kết quả"}</button>` : ""}</article>`);
    const box = $("#ejQ");
    $("#ejShow")?.addEventListener("change", (e) => { showText = e.target.checked; store.set("nihongoPro.ejuShowText", showText); render(); });
    $("#ejNext")?.addEventListener("click", () => { tts.stop(); i++; render(); });
    $("#ejCheck")?.addEventListener("click", () => { if (!s.ans || it.letters.some((L) => s.ans[L] == null)) return toast("Hãy điền đủ các ô."); grade(); });
    const grade = () => { s.done = true; s.ok = isRight(it, s.ans); if (s.ok) { score++; addXP(3); } render(); $("#ejNext")?.focus(); };
    box.onclick = (e) => {
      const t = e.target.closest("button"); if (!t || s.done) { if (t && t.hasAttribute("data-ejplay")) playItem(it, t, false); return; }
      if (t.hasAttribute("data-ejplay")) return playItem(it, t, false);
      if (t.dataset.ejpick) { s.ans = +t.dataset.ejpick; grade(); return; }
      if (t.dataset.ejfill) { const [L, d] = t.dataset.ejfill.split(":"); s.ans = { ...(s.ans || {}), [L]: d }; render(); }
    };
  };
  render();
}
function feedback(it, s) {
  const right = it.kind === "fill" ? `Đáp án: ${it.letters.map((L, k) => `${L} = ${it.ans[k] === "-" ? "−" : it.ans[k]}`).join(", ")}. ` : "";
  return `<b>${s.ok ? "✅ Chính xác!" : "❌ Chưa đúng."}</b> ${esc(right)}${esc(it.ex || "")}${it.lines ? scriptHTML(it) : ""}${it.audio ? `<p class="tiny muted">Lựa chọn: ${it.order.map((ci, k) => `${k + 1}. ${esc(it.c[ci])}`).join(" ／ ")}</p>` : ""}`;
}
function reviewCard(it, ans, k) {
  const ok = isRight(it, ans);
  return `<article class="exam-question review ${ok ? "ok" : "ng"}"><div class="exam-type"><b>${ok ? "✅" : "❌"} Câu ${k + 1}</b> <span class="badge">${esc(it.subjName || SETS[it.set] || "")}</span></div>
  ${it.passage ? `<details><summary>Đoạn văn</summary><div class="exam-passage">${txt(it.passage)}</div></details>` : ""}${figHTML(it.fig)}${scriptHTML(it)}
  <p class="exam-prompt">${it.kind === "fill" ? fillQ(it, ans, true) : txt(it.q)}</p>
  ${it.kind === "fill" ? `<p>Đáp án đúng: <b>${it.letters.map((L, i) => `${L}=${it.ans[i] === "-" ? "−" : it.ans[i]}`).join(" ")}</b></p>` : `<ul class="review-choices">${it.order.map((ci, n) => `<li class="${ci === it.a ? "correct" : ci === ans ? "wrong" : ""}">${n + 1}. ${esc(it.c[ci])}${ci === it.a ? " ✔" : ci === ans ? " ✘ (bạn chọn)" : ""}</li>`).join("")}</ul>`}
  ${ans == null ? `<p class="muted">Chưa trả lời.</p>` : ""}<div class="explain">💡 ${esc(it.ex || "")}</div></article>`;
}

/* ---------- thi thử: tính giờ, nộp cuối phần ---------- */
let RUN = null, timer = null;
const MOCKS = {
  ja: { name: "日本語（読解・聴読解・聴解）", vi: "Tiếng Nhật", build: () => [
    { name: "読解", vi: "Đọc hiểu", min: 35, scale: 200, items: shuffleGroups(bank("read")) },
    { name: "聴読解・聴解", vi: "Nghe – đọc & Nghe", min: 30, scale: 200, once: true, items: [...shuffle(bank("chodoku")), ...shuffle(bank("chokai"))] }] },
  math1: { name: "数学コース1", vi: "Toán Course 1", build: () => [{ name: "数学コース1", min: 60, scale: 200, items: sample(bank("math1"), 18) }] },
  math2: { name: "数学コース2", vi: "Toán Course 2", build: () => [{ name: "数学コース2", min: 60, scale: 200, items: [...sample(bank("math2"), 15), ...sample(bank("math1").filter((q) => ["sankaku", "baai", "nijii"].includes(q.tp)), 3)] }] },
  science: { name: "理科", vi: "Khoa học tự nhiên (chọn 2 môn)", pick: true, build: (subs) => [{ name: "理科（" + subs.map((s) => D.subj[s].name).join("・") + "）", min: 50, split: subs, items: subs.flatMap((s) => sample(bank(s), 13)) }] },
  sogo: { name: "総合科目", vi: "Tổng hợp", build: () => [{ name: "総合科目", min: 50, scale: 200, items: sample(bank("sogo"), 25) }] }
};
function shuffleGroups(items) { // giữ các câu cùng đoạn văn đi liền nhau
  const g = []; items.forEach((it) => { const last = g[g.length - 1]; if (last && last[0].passage === it.passage) last.push(it); else g.push([it]); });
  return shuffle(g).flat();
}
function startMock(key, subs) {
  const M = MOCKS[key]; const sections = M.build(subs).map((s) => ({ ...s, ans: s.items.map(() => null), flag: s.items.map(() => false), played: {} }));
  RUN = { key, title: "EJU 模擬試験 · " + M.name, sections, sec: 0, cur: 0, endAt: Date.now() + sections[0].min * 60e3 };
  A.go("#/eju/run");
}
function runScreen() {
  if (!RUN) return A.go("#/eju/mock");
  const S = RUN.sections[RUN.sec];
  const itemHTML = (k) => { const it = S.items[k], prev = S.items[k - 1], same = it.passage && prev && prev.passage === it.passage;
    return `<div class="exam-q ${S.flag[k] ? "flagged" : ""}" id="eq${k}" data-k="${k}">${qBody(same ? { ...it, passage: null } : it, k, S.items.length, { ans: S.ans[k], played: S.once && S.played[k], once: S.once })}
    <div class="row-between"><span></span><button class="chip flag-chip ${S.flag[k] ? "flag-on" : ""}" data-ejflag>🚩 ${S.flag[k] ? "Bỏ đánh dấu" : "Xem lại"}</button></div>${choicesHTML(S.items[k], S.ans[k], false, false)}</div>`; };
  const count = () => S.ans.filter((x) => x != null).length;
  main(`<div class="exam-top"><div><b>${esc(RUN.title)}</b><small>${esc(S.name)} · Phần ${RUN.sec + 1}/${RUN.sections.length}</small></div><div class="timer" id="ejTimer">⏱ ${fmtTime(RUN.endAt - Date.now())}</div></div>
  <details class="marksheet" ${innerWidth > 700 ? "open" : ""}><summary>解答用紙 · Bảng trả lời (<span id="ejCount">${count()}</span>/${S.items.length}) · bấm số để đến câu</summary>
   <div class="exam-nav">${S.items.map((x, k) => `<button class="chip ${S.ans[k] != null ? "answered" : ""} ${S.flag[k] ? "flagged" : ""}" data-ejgo="${k}">${k + 1}</button>`).join("")}</div></details>
  <article class="exam-question exam-mondai">${S.items.map((_, k) => itemHTML(k)).join("")}</article>
  <div class="exam-actions"><button class="primary-btn" data-ejend>${RUN.sec < RUN.sections.length - 1 ? "Nộp phần này & sang phần tiếp" : "Nộp bài & chấm điểm"}</button></div><div id="ejConfirm"></div>`);
  window.scrollTo(0, 0);
  $("#main").onclick = (e) => {
    const t = e.target.closest("button"); if (!t || !RUN) return;
    const box = t.closest("[data-k]"), k = box ? +box.dataset.k : -1, it = S.items[k];
    const mark = () => { $(`[data-ejgo="${k}"]`)?.classList.add("answered"); $("#ejCount").textContent = count(); };
    if (t.hasAttribute("data-ejplay")) { if (S.once && S.played[k]) return; tts.stop(); S.played[k] = true; playItem(it, t, S.once); return; }
    if (t.dataset.ejpick) { S.ans[k] = +t.dataset.ejpick; box.querySelectorAll(".exam-choice").forEach((b) => b.classList.toggle("selected", b === t)); mark(); return; }
    if (t.dataset.ejfill) { const [L, d] = t.dataset.ejfill.split(":"); S.ans[k] = { ...(S.ans[k] || {}), [L]: d }; box.outerHTML = itemHTML(k); mark(); return; }
    if (t.dataset.ejgo) { $("#eq" + t.dataset.ejgo)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.hasAttribute("data-ejflag")) { const on = S.flag[k] = !S.flag[k]; t.classList.toggle("flag-on", on); t.textContent = "🚩 " + (on ? "Bỏ đánh dấu" : "Xem lại"); box.classList.toggle("flagged", on); $(`[data-ejgo="${k}"]`)?.classList.toggle("flagged", on); return; }
    if (t.hasAttribute("data-ejend")) { const left = S.ans.filter((x) => x == null).length; $("#ejConfirm").innerHTML = `<article class="content-card warn"><p>${left ? `Còn <b>${left}</b> câu chưa trả lời. ` : ""}${RUN.sec < RUN.sections.length - 1 ? "Sang phần tiếp thì không quay lại phần này được." : "Nộp bài và xem kết quả?"}</p><div class="inline-actions left"><button class="primary-btn" data-ejok>Xác nhận</button><button class="secondary-btn" data-ejno>Tiếp tục làm</button></div></article>`; $("#ejConfirm").scrollIntoView({ block: "center" }); return; }
    if (t.hasAttribute("data-ejok")) return nextSec();
    if (t.hasAttribute("data-ejno")) { $("#ejConfirm").innerHTML = ""; }
  };
  clearInterval(timer);
  timer = setInterval(() => { const el = $("#ejTimer"); if (!el || !RUN) return clearInterval(timer); const left = RUN.endAt - Date.now(); el.textContent = "⏱ " + fmtTime(left); el.classList.toggle("low", left < 60e3); if (left <= 0) { clearInterval(timer); toast("Hết giờ phần này!"); nextSec(); } }, 500);
}
function nextSec() {
  tts.stop();
  if (RUN.sec < RUN.sections.length - 1) { RUN.sec++; RUN.cur = 0; RUN.endAt = Date.now() + RUN.sections[RUN.sec].min * 60e3; runScreen(); return; }
  clearInterval(timer); const run = RUN; RUN = null; $("#main").onclick = null;
  const rows = []; let tc = 0, tt = 0;
  run.sections.forEach((S) => {
    const c = (list) => list.filter(({ it, k }) => isRight(it, S.ans[k])).length;
    const all = S.items.map((it, k) => ({ it, k })); tc += c(all); tt += all.length;
    if (S.split) S.split.forEach((s) => { const l = all.filter(({ it }) => it.set === s); rows.push({ name: D.subj[s].name, c: c(l), t: l.length, max: 100 }); });
    else rows.push({ name: S.name, c: c(all), t: all.length, max: S.scale || 200 });
  });
  rows.forEach((r) => { r.score = Math.round(r.c / Math.max(1, r.t) * r.max); });
  A.P.examHistory.push({ title: run.title, level: "EJU", score: tc, total: tt, date: new Date().toLocaleString("vi-VN") }); A.P.examHistory = A.P.examHistory.slice(-50);
  EJ().hist.push({ key: run.key, title: run.title, rows: rows.map((r) => [r.name, r.score, r.max]), date: today() }); EJ().hist = EJ().hist.slice(-30);
  addXP(tc * 3); save();
  history.replaceState(null, "", "#/eju/result");
  main(`${pageHead("RESULT", "Kết quả: " + esc(run.title), "")}
  <article class="study-card center score-report"><span class="eyebrow">Điểm ước tính theo thang EJU</span>
  <table class="score-table"><thead><tr><th>Phần</th><th>Đúng</th><th>Điểm ước tính</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.c}/${r.t}</td><td><b>${r.score}</b>/${r.max}</td></tr>`).join("")}</tbody></table>
  <p class="tiny muted">EJU thật dùng điểm quy đổi (等化) giữa các kỳ và đề dài hơn; ở đây chỉ quy tuyến tính theo tỷ lệ câu đúng để bạn theo dõi tiến bộ. ${run.key === "ja" ? "Phần 記述 (0–50) luyện riêng ở mục 記述." : ""}</p>
  <div class="inline-actions"><a class="primary-btn" href="#/eju/mock">Về trang thi thử</a><button class="secondary-btn" id="ejWrong">Chỉ hiện câu sai</button></div></article>
  <h2>Xem lại & giải thích</h2><div id="ejReview">${run.sections.map((S) => `<h3>${esc(S.name)}</h3>${S.items.map((it, k) => reviewCard(it, S.ans[k], k)).join("")}`).join("")}</div>`);
  $("#ejWrong").onclick = (e) => { const on = e.target.classList.toggle("active"); $$("#ejReview .review.ok").forEach((el) => { el.hidden = on; }); e.target.textContent = on ? "Hiện tất cả câu" : "Chỉ hiện câu sai"; };
}
window.NP_EJU_LEAVE = (v, args) => { if (!(v === "eju" && args[0] === "run")) { clearInterval(timer); const m = $("#main"); if (m) { m.onclick = null; m.onchange = null; } } };

/* ---------- các trang ---------- */
const TABS = [["", "Tổng quan"], ["plan", "Lộ trình"], ["ja", "Tiếng Nhật"], ["kijutsu", "記述"], ["subjects", "Môn chuyên"], ["terms", "Thuật ngữ"], ["mock", "Thi thử"]];
const head = (cur, lead) => `${pageHead("EJU · 日本留学試験", "Luyện thi EJU", lead || "Từ chưa biết EJU là gì đến ngày thi: hiểu kỳ thi, lộ trình theo giai đoạn, chiến lược từng phần, viết 記述, thuật ngữ và luyện đề các môn — giải thích bằng tiếng Việt.")}
  <nav class="toolbar g-modes">${TABS.map(([k, n]) => `<a class="chip ${k === cur ? "active" : ""}" href="#/eju${k ? "/" + k : ""}">${n}</a>`).join("")}</nav>`;
const card = (h, body, cls = "") => `<article class="content-card ${cls}">${h ? `<h2>${h}</h2>` : ""}${body}</article>`;
const LV_MONTHS = { START: [18, 24], N5: [16, 20], N4: [13, 16], N3: [9, 12], N2: [5, 8], N1: [3, 5] };

function pageAbout() {
  const e = EJ();
  main(`${head("")}
  <section class="eju-facts">${D.facts.map(([h, b]) => `<article class="content-card"><h3>${esc(h)}</h3><p>${b}</p></article>`).join("")}</section>
  ${card("Các môn thi", `<div class="table-wrap"><table class="score-table eju-subj"><thead><tr><th>Môn</th><th>Thời gian</th><th>Thang điểm</th><th>Nội dung</th></tr></thead><tbody>${D.subjects.map(([vi, jp, m, sc, d]) => `<tr><td><b>${esc(vi)}</b><br><span class="jp-inline">${esc(jp)}</span></td><td>${m} phút</td><td>${esc(sc)}</td><td>${esc(d)}</td></tr>`).join("")}</tbody></table></div>`)}
  ${card("Bạn thuộc khối nào?", `<p>Chọn để trang gợi ý đúng môn khi luyện và thi thử (có thể đổi bất cứ lúc nào; luôn đối chiếu yêu cầu của trường bạn muốn vào).</p>
   <div class="quick-grid">${[["bun", "📚 Khối xã hội (文系)", "日本語 + 総合科目 + 数学コース1 — kinh tế, luật, văn học, quốc tế học…"], ["ri", "🔬 Khối tự nhiên (理系)", "日本語 + 理科 (2 môn) + 数学コース2 — kỹ thuật, CNTT, y dược, nông nghiệp…"]].map(([k, n, d]) => `<button class="quick-card ${e.track === k ? "active" : ""}" data-ejtrack="${k}"><b>${n}</b><small>${d}</small></button>`).join("")}</div>`)}
  ${card("Điểm mục tiêu tham khảo", `<div class="table-wrap"><table class="score-table"><tbody>${D.targets.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div><p class="tiny muted">Mức tham khảo phổ biến trong cộng đồng du học, không phải số liệu chính thức. Mỗi trường/ngành và mỗi năm khác nhau; nhiều trường còn thi riêng (小論文, 面接) và xét hồ sơ.</p>`)}
  ${card("Nguồn chính thức", `<ul class="notes">${D.links.map(([n, u]) => `<li><a target="_blank" rel="noopener" href="${u}">${esc(n)} ↗</a></li>`).join("")}</ul><p class="tiny muted">Lịch thi, hạn đăng ký, lệ phí và địa điểm (kể cả ở Việt Nam) thay đổi theo năm — hãy xem trang JASSO trước khi đăng ký.</p>`)}
  <div class="inline-actions"><a class="primary-btn" href="#/eju/plan">Xem lộ trình học →</a></div>`);
  $("#main").onclick = (ev) => { const b = ev.target.closest("[data-ejtrack]"); if (!b) return; EJ().track = b.dataset.ejtrack; save(); toast("Đã lưu khối thi."); pageAbout(); };
}

function examOptions() {
  const now = new Date(), out = [];
  for (let y = now.getFullYear(); y <= now.getFullYear() + 3; y++) [6, 11].forEach((m) => { const d = new Date(y, m - 1, 1); if (d > now) out.push(`${y}-${String(m).padStart(2, "0")}`); });
  return out.slice(0, 7);
}
function pagePlan() {
  const e = EJ(), lv = store.get("nihongoPro.level", "N5"), opts = examOptions();
  const target = e.target && opts.includes(e.target) ? e.target : "";
  const all = D.plan.flatMap((p) => p[4]), done = all.filter((t) => e.done[t[0]]).length;
  let advice = "";
  if (target) {
    const [y, m] = target.split("-").map(Number), now = new Date();
    const months = (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth());
    const [lo, hi] = LV_MONTHS[lv] || LV_MONTHS.N5;
    advice = `<p>Còn khoảng <b>${months} tháng</b> đến kỳ ${m === 6 ? "tháng 6" : "tháng 11"}/${y}. Với trình độ hiện tại <b>${lv === "START" ? "mới bắt đầu" : lv}</b> (đặt ở trang <a href="#/path">Lộ trình học</a>), thường cần khoảng <b>${lo}–${hi} tháng</b> học đều mỗi ngày 2–3 giờ để đạt mức điểm khá. ${months >= hi ? "✅ Thời gian khá thoải mái — có thể nhắm trường tốt hơn." : months >= lo ? "⚠️ Vừa đủ — cần học đều đặn mỗi ngày, không bỏ tuần nào." : "❗ Hơi gấp — cân nhắc thi kỳ sau hoặc dồn sức cho tiếng Nhật và 1 môn chuyên trước. Điểm kỳ đầu vẫn hữu ích để làm quen."}</p>`;
  }
  main(`${head("plan", "Lộ trình 6 bước từ con số 0 đến khi nộp hồ sơ. Đánh dấu ✓ việc đã làm — tiến độ được lưu theo hồ sơ người học.")}
  ${card("Kỳ thi mục tiêu", `<div class="toolbar"><select id="ejTarget"><option value="">— Chọn kỳ thi —</option>${opts.map((o) => `<option value="${o}" ${o === target ? "selected" : ""}>Tháng ${+o.slice(5)}/${o.slice(0, 4)}</option>`).join("")}</select></div>${advice || `<p class="muted">Chọn kỳ thi để xem còn bao nhiêu tháng và lời khuyên theo trình độ của bạn.</p>`}`)}
  <article class="content-card"><div class="row-between"><b>Tiến độ lộ trình</b><span>${done}/${all.length} việc</span></div><div class="progress-track"><div class="progress-fill" style="width:${done / all.length * 100}%"></div></div></article>
  ${D.plan.map(([id, name, dur, goal, tasks]) => { const d = tasks.filter((t) => e.done[t[0]]).length; return `<details class="content-card eju-phase" ${d < tasks.length && !D.plan.slice(0, D.plan.findIndex((p) => p[0] === id)).some((p) => p[4].some((t) => !e.done[t[0]])) ? "open" : ""}><summary><b>${esc(name)}</b> ${dur ? `<span class="badge">${esc(dur)}</span>` : ""} <small class="muted">${d}/${tasks.length}</small></summary>
   <p class="muted">${esc(goal)}</p>${tasks.map(([tid, t, link]) => `<label class="eju-task"><input type="checkbox" data-ejtask="${tid}" ${e.done[tid] ? "checked" : ""}><span>${esc(t)}</span>${link ? `<a href="${link}">Mở →</a>` : ""}</label>`).join("")}</details>`; }).join("")}
  ${card("Một tuần mẫu (giai đoạn Chuyên EJU, ~15–18 giờ/tuần)", `<div class="table-wrap"><table class="score-table"><tbody>
   <tr><th>Mỗi ngày</th><td>Ôn thẻ từ 15′ · Thuật ngữ môn chuyên 10′ · Nghe 15′</td></tr>
   <tr><th>Thứ 2 / 4 / 6</th><td>読解 EJU 30′ + ngữ pháp N2–N1 20′ · Toán 60′</td></tr>
   <tr><th>Thứ 3 / 5</th><td>聴読解・聴解 30′ · 理科 hoặc 総合科目 60′</td></tr>
   <tr><th>Thứ 7</th><td>Viết 1 bài 記述 (30′) + tự chấm + sửa (30′) · Ôn lỗi sai trong tuần</td></tr>
   <tr><th>Chủ nhật</th><td>Giai đoạn nước rút: 1 đề thi thử đủ môn, đúng giờ. Còn lại: nghỉ hoặc học bù.</td></tr></tbody></table></div>`)}`);
  $("#ejTarget").onchange = (ev) => { EJ().target = ev.target.value; save(); pagePlan(); };
  $("#main").onchange = (ev) => { const t = ev.target; if (t.dataset.ejtask) { EJ().done[t.dataset.ejtask] = t.checked; if (t.checked) addXP(2); save(); pagePlan(); } };
}

function pageJa() {
  main(`${head("ja", "Phần Tiếng Nhật của EJU gồm 記述, 読解, 聴読解 và 聴解. Đọc chiến lược rồi luyện từng phần — mỗi lượt có giải thích bằng tiếng Việt.")}
  <section class="quick-grid">
   <a class="quick-card" href="#/eju/practice/read"><b>📖 Luyện 読解</b><small>${bank("read").length} câu · đoạn văn học thuật, thông báo, email</small></a>
   <a class="quick-card" href="#/eju/practice/chodoku"><b>📊 Luyện 聴読解</b><small>${D.ja.chodoku.length} câu · nghe + nhìn biểu đồ, bảng</small></a>
   <a class="quick-card" href="#/eju/practice/chokai"><b>🎧 Luyện 聴解</b><small>${D.ja.chokai.length} câu · bài giảng, hội thoại ở trường</small></a>
   <a class="quick-card" href="#/eju/kijutsu"><b>✍️ Luyện 記述</b><small>Dàn ý, mẫu câu, bài mẫu, viết có hẹn giờ & tự chấm</small></a>
   <a class="quick-card" href="#/eju/terms/aca"><b>🗂️ Từ vựng học thuật</b><small>${D.terms.aca.list.length} từ hay gặp trong 読解・聴解</small></a>
   <a class="quick-card" href="#/eju/mock"><b>⏱ Thi thử phần Tiếng Nhật</b><small>Tính giờ, nghe 1 lần, điểm ước tính /200</small></a></section>
  ${D.jaTips.map(([h, sub, tips]) => card(`${esc(h)} <small class="muted">· ${esc(sub)}</small>`, `<ul class="notes">${tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`)).join("")}
  ${card("Nền tảng cần có", `<p>Đề tiếng Nhật EJU tương đương khoảng <b>N2 → N1</b>. Nếu chưa tới N2, hãy ưu tiên:</p><div class="toolbar"><a class="chip" href="#/grammar/N2/nhom">Ngữ pháp N2</a><a class="chip" href="#/grammar/N1/nhom">Ngữ pháp N1</a><a class="chip" href="#/reading/N2">Đọc hiểu N2</a><a class="chip" href="#/listening/N2">Nghe hiểu N2</a><a class="chip" href="#/vocab/N2">Từ vựng N2</a><a class="chip" href="#/text">Phân tích văn bản (dán bài đọc / chụp ảnh đề)</a></div>`)}
  ${A.voiceTipCard()}
  ${card("🎙️ Nghe giọng người thật cho EJU", `<ul class="notes"><li><a target="_blank" rel="noopener" href="https://www.jasso.go.jp/ryugaku/eju/index.html">JASSO — đề mẫu & sách đề thi các năm (日本留学試験 試験問題, có file nghe) ↗</a></li><li><a target="_blank" rel="noopener" href="https://www3.nhk.or.jp/news/">NHK ニュース ↗</a><br><small class="muted">Nghe tin thời sự tốc độ thật — gần với bài giảng 聴解.</small></li><li><a target="_blank" rel="noopener" href="https://www.jlpt.jp/samples/forlearners.html">Đề mẫu JLPT N2/N1 có file nghe ↗</a></li></ul>`)}
  <p class="tiny muted">Âm thanh dùng giọng đọc tiếng Nhật của thiết bị (không phải bản ghi âm thật). Đề thật có tốc độ nói tự nhiên — hãy luyện thêm bằng file nghe trong sách đề JASSO.</p>`);
}

/* 記述 */
const GENKOU_COLS = 20;
function genkou(text) {
  const rows = [];
  text.split(/\n+/).map((p) => p.trim()).filter(Boolean).forEach((p) => {
    const cells = [..."　" + p.replace(/^　+/, "")];
    let row = [];
    cells.forEach((ch) => {
      if (row.length === GENKOU_COLS) { if (/[。、」』）]/.test(ch)) { row[row.length - 1] += ch; return; } rows.push(row); row = []; }
      row.push(ch);
    });
    if (row.length) rows.push(row);
  });
  return `<div class="genkou">${rows.map((r) => `<div class="gk-row">${Array.from({ length: GENKOU_COLS }, (_, i) => `<span>${esc(r[i] || "")}</span>`).join("")}</div>`).join("")}</div>`;
}
const count = (t) => [...t.replace(/[\n\r]/g, "")].length;
function styleWarnings(t) {
  const w = [];
  if (/です|ます[。、]|ました|でしょう|ません/.test(t)) w.push("Có thể です・ます — bài 記述 nên viết thể である（だ） thống nhất.");
  const colloq = ["けど", "じゃない", "すごく", "とか", "ちゃう", "っていう", "やっぱり", "なんか", "だって", "いっぱい"].filter((x) => t.includes(x));
  if (colloq.length) w.push("Từ văn nói: " + colloq.join("、") + " → thay bằng từ văn viết (が／ではない／非常に／など／やはり…).");
  if (/[!?！？]/.test(t)) w.push("Không dùng dấu ! ? trong bài luận.");
  const long = t.split(/。/).filter((s) => [...s].length > 80).length;
  if (long) w.push(`${long} câu dài hơn 80 chữ — nên tách câu cho rõ.`);
  if (t && !/私は.*(考える|思う|賛成|反対)/.test(t)) w.push("Chưa thấy câu nêu rõ ý kiến (私は〜と考える／賛成である…).");
  return w;
}
function pageKijutsu() {
  const K = D.kijutsu, e = EJ();
  const draft = store.get("nihongoPro.ejuDraft", { theme: 0, text: "" });
  main(`${head("kijutsu", "記述: viết luận ngắn trong 30 phút. Học quy tắc → dàn ý → mẫu câu → bài mẫu, rồi tự viết có hẹn giờ và tự chấm theo tiêu chí.")}
  ${card("Đề 記述 trông như thế nào?", `<ul class="notes">${K.rules.map((r) => `<li>${r}</li>`).join("")}</ul>`)}
  ${card("Dàn ý 4 đoạn (khoảng 450 chữ)", `<div class="table-wrap"><table class="score-table"><tbody>${K.template.map(([a, b, c, d]) => `<tr><th>${esc(a)}<br><small class="muted">${esc(b)}</small></th><td>${esc(c)}<br><span class="jp-inline">${esc(d)}</span></td></tr>`).join("")}</tbody></table></div>`)}
  <details class="content-card"><summary><b>Quy tắc viết 原稿用紙</b></summary><div class="table-wrap"><table class="score-table"><tbody>${K.genkou.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div></details>
  <details class="content-card"><summary><b>${K.phrases.length} mẫu câu hay dùng</b></summary><div class="table-wrap"><table class="vocab-table"><tbody>${K.phrases.map(([j, v]) => `<tr><td class="jp-cell">${esc(j)}</td><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></details>
  ${K.models.map(([t, body]) => `<details class="content-card"><summary><b>Bài mẫu: ${esc(t)}</b> <small class="muted">${count(body)} chữ</small></summary><p class="muted">Đề: ${esc((K.themes.find((x) => x[0] === t) || [, ""])[1])}</p>${genkou(body)}<div class="inline-actions left"><a class="secondary-btn" href="#/text" data-ejtotext="${esc(t)}">Phân tích bài mẫu (furigana, nghĩa)</a></div></details>`).join("")}
  <article class="content-card" id="ejWrite"><h2>✍️ Viết bài</h2>
   <div class="toolbar"><select id="ejTheme">${K.themes.map(([t], i) => `<option value="${i}" ${i === draft.theme ? "selected" : ""}>${i + 1}. ${esc(t)}</option>`).join("")}</select><button class="secondary-btn" id="ejRand">🎲 Đề ngẫu nhiên</button></div>
   <p class="eju-theme jp-inline" id="ejThemeText">${esc(K.themes[draft.theme][1])}</p>
   <div class="row-between"><div class="timer" id="ejWTimer">⏱ 30:00</div><div class="inline-actions left"><button class="primary-btn" id="ejWStart">Bắt đầu 30 phút</button><button class="secondary-btn" id="ejWStop">Dừng</button></div></div>
   <textarea id="ejText" rows="12" placeholder="Viết bài ở đây (thể である). Xuống dòng để sang đoạn mới — ô thụt đầu dòng được thêm tự động khi xem dạng 原稿用紙.">${esc(draft.text)}</textarea>
   <div class="row-between"><b id="ejCount"></b><button class="secondary-btn" id="ejGrid">Xem dạng 原稿用紙</button></div>
   <div id="ejWarn"></div><div id="ejGridBox"></div>
   <h3>Tự chấm (ước tính /50)</h3>
   <div class="eju-rubric">${K.rubric.map(([n, d, mx], i) => `<label><span><b>${esc(n)}</b><small>${esc(d)}</small></span><select data-ejrub="${i}">${[0, 0.5, 0.8, 1].map((f) => `<option value="${Math.round(mx * f)}">${f === 1 ? "Tốt" : f === 0.8 ? "Khá" : f === 0.5 ? "Tạm" : "Chưa đạt"} (${Math.round(mx * f)}/${mx})</option>`).join("")}</select></label>`).join("")}</div>
   <div class="row-between"><b>Tổng: <span id="ejRubSum">0</span>/50</b><button class="primary-btn" id="ejSave">Lưu bài</button></div>
   <p class="tiny muted">Chấm thật do giám khảo JASSO thực hiện theo mô tả cấp độ chính thức; bảng tự chấm này chỉ giúp bạn tự soát. Muốn được góp ý kỹ, hãy nhờ giáo viên đọc bài đã lưu.</p></article>
  ${e.essays.length ? card("Bài đã lưu", e.essays.slice().reverse().map((x, i) => `<details class="g-lesson"><summary>${esc(x.date)} · ${esc(x.theme)} · ${x.n} chữ · <b>${x.score}/50</b></summary><div class="exam-passage">${txt(x.text)}</div></details>`).join("")) : ""}`);
  const K2 = K;
  const upd = () => {
    const t = $("#ejText").value, n = count(t);
    $("#ejCount").innerHTML = `<span class="${n < 400 ? "eju-ng" : n > 500 ? "eju-warn" : "eju-ok"}">${n} chữ</span> <small class="muted">(mục tiêu 400–500)</small>`;
    const w = styleWarnings(t); $("#ejWarn").innerHTML = t.trim() && w.length ? `<ul class="notes eju-warns">${w.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    store.set("nihongoPro.ejuDraft", { theme: +$("#ejTheme").value, text: t });
    if ($("#ejGridBox").innerHTML) $("#ejGridBox").innerHTML = genkou(t);
  };
  const rub = () => { $("#ejRubSum").textContent = $$("[data-ejrub]").reduce((a, s) => a + +s.value, 0); };
  $("#ejText").addEventListener("input", upd); upd(); rub();
  $$("[data-ejrub]").forEach((s) => s.addEventListener("change", rub));
  const setTheme = (i) => { $("#ejTheme").value = i; $("#ejThemeText").textContent = K2.themes[i][1]; upd(); };
  $("#ejTheme").onchange = (ev) => setTheme(+ev.target.value);
  $("#ejRand").onclick = () => setTheme(Math.floor(Math.random() * K2.themes.length));
  $("#ejGrid").onclick = () => { const b = $("#ejGridBox"); b.innerHTML = b.innerHTML ? "" : genkou($("#ejText").value) || `<p class="muted">Chưa có nội dung.</p>`; };
  let end = 0; clearInterval(timer);
  $("#ejWStart").onclick = () => { end = Date.now() + 30 * 60e3; clearInterval(timer); timer = setInterval(() => { const el = $("#ejWTimer"); if (!el) return clearInterval(timer); const l = end - Date.now(); el.textContent = "⏱ " + fmtTime(l); el.classList.toggle("low", l < 5 * 60e3); if (l <= 0) { clearInterval(timer); toast("Hết 30 phút! Dừng bút và tự chấm."); } }, 500); $("#ejText").focus(); };
  $("#ejWStop").onclick = () => clearInterval(timer);
  $("#ejSave").onclick = () => {
    const t = $("#ejText").value.trim(); if (!t) return toast("Chưa có nội dung.");
    const ee = EJ(); ee.essays.push({ date: today(), theme: K2.themes[+$("#ejTheme").value][0], text: t, n: count(t), score: +$("#ejRubSum").textContent }); ee.essays = ee.essays.slice(-20);
    addXP(10); save(); store.set("nihongoPro.ejuDraft", { theme: +$("#ejTheme").value, text: "" }); toast("Đã lưu bài viết."); pageKijutsu();
  };
  $$("[data-ejtotext]").forEach((a) => a.addEventListener("click", () => { const m = K2.models.find((x) => x[0] === a.dataset.ejtotext); if (m) store.set("nihongoPro.text", m[1]); }));
}

function pageSubjects() {
  const e = EJ(), rec = e.track === "ri" ? ["math2", "phys", "chem", "bio"] : e.track === "bun" ? ["math1", "sogo"] : [];
  main(`${head("subjects", "Luyện các môn chuyên bằng đề tiếng Nhật theo từng chủ đề. Toán dùng dạng điền số vào ô A, B, C… giống phiếu trả lời EJU (ô “−” cho dấu âm).")}
  ${e.track ? "" : `<article class="content-card warn"><p>Chưa chọn khối thi. <a href="#/eju">Chọn khối 文系 / 理系</a> để trang đánh dấu môn bạn cần.</p></article>`}
  ${SUBJ_KEYS.map((k) => { const S = D.subj[k]; const cnt = (tp) => S.qs.filter((q) => q.tp === tp).length; return `<article class="content-card ${rec.includes(k) ? "eju-rec" : ""}"><div class="row-between"><h2>${esc(S.name)} <small class="muted">· ${esc(S.vi)}</small></h2>${rec.includes(k) ? `<span class="badge">Khối của bạn</span>` : ""}</div>
   <div class="toolbar"><a class="chip active" href="#/eju/practice/${k}">Tất cả chủ đề (${S.qs.length})</a>${Object.entries(S.topics).map(([tp, n]) => `<a class="chip" href="#/eju/practice/${k}/${tp}">${esc(n)} (${cnt(tp)})</a>`).join("")}</div>
   <p class="tiny muted">Thuật ngữ: <a href="#/eju/terms/${k === "math1" || k === "math2" ? "math" : k}">${esc(D.terms[k === "math1" || k === "math2" ? "math" : k].name)}</a></p></article>`; }).join("")}
  ${card("Mẹo cho người Việt", `<ul class="notes"><li>Kiến thức Toán, Lý, Hóa, Sinh của EJU nhìn chung nằm trong chương trình THPT Việt Nam; khó khăn chính là <b>đọc đề tiếng Nhật</b> — hãy học thuật ngữ thật chắc.</li><li>Toán EJU: phải tô đúng từng chữ số; phân số tối giản, căn thức đưa về dạng đơn giản nhất như đề yêu cầu.</li><li>Lý/Hóa: chú ý đơn vị, số chữ số có nghĩa và các hằng số cho trong đề.</li><li>総合科目: ngoài kiến thức chung, cần thời sự quốc tế và kiến thức về Nhật Bản (chính trị, kinh tế, địa lý, lịch sử cận đại).</li></ul>`)}`);
}

function pageTerms(key) {
  const keys = Object.keys(D.terms); key = keys.includes(key) ? key : "aca";
  const T = D.terms[key];
  main(`${head("terms", "Thuật ngữ học thuật và môn chuyên bằng tiếng Nhật. Bấm 🔊 để nghe cách đọc; luyện thẻ đến khi đúng ≥ 90%.")}
  <div class="toolbar">${keys.map((k) => `<a class="chip ${k === key ? "active" : ""}" href="#/eju/terms/${k}">${esc(D.terms[k].name)}</a>`).join("")}</div>
  <article class="content-card"><div class="row-between"><b>${esc(T.name)} · ${T.list.length} từ</b><div class="inline-actions left"><a class="primary-btn" href="#/eju/termquiz/${key}/vi">Luyện: Nhật → Việt</a><a class="secondary-btn" href="#/eju/termquiz/${key}/jp">Việt → Nhật</a><a class="secondary-btn" href="#/eju/termquiz/${key}/read">Cách đọc</a></div></div>
  <input class="filter-input" id="tFilter" type="search" placeholder="Lọc… (kanji, cách đọc, nghĩa)">
  <div class="table-wrap"><table class="vocab-table" id="tTable"><tbody>${T.list.map(([w, r, m]) => `<tr><td class="jp-cell">${esc(w)}</td><td class="read-cell"><span class="rd">${esc(r)}</span></td><td>${esc(m)}</td><td>${A.speakBtn(A.sayR(r, w.replace(/（.*?）/g, "")))}</td></tr>`).join("")}</tbody></table></div></article>`);
  $("#tFilter").addEventListener("input", (ev) => { const q = A.fold(ev.target.value.trim()); $$("#tTable tr").forEach((tr) => { tr.hidden = q && !A.fold(tr.textContent).includes(q); }); });
}
function termQuiz(key, mode) {
  const T = D.terms[key]; if (!T) return pageTerms();
  const hasK = (s) => /[\u3400-\u9fff々]/.test(s), wr = (w, r) => !r || r === w || !hasK(w) ? w : `${w}（${r}）`;
  const L = T.list, src = mode === "read" ? L.filter((x) => hasK(x[0])) : L, pick = sample(src, Math.min(10, src.length));
  const items = pick.map(([w, r, m]) => {
    const X = A.distract, rd = r.replace(/（.*?）/g, "");
    if (mode === "jp") return norm({ q: `「${m}」は日本語で？`, c: [w, ...X.pickSimilar(w, L.filter((x) => x[0] !== w), 3, { key: (x) => x[0], bad: (x) => X.sameMean(x[2], m) })], a: 0, ex: `${wr(w, r)}: ${m}` });
    if (mode === "read") { const f = X.fakeReadings(w.replace(/（.*?）/g, ""), rd, 3); if (f.length < 3) f.push(...X.pickSimilar(rd, src.map((x) => x[1]), 3 - f.length, { bad: (x) => f.includes(x) })); return norm({ q: `${w} の読み方は？`, c: [rd, ...f], a: 0, ex: `${wr(w, r)}: ${m}` }); }
    return norm({ q: `${wr(w, r)}の意味は？`, c: [m, ...X.pickSimilar(m, L.filter((x) => x[0] !== w).map((x) => x[2]), 3)], a: 0, ex: `${wr(w, r)}: ${m}` });
  });
  practice({ title: "Thuật ngữ · " + T.name, back: "#/eju/terms/" + key, items, tag: "EJU-term-" + key });
}

function pageMock() {
  const e = EJ(), rec = e.track === "ri" ? ["ja", "science", "math2"] : e.track === "bun" ? ["ja", "sogo", "math1"] : [];
  main(`${head("mock", "Thi thử từng môn có tính giờ, bảng trả lời, đánh dấu câu, phần nghe chỉ phát 1 lần; chấm và quy ra điểm ước tính theo thang EJU.")}
  ${RUN ? `<article class="content-card warn"><b>Bạn đang làm dở: ${esc(RUN.title)}</b><div class="inline-actions left"><a class="primary-btn" href="#/eju/run">Tiếp tục</a><button class="secondary-btn" id="ejAbandon">Hủy bài</button></div></article>` : ""}
  <section class="eju-mocks">${Object.entries(MOCKS).map(([k, M]) => { const n = M.build(["phys", "chem"]).reduce((a, s) => a + s.items.length, 0), min = M.build(["phys", "chem"]).reduce((a, s) => a + s.min, 0); return `<article class="content-card ${rec.includes(k) ? "eju-rec" : ""}"><div class="row-between"><h2>${esc(M.name)}</h2>${rec.includes(k) ? `<span class="badge">Khối của bạn</span>` : ""}</div><p class="muted">${esc(M.vi)} · ${n} câu · ${min} phút</p>
    ${M.pick ? `<div class="toolbar">${["phys", "chem", "bio"].map((s) => `<label class="switch"><input type="checkbox" data-ejsci="${s}" ${s !== "bio" ? "checked" : ""}> ${D.subj[s].name}</label>`).join("")}</div>` : ""}
    <button class="primary-btn" data-ejmock="${k}">Bắt đầu →</button></article>`; }).join("")}</section>
  ${card("Lịch sử thi thử EJU", e.hist.length ? e.hist.slice().reverse().map((h) => `<div class="hist-row"><span>${esc(h.title)}</span><b>${h.rows.map(([n, s, m]) => `${esc(n)} ${s}/${m}`).join(" · ")}</b><small>${esc(h.date)}</small></div>`).join("") : `<p class="muted">Chưa có bài thi nào.</p>`)}
  <p class="tiny muted">Đề thi thử được rút ngẫu nhiên từ ngân hàng câu tự biên soạn của Nihongo Pro, ngắn hơn đề thật; thời gian tính theo tỷ lệ. Hãy kết hợp với đề thật các năm trước do JASSO phát hành.</p>`);
  $("#ejAbandon")?.addEventListener("click", () => { RUN = null; pageMock(); });
  $("#main").onclick = (ev) => {
    const b = ev.target.closest("[data-ejmock]"); if (!b) return;
    const k = b.dataset.ejmock;
    if (RUN && !confirm("Bỏ bài đang làm dở để bắt đầu bài mới?")) return;
    if (k === "science") { const subs = $$("[data-ejsci]").filter((x) => x.checked).map((x) => x.dataset.ejsci); if (subs.length !== 2) return toast("Hãy chọn đúng 2 môn 理科."); return startMock(k, subs); }
    startMock(k);
  };
}

views.eju = (sub, a, b) => {
  const m = $("#main"); if (m) { m.onclick = null; m.onchange = null; }
  if (!sub || sub === "about") return pageAbout();
  if (sub === "plan") return pagePlan();
  if (sub === "ja") return pageJa();
  if (sub === "kijutsu") return pageKijutsu();
  if (sub === "subjects") return pageSubjects();
  if (sub === "terms") return pageTerms(a);
  if (sub === "termquiz") return termQuiz(a, b);
  if (sub === "mock" || sub === "result") return pageMock();
  if (sub === "run") return runScreen();
  if (sub === "practice" && SETS[a]) {
    const all = bank(a, b); if (!all.length) return pageSubjects();
    const ja = ["read", "chodoku", "chokai"].includes(a);
    const items = a === "read" ? shuffleGroups(all).slice(0, 10) : sample(all, Math.min(10, all.length));
    const tpName = b && D.subj[a] ? " · " + D.subj[a].topics[b] : "";
    return practice({ title: `EJU · ${SETS[a]}${tpName}`, back: ja ? "#/eju/ja" : "#/eju/subjects", items, tag: `EJU-${a}${b ? "-" + b : ""}` });
  }
  pageAbout();
};
if (location.hash.startsWith("#/eju")) A.router();
})();
