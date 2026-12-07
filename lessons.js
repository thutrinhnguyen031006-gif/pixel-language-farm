/* Each card contains [English, Korean, Vietnamese]. */
const lessons = {
  'Từ vựng thông thường': [
    ['Harvest','수확','Vụ thu hoạch'],
    ['Villager','마을 주민','Dân làng'],
    ['Cultivate','재배하다','Canh tác'],
    ['Agriculture','농업','Nông nghiệp'],
    ['Canal','운하','Kênh đào'],
    ['Cattle','소','Gia súc họ bò'],
    ['Fragile','깨지기 쉬운','Dễ vỡ'],
    ['Spill','쏟다','Làm đổ'],
    ['Appetite','식욕','Cảm giác thèm ăn'],
    ['Stall','노점','Quầy hàng'],
    ['Flavor','풍미','Hương vị'],
    ['Organic','유기농','Hữu cơ'],
    ['Herb','허브','Rau thơm'],
    ['Spice','향신료','Gia vị'],
    ['Wheat','밀','Lúa mì'],
    ['Handful','한 줌','Một nắm'],
    ['Chop','잘게 썰다','Cắt nhỏ'],
    ['Stir','젓다','Khuấy'],
    ['Soak','담가 두다','Ngâm'],
    ['Grind','갈다','Xay, nghiền']
  ],
  'Giao tiếp': [
    ['How much is this?','이거 얼마예요?','Cái này bao nhiêu tiền?'],
    ['I’d like two, please.','두 개 주세요.','Cho tôi hai cái nhé.'],
    ['Can I pay by card?','카드로 결제할 수 있어요?','Tôi có thể trả bằng thẻ không?'],
    ['See you tomorrow!','내일 봐요!','Hẹn gặp ngày mai!'],
    ['How’s it going?','잘 지내세요?','Dạo này bạn thế nào?'],
    ['I’m doing well.','잘 지내요.','Tôi vẫn khỏe.'],
    ['Can you do me a favor?','부탁 하나 해도 될까요?','Tôi nhờ bạn một việc được không?'],
    ['Of course!','물론이죠!','Tất nhiên rồi!'],
    ['What time are you free?','몇 시에 시간 괜찮으세요?','Mấy giờ bạn rảnh?'],
    ['I’m almost there.','거의 다 왔어요.','Tôi sắp tới rồi.'],
    ['I’ll be right back.','금방 돌아올게요.','Tôi sẽ quay lại ngay.'],
    ['Anything else?','더 필요한 거 있으세요?','Bạn cần thêm gì không?'],
    ['Sorry, it’s out of stock.','죄송하지만 품절이에요.','Xin lỗi, món đó hết hàng rồi.'],
    ['Would you like a glass of water?','물 한 잔 드릴까요?','Bạn muốn uống một ly nước không?'],
    ['Excuse me, what did you say?','죄송하지만 뭐라고 하셨어요?','Xin lỗi, bạn vừa nói gì ạ?'],
    ['I’m lost.','길을 잃었어요.','Tôi bị lạc đường rồi.'],
    ['It’s over there.','저쪽에 있어요.','Ở đằng kia.'],
    ['What do you think?','어떻게 생각하세요?','Bạn nghĩ sao?'],
    ['Good idea!','좋은 생각이에요!','Ý hay đấy!'],
    ['Take care.','잘 지내세요.','Giữ gìn sức khỏe nhé.']
  ],
  'Marketing': [
    ['Target audience','목표 고객층','Đối tượng mục tiêu'],
    ['Brand awareness','브랜드 인지도','Mức độ nhận biết thương hiệu'],
    ['Advertising campaign','광고 캠페인','Chiến dịch quảng cáo'],
    ['Conversion rate','전환율','Tỷ lệ chuyển đổi'],
    ['Market research','시장 조사','Nghiên cứu thị trường'],
    ['Customer segment','고객 세그먼트','Phân khúc khách hàng'],
    ['Brand positioning','브랜드 포지셔닝','Định vị thương hiệu'],
    ['Value proposition','가치 제안','Tuyên bố giá trị dành cho khách hàng'],
    ['Product launch','제품 출시','Ra mắt sản phẩm'],
    ['Sales promotion','판매 촉진','Xúc tiến bán hàng'],
    ['Discount','할인','Giảm giá'],
    ['Advertising budget','광고 예산','Ngân sách quảng cáo'],
    ['Social media','소셜 미디어','Mạng xã hội'],
    ['Landing page','랜딩 페이지','Trang đích'],
    ['Call to action','행동 유도 문구','Lời kêu gọi hành động'],
    ['Reach','도달 수','Số người tiếp cận'],
    ['Impressions','노출 수','Số lượt hiển thị'],
    ['Click-through rate','클릭률','Tỷ lệ nhấp'],
    ['Customer retention','고객 유지','Giữ chân khách hàng'],
    ['A/B testing','A/B 테스트','Thử nghiệm A/B']
  ],
  'Kế toán – Kiểm toán': [
    ['Sales revenue','매출액','Doanh thu bán hàng'],
    ['Invoice','송장','Hóa đơn'],
    ['Accounts receivable','매출채권','Khoản phải thu khách hàng'],
    ['Audit evidence','감사 증거','Bằng chứng kiểm toán'],
    ['Expense','비용','Chi phí'],
    ['Assets','자산','Tài sản'],
    ['Liabilities','부채','Nợ phải trả'],
    ['Owner’s equity','자본','Vốn chủ sở hữu'],
    ['Gross profit','매출총이익','Lợi nhuận gộp'],
    ['Inventory','재고자산','Hàng tồn kho'],
    ['Accounts payable','매입채무','Khoản phải trả người bán'],
    ['Cash flow','현금흐름','Dòng tiền'],
    ['Financial statements','재무제표','Báo cáo tài chính'],
    ['Income statement','손익계산서','Báo cáo kết quả kinh doanh'],
    ['Statement of cash flows','현금흐름표','Báo cáo lưu chuyển tiền tệ'],
    ['General ledger','총계정원장','Sổ cái'],
    ['Trial balance','시산표','Bảng cân đối thử'],
    ['Depreciation','감가상각','Khấu hao'],
    ['Bank reconciliation','은행계정 조정','Đối chiếu số liệu ngân hàng'],
    ['Internal control','내부통제','Kiểm soát nội bộ'],
    ['Internal audit','내부감사','Kiểm toán nội bộ'],
    ['Audit trail','감사 추적 기록','Dấu vết kiểm toán'],
    ['Audit risk','감사위험','Rủi ro kiểm toán'],
    ['Audit report','감사보고서','Báo cáo kiểm toán']
  ]
};
const lessonSources = {
  'Từ vựng thông thường':'Chọn lọc từ PDF «2000 từ vựng tiếng Anh B2», các chủ đề tai nạn, làng quê và nấu ăn.',
  'Giao tiếp':'Chọn lọc và biên tập từ PDF «600 Câu Giao Tiếp Tiếng Anh Thông Dụng» và các câu có sẵn trong game.',
  'Marketing':'Bộ thuật ngữ bổ sung cho game.',
  'Kế toán – Kiểm toán':'Chọn lọc từ PDF «Từ vựng tiếng Anh KTT1 cho Tài chính và Kế toán».'
};

/* Each scenario contains a Vietnamese prompt and indices into the topic's card list.
   The first index is correct. In the game, the choices are shuffled. */
const scenarios = {
  'Giao tiếp': [
    ['Chị Nhi bày cà rốt ra sạp. Bạn muốn hỏi giá một củ.',0,7,9,17],
    ['Bạn mua hai củ cà rốt. Bạn nói gì với chị Nhi?',1,2,11,15],
    ['Bạn đã gọi món và muốn hỏi có thể thanh toán bằng thẻ không.',2,8,14,16],
    ['Chị Nhi nhắn hỏi bạn đã đến chợ chưa. Bạn đang gần tới nơi.',9,3,11,15],
    ['Bạn đang chỉ đường cho một khách. Quầy họ tìm nằm ở đằng kia.',16,0,10,14],
    ['Anh Tín vừa nói gì đó nhưng bạn nghe chưa rõ. Hỏi lại một cách lịch sự.',14,6,8,18],
    ['Chị Nhi hỏi bạn có thể giúp bưng giỏ không. Bạn vui vẻ đồng ý.',7,2,12,17],
    ['Quầy vừa bán hết cà rốt, nhưng khách vẫn hỏi mua. Bạn trả lời thế nào?',12,1,9,13]
  ],
  'Marketing': [
    ['Chị Nhi muốn xác định nhóm người mà tấm áp phích của quầy nên nói tới. Chọn thuật ngữ phù hợp.',0,1,11,18],
    ['Nút đặt hàng trên trang của quầy nhận được 12 lượt nhấp sau 200 lượt hiển thị. Tỷ lệ 12 ÷ 200 gọi là gì?',17,3,15,16],
    ['Chị Nhi thử hai phiên bản tiêu đề để xem bản nào giúp nhiều khách đặt hàng hơn. Đây là phương pháp gì?',19,4,6,2],
    ['Tấm áp phích có dòng “Đặt giỏ rau ngay!”. Thuật ngữ nào chỉ dòng chữ này?',14,13,9,10],
    ['Trang của quầy có 100 người truy cập và 8 người đặt hàng. Chỉ số 8 ÷ 100 gọi là gì?',3,17,15,16]
  ],
  'Kế toán – Kiểm toán': [
    ['Một nhà hàng đã nhận rau của quầy nhưng sẽ trả tiền vào cuối tháng. Quầy theo dõi số tiền khách còn nợ bằng mục nào?',2,10,9,11],
    ['Anh Tín so sánh sổ tiền gửi với sao kê để tìm các khoản chênh lệch. Đây là việc gì?',18,17,20,23],
    ['Kiểm toán viên dùng hóa đơn và phiếu giao hàng để kiểm tra doanh thu đã ghi nhận. Các chứng từ đó đóng vai trò gì?',3,19,21,22],
    ['Doanh thu bán hàng của quầy là 70 xu, giá vốn là 40 xu. Khoản 30 xu chênh lệch gọi là gì?',8,0,4,11],
    ['Quầy yêu cầu một người nhận tiền và người khác kiểm lại sổ bán hàng. Việc phân công này là một phần của gì?',19,20,21,23]
  ]
};
