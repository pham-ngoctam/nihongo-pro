# Âm thanh giọng thật cho bài nghe

Tạo file `audio/<mã>.mp3` cho mọi câu thoại (nam: ja-JP-KeitaNeural, nữ/người dẫn: ja-JP-NanamiNeural).
Mã = cyrb53("m|f|n" + "|" + câu) — giống hàm `clipURL` trong app.js. Câu nào chưa có file sẽ tự đọc bằng giọng máy.

```
pip install edge-tts            # cần ffmpeg
node tools/audio/extract.js /tmp/lines.json
python3 tools/audio/gen.py /tmp/lines.json audio   # chỉ tạo file còn thiếu
bash tools/audio/manifest.sh                       # cập nhật audio/index.js
```
Sau khi thêm/sửa bài nghe, chạy lại 3 lệnh trên rồi tăng `?v=` trong index.html.

## Từ vựng, câu ví dụ, bài đọc, bảng chữ cái, từ điển (khóa "w", thư mục audio/w/)
Mọi nút 🔊 đọc qua `tts.say(câu)`; nếu có `audio/w/<cyrb53("w|"+câu)>.mp3` thì phát file (giọng Nanami), không thì giọng máy.
Từ vựng được đọc theo cách đọc kana (`sayR`) để không đọc sai chữ Hán.
```
(python3 -m http.server 8765 &) ; node tools/audio/harvest.js /tmp/words.json      # cần Playwright
node tools/audio/words2lines.js /tmp/words.json /tmp/wlines.json
CONC=8 python3 tools/audio/gen.py /tmp/wlines.json audio
python3 tools/audio/manifest_w.py /tmp/wlines.json && bash tools/audio/manifest.sh
```
