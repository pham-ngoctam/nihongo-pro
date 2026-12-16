/* Nihongo Pro — Tiếng Nhật giao tiếp cho người đang sống ở Nhật (phần 1: tình huống 1–8).
   Mỗi tình huống: hear = câu bạn sẽ nghe, say = câu bạn nói, words = từ cần biết,
   dialogs = hội thoại mẫu (roles: tên vai, me = vai của bạn khi nhập vai, vi = dịch từng câu),
   quiz = câu luyện nghe (câu hỏi đọc trước & sau hội thoại như đề JLPT). */
window.NP_KAIWA = {
tips: [
  ["Nghe hiểu trước, nói sau", "Ở Nhật, phần lớn thời gian bạn phải <b>nghe</b> người khác hỏi (nhân viên, bác sĩ, đồng nghiệp). Học thuộc mục “Câu bạn sẽ nghe” trước, bạn sẽ bớt hoảng hơn nhiều."],
  ["Không hiểu thì hỏi lại", "Người Nhật không khó chịu khi bạn hỏi lại. Dùng: <b>すみません、もう一度お願いします。</b> / <b>ゆっくり話していただけますか。</b> / <b>〇〇って何ですか。</b>"],
  ["Câu ngắn vẫn lịch sự", "Không cần câu dài. <b>〇〇をお願いします。</b>, <b>〇〇はありますか。</b>, <b>〇〇してもいいですか。</b> dùng được ở gần như mọi nơi."],
  ["Nghe – nhại lại (shadowing)", "Mỗi ngày 10 phút: bật hội thoại, nghe một câu rồi nói lại ngay theo đúng nhịp. Dùng nút <b>🔁 Shadowing</b> trong từng hội thoại."],
  ["Nhập vai", "Nút <b>🎭 Nhập vai</b>: máy đọc lời người kia, đến lượt bạn thì tự nói thành tiếng trước, rồi mới bấm xem câu mẫu."]
],
scenes: [
/* ---------------- 1. コンビニ ---------------- */
{ id: "konbini", icon: "🏪", title: "Cửa hàng tiện lợi", jp: "コンビニ", desc: "Thanh toán, hâm nóng đồ ăn, túi nilon, đũa, thẻ tích điểm, trả tiền hóa đơn.",
  hear: [
    ["いらっしゃいませ。", "Xin mời quý khách (lời chào khi bạn bước vào)."],
    ["お弁当、温めますか。", "Cơm hộp có cần hâm nóng không ạ?"],
    ["袋はご利用ですか。", "Quý khách có dùng túi không ạ? (túi tính phí ~3–5 yên)"],
    ["お箸は何膳おつけしますか。", "Quý khách cần mấy đôi đũa ạ?"],
    ["ポイントカードはお持ちですか。", "Quý khách có thẻ tích điểm không ạ?"],
    ["お支払いはどうされますか。", "Quý khách thanh toán bằng gì ạ?"],
    ["画面のタッチをお願いします。", "Xin quý khách chạm vào màn hình (xác nhận tuổi / chọn cách trả)."],
    ["レシートはご利用ですか。", "Quý khách có lấy hóa đơn không ạ?"],
    ["こちら、お返しです。", "Đây là tiền thối lại ạ."]
  ],
  say: [
    ["はい、お願いします。", "Vâng, nhờ anh/chị (đồng ý: hâm nóng, lấy túi…)."],
    ["いいえ、大丈夫です。", "Không, không cần đâu ạ (từ chối lịch sự)."],
    ["袋、一枚ください。", "Cho tôi một cái túi."],
    ["お箸を二膳お願いします。", "Cho tôi hai đôi đũa."],
    ["カードで払います。", "Tôi trả bằng thẻ."],
    ["PayPayで。", "Trả bằng PayPay."],
    ["これ、別々に入れてもらえますか。", "Anh/chị bỏ riêng ra giúp tôi được không? (đồ nóng / đồ lạnh)"],
    ["この支払いをお願いします。", "Tôi muốn thanh toán hóa đơn này (tiền điện, nước…)."],
    ["ATMはどこですか。", "Máy ATM ở đâu ạ?"]
  ],
  words: [["温める", "あたためる", "hâm nóng"], ["袋", "ふくろ", "túi"], ["お箸", "おはし", "đũa"], ["ポイントカード", "ポイントカード", "thẻ tích điểm"], ["レシート", "レシート", "hóa đơn (bill)"], ["お釣り", "おつり", "tiền thối"], ["電子マネー", "でんしマネー", "tiền điện tử (Suica, PayPay…)"], ["払込票", "はらいこみひょう", "phiếu thanh toán hóa đơn"]],
  dialogs: [
    { t: "Mua cơm hộp", roles: { 女: "Nhân viên", 男: "Bạn" }, me: "男", lines: [
      ["女", "いらっしゃいませ。"],
      ["女", "お弁当、温めますか。"],
      ["男", "はい、お願いします。"],
      ["女", "袋はご利用ですか。"],
      ["男", "はい、一枚お願いします。"],
      ["女", "お箸は一膳でよろしいですか。"],
      ["男", "はい、大丈夫です。"],
      ["女", "お支払いはどうされますか。"],
      ["男", "PayPayでお願いします。"],
      ["女", "では、こちらを読み取ってください。……ありがとうございました。"]],
      vi: ["Xin mời quý khách.", "Cơm hộp có cần hâm nóng không ạ?", "Vâng, nhờ chị.", "Quý khách có dùng túi không ạ?", "Có, cho tôi một cái.", "Một đôi đũa được không ạ?", "Vâng, được ạ.", "Quý khách thanh toán bằng gì ạ?", "Cho tôi trả bằng PayPay.", "Vậy xin quét mã này ạ. … Cảm ơn quý khách."] },
    { t: "Trả tiền hóa đơn điện", roles: { 男: "Nhân viên", 女: "Bạn" }, me: "女", lines: [
      ["女", "すみません、この支払いをお願いします。"],
      ["男", "はい、お預かりします。電気代ですね。八千二百円になります。"],
      ["女", "カードで払えますか。"],
      ["男", "申し訳ございません。公共料金のお支払いは現金のみとなっております。"],
      ["女", "あ、そうなんですか。じゃ、現金で。"],
      ["男", "一万円お預かりします。千八百円のお返しです。こちらが控えになります。"],
      ["女", "ありがとうございます。"]],
      vi: ["Xin lỗi, cho tôi thanh toán hóa đơn này.", "Vâng, tôi nhận ạ. Tiền điện nhỉ. Tổng là 8.200 yên.", "Tôi trả bằng thẻ được không?", "Xin lỗi quý khách. Thanh toán tiền điện nước chỉ nhận tiền mặt.", "À, vậy à. Thế thì tiền mặt.", "Tôi nhận 10.000 yên. Thối lại 1.800 yên. Đây là biên lai (bản lưu) ạ.", "Cảm ơn anh."] }
  ],
  quiz: [
    { lines: [["女", "お弁当、温めますか。"], ["男", "いえ、大丈夫です。あ、でもスプーンをください。"], ["女", "かしこまりました。"]], q: "男の人は何をお願いしましたか。", c: ["スプーンをもらうこと", "お弁当を温めてもらうこと", "袋に入れてもらうこと", "お箸を二膳もらうこと"], a: 0, ex: "いえ、大丈夫です = không cần hâm. Anh ấy chỉ xin thìa (スプーン)." },
    { lines: [["男", "袋はご利用ですか。"], ["女", "はい。あ、冷たいものと温かいもの、分けてもらえますか。"], ["男", "はい、では袋を二枚にしますね。"]], q: "女の人は袋をいくつもらいますか。", c: ["二枚", "一枚", "三枚", "もらわない"], a: 0, ex: "Tách đồ lạnh và đồ nóng → nhân viên dùng 2 túi (二枚)." },
    { lines: [["女", "こちらのお酒、年齢確認のため画面のタッチをお願いします。"], ["男", "はい。……これでいいですか。"], ["女", "ありがとうございます。お支払いは？"], ["男", "Suicaで。"]], q: "男の人はまず何をしましたか。", c: ["画面にタッチした", "カードを見せた", "Suicaで払った", "お酒を返した"], a: 0, ex: "Mua rượu/thuốc lá phải chạm màn hình xác nhận ≥20 tuổi (年齢確認). Sau đó mới trả bằng Suica." }
  ] },

/* ---------------- 2. スーパー・買い物 ---------------- */
{ id: "shop", icon: "🛒", title: "Siêu thị & mua sắm", jp: "スーパー・買い物", desc: "Hỏi chỗ để hàng, hỏi giá, thử đồ, đổi/trả hàng, hàng giảm giá.",
  hear: [
    ["何かお探しですか。", "Quý khách đang tìm gì ạ?"],
    ["ご案内します。", "Để tôi dẫn quý khách đi."],
    ["ただいま品切れでございます。", "Hiện tại đã hết hàng ạ."],
    ["ご試着なさいますか。", "Quý khách có muốn mặc thử không ạ?"],
    ["サイズはいかがでしたか。", "Kích cỡ thế nào ạ?"],
    ["レシートはお持ちですか。", "Quý khách có mang hóa đơn không ạ?"],
    ["こちら、二割引きになります。", "Món này được giảm 20%."],
    ["お取り寄せになりますが、よろしいですか。", "Phải đặt hàng về, quý khách có đồng ý không?"]
  ],
  say: [
    ["すみません、醤油はどこにありますか。", "Xin lỗi, xì dầu để ở đâu ạ?"],
    ["これはいくらですか。", "Cái này bao nhiêu tiền?"],
    ["これの大きいサイズはありますか。", "Cái này có cỡ lớn hơn không?"],
    ["試着してもいいですか。", "Tôi mặc thử được không?"],
    ["ちょっと考えます。", "Để tôi suy nghĩ thêm (từ chối mua một cách nhẹ nhàng)."],
    ["これをください。", "Cho tôi cái này."],
    ["昨日買ったんですが、返品できますか。", "Tôi mua hôm qua, có trả lại được không?"],
    ["サイズを交換してもらえますか。", "Đổi cỡ khác giúp tôi được không?"],
    ["見ているだけです。", "Tôi chỉ xem thôi."]
  ],
  words: [["売り場", "うりば", "quầy, khu bán"], ["値段", "ねだん", "giá"], ["税込", "ぜいこみ", "đã gồm thuế"], ["割引", "わりびき", "giảm giá"], ["半額", "はんがく", "nửa giá"], ["品切れ", "しなぎれ", "hết hàng"], ["返品", "へんぴん", "trả hàng"], ["交換", "こうかん", "đổi hàng"], ["試着室", "しちゃくしつ", "phòng thử đồ"], ["賞味期限", "しょうみきげん", "hạn dùng (ngon nhất)"]],
  dialogs: [
    { t: "Hỏi chỗ để hàng", roles: { 男: "Bạn", 女: "Nhân viên" }, me: "男", lines: [
      ["男", "すみません、片栗粉はどこにありますか。"],
      ["女", "片栗粉ですね。三番の通路の、小麦粉の隣にございます。"],
      ["男", "三番ですね。ありがとうございます。"],
      ["女", "あ、ご案内しますね。こちらです。"],
      ["男", "あ、ありました。助かりました。"]],
      vi: ["Xin lỗi, bột năng (片栗粉) để ở đâu ạ?", "Bột năng à. Ở lối đi số 3, cạnh bột mì ạ.", "Số 3 nhỉ. Cảm ơn chị.", "À, để tôi dẫn anh đi. Lối này ạ.", "À, thấy rồi. Cảm ơn chị nhiều."] },
    { t: "Đổi cỡ áo", roles: { 女: "Bạn", 男: "Nhân viên" }, me: "女", lines: [
      ["女", "すみません、昨日このシャツを買ったんですが、サイズが小さくて……。"],
      ["男", "そうでしたか。レシートはお持ちですか。"],
      ["女", "はい、これです。"],
      ["男", "ありがとうございます。返品と交換、どちらになさいますか。"],
      ["女", "Lサイズに交換してもらえますか。"],
      ["男", "かしこまりました。Lサイズはございますので、すぐお持ちします。"]],
      vi: ["Xin lỗi, hôm qua tôi mua cái áo này, nhưng cỡ bị nhỏ…", "Vậy ạ. Chị có mang hóa đơn không ạ?", "Có, đây ạ.", "Cảm ơn chị. Chị muốn trả hàng hay đổi hàng ạ?", "Đổi sang cỡ L giúp tôi được không?", "Vâng ạ. Có cỡ L, tôi mang ra ngay."] }
  ],
  quiz: [
    { lines: [["男", "すみません、卵はどこですか。"], ["女", "卵は奥の、牛乳の売り場の隣です。"], ["男", "奥ですね。"]], q: "卵はどこにありますか。", c: ["牛乳の売り場の隣", "入り口の近く", "レジの前", "パンの売り場の隣"], a: 0, ex: "奥 = phía trong cùng; 牛乳の売り場の隣 = cạnh quầy sữa." },
    { lines: [["女", "これ、Mサイズはありますか。"], ["男", "申し訳ございません。Mは品切れでして、お取り寄せになりますが、一週間ほどかかります。"], ["女", "そうですか。じゃ、ちょっと考えます。"]], q: "女の人はこのあとどうしますか。", c: ["今日は買わない", "Mサイズを取り寄せる", "Lサイズを買う", "一週間後にまた来る"], a: 0, ex: "ちょっと考えます = cách từ chối mua nhẹ nhàng → hôm nay chưa mua." },
    { lines: [["男", "この魚、夕方になると安くなりますよ。"], ["女", "え、本当ですか。"], ["男", "ええ、六時過ぎに半額のシールを貼りますから。"]], q: "魚はいつ安くなりますか。", c: ["六時過ぎ", "朝", "昼の十二時", "閉店の時間"], a: 0, ex: "六時過ぎに半額のシールを貼る = sau 6 giờ dán tem nửa giá." }
  ] },

/* ---------------- 3. レストラン ---------------- */
{ id: "food", icon: "🍜", title: "Nhà hàng & quán ăn", jp: "レストラン・飲食店", desc: "Số người, gọi món, hỏi món, dị ứng, tính tiền riêng, đặt bàn.",
  hear: [
    ["何名様ですか。", "Quý khách đi mấy người ạ?"],
    ["おタバコはお吸いになりますか。", "Quý khách có hút thuốc không ạ?"],
    ["こちらへどうぞ。", "Mời quý khách đi lối này."],
    ["ご注文はお決まりですか。", "Quý khách đã chọn món chưa ạ?"],
    ["お飲み物は何になさいますか。", "Quý khách dùng đồ uống gì ạ?"],
    ["ご注文は以上でよろしいですか。", "Quý khách gọi chừng này thôi phải không ạ?"],
    ["ラストオーダーになりますが。", "Đã đến giờ gọi món cuối cùng ạ."],
    ["お会計はご一緒でよろしいですか。", "Quý khách thanh toán chung phải không ạ?"]
  ],
  say: [
    ["二人です。", "Hai người."],
    ["すみません！", "Xin lỗi! (gọi nhân viên — ở Nhật gọi to là bình thường)"],
    ["おすすめは何ですか。", "Món nào được khuyên dùng ạ?"],
    ["これを一つと、これを二つお願いします。", "Cho tôi một phần này và hai phần này."],
    ["卵のアレルギーがあるんですが、これは大丈夫ですか。", "Tôi bị dị ứng trứng, món này có được không?"],
    ["お水をください。", "Cho tôi xin nước."],
    ["持ち帰りできますか。", "Có mang về được không?"],
    ["お会計をお願いします。", "Cho tôi thanh toán."],
    ["別々でお願いします。", "Cho chúng tôi trả riêng."],
    ["予約したグエンです。", "Tôi là Nguyễn, đã đặt bàn."]
  ],
  words: [["注文", "ちゅうもん", "gọi món"], ["お会計", "おかいけい", "thanh toán"], ["禁煙席", "きんえんせき", "chỗ không hút thuốc"], ["大盛り", "おおもり", "phần lớn"], ["お代わり", "おかわり", "thêm (cơm, đồ uống)"], ["食券", "しょっけん", "vé mua món (máy bán vé)"], ["持ち帰り", "もちかえり", "mang về"], ["アレルギー", "アレルギー", "dị ứng"], ["予約", "よやく", "đặt trước"]],
  dialogs: [
    { t: "Vào quán và gọi món", roles: { 女: "Nhân viên", 男: "Bạn" }, me: "男", lines: [
      ["女", "いらっしゃいませ。何名様ですか。"],
      ["男", "二人です。"],
      ["女", "こちらのお席へどうぞ。……ご注文はお決まりですか。"],
      ["男", "えっと、おすすめは何ですか。"],
      ["女", "本日は、日替わりの焼き魚定食がおすすめです。"],
      ["男", "じゃ、それを二つお願いします。あ、一つはご飯大盛りで。"],
      ["女", "かしこまりました。お飲み物はいかがですか。"],
      ["男", "お水で大丈夫です。"]],
      vi: ["Xin mời vào. Quý khách đi mấy người?", "Hai người.", "Mời ngồi chỗ này ạ. … Quý khách chọn món chưa ạ?", "Ừm, món nào được khuyên dùng ạ?", "Hôm nay khuyên dùng set cá nướng thay đổi theo ngày ạ.", "Vậy cho tôi hai phần. À, một phần cho cơm nhiều.", "Vâng ạ. Quý khách dùng đồ uống gì không?", "Nước lọc là được rồi."] },
    { t: "Gọi điện đặt bàn", roles: { 男: "Nhân viên", 女: "Bạn" }, me: "女", lines: [
      ["男", "お電話ありがとうございます。さくら食堂でございます。"],
      ["女", "すみません、土曜日の夜七時に予約をお願いしたいんですが。"],
      ["男", "土曜日の七時ですね。何名様でしょうか。"],
      ["女", "四人です。"],
      ["男", "四名様、承知しました。お名前とお電話番号をお願いします。"],
      ["女", "グエンです。番号は090-1234-5678です。"],
      ["男", "グエン様、土曜日七時、四名様でご予約承りました。お待ちしております。"]],
      vi: ["Cảm ơn quý khách đã gọi. Đây là quán Sakura.", "Xin lỗi, tôi muốn đặt bàn lúc 7 giờ tối thứ Bảy.", "7 giờ thứ Bảy nhỉ. Mấy người ạ?", "Bốn người.", "Bốn người, vâng. Xin cho biết tên và số điện thoại.", "Tôi là Nguyễn. Số là 090-1234-5678.", "Chị Nguyễn, 7 giờ thứ Bảy, 4 người — đã nhận đặt bàn. Chúng tôi đợi chị."] }
  ],
  quiz: [
    { lines: [["女", "ご注文はお決まりですか。"], ["男", "ラーメンを一つと、ぎょうざを二つ。それから、ビールを一つ。"], ["女", "ラーメンお一つ、ぎょうざお二つ、ビールお一つですね。"]], q: "男の人はぎょうざをいくつ注文しましたか。", c: ["二つ", "一つ", "三つ", "注文していない"], a: 0, ex: "ぎょうざを二つ = hai đĩa sủi cảo." },
    { lines: [["男", "すみません、このカレー、辛いですか。"], ["女", "少し辛いです。お子様には甘口もございますよ。"], ["男", "じゃ、甘口を一つと、普通のを一つください。"]], q: "男の人は何を注文しましたか。", c: ["甘口と普通のカレーを一つずつ", "辛いカレーを二つ", "甘口のカレーを二つ", "普通のカレーを一つだけ"], a: 0, ex: "甘口 = vị ngọt (không cay); 普通の = loại thường. Mỗi loại một (一つずつ)." },
    { lines: [["女", "お会計はご一緒でよろしいですか。"], ["男", "いえ、別々でお願いします。"], ["女", "かしこまりました。では、こちらのお客様から。千二百円になります。"]], q: "二人はどうやって払いますか。", c: ["一人ずつ払う", "男の人がまとめて払う", "女の人がまとめて払う", "カードで一緒に払う"], a: 0, ex: "別々で = trả riêng từng người." }
  ] },

/* ---------------- 4. 駅・電車 ---------------- */
{ id: "train", icon: "🚃", title: "Nhà ga & tàu điện", jp: "駅・電車", desc: "Hỏi tàu, chuyển tuyến, nạp thẻ IC, đi lố ga, quên đồ trên tàu.",
  hear: [
    ["次は、新宿、新宿です。", "Ga tiếp theo là Shinjuku."],
    ["お出口は右側です。", "Cửa ra ở bên phải."],
    ["〇〇線はお乗り換えです。", "Hành khách đổi sang tuyến 〇〇 xin xuống ở đây."],
    ["二番線に、快速が参ります。", "Tàu nhanh sắp vào đường ray số 2."],
    ["黄色い線の内側までお下がりください。", "Xin lùi vào phía trong vạch vàng."],
    ["ただいま、人身事故の影響で、運転を見合わせております。", "Hiện tàu tạm ngừng chạy do tai nạn người."],
    ["精算機で精算してください。", "Xin hãy trả bù tiền ở máy tính bù vé."]
  ],
  say: [
    ["すみません、渋谷に行きたいんですが、何番線ですか。", "Xin lỗi, tôi muốn đi Shibuya, đi đường ray số mấy?"],
    ["この電車は横浜に止まりますか。", "Tàu này có dừng ở Yokohama không?"],
    ["どこで乗り換えればいいですか。", "Tôi nên đổi tàu ở đâu?"],
    ["乗り越してしまったんですが……。", "Tôi đi lố ga rồi…"],
    ["Suicaにチャージしたいんですが。", "Tôi muốn nạp tiền vào thẻ Suica."],
    ["電車に傘を忘れてしまいました。", "Tôi để quên ô trên tàu."],
    ["九時ごろの電車の、前から三両目に乗っていました。", "Tôi đi chuyến tàu khoảng 9 giờ, toa thứ ba tính từ đầu (khi báo quên đồ)."],
    ["遅延証明書をください。", "Cho tôi giấy chứng nhận tàu trễ (nộp cho công ty/trường)."]
  ],
  words: [["〜番線", "〜ばんせん", "đường ray số ~"], ["乗り換え", "のりかえ", "đổi tàu"], ["快速", "かいそく", "tàu nhanh"], ["各駅停車", "かくえきていしゃ", "tàu dừng mọi ga"], ["改札", "かいさつ", "cửa soát vé"], ["精算", "せいさん", "trả bù tiền vé"], ["終電", "しゅうでん", "chuyến tàu cuối"], ["遅延", "ちえん", "chậm trễ"], ["忘れ物", "わすれもの", "đồ để quên"], ["〜両目", "〜りょうめ", "toa thứ ~"]],
  dialogs: [
    { t: "Hỏi đường ray", roles: { 男: "Bạn", 女: "Nhân viên ga" }, me: "男", lines: [
      ["男", "すみません、成田空港に行きたいんですが、どの電車に乗ればいいですか。"],
      ["女", "成田空港でしたら、四番線の快速に乗ってください。"],
      ["男", "乗り換えはありますか。"],
      ["女", "いいえ、乗り換えなしで行けます。一時間ちょっとかかりますよ。"],
      ["男", "わかりました。ありがとうございます。"]],
      vi: ["Xin lỗi, tôi muốn đến sân bay Narita, nên đi tàu nào ạ?", "Nếu đi Narita thì anh đi tàu nhanh ở đường ray số 4.", "Có phải đổi tàu không ạ?", "Không, đi thẳng không cần đổi. Mất hơn một tiếng một chút.", "Tôi hiểu rồi. Cảm ơn chị."] },
    { t: "Quên đồ trên tàu", roles: { 女: "Bạn", 男: "Nhân viên ga" }, me: "女", lines: [
      ["女", "すみません、さっき電車にかばんを忘れてしまったんですが。"],
      ["男", "何時ごろの電車ですか。"],
      ["女", "八時十五分ごろ、東京行きの電車です。前から三両目でした。"],
      ["男", "どんなかばんですか。"],
      ["女", "黒いリュックで、中にパソコンが入っています。"],
      ["男", "今、問い合わせますので、少々お待ちください。……終点の東京駅で見つかったそうです。"],
      ["女", "よかった！ありがとうございます。"]],
      vi: ["Xin lỗi, vừa nãy tôi để quên túi trên tàu.", "Tàu khoảng mấy giờ ạ?", "Khoảng 8 giờ 15, tàu đi Tokyo. Toa thứ ba tính từ đầu tàu.", "Túi như thế nào ạ?", "Ba lô màu đen, bên trong có máy tính.", "Tôi hỏi ngay, chị chờ một chút. … Nghe nói đã tìm thấy ở ga cuối Tokyo.", "May quá! Cảm ơn anh."] }
  ],
  quiz: [
    { lines: [["男", "すみません、この電車、品川に止まりますか。"], ["女", "これは快速なので止まりません。次の各駅停車に乗ってください。"], ["男", "あ、そうですか。"]], q: "男の人はどの電車に乗りますか。", c: ["次の各駅停車", "今の快速", "次の快速", "反対方向の電車"], a: 0, ex: "Tàu nhanh (快速) không dừng ở Shinagawa → đi tàu dừng mọi ga (各駅停車) chuyến sau." },
    { lines: [["アナ", "ただいま、信号トラブルのため、電車が約二十分遅れております。お急ぎのところ、ご迷惑をおかけいたします。"]], q: "電車はどうなっていますか。", c: ["二十分ぐらい遅れている", "止まっていて今日は動かない", "いつもより二十分早く着く", "信号のために次の駅に止まらない"], a: 0, ex: "約二十分遅れております = đang trễ khoảng 20 phút (do sự cố tín hiệu)." },
    { lines: [["女", "あ、降りる駅を乗り越しちゃった。"], ["男", "大丈夫だよ。改札の前の精算機で足りない分を払えばいいから。"], ["女", "そっか、よかった。"]], q: "女の人はこのあと何をしますか。", c: ["精算機で足りないお金を払う", "駅員に切符を見せて説明する", "反対の電車に乗って戻る", "改札で新しいSuicaを買う"], a: 0, ex: "乗り越す = đi lố ga; 精算機で足りない分を払う = trả phần còn thiếu ở máy tính bù." }
  ] },

/* ---------------- 5. 道を聞く ---------------- */
{ id: "michi", icon: "🗺️", title: "Hỏi đường", jp: "道を聞く・道案内", desc: "Hỏi đường, hiểu chỉ dẫn: rẽ, đi thẳng, tòa nhà mốc, khoảng cách.",
  hear: [
    ["この道をまっすぐ行ってください。", "Đi thẳng con đường này."],
    ["二つ目の信号を右に曲がってください。", "Rẽ phải ở đèn giao thông thứ hai."],
    ["突き当たりを左です。", "Đến cuối đường thì rẽ trái."],
    ["コンビニの角を曲がるとすぐです。", "Rẽ ở góc cửa hàng tiện lợi là tới ngay."],
    ["歩いて五分ぐらいです。", "Đi bộ khoảng 5 phút."],
    ["橋を渡って、左側にあります。", "Qua cầu, nó ở bên tay trái."],
    ["ちょっとわかりにくいので、一緒に行きましょうか。", "Hơi khó tìm, để tôi đi cùng nhé?"]
  ],
  say: [
    ["すみません、ちょっといいですか。", "Xin lỗi, cho tôi hỏi chút được không?"],
    ["〇〇病院はどこですか。", "Bệnh viện 〇〇 ở đâu ạ?"],
    ["この近くに郵便局はありますか。", "Gần đây có bưu điện không?"],
    ["ここから遠いですか。", "Từ đây có xa không?"],
    ["地図で教えてもらえますか。", "Chỉ giúp tôi trên bản đồ được không?"],
    ["二つ目の信号を右、ですね。", "Đèn thứ hai rẽ phải, đúng không ạ? (nhắc lại để xác nhận)"],
    ["道に迷ってしまいました。", "Tôi bị lạc đường rồi."]
  ],
  words: [["まっすぐ", "まっすぐ", "thẳng"], ["曲がる", "まがる", "rẽ"], ["信号", "しんごう", "đèn giao thông"], ["交差点", "こうさてん", "ngã tư"], ["角", "かど", "góc đường"], ["突き当たり", "つきあたり", "cuối đường (đâm vào)"], ["向かい", "むかい", "đối diện"], ["渡る", "わたる", "băng qua"], ["横断歩道", "おうだんほどう", "vạch qua đường"], ["迷う", "まよう", "lạc"]],
  dialogs: [
    { t: "Hỏi đường đến bưu điện", roles: { 男: "Bạn", 女: "Người đi đường" }, me: "男", lines: [
      ["男", "すみません、この近くに郵便局はありますか。"],
      ["女", "郵便局ですか。この道をまっすぐ行って、二つ目の信号を右に曲がってください。"],
      ["男", "二つ目の信号を右ですね。"],
      ["女", "はい。曲がってすぐ、左側に銀行があって、その隣です。"],
      ["男", "ここから遠いですか。"],
      ["女", "いえ、歩いて五分ぐらいですよ。"],
      ["男", "ありがとうございました。"]],
      vi: ["Xin lỗi, gần đây có bưu điện không ạ?", "Bưu điện à? Anh đi thẳng đường này, đến đèn giao thông thứ hai thì rẽ phải.", "Đèn thứ hai rẽ phải nhỉ.", "Vâng. Rẽ xong là bên trái có ngân hàng, bưu điện ở ngay cạnh.", "Từ đây có xa không ạ?", "Không, đi bộ chừng 5 phút thôi.", "Cảm ơn chị nhiều."] },
    { t: "Bị lạc", roles: { 女: "Bạn", 男: "Người đi đường" }, me: "女", lines: [
      ["女", "すみません、道に迷ってしまったんですが、さくら公園はどちらですか。"],
      ["男", "さくら公園ね。あの大きいマンションが見えますか。"],
      ["女", "はい、見えます。"],
      ["男", "あのマンションの向かいです。横断歩道を渡ってください。"],
      ["女", "わかりました。助かりました。"]],
      vi: ["Xin lỗi, tôi bị lạc, công viên Sakura ở hướng nào ạ?", "Công viên Sakura à. Cô có thấy tòa chung cư lớn kia không?", "Vâng, tôi thấy.", "Đối diện tòa chung cư đó. Cô đi qua vạch sang đường nhé.", "Tôi hiểu rồi. Cảm ơn anh nhiều."] }
  ],
  quiz: [
    { lines: [["男", "駅はどう行けばいいですか。"], ["女", "この道をまっすぐ行って、突き当たりを左です。そこから三分ぐらいです。"]], q: "駅へはどう行きますか。", c: ["まっすぐ行って、突き当たりを左", "まっすぐ行って、突き当たりを右", "最初の信号を左", "橋を渡って右"], a: 0, ex: "突き当たりを左 = cuối đường rẽ trái." },
    { lines: [["女", "図書館はどこですか。"], ["男", "あそこの交差点を渡って、右に行くと、郵便局の隣にありますよ。"]], q: "図書館はどこにありますか。", c: ["郵便局の隣", "交差点の角", "銀行の向かい", "駅の前"], a: 0, ex: "郵便局の隣にあります = ở cạnh bưu điện." },
    { lines: [["男", "市役所は遠いですか。"], ["女", "歩くと二十分ぐらいかかりますから、バスのほうがいいですよ。三番のバスで五分です。"]], q: "女の人は何をすすめていますか。", c: ["バスに乗ること", "歩いて行くこと", "タクシーに乗ること", "自転車で行くこと"], a: 0, ex: "バスのほうがいい = đi xe buýt thì hơn (xe số 3, 5 phút)." }
  ] },

/* ---------------- 6. 市役所 ---------------- */
{ id: "yakusho", icon: "🏛️", title: "Tòa thị chính (Ward/City office)", jp: "市役所・区役所", desc: "Đăng ký địa chỉ, thẻ cư trú, My Number, bảo hiểm y tế quốc dân, giấy tờ.",
  hear: [
    ["番号札をお取りになってお待ちください。", "Xin lấy số thứ tự rồi chờ."],
    ["本日はどのようなご用件ですか。", "Hôm nay quý khách đến có việc gì ạ?"],
    ["在留カードをお預かりしてもよろしいですか。", "Cho tôi giữ thẻ cư trú một lát được không?"],
    ["こちらの用紙にご記入ください。", "Xin điền vào tờ giấy này."],
    ["こちらに署名をお願いします。", "Xin ký tên vào đây."],
    ["三番の窓口へお越しください。", "Xin mời đến quầy số 3."],
    ["手続きは以上です。", "Thủ tục đến đây là xong."],
    ["後日、郵送で届きます。", "Vài hôm nữa sẽ được gửi qua bưu điện."]
  ],
  say: [
    ["引っ越してきたので、転入届を出したいんですが。", "Tôi mới chuyển đến nên muốn nộp đăng ký chuyển đến."],
    ["住所変更をしたいです。", "Tôi muốn đổi địa chỉ."],
    ["住民票を一通ください。", "Cho tôi một bản giấy chứng nhận cư trú."],
    ["国民健康保険に入りたいんですが。", "Tôi muốn tham gia bảo hiểm y tế quốc dân."],
    ["マイナンバーカードを申請したいです。", "Tôi muốn đăng ký thẻ My Number."],
    ["書き方がわからないので、教えていただけますか。", "Tôi không biết cách điền, chỉ giúp tôi được không?"],
    ["やさしい日本語で話していただけますか。", "Anh/chị nói bằng tiếng Nhật đơn giản giúp tôi được không?"],
    ["何を持ってくればいいですか。", "Tôi cần mang theo những gì?"]
  ],
  words: [["窓口", "まどぐち", "quầy giao dịch"], ["手続き", "てつづき", "thủ tục"], ["転入届", "てんにゅうとどけ", "đăng ký chuyển đến"], ["転出届", "てんしゅつとどけ", "đăng ký chuyển đi"], ["住民票", "じゅうみんひょう", "giấy chứng nhận cư trú"], ["在留カード", "ざいりゅうカード", "thẻ cư trú"], ["国民健康保険", "こくみんけんこうほけん", "bảo hiểm y tế quốc dân"], ["年金", "ねんきん", "lương hưu"], ["印鑑", "いんかん", "con dấu"], ["本人確認書類", "ほんにんかくにんしょるい", "giấy tờ tùy thân"], ["記入", "きにゅう", "điền (vào giấy)"]],
  dialogs: [
    { t: "Đăng ký chuyển đến", roles: { 女: "Nhân viên", 男: "Bạn" }, me: "男", lines: [
      ["女", "本日はどのようなご用件ですか。"],
      ["男", "先週引っ越してきたので、転入届を出したいんですが。"],
      ["女", "かしこまりました。前の住所でもらった転出証明書と、在留カードはお持ちですか。"],
      ["男", "はい、これです。"],
      ["女", "ありがとうございます。では、こちらの用紙に新しい住所とお名前をご記入ください。"],
      ["男", "すみません、ここは何を書けばいいですか。"],
      ["女", "そこは世帯主のお名前です。お一人暮らしでしたら、ご自分のお名前を書いてください。"],
      ["男", "わかりました。"],
      ["女", "書き終わったら、番号札を取って、お呼びするまでお待ちください。"]],
      vi: ["Hôm nay anh đến có việc gì ạ?", "Tuần trước tôi chuyển đến nên muốn nộp đăng ký chuyển đến.", "Vâng. Anh có mang giấy chứng nhận chuyển đi (nhận ở chỗ cũ) và thẻ cư trú không ạ?", "Có, đây ạ.", "Cảm ơn anh. Vậy anh điền địa chỉ mới và họ tên vào tờ này.", "Xin lỗi, chỗ này phải viết gì ạ?", "Đó là tên chủ hộ. Nếu anh sống một mình thì viết tên của anh.", "Tôi hiểu rồi.", "Điền xong anh lấy số thứ tự và chờ đến khi được gọi nhé."] },
    { t: "Hỏi về bảo hiểm", roles: { 男: "Nhân viên", 女: "Bạn" }, me: "女", lines: [
      ["女", "すみません、国民健康保険に入りたいんですが、何が必要ですか。"],
      ["男", "在留カードとマイナンバーがわかるものをお持ちください。"],
      ["女", "保険料はいつ払いますか。"],
      ["男", "来月、納付書が届きますので、銀行かコンビニで払ってください。"],
      ["女", "保険証はいつもらえますか。"],
      ["男", "今は、マイナンバーカードを保険証として使っていただく形になります。詳しくはこちらのパンフレットをご覧ください。"],
      ["女", "わかりました。ありがとうございます。"]],
      vi: ["Xin lỗi, tôi muốn tham gia bảo hiểm y tế quốc dân, cần những gì ạ?", "Chị mang thẻ cư trú và giấy tờ có số My Number.", "Phí bảo hiểm thì khi nào trả ạ?", "Tháng sau sẽ có phiếu nộp tiền gửi đến, chị trả ở ngân hàng hoặc konbini.", "Khi nào tôi nhận được thẻ bảo hiểm?", "Hiện nay dùng thẻ My Number làm thẻ bảo hiểm. Chi tiết chị xem tờ hướng dẫn này nhé.", "Tôi hiểu rồi. Cảm ơn anh."] }
  ],
  quiz: [
    { lines: [["女", "住民票を取りたいんですが。"], ["男", "では、この用紙に記入して、本人確認書類と一緒に二番の窓口に出してください。手数料は三百円です。"]], q: "女の人はまず何をしますか。", c: ["用紙に記入する", "三百円を払う", "二番の窓口に並ぶ", "番号札を取る"], a: 0, ex: "Trình tự: điền giấy → nộp kèm giấy tờ tùy thân ở quầy 2 → phí 300 yên." },
    { lines: [["男", "引っ越したら、何日以内に転入届を出さなければなりませんか。"], ["女", "引っ越した日から十四日以内です。"]], q: "転入届はいつまでに出しますか。", c: ["引っ越してから十四日以内", "引っ越しをする一週間前まで", "引っ越してから一か月以内", "期限はなく、いつ出してもいい"], a: 0, ex: "Luật: phải nộp trong vòng 14 ngày kể từ ngày chuyển đến." },
    { lines: [["女", "マイナンバーカードはいつ受け取れますか。"], ["男", "一か月ぐらいで、ご自宅に案内のはがきが届きます。そのはがきを持って、こちらに取りに来てください。"]], q: "女の人はカードをどうやって受け取りますか。", c: ["はがきを持って市役所に取りに行く", "一か月後に自宅に郵送で届く", "はがきを持ってコンビニで受け取る", "今日この窓口ですぐに受け取る"], a: 0, ex: "Bưu thiếp thông báo gửi về nhà → mang bưu thiếp đến tòa thị chính nhận thẻ." }
  ] },

/* ---------------- 7. 郵便・宅配・銀行 ---------------- */
{ id: "post", icon: "📮", title: "Bưu điện, giao hàng & ngân hàng", jp: "郵便局・宅配便・銀行", desc: "Gửi đồ về nước, giao lại hàng vắng nhà, mở tài khoản, chuyển tiền.",
  hear: [
    ["中身は何ですか。", "Bên trong là gì ạ?"],
    ["航空便と船便、どちらにしますか。", "Gửi đường hàng không hay đường biển ạ?"],
    ["こちらの伝票にご記入ください。", "Xin điền vào phiếu gửi này."],
    ["不在票が入っていました。", "(Bạn đọc) Có phiếu báo vắng nhà trong hộp thư."],
    ["ご都合のいい時間帯はありますか。", "Quý khách tiện khung giờ nào ạ?"],
    ["ご本人様確認のできるものはお持ちですか。", "Quý khách có giấy tờ xác minh danh tính không ạ?"],
    ["暗証番号を入力してください。", "Xin nhập mã PIN."]
  ],
  say: [
    ["これをベトナムに送りたいんですが。", "Tôi muốn gửi cái này về Việt Nam."],
    ["いちばん安い方法でお願いします。", "Cho tôi cách rẻ nhất."],
    ["何日ぐらいかかりますか。", "Mất khoảng bao nhiêu ngày?"],
    ["再配達をお願いしたいんですが。", "Tôi muốn nhờ giao lại hàng."],
    ["明日の夜七時から九時にお願いします。", "Cho tôi khung 7–9 giờ tối mai."],
    ["口座を作りたいんですが。", "Tôi muốn mở tài khoản."],
    ["海外に送金したいです。", "Tôi muốn chuyển tiền ra nước ngoài."],
    ["カードが出てこないんですが。", "Thẻ không chui ra (máy ATM)…"]
  ],
  words: [["小包", "こづつみ", "bưu kiện"], ["航空便", "こうくうびん", "đường hàng không"], ["船便", "ふなびん", "đường biển"], ["伝票", "でんぴょう", "phiếu gửi"], ["不在票", "ふざいひょう", "phiếu báo vắng nhà"], ["再配達", "さいはいたつ", "giao lại"], ["着払い", "ちゃくばらい", "người nhận trả tiền"], ["口座", "こうざ", "tài khoản"], ["通帳", "つうちょう", "sổ ngân hàng"], ["振込", "ふりこみ", "chuyển khoản"], ["暗証番号", "あんしょうばんごう", "mã PIN"]],
  dialogs: [
    { t: "Gửi đồ về Việt Nam", roles: { 男: "Bạn", 女: "Nhân viên bưu điện" }, me: "男", lines: [
      ["男", "すみません、これをベトナムに送りたいんですが。"],
      ["女", "はい。中身は何ですか。"],
      ["男", "服とお菓子です。"],
      ["女", "航空便ですと一週間ぐらい、船便ですと一か月から二か月ぐらいかかります。"],
      ["男", "料金はどのくらい違いますか。"],
      ["女", "この重さですと、航空便が六千円、船便が三千円ぐらいですね。"],
      ["男", "じゃ、船便でお願いします。"],
      ["女", "かしこまりました。では、こちらの伝票にご記入ください。"]],
      vi: ["Xin lỗi, tôi muốn gửi cái này về Việt Nam.", "Vâng. Bên trong là gì ạ?", "Quần áo và bánh kẹo.", "Đường hàng không mất khoảng 1 tuần, đường biển khoảng 1–2 tháng.", "Giá chênh lệch bao nhiêu ạ?", "Với cân nặng này, hàng không khoảng 6.000 yên, đường biển khoảng 3.000 yên.", "Vậy cho tôi gửi đường biển.", "Vâng ạ. Xin anh điền vào phiếu gửi này."] },
    { t: "Gọi điện nhờ giao lại", roles: { 女: "Bạn", 男: "Nhân viên giao hàng" }, me: "女", lines: [
      ["女", "もしもし、不在票が入っていたので、再配達をお願いしたいんですが。"],
      ["男", "ありがとうございます。不在票の番号をお願いします。"],
      ["女", "1234-5678-90です。"],
      ["男", "確認しました。ご都合のいい日にちと時間帯はありますか。"],
      ["女", "明日の夜、七時から九時の間でお願いします。"],
      ["男", "承知しました。明日の十九時から二十一時にお届けします。"]],
      vi: ["A lô, có phiếu báo vắng nhà nên tôi muốn nhờ giao lại.", "Cảm ơn chị. Xin cho biết số trên phiếu.", "1234-5678-90.", "Đã xác nhận. Chị tiện ngày và khung giờ nào ạ?", "Tối mai, trong khoảng 7 đến 9 giờ.", "Vâng. Chúng tôi sẽ giao từ 19 đến 21 giờ ngày mai."] }
  ],
  quiz: [
    { lines: [["女", "この荷物、いつ届きますか。"], ["男", "速達ですと明日、普通ですと明後日になります。"], ["女", "じゃ、普通でいいです。"]], q: "荷物はいつ届きますか。", c: ["明後日", "明日", "今日", "一週間後"], a: 0, ex: "普通（thường）→ 明後日 (ngày kia). 速達 = chuyển phát nhanh." },
    { lines: [["男", "口座を作りたいんですが。"], ["女", "在留カードと、印鑑はお持ちですか。"], ["男", "印鑑は持っていないんですが……。"], ["女", "サインでも大丈夫ですよ。"]], q: "男の人は口座を作るとき、どうしますか。", c: ["印鑑のかわりにサインをする", "近くの店で印鑑を買ってくる", "今日は口座を作ることができない", "在留カードのかわりにパスポートを見せる"], a: 0, ex: "サインでも大丈夫 = ký tên thay con dấu cũng được." },
    { lines: [["アナ", "お客様が不在のため、お荷物を持ち帰りました。保管期間は七日間です。期間を過ぎますと、差出人に返送されます。"]], q: "七日を過ぎると、荷物はどうなりますか。", c: ["送った人に戻される", "捨てられる", "郵便局で売られる", "もう一度配達される"], a: 0, ex: "差出人に返送 = gửi trả lại người gửi." }
  ] },

/* ---------------- 8. 病院 ---------------- */
{ id: "byoin", icon: "🏥", title: "Bệnh viện & phòng khám", jp: "病院・クリニック", desc: "Tiếp tân, điền phiếu khám, nói triệu chứng, hiểu lời dặn của bác sĩ.",
  hear: [
    ["保険証かマイナンバーカードをお願いします。", "Xin cho xem thẻ bảo hiểm hoặc thẻ My Number."],
    ["初診ですか。", "Đây là lần khám đầu tiên phải không?"],
    ["こちらの問診票にご記入ください。", "Xin điền vào phiếu hỏi bệnh này."],
    ["今日はどうされましたか。", "Hôm nay anh/chị bị làm sao?"],
    ["いつからですか。", "Bị từ khi nào?"],
    ["熱はありますか。", "Có sốt không?"],
    ["アレルギーはありますか。", "Có dị ứng gì không?"],
    ["お薬を三日分出しておきますね。", "Tôi kê thuốc cho 3 ngày nhé."],
    ["お大事に。", "Chúc mau khỏe (câu chào khi ra về)."]
  ],
  say: [
    ["予約していないんですが、診てもらえますか。", "Tôi không đặt lịch, có khám được không?"],
    ["昨日から熱があります。", "Tôi bị sốt từ hôm qua."],
    ["喉が痛くて、咳が出ます。", "Tôi đau họng và bị ho."],
    ["お腹が痛いです。", "Tôi đau bụng."],
    ["頭がずきずきします。", "Đầu tôi đau nhói từng cơn."],
    ["吐き気がします。", "Tôi buồn nôn."],
    ["薬のアレルギーはありません。", "Tôi không dị ứng thuốc."],
    ["妊娠しています。", "Tôi đang mang thai."],
    ["診断書をもらえますか。", "Cho tôi xin giấy chẩn đoán (nộp công ty/trường) được không?"]
  ],
  words: [["受付", "うけつけ", "quầy tiếp tân"], ["保険証", "ほけんしょう", "thẻ bảo hiểm"], ["初診", "しょしん", "khám lần đầu"], ["問診票", "もんしんひょう", "phiếu hỏi bệnh"], ["症状", "しょうじょう", "triệu chứng"], ["熱", "ねつ", "sốt"], ["咳", "せき", "ho"], ["鼻水", "はなみず", "sổ mũi"], ["下痢", "げり", "tiêu chảy"], ["処方箋", "しょほうせん", "đơn thuốc"], ["診断書", "しんだんしょ", "giấy chẩn đoán"], ["内科", "ないか", "khoa nội"], ["歯医者", "はいしゃ", "nha sĩ"]],
  dialogs: [
    { t: "Ở quầy tiếp tân", roles: { 女: "Tiếp tân", 男: "Bạn" }, me: "男", lines: [
      ["女", "こんにちは。初診ですか。"],
      ["男", "はい、初めてです。予約していないんですが、大丈夫ですか。"],
      ["女", "はい、大丈夫です。保険証かマイナンバーカードをお願いします。"],
      ["男", "これです。"],
      ["女", "ありがとうございます。では、こちらの問診票にご記入ください。書けないところは空けておいて大丈夫ですよ。"],
      ["男", "わかりました。"]],
      vi: ["Xin chào. Anh khám lần đầu phải không ạ?", "Vâng, lần đầu. Tôi không đặt lịch, có được không ạ?", "Vâng, được ạ. Xin cho xem thẻ bảo hiểm hoặc thẻ My Number.", "Đây ạ.", "Cảm ơn anh. Vậy anh điền vào phiếu hỏi bệnh này. Chỗ nào không viết được thì để trống cũng được ạ.", "Tôi hiểu rồi."] },
    { t: "Khám với bác sĩ", roles: { 男: "Bác sĩ", 女: "Bạn" }, me: "女", lines: [
      ["男", "今日はどうされましたか。"],
      ["女", "おとといから喉が痛くて、昨日の夜から熱が出ました。"],
      ["男", "熱は何度ありましたか。"],
      ["女", "三十八度五分です。"],
      ["男", "そうですか。じゃ、喉を見ますね。口を大きく開けてください。……少し赤いですね。風邪だと思います。"],
      ["女", "仕事は休んだほうがいいですか。"],
      ["男", "熱が下がるまでは休んでください。お薬を三日分出しておきます。食後に飲んでくださいね。"],
      ["女", "わかりました。ありがとうございました。"],
      ["男", "お大事に。"]],
      vi: ["Hôm nay chị bị làm sao?", "Từ hôm kia tôi đau họng, từ tối qua thì bị sốt.", "Sốt bao nhiêu độ?", "38 độ 5.", "Vậy à. Để tôi xem họng. Chị há miệng to ra. … Hơi đỏ nhỉ. Tôi nghĩ là cảm.", "Tôi có nên nghỉ làm không ạ?", "Chị nghỉ cho đến khi hạ sốt. Tôi kê thuốc 3 ngày. Uống sau bữa ăn nhé.", "Tôi hiểu rồi. Cảm ơn bác sĩ.", "Chúc chị mau khỏe."] }
  ],
  quiz: [
    { lines: [["男", "どうされましたか。"], ["女", "昨日の夜から、お腹が痛くて、下痢が続いています。熱はありません。"]], q: "女の人の症状に合っているのはどれですか。", c: ["お腹が痛くて下痢をしている", "熱があって咳が出る", "頭が痛くて吐き気がする", "喉が痛くて鼻水が出る"], a: 0, ex: "お腹が痛い + 下痢 (tiêu chảy), 熱はありません (không sốt)." },
    { lines: [["女", "このお薬は、一日三回、食後に飲んでください。こちらは痛いときだけ飲んでください。"], ["男", "痛くなければ飲まなくていいんですね。"], ["女", "はい、そうです。"]], q: "「痛いときだけ」の薬はいつ飲みますか。", c: ["痛いときだけ", "一日三回、食後", "寝る前", "毎朝"], a: 0, ex: "Thuốc thứ hai chỉ uống khi đau (頓服). Thuốc thứ nhất mới là 3 lần/ngày sau ăn." },
    { lines: [["男", "では、来週もう一度来てください。予約は受付でお願いします。"], ["女", "はい。診断書もいただけますか。会社に出すので。"], ["男", "わかりました。受付でお渡ししますね。"]], q: "女の人は受付で何をしますか。", c: ["予約をして、診断書をもらう", "薬をもらって、お金を払うだけ", "保険証を出して、問診票を書く", "診断書を会社に送ってもらう"], a: 0, ex: "Ở quầy: đặt lịch tuần sau + nhận giấy chẩn đoán (診断書)." }
  ] }
]
};
