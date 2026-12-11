/* Lộ trình học từ cơ bản đến nâng cao.
   Bậc theo Khung tham chiếu chung châu Âu (CEFR) A1 → B2; tiếng Hàn đặt tương ứng TOPIK cấp 1 → 4.
   Mỗi bài có mục tiêu "làm được" (can-do) theo mô tả của CEFR, 8 thẻ [Anh, Hàn, Việt] và bài kiểm tra 8 câu.
   Bậc B2 dùng lại các bộ thẻ có sẵn (Marketing, Kế toán – Kiểm toán, từ vựng B2) theo chỉ số trong lessons.js. */
const pathStages=[
  {id:'A1',title:'A1 · Khởi đầu',topik:'TOPIK 1',goal:'Hiểu và dùng câu chào, giới thiệu bản thân, hỏi đáp thông tin cá nhân đơn giản.',units:[
    {id:'A1-1',title:'Chào hỏi & làm quen',can:'Chào, cảm ơn, xin lỗi và hỏi tên người khác.',cards:[
      ['Hello!','안녕하세요!','Xin chào!'],
      ['Nice to meet you.','만나서 반가워요.','Rất vui được gặp bạn.'],
      ['What is your name?','이름이 뭐예요?','Bạn tên là gì?'],
      ['I am from Vietnam.','저는 베트남에서 왔어요.','Tôi đến từ Việt Nam.'],
      ['Thank you.','감사합니다.','Cảm ơn.'],
      ['I am sorry.','죄송합니다.','Xin lỗi.'],
      ['Goodbye!','안녕히 가세요!','Tạm biệt!'],
      ['Yes / No','네 / 아니요','Vâng / Không']]},
    {id:'A1-2',title:'Số đếm & tiền',can:'Đếm đồ vật, hỏi và nói giá tiền ở chợ.',cards:[
      ['One','하나','Một'],['Two','둘','Hai'],['Three','셋','Ba'],['Five','다섯','Năm'],['Ten','열','Mười'],
      ['Coin','동전','Đồng xu'],['Price','가격','Giá tiền'],['How much is it?','얼마예요?','Cái này bao nhiêu tiền?']]},
    {id:'A1-3',title:'Gia đình & hàng xóm',can:'Nói về các thành viên gia đình và người quen trong làng.',cards:[
      ['Family','가족','Gia đình'],['Grandmother','할머니','Bà'],['Mother','어머니','Mẹ'],['Father','아버지','Bố'],
      ['Friend','친구','Bạn bè'],['House','집','Ngôi nhà'],['Cat','고양이','Con mèo'],['Neighbor','이웃','Hàng xóm']]},
    {id:'A1-4',title:'Đồ ăn ở chợ',can:'Gọi tên món ăn quen thuộc và nói mình đói, khát, thấy ngon.',cards:[
      ['Rice','쌀','Gạo'],['Bread','빵','Bánh mì'],['Water','물','Nước'],['Apple','사과','Quả táo'],
      ['Egg','달걀','Trứng'],['Milk','우유','Sữa'],['It is delicious.','맛있어요.','Ngon quá.'],['I am hungry.','배고파요.','Tôi đói.']]}
  ]},
  {id:'A2',title:'A2 · Sơ cấp',topik:'TOPIK 2',goal:'Giao tiếp trong việc quen thuộc hằng ngày: giờ giấc, đường đi, mua sắm, thời tiết.',units:[
    {id:'A2-1',title:'Thời gian & lịch',can:'Hỏi giờ, nói hôm nay, ngày mai, buổi sáng, buổi tối.',cards:[
      ['Today','오늘','Hôm nay'],['Tomorrow','내일','Ngày mai'],['Yesterday','어제','Hôm qua'],['Morning','아침','Buổi sáng'],
      ['Evening','저녁','Buổi tối'],['Week','주','Tuần'],['What time is it?','몇 시예요?','Mấy giờ rồi?'],['It is nine o’clock.','아홉 시예요.','Chín giờ rồi.']]},
    {id:'A2-2',title:'Hỏi & chỉ đường',can:'Hỏi một nơi ở đâu và hiểu chỉ dẫn rẽ trái, rẽ phải, đi thẳng.',cards:[
      ['Turn left.','왼쪽으로 가세요.','Rẽ trái.'],['Turn right.','오른쪽으로 가세요.','Rẽ phải.'],['Go straight.','쭉 가세요.','Đi thẳng.'],
      ['It is near.','가까워요.','Gần thôi.'],['It is far.','멀어요.','Xa lắm.'],['Bridge','다리','Cây cầu'],
      ['Bus stop','버스 정류장','Trạm xe buýt'],['Where is the hospital?','병원이 어디예요?','Bệnh viện ở đâu?']]},
    {id:'A2-3',title:'Mua sắm',can:'Hỏi thử đồ, so sánh đắt rẻ, chọn món và lấy hóa đơn.',cards:[
      ['Expensive','비싸요','Đắt'],['Cheap','싸요','Rẻ'],['Receipt','영수증','Hóa đơn'],['Discount','할인','Giảm giá'],
      ['Bag','가방','Cái túi'],['I will take this.','이걸로 할게요.','Tôi lấy cái này.'],
      ['Can I try it on?','입어 봐도 돼요?','Tôi mặc thử được không?'],['It is too big.','너무 커요.','Cái này rộng quá.']]},
    {id:'A2-4',title:'Thời tiết & mùa vụ',can:'Nói về thời tiết và bốn mùa để hẹn việc ở nông trại.',cards:[
      ['Weather','날씨','Thời tiết'],['Spring','봄','Mùa xuân'],['Summer','여름','Mùa hè'],['Autumn','가을','Mùa thu'],
      ['Winter','겨울','Mùa đông'],['It is raining.','비가 와요.','Trời đang mưa.'],['It is sunny.','날씨가 맑아요.','Trời nắng đẹp.'],['It is cold.','추워요.','Trời lạnh.']]}
  ]},
  {id:'B1',title:'B1 · Trung cấp',topik:'TOPIK 3',goal:'Xử lý tình huống quen thuộc ở chỗ làm, khi đi khám, kể lại việc đã qua và nêu kế hoạch.',units:[
    {id:'B1-1',title:'Việc ở nông trại',can:'Trao đổi việc cần làm, hạn chót và tiến độ giao hàng.',cards:[
      ['Harvest the crops','농작물을 수확하다','Thu hoạch mùa màng'],['Feed the animals','동물에게 먹이를 주다','Cho vật nuôi ăn'],
      ['Deliver an order','주문을 배달하다','Giao đơn hàng'],['Warehouse','창고','Nhà kho'],['Factory','공장','Nhà máy'],
      ['Deadline','마감','Hạn chót'],['Schedule','일정','Lịch trình'],['I am almost done.','거의 다 했어요.','Tôi sắp xong rồi.']]},
    {id:'B1-2',title:'Sức khỏe & bệnh viện',can:'Mô tả triệu chứng, đặt lịch hẹn và hiểu lời dặn của y tá.',cards:[
      ['I have a headache.','머리가 아파요.','Tôi bị đau đầu.'],['Fever','열','Sốt'],['Medicine','약','Thuốc'],
      ['Appointment','예약','Lịch hẹn'],['Get some rest.','푹 쉬세요.','Nghỉ ngơi cho khỏe nhé.'],['Nurse','간호사','Y tá'],
      ['Pharmacy','약국','Nhà thuốc'],['I feel better.','좀 나아졌어요.','Tôi thấy đỡ hơn rồi.']]},
    {id:'B1-3',title:'Kể chuyện đã qua',can:'Kể lại một việc đã xảy ra theo trình tự thời gian.',cards:[
      ['I went to the market yesterday.','어제 시장에 갔어요.','Hôm qua tôi đã đi chợ.'],['I was busy.','바빴어요.','Tôi đã rất bận.'],
      ['Last week','지난주','Tuần trước'],['Already','벌써','Đã … rồi'],['After that','그 다음에','Sau đó'],
      ['Suddenly','갑자기','Đột nhiên'],['I forgot.','잊어버렸어요.','Tôi quên mất.'],['It was fun.','재미있었어요.','Vui lắm.']]},
    {id:'B1-4',title:'Kế hoạch & lời mời',can:'Rủ bạn đi chơi, nhận lời hoặc hẹn lần sau một cách lịch sự.',cards:[
      ['Are you free this weekend?','이번 주말에 시간 있어요?','Cuối tuần này bạn rảnh không?'],['Let’s go together.','같이 가요.','Mình cùng đi nhé.'],
      ['I am going to visit my grandma.','할머니 댁에 갈 거예요.','Tôi sẽ đến thăm bà.'],['Maybe next time.','다음에 해요.','Để lần sau nhé.'],
      ['Plan','계획','Kế hoạch'],['Festival','축제','Lễ hội'],['Invite','초대하다','Mời'],['Sounds good!','좋아요!','Nghe hay đấy!']]}
  ]},
  {id:'B2',title:'B2 · Trung cao cấp',topik:'TOPIK 4',goal:'Trình bày quan điểm có lý lẽ và dùng thuật ngữ trong lĩnh vực kinh doanh của mình.',units:[
    {id:'B2-1',title:'Nêu ý kiến',can:'Đưa ra quan điểm, đồng ý, phản đối và so sánh ưu nhược điểm.',cards:[
      ['In my opinion','제 생각에는','Theo tôi'],['I agree.','동의해요.','Tôi đồng ý.'],['I disagree.','동의하지 않아요.','Tôi không đồng ý.'],
      ['Advantage','장점','Ưu điểm'],['Disadvantage','단점','Nhược điểm'],['On the other hand','반면에','Mặt khác'],
      ['Therefore','그러므로','Vì vậy'],['For example','예를 들면','Ví dụ']]},
    {id:'B2-2',title:'Marketing cho quầy hàng',can:'Dùng thuật ngữ marketing cơ bản để bàn về khách hàng và chiến dịch.',deck:'Marketing',indices:[0,1,2,4,5,6,8,14]},
    {id:'B2-3',title:'Sổ sách & tài chính',can:'Hiểu các khoản mục kế toán cơ bản của một quầy hàng nhỏ.',deck:'Kế toán – Kiểm toán',indices:[0,1,2,4,5,6,9,11]},
    {id:'B2-4',title:'Từ vựng B2 đời sống',can:'Mở rộng vốn từ B2 về làng quê, nấu ăn và việc thường ngày.',deck:'Từ vựng thông thường',indices:[0,1,2,3,10,11,12,13]}
  ]}
];
/* Bài tự soạn được đăng ký thành bộ thẻ riêng để dùng chung lịch ôn tập.
   Gắn vào bài gốc trước khi sao ra pathUnits để màn Ôn tập (đọc pathStages) cũng thấy. */
for(const unit of pathStages.flatMap(stage=>stage.units)){
  if(unit.cards){
    lessons[unit.id]=unit.cards;
    unit.deck=unit.id;
    unit.indices=unit.cards.map((_,index)=>index);
  }
}
const pathUnits=pathStages.flatMap(stage=>stage.units.map(unit=>({...unit,stage})));
const isPathDeck=name=>/^[AB][12]-\d$/.test(name);
const passMark=6,testLength=8;
