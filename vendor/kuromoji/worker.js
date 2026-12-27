/* Nihongo Pro — bộ phân tích hình thái kuromoji.js (IPADIC) chạy trong Web Worker để không làm giật giao diện.
   kuromoji.js: Apache License 2.0 (xem LICENSE-2.0.txt, NOTICE.md). */
importScripts("kuromoji.js" + self.location.search); // cùng ?v= với app (lưu trong khung ứng dụng, dùng offline)
let tk = null, err = null;
const ready = new Promise((ok) => {
  kuromoji.builder({ dicPath: "dict/" }).build((e, t) => { if (e) err = String(e && e.message || e); else tk = t; ok(); });
});
ready.then(() => postMessage({ ready: !err, err }));
onmessage = async (e) => {
  await ready; const { id, text } = e.data;
  if (!tk) { postMessage({ id, err: err || "không tải được" }); return; }
  try {
    // [mặt chữ, từ loại, từ loại chi tiết, dạng gốc, cách đọc (katakana), vị trí]
    const out = tk.tokenize(text).map((x) => [x.surface_form, x.pos, x.pos_detail_1, x.basic_form, x.reading || "", x.word_position - 1, x.conjugated_type || ""]);
    postMessage({ id, toks: out });
  } catch (ex) { postMessage({ id, err: String(ex && ex.message || ex) }); }
};
