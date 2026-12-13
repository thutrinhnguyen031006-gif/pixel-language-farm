/* Tám màn chơi đi ngang, các quán xá mới và nội thất riêng từng nhà.
   Mỗi màn là một con phố: dãy nhà ở trên, lối đi ở giữa, đường xe chạy ngang, cây cỏ phía trước. */

/* ---------- Quán xá: tên, biển hiệu (Anh, Hàn, Việt), người bán, bài học liên quan ---------- */
const venues={
  teahouse:{name:'Quán nước chè',word:['Tea shop','찻집','Quán nước chè'],npc:'fruit',who:'Cô Lựu',unit:'A1-3'},
  bakery:{name:'Tiệm bánh',word:['Bakery','빵집','Tiệm bánh'],npc:'baker',who:'Chú Phúc',unit:'A1-4'},
  cafe:{name:'Quán cà phê',word:['Café','카페','Quán cà phê'],npc:'neighbor',who:'Chị Sen',unit:'A2-1'},
  mart:{name:'Siêu thị mini',word:['Mini mart','편의점','Siêu thị mini'],npc:'trader',who:'Anh Duy',unit:'A2-3'},
  books:{name:'Nhà sách & Thư viện',word:['Bookstore / Library','서점 / 도서관','Nhà sách / Thư viện'],npc:'bookish',who:'Bạn Yến',unit:'B1-3'},
  pharmacy:{name:'Nhà thuốc',word:['Pharmacy','약국','Nhà thuốc'],npc:'nurse',who:'Dược sĩ Vy',unit:'B1-2'},
  bank:{name:'Bưu điện & Ngân hàng',word:['Post Office','우체국','Bưu điện'],npc:'mail',who:'Anh An',unit:'A1-2'},
  flat:{name:'Căn hộ của bạn',word:['Apartment','아파트','Căn hộ'],npc:null,who:'',unit:'A1-3'},
  cinema:{name:'Rạp phim',word:['Cinema','영화관','Rạp phim'],npc:'guest',who:'Bạn Mai',unit:'B1-4'},
  arcade:{name:'Khu trò chơi',word:['Arcade','오락실','Khu trò chơi'],npc:'student',who:'Bé Bắp',unit:'A2-1'},
  noodle:{name:'Quán phở đêm',word:['Noodle shop','국수집','Quán phở'],npc:'vendor',who:'Chị Nhi',unit:'A1-4'},
  seafood:{name:'Quán hải sản',word:['Seafood restaurant','해산물 식당','Quán hải sản'],npc:'driver',who:'Chú Lâm',unit:'B2-1'},
  fishmarket:{name:'Chợ cá',word:['Fish market','수산 시장','Chợ cá'],npc:'keeper',who:'Anh Tín',unit:'A1-2'}
};
const T=(speaker,line,expect,meaning,wrong)=>({speaker,line,expect,meaning,wrong});
Object.assign(townActivities,{
  teahouse:{title:'Gọi nước ở quán chè',turns:[
    T('Cô Lựu',['What would you like to drink?','뭐 마실래요?'],['A cup of green tea, please.','녹차 한 잔 주세요.'],'Cho cháu một cốc chè xanh.',[['I have a fever.','열이 나요.'],['The bus is late.','버스가 늦어요.']]),
    T('Cô Lựu',['Hot or iced?','따뜻한 거요, 아이스요?'],['Iced, please. It is hot today.','아이스로 주세요. 오늘 더워요.'],'Cho đá ạ. Hôm nay trời nóng.',[['Turn left.','왼쪽으로 가세요.'],['I read a book.','책을 읽어요.']]),
    T('Cô Lựu',['That is three coins.','동전 세 개예요.'],['Here you are. Thank you!','여기 있어요. 감사합니다!'],'Của cô đây. Cảm ơn cô!',[['Nice to meet you.','만나서 반가워요.'],['It is far.','멀어요.']])]},
  bakery:{title:'Mua bánh ở tiệm Bakery',turns:[
    T('Chú Phúc',['Good morning! What can I get you?','좋은 아침이에요! 뭘 드릴까요?'],['Two loaves of bread, please.','빵 두 개 주세요.'],'Cho cháu hai ổ bánh mì.',[['Where is the school?','학교가 어디예요?'],['I am a nurse.','저는 간호사예요.']]),
    T('Chú Phúc',['They are fresh from the oven.','방금 구운 거예요.'],['They smell delicious!','냄새가 정말 좋아요!'],'Thơm quá ạ!',[['It is raining.','비가 와요.'],['I lost my bag.','가방을 잃어버렸어요.']]),
    T('Chú Phúc',['Anything else?','더 필요한 거 있어요?'],['No, that is all. Thank you.','아니요, 그게 다예요. 감사합니다.'],'Dạ không, vậy thôi ạ. Cảm ơn chú.',[['Yes, I am a student.','네, 저는 학생이에요.'],['It starts at nine.','아홉 시에 시작해요.']])]},
  cafe:{title:'Gọi đồ ở quán Café',turns:[
    T('Chị Sen',['Hi! For here or to go?','안녕하세요! 드시고 가세요, 가져가세요?'],['For here, please.','먹고 갈게요.'],'Uống tại quán ạ.',[['I feel better.','좀 나아졌어요.'],['Go straight.','쭉 가세요.']]),
    T('Chị Sen',['What would you like?','뭐 드릴까요?'],['An iced latte, please.','아이스 라테 한 잔 주세요.'],'Cho em một ly cà phê sữa đá.',[['Two tickets, please.','표 두 장 주세요.'],['I need medicine.','약이 필요해요.']]),
    T('Chị Sen',['Would you like a cake too?','케이크도 드릴까요?'],['Yes, a small one, please.','네, 작은 거 하나 주세요.'],'Vâng, cho em một cái nhỏ.',[['No, I am from Vietnam.','아니요, 저는 베트남에서 왔어요.'],['It is cold.','추워요.']])]},
  mart:{title:'Tìm đồ ở siêu thị',turns:[
    T('Anh Duy',['Can I help you find something?','뭐 찾으세요?'],['Where is the milk?','우유는 어디에 있어요?'],'Sữa để ở đâu ạ?',[['I am almost done.','거의 다 했어요.'],['Nice weather!','날씨가 좋네요!']]),
    T('Anh Duy',['It is in aisle three, next to the eggs.','3번 통로, 달걀 옆에 있어요.'],['Thanks! Do you have a bag?','감사합니다! 봉투 있어요?'],'Cảm ơn! Có túi không ạ?',[['Class starts at eight.','수업은 여덟 시에 시작해요.'],['I have a headache.','머리가 아파요.']]),
    T('Anh Duy',['A bag is one coin.','봉투는 동전 한 개예요.'],['Okay. I will pay by card.','네. 카드로 계산할게요.'],'Được ạ. Em trả bằng thẻ.',[['See you tomorrow!','내일 봐요!'],['It is far away.','멀리 있어요.']])]},
  books:{title:'Chọn sách ở Bookstore',turns:[
    T('Bạn Yến',['Are you looking for a book?','책 찾으세요?'],['Yes, a book about farming.','네, 농사에 관한 책이요.'],'Ừ, sách về làm nông.',[['Two coffees, please.','커피 두 잔 주세요.'],['I am sick.','아파요.']]),
    T('Bạn Yến',['This one is easy to read.','이 책은 읽기 쉬워요.'],['How much is it?','얼마예요?'],'Cuốn này bao nhiêu tiền?',[['Turn right.','오른쪽으로 가세요.'],['It is sunny.','날씨가 맑아요.']]),
    T('Bạn Yến',['It is eight coins.','동전 여덟 개예요.'],['I will take it.','이걸로 할게요.'],'Mình lấy cuốn này.',[['I am hungry.','배고파요.'],['Good night!','안녕히 주무세요!']])]},
  pharmacy:{title:'Mua thuốc',turns:[
    T('Dược sĩ Vy',['How can I help you?','무엇을 도와드릴까요?'],['I have a cold.','감기에 걸렸어요.'],'Em bị cảm.',[['I want a ticket.','표를 사고 싶어요.'],['The cake is sweet.','케이크가 달아요.']]),
    T('Dược sĩ Vy',['Take this medicine after meals.','식사 후에 이 약을 드세요.'],['How many times a day?','하루에 몇 번 먹어요?'],'Một ngày uống mấy lần ạ?',[['Where is the bus stop?','버스 정류장이 어디예요?'],['I like music.','음악을 좋아해요.']]),
    T('Dược sĩ Vy',['Three times a day. Get some rest.','하루에 세 번이요. 푹 쉬세요.'],['Thank you. I will.','감사합니다. 그럴게요.'],'Cảm ơn chị. Em sẽ nghỉ ngơi.',[['It is too expensive.','너무 비싸요.'],['Let’s play!','같이 놀아요!']])]},
  bank:{title:'Gửi thư & Giao dịch ở Post Office',turns:[
    T('Anh An',['Good afternoon. How can I help?','안녕하세요. 무엇을 도와드릴까요?'],['I would like to send a letter.','편지를 보내고 싶어요.'],'Em muốn gửi một lá thư.',[['I would like a salad.','샐러드 주세요.'],['It is my birthday.','제 생일이에요.']]),
    T('Anh An',['Do you have the address?','주소가 있으세요?'],['Yes, here it is.','네, 여기 있어요.'],'Dạ có, đây ạ.',[['No, I am full.','아니요, 배불러요.'],['It is next to the bakery.','빵집 옆에 있어요.']]),
    T('Anh An',['Please sign here.','여기에 서명해 주세요.'],['Okay. Is that all?','네. 이게 다인가요?'],'Vâng. Vậy là xong rồi ạ?',[['I like this song.','이 노래 좋아해요.'],['Feed the animals.','동물에게 먹이를 주세요.']])]},
  cinema:{title:'Mua vé xem phim',turns:[
    T('Bạn Mai',['Which movie would you like to see?','어떤 영화 보실래요?'],['The comedy at seven, please.','일곱 시 코미디 영화요.'],'Phim hài lúc bảy giờ nhé.',[['A bag of rice, please.','쌀 한 봉지 주세요.'],['I have a fever.','열이 나요.']]),
    T('Bạn Mai',['How many tickets?','표 몇 장 드릴까요?'],['Two tickets, please.','두 장 주세요.'],'Cho mình hai vé.',[['Three times a day.','하루에 세 번이요.'],['It is in aisle three.','3번 통로에 있어요.']]),
    T('Bạn Mai',['Would you like popcorn?','팝콘 드릴까요?'],['Yes, a large one, please.','네, 큰 걸로 주세요.'],'Có, cho cỡ lớn nhé.',[['No, I walk to school.','아니요, 학교에 걸어가요.'],['Please sign here.','여기에 서명해 주세요.']])]},
  arcade:{title:'Chơi ở khu trò chơi',turns:[
    T('Bé Bắp',['Welcome! Do you want some tokens?','어서 오세요! 코인 필요하세요?'],['Yes, ten tokens, please.','네, 코인 열 개 주세요.'],'Có, cho mình mười xu chơi.',[['I am from Vietnam.','저는 베트남에서 왔어요.'],['Get some rest.','푹 쉬세요.']]),
    T('Bé Bắp',['Which game do you like?','어떤 게임 좋아해요?'],['I like racing games.','레이싱 게임을 좋아해요.'],'Mình thích game đua xe.',[['I like green tea.','녹차를 좋아해요.'],['It is on the left.','왼쪽에 있어요.']]),
    T('Bé Bắp',['You won! Pick a prize.','이겼어요! 상품을 고르세요.'],['Can I have the teddy bear?','곰 인형 받을 수 있어요?'],'Cho mình con gấu bông được không?',[['Where is the hospital?','병원이 어디예요?'],['I am late for class.','수업에 늦었어요.']])]},
  noodle:{title:'Ăn phở đêm',turns:[
    T('Chị Nhi',['What would you like to eat?','뭐 드시겠어요?'],['A bowl of beef noodles, please.','소고기 국수 한 그릇 주세요.'],'Cho em một tô phở bò.',[['I would like to open an account.','계좌를 만들고 싶어요.'],['Two tickets, please.','두 장 주세요.']]),
    T('Chị Nhi',['Do you want it spicy?','맵게 해 드릴까요?'],['Just a little, please.','조금만요.'],'Chỉ một chút thôi ạ.',[['Ten tokens, please.','코인 열 개 주세요.'],['It is in the bag.','가방 안에 있어요.']]),
    T('Chị Nhi',['How is it?','맛이 어때요?'],['It is delicious!','정말 맛있어요!'],'Ngon lắm ạ!',[['It is eight coins.','동전 여덟 개예요.'],['Turn left.','왼쪽으로 가세요.']])]},
  seafood:{title:'Gọi món hải sản',turns:[
    T('Chú Lâm',['Table for how many?','몇 분이세요?'],['Table for two, please.','두 명이요.'],'Bàn cho hai người ạ.',[['Three times a day.','하루에 세 번이요.'],['It is cold.','추워요.']]),
    T('Chú Lâm',['Today the crab is very fresh.','오늘 게가 아주 신선해요.'],['Great! We will have the crab.','좋아요! 게로 할게요.'],'Tuyệt! Cho chúng cháu món cua.',[['I like racing games.','레이싱 게임을 좋아해요.'],['Please sign here.','여기에 서명해 주세요.']]),
    T('Chú Lâm',['Anything to drink?','음료는요?'],['Two glasses of water, please.','물 두 잔 주세요.'],'Cho hai ly nước lọc ạ.',[['Yes, here it is.','네, 여기 있어요.'],['How many tickets?','표 몇 장이요?']])]},
  fishmarket:{title:'Mặc cả ở chợ cá',turns:[
    T('Anh Tín',['Fresh fish! Caught this morning!','싱싱한 생선이에요! 오늘 아침에 잡았어요!'],['How much is this fish?','이 생선은 얼마예요?'],'Con cá này bao nhiêu ạ?',[['I have a cold.','감기에 걸렸어요.'],['The movie is at seven.','영화는 일곱 시예요.']]),
    T('Anh Tín',['Six coins each.','한 마리에 동전 여섯 개예요.'],['Can you give me a discount?','좀 깎아 주실 수 있어요?'],'Bớt cho em chút được không?',[['Where is aisle three?','3번 통로가 어디예요?'],['I am a student.','저는 학생이에요.']]),
    T('Anh Tín',['Okay, five coins for you.','좋아요, 동전 다섯 개에 드릴게요.'],['Deal! I will take two.','좋아요! 두 마리 살게요.'],'Chốt! Em lấy hai con.',[['Good night!','안녕히 주무세요!'],['It is too spicy.','너무 매워요.']])]}
});

/* ---------- Tên và biển hiệu các nơi ---------- */
const placeInfo={
  home:{name:'Nhà gỗ trang trại',word:['Farmhouse','농가','Nhà gỗ trang trại']},
  farm:{name:'Vườn rau nông trại',word:['Vegetable farm','채소 농장','Vườn rau nông trại']},
  ranch:{name:'Trại chăn nuôi',word:['Ranch','목장','Trại chăn nuôi']},
  factories:{name:'Cối xay & Xưởng',word:['Mill & Factory','방앗간','Cối xay & Xưởng']},
  barn:{name:'Nhà kho đỏ',word:['Red Barn','빨간 헛간','Nhà kho đỏ']},
  garden:{name:'Vườn hoa',word:['Flower garden','꽃밭','Vườn hoa']},
  square:{name:'Sạp táo tươi',word:['Apple stall','사과 가판대','Sạp táo tươi']},
  orders:{name:'Bảng đơn hàng',word:['Order board','주문 게시판','Bảng đơn hàng']},
  market:{name:'Chợ nông sản',word:['Farmers market','농산물 시장','Chợ nông sản']},
  warehouse:{name:'Kho hàng',word:['Warehouse','창고','Kho hàng']},
  dock:{name:'Bến tàu',word:['Pier','부두','Bến tàu']},
  transport:{name:'Trạm tàu điện',word:['Tram station','전차역','Trạm tàu điện']},
  vocabulary:{word:['Word house','단어의 집','Nhà Từ vựng']},
  conversation:{word:['Talk house','회화의 집','Nhà Giao tiếp']},
  marketing:{word:['Marketing studio','마케팅 스튜디오','Nhà Marketing']},
  accounting:{word:['Accounting office','회계 사무소','Văn phòng kế toán']},
  school:{word:['School','학교','Trường học']},
  clinic:{word:['Hospital','병원','Bệnh viện']}
};

/* ---------- Tám màn (Đồng bộ phối màu Concept: Tường kem, mái ngói đỏ đất nung, biển hiệu rõ nét) ---------- */
const MAPS={
  dong:{name:'Đồng lúa & trại',sub:'Nông thôn',type:'rural',width:1000,left:null,right:'lang',
    buildings:[
      {id:'farm',kind:'field',x:60,w:190,h:50,o:{sign:'FARM'}},
      {id:'ranch',kind:'barn',x:290,w:110,h:72,o:{sign:'RANCH'}},
      {id:'factories',kind:'mill',x:440,w:120,h:74,o:{sign:'MILL'}},
      {id:'barn',kind:'shop',x:600,w:96,h:62,o:{texture:'wood',wall:'#c48141',roof:'gable',roofColor:'#d96448',front:'garage',sign:'BARN',cols:2}},
      {id:'garden',kind:'garden',x:730,w:140,h:40,o:{sign:'GARDEN'}}],
    props:[['windmill',20],['haystack',262],['fence',410,24],['haystack',575],['tree',715],['bus',900],['tree',960]],
    npcs:[['rancher',350],['guest',780]],traffic:[['tractor','#d96448'],['pickup','#5db899'],['scooter','#f5c84c']]},
  lang:{name:'Làng Mầm',sub:'Nông trại & Quảng trường',type:'rural',width:400,left:'dong',right:'choque',
    buildings:[
      {id:'home',x:56,w:106,h:89},
      {id:'vocabulary',x:216,w:65,h:55},
      {id:'conversation',x:285,w:48,h:33},
      {id:'square',x:187,w:34,h:30}],
    hotspots:[{id:'orders',x:234},{id:'courtyard-stop',x:245}],
    npcs:[['grandma',139,124],['student',171,149],['bookish',261,121]],traffic:[]},
  choque:{name:'Chợ nông sản',sub:'Quảng trường Thị trấn',type:'rural',width:960,left:'lang',right:'pho',
    buildings:[
      {id:'market',kind:'stall',x:40,w:200,h:58,o:{sign:'FRESH APPLES'}},
      {id:'teahouse',kind:'shop',x:280,w:100,h:66,o:{texture:'wood',wall:'#fcf2dc',roof:'tile',roofColor:'#d96448',sign:'TEA SHOP',signBg:'#d96448',signFg:'#fffcf5',front:'awning',awningA:'#fffcf5',awningB:'#68b856',cols:2,curtain:'#d96448'}},
      {id:'warehouse',kind:'shop',x:410,w:124,h:70,o:{texture:'wood',wall:'#c48141',roof:'gable',roofColor:'#7d491e',front:'garage',sign:'WAREHOUSE',signBg:'#fcf2dc',cols:3}}],
    props:[['fountain',255],['lamp',262],['cart',560,'APPLES'],['cart',630,'BREAD'],['tree',700],['bus',760],['tree',830],['bushes',880]],
    npcs:[['vendor',120],['fruit',200],['keeper',470],['trader',600]],traffic:[['pickup','#f5c84c'],['scooter','#d96448'],['truck','#5db899']]},
  pho:{name:'Phố Chính Concept',sub:'Bakery · Cafe · Library',type:'town',width:1220,left:'choque',right:'hoc',
    buildings:[
      {id:'bakery',kind:'shop',x:20,w:110,h:86,o:{texture:'brick',wall:'#fcf2dc',roof:'tile',roofColor:'#d96448',sign:'BAKERY',signBg:'#7d491e',signFg:'#fffcf5',awningA:'#fffcf5',awningB:'#e89b3c',cols:3}},
      {id:'cafe',kind:'shop',x:170,w:104,h:80,o:{texture:'siding',wall:'#d48c6a',roof:'tile',roofColor:'#7d491e',sign:'CAFE',signBg:'#45873e',signFg:'#fffcf5',awningA:'#fffcf5',awningB:'#d96448',door:'#7d491e',sill:'#5db899',cols:2}},
      {id:'books',kind:'shop',x:290,w:106,h:84,o:{texture:'wood',wall:'#fcf2dc',roof:'gable',roofColor:'#4a75ab',sign:'LIBRARY',signBg:'#c48141',signFg:'#fffcf5',awningA:'#d96448',awningB:'#fffcf5',cols:3,door:'#7d491e'}},
      {id:'bank',kind:'shop',x:420,w:104,h:82,o:{texture:'wood',wall:'#c48141',roof:'tile',roofColor:'#b0443f',sign:'POST OFFICE',signBg:'#4a75ab',signFg:'#fffcf5',cols:2}},
      {id:'mart',kind:'shop',x:550,w:100,h:74,o:{wall:'#fffcf5',front:'glass',sign:'MART 24H',signBg:'#659fd9',signFg:'#ffffff',cols:3,winH:8}},
      {id:'marketing',kind:'shop',x:680,w:116,h:100,o:{texture:'tile',wall:'#fcf2dc',front:'glass',sign:'STUDIO',neon:'#f5c84c',floors:2,cols:3}}],
    props:[['fountain',145],['lamp',282],['bus',405],['hydrant',535],['cart',665,'FRESH APPLES'],['lamp',790],['tree',840],['billboard',890,'WELCOME'],['tree',980],['lamp',1050],['tree',1120]],
    npcs:[['baker',60],['neighbor',230],['mail',460],['bookish',340]],traffic:[['bus','#e8c882'],['sedan','#d96448'],['taxi','#f5c84c'],['van','#fffcf5'],['scooter','#68b856']]},
  hoc:{name:'Khu học & khám',sub:'Thành thị',type:'city',width:1120,left:'pho',right:'trungtam',
    buildings:[
      {id:'school',kind:'shop',x:30,w:170,h:92,o:{wall:'#fcf2dc',roof:'tile',roofColor:'#68b856',front:'double',door:'#45873e',sign:'SCHOOL',signBg:'#45873e',signFg:'#f5c84c',floors:2,cols:5,tower:true}},
      {id:'accounting',kind:'shop',x:240,w:110,h:110,o:{texture:'tile',wall:'#fffcf5',front:'glass',sign:'OFFICE',signBg:'#4a75ab',signFg:'#f5c84c',floors:3,cols:3,floorH:20}},
      {id:'clinic',kind:'shop',x:380,w:170,h:98,o:{wall:'#fffcf5',front:'glass',sign:'HOSPITAL',signBg:'#5db899',signFg:'#ffffff',floors:2,cols:6,cross:true}},
      {id:'pharmacy',kind:'shop',x:580,w:90,h:72,o:{wall:'#fffcf5',sign:'PHARMACY',signBg:'#68b856',signFg:'#ffffff',awningA:'#fffcf5',awningB:'#68b856',cols:2,cross:true}}],
    props:[['lamp',215],['tree',365],['lamp',565],['bus',700],['bench',760],['tree',820],['tree',900],['lamp',960],['tree',1040]],
    npcs:[['teacher',110],['student',160],['nurse',470]],traffic:[['sedan','#659fd9'],['ambulance','#fffcf5'],['bus','#e8c882'],['taxi','#f5c84c'],['scooter','#68b856']]},
  trungtam:{name:'Trung tâm',sub:'Thành thị',type:'city',width:1060,left:'hoc',right:'vuichoi',
    buildings:[
      {id:'bank',kind:'shop',x:30,w:140,h:96,o:{wall:'#fcf2dc',front:'columns',sign:'BANK',signBg:'#f5c84c',signFg:'#3d2616',cols:4}},
      {id:'flat',kind:'shop',x:200,w:120,h:116,o:{wall:'#d48c6a',floors:4,cols:3,floorH:20,balcony:true,front:'double',door:'#5db899',sign:'HOME',signBg:'#fcf2dc'}},
      {id:'transport',kind:'shop',x:400,w:160,h:70,o:{wall:'#5db899',front:'glass',sign:'TRAM STATION',signBg:'#4a75ab',signFg:'#ffffff',cols:4}}],
    props:[['billboard',340,'NEW'],['lamp',380],['fountain',600],['tree',680],['bench',730],['lamp',790],['tree',850],['tree',940],['lamp',1000]],
    npcs:[['driver',470],['mail',100],['trader',640]],traffic:[['bus','#e8c882'],['taxi','#f5c84c'],['sedan','#d96448'],['sedan','#68b856'],['van','#fffcf5']]},
  vuichoi:{name:'Khu vui chơi',sub:'Thành thị',type:'city',width:1040,left:'trungtam',right:'cang',
    buildings:[
      {id:'cinema',kind:'shop',x:30,w:140,h:100,o:{wall:'#d96448',front:'columns',neon:'#f5c84c',sign:'CINEMA',cols:3}},
      {id:'arcade',kind:'shop',x:200,w:130,h:90,o:{texture:'siding',wall:'#659fd9',front:'glass',neon:'#f5c84c',sign:'GAME ZONE',cols:3}},
      {id:'noodle',kind:'shop',x:360,w:100,h:74,o:{texture:'wood',wall:'#c48141',roof:'tile',roofColor:'#d96448',sign:'NOODLE',signBg:'#d96448',signFg:'#f5c84c',awningA:'#d96448',awningB:'#f5c84c',cols:2,lanterns:true}}],
    props:[['lamp',180],['lamp',345],['tree',490],['fountain',540],['bench',600],['tree',660],['palm',720],['bench',770],['tree',840],['lamp',900],['tree',980]],
    npcs:[['guest',100],['student',260],['vendor',400]],traffic:[['sedan','#d96448'],['taxi','#f5c84c'],['scooter','#659fd9'],['van','#fffcf5']]},
  cang:{name:'Bến cảng',sub:'Ven biển',type:'coast',width:900,left:'vuichoi',right:null,
    buildings:[
      {id:'seafood',kind:'shop',x:30,w:120,h:80,o:{texture:'siding',wall:'#5db899',roof:'tile',roofColor:'#4a75ab',sign:'SEAFOOD',signBg:'#fcf2dc',signFg:'#4a75ab',awningA:'#fffcf5',awningB:'#659fd9',cols:3}},
      {id:'fishmarket',kind:'stall',x:180,w:160,h:54,o:{sign:'FISH',roof:'#4a75ab',goods:[['#c2bbb0','#96dcf0'],['#f5c84c','#fffcf5'],['#e6e1d8','#65b8d9']]}}],
    hotspots:[{id:'dock',x:470}],
    props:[['palm',360],['pier',390,170],['boat',600],['palm',700],['bench',760],['palm',840]],
    npcs:[['driver',90],['keeper',260]],traffic:[['truck','#5db899'],['scooter','#f5c84c'],['van','#fffcf5']]}
};
const MAP_ORDER=['dong','lang','choque','pho','hoc','trungtam','vuichoi','cang'];

/* ---------- Nội thất ---------- */
const deskSpots=[[50,82],[120,82],[190,82]];
function studyRoom(wall,floor,deskColor,extra=[]){
  return {wall,floor,items:[['window',20,12],['board',94,10,'LEARN'],['window',192,12],['bookcase',12,ROOM.WALL],['bookcase',198,ROOM.WALL],
    ...deskSpots.map(([x,y])=>['desk',x-23,y-14,deskColor]),['plant',16,140],['plant',208,140],['rug',100,150,40,12,'#5db899'],...extra]};
}
const ROOMS={
  home:{wall:['wood','#c48141'],floor:['planks','#e8b074','#d49a5c'],npc:'grandma',npcAt:[150,84],
    items:[['window',20,12],['clock',60,14],['painting',84,14,'#5db899'],['fireplace',100,ROOM.WALL-26],['shelf',150,22],['window',196,12],
      ['bed',16,ROOM.WALL+6,'#76bf63'],['rug',70,110,56,22,'#d96448'],['table',150,104],['chair',140,106],['chair',170,106],['sofa',170,ROOM.WALL+4,'#5db899'],['plant',200,140],['cat',86,120]],
    spots:[{x:150,y:100,label:'Trò chuyện với bà Mận',view:'home'},{x:58,y:120,label:'Ôn từ trước khi ngủ',view:'review'}]},
  vocabulary:{...studyRoom(['stripes','#a6e079','#fcf2dc'],['planks','#e8b074','#d49a5c'],'#c48141')},
  conversation:{...studyRoom(['stripes','#ffd9e8','#fcf2dc'],['carpet','#ffd9e8','#f5a8c6'],'#e8b074',[['sofa',90,125,'#f5a8c6']])},
  marketing:{...studyRoom(['plaster','#fcf2dc'],['tiles','#fffcf5','#e6e1d8'],'#e8b074',[['tv',100,120]])},
  accounting:{...studyRoom(['tiles','#e6e1d8'],['carpet','#96dcf0','#659fd9'],'#c48141',[['vault',100,120]])},
  school:{wall:['plaster','#fcf2dc'],floor:['planks','#e8b074','#d49a5c'],npc:'teacher',npcAt:[120,56],
    items:[['window',16,12],['board',94,8,'ABC 123'],['window',196,12],['clock',170,14],['bookcase',12,ROOM.WALL],
      ...[0,1,2].flatMap(r=>[0,1,2].map(i=>['schoolDesk',44+i*56,96+r*20])),['plant',208,140],['rug',100,150,40,12,'#659fd9']],
    spots:[{x:120,y:76,topic:0},{x:60,y:100,topic:1},{x:180,y:100,topic:2}]},
  clinic:{wall:['tiles','#fffcf5'],floor:['tiles','#fffcf5','#e6e1d8'],npc:'nurse',npcAt:[120,60],
    items:[['window',20,12],['painting',90,14,'#76bf63'],['clock',130,14],['window',192,12],['counter',75,66,90,'#e6e1d8'],['register',112,62],
      ['hospitalBed',16,90],['hospitalBed',188,90],['plant',20,146],['fridge',200,ROOM.WALL,'#fffcf5'],['rug',100,150,40,12,'#5db899']],
    spots:[{x:120,y:94,topic:0},{x:60,y:126,topic:1}]},
  teahouse:{wall:['wood','#7d491e'],floor:['planks','#c48141','#a86c36'],items:[['window',20,12],['painting',80,14,'#d96448'],['window',192,12],['shelf',120,22,['#76bf63','#fcf2dc','#f5c84c']],['counter',140,ROOM.WALL+6,84,'#e8b074'],
      ['table',40,90,'#e8b074'],['chair',30,92],['chair',60,92],['table',90,122,'#e8b074'],['chair',80,124],['chair',110,124],['table',40,140,'#e8b074'],['plant',200,140],['rug',100,152,40,10,'#68b856']]},
  bakery:{wall:['brick','#d48c6a'],floor:['checker','#fcf2dc','#e8b074'],items:[['oven',16,ROOM.WALL-14],['oven',50,ROOM.WALL-14],['menu',100,8],['shelf',150,22,['#f5c84c','#ffe9a8','#d99b52']],['counter',120,ROOM.WALL+6,100,'#c48141'],['display',150,ROOM.WALL+4,['#f5c84c','#f5a8c6','#d99b52','#fcf2dc']],
      ['table',40,100],['chair',30,102],['chair',60,102],['table',70,134],['chair',60,136],['chair',90,136],['plant',208,140]]},
  cafe:{wall:['wood','#c48141'],floor:['checker','#fcf2dc','#9ee0be'],items:[['window',16,12],['menu',72,10],['shelf',120,22],['window',192,12],['counter',120,ROOM.WALL+6,104,'#7d491e'],['espresso',130,ROOM.WALL-4],['display',160,ROOM.WALL-2],
      ['table',30,90],['chair',20,92],['chair',50,92],['table',76,118],['chair',66,120],['chair',96,120],['table',30,140],['chair',20,142],['chair',50,142],['table',150,130],['chair',140,132],['chair',170,132],['plant',8,56],['plant',210,96]]},
  mart:{wall:['plaster','#fffcf5'],floor:['tiles','#fffcf5','#e6e1d8'],items:[['fridge',16,ROOM.WALL-14,'#fffcf5'],['fridge',38,ROOM.WALL-14,'#fffcf5'],['fridge',60,ROOM.WALL-14,'#fffcf5'],['shelf',100,22,['#e0645a','#f5c84c','#659fd9','#76bf63']],['shelf',160,22,['#f5a8c6','#ffe9a8','#f09a5c','#e0645a']],
      ['shelf',30,92,['#e0645a','#f5c84c','#659fd9']],['shelf',30,118,['#76bf63','#f5a8c6','#ffe9a8']],['shelf',100,92,['#f5c84c','#fffcf5','#e89b3c']],['shelf',100,118,['#4a75ab','#e0645a','#fcf2dc']],['counter',170,ROOM.WALL+30,60,'#659fd9'],['register',190,ROOM.WALL+26]]},
  books:{wall:['wood','#7d491e'],floor:['planks','#e8b074','#d49a5c'],items:[['bookcase',10,8],['bookcase',42,8],['bookcase',74,8],['bookcase',140,8],['bookcase',172,8],['bookcase',204,8],['lamp',110,40],
      ['table',40,100,'#e8b074'],['chair',30,102,'#68b856'],['chair',60,102,'#68b856'],['table',90,130,'#e8b074'],['chair',80,132,'#68b856'],['counter',150,100,70,'#c48141'],['register',180,96],['rug',96,150,48,10,'#68b856']]},
  pharmacy:{wall:['tiles','#fffcf5'],floor:['tiles','#fffcf5','#a6e079'],items:[['shelf',16,22,['#fffcf5','#76bf63','#e0645a']],['shelf',76,22,['#96dcf0','#fffcf5','#ffe9a8']],['shelf',140,22,['#76bf63','#f5a8c6','#fffcf5']],['counter',70,ROOM.WALL+22,100,'#e6e1d8'],['register',110,ROOM.WALL+18],['plant',16,140],['plant',206,140]]},
  bank:{wall:['plaster','#fcf2dc'],floor:['checker','#fffcf5','#e6e1d8'],items:[['clock',110,12],['painting',40,14,'#f5c84c'],['painting',180,14,'#659fd9'],['counter',30,ROOM.WALL+10,180,'#c48141'],['register',60,ROOM.WALL+6],['register',160,ROOM.WALL+6],['vault',190,110],['sofa',20,120,'#d96448'],['plant',100,140]]},
  flat:{wall:['stripes','#fcf2dc','#e8d5b5'],floor:['planks','#e8b074','#d49a5c'],items:[['window',20,12],['window',60,12],['tv',110,14],['painting',170,14,'#f5a8c6'],['bed',196,ROOM.WALL+4,'#96dcf0'],['sofa',100,80,'#5db899'],['rug',96,104,60,22,'#f5c84c'],
      ['fridge',16,ROOM.WALL,'#fffcf5'],['counter',40,ROOM.WALL+8,40,'#e6e1d8'],['plant',160,140],['bookcase',196,108]],
    spots:[{x:40,y:96,label:'Mở tủ đồ',view:'avatars'},{x:124,y:118,label:'Xem lộ trình học',view:'path'},{x:200,y:100,label:'Ôn tập trước khi ngủ',view:'review'}]},
  cinema:{wall:['dark','#4a2c14'],floor:['carpet','#d96448','#a6442e'],items:[['screen',60,8],['seats',14,70,'#d96448'],['seats',124,70,'#d96448'],['counter',150,126,70,'#7d491e'],['display',165,120,['#ffe9a8','#f5c84c','#fffcf5','#ffe9a8']],['lamp',10,110]]},
  arcade:{wall:['dark','#3d2616'],floor:['checker','#4a75ab','#2b4870'],items:[...[0,1,2,3,4,5].map(i=>['machine',14+i*36,ROOM.WALL-14,['#d96448','#f5c84c','#659fd9','#68b856','#f5a8c6','#5db899'][i]]),['machine',20,100,'#d96448'],['machine',200,100,'#659fd9'],['counter',90,110,60,'#7d491e'],['register',112,106]]},
  noodle:{wall:['wood','#c48141'],floor:['tiles','#fcf2dc','#e8d5b5'],items:[['menu',20,10],['painting',80,14,'#d96448'],['shelf',130,22,['#fffcf5','#d96448','#fcf2dc']],['counter',120,ROOM.WALL+6,100,'#7d491e'],
      ['table',30,96,'#d96448'],['chair',20,98,'#fffcf5'],['chair',50,98,'#fffcf5'],['table',80,124,'#d96448'],['chair',70,126,'#fffcf5'],['chair',100,126,'#fffcf5'],['table',30,144,'#d96448'],['chair',20,146,'#fffcf5'],['chair',50,146,'#fffcf5'],['plant',208,140]]},
  seafood:{wall:['plaster','#9ee0be'],floor:['tiles','#f5d284','#e0b878'],items:[['window',16,12],['net',70,10],['window',192,12],['tank',120,ROOM.WALL-12],['counter',160,ROOM.WALL+10,64,'#e8b074'],
      ['table',30,96,'#96dcf0'],['chair',20,98,'#d96448'],['chair',50,98,'#d96448'],['table',90,120,'#96dcf0'],['chair',80,122,'#d96448'],['chair',110,122,'#d96448'],['table',40,144,'#96dcf0'],['chair',30,146,'#d96448'],['chair',60,146,'#d96448'],['crates',190,130]]}
};
for(const [id,venue] of Object.entries(venues)){
  const room=ROOMS[id];if(!room||room.spots)continue;
  room.npc=venue.npc;room.npcAt=room.npcAt??[170,ROOM.WALL+2];
  room.spots=[{x:room.npcAt[0],y:room.npcAt[1]+30,label:'Nói chuyện với '+venue.who,activity:id},{x:60,y:76,label:'Học bài: '+(pathUnits.find(u=>u.id===venue.unit)?.title??''),unit:venue.unit}];
}
