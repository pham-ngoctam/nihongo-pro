# Nihongo Pro — Học tiếng Nhật từ bảng chữ cái đến JLPT N1

Trang web tĩnh (HTML/CSS/JS thuần, không cần build), giải thích bằng tiếng Việt. Chạy được trên GitHub Pages, Netlify hoặc mở trực tiếp `index.html` qua một web server bất kỳ.

## Chức năng
| Mục | Nội dung |
|---|---|
| Bảng chữ cái | Hiragana, Katakana: âm cơ bản, âm đục/bán đục, âm ghép, âm mở rộng; bấm để nghe; kiểm tra nhanh |
| Lộ trình học | 6 cấp (Nhập môn, N5–N1) × 10 bài; mỗi bài gồm từ vựng, ngữ pháp và bài kiểm tra 6 câu (đạt ≥ 5/6 để hoàn thành) |
| Tra từ điển | Tra bằng kanji, kana, **romaji** (benkyou), **tiếng Việt** (có dấu/không dấu); kết quả gồm từ vựng, kanji, ngữ pháp; nút mở Mazii, Jisho, Weblio, Google Dịch |
| Phân tích văn bản | Dán đoạn tiếng Nhật → tự thêm furigana, liệt kê nghĩa từ, âm Hán Việt của kanji, đọc to |
| Từ vựng | ~8.000 từ N5–N1 theo danh sách JLPT của Jonathan Waller (N5 724, N4 676, N3 2.137, N2 1.825, N1 2.699) + 75 từ Nhập môn; có ô lọc |
| Kanji | ~2.200 chữ N5–N1 (N5 79, N4 166, N3 367, N2 367, N1 1.232) có **âm Hán Việt**, On, Kun, nghĩa, từ ví dụ |
| Ngữ pháp | ~655 mẫu: Nhập môn 20, N5 90, N4 110, N3 141, N2 143, N1 151: nghĩa, cách chia, ghi chú, ví dụ có dịch và nghe |
| Đọc hiểu | 6 bài mỗi cấp (thông báo, email, tùy bút, nghị luận, so sánh hai ý kiến, tra cứu thông tin), furigana bật/tắt, bản dịch, câu hỏi có giải thích |
| Nghe hiểu | 8 bài mỗi cấp, hội thoại đọc bằng giọng tiếng Nhật của thiết bị, chỉnh tốc độ, hiện kịch bản sau khi trả lời |
| Ôn tập thẻ từ | Lặp lại ngắt quãng (1 → 3 → 7 → 14 → 30 → 60 ngày) |
| Luyện tập JLPT | Trắc nghiệm 10 câu: nghĩa, Việt→Nhật, cách đọc, ngữ pháp, Hán Việt |
| Từ điển đầy đủ | JMdict ~217.000 mục (tra bằng kanji/kana/romaji), nghĩa tiếng Việt cho từ trong giáo trình, nghĩa tiếng Anh + nút dịch máy cho các từ khác |
| Vẽ tay tra kanji | Viết chữ lên ô vẽ (điện thoại hoặc chuột), chọn trong gợi ý rồi tra |
| Thứ tự nét viết | Hoạt ảnh từng nét, số thứ tự nét, dải từng bước cho ~3.000 kanji |
| Dịch câu/đoạn văn | Dịch máy tiếng Nhật → tiếng Việt trong trang Phân tích văn bản |
| Thi thử JLPT | **Đề đầy đủ N5–N1** theo bảng 問題の構成 chính thức (cùng phần thi, thời gian, thứ tự 問題, số câu, lời dẫn, đánh số; nghe chỉ phát 1 lần; chấm theo 得点区分 với 合格点・基準点) + đề rút gọn; đồng hồ từng phần, bảng chọn câu, đánh dấu xem lại, tự lưu khi tải lại trang, chấm điểm theo phần, xem lại có giải thích tiếng Việt, lịch sử thi |
| Đề của bạn | Nhập đề bằng JSON (dán hoặc chọn file) để làm bài với cùng giao diện thi |
| Tiến độ | XP, chuỗi ngày học, tiến độ từng cấp, biểu đồ điểm thi, xuất/nhập file sao lưu |
| Hồ sơ người học | Mỗi người một hồ sơ (tên, ảnh đại diện, mã PIN tùy chọn), tiến độ lưu riêng trong trình duyệt — không cần đăng ký |
| Đồng bộ thiết bị | Chuyển tiến độ giữa điện thoại ⇄ máy tính bằng một đường link (gửi qua Zalo/Messenger/email); dữ liệu được gộp, không ghi đè; không cần máy chủ |
| Tài khoản đám mây | Tùy chọn: đăng nhập và đồng bộ tự động qua Supabase |

## Về đề thi chính thức JLPT
Đề thi JLPT và đề các năm trước thuộc bản quyền của Japan Foundation và JEES, nên **không được đăng lại nguyên văn** lên trang công khai. Trang này:
- cung cấp **đề mô phỏng tự biên soạn** theo đúng các dạng bài (漢字読み, 表記, 文脈規定, 言い換え類義, 文法形式, 文の組み立て, 読解, 聴解);
- dẫn link tới **đề mẫu chính thức miễn phí** trên jlpt.jp (https://www.jlpt.jp/samples/forlearners.html);
- cho phép bạn **tự nhập đề** từ nguồn hợp pháp (sách 公式問題集 đã mua, đề giáo viên cung cấp) để luyện với đồng hồ và chấm điểm. Đề nhập chỉ lưu trong trình duyệt của bạn, không đăng lên mạng.

### Định dạng đề nhập (JSON)
Bấm **Thi thử JLPT → Đề của bạn → Chép mẫu** để có mẫu đầy đủ. Tóm tắt:
```json
{
  "title": "Tên đề", "level": "N3",
  "sections": [
    { "name": "言語知識（文字・語彙）", "min": 30, "parts": [
      { "type": "漢字読み", "inst": "Lời dẫn đề", "qs": [
        { "q": "彼の[[態度]]は失礼だ。", "c": ["たいど","たいどう","だいど","たいと"], "a": 0, "ex": "Giải thích" }
      ]},
      { "type": "読解", "inst": "...", "items": [ { "passage": "Đoạn văn", "qs": [ { "q": "...", "c": ["..."], "a": 1 } ] } ] },
      { "type": "聴解", "inst": "...", "qs": [ { "lines": [["女","..."],["男","..."]], "q": "...", "c": ["..."], "a": 2 } ] }
    ]}
  ]
}
```
`a` là vị trí đáp án đúng (bắt đầu từ 0). `[[...]]` = gạch chân, `★` và `＿＿` dùng cho câu sắp xếp. Phần nghe dùng `lines` để máy đọc lời thoại.

## Cấu trúc file
- `index.html` — khung trang, menu
- `styles.css` — giao diện (máy tính & điện thoại)
- `app.js` — toàn bộ logic: điều hướng, tra cứu, phân tích văn bản, luyện tập, thi thử, tiến độ, đồng bộ
- `content.js` — từ vựng Nhập môn & ngữ pháp
- `grammar-extra.js`, `grammar-n3.js`, `grammar-n2.js`, `grammar-n1.js`, `grammar-more.js`, `grammar-more2.js` — ngữ pháp bổ sung theo cấp
- `vocab.js` — từ vựng JLPT N5–N1
- `kanji.js` — kanji N5–N1 (Hán Việt, On, Kun) — giấy phép CC BY-SA 4.0
- `reading.js` — bài đọc & bài nghe luyện tập
- `features.js` — từ điển JMdict đầy đủ, dịch máy sang tiếng Việt, nét viết, vẽ tay tra kanji
- `kanji-extra.js` — ~730 kanji Jōyō/Jinmeiyō ngoài danh sách JLPT (Hán Việt + nghĩa Việt)
- `kvg/` — dữ liệu nét viết KanjiVG (~3.000 kanji + kana)
- `vendor/kanjicanvas/` — bộ nhận dạng chữ viết tay (tải khi mở ô vẽ)
- `minna-data.js`, `minna-data2.js`, `minna.js` — mục “Theo sách Minna no Nihongo”: từ vựng theo bài 1–50 (danh sách và thứ tự theo sách 第2版, đối chiếu với bộ dữ liệu cộng đồng [MinnaNoDS](https://github.com/vitto4/MinnaNoDS); chỉ dùng kèm sách, phi thương mại); ngữ pháp theo bài đối chiếu với ghi chú cộng đồng [bagustris/minna-no-nihongo](https://github.com/bagustris/minna-no-nihongo) và [JellyBonesPablo/bunpo](https://github.com/JellyBonesPablo/bunpo) — chỉ dùng thứ tự mẫu theo bài, giải thích và ví dụ tự biên soạn. `grammar-minna.js`: các mẫu sơ cấp bổ sung, kiểm tra tự gõ (nghĩa → từ, chữ Hán → cách đọc, nghe → gõ), kiểm tra ngữ pháp theo bài, người học tự thêm từ còn thiếu. Chỉ dùng số bài để sắp xếp; nghĩa tiếng Việt tự biên soạn.
- `vendor/kuromoji/` — bộ phân tích hình thái kuromoji.js + từ điển IPADIC (~18 MB, tải khi mở trang Phân tích văn bản, chạy trong Web Worker; có trong gói offline)
- `dict/` — JMdict (~217.000 mục) chia 512 phần, tạo từ gói @johnmorrisdotca/jisho (dữ liệu JMdict © EDRDG, CC BY-SA 4.0)
- `exam.js` — đề rút gọn N5–N1
- `exams-full.js`, `exams-full-n4.js`, `exams-full-n3.js`, `exams-full-n2.js`, `exams-full-n1.js` — đề thi thử đầy đủ 第1回 (N5 67 câu, N4 85, N3 102, N2 107, N1 108)
- `exams-full-n5-2.js` … `exams-full-n1-2.js` — đề 第2回 mỗi cấp (bố cục, lời dẫn kế thừa từ 第1回)
- `config.js` — cấu hình Supabase (để trống = chế độ khách)
- `supabase-schema.sql` — bảng lưu tiến độ cho Supabase

Muốn thêm nội dung: chỉ cần sửa các file dữ liệu (`content.js`, `kanji.js`, `reading.js`, `exam.js`) theo đúng định dạng đã có; trang tự cập nhật bài học, tra cứu và luyện tập.

## Đăng lên GitHub Pages
1. Xóa các file cũ trong repo (đặc biệt `course.js` không còn dùng).
2. Tải toàn bộ file trong thư mục này lên thư mục gốc của repo, commit.
3. Settings → Pages → chọn nhánh và thư mục gốc (`/root`).
4. Mở địa chỉ Pages. Nếu trình duyệt còn giữ bản cũ, tải lại trang (Ctrl+F5).

## Đồng bộ điện thoại ⇄ máy tính (không cần máy chủ)
1. Trên máy vừa học: menu **📱 Đồng bộ thiết bị → Tạo link đồng bộ → Chia sẻ** (hoặc Sao chép link), gửi cho chính mình.
2. Trên máy kia: bấm mở link → **Gộp tiến độ**.
Tiến độ (XP, bài đã học, từ đã thuộc, thẻ ôn, lịch sử thi) được gộp lại; mở lại link cũ cũng không làm mất dữ liệu. Toàn bộ dữ liệu nằm trong đường link, không gửi lên máy chủ nào.

## Đồng bộ tài khoản đám mây (tùy chọn)
1. Tạo project tại supabase.com.
2. SQL Editor → chạy `supabase-schema.sql`.
3. Project Settings → API: chép **Project URL** và **anon public key** vào `config.js`. Không bao giờ dùng `service_role` key.
4. Authentication → URL Configuration: thêm địa chỉ trang của bạn.
Khi chưa cấu hình, trang chạy chế độ khách, tiến độ lưu trong trình duyệt (có thể xuất/nhập file ở mục Tiến độ).

## Giới hạn hiện tại (nói rõ để bạn biết)
- Toàn bộ ~8.100 từ vựng N5–N1 đã có nghĩa tiếng Việt (ngắn gọn, chọn nghĩa phổ biến nhất; tra thêm nghĩa khác bằng nút Mazii/Jisho). Toàn bộ ~2.200 kanji có âm Hán Việt (đã chọn âm thông dụng nhất) và nghĩa tiếng Việt.
- JLPT không công bố danh sách từ vựng/ngữ pháp chính thức; phân cấp ở đây mang tính tham khảo.
- Phần nghe dùng giọng đọc máy (text-to-speech) của thiết bị, không phải ghi âm người bản xứ; chất lượng phụ thuộc thiết bị/trình duyệt.
- Phân tích văn bản dựa trên kho từ của trang và nhận diện động từ/tính từ chia ở mức cơ bản; từ không có trong kho được dẫn link sang từ điển trực tuyến.
- Tỷ lệ đúng trong thi thử chỉ để tham khảo, không quy đổi được sang điểm chính thức của JLPT.

## Nguồn dữ liệu & giấy phép
- Danh sách từ vựng/kanji theo cấp JLPT: Jonathan Waller, https://www.tanos.co.uk/jlpt/ (CC BY), qua dự án open-anki-jlpt-decks (MIT).
- Nghĩa tiếng Anh của từ: dựa trên JMdict; âm Hán Việt, On, Kun, nghĩa kanji: KANJIDIC2 — © Electronic Dictionary Research and Development Group, giấy phép CC BY-SA 4.0 (https://www.edrdg.org/edrdg/licence.html). Các file `vocab.js`, `kanji.js`, `kanji-extra.js` và thư mục `dict/` được chia sẻ theo cùng giấy phép.
- Thứ tự nét viết (`kvg/`): KanjiVG © Ulrich Apel, giấy phép CC BY-SA 3.0 (https://kanjivg.tagaini.net), lấy qua gói npm @madcat/kanjivg; xem `kvg/COPYING`.
- Vẽ tay tra kanji (`vendor/kanjicanvas/`): KanjiCanvas © Dominik Klein, Seth Clydesdale — giấy phép MIT (https://github.com/asdfjkl/kanjicanvas).
- Phân tích văn bản (`vendor/kuromoji/`): kuromoji.js © Takuya Asano, giấy phép Apache 2.0 (https://github.com/takuyaa/kuromoji.js), kèm từ điển mecab-ipadic (xem `vendor/kuromoji/NOTICE.md`). Hàm tải từ điển được sửa để dùng fetch (chạy offline qua service worker).
- Dịch máy: dùng bộ dịch tích hợp của trình duyệt (Chrome) nếu có, nếu không thì gửi văn bản tới MyMemory (https://mymemory.translated.net).
- Nghĩa tiếng Việt, ngữ pháp, bài đọc, bài nghe, đề thi mô phỏng: biên soạn cho Nihongo Pro.
