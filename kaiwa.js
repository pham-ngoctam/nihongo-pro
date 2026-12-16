/* Nihongo Pro — mục Tiếng Nhật giao tiếp (cho người đang sống ở Nhật):
   tình huống đời sống (mẫu câu, hội thoại có audio, shadowing, nhập vai, luyện nghe),
   luyện nghe tổng hợp, nghe thông báo, phản xạ đáp lời, tiếng Nhật đời thường. */
(function () {
"use strict";
const A = window.NP_API, K = window.NP_KAIWA;
if (!A || !K) return;
const { $, $$, esc, store, toast, tts, views, main, pageHead, addXP, save, shuffle, sample, today, speakBtn, sayR } = A;
const KW = () => { const p = A.P; if (!p.kaiwa) p.kaiwa = {}; const k = p.kaiwa; k.best ||= {}; return k; };
const SC = Object.fromEntries(K.scenes.map((s) => [s.id, s]));
const opt = { furi: store.get("nihongoPro.kaiwaFuri", true), vi: store.get("nihongoPro.kaiwaVi", true), slow: store.get("nihongoPro.kaiwaSlow", false) };
const setOpt = (k, v) => { opt[k] = v; store.set("nihongoPro.kaiwa" + k[0].toUpperCase() + k.slice(1), v); };
let rate0 = null; // tốc độ đọc gốc, khôi phục khi rời mục
const applySlow = () => { if (rate0 === null) rate0 = tts.rate; tts.rate = opt.slow ? Math.min(rate0, 0.9) * 0.75 : rate0; };
window.NP_KAIWA_LEAVE = (v) => { if (v !== "kaiwa" && rate0 !== null) { tts.rate = rate0; rate0 = null; } };
const J = (s) => opt.furi && window.NP_FURI ? A.furi(s) : esc(s).replace(/\n/g, "<br>");
const ensureFuri = (redraw) => { if (opt.furi && !window.NP_FURI) A.loadFuri(() => { if (location.hash.startsWith("#/kaiwa")) redraw(); }); };
const card = (h, body, cls = "") => `<article class="content-card ${cls}">${h ? `<h2>${h}</h2>` : ""}${body}</article>`;
const toggles = () => `<div class="toolbar kw-opts">
  <button class="chip ${opt.furi ? "active" : ""}" data-kwopt="furi">ふりがな ${opt.furi ? "Bật" : "Tắt"}</button>
  <button class="chip ${opt.vi ? "active" : ""}" data-kwopt="vi">Tiếng Việt ${opt.vi ? "Bật" : "Tắt"}</button>
  <button class="chip ${opt.slow ? "active" : ""}" data-kwopt="slow">🐢 Đọc chậm ${opt.slow ? "Bật" : "Tắt"}</button>
  <button class="chip" data-voice-settings>🔊 Giọng đọc</button></div>`;
const HEAD = (lead) => pageHead("会話 · TIẾNG NHẬT GIAO TIẾP", "Giao tiếp khi sống ở Nhật", lead || "Dành cho người đang ở Nhật nhưng giao tiếp còn yếu: những câu bạn sẽ nghe và cần nói ở konbini, nhà ga, tòa thị chính, bệnh viện, chỗ làm… kèm hội thoại có giọng thật, shadowing, nhập vai và luyện nghe.");
const bindOpts = (redraw) => {
  $$("[data-kwopt]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.kwopt; setOpt(k, !opt[k]); if (k === "slow") applySlow(); ensureFuri(redraw); redraw(); }));
};

/* ---------- trang chính ---------- */
function pageHome() {
  const best = KW().best;
  const src = [
    ["all", "🎧", "Luyện nghe tổng hợp", `${K.scenes.reduce((a, s) => a + s.quiz.length, 0)} hội thoại từ 16 tình huống, rút ngẫu nhiên 10 câu.`],
    ["announce", "📢", "Nghe thông báo", `${K.announce.length} thông báo ở ga, siêu thị, loa phường, bệnh viện, sân bay.`],
    ["replies", "⚡", "Phản xạ đáp lời", `${K.replies.length} câu: nghe một câu, chọn cách đáp tự nhiên.`],
    ["casual", "😎", "Nghe văn nói đời thường", `${K.casual.quiz.length} hội thoại dùng 〜ちゃう, 〜なきゃ, 〜って, tiếng Kansai.`]
  ];
  main(`${HEAD()}
  <details class="content-card kw-tipbox"><summary><b>💡 Cách học hiệu quả (đọc trước khi bắt đầu)</b></summary><ol class="kw-tips">${K.tips.map(([h, b]) => `<li><b>${esc(h)}.</b> ${b}</li>`).join("")}</ol></details>
  <h2>Tình huống đời sống</h2>
  <section class="kw-grid">${K.scenes.map((s) => { const b = best[s.id]; return `<a class="content-card kw-scene" href="#/kaiwa/s/${s.id}"><span class="kw-ico">${s.icon}</span><div><b>${esc(s.title)}</b><small class="jp-inline">${esc(s.jp)}</small><p class="tiny muted">${esc(s.desc)}</p>${b != null ? `<span class="badge">Nghe: ${b}/${s.quiz.length}${b === s.quiz.length ? " ✓" : ""}</span>` : ""}</div></a>`; }).join("")}</section>
  <h2>Luyện nghe</h2>
  <section class="kw-grid">${src.map(([k, ic, t, d]) => `<a class="content-card kw-scene" href="#/kaiwa/listen/${k}"><span class="kw-ico">${ic}</span><div><b>${t}</b><p class="tiny muted">${d}</p>${best["L:" + k] != null ? `<span class="badge">Gần nhất: ${best["L:" + k]}</span>` : ""}</div></a>`).join("")}
  <a class="content-card kw-scene" href="#/kaiwa/casual"><span class="kw-ico">📒</span><div><b>Bảng văn nói rút gọn</b><p class="tiny muted">${K.casual.rows.length} cách nói thân mật + ${K.casual.kansai.length} từ Kansai thường gặp.</p></div></a></section>`);
}

/* ---------- một tình huống ---------- */
const STABS = [["", "💬 Mẫu câu"], ["dialog", "🎭 Hội thoại"], ["words", "📚 Từ vựng"], ["quiz", "🎧 Luyện nghe"]];
function pageScene(id, tab) {
  const s = SC[id]; if (!s) return pageHome();
  applySlow();
  const redraw = () => pageScene(id, tab);
  ensureFuri(redraw);
  const i = K.scenes.indexOf(s), prev = K.scenes[i - 1], next = K.scenes[i + 1];
  const nav = `<nav class="toolbar g-modes">${STABS.map(([k, n]) => `<a class="chip ${k === (tab || "") ? "active" : ""}" href="#/kaiwa/s/${id}${k ? "/" + k : ""}">${n}</a>`).join("")}</nav>`;
  const top = `<a class="text-btn" href="#/kaiwa">← Tất cả tình huống</a>
  <span class="eyebrow">${s.icon} ${esc(s.jp)}</span><h1 class="page-title">${esc(s.title)}</h1><p class="page-lead">${esc(s.desc)}</p>${nav}${tab === "quiz" ? "" : toggles()}`;
  const foot = `<div class="row-between kw-foot">${prev ? `<a class="secondary-btn" href="#/kaiwa/s/${prev.id}">← ${prev.icon} ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a class="secondary-btn" href="#/kaiwa/s/${next.id}">${next.icon} ${esc(next.title)} →</a>` : ""}</div>`;
  if (tab === "quiz") return quiz({ title: `${s.icon} ${s.title} · Luyện nghe`, items: s.quiz.map((q) => prep(q, "mc")), back: `#/kaiwa/s/${id}`, key: id, top, foot });
  let body = "";
  if (!tab) {
    const rows = (list) => list.map(([j, v]) => `<div class="kw-phrase"><div class="kw-jp">${J(j)}</div>${speakBtn(j)}${opt.vi ? `<small class="kw-vi">${esc(v)}</small>` : ""}</div>`).join("");
    body = card("👂 Câu bạn sẽ nghe", `<p class="tiny muted">Học để <b>nghe hiểu</b> khi người khác hỏi bạn.</p>${rows(s.hear)}`) + card("🗣 Câu bạn nói", `<p class="tiny muted">Bấm 🔊 nghe rồi nói theo 2–3 lần.</p>${rows(s.say)}`) +
      `<div class="inline-actions"><a class="primary-btn" href="#/kaiwa/s/${id}/dialog">Sang hội thoại mẫu →</a></div>`;
  } else if (tab === "words") {
    body = card("Từ vựng cần biết", `<div class="kw-words">${s.words.map(([w, r, v]) => `<div class="kw-word"><b class="jp-inline">${esc(w)}</b>${w !== r ? `<small>${esc(r)}</small>` : ""}${speakBtn(sayR(r, w))}<span>${esc(v)}</span></div>`).join("")}</div>`);
  } else {
    body = s.dialogs.map((d, k) => dialogCard(d, `${id}:${k}`)).join("") + `<div class="inline-actions"><a class="primary-btn" href="#/kaiwa/s/${id}/quiz">Luyện nghe tình huống này →</a></div>`;
  }
  main(top + body + foot);
  bindOpts(redraw);
  if (tab === "dialog") bindDialogs(s.dialogs);
}

/* ---------- hội thoại: nghe, shadowing, nhập vai ---------- */
function dialogCard(d, key) {
  const who = Object.keys(d.roles);
  return `<article class="content-card kw-dialog" data-dlg="${key}"><div class="row-between"><h2>${esc(d.t)}</h2></div>
  <div class="inline-actions left kw-ctl">
    <button class="primary-btn" data-dplay>▶ Nghe cả bài</button>
    <button class="secondary-btn" data-dshadow>🔁 Shadowing</button>
    <button class="secondary-btn" data-drole>🎭 Nhập vai</button>
    <button class="secondary-btn" data-stop>⏹ Dừng</button>
  </div>
  <div class="kw-rolepick" hidden>Bạn đóng vai: ${who.map((w) => `<button class="chip ${w === d.me ? "active" : ""}" data-me="${esc(w)}">${esc(d.roles[w])}</button>`).join("")}</div>
  <div class="kw-hint tiny muted" hidden></div>
  <div class="kw-lines">${d.lines.map(([w, t], i) => `<div class="kw-line ${w === who[0] ? "a" : "b"}" data-li="${i}"><span class="kw-who">${esc(d.roles[w] || w)}</span><div class="kw-bubble"><div class="kw-jp">${J(t)}</div>${opt.vi && d.vi ? `<small class="kw-vi">${esc(d.vi[i] || "")}</small>` : ""}</div></div>`).join("")}</div></article>`;
}
function bindDialogs(dialogs) {
  $$(".kw-dialog").forEach((box) => {
    const d = dialogs[+box.dataset.dlg.split(":")[1]];
    let me = d.me, token = 0;
    const lines = () => box.querySelectorAll(".kw-line");
    const mark = (i) => lines().forEach((el, k) => el.classList.toggle("now", k === i));
    const hint = (h) => { const el = box.querySelector(".kw-hint"); el.hidden = !h; el.innerHTML = h || ""; };
    const reset = () => { token++; box.classList.remove("role"); tts.stop(); mark(-1); hint(""); lines().forEach((el) => el.classList.remove("hide")); box.querySelector(".kw-rolepick").hidden = true; box.querySelector(".kw-next")?.remove(); };
    const say1 = (i, cb) => { mark(i); tts.dialogue([[d.lines[i][0], d.lines[i][1]]], cb); };
    box.addEventListener("click", (e) => {
      const t = e.target.closest("button, .kw-line"); if (!t) return;
      if (t.matches("[data-stop]")) { reset(); return; }
      if (t.matches("[data-dplay]")) {
        reset(); const my = token;
        const run = (i) => { if (my !== token) return; if (i >= d.lines.length) return mark(-1); say1(i, () => setTimeout(() => run(i + 1), 250)); };
        run(0); return;
      }
      if (t.matches("[data-dshadow]")) {
        reset(); const my = token;
        hint("🔁 Nghe từng câu, khi dòng sáng <b>“Nói theo…”</b> thì nói lại ngay, cố bắt chước cả nhịp và ngữ điệu.");
        const run = (i) => {
          if (my !== token) return; if (i >= d.lines.length) { mark(-1); hint("✅ Xong! Lặp lại 3–5 lần đến khi nói trôi chảy cùng tốc độ."); return; }
          say1(i, () => { if (my !== token) return; const el = lines()[i]; el.classList.add("say"); const ms = Math.max(1600, [...d.lines[i][1]].length * 230 / (opt.slow ? 0.75 : 1));
            setTimeout(() => { el.classList.remove("say"); run(i + 1); }, ms); });
        };
        run(0); return;
      }
      if (t.matches("[data-drole]")) { reset(); box.querySelector(".kw-rolepick").hidden = false; startRole(); return; }
      if (t.matches("[data-me]")) { me = t.dataset.me; box.querySelectorAll("[data-me]").forEach((b) => b.classList.toggle("active", b === t)); reset(); box.querySelector(".kw-rolepick").hidden = false; startRole(); return; }
      if (t.matches(".kw-line") && !box.classList.contains("role")) { reset(); say1(+t.dataset.li, () => mark(-1)); }
    });
    function startRole() {
      const my = token; box.classList.add("role");
      lines().forEach((el, i) => el.classList.toggle("hide", d.lines[i][0] === me));
      hint(`🎭 Bạn là <b>${esc(d.roles[me])}</b>. Máy đọc lời người kia; đến lượt bạn, hãy <b>nói thành tiếng</b> trước rồi mới bấm “Xem câu mẫu”.`);
      const step = (i) => {
        if (my !== token) return;
        box.querySelector(".kw-next")?.remove();
        if (i >= d.lines.length) { mark(-1); box.classList.remove("role"); lines().forEach((el) => el.classList.remove("hide")); hint("✅ Hết hội thoại. Đổi vai và thử lại, hoặc tắt tiếng Việt để khó hơn."); addXP(2); return; }
        if (d.lines[i][0] !== me) { say1(i, () => setTimeout(() => step(i + 1), 300)); return; }
        mark(i); const el = lines()[i];
        const viHint = d.vi && d.vi[i] ? `<small class="tiny muted">Gợi ý: ${esc(d.vi[i])}</small>` : "";
        el.insertAdjacentHTML("afterend", `<div class="kw-next">${viHint}<div class="inline-actions left"><button class="primary-btn" data-show>👀 Xem câu mẫu & nghe</button></div></div>`);
        const nx = box.querySelector(".kw-next");
        nx.querySelector("[data-show]").onclick = (ev) => {
          ev.stopPropagation(); el.classList.remove("hide");
          say1(i, () => { if (my !== token) return; nx.innerHTML = `<div class="inline-actions left"><button class="secondary-btn" data-again>🔁 Nghe lại</button><button class="primary-btn" data-go>Tiếp →</button></div>`;
            nx.querySelector("[data-again]").onclick = (e2) => { e2.stopPropagation(); say1(i, () => { }); };
            nx.querySelector("[data-go]").onclick = (e2) => { e2.stopPropagation(); step(i + 1); }; });
        };
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      };
      step(0);
    }
  });
}

/* ---------- luyện nghe (phản hồi ngay) ---------- */
function prep(raw, type) {
  const it = { ...raw, type, order: shuffle(raw.c.map((_, i) => i)) };
  if (type === "replies") it.q = "";
  return it;
}
function quiz({ title, items, back, key, top, foot, type }) {
  applySlow();
  let i = 0, score = 0, started = false; const st = items.map(() => ({ ans: null }));
  let showText = store.get("nihongoPro.kaiwaShowScript", false);
  const hideChoices = type === "replies" && store.get("nihongoPro.kaiwaAudioChoices", false);
  const seqOf = (it) => {
    if (it.type === "replies") { const s = [...it.lines, ["_pause", 600]]; if (hideChoices) it.order.forEach((ci, n) => s.push(["ナ", `${n + 1}、${it.c[ci]}`])); return s; }
    return tts.listenSeq(it.lines, it.q);
  };
  const play = (it, btn) => { if (btn) btn.textContent = "Đang phát…"; tts.dialogue(seqOf(it), () => { if (btn) btn.textContent = "▶ Nghe lại"; }); };
  const script = (it) => `<div class="script">${it.lines.map(([w, t]) => `<p><b>${esc(/^(ナ|アナ)$/.test(w) ? "📢 " : w + "：")}</b>${J(t)}</p>`).join("")}</div>`;
  const render = () => {
    if (!started) {
      main(`${top || `<a class="text-btn" href="${back}">← Quay lại</a>${pageHead("LUYỆN NGHE", esc(title), "")}`}
      ${card("", `<p>${items.length} câu. Mỗi câu: bấm ▶ để nghe ${type === "replies" ? "một câu nói, rồi chọn cách đáp tự nhiên nhất" : "câu hỏi → hội thoại → câu hỏi nhắc lại, rồi chọn đáp án"}. Lời thoại và giải thích hiện sau khi trả lời.</p>
      <label class="switch tiny"><input type="checkbox" id="kwScript" ${showText ? "checked" : ""}> Hiện lời thoại ngay từ đầu (dễ hơn)</label>
      ${type === "replies" ? `<br><label class="switch tiny"><input type="checkbox" id="kwAud" ${hideChoices ? "checked" : ""}> Chỉ nghe lựa chọn, không in chữ (giống đề JLPT 即時応答)</label>` : ""}
      <div class="inline-actions"><button class="primary-btn" id="kwStart">▶ Bắt đầu</button></div>`)}${foot || ""}`);
      $("#kwScript").onchange = (e) => { showText = e.target.checked; store.set("nihongoPro.kaiwaShowScript", showText); };
      $("#kwAud")?.addEventListener("change", (e) => { store.set("nihongoPro.kaiwaAudioChoices", e.target.checked); quiz({ title, items, back, key, top, foot, type }); });
      $("#kwStart").onclick = () => { started = true; render(); };
      return;
    }
    if (i >= items.length) {
      const b = KW().best; if (SC[key]) b[key] = Math.max(score, b[key] || 0); else b["L:" + key] = `${score}/${items.length}`;
      A.P.quizHistory.push({ tag: "Giao tiếp · " + title, score, total: items.length, date: today() }); A.P.quizHistory = A.P.quizHistory.slice(-50); save();
      const pct = Math.round(score / items.length * 100);
      main(`${top || `<a class="text-btn" href="${back}">← Quay lại</a>`}<article class="study-card center content-card"><div class="score-big">${score}/${items.length}</div><p>${pct >= 80 ? "Rất tốt! 🎉" : pct >= 50 ? "Khá ổn 👍 — nghe lại các câu sai bên dưới." : "Cần nghe thêm 💪 — bật “Hiện lời thoại” và nghe lại vài lần."}</p>
      <div class="inline-actions"><button class="primary-btn" id="kwAgain">Làm lại</button><a class="secondary-btn" href="${back}">Quay lại</a></div></article>
      <h2>Xem lại</h2>${items.map((it, k) => { const ok = st[k].ans === it.a; return `<article class="exam-question review ${ok ? "ok" : "ng"}"><b>${ok ? "✅" : "❌"} Câu ${k + 1}</b> <button class="icon-btn sm" data-replay="${k}" aria-label="Nghe">🔊</button>${it.q ? `<p class="exam-prompt">${J(it.q)}</p>` : ""}${script(it)}<ul class="review-choices">${it.order.map((ci, n) => `<li class="${ci === it.a ? "correct" : ci === st[k].ans ? "wrong" : ""}">${n + 1}. ${J(it.c[ci])}${ci === it.a ? " ✔" : ci === st[k].ans ? " ✘" : ""}</li>`).join("")}</ul><div class="explain">💡 ${esc(it.ex || "")}</div></article>`; }).join("")}${foot || ""}`);
      $("#kwAgain").onclick = () => A.router();
      $$("[data-replay]").forEach((bt) => bt.onclick = () => play(items[+bt.dataset.replay]));
      return;
    }
    const it = items[i], s = st[i], done = s.ans !== null;
    const showC = !hideChoices || done;
    main(`${top || `<a class="text-btn" href="${back}">← Thoát</a>`}${pageHead(`CÂU ${i + 1}/${items.length}`, esc(title), "")}
    <div class="progress-track"><div class="progress-fill" style="width:${i / items.length * 100}%"></div></div>
    <article class="exam-question" id="kwQ">
      ${it.icon ? `<p class="kw-ann">${it.icon} ${esc(it.t || "")}</p>` : ""}
      <div class="listening-panel"><div class="inline-actions left"><button class="primary-btn" data-kplay>▶ Nghe</button><button class="secondary-btn" data-stop>⏹ Dừng</button></div></div>
      ${it.q ? `<p class="exam-prompt">${J(it.q)}</p>` : `<p class="exam-prompt muted">${hideChoices && !done ? "Nghe câu nói và 3 lựa chọn, chọn số đúng." : "Chọn câu đáp tự nhiên nhất:"}</p>`}
      ${showText || done ? script(it) : ""}
      <div class="exam-choices ${showC ? "" : "audio-only"}">${it.order.map((ci, n) => `<button class="exam-choice ${done ? (ci === it.a ? "correct" : ci === s.ans ? "wrong" : "") : ""}" data-kpick="${ci}" ${done ? "disabled" : ""}><span class="num">${n + 1}</span>${showC ? `<span>${J(it.c[ci])}</span>` : ""}</button>`).join("")}</div>
      ${done ? `<div class="explain"><b>${s.ans === it.a ? "✅ Chính xác!" : "❌ Chưa đúng."}</b> ${esc(it.ex || "")}</div><button class="primary-btn full" id="kwNext">${i + 1 < items.length ? "Câu tiếp →" : "Xem kết quả"}</button>` : ""}
    </article>${foot || ""}`);
    const q = $("#kwQ");
    q.onclick = (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.hasAttribute("data-kplay")) return play(it, t);
      if (t.dataset.kpick && !done) { tts.stop(); s.ans = +t.dataset.kpick; if (s.ans === it.a) { score++; addXP(2); } render(); $("#kwNext")?.focus(); }
    };
    $("#kwNext")?.addEventListener("click", () => { tts.stop(); i++; render(); if (i < items.length) play(items[i], $("[data-kplay]")); });
    if (!done && !s.played) { s.played = true; play(it, $("[data-kplay]")); }
  };
  render();
}

/* ---------- văn nói đời thường ---------- */
function pageCasual() {
  applySlow();
  const redraw = pageCasual; ensureFuri(redraw);
  const C = K.casual;
  main(`<a class="text-btn" href="#/kaiwa">← Giao tiếp</a>${pageHead("話し言葉 · VĂN NÓI", "Tiếng Nhật đời thường", C.intro)}${toggles()}
  ${card("Cách nói rút gọn", `<div class="table-wrap"><table class="kw-table"><thead><tr><th>Sách vở</th><th>Văn nói</th><th>Nghĩa</th><th>Quy tắc</th></tr></thead><tbody>${C.rows.map(([a, b, v, n]) => `<tr><td class="jp-inline">${esc(a)}</td><td class="jp-inline"><b>${esc(b)}</b> ${speakBtn(b.split(" / ")[0])}</td><td>${esc(v)}</td><td class="tiny muted">${esc(n)}</td></tr>`).join("")}</tbody></table></div>`)}
  ${card("Tiếng Kansai (Osaka, Kyoto, Kobe…) hay gặp", `<div class="kw-words">${C.kansai.map(([a, b, v]) => `<div class="kw-word"><b class="jp-inline">${esc(b)}</b><small>= ${esc(a)}</small>${speakBtn(b.split(" / ")[0])}<span>${esc(v)}</span></div>`).join("")}</div>`)}
  <div class="inline-actions"><a class="primary-btn" href="#/kaiwa/listen/casual">🎧 Luyện nghe văn nói (${C.quiz.length} câu) →</a></div>`);
  bindOpts(redraw);
}

const LISTEN = {
  all: ["Luyện nghe tổng hợp", () => sample(K.scenes.flatMap((s) => s.quiz.map((q) => ({ ...q, icon: s.icon, t: s.title }))), 10).map((q) => prep(q, "mc"))],
  announce: ["Nghe thông báo", () => sample(K.announce, 8).map((q) => prep(q, "mc"))],
  replies: ["Phản xạ đáp lời", () => sample(K.replies, 10).map((q) => prep(q, "replies"))],
  casual: ["Nghe văn nói đời thường", () => shuffle(K.casual.quiz.slice()).map((q) => prep(q, "mc"))]
};

views.kaiwa = (sub, a, b) => {
  const m = $("#main"); if (m) { m.onclick = null; m.onchange = null; }
  if (sub === "s") return pageScene(a, b);
  if (sub === "casual") return pageCasual();
  if (sub === "listen" && LISTEN[a]) { const [t, mk] = LISTEN[a]; return quiz({ title: t, items: mk(), back: "#/kaiwa", key: a, type: a === "replies" ? "replies" : "mc" }); }
  pageHome();
};
if (location.hash.startsWith("#/kaiwa")) A.router();
})();
