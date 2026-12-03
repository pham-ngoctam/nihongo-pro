/* Nhận diện chữ Nhật trong ảnh (OCR) bằng Tesseract.js, chạy hoàn toàn trên máy người dùng.
   Thư viện (~4 MB) và dữ liệu tiếng Nhật (~2 MB) chỉ tải khi dùng lần đầu, sau đó trình duyệt lưu lại. */
(function () {
  const BASE = new URL("vendor/tesseract/", location.href).href;
  let libP = null; const workers = {};
  const loadLib = () => libP || (libP = new Promise((ok, no) => {
    if (window.Tesseract) return ok(window.Tesseract);
    const s = document.createElement("script"); s.src = BASE + "tesseract.min.js";
    s.onload = () => ok(window.Tesseract); s.onerror = () => { libP = null; no(new Error("Không tải được thư viện OCR")); };
    document.head.appendChild(s);
  }));
  const STATUS = {
    "loading tesseract core": "Đang tải bộ nhận diện…", "initializing tesseract": "Đang khởi động…",
    "loading language traineddata": "Đang tải dữ liệu tiếng Nhật…", "initializing api": "Đang chuẩn bị…",
    "recognizing text": "Đang nhận diện chữ…",
  };
  let onProg = null;
  async function getWorker(lang) {
    if (!workers[lang]) workers[lang] = (async () => {
      const T = await loadLib();
      return T.createWorker(lang, 1, {
        workerPath: BASE + "worker.min.js", corePath: BASE + "core", langPath: BASE + "lang", gzip: true,
        workerBlobURL: false,
        logger: (m) => onProg && onProg(STATUS[m.status] || m.status, m.progress || 0),
      });
    })().catch((e) => { delete workers[lang]; throw e; });
    return workers[lang];
  }
  /* Ảnh điện thoại rất lớn → thu nhỏ cho nhanh; ảnh chụp màn hình nhỏ → phóng to cho rõ nét */
  function prepare(file) {
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const w = img.naturalWidth, h = img.naturalHeight, big = Math.max(w, h);
        const k = big > 2400 ? 2400 / big : big < 900 ? Math.min(2, 1400 / big) : 1;
        const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
        g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c);
      };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error("Không đọc được file ảnh")); };
      img.src = url;
    });
  }
  /* Tesseract chèn khoảng trắng giữa các chữ Nhật và ngắt dòng theo dòng trong ảnh → ghép lại */
  const JP = "\\u3000-\\u30ff\\u3400-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef々〆〇";
  function clean(t) {
    const sp = new RegExp(`([${JP}])[ \\t]+(?=[${JP}])`, "g");
    const lines = t.replace(sp, "$1").replace(sp, "$1").replace(/[.,·]+(?=[。、])/g, "").split(/\n/).map((l) => l.trim());
    let out = "";
    lines.forEach((l, i) => {
      if (!l) { if (out && !out.endsWith("\n")) out += "\n"; return; }
      const prev = out.slice(-1);
      if (!out || prev === "\n") out += l;
      else if (/[。！？!?」』）)]$/.test(out) || /^[「『・※■●◆\-–—0-9０-９]/.test(l)) out += "\n" + l;
      else if (new RegExp(`[${JP}]$`).test(out) && new RegExp(`^[${JP}]`).test(l)) out += l;
      else out += " " + l;
    });
    return out.trim();
  }
  window.npOCR = async function (file, vertical, progress) {
    onProg = progress || null;
    const lang = vertical ? "jpn_vert" : "jpn";
    progress && progress("Đang tải bộ nhận diện…", 0);
    const [w, canvas] = await Promise.all([getWorker(lang), prepare(file)]);
    await w.setParameters({ tessedit_pageseg_mode: vertical ? "5" : "3", preserve_interword_spaces: "1" });
    const r = await w.recognize(canvas);
    onProg = null;
    return { text: clean(r.data.text || ""), confidence: Math.round(r.data.confidence || 0) };
  };
  window.npOCRclean = clean;
})();
