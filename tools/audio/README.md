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
