# PWA (cài ứng dụng, dùng offline)
- `manifest.webmanifest`, `icons/` (tạo bằng `python3 tools/pwa/icons.py`), `sw.js` (service worker), `pwa.js` (đăng ký SW, thông báo bản mới, trang `#/app`).
- Phiên bản SW = `?v=` của app.js trong index.html → mỗi lần tăng `?v=` người dùng sẽ thấy thông báo “Cập nhật ngay”.
- `offline.json`: danh sách gói tải trước. Chạy lại `python3 tools/pwa/offline.py` sau khi thêm âm thanh / từ điển / nét viết.
