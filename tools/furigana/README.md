# Furigana cho đề thi thử

`furigana.js` (window.NP_FURI) được tạo tự động; web tải file này khi bắt đầu làm đề.
- START/N5/N4: hiện cách đọc trên mọi chữ Hán.
- N3/N2/N1: chỉ hiện cho từ khó hơn cấp đề (theo danh sách từ vựng/kanji JLPT của web), tên người, chữ ngoài danh sách.
- Không gắn cho phần gạch chân `[[…]]` và cho lựa chọn của dạng 漢字読み/表記/語形成 (tránh lộ đáp án).

Tạo lại sau khi thêm/sửa đề:
```
python3 -m venv /tmp/fv && /tmp/fv/bin/pip install -U pip setuptools wheel fugashi unidic-lite
node tools/furigana/collect.js /tmp/fdata.json
/tmp/fv/bin/python tools/furigana/annotate.py /tmp/fdata.json furigana.js
```
Phân tích từ: MeCab (fugashi) + UniDic-lite (BSD). Cách đọc số + lượng từ (三本, 何人, 一日中…) dùng luật riêng trong annotate.py; sửa nhanh cách đọc sai ở bảng `FIX`.
