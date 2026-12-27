// Thu thập mọi câu/từ mà nút 🔊 đọc (chạy web thật bằng Playwright) → JSON [[key, textToSpeak], ...]
// Dùng: (cd repo && python3 -m http.server 8765 &) ; node tools/audio/harvest.js out.json
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto('http://localhost:8765/#/kana'); await pg.waitForTimeout(800);
  const kana = new Set(await pg.$$eval('[data-say]', (x) => x.map((e) => e.dataset.say)));
  await pg.evaluate(() => document.querySelector('[data-kanatype="katakana"], [data-kana="katakana"]')?.click()); await pg.waitForTimeout(300);
  (await pg.$$eval('[data-say]', (x) => x.map((e) => e.dataset.say))).forEach((k) => kana.add(k));
  const data = await pg.evaluate(() => {
    const A = window.NP_API, out = [], sayR = A.sayR;
    A.DICT.forEach((d) => out.push(sayR(d.r, d.w)));
    const C = window.NP_CONTENT;
    Object.values(C.grammar).forEach((l) => l.forEach((g) => (g[4] || []).forEach(([j]) => out.push(j))));
    Object.values(window.NP_READING.reading || {}).forEach((l) => l.forEach((r) => out.push(r.text)));
    Object.values(A.KANJI_MAP).forEach((k) => { if (k.ex) { const m = k.ex.match(/（(.+?)）/); out.push(m ? m[1] : k.ex); } });
    Object.values(window.NP_EJU.terms).forEach((T) => T.list.forEach(([w, r]) => out.push(sayR(r, w.replace(/（.*?）/g, "")))));
    const B = window.NP_BJT;
    if (B) { B.keigoVerbs.forEach((v) => [v[1], v[2]].forEach((x) => { if (x !== "—") out.push(x.split("／")[0]); })); B.vocab.forEach(([w, r]) => out.push(r)); Object.values(B.phrases).forEach((l) => l.forEach(([j]) => out.push(j))); }
    if (window.NP_MINNA_WORDS) window.NP_MINNA_WORDS().forEach((w) => out.push(sayR(w.r.replace(/[～〜\s]/g, "").replace(/\[|\]/g, ""), w.k || w.r)));
    const KW = window.NP_KAIWA;
    if (KW) { KW.scenes.forEach((s) => { [...s.hear, ...s.say].forEach(([j]) => out.push(j)); s.words.forEach(([w, r]) => out.push(sayR(r, w))); }); KW.casual.rows.forEach((r) => out.push(r[1].split(' / ')[0])); KW.casual.kansai.forEach((r) => out.push(r[1].split(' / ')[0])); }
    return out;
  });
  const jmd = [];
  for (const f of fs.readdirSync('dict').filter((f) => /^b\d+\.json$/.test(f))) {
    const d = JSON.parse(fs.readFileSync('dict/' + f, 'utf8'));
    for (const arr of Object.values(d)) for (const e of arr) if (e[4]) jmd.push(e[2].split('|')[0]);
  }
  const all = [...new Set([...kana, ...data, ...jmd].map((s) => String(s || '').trim()).filter((s) => /[ぁ-ゖァ-ヺ一-鿿]/.test(s)))];
  fs.writeFileSync(process.argv[2], JSON.stringify(all));
  console.log('kana', kana.size, 'site', data.length, 'jmdict', jmd.length, 'unique', all.length, 'chars', all.reduce((a, s) => a + s.length, 0));
  await b.close();
})();
