/* Luyện thi EJU (日本留学試験) — phần giới thiệu, lộ trình, 記述.
   Nội dung do Nihongo Pro tự biên soạn; không phải tài liệu chính thức của JASSO.
   Lịch thi, lệ phí, địa điểm thay đổi theo năm → luôn đối chiếu trang chính thức. */
window.NP_EJU = {
links: [
  ["Trang EJU chính thức (tiếng Nhật) — JASSO", "https://www.jasso.go.jp/ryugaku/eju/index.html"],
  ["Trang EJU chính thức (tiếng Anh) — JASSO", "https://www.jasso.go.jp/en/eju/index.html"],
  ["Danh sách trường dùng điểm EJU & 渡日前入学許可 (tìm trên trang JASSO)", "https://www.jasso.go.jp/ryugaku/eju/index.html"]
],
/* [môn, tiếng Nhật, thời gian (phút), thang điểm, mô tả] */
subjects: [
  ["Tiếng Nhật", "日本語（日本語としての日本語）", 125, "読解 0–200 · 聴読解・聴解 0–200 · 記述 0–50", "Đo tiếng Nhật học thuật (アカデミック・ジャパニーズ) cần để nghe giảng, đọc giáo trình, viết báo cáo ở đại học. Gồm 記述 (viết luận), 読解 (đọc hiểu), 聴読解 (nghe + nhìn tài liệu) và 聴解 (nghe). Chỉ thi bằng tiếng Nhật."],
  ["Khoa học tự nhiên", "理科（物理・化学・生物から2科目）", 80, "0–200 (mỗi môn 0–100)", "Chọn 2 trong 3 môn Vật lý, Hóa học, Sinh học. Mức kiến thức khoảng chương trình THPT. Dành cho khối tự nhiên (理系)."],
  ["Tổng hợp", "総合科目（Japan and the World）", 80, "0–200", "Chính trị, kinh tế, xã hội, địa lý, lịch sử thế giới & Nhật Bản cận hiện đại, các vấn đề toàn cầu. Dành cho khối xã hội (文系)."],
  ["Toán", "数学（コース1 / コース2）", 80, "0–200", "Course 1: cho khối xã hội và các ngành tự nhiên cần ít toán. Course 2: cho các ngành tự nhiên cần nhiều toán (thêm lượng giác nâng cao, mũ–logarit, số phức, giới hạn, đạo hàm, tích phân…). Trả lời bằng cách tô từng chữ số vào ô A, B, C…"]
],
facts: [
  ["EJU là gì?", "<b>日本留学試験 (EJU — Examination for Japanese University Admission for International Students)</b> là kỳ thi do <b>JASSO</b> (Tổ chức Hỗ trợ Sinh viên Nhật Bản) tổ chức, dành cho người nước ngoài muốn vào <b>đại học (学部)</b> ở Nhật. Kỳ thi đo tiếng Nhật học thuật và kiến thức nền các môn học. Rất nhiều trường quốc lập, công lập và tư thục dùng điểm EJU để xét tuyển du học sinh."],
  ["Khác JLPT thế nào?", "JLPT đo tiếng Nhật nói chung và chỉ có đỗ/trượt, chứng chỉ không hết hạn. EJU <b>không có đỗ/trượt</b>, chỉ cho <b>điểm số</b>; phần tiếng Nhật thiên về văn học thuật (bài giảng, báo cáo, số liệu); có thêm các môn chuyên (Toán, Lý–Hóa–Sinh hoặc Tổng hợp); điểm chỉ được dùng trong thời hạn mỗi trường quy định. Nhiều trường yêu cầu cả EJU lẫn JLPT N2/N1 hoặc chỉ một trong hai — xem yêu cầu tuyển sinh (募集要項) của trường."],
  ["Thi môn nào?", "Bạn <b>không</b> thi tất cả các môn: chọn theo yêu cầu của trường/khoa muốn vào. Thường gặp nhất: <b>khối xã hội (文系)</b> = 日本語 + 総合科目 + 数学コース1; <b>khối tự nhiên (理系)</b> = 日本語 + 理科 (2 môn) + 数学コース2. 理科 và 総合科目 thi cùng một khung giờ nên không thi được cả hai trong một kỳ; 数学 chỉ chọn một trong hai Course."],
  ["Ngôn ngữ đề", "Môn Tiếng Nhật đương nhiên bằng tiếng Nhật. Các môn khác được chọn đề <b>tiếng Nhật hoặc tiếng Anh</b> khi đăng ký. Nếu định học đại học bằng tiếng Nhật, nên thi bằng tiếng Nhật (một số trường yêu cầu bắt buộc) — vì vậy trang này dạy cả thuật ngữ chuyên môn bằng tiếng Nhật."],
  ["Hình thức", "Trắc nghiệm tô phiếu (マークシート). Riêng 記述 là viết tay một bài luận ngắn. Môn Toán không chọn A/B/C/D mà tô từng chữ số (hoặc dấu −) vào các ô được đánh chữ cái A, B, C…"],
  ["Khi nào thi?", "<b>2 lần mỗi năm: tháng 6 và tháng 11</b>, ở Nhật và một số nước/thành phố châu Á (danh sách địa điểm ngoài Nhật, trong đó có Việt Nam hay không và ở thành phố nào, xem trên trang JASSO cho năm bạn thi). Hạn đăng ký thường vài tháng trước ngày thi (kỳ tháng 6 thường đăng ký khoảng tháng 2–3, kỳ tháng 11 khoảng tháng 7), kết quả thường có sau khoảng 1,5–2 tháng. Lịch chính xác và lệ phí: xem trang chính thức."],
  ["Điểm được tính thế nào?", "Điểm các kỳ được <b>quy đổi (等化)</b> để kỳ dễ hay khó đều so sánh được với nhau, nên không đổi thẳng từ số câu đúng. 記述 chấm riêng trên thang 0–50. Mỗi trường tự quy định nhận điểm kỳ nào: thường là các kỳ trong khoảng 2 năm gần nhất, có trường chỉ nhận kỳ cụ thể — vì vậy hãy chọn thời điểm thi theo lịch nộp hồ sơ."],
  ["渡日前入学許可 là gì?", "Một số trường xét tuyển và cấp giấy nhập học <b>ngay khi bạn còn ở Việt Nam</b>, chủ yếu dựa trên điểm EJU và hồ sơ, không cần sang Nhật thi tuyển. Muốn dùng cách này, phải thi EJU tại nước mình và kiểm tra danh sách trường áp dụng."],
  ["Đề thi cũ ở đâu?", "JASSO phát hành sách đề thi các kỳ trước (日本留学試験 試験問題, kèm file nghe) và có đề mẫu trên trang chính thức. Đề trên Nihongo Pro là đề <b>tự biên soạn theo dạng bài</b> để luyện, không phải đề thật."]
],
/* mục tiêu tham khảo: phổ biến trong cộng đồng du học, mỗi trường/ngành khác nhau */
targets: [
  ["Trường tư thục / ngành ít cạnh tranh", "日本語 (読解+聴解) 220–260 · 記述 25–30 · môn chuyên 100–130"],
  ["Trường tư thục tốt, quốc lập địa phương", "日本語 270–310 · 記述 30–35 · môn chuyên 130–160"],
  ["Quốc lập lớn, tư thục top (Waseda, Keio…)", "日本語 320–350+ · 記述 35–40+ · môn chuyên 160–180+"],
  ["Trường top (Tokyo, Kyoto…)", "日本語 350+ · 記述 40+ · môn chuyên 180+ — kèm thi riêng của trường, TOEFL…"]
],
/* Lộ trình: [mã, tên giai đoạn, thời lượng gợi ý, mục tiêu, [[mã việc, mô tả, link]...]] */
plan: [
  ["p0", "Bước 0 · Hiểu kỳ thi & đặt mục tiêu", "1 tuần", "Biết EJU là gì, chọn khối/môn, chọn kỳ thi mục tiêu.", [
    ["a1", "Đọc phần Tổng quan EJU trên trang này", "#/eju/about"],
    ["a2", "Chọn khối: 文系 (日本語+総合+数学1) hay 理系 (日本語+理科+数学2)", "#/eju/about"],
    ["a3", "Liệt kê 3–5 trường muốn vào, xem 募集要項: môn EJU yêu cầu, kỳ thi được nhận, có cần JLPT/TOEFL không", ""],
    ["a4", "Chọn kỳ thi mục tiêu (tháng 6 hoặc 11) và đếm ngược số tháng còn lại", ""]]],
  ["p1", "Bước 1 · Nền tảng: chữ cái → N4", "3–5 tháng", "Đọc viết thành thạo kana, nắm ~1.500 từ, ~300 kanji, ngữ pháp sơ cấp.", [
    ["b1", "Thuộc Hiragana & Katakana", "#/kana"],
    ["b2", "Hoàn thành lộ trình Nhập môn + N5", "#/path/N5"],
    ["b3", "Hoàn thành lộ trình N4", "#/path/N4"],
    ["b4", "Ôn thẻ từ mỗi ngày (15–20 phút)", "#/review"],
    ["b5", "Thi thử JLPT N4 đạt ≥ 70%", "#/exam"]]],
  ["p2", "Bước 2 · Trung cấp: N3 → N2", "5–7 tháng", "Đọc được bài viết thường thức, nghe hội thoại tự nhiên; bắt đầu học môn chuyên bằng tiếng Nhật.", [
    ["c1", "Hoàn thành ngữ pháp N3 (học theo nhóm)", "#/grammar/N3/nhom"],
    ["c2", "Hoàn thành ngữ pháp N2", "#/grammar/N2/nhom"],
    ["c3", "Đọc hiểu N3/N2: mỗi ngày 1 bài", "#/reading/N2"],
    ["c4", "Nghe hiểu: mỗi ngày 10–15 phút", "#/listening/N2"],
    ["c5", "Học thuật ngữ môn chuyên bằng tiếng Nhật (Toán trước tiên)", "#/eju/terms"],
    ["c6", "Ôn lại kiến thức môn chuyên cấp THPT bằng tiếng Việt cho chắc", ""]]],
  ["p3", "Bước 3 · Chuyên EJU", "4–6 tháng", "Làm quen từng dạng bài EJU, viết 記述 hàng tuần, luyện môn chuyên bằng tiếng Nhật.", [
    ["d1", "Học chiến lược 読解・聴読解・聴解", "#/eju/ja"],
    ["d2", "Luyện 読解 EJU: 3 lần/tuần", "#/eju/practice/read"],
    ["d3", "Luyện 聴読解 & 聴解: 3 lần/tuần", "#/eju/practice/chodoku"],
    ["d4", "Viết 1 bài 記述 mỗi tuần (30 phút, 400–500 chữ), tự chấm theo bảng tiêu chí", "#/eju/kijutsu"],
    ["d5", "Luyện Toán EJU theo chủ đề (dạng điền số)", "#/eju/practice/math1"],
    ["d6", "Luyện 理科 hoặc 総合科目 theo chủ đề", "#/eju/subjects"],
    ["d7", "Thuộc thuật ngữ: làm thẻ luyện tới khi đúng ≥ 90%", "#/eju/terms"]]],
  ["p4", "Bước 4 · Luyện đề & nước rút", "2–3 tháng cuối", "Làm đề tính giờ, sửa lỗi, ổn định điểm.", [
    ["e1", "Mỗi tuần 1 đề thi thử đủ môn, đúng giờ", "#/eju/mock"],
    ["e2", "Làm đề thật các năm trước (sách JASSO) — ít nhất 3 kỳ", ""],
    ["e3", "Ghi sổ lỗi sai, ôn lại chủ đề yếu", ""],
    ["e4", "Tập phân bổ thời gian: 読解 ~1,5 phút/câu; Toán không kẹt quá 5 phút ở 1 ý", ""],
    ["e5", "Tuần cuối: ngủ đủ, ôn thuật ngữ & mẫu 記述, chuẩn bị giấy tờ, bút chì", ""]]],
  ["p5", "Bước 5 · Sau kỳ thi", "", "Dùng điểm để nộp hồ sơ.", [
    ["f1", "Xem điểm, so với yêu cầu từng trường", ""],
    ["f2", "Chuẩn bị 志望理由書 (lý do chọn trường) và 研究計画/学修計画 nếu trường yêu cầu", ""],
    ["f3", "Luyện phỏng vấn (面接) bằng tiếng Nhật: giới thiệu bản thân, lý do chọn ngành, kế hoạch tương lai", ""],
    ["f4", "Theo dõi hạn nộp hồ sơ & thi riêng của trường (小論文, 面接…)", ""]]]
],
/* Chiến lược phần Tiếng Nhật */
jaTips: [
  ["記述 (viết luận)", "30 phút · 1 bài · 0–50 điểm", ["Đọc kỹ cả 2 đề, chọn đề bạn có lý do & ví dụ cụ thể nhất (mất tối đa 2–3 phút).", "Lập dàn ý 3 phần trước khi viết (3–5 phút): 序論 – 本論 – 結論.", "Viết thể である, không trộn です/ます.", "Trả lời đúng điều đề hỏi: nếu đề yêu cầu “nêu ưu và nhược điểm rồi ý kiến của bạn” thì phải có đủ cả ba.", "Đủ 400–500 chữ; dưới mức tối thiểu bị trừ nặng.", "Chừa 2–3 phút soát lỗi kanji, trợ từ, câu quá dài."]],
  ["読解 (đọc hiểu)", "đoạn văn ngắn → dài, học thuật", ["Đọc câu hỏi trước, gạch chân từ khóa rồi mới đọc bài.", "Chú ý từ nối: しかし・つまり・したがって・一方 — ý chính thường đứng sau chúng.", "Câu hỏi “筆者の考え” → tìm câu có のではないか／べきだ／と考える.", "Bẫy hay gặp: lựa chọn đúng một nửa, hoặc đúng sự thật nhưng không phải điều bài nói.", "Không dừng quá lâu ở 1 câu; đánh dấu và quay lại."]],
  ["聴読解 (nghe + nhìn)", "có bảng/đồ thị/tài liệu trên đề", ["Trước khi nghe: xem nhanh trục, đơn vị, chú thích của biểu đồ, các lựa chọn 1–4.", "Khi nghe: theo dõi trên hình, đánh dấu phần đang được nói tới.", "Chú ý câu hỏi được đọc ở đầu VÀ cuối bài.", "Từ chỉ xu hướng: 増加・減少・横ばい・上回る・下回る・ピーク."]],
  ["聴解 (nghe)", "chỉ nghe, đề không in nội dung", ["Ghi chú (メモ) từ khóa, số liệu khi nghe.", "Bài giảng: nghe mở bài để biết chủ đề, nghe từ nối để biết cấu trúc (まず、次に、最後に).", "Hội thoại: câu hỏi thường về ý định/kết luận của người nói — chú ý phần cuối.", "Chỉ được nghe 1 lần, không ngồi tiếc câu trước."]]
],
kijutsu: {
  rules: [
    "Thời gian 30 phút, chọn <b>1 trong 2 đề</b>, viết khoảng <b>400–500 chữ</b> trên giấy kẻ ô viết ngang (原稿用紙).",
    "Đề thường đưa ra một vấn đề có hai mặt (ví dụ: lợi – hại của một thay đổi xã hội, hai quan điểm trái ngược) và yêu cầu bạn trình bày ý kiến kèm lý do.",
    "Chấm 0–50 điểm theo mức độ: trả lời đúng yêu cầu đề, ý kiến rõ ràng có lý do/ví dụ thuyết phục, bố cục logic, và dùng tiếng Nhật văn viết phù hợp.",
    "Số liệu trên đây là định dạng phổ biến nhiều năm; hãy xem hướng dẫn chính thức của kỳ bạn thi vì JASSO có thể điều chỉnh."
  ],
  genkou: [
    ["Đầu đoạn lùi 1 ô", "Mỗi đoạn mới bắt đầu bằng 1 ô trống."],
    ["Mỗi chữ 1 ô", "Kể cả chữ nhỏ っ・ゃ・ゅ・ょ, dấu 。、「」 và dấu ー."],
    ["Dấu câu không đứng đầu dòng", "Nếu 。、 rơi vào đầu dòng thì viết chung ô cuối dòng trước."],
    ["Số viết ngang", "Số Ả Rập: 2 chữ số 1 ô (ví dụ 20 / 25 / %)."],
    ["Thể văn", "Dùng thể である（だ）, không dùng です・ます; không dùng văn nói (〜けど, 〜じゃない, すごく)."],
    ["Hạn chế", "Không dùng ký hiệu kiểu “→”, không viết tắt, không dùng chữ quá nhiều kana khi đã biết kanji."]
  ],
  template: [
    ["序論 · Mở bài", "~80–100 chữ", "Nêu vấn đề và lập trường của mình ngay từ đầu.", "近年、〜が話題になっている。〜という意見もあるが、私は〜と考える。"],
    ["本論① · Lý do 1", "~120–150 chữ", "Lý do thứ nhất + ví dụ/kinh nghiệm cụ thể.", "その理由は二つある。第一に、〜からである。例えば、〜。"],
    ["本論② · Lý do 2 / phản biện", "~120–150 chữ", "Lý do thứ hai, hoặc thừa nhận ý kiến trái chiều rồi phản bác.", "第二に、〜。確かに、〜という面もある。しかし、〜。"],
    ["結論 · Kết bài", "~60–80 chữ", "Khẳng định lại ý kiến, có thể thêm đề xuất.", "以上の理由から、私は〜と考える。今後は〜ことが重要だろう。"]
  ],
  /* [biểu hiện, nghĩa/công dụng] */
  phrases: [
    ["近年、〜が問題になっている", "Mở bài: gần đây ~ đang trở thành vấn đề"],
    ["〜について、賛成・反対の意見がある", "Mở bài: về ~ có ý kiến tán thành và phản đối"],
    ["私は〜に賛成である／反対である", "Nêu lập trường"],
    ["私は〜と考える／〜べきだと考える", "Nêu ý kiến (thể である)"],
    ["その理由は二つある", "Lý do có hai"],
    ["第一に、〜。第二に、〜", "Thứ nhất…, thứ hai…"],
    ["〜からである／〜ためである", "Kết câu lý do: là vì…"],
    ["例えば、〜", "Ví dụ"],
    ["実際に、〜", "Trên thực tế"],
    ["私の国では〜", "Ở nước tôi… (dùng kinh nghiệm thực tế)"],
    ["確かに、〜という面もある。しかし、〜", "Nhượng bộ rồi phản bác"],
    ["〜という意見もあるだろう", "Có lẽ cũng có ý kiến…"],
    ["一方で、〜", "Mặt khác"],
    ["それに対して、〜", "Ngược lại"],
    ["その結果、〜", "Kết quả là"],
    ["そのため／したがって、〜", "Vì vậy / do đó"],
    ["つまり、〜ということである", "Tức là"],
    ["〜だけでなく、〜も", "Không chỉ… mà còn"],
    ["〜にとって〜", "Đối với…"],
    ["〜によって〜", "Nhờ / do…"],
    ["〜ことができる／〜ことが可能になる", "Có thể / trở nên khả thi"],
    ["〜おそれがある", "Có nguy cơ (điều xấu)"],
    ["〜に違いない／〜はずだ", "Chắc chắn / lẽ ra"],
    ["〜とは限らない", "Chưa chắc đã"],
    ["〜のではないだろうか", "Chẳng phải là… sao (ý kiến mềm)"],
    ["〜ことが重要だ／必要だ", "Điều quan trọng / cần thiết là"],
    ["〜べきではない", "Không nên"],
    ["メリット／デメリット（利点／欠点）", "Ưu điểm / nhược điểm (利点・欠点 trang trọng hơn)"],
    ["〜が挙げられる", "Có thể kể đến"],
    ["以上のことから、〜", "Từ những điều trên"],
    ["以上の理由から、私は〜と考える", "Kết bài: vì những lý do trên, tôi cho rằng"],
    ["今後は〜ていく必要があるだろう", "Kết bài: từ nay về sau cần…"],
    ["〜と言えるだろう", "Có thể nói rằng"],
    ["このように、〜", "Như vậy"]
  ],
  /* Đề luyện tự biên soạn theo dạng đề EJU: [tiêu đề, đề bài] */
  themes: [
    ["オンライン授業", "近年、大学の授業をオンラインで行うことが増えている。オンライン授業の利点と問題点を述べた上で、大学の授業はどうあるべきか、あなたの考えを書きなさい。"],
    ["小学生とスマートフォン", "小学生にスマートフォンを持たせることに賛成する人もいれば、反対する人もいる。両方の立場に触れながら、あなたの意見を述べなさい。"],
    ["キャッシュレス社会", "現金を使わないキャッシュレス決済が広がっている。キャッシュレス化が社会にもたらす良い点と悪い点を挙げ、あなたの考えを述べなさい。"],
    ["一人暮らしと親との同居", "大学生は一人暮らしをしたほうがよいという意見と、親と一緒に住んだほうがよいという意見がある。あなたはどちらに賛成か。理由を挙げて述べなさい。"],
    ["AIと仕事", "人工知能（AI）の発達によって、人間の仕事がなくなるのではないかと心配する声がある。あなたはこの問題についてどう考えるか。具体例を挙げて述べなさい。"],
    ["外国語学習の開始時期", "外国語の学習は小さいうちから始めたほうがよいという意見と、母語をしっかり身につけてからのほうがよいという意見がある。あなたの考えを述べなさい。"],
    ["観光客の増加", "観光客が増えることは地域にとって良いことばかりではないと言われる。観光客の増加が地域に与える影響について、良い面と悪い面を述べ、あなたの考えを書きなさい。"],
    ["失敗から学ぶ", "「失敗は成功のもと」という言葉がある。失敗することの意味について、あなたの経験や見聞きしたことを例に挙げながら、考えを述べなさい。"],
    ["制服の是非", "学校の制服は必要だという意見と、必要ないという意見がある。それぞれの理由に触れながら、あなたの意見を述べなさい。"],
    ["働き方：転職", "一つの会社で長く働くことと、転職を重ねて経験を積むことには、それぞれ利点がある。あなたはどちらの働き方を望むか。理由とともに述べなさい。"],
    ["高齢化社会", "多くの国で高齢化が進んでいる。高齢化が社会に与える影響を一つ挙げ、それに対してどのような対策が必要か、あなたの考えを述べなさい。"],
    ["読書離れ", "若者が本を読まなくなったと言われている。この現象の原因を考え、読書の重要性についてあなたの意見を述べなさい。"],
    ["ボランティアの義務化", "大学生にボランティア活動を義務づけるべきだという意見がある。この意見に賛成か反対か、あなたの考えを理由とともに述べなさい。"],
    ["ごみの削減", "ごみを減らすためには、個人の努力と企業や政府の取り組みのどちらがより重要だと考えるか。具体例を挙げて述べなさい。"]
  ],
  /* Bài mẫu tự biên soạn */
  models: [
    ["オンライン授業", "近年、大学の授業をオンラインで行うことが増えている。オンライン授業には利点もあるが問題点もある。私は、授業の目的に応じて対面とオンラインを使い分けるべきだと考える。\n　まず、オンライン授業の利点は、場所や時間に縛られずに学べることである。例えば、録画された講義なら、分からない部分を何度も見直すことができる。また、通学に時間がかからないため、遠くに住む学生やアルバイトをしている学生にとっても学びやすい。\n　一方で、問題点もある。最も大きいのは、学生同士や教員との交流が少なくなることだ。実験や討論のように、その場で意見を交わしながら進める授業は、画面越しでは十分な効果が得られない。さらに、一人で画面に向かっていると集中力が続かず、学習の意欲が下がるおそれもある。\n　以上のことから、知識を伝える講義はオンラインで、実験や討論は対面で行うというように、授業の目的によって形式を選ぶことが重要だと考える。そうすることで、両方の長所を生かした学びが可能になるだろう。"],
    ["小学生とスマートフォン", "小学生にスマートフォンを持たせることについては、賛否両論がある。私は、使い方のルールを決めた上でなら、持たせることに賛成である。\n　反対する人は、ゲームや動画に夢中になって勉強の時間が減ることや、インターネット上のトラブルに巻き込まれる危険を心配している。確かに、子どもは自分で使う時間を管理するのが難しく、こうした心配はもっともである。\n　しかし、スマートフォンには大きな利点もある。第一に、災害や事件のときに、すぐに家族と連絡が取れることだ。共働きの家庭が増えている現在、これは安心につながる。第二に、これからの社会ではインターネットを使う力が欠かせない。小さいうちから大人の目の届く所で正しい使い方を学ぶほうが、何も知らずに大人になるよりも安全だと言える。\n　したがって、使用時間や使ってよいアプリを家族で話し合って決めることを条件に、小学生にスマートフォンを持たせてもよいと私は考える。大切なのは禁止することではなく、上手に使う力を育てることだろう。"]
  ],
  /* Tự chấm: [tiêu chí, mô tả, điểm tối đa] — tổng 50, chỉ để tham khảo */
  rubric: [
    ["課題への対応", "Trả lời đúng và đủ điều đề yêu cầu (vd: có cả lợi, hại VÀ ý kiến của mình)", 12],
    ["主張の明確さ", "Ý kiến nêu rõ ngay ở mở bài và nhất quán đến kết bài", 8],
    ["根拠・具体例", "Có ít nhất 2 lý do, có ví dụ/kinh nghiệm cụ thể, có xét ý kiến trái chiều", 12],
    ["構成", "Chia đoạn rõ ràng (序論・本論・結論), có từ nối logic", 8],
    ["表現・文法", "Thể である nhất quán, ít lỗi kanji/trợ từ, dùng từ văn viết", 7],
    ["字数・形式", "Đủ 400–500 chữ, đúng quy tắc 原稿用紙", 3]
  ]
}
};
