/* BJT (ビジネス日本語能力テスト) — phần học: giới thiệu, kính ngữ, từ vựng & mẫu câu công sở, email, văn hóa công sở.
   Nội dung tự biên soạn, giải thích tiếng Việt. Thông tin kỳ thi chỉ để tham khảo — luôn đối chiếu trang chính thức. */
window.NP_BJT = {
links: [
  ["Trang chính thức BJT (公益財団法人 日本漢字能力検定協会)", "https://www.kanken.or.jp/bjt/"],
  ["BJT — English information", "https://www.kanken.or.jp/bjt/english/"]
],
facts: [
  ["BJT là gì?", "<b>BJT ビジネス日本語能力テスト</b> (Business Japanese Proficiency Test) đo khả năng <b>dùng tiếng Nhật để làm việc</b>: hiểu chỉ thị của cấp trên, gọi điện, họp, đọc email – tài liệu – bảng số liệu và phản hồi phù hợp với quan hệ trên dưới, trong – ngoài công ty. Do Hiệp hội Kiểm định Năng lực Hán tự Nhật Bản (日本漢字能力検定協会) tổ chức."],
  ["Khác JLPT thế nào?", "JLPT kiểm tra <b>kiến thức ngôn ngữ</b> (chữ, từ, ngữ pháp) và có <b>đỗ/trượt</b> theo cấp N5–N1. BJT không chia đề theo cấp: mọi người làm <b>cùng một đề</b>, nhận <b>điểm 0–800</b> và được xếp vào <b>J5 → J1+</b>. Câu hỏi luôn đặt trong tình huống công việc; kính ngữ và cách ứng xử chiếm phần lớn."],
  ["Hình thức thi", "Thi trên máy tính (CBT) tại trung tâm khảo thí, chọn ngày giờ khi đăng ký; có kết quả ngay sau khi thi. Đề gồm <b>3 phần</b>: 聴解 (nghe), 聴読解 (nghe + nhìn tài liệu), 読解 (đọc). Phần nghe chỉ được phát <b>một lần</b>."],
  ["Ai nên thi?", "Người đang hoặc sắp làm việc ở công ty Nhật / công ty có đối tác Nhật, kỹ sư – IT – phiên dịch, người xin việc tại Nhật. Nên có nền tảng khoảng <b>N3 trở lên</b>; N2 – N1 thường đạt J3 – J2 nếu luyện thêm kính ngữ và tình huống công sở."],
  ["Điểm dùng để làm gì?", "Chứng minh năng lực tiếng Nhật công việc khi xin việc, thăng chức; một số chế độ của Nhật (ví dụ hệ thống tính điểm visa nhân lực chất lượng cao 高度人材ポイント) có tính điểm BJT ở mức điểm nhất định — hãy kiểm tra điều kiện mới nhất trên trang chính thức và của Cục Xuất nhập cảnh Nhật."],
  ["Lưu ý", "Số câu, thời gian, lệ phí, nơi thi (kể cả ở Việt Nam) có thể thay đổi. Trang này mô phỏng <b>dạng đề</b> để luyện tập; hãy xem thông tin chính xác ở trang chính thức trước khi đăng ký."]
],
// cấu trúc đề (theo thông tin công khai; dùng để mô phỏng)
parts: [
  ["第1部　聴解テスト", "Nghe", "khoảng 45 phút", [["場面把握問題", "Nhìn tranh/tình huống, chọn câu nói phù hợp nhất", 5], ["発言聴解問題", "Nghe một câu, chọn cách đáp lại phù hợp", 10], ["総合聴解問題", "Nghe hội thoại/cuộc họp dài, trả lời câu hỏi", 10]]],
  ["第2部　聴読解テスト", "Nghe + đọc tài liệu", "khoảng 30 phút", [["状況把握問題", "Nhìn tình huống/tài liệu, chọn lời nói/hành động phù hợp", 5], ["資料聴読解問題", "Nghe hội thoại, đối chiếu bảng/biểu đồ/tài liệu", 10], ["総合聴読解問題", "Hội thoại dài kèm nhiều tài liệu", 10]]],
  ["第3部　読解テスト", "Đọc", "khoảng 30 phút", [["語彙・文法問題", "Từ vựng, ngữ pháp, kính ngữ trong câu công việc", 10], ["表現読解問題", "Chọn cách diễn đạt phù hợp trong email/văn bản", 10], ["総合読解問題", "Đọc email, thông báo, tài liệu và trả lời", 10]]]
],
levels: [
  ["J1+", "600 – 800", "Giao tiếp công việc thành thạo trong mọi tình huống; hiểu chính xác, ứng xử phù hợp với mọi đối tượng."],
  ["J1", "530 – 599", "Giao tiếp phù hợp trong phần lớn tình huống công việc; hiểu đúng và đủ nội dung."],
  ["J2", "420 – 529", "Giao tiếp khá phù hợp trong nhiều tình huống; còn thiếu sót nhỏ về cách nói."],
  ["J3", "320 – 419", "Giao tiếp được ở mức nhất định trong tình huống quen thuộc."],
  ["J4", "200 – 319", "Giao tiếp được ở mức tối thiểu trong tình huống hạn chế."],
  ["J5", "0 – 199", "Hầu như chưa giao tiếp được bằng tiếng Nhật trong công việc."]
],
levelBands: [[600, "J1+"], [530, "J1"], [420, "J2"], [320, "J3"], [200, "J4"], [0, "J5"]],

/* ---------- Kính ngữ 敬語 ---------- */
keigoIntro: [
  ["丁寧語 (thể lịch sự)", "です・ます・ございます. Dùng với mọi người không thân, là nền của mọi câu công việc. 美化語: お茶, ご飯, お手洗い."],
  ["尊敬語 (tôn kính ngữ)", "Nâng hành động của <b>người khác</b> (khách hàng, cấp trên, người ngoài công ty). Mẫu: お＋Vます＋になる, ご＋N＋になる, V(ら)れる, và động từ đặc biệt (いらっしゃる, おっしゃる, 召し上がる…)."],
  ["謙譲語 (khiêm nhường ngữ)", "Hạ hành động của <b>mình / người bên mình</b> để tôn trọng người nghe. Mẫu: お＋Vます＋する／いたす, ご＋N＋する／いたす, và động từ đặc biệt (伺う, 申す, 拝見する…)."],
  ["Quy tắc 内・外 (trong – ngoài)", "Khi nói với <b>người ngoài công ty</b>, coi cả công ty mình là “bên mình”: không dùng tôn kính ngữ cho sếp mình và bỏ さん/役職 sau tên. Ví dụ: 「部長の田中は、ただいま席を外しております。」 chứ không nói 「田中部長はいらっしゃいません」."],
  ["Lỗi hay gặp", "二重敬語 (kính ngữ chồng): ✗おっしゃられる → ✓おっしゃる; ✗拝見させていただきます → ✓拝見します. Dùng 謙譲語 cho khách: ✗受付で伺ってください → ✓受付でお尋ねください. “バイト敬語”: ✗こちらコーヒーになります → ✓こちらコーヒーでございます; ✗よろしかったでしょうか → ✓よろしいでしょうか."]
],
// [thể thường, 尊敬語, 謙譲語, nghĩa]
keigoVerbs: [
  ["行く", "いらっしゃる／おいでになる", "伺う／参る", "đi"],
  ["来る", "いらっしゃる／お見えになる／お越しになる", "伺う／参る", "đến"],
  ["いる", "いらっしゃる", "おる", "ở, có mặt"],
  ["言う", "おっしゃる", "申す／申し上げる", "nói"],
  ["する", "なさる", "いたす", "làm"],
  ["食べる・飲む", "召し上がる", "いただく", "ăn, uống"],
  ["見る", "ご覧になる", "拝見する", "xem"],
  ["聞く（尋ねる）", "お聞きになる", "伺う／お聞きする", "hỏi"],
  ["聞く（耳で）", "お聞きになる", "拝聴する／伺う", "nghe"],
  ["知っている", "ご存じだ", "存じている／存じ上げている", "biết"],
  ["思う", "お思いになる", "存じる", "nghĩ"],
  ["会う", "お会いになる", "お目にかかる", "gặp"],
  ["もらう", "お受け取りになる", "いただく／頂戴する", "nhận"],
  ["あげる", "—", "差し上げる", "cho, biếu"],
  ["くれる", "くださる", "—", "cho (mình)"],
  ["見せる", "お見せになる", "お目にかける／ご覧に入れる", "cho xem"],
  ["わかる", "おわかりになる", "承知する／かしこまる", "hiểu, nắm rõ"],
  ["引き受ける", "お引き受けになる", "承る", "nhận (việc, yêu cầu)"],
  ["寝る", "お休みになる", "—", "ngủ, nghỉ"],
  ["着る", "お召しになる", "—", "mặc"],
  ["座る", "お掛けになる", "—", "ngồi"],
  ["読む", "お読みになる", "拝読する", "đọc"],
  ["借りる", "お借りになる", "拝借する", "mượn"],
  ["待つ", "お待ちになる", "お待ちする", "đợi"],
  ["連絡する", "ご連絡になる／連絡なさる", "ご連絡する／いたす", "liên lạc"]
],
// bài tập kính ngữ viết tay: {q, c, a, ex}
keigoQs: [
  { q: "（社外の人に）「部長の山田は今、会議に（　　）。」", c: ["出ております", "出ていらっしゃいます", "お出になっています", "出られています"], a: 0, ex: "Nói với người ngoài về sếp mình → dùng 謙譲語/丁寧語: 出ております. Không dùng tôn kính ngữ cho người bên mình." },
  { q: "（お客様に）「こちらの資料を（　　）ください。」", c: ["ご覧", "拝見して", "ご覧になられて", "見られて"], a: 0, ex: "ご覧ください = xin hãy xem (tôn kính). 拝見 là khiêm nhường, chỉ dùng cho hành động của mình." },
  { q: "「明日の午後、御社に（　　）予定です。」", c: ["伺う", "いらっしゃる", "お越しになる", "参られる"], a: 0, ex: "Mình đến công ty khách → 謙譲語 伺う." },
  { q: "（電話で）「失礼ですが、お名前を（　　）てもよろしいでしょうか。」", c: ["伺っ", "おっしゃっ", "申し", "お聞きになっ"], a: 0, ex: "伺う = hỏi (khiêm nhường). お名前を伺ってもよろしいでしょうか: cho phép tôi hỏi quý danh." },
  { q: "「社長は何と（　　）か。」", c: ["おっしゃいました", "申しました", "おっしゃられました", "申されました"], a: 0, ex: "言う → 尊敬語 おっしゃる. おっしゃられる là kính ngữ chồng (sai). 申す là khiêm nhường." },
  { q: "「先生、もう昼食は（　　）か。」", c: ["召し上がりました", "いただきました", "お食べしました", "召し上がられました"], a: 0, ex: "食べる → 召し上がる (tôn kính). いただく là khiêm nhường." },
  { q: "「その件でしたら、私が（　　）。」", c: ["承ります", "お引き受けになります", "承られます", "引き受けなさいます"], a: 0, ex: "Mình nhận việc → 謙譲語 承る (うけたまわる)." },
  { q: "「鈴木様のことはよく（　　）。」", c: ["存じ上げております", "ご存じです", "存じられています", "知っておられます"], a: 0, ex: "Mình biết về một người (bề trên) → 存じ上げる. ご存じ dùng cho người khác." },
  { q: "（受付で）「こちらに（　　）お待ちください。」", c: ["お掛けになって", "お座りして", "座られて", "お掛けして"], a: 0, ex: "座る → 尊敬語 お掛けになる. 「お掛けしてください」 sai (お〜する là khiêm nhường)." },
  { q: "「メールを（　　）。ありがとうございます。」", c: ["拝読しました", "お読みになりました", "読まれました", "ご覧になりました"], a: 0, ex: "Mình đọc → 拝読する (khiêm nhường)." },
  { q: "「お客様がロビーで（　　）。」", c: ["お待ちになっています", "お待ちしています", "待っておられます", "お待ちいたしております"], a: 0, ex: "Hành động của khách → 尊敬語 お待ちになる. お待ちする là của mình (Tôi xin chờ)." },
  { q: "「私どもで（　　）いただけますか。」は誤り。正しいのは？", c: ["こちらでご確認いただけますか", "こちらで拝見いただけますか", "こちらで確認いたしていただけますか", "こちらでご確認してもらえますか"], a: 0, ex: "Nhờ người khác làm → ご＋N＋いただく (ご確認いただけますか)." },
  { q: "「来週、課長が御社へ（　　）。」（社外の人に）", c: ["伺います", "いらっしゃいます", "お越しになります", "参られます"], a: 0, ex: "課長 là người bên mình, nói với khách → 謙譲語 伺います." },
  { q: "「ご注文の品は以上で（　　）か。」", c: ["よろしいでしょう", "よろしかったでしょう", "よろしくございました", "よろしいになります"], a: 0, ex: "「よろしかったでしょうか」 là バイト敬語; chuẩn: よろしいでしょうか." },
  { q: "「本日はお忙しいところ、（　　）ありがとうございます。」", c: ["お越しいただき", "伺っていただき", "参っていただき", "お越ししていただき"], a: 0, ex: "Cảm ơn khách đã đến → お越しいただき (từ お越しになる + いただく)." },
  { q: "「この資料、少し（　　）もよろしいでしょうか。」", c: ["拝借して", "お借りになって", "借りられて", "ご拝借して"], a: 0, ex: "Mình mượn → 拝借する." },
  { q: "「担当の者が参りますので、少々（　　）。」", c: ["お待ちください", "お待ちしてください", "待たれてください", "お待ちいたしてください"], a: 0, ex: "Yêu cầu khách chờ → お待ちください." },
  { q: "（社内で部長に）「部長、この企画書を（　　）いただけますか。」", c: ["ご覧", "拝見して", "ご覧になって", "見られて"], a: 0, ex: "Nhờ sếp xem → ご覧いただけますか. Cũng có thể nói 見ていただけますか, nhưng ご覧いただく trang trọng hơn." }
],

/* ---------- Từ vựng công sở: [từ, cách đọc, nghĩa, nhóm] ---------- */
vocab: [
  ["御社", "おんしゃ", "quý công ty (khi nói)", "Công ty & tổ chức"], ["貴社", "きしゃ", "quý công ty (khi viết)", "Công ty & tổ chức"], ["弊社", "へいしゃ", "công ty chúng tôi (khiêm nhường)", "Công ty & tổ chức"], ["当社", "とうしゃ", "công ty chúng tôi", "Công ty & tổ chức"],
  ["本社", "ほんしゃ", "trụ sở chính", "Công ty & tổ chức"], ["支社", "ししゃ", "chi nhánh (văn phòng)", "Công ty & tổ chức"], ["子会社", "こがいしゃ", "công ty con", "Công ty & tổ chức"], ["取引先", "とりひきさき", "đối tác giao dịch", "Công ty & tổ chức"],
  ["部署", "ぶしょ", "bộ phận, phòng ban", "Công ty & tổ chức"], ["営業部", "えいぎょうぶ", "phòng kinh doanh", "Công ty & tổ chức"], ["人事部", "じんじぶ", "phòng nhân sự", "Công ty & tổ chức"], ["経理部", "けいりぶ", "phòng kế toán", "Công ty & tổ chức"], ["総務部", "そうむぶ", "phòng hành chính tổng vụ", "Công ty & tổ chức"],
  ["社長", "しゃちょう", "giám đốc, chủ tịch công ty", "Chức vụ"], ["部長", "ぶちょう", "trưởng phòng (bộ phận lớn)", "Chức vụ"], ["課長", "かちょう", "trưởng nhóm / trưởng ban", "Chức vụ"], ["係長", "かかりちょう", "tổ trưởng", "Chức vụ"], ["主任", "しゅにん", "chủ nhiệm, nhân viên chính", "Chức vụ"],
  ["上司", "じょうし", "cấp trên", "Chức vụ"], ["部下", "ぶか", "cấp dưới", "Chức vụ"], ["先輩", "せんぱい", "đàn anh/chị", "Chức vụ"], ["同僚", "どうりょう", "đồng nghiệp", "Chức vụ"], ["担当者", "たんとうしゃ", "người phụ trách", "Chức vụ"], ["責任者", "せきにんしゃ", "người chịu trách nhiệm", "Chức vụ"],
  ["会議", "かいぎ", "cuộc họp", "Họp & dự án"], ["打ち合わせ", "うちあわせ", "buổi trao đổi, họp bàn", "Họp & dự án"], ["議題", "ぎだい", "chủ đề cuộc họp", "Họp & dự án"], ["議事録", "ぎじろく", "biên bản cuộc họp", "Họp & dự án"], ["資料", "しりょう", "tài liệu", "Họp & dự án"],
  ["企画書", "きかくしょ", "bản kế hoạch, đề án", "Họp & dự án"], ["提案", "ていあん", "đề xuất", "Họp & dự án"], ["検討", "けんとう", "xem xét", "Họp & dự án"], ["承認", "しょうにん", "phê duyệt", "Họp & dự án"], ["決裁", "けっさい", "phê duyệt (cấp có thẩm quyền)", "Họp & dự án"],
  ["稟議", "りんぎ", "tờ trình xin phê duyệt", "Họp & dự án"], ["進捗", "しんちょく", "tiến độ", "Họp & dự án"], ["納期", "のうき", "hạn giao hàng", "Họp & dự án"], ["締め切り", "しめきり", "hạn chót", "Họp & dự án"], ["予算", "よさん", "ngân sách", "Họp & dự án"],
  ["見積もり", "みつもり", "báo giá", "Giao dịch"], ["見積書", "みつもりしょ", "bảng báo giá", "Giao dịch"], ["請求書", "せいきゅうしょ", "hóa đơn đòi tiền", "Giao dịch"], ["領収書", "りょうしゅうしょ", "biên lai", "Giao dịch"], ["発注", "はっちゅう", "đặt hàng", "Giao dịch"],
  ["受注", "じゅちゅう", "nhận đơn hàng", "Giao dịch"], ["納品", "のうひん", "giao hàng", "Giao dịch"], ["在庫", "ざいこ", "hàng tồn kho", "Giao dịch"], ["契約", "けいやく", "hợp đồng", "Giao dịch"], ["契約書", "けいやくしょ", "văn bản hợp đồng", "Giao dịch"],
  ["値引き", "ねびき", "giảm giá", "Giao dịch"], ["取引", "とりひき", "giao dịch", "Giao dịch"], ["売上", "うりあげ", "doanh thu", "Giao dịch"], ["利益", "りえき", "lợi nhuận", "Giao dịch"], ["経費", "けいひ", "chi phí (công tác, văn phòng)", "Giao dịch"],
  ["出張", "しゅっちょう", "đi công tác", "Công việc hằng ngày"], ["外出", "がいしゅつ", "ra ngoài", "Công việc hằng ngày"], ["直行", "ちょっこう", "đi thẳng (không qua công ty)", "Công việc hằng ngày"], ["直帰", "ちょっき", "về thẳng nhà", "Công việc hằng ngày"], ["残業", "ざんぎょう", "làm thêm giờ", "Công việc hằng ngày"],
  ["有給休暇", "ゆうきゅうきゅうか", "nghỉ phép có lương", "Công việc hằng ngày"], ["早退", "そうたい", "về sớm", "Công việc hằng ngày"], ["遅刻", "ちこく", "đến muộn", "Công việc hằng ngày"], ["引き継ぎ", "ひきつぎ", "bàn giao", "Công việc hằng ngày"], ["異動", "いどう", "điều chuyển công tác", "Công việc hằng ngày"],
  ["名刺", "めいし", "danh thiếp", "Công việc hằng ngày"], ["来客", "らいきゃく", "khách đến", "Công việc hằng ngày"], ["接待", "せったい", "tiếp đãi (khách)", "Công việc hằng ngày"], ["社外秘", "しゃがいひ", "tài liệu mật (không ra ngoài)", "Công việc hằng ngày"], ["報告書", "ほうこくしょ", "bản báo cáo", "Công việc hằng ngày"],
  ["日程", "にってい", "lịch trình", "Email & liên lạc"], ["日程調整", "にっていちょうせい", "sắp xếp lịch", "Email & liên lạc"], ["件名", "けんめい", "tiêu đề email", "Email & liên lạc"], ["添付", "てんぷ", "đính kèm", "Email & liên lạc"], ["返信", "へんしん", "trả lời (thư)", "Email & liên lạc"],
  ["折り返し", "おりかえし", "gọi lại (sau)", "Email & liên lạc"], ["伝言", "でんごん", "lời nhắn", "Email & liên lạc"], ["不在", "ふざい", "vắng mặt", "Email & liên lạc"], ["至急", "しきゅう", "khẩn cấp", "Email & liên lạc"], ["ご査収", "ごさしゅう", "xin vui lòng kiểm tra và nhận", "Email & liên lạc"],
  ["ご確認", "ごかくにん", "(xin) xác nhận", "Email & liên lạc"], ["ご検討", "ごけんとう", "(xin) xem xét", "Email & liên lạc"], ["ご了承", "ごりょうしょう", "(xin) thông cảm, chấp thuận", "Email & liên lạc"], ["ご足労", "ごそくろう", "công sức đến tận nơi", "Email & liên lạc"], ["ご無沙汰", "ごぶさた", "lâu ngày không liên lạc", "Email & liên lạc"],
  ["恐縮", "きょうしゅく", "ngại, áy náy (lịch sự)", "Email & liên lạc"], ["幸い", "さいわい", "rất lấy làm vui (nếu…)", "Email & liên lạc"], ["取り急ぎ", "とりいそぎ", "trước mắt xin (báo) nhanh", "Email & liên lạc"], ["念のため", "ねんのため", "để chắc chắn", "Email & liên lạc"], ["差し支え", "さしつかえ", "trở ngại", "Email & liên lạc"]
],

/* ---------- Mẫu câu theo tình huống: [câu, dịch, ghi chú] ---------- */
phrases: {
  "📞 Điện thoại": [
    ["お電話ありがとうございます。○○株式会社、営業部のグエンでございます。", "Cảm ơn quý khách đã gọi. Công ty ○○, phòng kinh doanh, Nguyễn xin nghe.", "Nhấc máy: tên công ty + bộ phận + tên mình."],
    ["いつもお世話になっております。", "Cảm ơn quý vị luôn giúp đỡ.", "Câu chào mặc định với đối tác."],
    ["恐れ入りますが、お名前をお伺いしてもよろしいでしょうか。", "Xin lỗi, cho tôi hỏi quý danh được không ạ?", ""],
    ["少々お待ちください。", "Xin vui lòng chờ một chút.", "Trước khi chuyển máy."],
    ["あいにく田中は席を外しております。", "Rất tiếc anh Tanaka hiện không có ở chỗ ngồi.", "Không dùng さん với người công ty mình."],
    ["戻りましたら、こちらから折り返しお電話いたしましょうか。", "Khi anh ấy quay lại, chúng tôi gọi lại cho quý vị được không?", ""],
    ["よろしければ、ご伝言を承りますが。", "Nếu được, tôi xin nhận lời nhắn.", ""],
    ["念のため、お電話番号をお伺いできますか。", "Để chắc chắn, cho tôi xin số điện thoại.", ""],
    ["恐れ入りますが、お電話が遠いようなのですが。", "Xin lỗi, hình như tôi nghe không rõ.", "Lịch sự hơn 「聞こえません」."],
    ["では、失礼いたします。", "Vậy tôi xin phép (cúp máy).", "Người gọi cúp máy trước."]
  ],
  "🏢 Trong công ty": [
    ["お疲れ様です。", "Anh/chị vất vả rồi (chào đồng nghiệp).", "Dùng cả khi gặp, khi gửi mail nội bộ."],
    ["お先に失礼します。", "Tôi xin phép về trước.", "Khi về trong lúc người khác còn làm."],
    ["今、少しよろしいでしょうか。", "Bây giờ anh/chị có chút thời gian không?", "Trước khi hỏi/báo cáo cấp trên."],
    ["ご報告したいことがあるのですが。", "Tôi có việc muốn báo cáo.", "報連相: báo cáo"],
    ["ご相談したいことがございます。", "Tôi có việc muốn xin ý kiến.", "報連相: thảo luận"],
    ["かしこまりました。", "Tôi đã hiểu (sẽ làm).", "Lịch sự hơn わかりました."],
    ["申し訳ございません。確認不足でした。", "Tôi rất xin lỗi. Tôi đã kiểm tra chưa kỹ.", "Xin lỗi + nêu nguyên nhân."],
    ["お手数をおかけしますが、よろしくお願いいたします。", "Xin lỗi đã làm phiền, mong anh/chị giúp đỡ.", ""]
  ],
  "🤝 Gặp khách & họp": [
    ["本日はお忙しいところお時間をいただき、ありがとうございます。", "Cảm ơn quý vị đã dành thời gian hôm nay dù bận rộn.", ""],
    ["わざわざお越しいただき、ありがとうございます。", "Cảm ơn quý vị đã đến tận nơi.", ""],
    ["どうぞおかけください。", "Xin mời ngồi.", ""],
    ["名刺を頂戴いたします。", "Xin nhận danh thiếp của anh/chị.", "Nhận bằng hai tay."],
    ["それでは、本日の議題に入らせていただきます。", "Vậy xin phép vào chủ đề hôm nay.", ""],
    ["おっしゃることはよくわかります。ただ、……", "Tôi rất hiểu ý anh/chị. Tuy nhiên…", "Phản bác mềm."],
    ["社に持ち帰って検討させていただきます。", "Cho phép tôi mang về công ty xem xét.", "Không trả lời ngay."],
    ["今後ともよろしくお願いいたします。", "Mong tiếp tục được hợp tác.", ""]
  ],
  "🧸 Lời đệm (クッション言葉)": [
    ["恐れ入りますが、", "Xin thứ lỗi, nhưng…", "Trước khi nhờ/hỏi."],
    ["お手数ですが、", "Phiền anh/chị…", "Nhờ làm việc gì."],
    ["申し訳ございませんが、", "Thành thật xin lỗi, nhưng…", "Trước khi từ chối."],
    ["あいにく、", "Rất tiếc là…", "Báo tin không như mong muốn."],
    ["差し支えなければ、", "Nếu không có gì bất tiện…", "Hỏi thông tin cá nhân."],
    ["せっかくですが、", "Thật quý nhưng…", "Từ chối lời mời."],
    ["ご迷惑をおかけしますが、", "Xin lỗi vì gây phiền hà…", ""],
    ["勝手を申しますが、", "Xin phép được nói điều hơi tùy tiện…", "Yêu cầu riêng."]
  ]
},

/* ---------- Mẫu email ---------- */
emails: [
  { title: "Nhờ / xin (依頼)", subj: "【ご依頼】見積書送付のお願い", body: "株式会社ABC\n営業部　佐藤様\n\nいつもお世話になっております。\n株式会社XYZの グエン でございます。\n\n先日お打ち合わせいたしました新製品の件につきまして、\nお見積書をご送付いただけますでしょうか。\n恐れ入りますが、今月20日（金）までにいただけますと幸いです。\n\nお忙しいところ恐縮ですが、何卒よろしくお願いいたします。\n\n――――――――\n株式会社XYZ　営業部\nグエン・ヴァン・アン\nTEL：03-1234-5678", vi: "Mở đầu: tên công ty – bộ phận – người nhận + 様 → いつもお世話になっております → xưng tên → nội dung (〜いただけますでしょうか, 〜と幸いです) → kết thư → chữ ký." },
  { title: "Cảm ơn (お礼)", subj: "【御礼】本日のお打ち合わせについて", body: "株式会社ABC\n佐藤様\n\nいつもお世話になっております。\n株式会社XYZのグエンです。\n\n本日はご多忙の中、お時間をいただき誠にありがとうございました。\nご提案いただいた内容につきましては、社内で検討のうえ、\n来週中にご連絡いたします。\n\n取り急ぎ御礼申し上げます。\n今後ともよろしくお願いいたします。", vi: "取り急ぎ御礼申し上げます: trước mắt xin gửi lời cảm ơn (gửi ngay trong ngày)." },
  { title: "Xin lỗi (お詫び)", subj: "【お詫び】納品遅延について", body: "株式会社ABC\n購買部　鈴木様\n\nいつもお世話になっております。\n株式会社XYZのグエンでございます。\n\nこのたびは、ご注文の商品の納品が遅れ、\n多大なご迷惑をおかけしましたことを深くお詫び申し上げます。\n原因は弊社の在庫管理の不備によるものでした。\n商品は明日午前中にお届けいたします。\n今後は確認体制を見直し、再発防止に努めてまいります。\n\n誠に申し訳ございませんでした。", vi: "Xin lỗi → nguyên nhân → cách khắc phục → phòng ngừa tái diễn → xin lỗi lần nữa." },
  { title: "Sắp xếp lịch (日程調整)", subj: "お打ち合わせ日程のご相談", body: "株式会社ABC\n佐藤様\n\nいつもお世話になっております。\n株式会社XYZのグエンです。\n\n新システム導入の件で、一度お打ち合わせの機会をいただきたく、\nご連絡いたしました。\n下記の日程でご都合はいかがでしょうか。\n\n・6月10日（火）14:00〜16:00\n・6月11日（水）10:00〜12:00\n・6月13日（金）15:00以降\n\nご都合のよい日時をお知らせいただけますと幸いです。\n上記以外でも調整いたしますので、お気軽にお申し付けください。\n\nよろしくお願いいたします。", vi: "Đưa nhiều lựa chọn (候補日), cho phép đối phương đề xuất khác." }
],

/* ---------- Văn hóa công sở ---------- */
culture: [
  ["報連相 (ほうれんそう)", "報告 báo cáo – 連絡 liên lạc – 相談 thảo luận. Báo cáo kết quả trước (結論から), báo ngay cả tin xấu, xin ý kiến trước khi quyết định một mình. Đây là kỹ năng được kiểm tra rất nhiều trong BJT."],
  ["Xưng hô trong – ngoài", "Với người ngoài: công ty mình = 弊社/当社, công ty họ = 御社 (nói), 貴社 (viết). Gọi sếp mình bằng tên trơn: 「部長の田中」. Với khách: tên + 様."],
  ["Danh thiếp 名刺交換", "Đứng dậy, đưa bằng hai tay, chữ quay về phía người nhận, người dưới đưa trước và thấp hơn. Nhận xong đặt lên bàn (trên hộp danh thiếp) trong suốt buổi họp, không cất ngay."],
  ["Chỗ ngồi 上座・下座", "上座 (chỗ trang trọng) là chỗ xa cửa nhất — dành cho khách / cấp cao nhất. Người tiếp khách và cấp dưới ngồi gần cửa (下座). Trên taxi: sau tài xế là 上座."],
  ["Từ chối khéo", "Ít khi nói thẳng 「できません」. Dùng: 「検討させていただきます」「今回は見送らせていただきます」「あいにく〜」. Nghe 「前向きに検討します」 chưa chắc là đồng ý."],
  ["Giờ giấc", "Đến trước giờ hẹn 5–10 phút; muộn phải báo trước. Gọi điện cho khách tránh giờ nghỉ trưa, đầu giờ sáng và sát giờ về."]
]
};
