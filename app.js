/* Nihongo Pro — ứng dụng học tiếng Nhật (trang tĩnh, không cần build).
   Điều hướng bằng hash (#/trang), dữ liệu lấy từ content.js, kanji.js, reading.js, exam.js. */
(function () {
"use strict";

const C = window.NP_CONTENT, K = window.NP_KANJI, R = window.NP_READING, E = window.NP_EXAM;
const CFG = window.NP_CONFIG || {};
const LEVELS = ["START", "N5", "N4", "N3", "N2", "N1"];
const JLPT = ["N5", "N4", "N3", "N2", "N1"];
// kanji bổ sung (Jōyō/Jinmeiyō ngoài danh sách JLPT): nhóm "JY"
(window.NP_KANJI_EXTRA || []).forEach(([k, hv, on, kun, vi, ex, en, g]) => { (K[g] = K[g] || []).push([k, hv, on, kun, vi, ex, en]); });
const KANJI_GROUPS = [...JLPT, ...(K.JY ? ["JY"] : [])];
const LEVEL_INFO = {
  START: { name: "Nhập môn", sub: "Từ số 0", desc: "Hiragana, Katakana, chào hỏi, số đếm và mẫu câu đầu tiên." },
  N5: { name: "JLPT N5", sub: "Sơ cấp 1", desc: "Ngữ pháp và từ vựng nền tảng cho giao tiếp đời sống." },
  N4: { name: "JLPT N4", sub: "Sơ cấp 2", desc: "Thể thông thường, điều kiện, kính ngữ cơ bản, đọc đoạn ngắn." },
  N3: { name: "JLPT N3", sub: "Trung cấp", desc: "Diễn đạt tự nhiên, đọc thông báo, bài luận ngắn, nghe hội thoại." },
  N2: { name: "JLPT N2", sub: "Trung cao cấp", desc: "Văn bản báo chí, công sở; ngữ pháp văn viết." },
  N1: { name: "JLPT N1", sub: "Cao cấp", desc: "Văn phong trang trọng, nghị luận, sắc thái tinh tế." }
};
// Từ vựng đầy đủ N5–N1 (vocab.js) thay cho bộ khởi đầu; Nhập môn giữ bộ biên soạn riêng
(window.NP_VOCAB ? ["N5", "N4", "N3", "N2", "N1"] : []).forEach((lv) => { if (window.NP_VOCAB[lv]) C.vocab[lv] = window.NP_VOCAB[lv].map(([w, r, vi, en]) => [w, r, vi || "(EN) " + (en || "")]); });
const WORDS_PER_UNIT = 25;
const unitCount = (lv) => lv === "START" ? 10 : Math.max(1, Math.ceil((C.vocab[lv] || []).length / WORDS_PER_UNIT));
const unitsDone = (lv) => P.completed.filter((x) => x.startsWith(lv + ":")).length;
const isVi = (m) => !String(m).startsWith("(EN) ");
const meanHTML = (m) => isVi(m) ? esc(m) : `<span class="en-tag" title="Chưa có nghĩa tiếng Việt — đang hiển thị nghĩa tiếng Anh">EN</span> ${esc(String(m).slice(5))}`;
const STORE_KEY = "nihongoPro.v2";
const EXAM_RUN_KEY = "nihongoPro.examRun";
const CUSTOM_EXAM_KEY = "nihongoPro.customExams";

/* ---------- tiện ích ---------- */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sample = (a, n) => shuffle(a).slice(0, n);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const isKanji = (ch) => /[一-鿿㐀-䶿々]/.test(ch);
const hasKanji = (s) => /[一-鿿㐀-䶿々]/.test(s);
const kataToHira = (s) => String(s).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bộ nhớ bị chặn */ } },
  del(k) { try { localStorage.removeItem(k); } catch { } }
};
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }

/* ---------- tiến độ ---------- */
function freshProgress() { return { xp: 0, xpBy: {}, streak: 0, lastStudy: "", completed: [], known: [], srs: {}, examHistory: [], quizHistory: [], updatedAt: 0 }; }
/* Hồ sơ người học: mỗi hồ sơ có tiến độ riêng trong trình duyệt này */
const PROFILES_KEY = "nihongoPro.profiles", ACTIVE_KEY = "nihongoPro.activeProfile";
const AVATARS = ["🌸", "🐱", "🦊", "🐼", "🐰", "🐧", "🌻", "⭐", "🍙", "🎌", "📚", "🐶"];
const DEVICE_ID = (() => { let d = store.get("nihongoPro.device", null); if (!d) { d = Math.random().toString(36).slice(2, 10); store.set("nihongoPro.device", d); } return d; })();
function progKey(id) { return STORE_KEY + ":" + id; }
function runKey() { return EXAM_RUN_KEY + ":" + ACTIVE; }
function newProfileId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function pinHash(pin) { let h = 5381; for (const ch of "np:" + pin) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return h.toString(36); }
let PROFILES = store.get(PROFILES_KEY, []);
if (!PROFILES.length) {
  PROFILES = [{ id: newProfileId(), name: "Người học", avatar: "🌸", pin: "" }];
  const legacyRun = store.get(EXAM_RUN_KEY, null); if (legacyRun) { store.set(EXAM_RUN_KEY + ":" + PROFILES[0].id, legacyRun); store.del(runKey()); }
  store.set(PROFILES_KEY, PROFILES);
}
(function migrateLegacy() { // tiến độ của phiên bản trước (chưa có hồ sơ)
  const legacy = store.get(STORE_KEY, null); if (!legacy) return;
  const k = progKey(PROFILES[0].id), cur = store.get(k, null);
  store.set(k, cur ? mergeProgress(cur, legacy) : legacy); store.del(STORE_KEY);
})();
let ACTIVE = store.get(ACTIVE_KEY, PROFILES[0].id);
if (!PROFILES.some((p) => p.id === ACTIVE)) ACTIVE = PROFILES[0].id;
const activeProfile = () => PROFILES.find((p) => p.id === ACTIVE);
const saveProfiles = () => store.set(PROFILES_KEY, PROFILES);
function normalizeXP(p) {
  if (!p.xpBy || typeof p.xpBy !== "object") p.xpBy = {};
  if (!Object.keys(p.xpBy).length && p.xp) p.xpBy[DEVICE_ID] = p.xp;
  p.xp = Object.values(p.xpBy).reduce((a, b) => a + (+b || 0), 0);
  return p;
}
function loadProgress(id) { return normalizeXP(Object.assign(freshProgress(), store.get(progKey(id), {}))); }
let P = loadProgress(ACTIVE);
// chuyển dữ liệu từ phiên bản cũ (nếu có)
(function migrate() {
  const old = store.get("nihongoProProgress", null);
  if (old && !P.updatedAt && PROFILES.length === 1) { store.del("nihongoProProgress"); P.xpBy = { [DEVICE_ID]: old.xp || 0 }; normalizeXP(P); P.known = old.known || []; P.streak = old.streak || 0; P.lastStudy = old.lastStudy || ""; P.examHistory = old.examHistory || []; }
})();
let syncTimer = null;
function save() {
  P.updatedAt = Date.now();
  store.set(progKey(ACTIVE), P);
  renderTopStats();
  if (cloud.user) { clearTimeout(syncTimer); syncTimer = setTimeout(cloud.push, 1500); }
}
const yesterday = () => { const y = new Date(); y.setDate(y.getDate() - 1); return `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`; };
// chuỗi đang còn: học hôm nay hoặc hôm qua; bỏ một ngày → 0 (không hiện số cũ)
const curStreak = () => P.lastStudy === today() || P.lastStudy === yesterday() ? P.streak || 0 : 0;
function touchStreak() {
  const t = today();
  if (P.lastStudy === t) return;
  const yStr = yesterday();
  P.streak = P.lastStudy === yStr ? (P.streak || 0) + 1 : 1;
  P.lastStudy = t;
}
function addXP(n) { P.xpBy[DEVICE_ID] = (P.xpBy[DEVICE_ID] || 0) + n; normalizeXP(P); touchStreak(); save(); }
function currentLevel() {
  for (let i = LEVELS.length - 1; i >= 0; i--) { const l = LEVELS[i]; if (unitsDone(l) >= Math.ceil(unitCount(l) / 2)) return LEVELS[Math.min(i + 1, LEVELS.length - 1)]; }
  return "START";
}
function renderTopStats() {
  $("#xpPill").textContent = `⭐ ${P.xp || 0} XP`;
  $("#streakPill").textContent = `🔥 ${curStreak()} ngày`;
}

/* ---------- từ điển nội bộ ---------- */
const DICT = [];
const _ids = new Set();
LEVELS.forEach((lv) => (C.vocab[lv] || []).forEach(([w, r, m]) => { const id = w + "|" + r; if (_ids.has(id)) return; _ids.add(id); DICT.push({ w, r, m, lv, id }); }));
const KANJI_MAP = {};
Object.keys(K).forEach((lv) => K[lv].forEach(([k, hv, on, kun, vi, ex, en]) => { if (!KANJI_MAP[k]) KANJI_MAP[k] = { k, hv, on, kun, m: vi || en || "", vi: !!vi, ex: ex || "", lv }; }));
const wordById = Object.fromEntries(DICT.map((d) => [d.id, d]));

// Bảng ánh xạ cho phân tích văn bản: dạng nguyên + gốc chia của động từ / tính từ
const SURFACE = new Map(); const STEMS = new Map(); let MAXLEN = 1; const AFX = { suf: new Map(), pre: new Map() }, SINGLE = new Map();
const GODAN_NEXT = { "う": "わいうえおっ", "く": "かきくけこい", "ぐ": "がぎぐげごい", "す": "さしすせそ", "つ": "たちつてとっ", "ぬ": "なにぬねのん", "ぶ": "ばびぶべぼん", "む": "まみむめもん", "る": "らりるれろっ" };
const IE_ROW = "いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ";
DICT.forEach((d) => {
  const r = d.r.split(/[／;、]\s*/)[0].replace(/^～/, "");
  d.w.split(/;\s*/).forEach((f0) => {
    const w = f0.replace(/^[～〜]|[～〜]$/g, ""); if (!w) return;
    // hậu tố ～者（しゃ）/ tiền tố 来～（らい）: bảng riêng, chỉ dùng khi đứng sau / trước chữ Hán
    const r0 = d.r.split(/[／;、]\s*/)[0];
    if (/^[～〜]/.test(f0) || /[～〜]$/.test(f0) || /^[～〜]|[～〜]$/.test(r0)) { const M = /^[～〜]/.test(f0) || /^[～〜]/.test(r0) ? AFX.suf : AFX.pre; if (!M.has(w)) M.set(w, []); M.get(w).push(d); MAXLEN = Math.max(MAXLEN, w.length); return; }
    if (!SURFACE.has(w)) SURFACE.set(w, d);
    if ([...w].length === 1 && hasKanji(w)) { if (!SINGLE.has(w)) SINGLE.set(w, []); SINGLE.get(w).push(d); }
    MAXLEN = Math.max(MAXLEN, w.length);
    if (!hasKanji(w) || w.length < 2) return;
    const last = w.slice(-1), prev = w.slice(-2, -1);
    if (last === "る" && IE_ROW.includes(prev) && !STEMS.has(w.slice(0, -1))) STEMS.set(w.slice(0, -1), { d, next: null, rs: r.slice(0, -1), stem: w.slice(0, -1) }); // nhóm 2
    if (GODAN_NEXT[last] && !STEMS.has(w.slice(0, -1) + "#" + last)) STEMS.set(w.slice(0, -1) + "#" + last, { d, next: GODAN_NEXT[last], rs: r.slice(0, -1), stem: w.slice(0, -1) });
    if (last === "い" && !"きれい".includes(w) && !STEMS.has(w.slice(0, -1) + "#adj")) STEMS.set(w.slice(0, -1) + "#adj", { d, next: "くかけさそ", rs: r.slice(0, -1), stem: w.slice(0, -1) });
  });
});
// địa danh hay gặp (không có trong danh sách từ vựng JLPT) — để 東京 không bị tách thành 東 + 京
"東京:とうきょう:Tokyo|大阪:おおさか:Osaka|京都:きょうと:Kyoto|北海道:ほっかいどう:Hokkaido|沖縄:おきなわ:Okinawa|名古屋:なごや:Nagoya|横浜:よこはま:Yokohama|福岡:ふくおか:Fukuoka|神戸:こうべ:Kobe|奈良:なら:Nara|広島:ひろしま:Hiroshima|札幌:さっぽろ:Sapporo|仙台:せんだい:Sendai|千葉:ちば:Chiba|埼玉:さいたま:Saitama|神奈川:かながわ:Kanagawa|静岡:しずおか:Shizuoka|新宿:しんじゅく:Shinjuku|渋谷:しぶや:Shibuya|池袋:いけぶくろ:Ikebukuro|上野:うえの:Ueno|浅草:あさくさ:Asakusa|秋葉原:あきはばら:Akihabara|品川:しながわ:Shinagawa|銀座:ぎんざ:Ginza|原宿:はらじゅく:Harajuku|富士山:ふじさん:núi Phú Sĩ|九州:きゅうしゅう:Kyushu|四国:しこく:Shikoku|本州:ほんしゅう:Honshu|関東:かんとう:vùng Kanto|関西:かんさい:vùng Kansai|成田:なりた:Narita|羽田:はねだ:Haneda|中国:ちゅうごく:Trung Quốc|韓国:かんこく:Hàn Quốc|米国:べいこく:Mỹ|英国:えいこく:Anh|東南アジア:とうなんあじあ:Đông Nam Á|田中:たなか:Tanaka (họ)|山田:やまだ:Yamada (họ)|佐藤:さとう:Sato (họ)|鈴木:すずき:Suzuki (họ)|高橋:たかはし:Takahashi (họ)|木村:きむら:Kimura (họ)|中村:なかむら:Nakamura (họ)|小林:こばやし:Kobayashi (họ)|渡辺:わたなべ:Watanabe (họ)".split("|").forEach((x) => {
  const [w, r, m] = x.split(":"); if (SURFACE.has(w)) return; SURFACE.set(w, { w, r, m: m + (/\(họ\)/.test(m) ? "" : " (địa danh)"), lv: "地名", id: w + "|" + r }); MAXLEN = Math.max(MAXLEN, w.length);
});
const stemList = [...STEMS.values()].map((s) => ({ ...s, stem: s.stem || s.d.w.slice(0, -1) }));
stemList.forEach((s) => { if (/^(行く|いく)$/.test(s.d.w) && s.next) s.next += "っ"; }); // 行く → 行って, 行った (bất quy tắc)
// 来る (bất quy tắc): 来て/来た/来ます → き, 来ない/来られる/来よう/来させる → こ
{ const d = DICT.find((x) => x.w === "来る" && x.r === "くる"); if (d) stemList.push({ d, next: "てたま", rs: "き", stem: "来" }, { d, next: "なられよさ", rs: "こ", stem: "来" }); }
const stemByText = new Map(); stemList.forEach((s) => { if (!stemByText.has(s.stem)) stemByText.set(s.stem, []); stemByText.get(s.stem).push(s); });

/* Số + lượng từ: 七時 → しちじ, 三本 → さんぼん, 何人 → なんにん, 一日中 → いちにちじゅう (từ điển đọc từng chữ sẽ sai) */
const NUM = (() => {
  const KD = { "〇": 0, "零": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9 };
  const parse = (s) => {
    s = s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[,，]/g, "");
    if (/^\d+$/.test(s)) return +s;
    let total = 0, sec = 0, cur = 0;
    for (const c of s) {
      if (c in KD) cur = KD[c];
      else if (c === "十") { sec += (cur || 1) * 10; cur = 0; } else if (c === "百") { sec += (cur || 1) * 100; cur = 0; }
      else if (c === "千") { sec += (cur || 1) * 1000; cur = 0; } else if (c === "万") { total += (sec + cur || 1) * 10000; sec = cur = 0; } else return null;
    }
    return total + sec + cur;
  };
  const D1 = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
  const read = (n) => {
    if (n === 0) return "ゼロ"; let o = "";
    if (n >= 10000) { o += read(Math.floor(n / 10000)) + "まん"; n %= 10000; }
    const th = Math.floor(n / 1000); n %= 1000; if (th) o += ({ 1: "", 3: "さん", 8: "はっ" }[th] ?? D1[th]) + (th === 3 ? "ぜん" : "せん");
    const h = Math.floor(n / 100); n %= 100; if (h) o += { 1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" }[h] || D1[h] + "ひゃく";
    const t = Math.floor(n / 10); n %= 10; if (t) o += (t === 1 ? "" : D1[t]) + "じゅう";
    return o + D1[n];
  };
  const P = (a, b, c) => ({ 1: "いっ" + a, 3: "さん" + b, 6: "ろっ" + a, 8: "はっ" + a, 10: "じゅっ" + a, nan: "なん" + b });
  const kg = { 1: "いっかげつ", 6: "ろっかげつ", 8: "はっかげつ", 10: "じゅっかげつ" };
  const C = {
    "本": ["ほん", P("ぽん", "ぼん")], "匹": ["ひき", P("ぴき", "びき")], "杯": ["はい", P("ぱい", "ばい")],
    "分": ["ふん", { 1: "いっぷん", 3: "さんぷん", 4: "よんぷん", 6: "ろっぷん", 8: "はっぷん", 10: "じゅっぷん", nan: "なんぷん" }],
    "冊": ["さつ", { 1: "いっさつ", 8: "はっさつ", 10: "じゅっさつ" }], "歳": ["さい", { 1: "いっさい", 8: "はっさい", 10: "じゅっさい", 20: "はたち" }], "才": ["さい", { 1: "いっさい", 8: "はっさい", 10: "じゅっさい" }],
    "回": ["かい", { 1: "いっかい", 6: "ろっかい", 8: "はっかい", 10: "じゅっかい" }], "階": ["かい", { 1: "いっかい", 3: "さんがい", 6: "ろっかい", 8: "はっかい", 10: "じゅっかい", nan: "なんがい" }],
    "個": ["こ", { 1: "いっこ", 6: "ろっこ", 8: "はっこ", 10: "じゅっこ" }], "軒": ["けん", { 1: "いっけん", 3: "さんげん", 6: "ろっけん", 8: "はっけん", 10: "じゅっけん", nan: "なんげん" }],
    "足": ["そく", { 1: "いっそく", 3: "さんぞく", 8: "はっそく", 10: "じゅっそく", nan: "なんぞく" }], "週間": ["しゅうかん", { 1: "いっしゅうかん", 8: "はっしゅうかん", 10: "じゅっしゅうかん" }],
    "時間": ["じかん", { 4: "よじかん", 7: "しちじかん", 9: "くじかん" }], "時半": ["じはん", { 4: "よじはん", 7: "しちじはん", 9: "くじはん" }], "時": ["じ", { 4: "よじ", 7: "しちじ", 9: "くじ" }],
    "月": ["がつ", { 4: "しがつ", 7: "しちがつ", 9: "くがつ" }], "か月": ["かげつ", kg], "ヶ月": ["かげつ", kg], "カ月": ["かげつ", kg], "ヵ月": ["かげつ", kg],
    "年間": ["ねんかん", { 4: "よねんかん" }], "年": ["ねん", { 4: "よねん" }], "円": ["えん", { 4: "よえん" }], "人": ["にん", { 1: "ひとり", 2: "ふたり", 4: "よにん" }],
    "枚": ["まい", {}], "台": ["だい", {}], "番目": ["ばんめ", {}], "番": ["ばん", {}], "号": ["ごう", {}], "度": ["ど", {}], "点": ["てん", {}], "倍": ["ばい", {}], "名": ["めい", {}],
    "日間": ["にちかん", {}], "曜日": ["ようび", {}], "件": ["けん", { 1: "いっけん", 8: "はっけん", 10: "じゅっけん" }],
    "泊": ["はく", { 1: "いっぱく", 3: "さんぱく", 6: "ろっぱく", 8: "はっぱく", 10: "じゅっぱく", nan: "なんぱく" }],
    "日": ["にち", { 1: "いちにち", 2: "ふつか", 3: "みっか", 4: "よっか", 5: "いつか", 6: "むいか", 7: "なのか", 8: "ようか", 9: "ここのか", 10: "とおか", 14: "じゅうよっか", 20: "はつか", 24: "にじゅうよっか" }],
    "つ": ["", { 1: "ひとつ", 2: "ふたつ", 3: "みっつ", 4: "よっつ", 5: "いつつ", 6: "むっつ", 7: "ななつ", 8: "やっつ", 9: "ここのつ", 10: "とお", nan: "いくつ" }]
  };
  const keys = Object.keys(C).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const RE = new RegExp(`([0-9０-９][0-9０-９,，]*|[〇一二三四五六七八九十百千万]+|何)(${keys.join("|")})(中)?`, "y");
  const cread = (n, c, afterMonth) => {
    const [base, sp] = C[c];
    if (c === "日") { if (afterMonth && n === 1) return "ついたち"; if (sp[n] && (n <= 10 || n === 14 || n === 20 || n === 24)) return sp[n]; if (n > 10 && n % 10 === 4) return read(n - 4) + "よっか"; return read(n) + "にち"; }
    if (c === "歳" && n === 20) return "はたち";
    if (n <= 10) return sp[n] || read(n) + base;
    const last = n % 10;
    if (c === "人") return last === 4 ? read(n - 4) + "よにん" : read(n) + base;
    if (last && sp[last]) return read(n - last) + sp[last];
    if (!last && n % 100 && sp[10]) return read(n).slice(0, -3) + sp[10];
    return read(n) + base;
  };
  // trả về { s, rs } nếu text[i…] là số + lượng từ
  return (text, i) => {
    RE.lastIndex = i; const m = RE.exec(text); if (!m) return null;
    let [all, num, c, chu] = m; const nx = text[i + all.length] || "";
    if (num === "十" && c === "分" && !chu && /[にな]|^で|^だ/.test(nx)) return null; // 十分（じゅうぶん）= đủ
    if (c === "つ" && !/^[一二三四五六七八九十何]$/.test(num)) return null;
    if (chu && !["日", "年", "週間", "時間", "日間"].includes(c)) { all = all.slice(0, -1); chu = ""; }
    let rs;
    if (num === "何") rs = c === "つ" ? "いくつ" : (C[c][1].nan || "なん" + C[c][0]);
    else { const n = parse(num); if (n === null) return null; rs = cread(n, c, text[i - 1] === "月"); }
    if (!hasKanji(all)) return null;
    return { s: all, rs: rs + (chu ? "じゅう" : "") };
  };
})();
function analyze(text) {
  const out = []; let i = 0; let plain = "";
  const flush = () => { if (plain) { out.push({ t: "plain", s: plain }); plain = ""; } };
  while (i < text.length) {
    let hit = null;
    const nm = NUM(text, i);
    if (nm) { // ưu tiên từ điển nếu có từ dài hơn (三日月, 八百屋…)
      let longer = false; for (let len = Math.min(MAXLEN, text.length - i); len > nm.s.length; len--) if (SURFACE.has(text.substr(i, len))) { longer = true; break; }
      if (!longer) { flush(); out.push({ t: "num", s: nm.s, rs: nm.rs }); i += nm.s.length; continue; }
    }
    for (let len = Math.min(MAXLEN, text.length - i); len >= 1; len--) {
      const s = text.substr(i, len);
      const pk = /[一-鿿々0-9０-９〇]/.test(text[i - 1] || ""), nk = /[一-鿿々]/.test(text[i + len] || "");
      // tiền tố (今～, 来～) không dùng khi ngay sau là động từ (今言った, 来て); bỏ 一～（ひと）vì 一 đứng trước chữ Hán thường đọc いち
      const nextVerb = nk && [1, 2].some((L) => stemByText.has(text.substr(i + len, L)));
      const af = pk && AFX.suf.get(s) || !pk && nk && !nextVerb && s !== "一" && AFX.pre.get(s);
      if (af) { let d = af[0]; if (s === "中") d = af.find((x) => /じゅう/.test(x.r) === /[日年界国晩夜体週月中]/.test(text[i - 1] || "")) || d; hit = { t: "word", s, d, rs: d.r.split(/[／;、]\s*/)[0].replace(/^[～〜]|[～〜]$/g, "") }; break; }
      let sd = SURFACE.get(s);
      // chữ Hán đơn có nhiều cách đọc (市 し/いち, 他 た/ほか, 数 すう/かず): chọn từ cấp thấp hơn; cùng cấp thì đứng một mình → âm Kun, trong từ ghép → âm On
      if (sd && SINGLE.has(s) && SINGLE.get(s).length > 1 && KANJI_MAP[s]) {
        const on = String(KANJI_MAP[s].on || "").split(/[・、\s]+/).map(kataToHira), isOn = (d) => on.includes(kataToHira(d.r.split(/[／;、]\s*/)[0]));
        const L = SINGLE.get(s), lo = Math.min(...L.map((d) => LEVELS.indexOf(d.lv))), top = L.filter((d) => LEVELS.indexOf(d.lv) === lo); // từ thông dụng hơn (cấp thấp) trước
        sd = top.find((d) => isOn(d) === (pk || nk)) || top[0];
      }
      if (sd && (len > 1 || hasKanji(s))) { let rs = sd.r.split(/[／;、]\s*/)[0].replace(/^～/, ""); if (s === "何") rs = /^[でだとのじ]/.test(text[i + 1] || "") ? "なん" : "なに"; hit = { t: "word", s, d: sd, rs }; break; }
      const cands = stemByText.get(s);
      if (cands && hasKanji(s)) {
        const nx = text[i + len] || "";
        const c = cands.slice().sort((a, b) => LEVELS.indexOf(a.d.lv) - LEVELS.indexOf(b.d.lv)).find((x) => x.next === null ? /[ますたてなよれらろさせ]/.test(nx) : x.next.includes(nx));
        if (c) { hit = { t: "word", s, d: c.d, rs: c.rs, inflected: true }; break; }
      }
    }
    if (hit) { flush(); out.push(hit); i += hit.s.length; continue; }
    const ch = text[i];
    if (KANJI_MAP[ch]) { flush(); out.push({ t: "kanji", s: ch, k: KANJI_MAP[ch] }); i++; continue; }
    plain += ch; i++;
  }
  flush(); return out;
}
/* ---------- Bộ phân tích hình thái đầy đủ (kuromoji.js, IPADIC ~18 MB) ----------
   Chỉ tải khi mở trang Phân tích văn bản, chạy trong Web Worker (không giật giao diện), dùng được offline sau lần tải đầu.
   Kết hợp với kho từ của trang: từ ghép có trong kho, số + lượng từ (三本, 七時) và vài lỗi đã biết của IPADIC được sửa lại. */
const MORPH = {
  w: null, ready: false, failed: false, p: null, seq: 0, wait: new Map(),
  load() {
    if (MORPH.p) return MORPH.p;
    MORPH.p = new Promise((ok) => {
      try {
        const w = new Worker("vendor/kuromoji/worker.js?v=" + (($("script[src*='app.js']")?.src.split("v=")[1]) || "0")); MORPH.w = w;
        w.onmessage = (e) => { const m = e.data; if ("ready" in m) { MORPH.ready = m.ready; MORPH.failed = !m.ready; ok(m.ready); return; } const cb = MORPH.wait.get(m.id); if (cb) { MORPH.wait.delete(m.id); cb(m); } };
        w.onerror = () => { MORPH.failed = true; ok(false); };
      } catch { MORPH.failed = true; ok(false); }
    });
    return MORPH.p;
  },
  tokenize(text) { return MORPH.load().then((r) => !r ? null : new Promise((ok) => { const id = ++MORPH.seq; MORPH.wait.set(id, (m) => ok(m.toks || null)); MORPH.w.postMessage({ id, text }); })); }
};
const DICT_BY_W = new Map(); DICT.forEach((d) => d.w.split(/;\s*/).forEach((f) => { if (/^[～〜]|[～〜]$/.test(f) || /^[～〜]|[～〜]$/.test(d.r.split(/[／;、]\s*/)[0])) return; /* tiền tố/hậu tố nằm ở AFX */ const w = f; if (!DICT_BY_W.has(w)) DICT_BY_W.set(w, []); DICT_BY_W.get(w).push(d); }));
SURFACE.forEach((d, w) => { if (d.lv === "地名" && !DICT_BY_W.has(w)) DICT_BY_W.set(w, [d]); }); // địa danh, họ người
const MORPH_FIX = { 日本: "にほん", 日本人: "にほんじん", 私: "わたし" };
const PARTICLE = /^(助詞|助動詞|記号)$/;
function analyzeMorph(text, raw) {
  // vị trí từng token trong văn bản
  const T = []; let cur = 0;
  for (const [s, pos, pos1, base, rd] of raw) { const at = text.indexOf(s, cur); if (at < 0) continue; T.push({ s, pos, pos1, base: base === "*" ? s : base, r: kataToHira(rd || ""), i: at }); cur = at + s.length; }
  const bound = new Set(T.map((t) => t.i)); T.forEach((t) => bound.add(t.i + t.s.length));
  const pickD = (list, r) => { if (!list || !list.length) return null; const rr = (d) => kataToHira(d.r.split(/[／;、]\s*/)[0].replace(/^[～〜]|[～〜]$/g, "")); return list.find((d) => rr(d) === r) || list.find((d) => r && r.startsWith(rr(d).slice(0, -1)) && rr(d).length > 1) || list.slice().sort((a, b) => LEVELS.indexOf(a.lv) - LEVELS.indexOf(b.lv))[0]; };
  const out = []; let plainAt = 0;
  const flushTo = (i) => { if (i > plainAt) out.push({ t: "plain", s: text.slice(plainAt, i) }); };
  for (let k = 0; k < T.length; k++) {
    const t = T[k], i = t.i;
    if (i < plainAt) continue;
    // số + lượng từ
    const nm = NUM(text, i);
    if (nm && bound.has(i + nm.s.length) && !(DICT_BY_W.has(text.substr(i, nm.s.length + 1)))) { flushTo(i); out.push({ t: "num", s: nm.s, rs: nm.rs }); plainAt = i + nm.s.length; continue; }
    // từ ghép có trong kho, trùm nhiều token (洗濯物, 打ち合わせ…)
    let hit = null;
    for (let len = Math.min(MAXLEN, text.length - i); len > t.s.length; len--) {
      const s = text.substr(i, len); if (!bound.has(i + len) || !hasKanji(s)) continue;
      const L = DICT_BY_W.get(s); if (L && !/[／;]/.test(L[0].r)) { hit = { t: "word", s, d: L[0], rs: kataToHira(L[0].r.replace(/^[～〜]|[～〜]$/g, "")) }; break; }
    }
    if (!hit) {
      if (!hasKanji(t.s)) {
        // từ kana có nghĩa trong kho (ありがとう, きれい…); bỏ trợ từ
        const L = !PARTICLE.test(t.pos) && [...t.base].length >= 2 && DICT_BY_W.get(t.base);
        if (L) { flushTo(i); out.push({ t: "word", s: t.s, d: L[0], rs: "", kana: true }); plainAt = i + t.s.length; }
        continue;
      }
      let r = t.r; const prev = T[k - 1], next = T[k + 1];
      if (MORPH_FIX[t.s]) r = MORPH_FIX[t.s];
      if (t.s === "何" && next && /^(です|だ|で|の|と|じゃ|でしょ)/.test(next.s)) r = "なん";
      if (t.s === "中" && t.pos1 === "接尾" && prev && /[日年界国晩夜体週月中]$/.test(prev.s)) r = "じゅう";
      if (t.s === "他" && next && next.pos === "助詞") r = "ほか";
      const pk = prev && prev.i + prev.s.length === i && hasKanji(prev.s.slice(-1));
      if (/^行っ/.test(t.s) && /^おこなっ/.test(r) && !(prev && prev.s === "を")) r = "いっ" + r.slice(4); // 去年行った: いった (… を行った mới là おこなった)
      if (t.s === "間" && r === "ま" && prev && (/^(の|この|その|あの|どの)$/.test(prev.s) || prev.pos === "形容詞")) r = "あいだ";
      if (t.s === "後" && r === "ご" && !pk && next && /^(の|で|に|は|から|まで)$/.test(next.s)) r = "あと";
      if (t.s === "語" && r !== "ご" && t.pos === "名詞") r = "ご";
      if (t.s === "薬" && prev && /^(風邪|目|飲み|塗り|粉)$/.test(prev.s)) r = "ぐすり";
      else if (t.s === "薬" && (t.pos1 !== "接尾" || (prev && /^(毎日|毎朝|毎晩|今日|昨日|明日|朝|夜|食後|食前)$/.test(prev.s)))) r = "くすり";
      if (t.s === "親" && !pk && r === "しん") r = "おや";
      if (t.s === "大勢") r = "おおぜい";
      if (t.s === "物" && prev && pk && (prev.pos === "動詞" || /^(洗濯|荷|果|着|履|乗|贈|飲|食|買|読|書|忘|落|編|焼|揚|漬|揃|使い)/.test(prev.s))) r = "もの";
      const d = t.pos1 === "接尾" ? pickD(AFX.suf.get(t.s), r) || pickD(DICT_BY_W.get(t.s), r) : pickD(DICT_BY_W.get(t.s), r) || pickD(DICT_BY_W.get(t.base), null);
      // IPADIC viết づ/ぢ cho vài từ (預ける → あづける): theo kho của trang
      if (d && /[づぢ]/.test(r)) { const r2 = r.replace(/づ/g, "ず").replace(/ぢ/g, "じ"), dr = kataToHira(d.r.split(/[／;、]\s*/)[0]); if (dr.startsWith(r2.slice(0, -1)) && !dr.startsWith(r.slice(0, -1))) r = r2; }
      if (!r) { // IPADIC không biết cách đọc → để chữ Hán rời
        flushTo(i); [...t.s].forEach((ch) => out.push(KANJI_MAP[ch] ? { t: "kanji", s: ch, k: KANJI_MAP[ch] } : { t: "plain", s: ch })); plainAt = i + t.s.length; continue;
      }
      hit = d ? { t: "word", s: t.s, d, rs: r } : { t: "rb", s: t.s, rs: r };
    }
    flushTo(i); out.push(hit); plainAt = i + hit.s.length;
  }
  flushTo(text.length);
  return out;
}
// ruby cho từ có okurigana: tách phần kana trùng ở cuối/đầu
function ruby(surface, reading) {
  if (!reading || !hasKanji(surface) || reading.includes("／")) return esc(surface);
  let s = surface, r = reading, pre = "", post = "";
  const eq = (a, b) => kataToHira(a) === kataToHira(b);
  while (s && r && !isKanji(s[s.length - 1]) && eq(s[s.length - 1], r[r.length - 1])) { post = s.slice(-1) + post; s = s.slice(0, -1); r = r.slice(0, -1); }
  while (s && r && !isKanji(s[0]) && eq(s[0], r[0])) { pre += s[0]; s = s.slice(1); r = r.slice(1); }
  if (!s || !r) return esc(surface);
  return `${esc(pre)}<ruby>${esc(s)}<rt>${esc(r)}</rt></ruby>${esc(post)}`;
}
function furiganaHTML(text, toks) {
  return (toks || analyze(text)).map((tk) => {
    if (tk.t === "rb") return `<span class="tk">${ruby(tk.s, tk.rs)}</span>`;
    if (tk.t === "word") return `<span class="tk" data-word="${esc(tk.d.id)}">${ruby(tk.s, tk.rs)}</span>`;
    if (tk.t === "num") return `<span class="tk">${ruby(tk.s, tk.rs)}</span>`;
    if (tk.t === "kanji") return `<span class="tk kj" data-kanji="${esc(tk.s)}" title="${esc(tk.k.hv)} — ${esc(tk.k.m)}">${esc(tk.s)}</span>`;
    return esc(tk.s);
  }).join("");
}

/* ---------- romaji → hiragana (để tra bằng romaji) ---------- */
const ROMA = { fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", thi: "てぃ", dhi: "でぃ", dhu: "でゅ", she: "しぇ", je: "じぇ", che: "ちぇ", wi: "うぃ", we: "うぇ", va: "ゔぁ", vi: "ゔぃ", vu: "ゔ", ve: "ゔぇ", vo: "ゔぉ", tsa: "つぁ", kya: "きゃ", kyu: "きゅ", kyo: "きょ", sha: "しゃ", shu: "しゅ", sho: "しょ", sya: "しゃ", syu: "しゅ", syo: "しょ", cha: "ちゃ", chu: "ちゅ", cho: "ちょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ", nya: "にゃ", nyu: "にゅ", nyo: "にょ", hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", mya: "みゃ", myu: "みゅ", myo: "みょ", rya: "りゃ", ryu: "りゅ", ryo: "りょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ", ja: "じゃ", ju: "じゅ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ", bya: "びゃ", byu: "びゅ", byo: "びょ", pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ", shi: "し", chi: "ち", tsu: "つ", ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ", sa: "さ", si: "し", su: "す", se: "せ", so: "そ", ta: "た", ti: "ち", tu: "つ", te: "て", to: "と", na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の", ha: "は", hi: "ひ", fu: "ふ", hu: "ふ", he: "へ", ho: "ほ", ma: "ま", mi: "み", mu: "む", me: "め", mo: "も", ya: "や", yu: "ゆ", yo: "よ", ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wo: "を", ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご", za: "ざ", ji: "じ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ", da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ", pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ", a: "あ", i: "い", u: "う", e: "え", o: "お", "-": "ー" };
/* Romaji → kana. Romaji vốn mập mờ: “kinen” có thể là きねん (記念) hoặc きんえん (禁煙, viết chuẩn là kin'en);
   “tokyo/benkyo” thường bỏ trường âm (とうきょう/べんきょう). romajiVariants trả về mọi cách hiểu hợp lý. */
const ROMA_RE = /^[a-zāīūēōâîûêô' -]+$/i;
const isRomaji = (q) => ROMA_RE.test(q) && /[a-zāīūēōâîûêô]/i.test(q);
function romaNorm(q) { return String(q).toLowerCase().replace(/[āâ]/g, "aa").replace(/[īî]/g, "ii").replace(/[ūû]/g, "uu").replace(/[ēê]/g, "ei").replace(/[ōô]/g, "ou").replace(/\s+/g, ""); }
function romajiParse(s, cap = 16) {
  let states = [[0, ""]]; const done = [];
  while (states.length) {
    const next = [];
    for (const [i, out] of states) {
      if (i >= s.length) { done.push(out); continue; }
      const c = s[i], d = s[i + 1];
      if (c === "n" && d === "'") { next.push([i + 2, out + "ん"]); continue; }
      if (c === "n" && d === "n" && (i + 2 >= s.length || !"aiueoy".includes(s[i + 2]))) { next.push([i + 2, out + "ん"]); continue; }
      if (c === "n" && (d === undefined || !"aiueoy".includes(d))) { next.push([i + 1, out + "ん"]); continue; }
      if (c === "m" && d && "bpm".includes(d)) { next.push([i + 1, out + "ん"]); continue; }
      if (d && c === d && !"aiueon".includes(c) && /[a-z]/.test(c)) { next.push([i + 1, out + "っ"]); continue; }
      if (c === "t" && d === "c" && s[i + 2] === "h") { next.push([i + 1, out + "っ"]); continue; }
      let m = null;
      for (const len of [3, 2, 1]) { const part = s.substr(i, len); if (ROMA[part]) { m = [ROMA[part], len]; break; } }
      next.push(m ? [i + m[1], out + m[0]] : [i + 1, out + c]);
      if (c === "n" && d && "aiueoy".includes(d) && !out.endsWith("ん")) next.push([i + 1, out + "ん"]); // kinen → きんえん
    }
    states = next.slice(0, cap);
  }
  return [...new Set(done)];
}
function romajiToKana(input) { return romajiParse(romaNorm(input), 1)[0] || ""; }
const O_ROW = "おこごそぞとどのほぼぽもよろょ", U_ROW = "うくぐすずつづぬふぶぷむゆるゅ", E_ROW = "えけげせぜてでねへべぺめれ";
function longVariants(k, cap = 24) {
  let out = [k];
  for (let i = k.length - 1; i >= 0 && out.length < cap; i--) {
    const ch = k[i], nx = k[i + 1], add = O_ROW.includes(ch) ? "う" : U_ROW.includes(ch) ? "う" : E_ROW.includes(ch) ? "い" : "";
    if (!add || nx === "う" || nx === "い" || nx === "ー" || nx === "ょ" || nx === "ゅ" || nx === "ゃ") continue;
    out = out.concat(out.map((v) => v.slice(0, i + 1) + add + v.slice(i + 1)));
  }
  return [...new Set(out)].slice(0, cap);
}
/* main: cách hiểu trực tiếp (kể cả n/n'); long: thêm trường âm bị bỏ khi gõ (chỉ dùng để khớp nguyên từ) */
function romajiVariants(q) {
  const s = romaNorm(q), main = romajiParse(s).filter((k) => /^[ぁ-ゖー]+$/.test(k));
  const long = [...new Set(main.flatMap((k) => longVariants(k)))].filter((k) => !main.includes(k));
  return { main, long };
}

/* ---------- giọng đọc tiếng Nhật ---------- */
// Phân biệt giọng nam / nữ: ưu tiên dùng 2 giọng khác nhau của thiết bị; nếu thiết bị chỉ có 1 giọng thì đổi cao độ + tốc độ thật rõ.
const MALE_RE = /ichiro|keita|otoya|hattori|daichi|naoki|takumi|kenji|shinji|hiroshi|masaru|male(?!.*female)|男性|ja-jp-x-jac|ja-jp-x-jad/i;
const FEMALE_RE = /haruka|ayumi|sayaka|nanami|kyoko|o-ren|mizuki|aoi|mayu|shiori|nozomi|kaori|female|女性|ja-jp-x-htm|ja-jp-x-jab/i;
const isMaleSpk = (w) => /^(男|父|息子|兄|弟|夫|店長男)/.test(w);
const isFemaleSpk = (w) => /^(女|母|娘|姉|妹|妻)/.test(w);
/* Chấm chất lượng giọng: giọng thần kinh (Edge “Natural/Online”), giọng Premium/Enhanced của Apple, Google > giọng cơ bản */
/* iPhone trả về 2 giọng cùng tên “Kyoko” (thường & Nâng cao) — phân biệt bằng voiceURI */
const isHQApple = (v) => /\.(enhanced|premium)\./i.test(v.voiceURI || "");
const voiceLabel = (v) => v.name + (isHQApple(v) && !/nâng cao|enhanced|premium/i.test(v.name) ? " (Nâng cao)" : "");
function voiceScore(v) {
  const n = v.name + " " + v.voiceURI; let s = 0;
  if (/natural|neural/i.test(n)) s += 100; else if (/online/i.test(n)) s += 90;
  if (/premium|enhanced|プレミアム|拡張|nâng cao|cao cấp/i.test(n)) s += 80; // iPhone/Mac: “(Nâng cao)”, voiceURI ...voice.enhanced/premium...
  if (/eloquence/i.test(n)) s -= 30; // giọng Eloquence của Apple: rất giống máy
  if (/siri/i.test(n)) s += 70;
  if (/google/i.test(n)) s += 60;
  if (/ja[-_]JP/i.test(v.lang)) s += 2; if (v.default) s += 1;
  return s;
}
const VOICE_GOOD = 60;
// âm thanh giọng thật tạo sẵn (audio/<mã>.mp3): nam = Keita, nữ = Nanami, người dẫn = Nanami trầm hơn
const cyrb53 = (str, seed = 0) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); };
let AUDIO_SET = null;
const audioSet = () => AUDIO_SET || (window.NP_AUDIO ? (AUDIO_SET = new Set(String(window.NP_AUDIO).split(" "))) : new Set());
const sayR = (r, w) => { const x = String(r || "").split(/\s*[;；、／]\s*/)[0].replace(/[～〜]/g, "").replace(/[（(][^）)]*[）)]/g, "").trim(); return x || String(w || "").split(/\s*[;；]\s*/)[0]; };
// file từ vựng/câu lẻ (khóa "w") nằm ở audio/w/, danh sách tải sau (audio/w/index.js) để trang mở nhanh
let AUDIO_W = null;
const audioW = () => AUDIO_W || (window.NP_AUDIO_W ? (AUDIO_W = new Set(String(window.NP_AUDIO_W).split(" "))) : null);
const clipURL = (g, text) => {
  const h = cyrb53(g + "|" + text).toString(36);
  if (g === "w") { const w = audioW(); return w && w.has(h) ? "audio/w/" + h + ".mp3" : null; }
  return audioSet().has(h) ? "audio/" + h + ".mp3" : null;
};
setTimeout(() => { const el = document.createElement("script"); el.src = "audio/w/index.js?v=" + (($("script[src*='app.js']")?.src.split("v=")[1]) || ""); el.async = true; document.head.appendChild(el); }, 0);
const tts = {
  rate: store.get("nihongoPro.rate", 0.9),
  pref: store.get("nihongoPro.voices", { m: "", f: "" }),
  natural: store.get("nihongoPro.natural", true), // ưu tiên âm thanh giọng thật tạo sẵn
  _run: 0, _a: null,
  mPitch: store.get("nihongoPro.malePitch", 0.45), // cao độ giọng nam khi chỉ có 1 giọng (0.1 rất trầm … 1 bình thường)
  jaVoices() { const vs = window.speechSynthesis ? speechSynthesis.getVoices() : []; return vs.filter((v) => /^ja([-_]|$)/i.test(v.lang)); },
  voice() { const js = tts.jaVoices(); return js.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null; },
  quality() { const v = tts.voice(); return v ? voiceScore(v) : -1; },
  // trả về { voice, distinct } cho giới tính g ("m" | "f")
  voiceFor(g) {
    const js = tts.jaVoices(); if (!js.length) return { voice: null, distinct: false };
    const byName = (n) => n && (js.find((v) => v.voiceURI === n) || js.find((v) => v.name === n));
    const best = js.slice().sort((a, b) => voiceScore(b) - voiceScore(a));
    const m = byName(tts.pref.m) || best.find((v) => MALE_RE.test(v.name + " " + v.voiceURI));
    const f = byName(tts.pref.f) || best.find((v) => FEMALE_RE.test(v.name + " " + v.voiceURI) && v !== m) || best.find((v) => v !== m);
    const distinct = !!(m && f && m !== f && m.name !== f.name); // 2 bản cùng tên (Kyoko thường/Nâng cao) vẫn là 1 giọng nữ
    if (g === "m") return { voice: m || tts.voice(), distinct };
    return { voice: f || tts.voice(), distinct };
  },
  stop() { tts._run++; if (tts._a) { try { tts._a.pause(); } catch (e) { } } if (window.speechSynthesis) speechSynthesis.cancel(); },
  say(text, opt = {}) {
    const url = tts.natural && !opt.voice && !opt.pitch ? clipURL("w", String(text).trim()) : null;
    if (url) {
      const a = tts._a || (tts._a = new Audio()); let fin = false;
      const end = (fb) => { if (fin) return; fin = true; a.onended = a.onerror = null; if (fb) { tts.say(text, { ...opt, pitch: 1 }); return; } if (opt.onend) opt.onend(); };
      a.onended = () => end(false); a.onerror = () => end(true);
      a.src = url; a.playbackRate = Math.min(2, Math.max(0.5, tts.rate / 0.9));
      const pr = a.play(); if (pr && pr.catch) pr.catch(() => end(true));
      return;
    }
    if (!window.speechSynthesis) { toast("Trình duyệt này không hỗ trợ đọc tiếng Nhật."); return; }
    const u = new SpeechSynthesisUtterance(String(text).replace(/[＿★（）()]/g, " "));
    u.lang = "ja-JP"; const v = opt.voice || tts.voice(); if (v) u.voice = v;
    u.rate = (opt.rate || tts.rate) * (opt.rateMul || 1); u.pitch = opt.pitch || 1;
    if (opt.onend) { u.onend = opt.onend; u.onerror = opt.onend; }
    speechSynthesis.speak(u);
  },
  speakerOpt(who) {
    const g = isMaleSpk(who) ? "m" : isFemaleSpk(who) ? "f" : "";
    if (!g) return { voice: tts.voice(), pitch: 1 }; // người dẫn (ナ, アナ…)
    const { voice, distinct } = tts.voiceFor(g);
    if (distinct) return { voice, pitch: g === "m" ? 0.9 : 1.1 };
    // chỉ có 1 giọng: hạ/nâng cao độ mạnh và đổi nhẹ tốc độ để nghe khác nhau rõ
    return { voice, pitch: g === "m" ? tts.mPitch : 1.6, rateMul: g === "m" ? 0.92 : 1.05 };
  },
  // trình tự nghe kiểu đề thật: đọc câu hỏi trước → hội thoại → đọc lại câu hỏi
  listenSeq(lines, q) {
    lines = lines || []; q = String(q || "").trim();
    if (!q || /^\{\d+\}$/.test(q)) return [...lines];
    if (!lines.length) return [["ナ", q]];
    const seq = [];
    const first = lines[0], introQ = first && /^(ナ|アナ)$/.test(first[0]) && /か[。？?]?$/.test(String(first[1]).trim());
    if (!introQ && !/^質問/.test(q)) seq.push(["ナ", q], ["_pause", 1500]);
    seq.push(...lines, ["_pause", 700], ["ナ", q]);
    return seq;
  },
  dialogue(lines, done) {
    tts.stop();
    // tách từng câu thành đoạn: file giọng thật nếu có, không thì đọc bằng giọng máy
    const segs = [];
    lines.forEach(([who, text]) => {
      if (who === "_pause") { segs.push({ pause: +text || 800 }); return; }
      const g = isMaleSpk(who) ? "m" : isFemaleSpk(who) ? "f" : "n";
      const nm = g === "n" && String(text).match(/^(\d)、([\s\S]+)$/);
      const parts = nm ? [nm[1] + "、", nm[2]] : [text];
      parts.forEach((t) => segs.push({ who, text: t, url: tts.natural ? clipURL(g, t) : null }));
    });
    if (segs.some((x) => !x.url && !x.pause) && !tts.voice() && window.speechSynthesis) toast("Không tìm thấy giọng tiếng Nhật trên thiết bị — âm thanh có thể không chuẩn.");
    const run = tts._run;
    const next = (i) => {
      if (run !== tts._run) return;
      if (i >= segs.length) { if (done) done(); return; }
      const sg = segs[i];
      if (sg.pause) { setTimeout(() => next(i + 1), sg.pause); return; }
      if (sg.url) {
        const a = tts._a || (tts._a = new Audio());
        let moved = false;
        const go = (fallback) => { if (moved) return; moved = true; a.onended = a.onerror = null; if (fallback) tts.say(sg.text, { ...tts.speakerOpt(sg.who), onend: () => next(i + 1) }); else setTimeout(() => next(i + 1), 350); };
        a.onended = () => go(false); a.onerror = () => go(true);
        a.src = sg.url; a.playbackRate = Math.min(2, Math.max(0.5, tts.rate / 0.9));
        const pr = a.play(); if (pr && pr.catch) pr.catch(() => go(true));
      } else tts.say(sg.text, { ...tts.speakerOpt(sg.who), onend: () => next(i + 1) });
    };
    next(0);
  }
};
if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { }; }
function voiceSettings() {
  const js = tts.jaVoices();
  const opts = (sel) => `<option value="">Tự động</option>${js.slice().sort((a, b) => voiceScore(b) - voiceScore(a)).map((v) => `<option value="${esc(v.voiceURI || v.name)}" ${(v.voiceURI || v.name) === sel || (v.name === sel && !js.some((x) => x.voiceURI === sel)) ? "selected" : ""}>${voiceScore(v) >= VOICE_GOOD ? "⭐ " : ""}${esc(voiceLabel(v))}</option>`).join("")}`;
  const auto = tts.voiceFor("m");
  const names = new Set(js.map((v) => v.name)).size;
  openModal(`<h2>Giọng đọc</h2>
  <label class="field"><input type="checkbox" data-natural ${tts.natural ? "checked" : ""}> 🎙 Dùng <b>giọng người thật</b> (nam: Keita, nữ: Nanami — âm thanh tạo sẵn, nghe giống nhau trên mọi máy)</label> <button class="secondary-btn" data-voice-test="nat">▶ Nghe thử</button>
  <p class="tiny muted">Áp dụng cho bài nghe, đề thi, từ vựng, câu ví dụ, bài đọc, bảng chữ cái và từ điển. Chỉ văn bản bạn tự nhập ở “Phân tích văn bản” và từ hiếm trong từ điển dùng giọng của thiết bị bên dưới.</p>
  <p class="muted tiny">Thiết bị này có <b>${js.length}</b> giọng tiếng Nhật. ${!js.length ? "Không tìm thấy giọng tiếng Nhật — hãy cài thêm theo mẹo bên dưới." : auto.distinct ? "Đang dùng 2 giọng khác nhau cho nam và nữ." : names > 1 ? "Chưa nhận ra giọng nam/nữ — hãy chọn thử bên dưới." : `Trình duyệt chỉ cho dùng 1 giọng (${esc(js[0].name)}) nên lời nhân vật nam được đọc bằng giọng này hạ trầm xuống. Chỉnh độ trầm ở thanh bên dưới.`}</p>
  ${js.length ? `<label class="field">Giọng nam <select data-voice-pick="m">${opts(tts.pref.m)}</select></label> <button class="secondary-btn" data-voice-test="m">▶ Nghe thử</button>
  <label class="field">Giọng nữ <select data-voice-pick="f">${opts(tts.pref.f)}</select></label> <button class="secondary-btn" data-voice-test="f">▶ Nghe thử</button>` : ""}
  ${js.length && !auto.distinct ? `<label class="field">Độ trầm giọng nam <input type="range" min="0.1" max="1" step="0.05" value="${tts.mPitch}" data-male-pitch> <span class="tiny muted">trầm ← → bình thường</span></label> <button class="secondary-btn" data-voice-test="m">▶ Nghe thử giọng nam</button>` : ""}
  <p class="tiny muted">⭐ = giọng chất lượng cao (gần giọng người thật). ${tts.quality() >= VOICE_GOOD ? "Thiết bị này đã có giọng chất lượng cao và trang tự dùng giọng đó." : "Thiết bị này chỉ có giọng cơ bản — xem cách lấy giọng tự nhiên ở mục Nghe hiểu."}</p>
  ${js.length ? `<details class="voice-diag"><summary class="tiny">Danh sách giọng trình duyệt cho phép dùng (${js.length})</summary><ul>${js.slice().sort((a, b) => voiceScore(b) - voiceScore(a)).map((v) => `<li><button class="icon-btn sm" data-voice-try="${esc(v.voiceURI || v.name)}" aria-label="Nghe thử">▶</button> <b>${esc(voiceLabel(v))}</b> <small class="muted">${esc(v.voiceURI || "")} · ${esc(v.lang)}${v.localService === false ? " · online" : ""}</small></li>`).join("")}</ul>
   <p class="tiny muted">Trên iPhone/iPad, Safari có thể chỉ cho trang web thấy một số giọng đã tải. Nếu thiếu Otoya/O-ren: thử Cài đặt › Ứng dụng › Safari › Nâng cao › “Bảo vệ nâng cao khỏi theo dõi và lấy dấu vân tay” → chọn chỉ “Duyệt web riêng tư”, rồi đóng hẳn tab và mở lại trang.</p></details>` : ""}
  <p class="tiny muted">Mẹo: Windows/Edge thường có Nanami (nữ) và Keita (nam); macOS/iPhone có Kyoko (nữ) và Otoya (nam) — tải thêm trong Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Nhật. Android: cài “Speech Services by Google” và tải gói tiếng Nhật.</p>`);
}
document.addEventListener("change", (e) => { const t = e.target.closest("[data-natural]"); if (!t) return; tts.natural = t.checked; store.set("nihongoPro.natural", tts.natural); });
document.addEventListener("input", (e) => { const t = e.target.closest("[data-male-pitch]"); if (!t) return; tts.mPitch = +t.value; store.set("nihongoPro.malePitch", tts.mPitch); });
document.addEventListener("change", (e) => { const t = e.target.closest("[data-voice-pick]"); if (!t) return; tts.pref[t.dataset.voicePick] = t.value; store.set("nihongoPro.voices", tts.pref); });
document.addEventListener("click", (e) => {
  const vt = e.target.closest("[data-voice-try]"); if (vt) { tts.stop(); const v = tts.jaVoices().find((x) => (x.voiceURI || x.name) === vt.dataset.voiceTry); tts.say("こんにちは。日本語の勉強を始めましょう。", { voice: v }); return; }
  const t = e.target.closest("[data-voice-test]"); if (t) { tts.stop(); const g = t.dataset.voiceTest; if (g === "nat") { tts.dialogue([["男", "すみません、これは何ですか。"], ["女", "それは日本のお茶です。"]]); return; } tts.dialogue([[g === "m" ? "男" : "女", g === "m" ? "こんにちは。男の人の声です。" : "こんにちは。女の人の声です。"]]); return; }
  if (e.target.closest("[data-voice-settings]")) voiceSettings();
});

/* ---------- kana ---------- */
const KANA = (() => {
  const rows = [["a", "i", "u", "e", "o"], ["ka", "ki", "ku", "ke", "ko"], ["sa", "shi", "su", "se", "so"], ["ta", "chi", "tsu", "te", "to"], ["na", "ni", "nu", "ne", "no"], ["ha", "hi", "fu", "he", "ho"], ["ma", "mi", "mu", "me", "mo"], ["ya", "", "yu", "", "yo"], ["ra", "ri", "ru", "re", "ro"], ["wa", "", "", "", "wo"], ["n", "", "", "", ""]];
  const hira = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもや　ゆ　よらりるれろわ　　　をん　　　　";
  const dRows = [["ga", "gi", "gu", "ge", "go"], ["za", "ji", "zu", "ze", "zo"], ["da", "ji", "zu", "de", "do"], ["ba", "bi", "bu", "be", "bo"], ["pa", "pi", "pu", "pe", "po"]];
  const dHira = "がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ";
  const yBase = [["き", "k"], ["し", "sh"], ["ち", "ch"], ["に", "n"], ["ひ", "h"], ["み", "m"], ["り", "r"], ["ぎ", "g"], ["じ", "j"], ["び", "b"], ["ぴ", "p"]];
  const toKata = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const build = (kana, roma) => roma.flat().map((r, i) => [kana[i] === "　" ? "" : kana[i], r]);
  const basic = build(hira, rows), daku = build(dHira, dRows);
  const yoon = yBase.map(([k, r]) => [[k + "ゃ", r === "sh" || r === "ch" || r === "j" ? r + "a" : r + "ya"], [k + "ゅ", r === "sh" || r === "ch" || r === "j" ? r + "u" : r + "yu"], [k + "ょ", r === "sh" || r === "ch" || r === "j" ? r + "o" : r + "yo"]]).flat();
  const conv = (arr) => arr.map(([k, r]) => [toKata(k), r]);
  const extra = [["ファ", "fa"], ["フィ", "fi"], ["フェ", "fe"], ["フォ", "fo"], ["ティ", "ti"], ["ディ", "di"], ["トゥ", "tu"], ["ドゥ", "du"], ["ウィ", "wi"], ["ウェ", "we"], ["ウォ", "wo"], ["ヴァ", "va"], ["ジェ", "je"], ["チェ", "che"], ["シェ", "she"]];
  return { hiragana: { basic, daku, yoon }, katakana: { basic: conv(basic), daku: conv(daku), yoon: conv(yoon), extra } };
})();

/* ---------- trạng thái giao diện ---------- */
const ui = { kanaType: "hiragana", showRoma: true, level: store.get("nihongoPro.level", "N5"), furigana: true, translate: false };
function setLevel(lv) { ui.level = lv; store.set("nihongoPro.level", lv); }
const levelChips = (attr, active, list = LEVELS) => `<div class="toolbar" role="tablist">${list.map((l) => `<button class="chip ${l === active ? "active" : ""}" ${attr}="${l}">${l === "START" ? "Nhập môn" : l === "JY" ? "Thường dụng khác" : l}</button>`).join("")}</div>`;
const pageHead = (eyebrow, title, lead) => `<span class="eyebrow">${eyebrow}</span><h1 class="page-title">${title}</h1>${lead ? `<p class="page-lead">${lead}</p>` : ""}`;
const speakBtn = (text) => `<button class="icon-btn sm" data-say="${esc(text)}" aria-label="Nghe">🔊</button>`;
function main(html) { const m = $("#main"); m.innerHTML = html + `<footer>© Nihongo Pro · Giải thích bằng tiếng Việt · Không liên kết với JLPT/JEES/Japan Foundation<br>Dữ liệu: danh sách JLPT của Jonathan Waller (CC BY), JMdict & KANJIDIC2 © EDRDG (CC BY-SA 4.0), nét viết KanjiVG © Ulrich Apel (CC BY-SA 3.0), nhận dạng chữ viết tay KanjiCanvas (MIT), phân tích văn bản kuromoji.js + IPADIC (Apache 2.0), giọng đọc bài nghe Microsoft Neural TTS (Keita, Nanami)</footer>`; m.focus({ preventScroll: true }); window.scrollTo(0, 0); }

/* ---------- các trang ---------- */
const views = {};

views.home = () => {
  const lv = currentLevel();
  const due = Object.values(P.srs).filter((c) => c.due <= Date.now()).length;
  main(`
  <section class="hero"><div><span class="eyebrow">${(h=>h>=4&&h<11?"おはようございます":h>=11&&h<18?"こんにちは":"こんばんは")(new Date().getHours())}、${esc(activeProfile().name)} ${esc(activeProfile().avatar)}</span><h1>Từ bảng chữ cái<br>đến JLPT N1</h1>
  <p>Lộ trình rõ ràng, giải thích bằng tiếng Việt, tra từ – phân tích văn bản, luyện nghe đọc và thi thử JLPT có hẹn giờ, chấm điểm.</p>
  <div class="inline-actions left"><a class="primary-btn" href="#/path">Học tiếp ${lv === "START" ? "Nhập môn" : lv} →</a><a class="ghost-btn" href="#/exam">Thi thử JLPT</a></div></div>
  <div class="hero-art" aria-hidden="true">あ<br><span>日</span></div></section>
  <section class="stats-grid">
   <article class="stat-card"><span>⭐</span><b>${P.xp}</b><small>XP tích lũy</small></article>
   <article class="stat-card"><span>📚</span><b>${P.completed.length}</b><small>Bài đã hoàn thành</small></article>
   <article class="stat-card"><span>🧠</span><b>${P.known.length}</b><small>Từ đã thuộc</small></article>
   <article class="stat-card"><span>🔁</span><b>${due}</b><small>Thẻ cần ôn hôm nay</small></article>
  </section>
  <div class="section-head"><div><span class="eyebrow">YOUR LEARNING PATH</span><h2>Lộ trình từ số 0 đến N1</h2></div><a class="text-btn" href="#/path">Xem tất cả →</a></div>
  <section class="level-grid">${LEVELS.map((l) => levelCard(l)).join("")}</section>
  <div class="section-head"><div><span class="eyebrow">TOOLS</span><h2>Công cụ học tập</h2></div></div>
  <section class="quick-grid">
   <a class="quick-card" href="#/kana"><span>あ</span><b>Bảng chữ cái</b><small>Hiragana, Katakana, âm ghép</small></a>
   <a class="quick-card" href="#/dict"><span>🔎</span><b>Tra từ điển</b><small>Kanji, kana, romaji, tiếng Việt</small></a>
   <a class="quick-card" href="#/text"><span>📄</span><b>Phân tích văn bản</b><small>Dán đoạn văn, thêm furigana</small></a>
   <a class="quick-card" href="#/grammar"><span>文</span><b>Ngữ pháp</b><small>Cách chia, ví dụ, giải thích</small></a>
   <a class="quick-card" href="#/minna"><span>📗</span><b>Theo sách Minna</b><small>Từ vựng, ngữ pháp, kiểm tra tự gõ theo bài</small></a>
   <a class="quick-card" href="#/reading"><span>📖</span><b>Đọc hiểu</b><small>Bài đọc theo cấp độ</small></a>
   <a class="quick-card" href="#/listening"><span>🎧</span><b>Nghe hiểu</b><small>Hội thoại có câu hỏi</small></a>
   <a class="quick-card" href="#/quiz"><span>✍️</span><b>Luyện tập JLPT</b><small>Trắc nghiệm nhanh</small></a>
   <a class="quick-card" href="#/exam"><span>📝</span><b>Thi thử JLPT</b><small>Đề mô phỏng & đề của bạn</small></a>
  </section>`);
};
function levelCard(l) {
  const done = unitsDone(l), n = unitCount(l), i = LEVEL_INFO[l];
  return `<article class="level-card"><span class="level-tag">${l === "START" ? "BEGINNER" : l}</span><h3>${i.name}</h3><b>${i.sub}</b><p>${i.desc}</p>
  <div class="progress-track"><div class="progress-fill" style="width:${done / n * 100}%"></div></div><small class="muted">${done}/${n} bài · ${(C.vocab[l] || []).length} từ · ${(C.grammar[l] || []).length} mẫu ngữ pháp${K[l] ? ` · ${K[l].length} kanji` : ""}</small>
  <a class="secondary-btn full" href="#/path/${l}">Mở lộ trình →</a></article>`;
}

/* Bảng chữ cái */
views.kana = () => {
  const T = KANA[ui.kanaType];
  const grid = (arr, cols) => `<div class="kana-grid c${cols}">${arr.map(([k, r]) => k ? `<button class="kana-cell" data-say="${esc(k)}"><b>${k}</b>${ui.showRoma ? `<small>${r}</small>` : ""}</button>` : `<span class="kana-cell empty"></span>`).join("")}</div>`;
  main(`${pageHead("KANA", "Bảng chữ cái", "Bấm vào chữ để nghe phát âm. Học xong bảng cơ bản (清音), chuyển sang âm đục (濁音), bán đục (半濁音) và âm ghép (拗音).")}
  <div class="toolbar"><button class="chip ${ui.kanaType === "hiragana" ? "active" : ""}" data-kana="hiragana">ひらがな Hiragana</button><button class="chip ${ui.kanaType === "katakana" ? "active" : ""}" data-kana="katakana">カタカナ Katakana</button>
  <button class="chip" data-toggle-roma>${ui.showRoma ? "Ẩn romaji" : "Hiện romaji"}</button><a class="chip" href="#/kanaquiz">🎯 Kiểm tra nhanh</a></div>
  <article class="content-card"><h2>清音 — Âm cơ bản</h2>${grid(T.basic, 5)}</article>
  <article class="content-card"><h2>濁音・半濁音 — Âm đục, bán đục</h2><p class="muted">Thêm dấu ゛(dakuten) → âm đục; thêm ゜(handakuten) vào hàng は → âm p.</p>${grid(T.daku, 5)}</article>
  <article class="content-card"><h2>拗音 — Âm ghép</h2><p class="muted">Chữ hàng い + や／ゆ／よ viết nhỏ.</p>${grid(T.yoon, 3)}</article>
  ${T.extra ? `<article class="content-card"><h2>Âm mở rộng (Katakana)</h2><p class="muted">Dùng cho từ mượn: ファイル, パーティー…</p>${grid(T.extra, 5)}</article>` : ""}
  <article class="content-card"><h2>Lưu ý phát âm</h2><ul class="notes">
   <li><b>っ／ッ nhỏ</b> (âm ngắt): ngừng một nhịp trước phụ âm sau — きって (kitte: tem).</li>
   <li><b>Trường âm</b>: kéo dài nguyên âm — おばさん (cô) ≠ おばあさん (bà). Katakana dùng ー: コーヒー.</li>
   <li><b>ん</b> là một âm tiết riêng: しんぶん (shi-n-bu-n).</li>
   <li>Trợ từ は đọc “wa”, へ đọc “e”, を đọc “o”.</li></ul></article>`);
};
/* Kiểm tra nhanh bảng chữ cái: chọn nhóm (cơ bản / âm đục / âm ghép / tất cả) và số câu; 3 dạng câu hỏi */
const KQ_GROUPS = [["all", "Tất cả", "Trộn đều cơ bản, âm đục, âm ghép"], ["basic", "Âm cơ bản", "あ → ん"], ["daku", "Âm đục ゛ ゜", "が, ざ, だ, ば, ぱ…"], ["yoon", "Âm ghép", "きゃ, しゅ, ちょ, ぎゃ…"]];
let kqN = store.get("nihongoPro.kqN", 40);
function kanaQuestions(type, group, n) {
  const T = KANA[type], ok = (x) => x[0];
  const G = { basic: T.basic.filter(ok), daku: T.daku.filter(ok), yoon: [...T.yoon, ...(T.extra || [])].filter(ok) };
  let picks;
  if (group === "all") { // ~40% cơ bản, 30% âm đục, 30% âm ghép
    const nb = Math.round(n * 0.4), nd = Math.round(n * 0.3), ny = n - nb - nd;
    const take = (arr, m) => Array.from({ length: Math.ceil(m / arr.length) }, () => shuffle(arr.slice())).flat().slice(0, m).map((x) => [x, arr]);
    picks = shuffle([...take(G.basic, nb), ...take(G.daku, nd), ...take(G.yoon, ny)]);
  } else {
    const arr = G[group]; picks = Array.from({ length: Math.ceil(n / arr.length) }, () => shuffle(arr.slice())).flat().slice(0, n).map((x) => [x, arr]);
  }
  const all = [...G.basic, ...G.daku, ...G.yoon];
  // đáp án nhiễu: ưu tiên cùng nhóm + chữ dễ nhầm (か↔が, きゃ↔きゅ, cùng hàng/cùng nguyên âm)
  const confus = ([k, r], arr) => {
    const near = all.filter((x) => x[1] !== r && x[0] !== k && (x[1][0] === r[0] || x[1].slice(-1) === r.slice(-1) || x[0][0] === k[0]));
    const same = arr.filter((x) => x[1] !== r && x[0] !== k);
    const snd = (x) => /^[をヲ]$/.test(x[0]) ? "o" : x[1]; // を đọc như お → không để chung một câu
    const out = []; const seenR = new Set([r, snd([k, r])]);
    for (const x of [...shuffle(near), ...shuffle(same), ...shuffle(all)]) { if (seenR.has(x[1]) || seenR.has(snd(x))) continue; seenR.add(x[1]); seenR.add(snd(x)); out.push(x); if (out.length === 3) break; }
    return out;
  };
  return picks.map(([[k, r], arr], i) => {
    const ds = confus([k, r], arr), t = i % 3;
    if (t === 1) return { q: `Chữ nào đọc là “<b>${esc(r)}</b>”?`, c: [k, ...ds.map((x) => x[0])], a: 0, ex: `${k} = ${r}`, say: k, html: true, big: true };
    if (t === 2) return { q: `🎧 Nghe và chọn chữ đúng`, c: [k, ...ds.map((x) => x[0])], a: 0, ex: `${k} = ${r}`, say: k, autoSay: true, html: true, big: true };
    return { q: `<span class="jp-big">${k}</span> đọc là?`, c: [r, ...ds.map((x) => x[1])], a: 0, ex: `${k} = ${r}`, say: k, html: true };
  });
}
views.kanaquiz = (group, n) => {
  if (group && KQ_GROUPS.some((g) => g[0] === group)) {
    n = Math.min(100, Math.max(10, +n || kqN));
    const name = ui.kanaType === "hiragana" ? "Hiragana" : "Katakana";
    return runQuiz({ title: `Kiểm tra ${name} · ${KQ_GROUPS.find((g) => g[0] === group)[1]}`, back: "#/kanaquiz", qs: kanaQuestions(ui.kanaType, group, n), xp: 1, tag: `kana-${ui.kanaType}-${group}` });
  }
  main(`<a class="text-btn" href="#/kana">← Bảng chữ cái</a>${pageHead("KANA QUIZ", "Kiểm tra nhanh bảng chữ cái", "3 dạng câu: nhìn chữ → cách đọc, cách đọc → chữ, và nghe → chọn chữ. Đáp án nhiễu là các chữ dễ nhầm.")}
  <div class="toolbar"><button class="chip ${ui.kanaType === "hiragana" ? "active" : ""}" data-kqtype="hiragana">ひらがな Hiragana</button><button class="chip ${ui.kanaType === "katakana" ? "active" : ""}" data-kqtype="katakana">カタカナ Katakana</button></div>
  <div class="toolbar"><span class="muted">Số câu:</span>${[30, 40, 50].map((m) => `<button class="chip ${kqN === m ? "active" : ""}" data-kqn="${m}">${m}</button>`).join("")}</div>
  <section class="quick-grid">${KQ_GROUPS.map(([g, t, d]) => `<a class="quick-card" href="#/kanaquiz/${g}" data-kqgo="${g}"><b>${t}</b><small>${d}</small></a>`).join("")}</section>`);
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-kqtype]"); if (t) { ui.kanaType = t.dataset.kqtype; views.kanaquiz(); return; }
  const m = e.target.closest("[data-kqn]"); if (m) { kqN = +m.dataset.kqn; store.set("nihongoPro.kqN", kqN); $$("[data-kqn]").forEach((x) => x.classList.toggle("active", x === m)); }
});

/* Lộ trình */
const unitTitle = (d) => d.grammar.length ? d.grammar.map((x) => esc(x[0])).join(" ／ ") : `Từ vựng ${esc(d.vocab[0] ? d.vocab[0][0] : "")} … ${esc(d.vocab.length ? d.vocab[d.vocab.length - 1][0] : "")}`;
const LESSON_VQ = 12;
const lessonQCount = (lv, u) => { const d = unitData(lv, u); return Math.min(LESSON_VQ, d.vocab.length) + d.grammar.length * 2; };
function unitData(lv, u) {
  const v = C.vocab[lv] || [], g = C.grammar[lv] || [];
  const n = unitCount(lv), vs = Math.ceil(v.length / n), gs = g.length / n;
  return { vocab: v.slice(u * vs, (u + 1) * vs), grammar: g.slice(Math.round(u * gs), Math.round((u + 1) * gs)) };
}
views.path = (lv) => {
  lv = LEVELS.includes(lv) ? lv : (ui.level === "START" || LEVELS.includes(ui.level) ? ui.level : "N5");
  setLevel(lv);
  const rows = Array.from({ length: unitCount(lv) }, (_, u) => {
    const d = unitData(lv, u), done = P.completed.includes(`${lv}:${u}`);
    return `<a class="lesson-row" href="#/lesson/${lv}/${u}"><div class="lesson-num ${done ? "done" : ""}">${done ? "✓" : u + 1}</div><div><b>Bài ${u + 1} · ${unitTitle(d)}</b><small>${d.vocab.length} từ vựng · ${d.grammar.length} mẫu ngữ pháp · bài kiểm tra 6 câu</small></div><span class="text-btn">${done ? "Ôn lại" : "Học"} →</span></a>`;
  }).join("");
  main(`${pageHead("LEARNING PATH", "Lộ trình học", "Mỗi bài khoảng 25 từ vựng kèm mẫu ngữ pháp và bài kiểm tra ngắn. Đạt ≥ 5/6 câu để hoàn thành bài.")}
  ${levelChips("data-path", lv)}
  <article class="content-card"><h2>${LEVEL_INFO[lv].name} — ${LEVEL_INFO[lv].sub}</h2><p class="muted">${LEVEL_INFO[lv].desc}</p>${lv === "START" ? `<p>👉 Bắt đầu bằng <a href="#/kana">bảng chữ cái Hiragana & Katakana</a> trước khi vào bài 1.</p>` : ""}</article>
  <section class="lesson-list">${rows}</section>`);
};
views.lesson = (lv, u) => {
  u = +u; if (!LEVELS.includes(lv) || !(u >= 0 && u < unitCount(lv))) return go("#/path");
  const d = unitData(lv, u);
  main(`<a class="text-btn" href="#/path/${lv}">← ${LEVEL_INFO[lv].name}</a>${pageHead(lv + " · BÀI " + (u + 1), unitTitle(d), "")}
  <article class="content-card"><h2>① Từ vựng</h2><div class="table-wrap"><table class="vocab-table"><thead><tr><th>Từ</th><th>Cách đọc</th><th>Nghĩa</th><th></th></tr></thead><tbody>
  ${d.vocab.map((w) => vocabRow(w)).join("")}</tbody></table></div>
  <button class="secondary-btn" data-add-srs="${esc(d.vocab.map((w) => w[0] + "|" + w[1]).join("§"))}">＋ Thêm cả bài vào thẻ ôn tập</button></article>
  ${d.grammar.length ? `<article class="content-card"><h2>② Ngữ pháp</h2>${d.grammar.map((g) => grammarCard(g, true)).join("")}</article>` : ""}
  <article class="content-card"><h2>③ Kiểm tra</h2><p class="muted">${lessonQCount(lv, u)} câu từ nội dung bài này (nghĩa, cách đọc, nghe, ngữ pháp). Đạt ≥ 80% để hoàn thành bài và nhận 20 XP.</p><a class="primary-btn" href="#/lessonquiz/${lv}/${u}">Làm bài kiểm tra →</a></article>
  <div class="inline-actions">${u > 0 ? `<a class="ghost-btn dark" href="#/lesson/${lv}/${u - 1}">← Bài trước</a>` : ""}${u < unitCount(lv) - 1 ? `<a class="ghost-btn dark" href="#/lesson/${lv}/${u + 1}">Bài sau →</a>` : ""}</div>`);
};
views.lessonquiz = (lv, u) => {
  u = +u; const d = unitData(lv, u); if (!d.vocab.length) return go("#/path");
  const allV = C.vocab[lv], allG = (C.grammar[lv] || []).length >= 8 ? C.grammar[lv] : LEVELS.flatMap((l) => C.grammar[l]);
  const modes = ["mean", "read", "jp", "listen"];
  const vq = sample(d.vocab, Math.min(LESSON_VQ, d.vocab.length)).map((w, i) => { const m = modes[i % 4]; return vocabQ(w, allV, m === "read" && !hasKanji(w[0]) ? "mean" : m, lv); });
  const gq = d.grammar.flatMap((g, i) => [grammarQ(g, allG, "mean"), grammarQ(g, allG, i % 2 ? "which" : "fill")]);
  const qs = shuffle([...vq, ...gq]);
  runQuiz({ title: `${lv} · Bài ${u + 1} — Kiểm tra`, back: `#/lesson/${lv}/${u}`, qs, xp: 2, tag: `lesson ${lv}:${u}`,
    onFinish(score, total) {
      if (score >= Math.ceil(total * 0.8) && !P.completed.includes(`${lv}:${u}`)) { P.completed.push(`${lv}:${u}`); addXP(20); return "🎉 Hoàn thành bài! +20 XP"; }
      return score >= Math.ceil(total * 0.8) ? "Bạn đã hoàn thành bài này trước đó." : "Chưa đạt — xem lại bài và thử lại nhé.";
    } });
};
/* Cách đọc: mỗi cách đọc (ngăn bởi “;”) trên một dòng, không ngắt giữa chữ kana */
const readHTML = (r) => String(r || "").split(/\s*;\s*/).map((x) => `<span class="rd">${esc(x)}</span>`).join("");
function vocabRow(w) {
  const id = w[0] + "|" + w[1], known = P.known.includes(id);
  return `<tr><td class="jp-cell">${readHTML(w[0])}</td><td class="read-cell">${readHTML(w[1])}</td><td>${meanHTML(w[2])}</td><td class="nowrap">${speakBtn(sayR(w[1], w[0]))}<button class="icon-btn sm ${known ? "on" : ""}" data-known="${esc(id)}" aria-label="Đánh dấu đã thuộc" title="Đã thuộc">${known ? "✓" : "☆"}</button></td></tr>`;
}
/* Nhóm ngữ pháp (grammar-groups.js): "CẤP:mẫu" → mẫu; mẫu → nhóm */
const GG = window.NP_GRAMMAR_GROUPS || [], MINNA = window.NP_MINNA || [];
const GKEY = {}; LEVELS.forEach((l) => (C.grammar[l] || []).forEach((g) => { GKEY[l + ":" + g[0]] = g; }));
const GOF = {}; GG.forEach((gr, gi) => gr.m.forEach((k) => { const i = k.indexOf(":"), p = k.slice(i + 1); if (!GOF[p]) GOF[p] = { gi, lv: k.slice(0, i) }; }));
const lvName = (l) => l === "START" ? "Nhập môn" : l;
function grammarCard(g, open) {
  const [p, m, f, n, ex] = g; const go_ = GOF[p];
  return `<details class="grammar-card" ${open ? "open" : ""}><summary><b class="jp">${esc(p)}</b><span>${esc(m)}</span></summary>
  <div class="g-body"><p><span class="tag">Cách chia</span> <span class="jp-inline">${esc(f)}</span></p><p><span class="tag">Ghi chú</span> ${esc(n)}</p>${go_ ? `<p><span class="tag">Nhóm</span> <a href="#/grammar/${go_.lv}/nhom/${go_.gi}">${esc(GG[go_.gi].t)}</a></p>` : ""}
  <ul class="examples">${ex.map(([j, v]) => `<li><div class="jp-inline">${furiganaHTML(j)} ${speakBtn(j)}</div><small>${esc(v)}</small></li>`).join("")}</ul></div></details>`;
}

/* Tra từ điển */
views.dict = (q) => {
  q = q ? decodeURIComponent(q) : "";
  main(`${pageHead("DICTIONARY", "Tra từ điển", "Gõ chữ Hán, kana, romaji (vd: taberu) hoặc tiếng Việt (vd: ăn, “lam viec”). Tìm trong từ vựng, kanji và ngữ pháp của trang; có nút mở từ điển trực tuyến đầy đủ.")}
  <form class="search-box" id="dictForm"><input id="dictQ" type="search" value="${esc(q)}" placeholder="Ví dụ: 勉強, べんきょう, benkyou, học" autocomplete="off" autocapitalize="off"><button class="icon-btn" type="button" data-hw-open title="Vẽ tay tra kanji" aria-label="Vẽ tay tra kanji">✍️</button><button class="primary-btn" type="submit">Tra</button></form>
  <div id="dictResult"></div>`);
  $("#dictForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#dictQ").value.trim(); history.replaceState(null, "", "#/dict/" + encodeURIComponent(v)); renderDict(v); });
  $("#dictQ").addEventListener("input", (e) => renderDict(e.target.value.trim()));
  renderDict(q);
};
/* Dạng chia → dạng từ điển (行った → 行く, いきました → いく, 食べたくない → 食べる, 高かった → 高い) — để tra được từ gặp trong câu */
const DEINF = [
  ["ませんでした", ["る", "う", "く", "ぐ", "す", "つ", "ぬ", "ぶ", "む"], "masu"], ["ました", "masu"], ["ません", "masu"], ["ましょう", "masu"], ["ます", "masu"], ["たい", "masu"], ["たかった", "masu"], ["たくない", "masu"], ["ながら", "masu"], ["なさい", "masu"],
  ["なかった", "nai"], ["ない", "nai"], ["なくて", "nai"], ["ないで", "nai"], ["なければ", "nai"],
  ["った", ["う", "つ", "る"]], ["って", ["う", "つ", "る"]], ["んだ", ["む", "ぶ", "ぬ"]], ["んで", ["む", "ぶ", "ぬ"]], ["いた", ["く"]], ["いて", ["く"]], ["いだ", ["ぐ"]], ["いで", ["ぐ"]], ["した", ["す", "する"]], ["して", ["す", "する"]],
  ["た", ["る"]], ["て", ["る"]], ["ば", "e"], ["よう", ["る"]], ["られる", ["る"]], ["させる", ["る"]], ["される", ["する"]], ["させられる", ["る"]], ["ている", null], ["てる", null], ["ていた", null], ["ています", null], ["ていました", null], ["ちゃう", null],
  ["かった", ["い"]], ["くない", ["い"]], ["くなかった", ["い"]], ["くて", ["い"]], ["く", ["い"]], ["ければ", ["い"]], ["さ", ["い"]], ["そう", ["い", "る"]]
];
const I2U = { い: "う", き: "く", ぎ: "ぐ", し: "す", ち: "つ", に: "ぬ", び: "ぶ", み: "む", り: "る" }, A2U = { わ: "う", か: "く", が: "ぐ", さ: "す", た: "つ", な: "ぬ", ば: "ぶ", ま: "む", ら: "る" }, E2U = { え: "う", け: "く", げ: "ぐ", せ: "す", て: "つ", ね: "ぬ", べ: "ぶ", め: "む", れ: "る" };
function deinflect(q, depth = 0) {
  const out = new Set(); if (!q || depth > 2 || [...q].length < 2) return out;
  const IRR = { 行った: "行く", 行って: "行く", いった: "いく", いって: "いく", 来た: "来る", 来て: "来る", 来ない: "来る", 来ます: "来る", きた: "くる", きて: "くる", こない: "くる", きます: "くる", した: "する", して: "する", しない: "する", します: "する" };
  if (IRR[q]) out.add(IRR[q]);
  for (const [suf, a, kind] of DEINF.map((x) => typeof x[1] === "string" ? [x[0], null, x[1]] : x)) {
    if (!q.endsWith(suf) || q.length <= suf.length || (depth > 0 && /^(く|さ|そう)$/.test(suf))) continue;
    const st = q.slice(0, -suf.length), last = st.slice(-1);
    if (kind === "masu") { out.add(st + "る"); if (I2U[last]) out.add(st.slice(0, -1) + I2U[last]); if (st === "し") out.add("する"); if (st === "き") out.add("くる"); }
    else if (kind === "nai") { out.add(st + "る"); if (A2U[last]) out.add(st.slice(0, -1) + A2U[last]); if (st === "し") out.add("する"); if (st === "こ") out.add("くる"); }
    else if (kind === "e") { if (E2U[last]) out.add(st.slice(0, -1) + E2U[last]); out.add(st + "る"); }
    else if (a === null) { out.add(st + "る"); out.add(st + "う"); [...deinflect(st + "て", depth + 1)].forEach((x) => out.add(x)); }
    else a.forEach((e) => out.add(st + e));
  }
  [...out].forEach((x) => deinflect(x, depth + 1).forEach((y) => out.add(y)));
  [...out].forEach((x) => { if (x.endsWith("する") && x.length > 2) out.add(x.slice(0, -2)); }); // 勉強する → 勉強
  out.delete(q); return out;
}
function searchDict(q) {
  if (!q) return { words: [], kanji: [], grammar: [] };
  const rv = isRomaji(q) ? romajiVariants(q) : null;
  const qhs = rv && rv.main.length ? rv.main : [kataToHira(q)], qh = qhs[0], longs = rv ? rv.long : [], qf = fold(q);
  const diac = fold(q) !== q.toLowerCase(), norm = (x) => diac ? String(x).toLowerCase() : fold(x), qn = norm(q);
  const wordRe = new RegExp(`(^|[^\\p{L}])${qn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "u");
  const score = (d) => {
    const rs = kataToHira(d.r).split(/\s*[;／]\s*/);
    if (d.w === q || rs.some((r) => qhs.includes(r))) return 0;
    if (longs.length && rs.some((r) => longs.includes(r))) return 0.5;
    if (d.w.startsWith(q) || rs.some((r) => qhs.some((h) => r.startsWith(h)))) return 1;
    if (d.w.includes(q) || qhs.some((h) => kataToHira(d.r).includes(h))) return 2;
    const mf = norm(d.m); if (mf.split(/[,;()]/).some((x) => x.trim() === qn)) return 1.5;
    if (qn.length >= 2 && wordRe.test(mf)) return 3;
    return 9;
  };
  // dạng chia: thêm từ gốc khớp chính xác
  const base = !rv && /[ぁ-ゖ]$/.test(q) ? [...deinflect(kataToHira(q))].concat([...deinflect(q)]) : [], bh = new Set(base.map(kataToHira));
  const score0 = score; const score2 = (d) => { const s = score0(d); if (s <= 0.5 || !base.length) return s; return base.includes(d.w) || kataToHira(d.r).split(/\s*[;／]\s*/).some((r) => bh.has(r)) ? 0.6 : s; };
  const words = DICT.map((d) => [score2(d), d]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0] || a[1].w.length - b[1].w.length).map(([, d]) => d).slice(0, 60);
  const kanji = Object.values(KANJI_MAP).filter((k) => q.includes(k.k) || fold(k.hv) === qf || (qf.length >= 2 && fold(k.m).includes(qf)) || kataToHira(k.on).split("・").some((x) => qhs.includes(x)) || k.kun.replace(/[()]/g, "").split("・").some((x) => qhs.includes(x))).slice(0, 20);
  const grammar = LEVELS.flatMap((l) => C.grammar[l].map((g) => ({ g, l }))).filter(({ g }) => g[0].includes(q) || (qf.length >= 2 && fold(g[1]).includes(qf)) || (q.length >= 2 && g[0].replace(/[～〜]/g, "").includes(q.replace(/[～〜]/g, "")))).slice(0, 15);
  return { words, kanji, grammar, rv };
}
function renderDict(q) {
  const box = $("#dictResult"); if (!box) return;
  if (!q) { box.innerHTML = `<article class="content-card"><p class="muted">Kho tra cứu hiện có <b>${DICT.length}</b> từ vựng, <b>${Object.keys(KANJI_MAP).length}</b> kanji có âm Hán Việt và <b>${LEVELS.reduce((s, l) => s + C.grammar[l].length, 0)}</b> mẫu ngữ pháp, cùng từ điển đầy đủ <b>JMdict</b> hơn 217.000 mục (tải theo phần khi tra).</p></article>`; if (window.jmdSearchInto) jmdSearchInto(""); return; }
  const r = searchDict(q);
  const total = r.words.length + r.kanji.length + r.grammar.length;
  const shown = r.rv ? r.rv.main.filter((k, i) => !i || DICT.some((d) => kataToHira(d.r).startsWith(k))) : [];
  const rvNote = r.rv && r.rv.main.length ? `<p class="tiny muted roma-note">Romaji “${esc(q)}” được hiểu là: ${shown.map((k) => `<a class="chip" href="#/dict/${encodeURIComponent(k)}">${esc(k)}</a>`).join(" ")} · có tính cả trường âm hay bị bỏ khi gõ (tokyo → とうきょう, benkyo → べんきょう). Muốn chỉ định rõ, gõ <b>n'</b> (kin'en → きんえん) hoặc gõ thẳng kana.</p>` : "";
  box.innerHTML = `${rvNote}${total ? "" : `<article class="content-card"><p>Không tìm thấy “${esc(q)}” trong kho của trang.</p></article>`}
  ${r.words.length ? `<article class="content-card"><h2>Từ vựng (${r.words.length})</h2><div class="table-wrap"><table class="vocab-table"><thead><tr><th>Từ</th><th>Cách đọc</th><th>Nghĩa</th><th>Cấp</th><th></th></tr></thead><tbody>
   ${r.words.map((d) => `<tr><td class="jp-cell">${readHTML(d.w)}</td><td class="read-cell">${readHTML(d.r)}</td><td>${meanHTML(d.m)}</td><td><span class="badge">${d.lv === "START" ? "入門" : d.lv}</span></td><td class="nowrap">${speakBtn(sayR(d.r, d.w))}<button class="icon-btn sm ${P.known.includes(d.id) ? "on" : ""}" data-known="${esc(d.id)}" title="Đã thuộc">${P.known.includes(d.id) ? "✓" : "☆"}</button></td></tr>`).join("")}</tbody></table></div></article>` : ""}
  ${r.kanji.length ? `<article class="content-card"><h2>Kanji (${r.kanji.length})</h2><div class="kanji-grid">${r.kanji.map(kanjiTile).join("")}</div></article>` : ""}
  ${r.grammar.length ? `<article class="content-card"><h2>Ngữ pháp (${r.grammar.length})</h2>${r.grammar.map(({ g, l }) => `<div class="badge-line"><span class="badge">${l === "START" ? "入門" : l}</span></div>${grammarCard(g, false)}`).join("")}</article>` : ""}
  <div id="jmdOut"></div>
  <article class="content-card"><h2>Tra thêm ở từ điển trực tuyến</h2>${externalLinks(q)}</article>`;
  clearTimeout(renderDict.t); renderDict.t = setTimeout(() => window.jmdSearchInto && jmdSearchInto(q), 250);
}
function externalLinks(q) {
  const e = encodeURIComponent(q);
  return `<div class="toolbar"><a class="chip" target="_blank" rel="noopener" href="https://mazii.net/vi-VN/search/word/javi/${e}">Mazii (Nhật–Việt) ↗</a><a class="chip" target="_blank" rel="noopener" href="https://jisho.org/search/${e}">Jisho (Nhật–Anh) ↗</a><a class="chip" target="_blank" rel="noopener" href="https://www.weblio.jp/content/${e}">Weblio (Nhật–Nhật) ↗</a><a class="chip" target="_blank" rel="noopener" href="https://translate.google.com/?sl=ja&tl=vi&text=${e}">Google Dịch ↗</a></div>`;
}

/* Phân tích văn bản */
views.text = () => {
  const SAMPLE = "最近、駅の近くに新しい図書館ができました。静かな場所で勉強できるので、学生だけでなく会社員もよく利用しています。";
  let saved = store.get("nihongoPro.text", ""); if (saved === SAMPLE) saved = ""; // trước đây đoạn mẫu được lưu như văn bản của người dùng
  main(`${pageHead("TEXT READER", "Phân tích văn bản", "Dán một đoạn tiếng Nhật hoặc chụp/chọn ảnh có chữ Nhật: trang sẽ nhận diện từ có trong kho, thêm furigana, liệt kê nghĩa tiếng Việt và âm Hán Việt cho kanji. Bấm vào từ để xem chi tiết.")}
  <article class="content-card"><div class="ocr-bar"><label class="secondary-btn ocr-pick">📷 Chụp / chọn ảnh<input type="file" id="ocrFile" accept="image/*" hidden></label>
  <select id="ocrDir" aria-label="Hướng chữ trong ảnh"><option value="h">Chữ ngang（横書き）</option><option value="v">Chữ dọc（縦書き）</option></select>
  <span class="tiny muted">hoặc dán ảnh (Ctrl+V) vào ô bên dưới</span></div>
  <div id="ocrStatus" class="ocr-status" hidden></div>
  <textarea id="textIn" rows="6" placeholder="Dán văn bản tiếng Nhật vào đây…">${esc(saved)}</textarea>
  <div class="inline-actions left"><button class="primary-btn" id="textGo">Phân tích</button><button class="secondary-btn" id="textSay">🔊 Đọc to</button><button class="secondary-btn" id="textMT">🌐 Dịch sang tiếng Việt</button><button class="secondary-btn" data-stop>⏹ Dừng</button><button class="secondary-btn" id="textSample">📝 Văn bản mẫu</button><button class="secondary-btn" id="textClear">✕ Xóa</button><label class="switch"><input type="checkbox" id="textFuri" ${ui.furigana ? "checked" : ""}> Furigana</label></div></article>
  <div id="textOut"></div>`);
  let runSeq = 0;
  const run = async () => {
    const t = $("#textIn").value; store.set("nihongoPro.text", t === SAMPLE ? "" : t);
    if (!t.trim()) { $("#textOut").innerHTML = ""; return; }
    const my = ++runSeq;
    if (!MORPH.ready && !MORPH.failed) render(t, analyze(t), "loading");
    const raw = await MORPH.tokenize(t);
    if (my !== runSeq || !$("#textOut")) return;
    render(t, raw ? analyzeMorph(t, raw) : analyze(t), raw ? "full" : "basic");
  };
  const render = (t, toks, mode) => {
    const words = []; const seen = new Set(); const kj = new Map();
    toks.forEach((tk) => { if (tk.t === "word" && !seen.has(tk.d.id)) { seen.add(tk.d.id); words.push(tk.d); } if (tk.t === "kanji") kj.set(tk.s, tk.k); });
    t.split("").forEach((ch) => { if (KANJI_MAP[ch]) kj.set(ch, KANJI_MAP[ch]); });
    const unknownKanji = [...new Set(t.split("").filter((ch) => isKanji(ch) && !KANJI_MAP[ch] && !words.some((w) => w.w.includes(ch))))];
    const note = mode === "loading" ? `<p class="tiny muted morph-note">⏳ Đang tải bộ phân tích tiếng Nhật đầy đủ (khoảng 18 MB, chỉ lần đầu; sau đó dùng được offline). Kết quả bên dưới là bản sơ bộ, sẽ tự cập nhật.</p>` : mode === "basic" ? `<p class="tiny muted morph-note">Không tải được bộ phân tích đầy đủ (cần mạng ở lần đầu) — đang dùng bộ phân tích cơ bản.</p>` : "";
    $("#textOut").innerHTML = `${note}<article class="content-card"><div class="reader ${ui.furigana ? "" : "no-furi"}">${furiganaHTML(t, toks).replace(/\n/g, "<br>")}</div></article>
    <article class="content-card"><h2>Từ vựng nhận diện (${words.length})</h2>${words.length ? `<div class="table-wrap"><table class="vocab-table"><tbody>${words.map((d) => `<tr><td class="jp-cell">${readHTML(d.w)}</td><td class="read-cell">${readHTML(d.r)}</td><td>${meanHTML(d.m)}</td><td><span class="badge">${d.lv === "START" ? "入門" : d.lv}</span></td><td class="nowrap">${speakBtn(sayR(d.r, d.w))}<button class="icon-btn sm ${P.known.includes(d.id) ? "on" : ""}" data-known="${esc(d.id)}">${P.known.includes(d.id) ? "✓" : "☆"}</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Chưa nhận diện được từ nào.</p>`}</article>
    ${kj.size ? `<article class="content-card"><h2>Kanji & âm Hán Việt</h2><div class="kanji-grid">${[...kj.values()].map(kanjiTile).join("")}</div></article>` : ""}
    ${unknownKanji.length ? `<article class="content-card"><h2>Chữ chưa có trong kho</h2><p class="muted">Bấm để tra ở từ điển trực tuyến:</p><div class="toolbar">${unknownKanji.map((c) => `<a class="chip jp" target="_blank" rel="noopener" href="https://mazii.net/vi-VN/search/kanji/javi/${encodeURIComponent(c)}">${esc(c)} ↗</a>`).join("")}</div></article>` : ""}
    <p class="tiny muted">${mode === "full" ? `Tách từ và cách đọc theo bộ phân tích hình thái kuromoji (từ điển IPADIC); nghĩa tiếng Việt lấy từ kho của trang (khoảng ${DICT.length} từ). Tên riêng hiếm hoặc từ rất mới có thể vẫn đọc chưa đúng.` : `Lưu ý: bộ phân tích cơ bản dựa trên kho từ của trang (khoảng ${DICT.length} từ), có thể bỏ sót hoặc tách từ chưa chính xác.`}</p>`;
  };
  $("#textGo").onclick = run; $("#textMT").onclick = () => { let b = $("#textMTOut"); if (!b) { $("#textOut").insertAdjacentHTML("afterbegin", `<article class="content-card"><h2>Bản dịch tiếng Việt</h2><div id="textMTOut"></div>${window.mtNote || ""}</article>`); b = $("#textMTOut"); } window.mtInto(b, $("#textIn").value, "ja"); }; $("#textSay").onclick = () => { tts.stop(); tts.say($("#textIn").value); };
  $("#textFuri").onchange = (e) => { ui.furigana = e.target.checked; $(".reader")?.classList.toggle("no-furi", !ui.furigana); };
  $("#textSample").onclick = () => { $("#textIn").value = SAMPLE; run(); };
  $("#textClear").onclick = () => { $("#textIn").value = ""; run(); $("#textIn").focus(); };
  $("#ocrDir").value = store.get("nihongoPro.ocrDir", "h");
  $("#ocrDir").onchange = (e) => store.set("nihongoPro.ocrDir", e.target.value);
  let ocrBusy = false;
  const doOCR = async (file) => {
    if (!file || ocrBusy) return; ocrBusy = true;
    const st = $("#ocrStatus"), thumb = URL.createObjectURL(file);
    const show = (msg, pct) => { st.hidden = false; st.innerHTML = `<img src="${thumb}" alt=""><div>${esc(msg)}${pct != null ? `<div class="ocr-prog"><i style="width:${Math.round(pct * 100)}%"></i></div>` : ""}</div>`; };
    show("Đang tải bộ nhận diện… (lần đầu mất vài giây)", 0);
    try {
      if (!window.npOCR) throw new Error("Chưa tải được ocr.js");
      const r = await window.npOCR(file, $("#ocrDir").value === "v", (m, p) => show(m, p));
      if (!r.text) { show("Không tìm thấy chữ tiếng Nhật trong ảnh. Thử ảnh rõ hơn, cắt sát đoạn chữ, hoặc đổi hướng chữ ngang/dọc."); return; }
      $("#textIn").value = r.text; run();
      show(`Đã nhận diện xong (độ tin cậy ~${r.confidence}%). Hãy soát lại chữ trong ô — có thể sửa trực tiếp rồi bấm Phân tích, hoặc bấm 🌐 Dịch sang tiếng Việt.`);
    } catch (e) { show("Lỗi: " + (e.message || e) + ". Cần kết nối mạng ở lần dùng đầu tiên."); }
    finally { ocrBusy = false; $("#ocrFile").value = ""; }
  };
  $("#ocrFile").onchange = (e) => doOCR(e.target.files[0]);
  $("#textIn").addEventListener("paste", (e) => { const it = [...(e.clipboardData?.items || [])].find((x) => x.type.startsWith("image/")); if (it) { e.preventDefault(); doOCR(it.getAsFile()); } });
  $("#textIn").addEventListener("dragover", (e) => e.preventDefault());
  $("#textIn").addEventListener("drop", (e) => { const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith("image/")); if (f) { e.preventDefault(); doOCR(f); } });
  MORPH.load(); // tải sẵn khi mở trang
  if (saved) run();
};

/* Từ vựng */
views.vocab = (lv) => {
  lv = LEVELS.includes(lv) ? lv : ui.level; setLevel(lv);
  const list = C.vocab[lv] || [];
  const known = list.filter((w) => P.known.includes(w[0] + "|" + w[1])).length;
  main(`${pageHead("VOCABULARY", "Từ vựng theo cấp độ", "Bấm ☆ để đánh dấu đã thuộc. Thêm từ vào thẻ ôn tập để học theo lịch lặp lại ngắt quãng.")}
  ${levelChips("data-vocab", lv)}
  <article class="content-card"><div class="row-between"><div><b>${LEVEL_INFO[lv].name}</b> · ${list.length} từ · đã thuộc ${known}</div>
  <div class="inline-actions left"><button class="secondary-btn" data-add-srs="${esc(list.map((w) => w[0] + "|" + w[1]).join("§"))}">＋ Thêm tất cả vào thẻ ôn</button><a class="primary-btn" href="#/quiz/${lv}/mean">Luyện tập</a></div></div>
  <input class="filter-input" id="vFilter" type="search" placeholder="Lọc trong ${list.length} từ… (kanji, kana, nghĩa)">
  <div class="table-wrap"><table class="vocab-table" id="vTable"><thead><tr><th>Từ</th><th>Cách đọc</th><th>Nghĩa</th><th></th></tr></thead><tbody>${list.map((w) => vocabRow(w)).join("")}</tbody></table></div></article>`);
  $("#vFilter").addEventListener("input", (e) => { const q = fold(e.target.value.trim()); $$("#vTable tbody tr").forEach((el) => { el.hidden = q && !fold(el.textContent).includes(q); }); });
};

/* Kanji */
function kanjiTile(k) { return `<button class="kanji-tile" data-kanji="${esc(k.k)}" data-hv="${esc(fold(k.hv))}"><b>${esc(k.k)}</b><span>${esc(k.hv)}</span><small>${k.vi ? "" : '<i class="en-tag">EN</i> '}${esc(k.m)}</small></button>`; }
views.kanji = (lv) => {
  lv = KANJI_GROUPS.includes(lv) ? lv : (JLPT.includes(ui.level) ? ui.level : "N5");
  const list = K[lv] || [];
  const body = `<input class="filter-input" id="kFilter" type="search" placeholder="Lọc theo chữ, Hán Việt hoặc nghĩa… (vd: HỌC, 学, study)">
  <div class="kanji-grid" id="kGrid">${list.map((x) => kanjiTile(KANJI_MAP[x[0]])).join("")}</div>`;
  main(`${pageHead("KANJI", "Kho Kanji", "Bấm vào chữ để xem âm Hán Việt, âm On (音読み), âm Kun (訓読み), nghĩa và từ ví dụ.")}${levelChips("data-kanjilv", lv, KANJI_GROUPS)}
  <article class="content-card"><p class="muted">${lv === "JY" ? "Kanji thường dụng (Jōyō) và chữ dùng cho tên người (Jinmeiyō) ngoài danh sách JLPT, kể cả dạng chữ cũ" : lv}: <b>${list.length}</b> chữ (xếp theo mức độ thông dụng). Âm Hán Việt, On, Kun từ KANJIDIC2.</p>${body}</article><div class="inline-actions"><a class="primary-btn" href="#/quiz/${lv}/kanji">Luyện Hán Việt ${lv}</a></div>`);
  $("#kFilter").addEventListener("input", (e) => {
    const q = fold(e.target.value.trim()), tiles = $$("#kGrid .kanji-tile");
    const exact = q && tiles.some((el) => el.dataset.hv.split("/").includes(q));
    tiles.forEach((el) => { el.hidden = q && (exact ? !el.dataset.hv.split("/").includes(q) && el.dataset.kanji !== q : !fold(el.textContent).includes(q)); });
  });
};
function showKanji(ch) {
  const k = KANJI_MAP[ch]; if (!k) return;
  const words = DICT.filter((d) => d.w.includes(ch)).slice(0, 12);
  openModal(`<div class="kanji-detail"><div class="kanji-big">${esc(k.k)}</div><div><h2>${esc(k.hv)}</h2><p>${k.vi ? "" : '<span class="en-tag">EN</span> '}${esc(k.m)}</p><span class="badge">${k.lv === "JY" ? "Ngoài JLPT" : k.lv}</span></div></div>
  <p><span class="tag">On</span> ${esc(k.on || "—")}　<span class="tag">Kun</span> ${esc(k.kun || "—")}</p>${k.ex ? `<p><span class="tag">Ví dụ</span> <span class="jp-inline">${esc(k.ex)}</span> ${speakBtn((k.ex.match(/（(.+?)）/) || [])[1] || k.ex)}</p>` : ""}
  <div class="stroke-box" data-stroke="${esc(ch)}"></div>
  ${words.length ? `<h3>Từ có chứa ${esc(ch)}</h3><ul class="plain-list">${words.map((d) => `<li><b class="jp-inline">${esc(d.w)}</b> ${esc(d.r)} — ${meanHTML(d.m)}</li>`).join("")}</ul>` : ""}`);
  if (window.initStrokes) initStrokes($("#modalBody"));
}
function showWord(id) {
  const d = wordById[id]; if (!d) return;
  const kj = d.w.split("").filter((c) => KANJI_MAP[c]).map((c) => KANJI_MAP[c]);
  openModal(`<span class="badge">${d.lv === "START" ? "入門" : d.lv}</span><h2 class="jp">${esc(d.w)}</h2><p>${esc(d.r)} ${speakBtn(sayR(d.r, d.w))}</p><p><b>${meanHTML(d.m)}</b></p>
  ${kj.length ? `<p>${kj.map((k) => `<span class="tag">${esc(k.k)}</span> ${esc(k.hv)}`).join("　")}</p>` : ""}
  <div class="inline-actions left"><button class="secondary-btn" data-known="${esc(d.id)}">${P.known.includes(d.id) ? "✓ Đã thuộc" : "☆ Đánh dấu đã thuộc"}</button><button class="secondary-btn" data-add-srs="${esc(d.id)}">＋ Thẻ ôn</button></div>${externalLinks(d.w)}`);
}

/* Ngữ pháp */
views.grammar = (lv, mode, gi) => {
  lv = LEVELS.includes(lv) ? lv : ui.level; setLevel(lv);
  const MODES = { ds: "Danh sách", nhom: "Theo nhóm", minna: "Theo bài Minna no Nihongo" };
  if (MODES[mode]) store.set("nihongoPro.gmode", mode); else mode = store.get("nihongoPro.gmode", "ds");
  if (!MODES[mode]) mode = "ds";
  const tabs = `<div class="toolbar g-modes" role="tablist">${Object.entries(MODES).map(([k, v]) => `<a class="chip ${k === mode ? "active" : ""}" href="#/grammar/${lv}/${k}">${v}</a>`).join("")}</div>`;
  const card = (k, badge) => { const g = GKEY[k]; return g ? `${badge ? `<div class="badge-line"><span class="badge">${lvName(k.split(":")[0])}</span></div>` : ""}${grammarCard(g, false)}` : ""; };
  const pat = (k) => k.slice(k.indexOf(":") + 1);
  let body;
  if (mode === "nhom") {
    const groups = GG.map((gr, i) => ({ gr, i })).filter(({ gr }) => gr.m.some((k) => k.startsWith(lv + ":")));
    const ord = (k) => LEVELS.indexOf(k.split(":")[0]);
    body = `<p class="muted">${lvName(lv)} có ${C.grammar[lv].length} mẫu, xếp thành ${groups.length} nhóm theo gốc chung (わけ, ところ, もの…) hoặc nghĩa gần nhau. Mỗi nhóm có phần <b>Phân biệt</b>; các mẫu cùng nhóm ở cấp khác nằm trong mục thu gọn cuối nhóm.</p>
    <nav class="g-index">${groups.map(({ gr, i }) => `<a class="chip" href="#/grammar/${lv}/nhom/${i}">${esc(gr.t)}</a>`).join("")}</nav>
    <div id="gList">${groups.map(({ gr, i }) => {
      const here = gr.m.filter((k) => k.startsWith(lv + ":")), other = gr.m.filter((k) => !k.startsWith(lv + ":")).sort((a, b) => ord(a) - ord(b));
      return `<section class="g-group" id="gg-${i}"><h2>${esc(gr.t)} <small class="muted">· ${here.length} mẫu ${lvName(lv)}</small></h2><p class="muted">${esc(gr.s)}</p>
      <div class="g-diff"><span class="tag">Phân biệt</span> ${esc(gr.d)}</div>${here.map((k) => card(k)).join("")}
      ${other.length ? `<details class="g-other"><summary>Cùng nhóm ở cấp khác (${other.length}): ${other.map((k) => esc(lvName(k.split(":")[0]) + " " + pat(k))).join(" · ")}</summary>${other.map((k) => card(k, true)).join("")}</details>` : ""}</section>`;
    }).join("")}</div>`;
  } else if (mode === "minna") {
    const part = (a, b, name) => `<h2>${name}</h2>${MINNA.filter(([n]) => n >= a && n <= b).map(([n, ks]) => `<details class="g-lesson"><summary><b>Bài ${n}</b> <span>${ks.map((k) => esc(pat(k))).join(" ／ ")}</span></summary>${ks.map((k) => card(k, true)).join("")}</details>`).join("")}`;
    body = `<p class="muted">Sắp xếp các mẫu ngữ pháp Nhập môn – N4 của trang theo thứ tự bài trong giáo trình <i>Minna no Nihongo</i> (初級Ⅰ bài 1–25, 初級Ⅱ bài 26–50) để học song song với sách. Chỉ đối chiếu số bài; giải thích và ví dụ là nội dung riêng của Nihongo Pro. Cách chia bài có thể lệch đôi chút so với bản sách bạn dùng.</p>
    <div id="gList">${part(1, 25, "初級Ⅰ · Bài 1–25")}${part(26, 50, "初級Ⅱ · Bài 26–50")}</div>`;
  } else body = `<div id="gList">${C.grammar[lv].map((g) => grammarCard(g, false)).join("")}</div>`;
  main(`${pageHead("GRAMMAR", "Ngữ pháp", "Mỗi mẫu có nghĩa, cách chia, lưu ý sắc thái và ví dụ (bấm 🔊 để nghe). Bấm vào tiêu đề để mở/đóng.")}
  ${tabs}${mode === "minna" ? "" : levelChips("data-grammar", lv)}<input class="filter-input" id="gFilter" type="search" placeholder="Lọc mẫu ngữ pháp… (vd: ように, nếu, mặc dù)">
  ${body}
  ${mode === "minna" ? "" : `<div class="inline-actions"><a class="primary-btn" href="#/quiz/${lv}/grammar">Luyện tập ngữ pháp ${lvName(lv)}</a></div>`}`);
  $("#gFilter").addEventListener("input", (e) => {
    const q = fold(e.target.value);
    $$("#gList .grammar-card").forEach((el) => { el.hidden = q && !fold(el.textContent).includes(q); });
    $$("#gList .g-other, #gList .g-lesson").forEach((d) => { if (q && $$(".grammar-card", d).some((c) => !c.hidden)) d.open = true; });
    $$("#gList .g-group").forEach((sec) => { sec.hidden = q && !fold($("h2", sec).textContent).includes(q) && !$$(".grammar-card", sec).some((c) => !c.hidden); });
    $$("#gList .g-lesson").forEach((d) => { d.hidden = q && !$$(".grammar-card", d).some((c) => !c.hidden); });
  });
  if (mode === "nhom" && gi !== undefined) { const t = document.getElementById("gg-" + gi); if (t) setTimeout(() => t.scrollIntoView({ block: "start" }), 30); }
};

/* Đọc hiểu */
views.reading = (lv, idx) => {
  lv = LEVELS.includes(lv) ? lv : ui.level; setLevel(lv);
  const list = R.reading[lv] || [];
  if (idx !== undefined && list[+idx]) return readingDetail(lv, +idx);
  main(`${pageHead("READING", "Đọc hiểu", "Bài đọc theo cấp độ, có furigana tự động, bản dịch tiếng Việt và câu hỏi kèm giải thích.")}${levelChips("data-reading", lv)}
  <section class="lesson-list">${list.map((r, i) => `<a class="lesson-row" href="#/reading/${lv}/${i}"><div class="lesson-num">${i + 1}</div><div><b>${esc(r.title)}</b><small>${r.qs.length} câu hỏi</small></div><span class="text-btn">Đọc →</span></a>`).join("")}</section>
  <article class="content-card"><p class="muted">Muốn đọc văn bản của riêng bạn (báo, truyện…)? Dùng <a href="#/text">Phân tích văn bản</a> để tự thêm furigana và tra nghĩa.</p></article>`);
};
function readingDetail(lv, i) {
  const r = R.reading[lv][i];
  main(`<a class="text-btn" href="#/reading/${lv}">← Danh sách bài đọc</a>${pageHead(lv + " · ĐỌC HIỂU", esc(r.title), "")}
  <div class="toolbar"><label class="switch"><input type="checkbox" id="rFuri" ${ui.furigana ? "checked" : ""}> Furigana</label><label class="switch"><input type="checkbox" id="rVi" ${ui.translate ? "checked" : ""}> Bản dịch</label><button class="chip" id="rSay">🔊 Nghe bài đọc</button><button class="chip" data-stop>⏹</button></div>
  <article class="content-card"><div class="reader ${ui.furigana ? "" : "no-furi"}">${furiganaHTML(r.text).replace(/\n/g, "<br>")}</div><p class="translation" ${ui.translate ? "" : "hidden"}>${esc(r.vi)}</p></article>
  <div id="rQuiz" class="${ui.furigana ? "" : "no-furi"}"></div>`);
  $("#rFuri").onchange = (e) => { ui.furigana = e.target.checked; $(".reader").classList.toggle("no-furi", !ui.furigana); $("#rQuiz").classList.toggle("no-furi", !ui.furigana); };
  $("#rVi").onchange = (e) => { ui.translate = e.target.checked; $(".translation").hidden = !ui.translate; };
  $("#rSay").onclick = () => { tts.stop(); tts.say(r.text); };
  inlineQuestions($("#rQuiz"), r.qs, 3, null, lv);
}
// câu hỏi có nút kiểm tra từng câu
// lv: cấp độ để gắn furigana (START–N4: mọi chữ Hán; N3–N1: từ khó). Ẩn/hiện bằng lớp .no-furi trên host.
function inlineQuestions(host, qs, xpEach, extra, lv) {
  const items = qs.map((q) => ({ ...q, order: shuffle(q.c.map((_, i) => i)) }));
  const F = (s) => lv ? rubyFix(esc(furiMark(s, lv, true))) : esc(s);
  const draw = () => { host.innerHTML = items.map((q, qi) => `<article class="content-card q-card" data-qi="${qi}">${extra ? extra(q, qi) : ""}<p class="q-text">${qi + 1}. ${F(q.q)}</p>
   ${q.order.map((ci) => `<button class="quiz-option" data-ci="${ci}">${F(q.c[ci])}</button>`).join("")}<div class="explain" hidden></div></article>`).join(""); };
  draw();
  if (lv && !window.NP_FURI) loadFuri(() => { if (host.isConnected && !host.querySelector(".q-card[data-done]")) draw(); });
  host.addEventListener("click", (e) => {
    const b = e.target.closest(".quiz-option"); if (!b) return;
    const card = b.closest(".q-card"); if (card.dataset.done) return;
    const q = items[+card.dataset.qi], ci = +b.dataset.ci; card.dataset.done = 1;
    $$(".quiz-option", card).forEach((o) => { const c = +o.dataset.ci; if (c === q.a) o.classList.add("correct"); else if (c === ci) o.classList.add("wrong"); o.disabled = true; });
    const ok = ci === q.a; if (ok) addXP(xpEach);
    const ex = $(".explain", card); ex.hidden = false; ex.innerHTML = `<b>${ok ? "✅ Chính xác!" : "❌ Chưa đúng."}</b> ${esc(q.ex || "")}${q.vi ? `<p class="tiny muted">Dịch: ${esc(q.vi)}</p>` : ""}${q.lines ? `<div class="script">${q.lines.map(([w, t]) => `<p><b>${esc(w === "ナ" ? "" : w + "：")}</b>${F(t)}</p>`).join("")}</div>` : ""}`;
  });
}

/* Nghe hiểu */
/* Nguồn nghe giọng người thật, miễn phí, của tổ chức chính thức: [tên, mô tả, url, cấp] */
const REAL_AUDIO = [
  ["Đề mẫu chính thức JLPT (jlpt.jp)", "Đề mẫu N1–N5 kèm file nghe thật và đáp án — gần với đề thi nhất.", "https://www.jlpt.jp/samples/forlearners.html", ["N5", "N4", "N3", "N2", "N1"]],
  ["NHK WORLD · Easy Japanese (tiếng Việt)", "48 bài hội thoại ngắn có giải thích tiếng Việt, file nghe tải miễn phí.", "https://www.nhk.or.jp/lesson/vi/", ["START", "N5", "N4"]],
  ["いろどり (Irodori) · Japan Foundation", "Giáo trình hội thoại đời sống, có file nghe miễn phí cho mọi bài.", "https://www.irodori.jpf.go.jp/", ["START", "N5", "N4"]],
  ["エリンが挑戦！(Erin's Challenge) · Japan Foundation", "Phim ngắn về đời sống học sinh Nhật, có phụ đề và tốc độ chậm.", "https://www.erin.jpf.go.jp/", ["N5", "N4", "N3"]],
  ["まるごと (Marugoto) · Japan Foundation", "Giáo trình theo cấp A1–B1, có file nghe.", "https://www.marugoto.org/", ["START", "N5", "N4", "N3"]],
  ["NHK NEWS WEB EASY", "Tin tức tiếng Nhật đơn giản, có furigana và giọng đọc phát thanh viên.", "https://www3.nhk.or.jp/news/easy/", ["N4", "N3", "N2"]],
  ["NHK ニュース", "Tin tức thời sự có video — luyện nghe tốc độ thật cho N2–N1 và EJU.", "https://www3.nhk.or.jp/news/", ["N2", "N1"]],
  ["JF にほんご eラーニング みなと", "Nền tảng học của Japan Foundation, nhiều khóa nghe miễn phí theo cấp.", "https://minato-jf.jp/", ["START", "N5", "N4", "N3", "N2"]]
];
function realAudioCard(lv) {
  const list = REAL_AUDIO.filter((x) => x[3].includes(lv));
  return `<article class="content-card"><h2>🎙️ Nghe giọng người thật (${lvName(lv)})</h2>
  <p class="muted">Nguồn miễn phí của JLPT, NHK và Japan Foundation — mở ở tab mới. Nên kết hợp: nghe giọng thật ở đây, rồi làm bài luyện của trang để kiểm tra.</p>
  <ul class="notes">${list.map(([n, d, u]) => `<li><a target="_blank" rel="noopener" href="${u}">${esc(n)} ↗</a><br><small class="muted">${esc(d)}</small></li>`).join("")}</ul></article>`;
}
function voiceTipCard() {
  if (!window.speechSynthesis || store.get("nihongoPro.voiceTipOff", false) || tts.quality() >= VOICE_GOOD) return "";
  return `<article class="content-card warn" id="voiceTip"><b>💡 Giọng đọc trên thiết bị này là giọng cơ bản (nghe giống máy).</b>
  <ul class="notes"><li><b>Máy tính:</b> mở trang bằng <b>Microsoft Edge</b> — có sẵn giọng “Nanami / Keita (Natural)” nghe gần như người thật, trang sẽ tự chọn. Chrome có giọng “Google 日本語”, khá hơn giọng mặc định.</li>
  <li><b>iPhone/iPad:</b> Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Nhật › tải giọng <b>Kyoko (Nâng cao)</b> hoặc <b>Otoya (Nâng cao)</b>, rồi mở lại trang.</li>
  <li><b>Android:</b> cài/cập nhật “Speech Services by Google”, tải gói tiếng Nhật chất lượng cao.</li></ul>
  <div class="inline-actions left"><button class="secondary-btn" data-voice-settings>🔊 Chọn giọng</button><button class="text-btn" id="voiceTipOff">Ẩn gợi ý này</button></div></article>`;
}
views.listening = (lv) => {
  lv = LEVELS.includes(lv) ? lv : ui.level; setLevel(lv);
  const list = R.listening[lv] || [];
  main(`${pageHead("LISTENING", "Nghe hiểu", "Bấm ▶ để nghe: câu hỏi được đọc trước, sau đó là hội thoại, cuối cùng câu hỏi được đọc lại — giống đề thật. Chọn đáp án xong sẽ hiện kịch bản và bản dịch.")}
  ${levelChips("data-listening", lv)}
  <div class="toolbar"><span class="muted">Tốc độ đọc:</span>${[0.7, 0.9, 1.1].map((r) => `<button class="chip ${tts.rate === r ? "active" : ""}" data-rate="${r}">${r === 0.7 ? "Chậm" : r === 0.9 ? "Vừa" : "Nhanh"}</button>`).join("")}<button class="chip" data-voice-settings>🔊 Giọng nam/nữ</button><label class="switch"><input type="checkbox" id="lFuri" ${ui.furigana ? "checked" : ""}> Furigana</label></div>
  ${voiceTipCard()}
  <div id="lQuiz" class="${ui.furigana ? "" : "no-furi"}"></div>
  ${realAudioCard(lv)}
  <article class="content-card"><p class="tiny muted">Âm thanh được tạo bằng công nghệ đọc văn bản (text-to-speech) của thiết bị, không phải bản ghi âm của người bản xứ. Trên iPhone/iPad nên dùng Safari; nếu không có tiếng, kiểm tra nút gạt im lặng.</p></article>`);
  // danh sách giọng có thể tải chậm (Chrome/Edge) → vẽ lại gợi ý khi có
  if (window.speechSynthesis && !tts.jaVoices().length) speechSynthesis.addEventListener("voiceschanged", () => { const t = $("#voiceTip"); if (t && tts.quality() >= VOICE_GOOD) t.remove(); }, { once: true });
  inlineQuestions($("#lQuiz"), list, 3, (q, qi) => `<div class="listening-panel"><b>${rubyFix(esc(furiMark(q.title || "Bài " + (qi + 1), lv, true)))}</b><div class="inline-actions"><button class="primary-btn" data-play="${lv}:${qi}">▶ Nghe</button><button class="secondary-btn" data-stop>⏹ Dừng</button></div></div>`, lv);
  $("#lFuri").onchange = (e) => { ui.furigana = e.target.checked; $("#lQuiz").classList.toggle("no-furi", !ui.furigana); };
};

/* Ôn tập (lặp lại ngắt quãng) */
const SRS_STEPS = [0, 1, 3, 7, 14, 30, 60]; // ngày
function addToSrs(ids) {
  let n = 0; ids.forEach((id) => { if (wordById[id] && !P.srs[id]) { P.srs[id] = { box: 0, due: Date.now() }; n++; } });
  save(); toast(n ? `Đã thêm ${n} thẻ vào ôn tập.` : "Các từ này đã có trong thẻ ôn.");
}
views.review = () => {
  const ids = Object.keys(P.srs).filter((id) => wordById[id]);
  const due = ids.filter((id) => P.srs[id].due <= Date.now());
  const boxes = SRS_STEPS.map((_, b) => ids.filter((id) => P.srs[id].box === b).length);
  main(`${pageHead("SPACED REPETITION", "Ôn tập thẻ từ", "Thẻ bạn nhớ tốt sẽ được hẹn ôn lại thưa dần (1 → 3 → 7 → 14 → 30 → 60 ngày); thẻ quên sẽ quay lại ngay.")}
  <section class="stats-grid"><article class="stat-card"><span>🗂️</span><b>${ids.length}</b><small>Tổng số thẻ</small></article><article class="stat-card"><span>⏰</span><b>${due.length}</b><small>Cần ôn bây giờ</small></article>
  <article class="stat-card"><span>🌱</span><b>${boxes[0] + boxes[1]}</b><small>Đang học</small></article><article class="stat-card"><span>🌳</span><b>${boxes.slice(4).reduce((a, b) => a + b, 0)}</b><small>Đã nhớ lâu</small></article></section>
  <div id="srsBox"></div>`);
  if (!ids.length) { $("#srsBox").innerHTML = `<article class="content-card"><p>Chưa có thẻ nào. Vào <a href="#/vocab">Từ vựng</a> hoặc một <a href="#/path">bài học</a> và bấm “＋ Thêm vào thẻ ôn”.</p></article>`; return; }
  if (!due.length) { $("#srsBox").innerHTML = `<article class="content-card"><p>🎉 Hôm nay bạn đã ôn hết thẻ đến hạn. Quay lại sau nhé!</p><button class="secondary-btn" id="srsAll">Ôn thêm 10 thẻ bất kỳ</button></article>`; $("#srsAll").onclick = () => srsSession(sample(ids, 10)); return; }
  srsSession(shuffle(due).slice(0, 20));
};
function srsSession(queue) {
  const box = $("#srsBox"); let i = 0, flipped = false;
  const show = () => {
    if (i >= queue.length) { box.innerHTML = `<article class="content-card"><h2>Xong lượt ôn! 🎉</h2><p>Bạn đã ôn ${queue.length} thẻ.</p><a class="primary-btn" href="#/review">Làm mới</a></article>`; return; }
    const d = wordById[queue[i]];
    box.innerHTML = `<article class="study-card flash"><small class="muted">${i + 1}/${queue.length}</small><div class="flash-front jp">${esc(d.w)}</div>
    ${flipped ? `<div class="flash-back"><p class="jp-inline">${hasKanji(d.w) && d.r !== d.w ? esc(d.r) : ""} ${speakBtn(sayR(d.r, d.w))}</p><p><b>${meanHTML(d.m)}</b></p></div>
    <div class="srs-actions"><button class="srs-btn again" data-srs="0">Quên</button><button class="srs-btn hard" data-srs="1">Khó</button><button class="srs-btn good" data-srs="2">Nhớ</button><button class="srs-btn easy" data-srs="3">Dễ</button></div>`
      : `<button class="primary-btn full" data-flip>Hiện đáp án</button>`}</article>`;
  };
  box.onclick = (e) => {
    if (e.target.closest("[data-flip]")) { flipped = true; tts.say(sayR(wordById[queue[i]].r, wordById[queue[i]].w)); show(); return; }
    const b = e.target.closest("[data-srs]"); if (!b) return;
    const g = +b.dataset.srs, c = P.srs[queue[i]];
    if (g === 0) { c.box = 0; c.due = Date.now() + 60e3; }
    else { c.box = Math.min(SRS_STEPS.length - 1, Math.max(1, c.box + (g === 1 ? 0 : g === 2 ? 1 : 2))); c.due = Date.now() + SRS_STEPS[c.box] * 864e5 * (g === 1 ? 0.6 : 1); }
    if (c.box >= 3 && !P.known.includes(queue[i])) P.known.push(queue[i]);
    addXP(1); i++; flipped = false; show();
  };
  show();
}

/* ---------- Đáp án nhiễu "giống thật" (dùng chung cho mọi câu trắc nghiệm tự sinh) ----------
   Đáp án nhiễu rút ngẫu nhiên thì khác hẳn đáp án đúng (độ dài, okurigana, kiểu chữ) → người học đoán được.
   - fakeReadings: cách đọc sai kiểu đề JLPT (âm đục/trong, trường âm, っ, âm ghép, ん, âm On khác của chữ), giữ okurigana.
   - pickSimilar: chọn từ/nghĩa giống đáp án nhất (độ dài, chữ chung, kiểu chữ, đuôi), loại từ đồng nghĩa. */
const DX = (() => {
  const VO = { か: "が", き: "ぎ", く: "ぐ", け: "げ", こ: "ご", さ: "ざ", し: "じ", す: "ず", せ: "ぜ", そ: "ぞ", た: "だ", ち: "ぢ", つ: "づ", て: "で", と: "ど", は: "ば", ひ: "び", ふ: "ぶ", へ: "べ", ほ: "ぼ" };
  const UNV = {}; Object.entries(VO).forEach(([a, b]) => { UNV[b] = a; }); Object.assign(UNV, { ぱ: "は", ぴ: "ひ", ぷ: "ふ", ぺ: "へ", ぽ: "ほ" });
  const PV = { は: "ぱ", ひ: "ぴ", ふ: "ぷ", へ: "ぺ", ほ: "ぽ", ば: "ぱ", び: "ぴ", ぶ: "ぷ", べ: "ぺ", ぼ: "ぽ" };
  const VW = {}; ["あかがさざただなはばぱまやらわゃ", "いきぎしじちぢにひびぴみり", "うくぐすずつづぬふぶぷむゆるゅ", "えけげせぜてでねへべぺめれ", "おこごそぞとどのほぼぽもよろをょ"].forEach((row, v) => { for (const c of row) VW[c] = v; });
  const vowelOf = (c) => VW[c] ?? -1;
  const SOKU_OK = /[かきくけこさしすせそたちつてとぱぴぷぺぽ]/;
  const isK = (ch) => /[一-鿿㐀-䶿々〆ヶ]/.test(ch);
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function align(word, reading) {
    const R = []; for (const ch of word) { const k = isK(ch), l = R[R.length - 1]; if (l && l.k === k) l.s += ch; else R.push({ k, s: ch }); }
    if (!R.some((r) => r.k)) return null;
    const m = new RegExp("^" + R.map((r) => r.k ? "(.+?)" : reEsc(kataToHira(r.s))).join("") + "$").exec(kataToHira(reading));
    if (!m) return null; let i = 1; return R.map((r) => r.k ? { k: true, s: r.s, r: m[i++] } : { k: false, r: kataToHira(r.s) });
  }
  // các biến thể sai của một chuỗi đọc (cách đọc phần chữ Hán)
  // âm On (từ ghép chữ Hán, hoặc một chữ đọc theo âm On): mới có lỗi kiểu thêm っ / ょ / trường âm cuối (けっこん, しょ…).
  // Âm Kun (みず, わかい, ねこ) thêm vào thì thành từ vô lý (みょず, わっかい, ねこう) → loại ngay được.
  const onOf = (kanji) => String((KANJI_MAP[kanji] || {}).on || "").split(/[・、,\s]+/).map((x) => kataToHira(x.replace(/[（(.].*$/, "").replace(/[\-－]/g, "")));
  function mutate(r, kanji, okuri) {
    const out = new Set(), A = [...r], add = (s) => { if (s && s !== r) out.add(s); };
    // từ ghép: chỉ coi là âm On khi cách đọc bắt đầu bằng âm On của chữ đầu (loại đọc đặc biệt như 明日 あした, 朝御飯 あさごはん)
    const k0 = [...(kanji || "")][0], startsOn = () => !KANJI_MAP[k0] || onOf(k0).some((o) => o && (r.startsWith(o) || r.startsWith(o.replace(/[くつちき]$/, "っ"))));
    const onish = !!kanji && !okuri && ([...kanji].length >= 2 ? startsOn() : onOf(kanji).includes(r));
    A.forEach((c, i) => {
      const set = (x) => add([...A.slice(0, i), x, ...A.slice(i + 1)].join(""));
      if (VO[c] && !/[ぢづ]/.test(VO[c])) set(VO[c]); if (UNV[c]) set(UNV[c]); if (PV[c] && i > 0) set(PV[c]);
      const nx = A[i + 1], pv = A[i - 1], v = vowelOf(c);
      // trường âm: thêm/bớt う (hàng o, u), い (hàng e)
      if (nx === "う" && (v === 4 || v === 2) && c !== "う") add([...A.slice(0, i + 1), ...A.slice(i + 2)].join(""));
      else if (nx === "い" && v === 3) add([...A.slice(0, i + 1), ...A.slice(i + 2)].join(""));
      else if ((/[ゅょ]/.test(c) || (onish && v === 4 && i === A.length - 1 && i > 0)) && nx !== "う") add([...A.slice(0, i + 1), "う", ...A.slice(i + 1)].join(""));
      // âm ghép: ゃゅょ ⇄
      if (/[ゃゅょ]/.test(c)) { (nx === "う" ? "ゅょ" : "ゃゅょ").split("").forEach((y) => y !== c && set(y)); if (nx !== "う") add([...A.slice(0, i), ...A.slice(i + 1)].join("")); }
      else if (onish && /[きしちにひみりぎじびぴ]/.test(c) && A.length <= 2 && !/[ゃゅょ]/.test(nx || "")) add([...A.slice(0, i + 1), "ょ", ...A.slice(i + 1)].join(""));
      // っ: bớt; っ → く/つ (がっこう → がくこう); く/つ/ち/き trước hàng k/s/t/p → っ; chèn っ chỉ ngay sau âm đầu (かてい → かってい)
      if (c === "っ") { add([...A.slice(0, i), ...A.slice(i + 1)].join("")); if (nx && SOKU_OK.test(nx)) set(/[かきくけこ]/.test(nx) ? "く" : "つ"); }
      else {
        if (onish && i > 0 && i < A.length - 1 && /[くつちき]/.test(c) && SOKU_OK.test(nx)) set("っ");
        if (onish && i === 1 && A.length >= 3 && SOKU_OK.test(c) && !/[っんーうい ゃゅょ]/.test(pv)) add([...A.slice(0, i), "っ", ...A.slice(i)].join(""));
      }
      // ん: bớt
      if (c === "ん" && i > 0) add([...A.slice(0, i), ...A.slice(i + 1)].join(""));
    });
    // âm khác của chính chữ Hán (một chữ): có okurigana → âm Kun khác, ghép chữ Hán → âm On khác
    if (kanji && [...kanji].length === 1 && KANJI_MAP[kanji]) {
      const K = KANJI_MAP[kanji], src = okuri ? K.kun : K.on;
      String(src || "").split(/[・、,\s]+/).filter((x) => { if (!okuri) return true; const m = /[（(.]([^）)]*)/.exec(x); return !!m && !(typeof okuri === "string" && (okuri.startsWith(m[1]) || m[1].startsWith(okuri))); }).map((x) => kataToHira(x.replace(/[（(.].*$/, "").replace(/[\-－]/g, ""))).filter((x) => x && /^[ぁ-ゖ]+$/.test(x) && Math.abs(x.length - r.length) <= 1).forEach(add);
    }
    return [...out].filter((s) => !/^[ゃゅょっんーぁぃぅぇぉ]/.test(s) && !/っ$/.test(s) && !/っっ|んん|[^きぎしじちぢにひびぴみり][ゃゅょ]/.test(s));
  }
  // từ viết bằng kana (bài cho người mới): lỗi người mới hay gặp khi đọc chữ — âm đục/trong, chữ trông giống nhau, bỏ っ/trường âm/ん, đổi ゃゅょ.
  const LOOK = [["ぬ", "め"], ["ね", "れ"], ["れ", "わ"], ["ね", "わ"], ["る", "ろ"], ["さ", "ち"], ["さ", "き"], ["は", "ほ"], ["あ", "お"], ["う", "ら"], ["し", "つ"], ["た", "な"], ["ま", "も"], ["け", "は"], ["ク", "タ"], ["シ", "ツ"], ["ソ", "ン"], ["ウ", "ワ"]];
  const LK = {}; LOOK.forEach(([a, b]) => { (LK[a] = LK[a] || []).push(b); (LK[b] = LK[b] || []).push(a); });
  function kanaMutate(r) {
    const out = new Set(), A = [...r], add = (s) => { if (s && s !== r) out.add(s); };
    A.forEach((c, i) => {
      const set = (x) => add([...A.slice(0, i), x, ...A.slice(i + 1)].join("")), del = () => add([...A.slice(0, i), ...A.slice(i + 1)].join(""));
      if (VO[c] && !/[ぢづ]/.test(VO[c])) set(VO[c]); if (UNV[c]) set(UNV[c]); if (PV[c] && i > 0) set(PV[c]);
      (LK[c] || []).forEach(set);
      const nx = A[i + 1], v = vowelOf(c);
      if ((nx === "う" && (v === 4 || v === 2) && c !== "う") || (nx === "い" && v === 3)) add([...A.slice(0, i + 1), ...A.slice(i + 2)].join(""));
      if (/[ゅょ]/.test(c) && nx !== "う" && i === A.length - 1) add(r + "う");
      if (/[ゃゅょ]/.test(c)) (nx === "う" ? "ゅょ" : "ゃゅょ").split("").forEach((y) => y !== c && set(y));
      if ((c === "っ" || c === "ん") && i > 0) del();
    });
    return [...out].filter((s) => !/^[ゃゅょっんーぁぃぅぇぉ]/.test(s) && !/っ$/.test(s) && !/っっ|んん|[^きぎしじちぢにひびぴみり][ゃゅょ]/.test(s));
  }
  // một lỗi = thay đoạn [st, en) của cách đọc đúng bằng rep
  const editOf = (hr, s) => { const a = [...hr], b = [...s]; let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++; let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++; return { st: p, en: a.length - q, rep: b.slice(p, b.length - q).join(""), s }; };
  const valid = (s) => !/^[ゃゅょっんーぁぃぅぇぉ]/.test(s) && !/っ$/.test(s) && !/っっ|んん|[^きぎしじちぢにひびぴみり][ゃゅょ]|っ[あいうえおなにぬねのまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼ]/.test(s);
  function grid(hr, singles, realOthers) {
    const a = [...hr], E = singles.map((s) => editOf(hr, s)), pairs = [];
    E.forEach((x, i) => E.forEach((y, j) => {
      if (j <= i) return; const [L, R] = x.st <= y.st ? [x, y] : [y, x];
      if (L.en > R.st || (L.en === R.st && (L.st === L.en || R.st === R.en))) return; // hai lỗi phải ở hai chỗ khác nhau
      const both = a.slice(0, L.st).join("") + L.rep + a.slice(L.en, R.st).join("") + R.rep + a.slice(R.en).join("");
      const nT = (t) => (t.match(/っ/g) || []).length;
      if (both === hr || both === x.s || both === y.s || !valid(both) || nT(both) > nT(hr) + 1 || realOthers.includes(both) || Math.abs([...both].length - a.length) > 2) return;
      pairs.push([x.s, y.s, both]);
    }));
    return pairs.length ? shuffle(pairs)[0] : null;
  }
  // cách đọc sai, cùng okurigana & độ dài gần bằng
  function fakeReadings(word, reading, n = 3, realOthers = []) {
    const hr = kataToHira(reading), parts = align(word, reading), cand = new Map();
    const push = (s, w) => { if (s !== hr && !cand.has(s)) cand.set(s, w); };
    if (parts) {
      parts.forEach((p, i) => { if (!p.k) return; mutate(p.r, p.s, parts[i + 1] && !parts[i + 1].k ? parts[i + 1].r : false).forEach((m) => push(parts.map((q, j) => j === i ? m : q.r).join(""), 1)); });
      // chỉ khi thiếu: hai lỗi cùng lúc
      if (cand.size < n) [...cand.keys()].forEach((s) => { const p2 = align(word, s); if (p2) p2.forEach((p, i) => { if (p.k) sample(mutate(p.r, p.s, p2[i + 1] && !p2[i + 1].k ? p2[i + 1].r : false), 1).forEach((m) => push(p2.map((q, j) => j === i ? m : q.r).join(""), -1)); }); });
    } else (hasKanji(word) ? mutate(hr, word, false) : kanaMutate(hr)).forEach((m) => push(m, 1));
    const ok = [...cand.entries()].filter(([s]) => Math.abs([...s].length - [...hr].length) <= 2 && !realOthers.includes(s));
    // Kiểu đề JLPT "lưới 2×2": hai lỗi độc lập A, B → {đúng, A, B, A+B}. Mỗi lựa chọn khác đúng 2 lựa chọn kia ở một chỗ,
    // nên không đoán được đáp án bằng cách tìm “điểm chung” của các lựa chọn (nếu 3 lựa chọn sai đều chỉ lệch đáp án đúng 1 chỗ thì đoán được ngay).
    if (n === 3) { const g = grid(hr, ok.filter(([, w]) => w > 0).map(([s]) => s), realOthers); if (g) return g; }
    const pick =ok.map(([s, w]) => [s, w + Math.random()]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
    return pick;
  }
  const len = (s) => [...String(s)].length;
  const kind = (s) => /[一-鿿々]/.test(s) ? "k" : /^[ァ-ヺー・]+$/.test(s) ? "kata" : /^[ぁ-ゖー]+$/.test(s) ? "hira" : /[ぁ-ゖァ-ヺ]/.test(s) ? "jp" : "lat";
  const words = (s) => fold(String(s)).split(/[^a-z0-9ぁ-ゖァ-ヺ一-鿿]+/).filter((w) => w.length > 1);
  const head = (s) => fold(String(s)).split(/[;,，、。.()（）/]/)[0].replace(/\s+/g, " ").trim();
  function score(a, b) {
    let s = 0; const la = len(a), lb = len(b), ka = kind(a), kb = kind(b);
    s -= Math.min(6, Math.abs(la - lb)) * (ka === "lat" ? 0.35 : 1.2);
    if (ka === kb) s += 2;
    if (ka !== "lat") {
      const ca = new Set(a); for (const ch of new Set(b)) if (ca.has(ch)) s += /[一-鿿]/.test(ch) ? 1.5 : 0.6;
      const ta = a.replace(/[一-鿿々]/g, "K"), tb = b.replace(/[一-鿿々]/g, "K");
      if (ta.slice(-1) === tb.slice(-1)) s += 1.5; // cùng đuôi (okurigana)
      if (ta.replace(/[^K]/g, "").length === tb.replace(/[^K]/g, "").length) s += 1;
    } else {
      const wa = new Set(words(a)); words(b).forEach((w) => { if (wa.has(w)) s += 0.8; });
      if (/[;,(（]/.test(a) === /[;,(（]/.test(b)) s += 0.8;
      const na = String(a).split(/\s+/).length, nb = String(b).split(/\s+/).length; s -= Math.min(4, Math.abs(na - nb)) * 0.8;
    }
    return s;
  }
  /* chọn n đáp án nhiễu giống `target` nhất từ `pool` (chuỗi hoặc đối tượng).
     opt.key(x) → chuỗi hiển thị; opt.bad(x) → true nếu phải loại (vd. đồng nghĩa); ngẫu nhiên trong nhóm giống nhất. */
  function pickSimilar(target, pool, n = 3, opt = {}) {
    const key = opt.key || ((x) => x), seen = new Set([String(target)]), th = head(target), list = [];
    for (const x of pool) {
      const k = String(key(x)); if (!k || seen.has(k)) continue; seen.add(k);
      if (opt.bad && opt.bad(x)) continue;
      if (kind(target) === "lat" && (head(k) === th || (th.length > 2 && head(k).includes(th)) || (head(k).length > 2 && th.includes(head(k))))) continue; // nghĩa trùng/gần trùng
      list.push([k, score(String(target), k) + Math.random() * (opt.jitter ?? 2)]);
    }
    return list.sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
  }
  const sameMean = (a, b) => head(a) === head(b);
  return { fakeReadings, pickSimilar, mutate, align, sameMean };
})();

/* Luyện tập trắc nghiệm */
// "từ（cách đọc）" — bỏ phần cách đọc khi từ vốn viết bằng kana (あなた（あなた）)
const wr = (w, r) => !r || r === w || !hasKanji(w) ? w : `${w}（${r}）`;
// Người mới (Nhập môn, N5) chưa học chữ Hán: Nhập môn không hỏi cách đọc chữ Hán; N5 chỉ hỏi với từ gồm toàn chữ Hán N5 (kèm nghĩa gợi ý).
// Thay vào đó: nghe rồi chọn cách viết hiragana đúng (luyện đọc kana). Lựa chọn từ luôn kèm cách đọc.
const N5K = new Set((K.N5 || []).map((k) => k[0]));
const isBeg = (lv) => lv === "START" || lv === "N5";
const allN5Kanji = (w) => [...w].filter((ch) => hasKanji(ch)).every((ch) => N5K.has(ch));
function vocabQ(w, pool, mode, lv) {
  const [word, reading, mean] = w;
  // hỏi cách đọc chỉ có nghĩa khi từ có chữ Hán; từ kana/katakana → hỏi nghĩa
  if (mode === "read" && !hasKanji(word)) mode = isBeg(lv) && /^[ぁ-ゖー]+$/.test(word) ? "kana" : "mean";
  if (mode === "read" && (lv === "START" || (lv === "N5" && !allN5Kanji(word)))) mode = "kana";
  const beg = isBeg(lv), show = (x) => { const r = (pool.find((y) => y[0] === x) || [x, x])[1]; return !beg || !hasKanji(x) || !r || r === x ? x : lv === "START" ? `${r}（${x}）` : `${x}（${r}）`; };
  if (mode === "kana") {
    const rd = kataToHira(String(reading).split(/[／/・]/)[0].trim()), fakes = DX.fakeReadings(rd, rd, 3);
    if (fakes.length < 3) fakes.push(...DX.pickSimilar(rd, pool.filter((x) => x[0] !== word && !/[／/]/.test(x[1])).map((x) => kataToHira(x[1])), 3 - fakes.length, { bad: (x) => fakes.includes(x) || x === rd }));
    return { q: `🎧 Nghe và chọn cách viết hiragana đúng của từ “${esc(mean)}”`, c: [rd, ...fakes], a: 0, ex: `${wr(word, reading)}: ${mean}`, say: sayR(reading, word), autoSay: true, html: true, big: true };
  }
  if (mode === "read") {
    // "足; 脚" / "いく; ゆく": hỏi theo cách viết & cách đọc đầu tiên, các cách đọc kia không được làm đáp án sai
    const vs = (x) => String(x).split(/\s*[;；／/]\s*/).filter(Boolean), w0 = vs(word)[0], rs = vs(reading).map(kataToHira), r0 = rs[0];
    const fakes = DX.fakeReadings(w0, r0, 3, rs);
    if (fakes.length < 3) fakes.push(...DX.pickSimilar(r0, pool.filter((x) => x[0] !== word && hasKanji(x[0]) && !/[;；／/]/.test(x[1])).map((x) => x[1]), 3 - fakes.length, { bad: (x) => fakes.includes(x) || rs.includes(x) }));
    return { q: `Cách đọc của <span class="jp-big">${esc(w0)}</span>${beg ? ` <small class="muted">(${esc(mean)})</small>` : ""} là?`, c: [r0, ...fakes], a: 0, ex: `${wr(word, reading)}: ${mean}`, say: sayR(r0, w0), html: true };
  }
  if (mode === "listen") {
    // từ có cách đọc nghe gần giống (không trùng âm)
    const cand = pool.filter((x) => x[0] !== word && kataToHira(x[1]) !== kataToHira(reading)), byR = new Map(cand.map((x) => [x[1], x[0]]));
    const others = DX.pickSimilar(reading, [...byR.keys()], 3).map((r) => byR.get(r));
    return { q: `🎧 Nghe và chọn từ đúng`, c: [word, ...others].map(show), a: 0, ex: `${wr(word, reading)}: ${mean}`, say: sayR(reading, word), autoSay: true, html: true };
  }
  if (mode === "jp") {
    const others = DX.pickSimilar(word, pool.filter((x) => x[0] !== word && x[1] !== reading), 3, { key: (x) => x[0], bad: (x) => DX.sameMean(x[2], mean) });
    return { q: `Từ nào có nghĩa “${esc(mean)}”?`, c: [word, ...others].map(show), a: 0, ex: `${wr(word, reading)}: ${mean}`, html: true };
  }
  const others = DX.pickSimilar(mean, pool.filter((x) => x[0] !== word).map((x) => x[2]), 3);
  return { q: lv === "START" && hasKanji(word) && reading && reading !== word ? `<span class="jp-big">${esc(reading)}</span> <small class="muted">(${esc(word)})</small> nghĩa là?` : `<span class="jp-big">${esc(word)}</span>${hasKanji(word) && reading && reading !== word ? ` <small class="muted">(${esc(reading)})</small>` : ""} nghĩa là?`, c: [mean, ...others], a: 0, ex: `${wr(word, reading)}: ${mean}`, say: sayR(reading, word), html: true };
}
// kind: "mean" | "which" | "fill" (bỏ trống → ngẫu nhiên)
function grammarQ(g, pool, kind) {
  const core = (pat) => String(pat).split(/[／/・,、]|\s/)[0].replace(/[～〜]/g, "").replace(/[（(].*?[）)]/g, "").trim();
  if (!kind) kind = ["mean", "which", "fill"][Math.floor(Math.random() * 3)];
  if (kind === "fill") {
    const jpOnly = (x) => x.length >= 2 && /^[ぁ-ゖァ-ヺー一-鿿々]+$/.test(x);
    const c0 = core(g[0]), exs = jpOnly(c0) ? (g[4] || []).filter((e) => e[0].includes(c0)) : [];
    const others = [...new Set(pool.filter((x) => x[0] !== g[0]).map((x) => core(x[0])).filter((x) => jpOnly(x) && x !== c0 && !c0.includes(x) && !x.includes(c0)))];
    if (exs.length && others.length >= 3) {
      const ex = exs[Math.floor(Math.random() * exs.length)];
      return { q: `Chọn từ điền vào chỗ trống:<br><span class="jp-inline">${esc(ex[0]).replace(esc(c0), '<span class="blank">　＿＿　</span>')}</span><br><small class="muted">${esc(ex[1])}</small>`, c: [c0, ...DX.pickSimilar(c0, others, 3)], a: 0, ex: `${g[0]}: ${g[1]} — ${ex[0]}`, html: true };
    }
    kind = "which";
  }
  if (kind === "mean") {
    const others = DX.pickSimilar(g[1], pool.filter((x) => x[0] !== g[0]).map((x) => x[1]), 3);
    return { q: `Mẫu <span class="jp-big sm">${esc(g[0])}</span> có nghĩa là?`, c: [g[1], ...others], a: 0, ex: `${g[0]}: ${g[1]}. Ví dụ: ${g[4][0][0]} — ${g[4][0][1]}`, html: true };
  }
  const ex = g[4][Math.floor(Math.random() * g[4].length)];
  const others = DX.pickSimilar(g[0], pool.filter((x) => x[0] !== g[0] && !DX.sameMean(x[1], g[1])), 3, { key: (x) => x[0] });
  return { q: `Câu sau dùng mẫu ngữ pháp nào?<br><span class="jp-inline">${esc(ex[0])}</span><br><small class="muted">${esc(ex[1])}</small>`, c: [g[0], ...others], a: 0, ex: `${g[0]}: ${g[1]}`, html: true };
}
let quizN = store.get("nihongoPro.quizN", 20);
document.addEventListener("click", (e) => { const b = e.target.closest("[data-quizn]"); if (!b) return; quizN = +b.dataset.quizn; store.set("nihongoPro.quizN", quizN); $$("[data-quizn]").forEach((x) => x.classList.toggle("active", x === b)); });
views.quiz = (lv, type) => {
  if (lv && type) {
    const allPool = C.vocab[lv] || [], viPool = allPool.filter((w) => isVi(w[2]));
    const pool = type === "read" || viPool.length < 40 ? allPool : viPool;
    let qs = []; const N = quizN;
    const kanjiQ = (k, kp) => ({ q: `Âm Hán Việt của <span class="jp-big">${k[0]}</span>?`, c: [k[1], ...DX.pickSimilar(k[1], kp.map((x) => x[1]), 3)], a: 0, ex: `${k[0]}: ${k[1]} — ${k[4]}. On: ${k[2]}; Kun: ${k[3] || "—"}`, html: true });
    if (type === "mean" || type === "read" || type === "jp" || type === "listen") qs = sample(type === "read" ? pool.filter((w) => hasKanji(w[0]) || isBeg(lv) && /^[ぁ-ゖー]+$/.test(w[0])) : pool, N).map((w) => vocabQ(w, pool, type, lv));
    else if (type === "grammar") { const gp = C.grammar[lv]; qs = Array.from({ length: Math.ceil(N / gp.length) }, () => shuffle(gp.slice())).flat().slice(0, N).map((g) => grammarQ(g, gp)); }
    else if (type === "mix") {
      const gp = C.grammar[lv] || [], kp = K[lv] || [], vm = ["mean", "read", "jp", "listen"];
      qs = Array.from({ length: N }, (_, i) => {
        const t = i % 5;
        if (t === 3 && gp.length) return grammarQ(sample(gp, 1)[0], gp);
        if (t === 4 && kp.length) return kanjiQ(sample(kp, 1)[0], kp);
        const w = sample(pool, 1)[0], m = vm[i % 4]; return vocabQ(w, pool, m === "read" && !hasKanji(w[0]) ? "mean" : m, lv);
      });
      qs = shuffle(qs);
    }
    else if (type === "kanji" && K[lv] && K[lv].length) { const kp = K[lv]; qs = sample(kp, N).map((k) => ({ q: `Âm Hán Việt của <span class="jp-big">${k[0]}</span>?`, c: [k[1], ...DX.pickSimilar(k[1], kp.map((x) => x[1]), 3)], a: 0, ex: `${k[0]}: ${k[1]} — ${k[4]}. On: ${k[2]}; Kun: ${k[3] || "—"}`, html: true })); }
    if (qs.length) return runQuiz({ title: `Luyện tập ${lv === "START" ? "Nhập môn" : lv}`, back: "#/quiz", qs, xp: 2, tag: `${lv}-${type}` });
  }
  lv = LEVELS.includes(lv) ? lv : ui.level;
  const types = [["mean", "🈯 Nghĩa của từ", "Từ tiếng Nhật → nghĩa tiếng Việt"], ["jp", "🇻🇳 Việt → Nhật", "Chọn từ tiếng Nhật đúng nghĩa"], lv === "START" ? ["read", "🔤 Nghe & nhận mặt chữ", "Nghe từ → chọn cách viết hiragana đúng"] : lv === "N5" ? ["read", "🔤 Cách đọc & mặt chữ", "Kanji N5 → cách đọc; từ khác: nghe → chọn hiragana"] : ["read", "🔤 Cách đọc", "Chọn cách đọc hiragana đúng"], ["listen", "🎧 Nghe chọn từ", "Nghe phát âm → chọn từ đúng"], ["grammar", "📘 Ngữ pháp", "Nghĩa, cách dùng, điền vào chỗ trống"], ["mix", "🔀 Tổng hợp", "Trộn mọi dạng: từ vựng, nghe, ngữ pháp, kanji"], ...(K[lv] ? [["kanji", "漢 Âm Hán Việt", "Nhận diện âm Hán Việt của kanji"]] : [])];
  main(`${pageHead("PRACTICE", "Luyện tập JLPT", "Chọn số câu mỗi lượt, có đáp án và giải thích ngay. Muốn làm bài theo đúng cấu trúc đề thi có hẹn giờ? Vào <a href='#/exam'>Thi thử JLPT</a>.")}
  ${levelChips("data-quizlv", lv)}<div class="toolbar"><span class="muted">Số câu mỗi lượt:</span>${[10, 20, 30, 50].map((n) => `<button class="chip ${quizN === n ? "active" : ""}" data-quizn="${n}">${n}</button>`).join("")}</div><section class="quick-grid">${types.map(([t, n, d]) => `<a class="quick-card" href="#/quiz/${lv}/${t}"><b>${n}</b><small>${d}</small></a>`).join("")}</section>
  ${P.quizHistory.length ? `<article class="content-card"><h3>Lịch sử gần đây</h3>${P.quizHistory.slice(-6).reverse().map((h) => `<div class="hist-row"><span>${esc(h.tag)}</span><b>${h.score}/${h.total}</b><small>${esc(h.date)}</small></div>`).join("")}</article>` : ""}`);
};
function runQuiz({ title, back, qs, xp, tag, onFinish }) {
  let i = 0, score = 0, answered = false;
  const items = qs.map((q) => ({ ...q, order: shuffle(q.c.map((_, k) => k)) }));
  const render = () => {
    if (i >= items.length) {
      const msg = onFinish ? onFinish(score, items.length) : "";
      P.quizHistory.push({ tag, score, total: items.length, date: today() }); P.quizHistory = P.quizHistory.slice(-50); save();
      main(`<a class="text-btn" href="${back}">← Quay lại</a>${pageHead("RESULT", title, "")}<article class="study-card center"><div class="score-big">${score}/${items.length}</div><p>${msg || (score === items.length ? "Xuất sắc! 🎉" : score >= items.length * 0.7 ? "Tốt lắm! 👍" : "Cố gắng thêm nhé! 💪")}</p>
      <div class="inline-actions"><button class="primary-btn" data-requiz>Làm lại</button><a class="secondary-btn" href="${back}">Quay lại</a></div></article>`);
      $("[data-requiz]").onclick = () => router();
      return;
    }
    const q = items[i]; answered = false;
    if (q.autoSay) setTimeout(() => { tts.stop(); tts.say(q.say); }, 250);
    main(`<a class="text-btn" href="${back}">← Thoát</a>${pageHead(`CÂU ${i + 1}/${items.length}`, title, "")}
    <div class="progress-track"><div class="progress-fill" style="width:${i / items.length * 100}%"></div></div>
    <article class="study-card"><div class="q-text">${q.html ? q.q : esc(q.q)} ${q.say ? speakBtn(q.say) : ""}</div>
    ${q.order.map((ci) => `<button class="quiz-option ${q.big ? "jp big-opt" : ""}" data-ci="${ci}">${esc(q.c[ci])}</button>`).join("")}<div class="explain" hidden></div>
    <button class="primary-btn full" id="qNext" hidden>${i + 1 < items.length ? "Câu tiếp →" : "Xem kết quả"}</button></article>`);
    $(".study-card").addEventListener("click", (e) => {
      const b = e.target.closest(".quiz-option"); if (!b || answered) return; answered = true;
      const ci = +b.dataset.ci, ok = ci === q.a; if (ok) { score++; addXP(xp); }
      $$(".quiz-option").forEach((o) => { const c = +o.dataset.ci; if (c === q.a) o.classList.add("correct"); else if (c === ci) o.classList.add("wrong"); o.disabled = true; });
      const ex = $(".explain"); ex.hidden = false; ex.innerHTML = `<b>${ok ? "✅ Chính xác!" : "❌ Chưa đúng."}</b> ${esc(q.ex || "")}`;
      const nb = $("#qNext"); nb.hidden = false; nb.onclick = () => { i++; render(); }; nb.focus();
    });
  };
  render();
}

/* ---------- THI THỬ JLPT ---------- */
function customExams() { return store.get(CUSTOM_EXAM_KEY, []); }
/* Cấu trúc điểm JLPT (得点区分・合格点・基準点) theo công bố của JLPT */
const JLPT_SPEC = {
  N1: { pass: 100, total: 180, areas: [{ key: "lang", name: "言語知識（文字・語彙・文法）", max: 60, min: 19 }, { key: "read", name: "読解", max: 60, min: 19 }, { key: "listen", name: "聴解", max: 60, min: 19 }] },
  N2: { pass: 90, total: 180, areas: [{ key: "lang", name: "言語知識（文字・語彙・文法）", max: 60, min: 19 }, { key: "read", name: "読解", max: 60, min: 19 }, { key: "listen", name: "聴解", max: 60, min: 19 }] },
  N3: { pass: 95, total: 180, areas: [{ key: "lang", name: "言語知識（文字・語彙・文法）", max: 60, min: 19 }, { key: "read", name: "読解", max: 60, min: 19 }, { key: "listen", name: "聴解", max: 60, min: 19 }] },
  N4: { pass: 90, total: 180, areas: [{ key: "lang", name: "言語知識（文字・語彙・文法）・読解", max: 120, min: 38 }, { key: "listen", name: "聴解", max: 60, min: 19 }] },
  N5: { pass: 80, total: 180, areas: [{ key: "lang", name: "言語知識（文字・語彙・文法）・読解", max: 120, min: 38 }, { key: "listen", name: "聴解", max: 60, min: 19 }] }
};
const FULL = window.NP_EXAMS_FULL || {};
// Đề 第2回 trở đi chỉ ghi câu hỏi; tên phần, thời gian, số/loại 問題, lời dẫn, ví dụ lấy từ đề 第1回 cùng cấp.
Object.values(FULL).forEach((list) => list.forEach((ex, i) => {
  if (!i) return; const base = list[0];
  ex.sections.forEach((sec, si) => {
    const bs = base.sections[si] || {}; sec.name = sec.name || bs.name; sec.min = sec.min || bs.min;
    (sec.mondai || []).forEach((m, mi) => { const bm = (bs.mondai || [])[mi] || {}; ["no", "type", "area", "inst", "rei", "audioChoices", "fixedOrder"].forEach((k) => { if (m[k] === undefined && bm[k] !== undefined) m[k] = bm[k]; }); });
  });
}));
function examSource(id) {
  if (id.startsWith("full:")) { const [, lv, n] = id.split(":"); const ex = (FULL[lv] || [])[+n]; return ex ? { id, level: lv, title: ex.title, sections: ex.sections, builtin: true, full: true } : null; }
  if (id.startsWith("builtin:")) { const lv = id.split(":")[1]; return E[lv] ? { id, level: lv, title: `Đề mô phỏng ${lv} — số 1`, sections: E[lv].sections, builtin: true } : null; }
  const c = customExams().find((x) => x.id === id); return c ? { ...c, builtin: false } : null;
}
// Đề đầy đủ: thứ tự lựa chọn cố định như đề in sẵn, nhưng xáo trộn theo hạt giống để đáp án không luôn là 1.
function seededOrder(str, n) {
  let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const o = Array.from({ length: n }, (_, k) => k);
  for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
function buildRun(src) {
  const sections = src.sections.map((s, si) => {
    const qs = [];
    (s.mondai || s.parts || []).forEach((p, pi) => {
      const keep = p.fixedOrder || p.audioChoices; // thứ tự cố định: đề thật in sẵn 1–4
      const push = (q, passage) => qs.push({ type: p.type, no: p.no || pi + 1, inst: p.inst || "", rei: p.rei || "", area: p.area || "", audioChoices: !!p.audioChoices, listen: !!(q.lines || p.listen), q: q.q || "", c: q.c, a: q.a, ex: q.ex || "", passage: passage || q.passage || null, lines: q.lines || null, ban: q.ban || "", order: p.fixedOrder ? q.c.map((_, k) => k) : src.full ? seededOrder((q.q || "") + (q.lines ? JSON.stringify(q.lines) : "") + q.c.join("|"), q.c.length) : keep ? q.c.map((_, k) => k) : shuffle(q.c.map((_, k) => k)) });
      (p.qs || []).forEach((q) => push(q));
      (p.items || []).forEach((it) => (it.qs || []).forEach((q) => push(q, it.passage)));
    });
    return { name: s.name, vi: s.vi || "", min: s.min || Math.max(5, Math.ceil(qs.length * 1.2)), qs };
  });
  return { id: src.id, level: src.level, title: src.title, full: !!src.full, oncePlay: !!src.full, played: {}, sections, sec: 0, cur: 0, answers: sections.map((s) => s.qs.map(() => null)), flags: sections.map((s) => s.qs.map(() => false)), endAt: null, started: Date.now(), finished: false };
}
let RUN = store.get(runKey(), null);
let examTimer = null;
const saveRun = () => store.set(runKey(), RUN);

views.exam = () => {
  const lv = JLPT.includes(ui.level) ? ui.level : "N5";
  const cust = customExams();
  main(`${pageHead("JLPT MOCK TEST", "Thi thử JLPT", "Làm bài theo cấu trúc các phần thi của JLPT, có đồng hồ đếm ngược từng phần, bảng chọn câu, đánh dấu câu cần xem lại, chấm điểm và giải thích bằng tiếng Việt.")}
  ${voiceTipCard()}
  ${RUN && !RUN.finished ? `<article class="content-card warn"><b>Bạn đang làm dở: ${esc(RUN.title)}</b><div class="inline-actions left"><button class="primary-btn" data-exam-resume>Tiếp tục làm bài</button><button class="secondary-btn" data-exam-abandon>Hủy bài đang làm</button></div></article>` : ""}
  <article class="content-card"><h2>① Đề thi thử đầy đủ (theo cấu trúc đề thật)</h2>
  <p class="muted">Bố cục giống đề JLPT hiện hành: cùng các phần thi và thời gian, cùng thứ tự, tên và số câu của từng ${"問題"}, lời dẫn đề, đánh số câu, phần nghe chỉ phát 1 lần, câu 発話表現・即時応答 chỉ nghe lựa chọn. Chấm điểm theo 得点区分 với 合格点・基準点. Câu hỏi do Nihongo Pro tự biên soạn.</p>
  ${levelChips("data-examlv", lv, JLPT)}
  ${(FULL[lv] || []).length ? (FULL[lv] || []).map((ex, i) => { const cnt = (sec) => sec.mondai.reduce((a, m) => a + (m.qs || []).length + (m.items || []).reduce((b, it) => b + it.qs.length, 0), 0); return `<div class="full-exam"><div class="row-between"><b>${esc(ex.title)}</b><button class="primary-btn" data-exam-start="full:${lv}:${i}">Bắt đầu →</button></div>
   ${ex.sections.map((sec) => `<details class="exam-structure"><summary><b>${esc(sec.name)}</b> · ${sec.min}分 · ${cnt(sec)}問</summary><table class="score-table"><tbody>${sec.mondai.map((m) => `<tr><td>${lv === "N5" || lv === "N4" ? "もんだい" : "問題"}${m.no}</td><td>${esc(m.type)}</td><td>${(m.qs || []).length + (m.items || []).reduce((b, it) => b + it.qs.length, 0)}問</td></tr>`).join("")}</tbody></table></details>`).join("")}</div>`; }).join("") : `<p class="muted">Đề đầy đủ cho cấp ${lv} đang được biên soạn.</p>`}
  <h3>Đề rút gọn (luyện nhanh ~30 câu)</h3>
  <div class="exam-structure">${E[lv].sections.map((s) => `<div class="lesson-row"><div><b>${esc(s.name)}</b><small>${esc(s.vi)}</small></div><span class="badge">${s.min} phút</span></div>`).join("")}</div>
  <button class="primary-btn" data-exam-start="builtin:${lv}">Bắt đầu đề ${lv} →</button></article>

  <article class="content-card"><h2>② Đề chính thức JLPT</h2>
  <p>Đề thi và đề các năm trước của JLPT thuộc bản quyền của Japan Foundation và JEES, nên trang <b>không được phép đăng lại nguyên văn</b>. Bạn có thể dùng các nguồn chính thức, hợp pháp sau:</p>
  <ul class="notes"><li><a target="_blank" rel="noopener" href="https://www.jlpt.jp/samples/forlearners.html">Đề mẫu chính thức N1–N5 (miễn phí, có file nghe & đáp án) — jlpt.jp ↗</a></li>
  <li><a target="_blank" rel="noopener" href="https://www.jlpt.jp/e/samples/forlearners.html">Trang đề mẫu bản tiếng Anh ↗</a></li>
  <li>Sách <i>日本語能力試験 公式問題集</i> (Official Practice Workbook) — mua tại nhà sách hoặc theo hướng dẫn trên <a target="_blank" rel="noopener" href="https://www.jlpt.jp/">jlpt.jp ↗</a></li></ul>
  <p>👉 Nếu bạn có đề hợp pháp (sách đã mua, đề do giáo viên cung cấp…), hãy <b>nhập đề vào mục ③</b> để làm bài với đồng hồ, chấm điểm và lưu lịch sử ngay trên trang này. Đề nhập chỉ lưu trong trình duyệt của bạn.</p></article>

  <article class="content-card"><h2>③ Đề của bạn</h2>
  ${cust.length ? `<section class="lesson-list">${cust.map((c) => `<div class="lesson-row"><div><b>${esc(c.title)}</b><small>${esc(c.level || "")} · ${c.sections.reduce((s, x) => s + (x.parts || []).reduce((a, p) => a + (p.qs || []).length + (p.items || []).reduce((b, it) => b + it.qs.length, 0), 0), 0)} câu</small></div><button class="secondary-btn" data-exam-start="${esc(c.id)}">Làm bài</button><button class="icon-btn sm" data-exam-del="${esc(c.id)}" aria-label="Xóa đề">🗑</button></div>`).join("")}</section>` : `<p class="muted">Chưa có đề nào.</p>`}
  <details class="import-box"><summary><b>＋ Nhập đề (định dạng JSON)</b></summary>
   <p class="muted">Dán nội dung JSON hoặc chọn file .json. Bấm “Chép mẫu” để xem định dạng: mỗi câu gồm <code>q</code> (câu hỏi), <code>c</code> (4 lựa chọn), <code>a</code> (vị trí đáp án đúng, bắt đầu từ 0), <code>ex</code> (giải thích), có thể thêm <code>passage</code> (đoạn văn) hoặc <code>lines</code> (lời thoại để đọc).</p>
   <textarea id="importText" rows="8" placeholder='{"title":"...","level":"N3","sections":[...]}'></textarea>
   <div class="inline-actions left"><button class="primary-btn" id="importBtn">Nhập đề</button><button class="secondary-btn" id="templateBtn">Chép mẫu</button><label class="secondary-btn file-btn">Chọn file .json<input type="file" id="importFile" accept=".json,application/json" hidden></label></div>
  </details></article>

  <article class="content-card"><h3>Lịch sử thi</h3>${(P.examHistory || []).slice(-10).reverse().map((h) => `<div class="hist-row"><span>${esc(h.title || h.level)}</span><b>${h.score}/${h.total} (${Math.round(h.score / Math.max(1, h.total) * 100)}%)</b><small>${esc(h.date)}</small></div>`).join("") || `<p class="muted">Chưa có bài thi nào.</p>`}</article>
  <p class="tiny muted">Lưu ý: JLPT thật dùng điểm quy đổi (scaled score) và điểm sàn từng phần; tỷ lệ đúng ở đây chỉ để tham khảo, không quy đổi được sang điểm chính thức.</p>`);
  $("#importBtn").onclick = () => importExam($("#importText").value);
  $("#templateBtn").onclick = () => { $("#importText").value = JSON.stringify(EXAM_TEMPLATE, null, 1); toast("Đã chép mẫu vào ô nhập. Sửa nội dung rồi bấm “Nhập đề”."); };
  $("#importFile").onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $("#importText").value = r.result; importExam(r.result); }; r.readAsText(f); };
};
const EXAM_TEMPLATE = { title: "Đề luyện của tôi — N4", level: "N4", sections: [
  { name: "言語知識（文字・語彙）", min: 10, parts: [{ type: "漢字読み", inst: "＿＿の ことばは ひらがなで どう 書きますか。", qs: [{ q: "[[空港]]まで 何で 行きますか。", c: ["くうこう", "くこう", "そらこう", "くうご"], a: 0, ex: "空港（くうこう）: sân bay." }] }] },
  { name: "言語知識（文法）・読解", min: 15, parts: [{ type: "読解", inst: "つぎの 文章を 読んで、しつもんに 答えて ください。", items: [{ passage: "（Đoạn văn ở đây）", qs: [{ q: "（Câu hỏi）", c: ["A", "B", "C", "D"], a: 2, ex: "Giải thích" }] }] }] },
  { name: "聴解", min: 10, parts: [{ type: "聴解", inst: "音声を聞いて、いちばん いい ものを えらんで ください。", qs: [{ lines: [["女", "あした、何時に 会いますか。"], ["男", "10時に しましょう。"]], q: "二人は何時に会いますか。", c: ["9時", "10時", "11時", "12時"], a: 1, ex: "10時に しましょう." }] }] }
] };
function importExam(text) {
  let d; try { d = JSON.parse(text); } catch (e) { return toast("JSON không hợp lệ: " + e.message); }
  const errs = [];
  if (!d || !Array.isArray(d.sections) || !d.sections.length) errs.push("Thiếu danh sách sections.");
  (d.sections || []).forEach((s, si) => (s.parts || []).forEach((p, pi) => {
    const all = [...(p.qs || []), ...(p.items || []).flatMap((it) => it.qs || [])];
    all.forEach((q, qi) => { if (!Array.isArray(q.c) || q.c.length < 2 || !(Number.isInteger(q.a) && q.a >= 0 && q.a < q.c.length)) errs.push(`Phần ${si + 1}, nhóm ${pi + 1}, câu ${qi + 1}: thiếu lựa chọn (c) hoặc đáp án (a) không hợp lệ.`); });
  }));
  if (errs.length) return toast(errs.slice(0, 2).join(" "));
  const list = customExams(); list.push({ id: "custom:" + Date.now(), title: String(d.title || "Đề không tên"), level: String(d.level || ""), sections: d.sections });
  store.set(CUSTOM_EXAM_KEY, list); toast("Đã nhập đề thành công!"); views.exam();
}
function startExam(id) {
  const src = examSource(id); if (!src) return toast("Không tìm thấy đề.");
  RUN = buildRun(src); RUN.endAt = Date.now() + RUN.sections[0].min * 60e3; saveRun(); examScreen();
}
function fmtTime(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
const qHTML = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, "<u>$1</u>").replace(/★/g, '<span class="star">★</span>').replace(/＿＿/g, '<span class="blank">　　</span>').replace(/\{(\d+)\}/g, '<span class="blank-no">$1</span>').replace(/\n/g, "<br>");
/* Furigana trong đề thi thử: START/N5/N4 → mọi chữ Hán; N3–N1 → chỉ từ khó hơn cấp đề (giống đề JLPT thật).
   Dữ liệu tạo sẵn bằng tools/furigana (MeCab/UniDic) → furigana.js, tải khi cần. */
const FURI_LV = { START: 6, N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
let furiOn = store.get("nihongoPro.examFuri", true);
function loadFuri(cb) {
  if (window.NP_FURI) return cb && cb();
  (loadFuri.cbs = loadFuri.cbs || []).push(cb); if (loadFuri.busy) return; loadFuri.busy = true;
  const el = document.createElement("script"), v = ($("script[src*='app.js']")?.src.split("v=")[1]) || "";
  el.src = "furigana.js?v=" + v; el.onload = () => loadFuri.cbs.forEach((f) => f && f()); el.onerror = () => { loadFuri.busy = false; };
  document.head.appendChild(el);
}
function furiMark(text, lv, force) {
  const lvn = FURI_LV[lv]; if (!(furiOn || force) || !lvn || !text || !window.NP_FURI) return text;
  const d = window.NP_FURI[cyrb53(text).toString(36)]; if (!d) return text;
  let out = "", p = 0;
  d.split(";").forEach((x) => { const [o, L, rd, l] = x.split(","), st = +o; if ((lvn < 4 && +l >= lvn) || st < p) return; out += text.slice(p, st) + "\u0001" + text.slice(st, st + +L) + "\u0002" + rd + "\u0003"; p = st + +L; });
  return out + text.slice(p);
}
const rubyFix = (h) => h.replace(/\u0001([^\u0002]*)\u0002([^\u0003]*)\u0003/g, "<ruby>$1<rt>$2</rt></ruby>");
const qF = (s, lv) => rubyFix(qHTML(furiMark(s, lv)));
const eF = (s, lv) => rubyFix(esc(furiMark(s, lv)));
const noChoiceFuri = (q) => /表記|語形成|漢字読み|書き/.test(q.type || ""); // lựa chọn chính là đáp án chữ Hán → không gắn cách đọc
const furiBtn = () => `<button class="chip ${furiOn ? "active" : ""}" data-furi-toggle title="Hiện cách đọc trên chữ Hán">ふりがな ${furiOn ? "Bật" : "Tắt"}</button>`;
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-furi-toggle]")) return;
  furiOn = !furiOn; store.set("nihongoPro.examFuri", furiOn);
  if (location.hash === "#/exam/run" && RUN) examScreen({ keep: true }); else if (location.hash === "#/exam/result" && LAST_RESULT) examResult(...LAST_RESULT);
});
let LAST_RESULT = null;
function examScreen(opt) {
  if (!RUN) return views.exam();
  if (!window.NP_FURI && FURI_LV[RUN.level]) loadFuri(() => { if (RUN && location.hash === "#/exam/run") examScreen({ keep: true }); });
  if (location.hash !== "#/exam/run") { history.replaceState(null, "", "#/exam/run"); }
  const keepY = opt && opt.keep && ui.examSecShown === RUN.sec + ":" + RUN.title ? window.scrollY : null;
  const S = RUN.sections[RUN.sec], LV = RUN.level, A = RUN.answers[RUN.sec], F = RUN.flags[RUN.sec];
  const groups = []; S.qs.forEach((x, k) => { const g = groups[groups.length - 1]; if (g && g.no === x.no) g.items.push(k); else groups.push({ no: x.no, type: x.type, items: [k] }); });
  const kana = LV === "N5" || LV === "N4", MON = kana ? "もんだい" : "問題", BAN = kana ? "ばん" : "番";
  const label = (x, k) => x.ban ? x.ban : x.listen ? `${k - S.qs.findIndex((y) => y.no === x.no) + 1}${BAN}` : `${k + 1}`;
  const hasListen = S.qs.some((x) => x.lines);
  const qBlock = (q, k) => {
    const cF = noChoiceFuri(q) ? (x) => qHTML(x) : (x) => qF(x, LV), ans = A[k], played = !!RUN.played[RUN.sec + ":" + k];
    return `<div class="exam-q ${F[k] ? "flagged" : ""}" id="eq${k}">
   <div class="q-number">${q.listen ? `<span class="qn ban">${label(q, k)}</span>` : `<span class="qn">${k + 1}</span>`}<button class="chip flag-chip ${F[k] ? "flag-on" : ""}" data-exam-flag="${k}">🚩 ${F[k] ? "Bỏ đánh dấu" : "Xem lại"}</button></div>
   ${q.lines ? `<div class="listening-panel"><div class="inline-actions left"><button class="primary-btn" data-exam-play="${k}" ${RUN.oncePlay && played ? "disabled" : ""}>${played ? "Đã phát" : "▶ Phát âm thanh"}</button>${RUN.oncePlay ? "" : `<button class="secondary-btn" data-stop>⏹ Dừng</button>`}</div>${q.audioChoices ? `<small class="muted">Các lựa chọn chỉ được đọc, không in trên đề.</small>` : ""}</div>` : ""}
   ${q.audioChoices ? (q.q && !q.listen ? `<p class="exam-prompt muted">（${esc(q.q)}）</p>` : "") : (/^\{\d+\}$/.test(q.q) ? "" : `<p class="exam-prompt">${qF(q.q, LV)}</p>`)}
   <div class="exam-choices ${q.audioChoices ? "audio-only" : ""}">${q.order.map((ci, n) => `<button class="exam-choice ${ans === ci ? "selected" : ""}" data-exam-pick="${ci}" data-k="${k}"><span class="num">${n + 1}</span>${q.audioChoices ? "" : `<span>${cF(q.c[ci])}</span>`}</button>`).join("")}</div></div>`;
  };
  const body = groups.map((g) => {
    const q0 = S.qs[g.items[0]]; let html = `<article class="exam-question exam-mondai"><div class="mondai-head"><b>${MON}${g.no}</b><span class="badge">${esc(q0.type)}</span></div>`;
    let inst = null, pass = null;
    g.items.forEach((k, i) => {
      const q = S.qs[k];
      if (q.inst && q.inst !== inst) { html += `<p class="exam-inst">${qF(q.inst, LV)}</p>`; inst = q.inst; }
      if (i === 0 && q.rei) html += `<div class="rei"><b>（れい）</b>${noChoiceFuri(q) ? qHTML(q.rei) : qF(q.rei, LV)}</div>`;
      if (q.passage && q.passage !== pass) { html += `<div class="exam-passage">${qF(q.passage, LV)}</div>`; pass = q.passage; }
      html += qBlock(q, k);
    });
    return html + `</article>`;
  }).join("");
  $("#main").innerHTML = `
  <div class="exam-top"><div><b>${esc(RUN.title)}</b><small>${esc(S.name)} · Phần ${RUN.sec + 1}/${RUN.sections.length}</small></div>${FURI_LV[LV] ? furiBtn() : ""}<div class="timer" id="examTimer">⏱ ${fmtTime(RUN.endAt - Date.now())}</div></div>
  <details class="marksheet" ${(ui.msOpen ?? innerWidth > 700) ? "open" : ""}><summary>解答用紙 · Bảng trả lời (<span id="msCount">${A.filter((x) => x !== null).length}</span>/${S.qs.length}) · bấm số để đến câu</summary>
  ${groups.map((g) => `<div class="ms-row"><span class="ms-no">${MON}${g.no}</span><div class="exam-nav">${g.items.map((k) => { const x = S.qs[k], a = A[k]; return `<button class="chip ${a !== null ? "answered" : ""} ${F[k] ? "flagged" : ""}" data-exam-go="${k}" title="${esc(x.type)}">${label(x, k)}${a !== null ? `<i>${x.order.indexOf(a) + 1}</i>` : ""}</button>`; }).join("")}</div></div>`).join("")}</details>
  ${hasListen ? `<div class="listening-panel exam-listen-opts"><small class="muted">${RUN.oncePlay ? "Như thi thật: mỗi câu chỉ được nghe <b>một lần</b>." : "Có thể nghe lại."}</small> <button class="chip" data-voice-settings>🔊 Giọng nam/nữ</button> <label class="switch tiny"><input type="checkbox" data-exam-once ${RUN.oncePlay ? "checked" : ""}> Chế độ thi thật (nghe 1 lần)</label></div>` : ""}
  ${body}
  <div class="exam-actions"><button class="primary-btn" data-exam-endsec>${RUN.sec < RUN.sections.length - 1 ? "Nộp phần này & sang phần tiếp" : "Nộp bài & chấm điểm"}</button></div>
  <div id="examConfirm"></div>`;
  const same = keepY !== null; ui.examSecShown = RUN.sec + ":" + RUN.title;
  if (same) window.scrollTo(0, keepY); else if (RUN.cur > 0 && $("#eq" + RUN.cur)) $("#eq" + RUN.cur).scrollIntoView({ block: "start" }); else window.scrollTo(0, 0);
  $(".marksheet")?.addEventListener("toggle", (e) => { ui.msOpen = e.target.open; });
  clearInterval(examTimer);
  examTimer = setInterval(() => {
    if (!RUN || RUN.finished) return clearInterval(examTimer);
    const left = RUN.endAt - Date.now(), el = $("#examTimer");
    if (!el) return clearInterval(examTimer);
    el.textContent = "⏱ " + fmtTime(left); el.classList.toggle("low", left < 60e3);
    if (left <= 0) { clearInterval(examTimer); toast("Hết giờ phần này!"); nextSection(); }
  }, 500);
}
function confirmEndSection() {
  const unanswered = RUN.answers[RUN.sec].filter((x) => x === null).length;
  const last = RUN.sec === RUN.sections.length - 1;
  $("#examConfirm").innerHTML = `<article class="content-card warn"><p>${unanswered ? `Còn <b>${unanswered}</b> câu chưa trả lời. ` : ""}${last ? "Nộp bài và xem kết quả?" : "Sau khi sang phần tiếp, bạn không quay lại phần này được."}</p>
  <div class="inline-actions left"><button class="primary-btn" data-exam-confirm>Xác nhận</button><button class="secondary-btn" data-exam-cancel>Tiếp tục làm</button></div></article>`;
  $("#examConfirm").scrollIntoView({ behavior: "smooth", block: "center" });
}
function nextSection() {
  tts.stop();
  if (RUN.sec < RUN.sections.length - 1) { RUN.sec++; RUN.cur = 0; RUN.endAt = Date.now() + RUN.sections[RUN.sec].min * 60e3; saveRun(); examScreen(); }
  else finishExam();
}
function finishExam() {
  clearInterval(examTimer); RUN.finished = true;
  const per = RUN.sections.map((s, si) => ({ name: s.name, total: s.qs.length, score: s.qs.filter((q, k) => RUN.answers[si][k] === q.a).length }));
  const score = per.reduce((a, b) => a + b.score, 0), total = per.reduce((a, b) => a + b.total, 0);
  const spec = JLPT_SPEC[RUN.level];
  if (RUN.full && spec) {
    const areas = spec.areas.map((ar) => { let c = 0, t = 0; RUN.sections.forEach((s, si) => s.qs.forEach((q, k) => { if ((spec.areas.some((z) => z.key === q.area) ? q.area : "lang") === ar.key) { t++; if (RUN.answers[si][k] === q.a) c++; } })); return { ...ar, correct: c, count: t, scaled: t ? Math.round(c / t * ar.max) : 0 }; });
    RUN.scaled = { areas, sum: areas.reduce((a, b) => a + b.scaled, 0), pass: spec.pass, total: spec.total };
    RUN.scaled.ok = RUN.scaled.sum >= spec.pass && areas.every((a) => a.scaled >= a.min);
  }
  P.examHistory.push({ title: RUN.title, level: RUN.level, score, total, per, scaled: RUN.scaled ? RUN.scaled.sum : undefined, date: new Date().toLocaleString("vi-VN") }); P.examHistory = P.examHistory.slice(-50);
  addXP(score * 3);
  const done = RUN; RUN = null; store.del(runKey());
  examResult(done, per, score, total);
}
function examResult(run, per, score, total) {
  history.replaceState(null, "", "#/exam/result"); LAST_RESULT = [run, per, score, total];
  const LV = run.level;
  if (!window.NP_FURI && FURI_LV[LV]) loadFuri(() => { if (location.hash === "#/exam/result" && LAST_RESULT) examResult(...LAST_RESULT); });
  const pct = Math.round(score / Math.max(1, total) * 100);
  main(`${pageHead("RESULT", "Kết quả: " + esc(run.title), "")}
  ${run.scaled ? `<article class="study-card center score-report"><span class="eyebrow">得点区分別得点 · Điểm theo phần (quy đổi ước tính)</span>
   <div class="score-big ${run.scaled.ok ? "" : "ng"}">${run.scaled.sum}<small>/${run.scaled.total}</small></div>
   <p><b>${run.scaled.ok ? "✅ Đạt (合格)" : "❌ Chưa đạt (不合格)"}</b> · Điểm đỗ (合格点): ${run.scaled.pass}/${run.scaled.total}</p>
   <table class="score-table"><thead><tr><th>得点区分</th><th>Đúng</th><th>Điểm</th><th>基準点</th></tr></thead><tbody>
   ${run.scaled.areas.map((a) => `<tr class="${a.scaled >= a.min ? "" : "ng"}"><td>${esc(a.name)}</td><td>${a.correct}/${a.count}</td><td><b>${a.scaled}</b>/${a.max}</td><td>${a.min} ${a.scaled >= a.min ? "✓" : "✗"}</td></tr>`).join("")}</tbody></table>
   <p class="tiny muted">JLPT thật dùng phương pháp quy đổi theo lý thuyết đáp ứng câu hỏi (IRT), nên điểm ở đây chỉ là ước tính tuyến tính theo tỷ lệ câu đúng. Muốn đỗ phải đạt cả tổng điểm ≥ 合格点 và từng phần ≥ 基準点.</p></article>` : ""}
  <article class="study-card center"><div class="score-big">${score}/${total}</div><p><b>${pct}%</b> câu đúng · ${pct >= 70 ? "Rất tốt! 🎉" : pct >= 55 ? "Khá — tiếp tục ôn các phần còn yếu. 👍" : "Cần ôn thêm — xem kỹ giải thích bên dưới. 💪"}</p>
  <div class="per-section">${per.map((p) => `<div class="per-row"><span>${esc(p.name)}</span><div class="progress-track"><div class="progress-fill" style="width:${p.score / Math.max(1, p.total) * 100}%"></div></div><b>${p.score}/${p.total}</b></div>`).join("")}</div>
  <div class="inline-actions"><a class="primary-btn" href="#/exam">Về trang thi thử</a><button class="secondary-btn" data-exam-wrong>Chỉ hiện câu sai</button></div></article>
  <h2>Xem lại & giải thích</h2>${FURI_LV[LV] ? `<div class="toolbar">${furiBtn()}</div>` : ""}
  <div id="reviewList">${run.sections.map((s, si) => `<h3>${esc(s.name)}</h3>${s.qs.map((q, k) => {
    const a = run.answers[si][k], ok = a === q.a;
    return `<article class="exam-question review ${ok ? "ok" : "ng"}"><div class="exam-type"><b>${ok ? "✅" : "❌"} ${q.no ? `問題${q.no} · ` : ""}Câu ${k + 1}</b> <span class="badge">${esc(q.type)}</span></div>
    ${q.passage && (k === 0 || s.qs[k - 1].passage !== q.passage) ? `<div class="exam-passage">${qF(q.passage, LV)}</div>` : ""}
    ${q.lines ? `<div class="script">${q.lines.map(([w, t]) => `<p><b>${esc(w === "ナ" ? "" : w + "：")}</b>${eF(t, LV)}</p>`).join("")}</div>` : ""}
    <p class="exam-prompt">${qF(q.q, LV)}</p>
    <ul class="review-choices">${q.order.map((ci, n) => `<li class="${ci === q.a ? "correct" : ci === a ? "wrong" : ""}">${n + 1}. ${noChoiceFuri(q) ? qHTML(q.c[ci]) : qF(q.c[ci], LV)}${ci === q.a ? " ✔" : ci === a ? " ✘ (bạn chọn)" : ""}</li>`).join("")}</ul>
    ${a === null ? `<p class="muted">Bạn chưa trả lời câu này.</p>` : ""}${q.ex ? `<div class="explain">💡 ${esc(q.ex)}</div>` : ""}</article>`;
  }).join("")}`).join("")}</div>`);
}

/* Tiến độ */
views.progress = () => {
  const hist = P.examHistory.slice(-10);
  main(`${pageHead("PROGRESS", "Tiến độ cá nhân", "")}
  <section class="stats-grid"><article class="stat-card"><span>⭐</span><b>${P.xp}</b><small>XP</small></article><article class="stat-card"><span>🔥</span><b>${curStreak()}</b><small>Chuỗi ngày học</small></article>
  <article class="stat-card"><span>🧠</span><b>${P.known.length}</b><small>Từ đã thuộc / ${DICT.length}</small></article><article class="stat-card"><span>📝</span><b>${P.examHistory.length}</b><small>Lần thi thử</small></article></section>
  <article class="content-card"><h2>Lộ trình</h2>${LEVELS.map((l) => { const d = unitsDone(l), n = unitCount(l); const kn = (C.vocab[l] || []).filter((w) => P.known.includes(w[0] + "|" + w[1])).length; return `<div class="per-row"><span>${LEVEL_INFO[l].name}</span><div class="progress-track"><div class="progress-fill" style="width:${d / n * 100}%"></div></div><b>${d}/${n} bài · ${kn}/${C.vocab[l].length} từ</b></div>`; }).join("")}</article>
  <article class="content-card"><h2>Thi thử gần đây</h2>${hist.length ? `<div class="bars">${hist.map((h) => { const p = Math.round(h.score / Math.max(1, h.total) * 100); return `<div class="bar-col" title="${esc(h.title)} — ${p}%"><div class="bar" style="height:${Math.max(4, p)}%"></div><small>${p}%</small></div>`; }).join("")}</div>
  ${hist.slice().reverse().map((h) => `<div class="hist-row"><span>${esc(h.title || h.level)}</span><b>${h.score}/${h.total}</b><small>${esc(h.date)}</small></div>`).join("")}` : `<p class="muted">Chưa có. <a href="#/exam">Làm đề thi thử đầu tiên →</a></p>`}</article>
  <article class="content-card sync-cta"><div><h2>📱 ⇄ 💻 Đồng bộ giữa các thiết bị</h2><p class="muted">Chuyển tiến độ giữa điện thoại và máy tính bằng một đường link.</p></div><a class="primary-btn" href="#/sync">Đồng bộ →</a></article>
  <article class="content-card"><h2>Sao lưu dữ liệu</h2><p class="muted">Xuất tiến độ của hồ sơ “${esc(activeProfile().name)}” ra file để cất giữ hoặc chuyển máy.</p>
  <div class="inline-actions left"><button class="secondary-btn" id="exportBtn">⬇ Xuất file</button><label class="secondary-btn file-btn">⬆ Nhập file<input type="file" id="importProg" accept=".json" hidden></label><button class="secondary-btn danger" id="resetBtn">Xóa toàn bộ tiến độ</button></div></article>`);
  $("#exportBtn").onclick = () => { const b = new Blob([JSON.stringify(P, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `nihongo-pro-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $("#importProg").onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { P = mergeProgress(P, JSON.parse(r.result)); save(); toast("Đã nhập tiến độ."); views.progress(); } catch { toast("File không hợp lệ."); } }; r.readAsText(f); };
  $("#resetBtn").onclick = (e) => { if (e.target.dataset.sure) { P = normalizeXP(freshProgress()); save(); toast("Đã xóa tiến độ."); views.progress(); } else { e.target.dataset.sure = 1; e.target.textContent = "Bấm lần nữa để xác nhận xóa"; } };
};
function mergeProgress(a, b) {
  a = normalizeXP(Object.assign(freshProgress(), a || {})); b = normalizeXP(Object.assign(freshProgress(), b || {}));
  const srs = { ...b.srs }; Object.entries(a.srs || {}).forEach(([k, v]) => { const o = srs[k]; if (!o || v.box > o.box || (v.box === o.box && v.due > o.due)) srs[k] = v; });
  const uniq = (x, y, n) => [...new Set([...x, ...y].map((h) => JSON.stringify(h)))].map((t) => JSON.parse(t)).slice(-n);
  const xpBy = { ...b.xpBy }; Object.entries(a.xpBy).forEach(([k, v]) => { xpBy[k] = Math.max(v, xpBy[k] || 0); });
  const later = (a.lastStudy || "") >= (b.lastStudy || "") ? a : b, other = later === a ? b : a;
  const streak = later.lastStudy === other.lastStudy ? Math.max(a.streak || 0, b.streak || 0) : later.streak || 0;
  // các trường khác (điểm phần giao tiếp, EJU, BJT, Minna…): gộp sâu — số lấy lớn hơn, mảng gộp, đối tượng gộp đệ quy
  const KNOWN = new Set(Object.keys(freshProgress()));
  const deep = (x, y) => {
    if (Array.isArray(x) && Array.isArray(y)) return [...new Set([...y, ...x].map((h) => JSON.stringify(h)))].map((t) => JSON.parse(t));
    if (x && y && typeof x === "object" && typeof y === "object") { const o = { ...y }; Object.keys(x).forEach((k) => { o[k] = k in y ? deep(x[k], y[k]) : x[k]; }); return o; }
    if (typeof x === "number" && typeof y === "number") return Math.max(x, y);
    return x === undefined ? y : x;
  };
  const extra = {}; [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !KNOWN.has(k)).forEach((k) => { extra[k] = later === a ? deep(a[k], b[k]) : deep(b[k], a[k]); });
  return normalizeXP({ ...extra, xp: 0, xpBy, streak, lastStudy: later.lastStudy || "",
    completed: [...new Set([...a.completed, ...b.completed])], known: [...new Set([...a.known, ...b.known])], srs,
    examHistory: uniq(a.examHistory, b.examHistory, 50), quizHistory: uniq(a.quizHistory, b.quizHistory, 50), updatedAt: Date.now() });
}

/* ---------- Hồ sơ người học ---------- */
function switchProfile(id) {
  if (!PROFILES.some((p) => p.id === id)) return;
  save(); ACTIVE = id; store.set(ACTIVE_KEY, id);
  P = loadProgress(id); clearInterval(examTimer); RUN = store.get(runKey(), null);
  updateIdentity(); renderTopStats(); toast(`Đã chuyển sang hồ sơ “${activeProfile().name}”.`); go("#/home");
}
const avatarPicker = (cur) => `<div class="avatar-pick">${AVATARS.map((a) => `<button type="button" class="av ${a === cur ? "active" : ""}" data-av="${a}">${a}</button>`).join("")}</div>`;
function wireAvatarPicker(root) { root.addEventListener("click", (e) => { const b = e.target.closest("[data-av]"); if (!b) return; $$("[data-av]", root).forEach((x) => x.classList.toggle("active", x === b)); }); }
const pickedAvatar = (root) => ($("[data-av].active", root) || {}).dataset?.av || "🌸";
views.profiles = () => {
  const me = activeProfile();
  main(`${pageHead("PROFILES", "Hồ sơ & đồng bộ", "Mỗi hồ sơ lưu tiến độ riêng (XP, bài học, từ đã thuộc, thẻ ôn, lịch sử thi) ngay trong trình duyệt này — không cần đăng ký, không gửi dữ liệu lên máy chủ nào.")}
  <article class="content-card sync-cta"><div><h2>📱 ⇄ 💻 Học trên nhiều thiết bị?</h2><p class="muted">Dùng <b>mã đồng bộ</b> để chuyển tiến độ giữa điện thoại và máy tính: gửi link cho chính mình qua Zalo, Messenger hoặc email rồi mở trên máy kia.</p></div><a class="primary-btn" href="#/sync">Đồng bộ ngay →</a></article>
  <article class="content-card"><h2>Hồ sơ trên thiết bị này</h2><div class="profile-list">${PROFILES.map((p) => { const pr = p.id === ACTIVE ? P : loadProgress(p.id); return `<div class="profile-row ${p.id === ACTIVE ? "current" : ""}"><span class="profile-av">${esc(p.avatar)}</span><div><b>${esc(p.name)}</b> ${p.pin ? "🔒" : ""}<small>⭐ ${pr.xp} XP · 📚 ${pr.completed.length} bài · 🧠 ${pr.known.length} từ</small></div>
   ${p.id === ACTIVE ? `<span class="badge">Đang dùng</span>` : `<button class="secondary-btn" data-profile-use="${p.id}">Chuyển</button>`}</div>`; }).join("")}</div><div id="pinAsk"></div></article>
  <article class="content-card" id="editBox"><h2>Sửa hồ sơ đang dùng</h2>
   <div class="field"><label for="pName">Tên hiển thị</label><input id="pName" type="text" maxlength="30" value="${esc(me.name)}"></div>
   <div class="field"><label>Ảnh đại diện</label>${avatarPicker(me.avatar)}</div>
   <div class="field"><label for="pPin">Mã PIN 4 số (tùy chọn)</label><input id="pPin" type="password" inputmode="numeric" maxlength="4" placeholder="${me.pin ? "Đã đặt — nhập mã mới để đổi, để trống để giữ nguyên" : "Để trống nếu không cần"}"></div>
   ${me.pin ? `<label class="switch"><input type="checkbox" id="pPinOff"> Bỏ mã PIN</label>` : ""}
   <div class="inline-actions left"><button class="primary-btn" id="pSave">Lưu</button>${PROFILES.length > 1 ? `<button class="secondary-btn danger" id="pDel">Xóa hồ sơ này</button>` : ""}</div>
   <p class="tiny muted">Mã PIN chỉ để tránh người khác bấm nhầm vào hồ sơ của bạn trên cùng một máy, không phải lớp bảo mật mạnh.</p></article>
  <article class="content-card" id="addBox"><h2>＋ Thêm hồ sơ mới</h2><p class="muted">Dùng khi nhiều người học chung một máy.</p>
   <div class="field"><label for="nName">Tên</label><input id="nName" type="text" maxlength="30" placeholder="Ví dụ: Minh Anh"></div>
   <div class="field"><label>Ảnh đại diện</label>${avatarPicker("🐱")}</div>
   <button class="primary-btn" id="nAdd">Tạo hồ sơ</button></article>
  ${cloud.ready ? `<article class="content-card"><p>Trang này cũng đã bật tài khoản đám mây. <a href="#/account">Đăng nhập tài khoản →</a></p></article>` : ""}`);
  wireAvatarPicker($("#editBox")); wireAvatarPicker($("#addBox"));
  $("#pSave").onclick = () => {
    const name = $("#pName").value.trim(); if (!name) return toast("Hãy nhập tên.");
    const pin = $("#pPin").value.trim(); if (pin && !/^\d{4}$/.test(pin)) return toast("Mã PIN phải gồm đúng 4 chữ số.");
    me.name = name; me.avatar = pickedAvatar($("#editBox"));
    if (pin) me.pin = pinHash(pin); if ($("#pPinOff")?.checked) me.pin = "";
    saveProfiles(); updateIdentity(); toast("Đã lưu hồ sơ."); views.profiles();
  };
  if ($("#pDel")) $("#pDel").onclick = (e) => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Bấm lần nữa để xóa vĩnh viễn"; return; }
    const id = ACTIVE; PROFILES = PROFILES.filter((p) => p.id !== id); saveProfiles(); store.del(progKey(id)); store.del(EXAM_RUN_KEY + ":" + id);
    ACTIVE = PROFILES[0].id; store.set(ACTIVE_KEY, ACTIVE); P = loadProgress(ACTIVE); RUN = store.get(runKey(), null); updateIdentity(); renderTopStats(); toast("Đã xóa hồ sơ."); views.profiles();
  };
  $("#nAdd").onclick = () => {
    const name = $("#nName").value.trim(); if (!name) return toast("Hãy nhập tên cho hồ sơ mới.");
    const p = { id: newProfileId(), name, avatar: pickedAvatar($("#addBox")), pin: "" }; PROFILES.push(p); saveProfiles(); switchProfile(p.id);
  };
};
function askPinThen(p) {
  $("#pinAsk").innerHTML = `<div class="pin-box"><label for="pinIn">Nhập mã PIN của “${esc(p.name)}”</label><div class="search-box"><input id="pinIn" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><button class="primary-btn" id="pinOk">Mở</button></div></div>`;
  const ok = () => { if (pinHash($("#pinIn").value.trim()) === p.pin) switchProfile(p.id); else toast("Mã PIN không đúng."); };
  $("#pinOk").onclick = ok; $("#pinIn").onkeydown = (e) => { if (e.key === "Enter") ok(); }; $("#pinIn").focus();
}

/* ---------- Mã đồng bộ (không cần máy chủ) ---------- */
const b64u = {
  enc(bytes) { let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
  dec(str) { const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4)); return Uint8Array.from(bin, (c) => c.charCodeAt(0)); }
};
async function encodeSync() {
  const me = activeProfile(), payload = { v: 1, name: me.name, avatar: me.avatar, at: Date.now(), p: P };
  let bytes = new TextEncoder().encode(JSON.stringify(payload)), tag = "J";
  if (window.CompressionStream) { try { bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer()); tag = "D"; } catch { /* giữ dạng chưa nén */ } }
  return "NP1" + tag + b64u.enc(bytes);
}
const BROKEN = "Mã bị lỗi hoặc không đầy đủ (có thể bị cắt mất khi gửi qua tin nhắn). Hãy tạo link mới và thử lại.";
async function decodeSync(raw) {
  let code = String(raw || "").trim(); const m = code.match(/NP1[JD][A-Za-z0-9_-]+/); if (!m) throw new Error("Không tìm thấy mã đồng bộ hợp lệ.");
  code = m[0]; let bytes;
  try { bytes = b64u.dec(code.slice(4)); } catch { throw new Error(BROKEN); }
  if (code[3] === "D") { if (!window.DecompressionStream) throw new Error("Trình duyệt này quá cũ để đọc mã. Hãy cập nhật trình duyệt."); try { bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()); } catch { throw new Error(BROKEN); } }
  let d; try { d = JSON.parse(new TextDecoder().decode(bytes)); } catch { d = null; } if (!d || d.v !== 1 || !d.p) throw new Error("Mã không đúng định dạng."); return d;
}
const syncLink = (code) => location.origin + location.pathname + "#/sync/" + code;
views.sync = async (incoming) => {
  const me = activeProfile();
  main(`<a class="text-btn" href="#/profiles">← Hồ sơ</a>${pageHead("SYNC", "Đồng bộ điện thoại ⇄ máy tính", "Không cần tài khoản hay máy chủ: tiến độ được đóng gói thành một đường link. Mở link trên máy kia, tiến độ sẽ được <b>gộp</b> (không ghi đè, không mất dữ liệu của máy nào).")}
  <div id="syncIn"></div>
  <article class="content-card"><h2>① Gửi tiến độ từ máy này</h2><p class="muted">Hồ sơ: <b>${esc(me.avatar)} ${esc(me.name)}</b> · ⭐ ${P.xp} XP · 📚 ${P.completed.length} bài · 🧠 ${P.known.length} từ</p>
   <button class="primary-btn" id="mkCode">Tạo link đồng bộ</button><div id="codeOut"></div></article>
  <article class="content-card"><h2>② Nhận tiến độ trên máy kia</h2><p class="muted">Cách nhanh nhất: <b>bấm vào link</b> đã gửi. Hoặc dán link / mã vào ô dưới.</p>
   <textarea id="codePaste" rows="3" placeholder="Dán link hoặc mã bắt đầu bằng NP1…"></textarea><div class="inline-actions left"><button class="primary-btn" id="readCode">Đọc mã</button></div></article>
  <article class="content-card"><h3>Mẹo dùng hằng ngày</h3><ul class="notes">
   <li>Cuối buổi học trên điện thoại: <b>Tạo link → Chia sẻ</b> → gửi vào Zalo “Cloud của tôi”, Messenger hoặc email của chính mình.</li>
   <li>Tối mở link đó trên máy tính → bấm <b>Gộp tiến độ</b>. Học xong trên máy tính thì làm ngược lại.</li>
   <li>Luôn dùng link <b>mới nhất</b>. Mở lại link cũ cũng không sao: dữ liệu chỉ được gộp thêm, không bị lùi lại.</li>
   <li>Bài thi đang làm dở không được chuyển — hãy nộp bài trước khi đổi máy.</li></ul></article>`);
  $("#mkCode").onclick = async () => {
    const code = await encodeSync(), link = syncLink(code);
    $("#codeOut").innerHTML = `<div class="code-box"><textarea readonly rows="3" id="codeText">${esc(link)}</textarea>
     <div class="inline-actions left">${navigator.share ? `<button class="primary-btn" id="shareCode">📤 Chia sẻ</button>` : ""}<button class="secondary-btn" id="copyLink">📋 Sao chép link</button><button class="secondary-btn" id="copyCode">Sao chép mã</button></div>
     <p class="tiny muted">Link dài ${link.length.toLocaleString("vi-VN")} ký tự. Nếu ứng dụng nhắn tin cắt ngắn link, hãy dùng “Sao chép mã” rồi dán vào ô ② trên máy kia.</p></div>`;
    const copy = async (t, msg) => { try { await navigator.clipboard.writeText(t); toast(msg); } catch { const ta = $("#codeText"); ta.value = t; ta.select(); document.execCommand("copy"); toast(msg); } };
    $("#copyLink").onclick = () => copy(link, "Đã sao chép link.");
    $("#copyCode").onclick = () => copy(code, "Đã sao chép mã.");
    if ($("#shareCode")) $("#shareCode").onclick = () => navigator.share({ title: "Nihongo Pro — tiến độ của " + me.name, text: "Mở link này trên máy kia để đồng bộ tiến độ học:", url: link }).catch(() => { });
  };
  $("#readCode").onclick = () => showIncoming($("#codePaste").value);
  if (incoming) { history.replaceState(null, "", "#/sync"); showIncoming(incoming); }
};
async function showIncoming(raw) {
  const box = $("#syncIn");
  let d; try { d = await decodeSync(raw); } catch (e) { box.innerHTML = `<article class="content-card warn"><p>❌ ${esc(e.message)}</p></article>`; box.scrollIntoView({ behavior: "smooth" }); return; }
  const inc = normalizeXP(Object.assign(freshProgress(), d.p)), me = activeProfile();
  const fresh = !P.xp && !P.completed.length && !P.known.length && me.name === "Người học";
  box.innerHTML = `<article class="content-card incoming"><h2>📥 Tiến độ nhận được</h2>
   <p><b>${esc(d.avatar || "🌸")} ${esc(d.name || "Không tên")}</b> · tạo lúc ${esc(new Date(d.at).toLocaleString("vi-VN"))}</p>
   <p>⭐ ${inc.xp} XP · 📚 ${inc.completed.length} bài · 🧠 ${inc.known.length} từ · 🗂️ ${Object.keys(inc.srs).length} thẻ ôn · 📝 ${inc.examHistory.length} bài thi</p>
   <div class="field"><label for="syncTarget">Gộp vào hồ sơ</label><select id="syncTarget">${PROFILES.map((p) => `<option value="${p.id}" ${p.id === ACTIVE ? "selected" : ""}>${esc(p.avatar)} ${esc(p.name)}</option>`).join("")}<option value="__new">＋ Tạo hồ sơ mới “${esc(d.name || "Người học")}”</option></select></div>
   ${fresh ? `<p class="tiny muted">Hồ sơ trên máy này còn trống — sau khi gộp sẽ tự đổi tên thành “${esc(d.name)}”.</p>` : ""}
   <div class="inline-actions left"><button class="primary-btn" id="doMerge">Gộp tiến độ</button><button class="secondary-btn" id="noMerge">Bỏ qua</button></div></article>`;
  box.scrollIntoView({ behavior: "smooth" });
  $("#noMerge").onclick = () => { box.innerHTML = ""; };
  $("#doMerge").onclick = () => {
    let target = $("#syncTarget").value;
    if (target === "__new") { const p = { id: newProfileId(), name: d.name || "Người học", avatar: d.avatar || "🌸", pin: "" }; PROFILES.push(p); saveProfiles(); target = p.id; }
    if (target === ACTIVE) { P = mergeProgress(P, inc); if (fresh) { me.name = d.name || me.name; me.avatar = d.avatar || me.avatar; saveProfiles(); } save(); updateIdentity(); }
    else { store.set(progKey(target), mergeProgress(loadProgress(target), inc)); }
    toast("✅ Đã gộp tiến độ!");
    if (target !== ACTIVE) { switchProfile(target); return; }
    views.sync();
  };
}

/* ---------- Tài khoản & đồng bộ (Supabase, tùy chọn) ---------- */
const cloud = {
  sb: null, user: null, ready: false,
  async init() {
    if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return;
    try {
      await new Promise((ok, fail) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"; s.onload = ok; s.onerror = fail; document.head.appendChild(s); });
      cloud.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey); cloud.ready = true;
      const { data } = await cloud.sb.auth.getSession(); if (data.session) await cloud.onLogin(data.session.user);
      cloud.sb.auth.onAuthStateChange((ev, session) => { if (ev === "SIGNED_IN" && session && (!cloud.user || cloud.user.id !== session.user.id)) cloud.onLogin(session.user); if (ev === "SIGNED_OUT") { cloud.user = null; updateIdentity(); } });
    } catch (e) { console.warn("Supabase không khởi tạo được", e); }
  },
  async onLogin(user) {
    cloud.user = user; updateIdentity();
    const { data, error } = await cloud.sb.from("learning_progress").select("progress").eq("user_id", user.id).maybeSingle();
    if (!error && data && data.progress) P = mergeProgress(P, data.progress);
    save(); await cloud.push(); router();
  },
  async push() {
    if (!cloud.user) return;
    const { error } = await cloud.sb.from("learning_progress").upsert({ user_id: cloud.user.id, progress: P, updated_at: new Date().toISOString() });
    if (error) console.warn("Lỗi đồng bộ", error.message);
  }
};
function updateIdentity() {
  const me = activeProfile();
  const name = cloud.user ? (cloud.user.user_metadata?.name || cloud.user.email) : me.name;
  $("#sideName").textContent = name; $("#sideStatus").textContent = cloud.user ? "Đã đồng bộ đám mây" : PROFILES.length > 1 ? "Bấm để đổi hồ sơ" : "Hồ sơ trên thiết bị này";
  $("#sideAvatar").textContent = cloud.user ? name.slice(0, 1).toUpperCase() : me.avatar;
  $("#topAvatar").textContent = cloud.user ? name.slice(0, 1).toUpperCase() : me.avatar;
}
views.account = () => {
  if (!cloud.ready) {
    main(`${pageHead("ACCOUNT", "Tài khoản & đồng bộ", "")}<article class="content-card"><h2>Đang dùng chế độ khách</h2><p>Tiến độ được lưu trong trình duyệt của thiết bị này. Bạn có thể <a href="#/progress">xuất/nhập file tiến độ</a> để chuyển máy.</p>
    <p class="muted">Để mỗi người có tài khoản riêng và đồng bộ nhiều thiết bị, chủ trang cần cấu hình Supabase trong <code>config.js</code> (xem README).</p></article>`); return;
  }
  if (cloud.user) {
    main(`${pageHead("ACCOUNT", "Tài khoản", "")}<article class="content-card"><p>Đăng nhập: <b>${esc(cloud.user.email)}</b></p><p class="muted">Tiến độ tự động đồng bộ lên đám mây.</p><div class="inline-actions left"><button class="secondary-btn" id="syncNow">Đồng bộ ngay</button><button class="secondary-btn danger" id="logoutBtn">Đăng xuất</button></div></article>`);
    $("#syncNow").onclick = async () => { await cloud.push(); toast("Đã đồng bộ."); };
    $("#logoutBtn").onclick = async () => { await cloud.sb.auth.signOut(); cloud.user = null; updateIdentity(); toast("Đã đăng xuất."); views.account(); };
    return;
  }
  let mode = "login";
  main(`${pageHead("ACCOUNT", "Đăng nhập", "Đăng nhập để lưu tiến độ riêng và đồng bộ giữa các thiết bị.")}<article class="content-card auth-card">
   <div class="field"><label for="aEmail">Email</label><input id="aEmail" type="email" autocomplete="email"></div>
   <div class="field"><label for="aPass">Mật khẩu</label><input id="aPass" type="password" autocomplete="current-password" placeholder="Ít nhất 6 ký tự"></div>
   <div class="field" id="aNameF" hidden><label for="aName">Tên hiển thị</label><input id="aName" type="text"></div>
   <div class="auth-actions"><button class="primary-btn full" id="aSubmit">Đăng nhập</button><button class="secondary-btn full" id="aToggle">Tạo tài khoản mới</button><button class="text-btn" id="aForgot">Quên mật khẩu?</button></div><p class="tiny muted" id="aMsg"></p></article>`);
  const msg = (t) => { $("#aMsg").textContent = t; };
  $("#aToggle").onclick = () => { mode = mode === "login" ? "signup" : "login"; $("#aNameF").hidden = mode === "login"; $("#aSubmit").textContent = mode === "login" ? "Đăng nhập" : "Đăng ký"; $("#aToggle").textContent = mode === "login" ? "Tạo tài khoản mới" : "Đã có tài khoản? Đăng nhập"; };
  $("#aForgot").onclick = async () => { const email = $("#aEmail").value.trim(); if (!email) return msg("Nhập email trước."); const { error } = await cloud.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); msg(error ? error.message : "Đã gửi email đặt lại mật khẩu."); };
  $("#aSubmit").onclick = async () => {
    const email = $("#aEmail").value.trim(), password = $("#aPass").value;
    if (!email || password.length < 6) return msg("Email hoặc mật khẩu chưa hợp lệ (mật khẩu ≥ 6 ký tự).");
    msg("Đang xử lý…");
    if (mode === "signup") { const { data, error } = await cloud.sb.auth.signUp({ email, password, options: { data: { name: $("#aName").value.trim() } } }); if (error) return msg(error.message); if (!data.session) return msg("Đã tạo tài khoản. Hãy kiểm tra email để xác nhận rồi đăng nhập."); }
    else { const { error } = await cloud.sb.auth.signInWithPassword({ email, password }); if (error) return msg(error.message); }
    toast("Đăng nhập thành công!"); go("#/home");
  };
};

/* ---------- modal ---------- */
function openModal(html) { const d = $("#modal"); $("#modalBody").innerHTML = html; if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }

/* ---------- định tuyến ---------- */
function go(h) { if (location.hash === h) router(); else location.hash = h; }
function router() {
  tts.stop();
  const md = $("#modal"); if (md && md.open) md.close();
  const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/");
  let [v, ...args] = parts;
  if (v === "exam" && args[0] === "run") { if (RUN && !RUN.finished) return examScreen(); v = "exam"; args = []; }
  if (v === "exam" && args[0] === "result") { v = "exam"; args = []; }
  if (v !== "exam") clearInterval(examTimer);
  if (window.NP_EJU_LEAVE) window.NP_EJU_LEAVE(v, args);
  if (window.NP_BJT_LEAVE) window.NP_BJT_LEAVE(v, args);
  if (window.NP_KAIWA_LEAVE) window.NP_KAIWA_LEAVE(v, args);
  const fn = views[v] || views.home;
  $$(".nav-item").forEach((n) => n.classList.toggle("active", n.getAttribute("href") === "#/" + v));
  $("#sidebar").classList.remove("open"); $("#scrim").hidden = true;
  fn(...args);
}
window.addEventListener("hashchange", router);
document.addEventListener("click", (e) => { if (e.target.id === "voiceTipOff") { store.set("nihongoPro.voiceTipOff", true); $("#voiceTip")?.remove(); } });

/* ---------- sự kiện chung (ủy quyền) ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button, [data-word], [data-kanji]"); if (!t) return;
  const ds = t.dataset;
  if (ds.say !== undefined) { tts.stop(); tts.say(ds.say); return; }
  if (ds.stop !== undefined) { tts.stop(); return; }
  if (ds.known) { const id = ds.known; const i = P.known.indexOf(id); if (i >= 0) P.known.splice(i, 1); else { P.known.push(id); addXP(1); } save(); const on = P.known.includes(id); $$(`[data-known="${CSS.escape(id)}"]`).forEach((b) => { b.classList.toggle("on", on); if (b.classList.contains("sm")) b.textContent = on ? "✓" : "☆"; else b.textContent = on ? "✓ Đã thuộc" : "☆ Đánh dấu đã thuộc"; }); return; }
  if (ds.addSrs) { addToSrs(ds.addSrs.split("§")); return; }
  if (ds.word && !t.closest("button")) { showWord(ds.word); return; }
  if (ds.kanji) { showKanji(ds.kanji); return; }
  if (ds.kana) { ui.kanaType = ds.kana; views.kana(); return; }
  if (ds.toggleRoma !== undefined) { ui.showRoma = !ui.showRoma; views.kana(); return; }
  if (ds.path) return go("#/path/" + ds.path);
  if (ds.vocab) return go("#/vocab/" + ds.vocab);
  if (ds.kanjilv) { if (JLPT.includes(ds.kanjilv)) setLevel(ds.kanjilv); return go("#/kanji/" + ds.kanjilv); }
  if (ds.grammar) return go("#/grammar/" + ds.grammar);
  if (ds.reading) return go("#/reading/" + ds.reading);
  if (ds.listening) return go("#/listening/" + ds.listening);
  if (ds.quizlv) { setLevel(ds.quizlv); return go("#/quiz/" + ds.quizlv); }
  if (ds.rate) { tts.rate = +ds.rate; store.set("nihongoPro.rate", tts.rate); $$("[data-rate]").forEach((b) => b.classList.toggle("active", +b.dataset.rate === tts.rate)); return; }
  if (ds.play) { const [lv, i] = ds.play.split(":"); { const it = R.listening[lv][+i]; tts.dialogue(tts.listenSeq(it.lines, it.q)); } return; }
  if (ds.profileUse) { const p = PROFILES.find((x) => x.id === ds.profileUse); if (p) { if (p.pin) askPinThen(p); else switchProfile(p.id); } return; }
  if (ds.examlv) { setLevel(ds.examlv); views.exam(); return; }
  if (ds.examStart) { startExam(ds.examStart); return; }
  if (ds.examDel) { store.set(CUSTOM_EXAM_KEY, customExams().filter((x) => x.id !== ds.examDel)); toast("Đã xóa đề."); views.exam(); return; }
  if (ds.examResume !== undefined) { examScreen(); return; }
  if (ds.examAbandon !== undefined) { RUN = null; store.del(runKey()); views.exam(); return; }
  if (RUN && !RUN.finished) {
    if (ds.examPick) {
      const k = +ds.k, S = RUN.sections[RUN.sec], q = S.qs[k], a = +ds.examPick;
      const was = RUN.answers[RUN.sec][k]; RUN.answers[RUN.sec][k] = a; RUN.cur = k; saveRun();
      $$(`#eq${k} .exam-choice`).forEach((b) => b.classList.toggle("selected", b === t));
      const chip = $(`[data-exam-go="${k}"]`); if (chip) { chip.classList.add("answered"); chip.innerHTML = `${chip.firstChild.textContent}<i>${q.order.indexOf(a) + 1}</i>`; }
      if (was === null) { const c = $("#msCount"); if (c) c.textContent = RUN.answers[RUN.sec].filter((x) => x !== null).length; }
      return;
    }
    if (ds.examGo) { const k = +ds.examGo; RUN.cur = k; saveRun(); $("#eq" + k)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (ds.examFlag !== undefined) {
      const k = +ds.examFlag, on = RUN.flags[RUN.sec][k] = !RUN.flags[RUN.sec][k]; saveRun();
      t.classList.toggle("flag-on", on); t.textContent = "🚩 " + (on ? "Bỏ đánh dấu" : "Xem lại");
      $("#eq" + k)?.classList.toggle("flagged", on); $(`[data-exam-go="${k}"]`)?.classList.toggle("flagged", on);
      return;
    }
    if (ds.examPlay !== undefined) {
      const k = +ds.examPlay, q = RUN.sections[RUN.sec].qs[k], key = RUN.sec + ":" + k;
      if (RUN.oncePlay && RUN.played[key]) return;
      tts.stop(); $$("[data-exam-play]").forEach((b) => { if (b !== t && b.textContent === "Đang phát…") b.textContent = "Đã phát"; });
      RUN.played[key] = true; RUN.cur = k; saveRun(); t.disabled = RUN.oncePlay; t.textContent = "Đang phát…";
      const seq = q.audioChoices ? [...q.lines] : tts.listenSeq(q.lines, q.q);
      if (q.audioChoices) q.order.forEach((ci, n) => seq.push(["ナ", `${n + 1}、${q.c[ci]}`]));
      tts.dialogue(seq, () => { t.textContent = "Đã phát"; });
      return;
    }
    if (ds.examEndsec !== undefined) { confirmEndSection(); return; }
    if (ds.examConfirm !== undefined) { nextSection(); return; }
    if (ds.examCancel !== undefined) { $("#examConfirm").innerHTML = ""; return; }
  }
  if (ds.examWrong !== undefined) { const on = t.classList.toggle("active"); $$("#reviewList .review.ok").forEach((el) => { el.hidden = on; }); t.textContent = on ? "Hiện tất cả câu" : "Chỉ hiện câu sai"; return; }
});
document.addEventListener("change", (e) => { const t = e.target; if (t.dataset && t.dataset.examOnce !== undefined && RUN) { RUN.oncePlay = t.checked; saveRun(); examScreen({ keep: true }); } });
$("#menuBtn").addEventListener("click", () => { const open = $("#sidebar").classList.toggle("open"); $("#scrim").hidden = !open; });
$("#scrim").addEventListener("click", () => { $("#sidebar").classList.remove("open"); $("#scrim").hidden = true; });
$("#modalClose").addEventListener("click", () => $("#modal").close());
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("#modal").close(); });
$("#globalSearch").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#globalQ").value.trim(); if (v) go("#/dict/" + encodeURIComponent(v)); });

/* API cho features.js */
window.NP_API = { GKEY, runQuiz, vocabQ, grammarQ, grammarCard, ruby, hasKanji, LEVELS, C, setNavActive: () => {}, deinflect, analyze, analyzeMorph, morphTok: (t) => MORPH.tokenize(t), furi: (t) => rubyFix(qHTML(furiMark(t, "N5", true))), loadFuri, distract: DX, sayR, realAudioCard, voiceTipCard, $, $$, esc, store, toast, openModal, DICT, KANJI_MAP, kataToHira, romajiToKana, romajiVariants, isRomaji, speakBtn, meanHTML, fold, tts, get P() { return P; }, views, router, go, main, pageHead, addXP, save, shuffle, sample, today, fmtTime, furiganaHTML };

/* ---------- khởi động ---------- */
renderTopStats(); updateIdentity(); router(); cloud.init();
})();
