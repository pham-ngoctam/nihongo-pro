/* Ngữ pháp bổ sung — các mẫu có trong giáo trình sơ cấp (Minna no Nihongo 初級Ⅰ・Ⅱ) mà trang chưa có.
   Định dạng: [mẫu, nghĩa, cách chia, ghi chú, [[ví dụ, dịch], ...]] — giải thích và ví dụ do Nihongo Pro tự biên soạn. */
(function () {
const ADD = {
N5: [
["この／その／あの N","N này / N đó / N kia","この・その・あの ＋ danh từ","Luôn đi kèm danh từ (khác với これ／それ／あれ đứng một mình).",[["この本はわたしのです。","Quyển sách này là của tôi."],["あの人はだれですか。","Người kia là ai vậy?"]]],
["そうです／そうじゃありません","Đúng vậy / Không phải vậy","はい、そうです；いいえ、そうじゃありません","Trả lời câu hỏi danh từ「N ですか」mà không lặp lại danh từ.",[["それはカメラですか。―はい、そうです。","Đó là máy ảnh à? – Vâng, đúng vậy."],["田中さんは先生ですか。―いいえ、そうじゃありません。","Anh Tanaka là giáo viên à? – Không, không phải."]]],
["～か、～か（câu hỏi lựa chọn）","… hay …?","Câu 1 ＋ か、câu 2 ＋ か","Hỏi để người nghe chọn một trong hai; trả lời bằng chính lựa chọn, không dùng はい／いいえ.",[["これはボールペンですか、シャープペンシルですか。","Đây là bút bi hay bút chì kim?"],["コーヒーを飲みますか、お茶を飲みますか。","Bạn uống cà phê hay uống trà?"]]],
["今 ～時～分です","Bây giờ là … giờ … phút","今 ＋ số ＋ 時 ＋ số ＋ 分 ＋ です","Hỏi giờ: 今 何時ですか。分 đọc ふん hoặc ぷん tùy số (1, 3, 4, 6, 8, 10 → ぷん).",[["今 ７時１０分です。","Bây giờ là 7 giờ 10 phút."],["ニューヨークは今 何時ですか。","Ở New York bây giờ là mấy giờ?"]]],
["「từ」は ～語で 何ですか","… tiếng … nói là gì?","「từ」は ＋ tên ngôn ngữ ＋ 語で 何ですか","Hỏi cách nói một từ bằng ngôn ngữ khác.",[["「ありがとう」は英語で何ですか。","“Arigatō” tiếng Anh là gì?"],["「さようなら」はベトナム語で何ですか。","“Sayōnara” tiếng Việt nói thế nào?"]]],
["趣味は ～ことです","Sở thích của tôi là …","趣味は ＋ N／V（từ điển）＋ こと ＋ です","Dùng V＋こと để biến động từ thành danh từ.",[["わたしの趣味は写真を撮ることです。","Sở thích của tôi là chụp ảnh."],["趣味は音楽です。","Sở thích của tôi là âm nhạc."]]],
["なかなか ～ない","Mãi mà không …, khó mà …","なかなか ＋ V（thể phủ định）","Diễn tả việc không diễn ra như mong đợi dù đã cố.",[["日本ではなかなか馬を見ることができません。","Ở Nhật khó mà thấy được ngựa."],["バスがなかなか来ません。","Xe buýt mãi mà không tới."]]],
["どうやって ～","Làm thế nào để …, bằng cách nào","どうやって ＋ V","Hỏi cách thức, phương tiện.",[["大学までどうやって行きますか。","Bạn đến trường đại học bằng cách nào?"],["この漢字はどうやって読みますか。","Chữ Hán này đọc thế nào?"]]],
["とても／あまり","Rất / Không … lắm","とても ＋ khẳng định；あまり ＋ phủ định","とても đi với câu khẳng định, あまり đi với câu phủ định.",[["このりんごはとても甘いです。","Quả táo này rất ngọt."],["今日はあまり寒くないです。","Hôm nay không lạnh lắm."]]]
],
N4: [
["見えます／聞こえます","Nhìn thấy / Nghe thấy (tự nhiên)","N が 見えます／聞こえます","Thấy hoặc nghe một cách tự nhiên, không chủ ý (khác 見られます／聞けます là có khả năng).",[["窓から海が見えます。","Từ cửa sổ có thể nhìn thấy biển."],["隣の部屋からピアノの音が聞こえます。","Nghe thấy tiếng đàn piano từ phòng bên."]]],
["N が できます（hoàn thành, xuất hiện）","… được xây xong / hình thành / mở ra","N が できます／できました","Diễn tả cái gì đó mới được làm xong hoặc mới xuất hiện.",[["駅の前に大きいスーパーができました。","Trước nhà ga đã mở một siêu thị lớn."],["写真はいつできますか。","Bao giờ ảnh in xong?"]]],
["それで／それに","Vì thế / Thêm nữa","Câu 1。それで、câu 2 ／ Câu 1。それに、câu 2","それで nối kết quả; それに thêm một lý do, ý cùng chiều.",[["雨が降りました。それで、試合は中止になりました。","Trời mưa. Vì thế trận đấu bị hủy."],["この店は安いです。それに、おいしいです。","Quán này rẻ. Thêm nữa lại ngon."]]],
["～という 意味です","… có nghĩa là …","X は Y という 意味です","Giải thích nghĩa của chữ, biển báo, từ.",[["「止まれ」は止まりなさいという意味です。","“Tomare” có nghĩa là hãy dừng lại."],["このマークはどういう意味ですか。","Ký hiệu này có nghĩa là gì?"]]],
["～と 書いて あります","Có ghi là …","「câu」／thể thông thường ＋ と 書いて あります","Thông tin được viết sẵn trên giấy, biển báo.",[["あそこに「禁煙」と書いてあります。","Ở đằng kia có ghi “Cấm hút thuốc”."],["説明書に何と書いてありますか。","Trong sách hướng dẫn ghi gì vậy?"]]],
["～と 言って いました","(Ai đó) đã nói là … (truyền lời)","N は ＋ thể thông thường ＋ と 言って いました","Truyền đạt lại lời người khác đã nói.",[["田中さんはあした休むと言っていました。","Anh Tanaka nói là mai sẽ nghỉ."],["先生は試験は難しくないと言っていました。","Thầy nói là bài thi không khó."]]],
["～と 伝えて いただけませんか","Nhờ anh/chị nhắn lại là … được không ạ","「lời nhắn」／thể thông thường ＋ と 伝えて いただけませんか","Nhờ người khác chuyển lời một cách lịch sự.",[["会議は３時からだと伝えていただけませんか。","Anh nhắn giúp là cuộc họp bắt đầu từ 3 giờ được không ạ?"],["あとで電話すると伝えてください。","Hãy nhắn là lát nữa tôi sẽ gọi."]]],
["Từ để hỏi ＋ V たら いいですか","Nên … thế nào thì được?","どう／どこで／何を… ＋ V た ＋ ら いいですか","Xin lời khuyên, chỉ dẫn.",[["切符はどこで買ったらいいですか。","Mua vé ở đâu thì được ạ?"],["だれに相談したらいいですか。","Tôi nên hỏi ý kiến ai thì được?"]]],
["Từ để hỏi ＋ V ば いいですか","Phải … thế nào thì được?","どう／どこ… ＋ V（thể ば）＋ いいですか","Giống ～たらいいですか, hỏi cách làm cho đúng.",[["このボタンをどう押せばいいですか。","Phải bấm nút này thế nào thì được?"],["何時に行けばいいですか。","Mấy giờ đi thì được?"]]],
["～て／～なくて（nguyên nhân cảm xúc）","Vì … nên (vui, buồn, lo…)","V て／V なくて／Aくて／Aで ＋ cảm xúc, trạng thái","Vế sau là cảm xúc hoặc trạng thái không chủ ý, không dùng mệnh lệnh, rủ rê.",[["ニュースを聞いて、びっくりしました。","Nghe tin tức mà tôi giật mình."],["家族に会えなくて、寂しいです。","Không gặp được gia đình nên tôi buồn."]]],
["N で（nguyên nhân）","Vì …, do …","N（sự kiện, thiên tai）＋ で ＋ kết quả","Nguyên nhân là danh từ: 地震、事故、病気、雨…",[["台風で電車が止まりました。","Vì bão nên tàu điện ngừng chạy."],["風邪で学校を休みました。","Tôi nghỉ học vì bị cảm."]]],
["～でしょうか","… phải không ạ? (hỏi lịch sự)","Thể thông thường（N／Aな bỏ だ）＋ でしょうか","Hỏi mềm, lịch sự hơn ～ですか.",[["すみません、駅はこちらでしょうか。","Xin lỗi, nhà ga ở phía này phải không ạ?"],["この服はどうでしょうか。","Bộ đồ này thì thế nào ạ?"]]],
["くださいます／いただきます／やります","(Người trên) cho / (tôi) nhận từ người trên / cho (người dưới, con vật)","N（người trên）が くださいます；N に いただきます；N に やります","Dạng kính ngữ của くれます／もらいます và dạng dùng với người dưới của あげます.",[["先生が本をくださいました。","Thầy đã tặng tôi quyển sách."],["毎朝、犬にえさをやります。","Mỗi sáng tôi cho chó ăn."]]],
["～て くださいます／～て いただきます／～て やります","(Người trên) làm cho tôi / Tôi được (người trên) làm cho / Làm cho (người dưới)","V て ＋ くださいます／いただきます／やります","Kính ngữ của ～てくれます／～てもらいます; ～てやります dùng với con cái, con vật.",[["部長が駅まで送ってくださいました。","Trưởng phòng đã đưa tôi ra tận ga."],["先生に作文を直していただきました。","Tôi được thầy sửa bài văn cho."]]],
["～て きます（đi rồi về）","Đi … rồi về","V て ＋ きます；N（nơi chốn）へ 行って きます","Đi làm một việc rồi quay lại chỗ cũ.",[["ちょっとたばこを買ってきます。","Tôi đi mua thuốc lá một chút rồi về."],["郵便局へ行ってきます。","Tôi đi bưu điện một lát."]]],
["N によって（bị động）","(Được) … bởi …","N（tác giả, người phát minh）＋ によって ＋ thể bị động","Nêu người tạo ra tác phẩm, phát minh, công trình.",[["この小説は有名な作家によって書かれました。","Cuốn tiểu thuyết này được viết bởi một nhà văn nổi tiếng."],["電話はベルによって発明されました。","Điện thoại được phát minh bởi Bell."]]],
["N から／N で 造られます","Được làm từ …","N（nguyên liệu）＋ から（biến đổi）／で（nhìn thấy được）＋ 造られます","から khi nguyên liệu biến đổi hoàn toàn, で khi vẫn nhận ra nguyên liệu.",[["ビールは麦から造られます。","Bia được làm từ lúa mạch."],["この机は木で造られています。","Cái bàn này được làm bằng gỗ."]]],
["～おります（khiêm nhường của います）","(Tôi) đang …, có ở … (khiêm nhường)","N（mình）は ～に おります；V て おります","Dạng khiêm nhường của います, ～ています.",[["父は今 出かけております。","Bố tôi hiện đang ra ngoài."],["わたしは大阪に住んでおります。","Tôi đang sống ở Osaka."]]]
]
};
const G = window.NP_CONTENT.grammar;
Object.keys(ADD).forEach((lv) => { const have = new Set(G[lv].map((g) => g[0])); ADD[lv].forEach((g) => { if (!have.has(g[0])) G[lv].push(g); }); });
})();
