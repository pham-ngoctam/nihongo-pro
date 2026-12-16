// Gom mọi chuỗi hiển thị trong đề thi thử + bảng cấp độ từ/kanji → JSON cho annotate.py
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.resolve(__dirname, '../..');
const ctx = { window: {}, console }; ctx.window.window = ctx.window; vm.createContext(ctx);
const files = ['kaiwa-data.js', 'kaiwa-data2.js', 'vocab.js', 'kanji.js', 'kanji-extra.js', 'reading.js', 'reading-extra.js', 'exam.js', 'exams-full.js', ...fs.readdirSync(R).filter(f => /^exams-full-n\d(-\d)?\.js$/.test(f)).sort((a, b) => a.length - b.length || a.localeCompare(b))];
for (const f of files) vm.runInContext(fs.readFileSync(R + '/' + f, 'utf8'), ctx, { filename: f });
const W = ctx.window, strs = new Set();
const add = (s) => { if (typeof s === 'string' && /[㐀-鿿々]/.test(s)) strs.add(s); };
const seen = new Set();
(function walk(o) {
  if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  if (Array.isArray(o)) { o.forEach(walk); return; }
  ['q', 'passage', 'inst', 'rei', 'title'].forEach((k) => add(o[k]));
  if (Array.isArray(o.c)) o.c.forEach(add);
  if (Array.isArray(o.lines)) o.lines.forEach((l) => Array.isArray(l) && add(l[1]));
  for (const k in o) if (!['q', 'c', 'lines'].includes(k)) walk(o[k]);
})([W.NP_EXAM, W.NP_EXAMS_FULL, W.NP_READING]);
// Giao tiếp: mọi chuỗi có chữ Hán (furigana hiện cho mọi chữ Hán)
(function walkK(o) { if (typeof o === 'string') return add(o); if (o && typeof o === 'object') Object.values(o).forEach(walkK); })(W.NP_KAIWA);
const LV = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
const words = {}, kanji = {}, reads = {};
for (const [lv, list] of Object.entries(W.NP_VOCAB)) list.forEach(([w, r]) => { if (!(w in words) || words[w] < LV[lv]) words[w] = LV[lv]; if (r) (reads[w] = reads[w] || new Set()).add(r); });
for (const [lv, list] of Object.entries(W.NP_KANJI)) list.forEach(([k]) => { if (!(k in kanji) || kanji[k] < LV[lv]) kanji[k] = LV[lv]; });
fs.writeFileSync(process.argv[2], JSON.stringify({ strings: [...strs], words, kanji, reads: Object.fromEntries(Object.entries(reads).filter(([, v]) => v.size === 1 && !/[;；／、～]/.test([...v][0])).map(([k, v]) => [k, [...v][0]])) }));
console.error('strings', strs.size, 'words', Object.keys(words).length, 'kanji', Object.keys(kanji).length);
