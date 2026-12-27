"""Ghi offline.json: các gói dữ liệu tải trước để dùng offline (trang “Cài ứng dụng”). Chạy lại khi thêm âm thanh/từ điển."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def files(d, rec=True, ext=None):
    out = []
    base = os.path.join(R, d)
    for root, _, fs in os.walk(base):
        for f in fs:
            if f.startswith('.') or (ext and not f.endswith(ext)): continue
            out.append(os.path.relpath(os.path.join(root, f), base).replace(os.sep, '/'))
        if not rec: break
    return sorted(out)
def pack(id, name, desc, d, **kw):
    fs = files(d, **kw)
    return {'id': id, 'name': name, 'desc': desc, 'dir': d + '/', 'files': fs, 'bytes': sum(os.path.getsize(os.path.join(R, d, f)) for f in fs)}
packs = [
    pack('dict', 'Từ điển đầy đủ (JMdict)', 'Tra mọi từ khi không có mạng', 'dict'),
    pack('audio', 'Âm thanh bài nghe & đề thi', 'Nghe hiểu, đề thi thử JLPT, EJU 聴解', 'audio', rec=False, ext='.mp3'),
    pack('audiow', 'Âm thanh từ vựng, câu ví dụ, bài đọc', 'Mọi nút 🔊 (khoảng 22.000 từ/câu)', 'audio/w', ext='.mp3'),
    pack('kvg', 'Thứ tự nét viết kanji', 'Hoạt hình nét viết của từng chữ', 'kvg'),
    pack('morph', 'Bộ phân tích văn bản đầy đủ', 'Tách từ, cách đọc chính xác ở trang Phân tích văn bản', 'vendor/kuromoji/dict'),
    pack('ocr', 'Nhận dạng chữ trong ảnh (OCR)', 'Đọc chữ Nhật từ ảnh chụp', 'vendor/tesseract'),
]
json.dump({'packs': packs}, open(os.path.join(R, 'offline.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for p in packs: print(p['id'], len(p['files']), round(p['bytes'] / 1e6, 1), 'MB')
