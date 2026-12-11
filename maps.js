/* Tám màn chơi đi ngang, các quán xá mới và nội thất riêng từng nhà.
   Mỗi màn là một con phố: dãy nhà ở trên, lối đi ở giữa, đường xe chạy ngang, cây cỏ phía trước. */

/* ---------- Quán xá mới: tên, biển hiệu (Anh, Hàn, Việt), người bán, bài học liên quan ---------- */
const venues={
  teahouse:{name:'Quán nước chè',word:['Tea shop','찻집','Quán nước chè'],npc:'fruit',who:'Cô Lựu',unit:'A1-3'},
  bakery:{name:'Tiệm bánh',word:['Bakery','빵집','Tiệm bánh'],npc:'baker',who:'Chú Phúc',unit:'A1-4'},
  cafe:{name:'Quán cà phê',word:['Café','카페','Quán cà phê'],npc:'neighbor',who:'Chị Sen',unit:'A2-1'},
  mart:{name:'Siêu thị mini',word:['Mini mart','편의점','Siêu thị mini'],npc:'trader',who:'Anh Duy',unit:'A2-3'},
  books:{name:'Nhà sách',word:['Bookstore','서점','Nhà sách'],npc:'bookish',who:'Bạn Yến',unit:'B1-3'},
  pharmacy:{name:'Nhà thuốc',word:['Pharmacy','약국','Nhà thuốc'],npc:'nurse',who:'Dược sĩ Vy',unit:'B1-2'},
  bank:{name:'Ngân hàng',word:['Bank','은행','Ngân hàng'],npc:'mail',who:'Anh An',unit:'A1-2'},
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
  bakery:{title:'Mua bánh ở tiệm',turns:[
    T('Chú Phúc',['Good morning! What can I get you?','좋은 아침이에요! 뭘 드릴까요?'],['Two loaves of bread, please.','빵 두 개 주세요.'],'Cho cháu hai ổ bánh mì.',[['Where is the school?','학교가 어디예요?'],['I am a nurse.','저는 간호사예요.']]),
    T('Chú Phúc',['They are fresh from the oven.','방금 구운 거예요.'],['They smell delicious!','냄새가 정말 좋아요!'],'Thơm quá ạ!',[['It is raining.','비가 와요.'],['I lost my bag.','가방을 잃어버렸어요.']]),
    T('Chú Phúc',['Anything else?','더 필요한 거 있어요?'],['No, that is all. Thank you.','아니요, 그게 다예요. 감사합니다.'],'Dạ không, vậy thôi ạ. Cảm ơn chú.',[['Yes, I am a student.','네, 저는 학생이에요.'],['It starts at nine.','아홉 시에 시작해요.']])]},
  cafe:{title:'Gọi đồ ở quán cà phê',turns:[
    T('Chị Sen',['Hi! For here or to go?','안녕하세요! 드시고 가세요, 가져가세요?'],['For here, please.','먹고 갈게요.'],'Uống tại quán ạ.',[['I feel better.','좀 나아졌어요.'],['Go straight.','쭉 가세요.']]),
    T('Chị Sen',['What would you like?','뭐 드릴까요?'],['An iced latte, please.','아이스 라테 한 잔 주세요.'],'Cho em một ly cà phê sữa đá.',[['Two tickets, please.','표 두 장 주세요.'],['I need medicine.','약이 필요해요.']]),
    T('Chị Sen',['Would you like a cake too?','케이크도 드릴까요?'],['Yes, a small one, please.','네, 작은 거 하나 주세요.'],'Vâng, cho em một cái nhỏ.',[['No, I am from Vietnam.','아니요, 저는 베트남에서 왔어요.'],['It is cold.','추워요.']])]},
  mart:{title:'Tìm đồ ở siêu thị',turns:[
    T('Anh Duy',['Can I help you find something?','뭐 찾으세요?'],['Where is the milk?','우유는 어디에 있어요?'],'Sữa để ở đâu ạ?',[['I am almost done.','거의 다 했어요.'],['Nice weather!','날씨가 좋네요!']]),
    T('Anh Duy',['It is in aisle three, next to the eggs.','3번 통로, 달걀 옆에 있어요.'],['Thanks! Do you have a bag?','감사합니다! 봉투 있어요?'],'Cảm ơn! Có túi không ạ?',[['Class starts at eight.','수업은 여덟 시에 시작해요.'],['I have a headache.','머리가 아파요.']]),
    T('Anh Duy',['A bag is one coin.','봉투는 동전 한 개예요.'],['Okay. I will pay by card.','네. 카드로 계산할게요.'],'Được ạ. Em trả bằng thẻ.',[['See you tomorrow!','내일 봐요!'],['It is far away.','멀리 있어요.']])]},
  books:{title:'Chọn sách',turns:[
    T('Bạn Yến',['Are you looking for a book?','책 찾으세요?'],['Yes, a book about farming.','네, 농사에 관한 책이요.'],'Ừ, sách về làm nông.',[['Two coffees, please.','커피 두 잔 주세요.'],['I am sick.','아파요.']]),
    T('Bạn Yến',['This one is easy to read.','이 책은 읽기 쉬워요.'],['How much is it?','얼마예요?'],'Cuốn này bao nhiêu tiền?',[['Turn right.','오른쪽으로 가세요.'],['It is sunny.','날씨가 맑아요.']]),
    T('Bạn Yến',['It is eight coins.','동전 여덟 개예요.'],['I will take it.','이걸로 할게요.'],'Mình lấy cuốn này.',[['I am hungry.','배고파요.'],['Good night!','안녕히 주무세요!']])]},
  pharmacy:{title:'Mua thuốc',turns:[
    T('Dược sĩ Vy',['How can I help you?','무엇을 도와드릴까요?'],['I have a cold.','감기에 걸렸어요.'],'Em bị cảm.',[['I want a ticket.','표를 사고 싶어요.'],['The cake is sweet.','케이크가 달아요.']]),
    T('Dược sĩ Vy',['Take this medicine after meals.','식사 후에 이 약을 드세요.'],['How many times a day?','하루에 몇 번 먹어요?'],'Một ngày uống mấy lần ạ?',[['Where is the bus stop?','버스 정류장이 어디예요?'],['I like music.','음악을 좋아해요.']]),
    T('Dược sĩ Vy',['Three times a day. Get some rest.','하루에 세 번이요. 푹 쉬세요.'],['Thank you. I will.','감사합니다. 그럴게요.'],'Cảm ơn chị. Em sẽ nghỉ ngơi.',[['It is too expensive.','너무 비싸요.'],['Let’s play!','같이 놀아요!']])]},
  bank:{title:'Mở tài khoản',turns:[
    T('Anh An',['Good afternoon. How can I help?','안녕하세요. 무엇을 도와드릴까요?'],['I would like to open an account.','계좌를 만들고 싶어요.'],'Em muốn mở tài khoản.',[['I would like a salad.','샐러드 주세요.'],['It is my birthday.','제 생일이에요.']]),
    T('Anh An',['Do you have your ID card?','신분증 있으세요?'],['Yes, here it is.','네, 여기 있어요.'],'Dạ có, đây ạ.',[['No, I am full.','아니요, 배불러요.'],['It is next to the bakery.','빵집 옆에 있어요.']]),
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

/* ---------- Tên và biển hiệu các nơi cũ ---------- */
const placeInfo={
  home:{name:'Nhà bà',word:['Grandma’s house','할머니 댁','Nhà bà']},
  farm:{name:'Nông trại',word:['Farm','농장','Nông trại']},
  ranch:{name:'Trại Đồi Cỏ',word:['Ranch','목장','Trại chăn nuôi']},
  factories:{name:'Xưởng chế biến',word:['Factory','공장','Nhà máy']},
  barn:{name:'Kho nông sản',word:['Barn','곳간','Kho nông sản']},
  garden:{name:'Vườn hoa',word:['Flower garden','꽃밭','Vườn hoa']},
  square:{name:'Quầy hội chợ',word:['Fair','장터','Hội chợ']},
  orders:{name:'Bảng đơn hàng',word:['Order board','주문 게시판','Bảng đơn hàng']},
  market:{name:'Chợ làng',word:['Market','시장','Chợ']},
  warehouse:{name:'Kho hàng',word:['Warehouse','창고','Kho hàng']},
  dock:{name:'Bến tàu',word:['Pier','부두','Bến tàu']},
  transport:{name:'Bến xe buýt',word:['Bus station','버스 터미널','Bến xe buýt']},
  vocabulary:{word:['Word house','단어의 집','Nhà Từ vựng']},
  conversation:{word:['Talk house','회화의 집','Nhà Giao tiếp']},
  marketing:{word:['Marketing studio','마케팅 스튜디오','Nhà Marketing']},
  accounting:{word:['Accounting office','회계 사무소','Văn phòng kế toán']},
  school:{word:['School','학교','Trường học']},
  clinic:{word:['Hospital','병원','Bệnh viện']}
};

/* ---------- Tám màn ---------- */
const MAPS={
  dong:{name:'Đồng lúa & trại',sub:'Nông thôn',type:'rural',width:1000,left:null,right:'lang',
    buildings:[
      {id:'farm',kind:'field',x:60,w:190,h:50,o:{sign:'FARM'}},
      {id:'ranch',kind:'barn',x:290,w:110,h:72,o:{sign:'RANCH'}},
      {id:'factories',kind:'mill',x:440,w:120,h:74,o:{sign:'MILL'}},
      {id:'barn',kind:'shop',x:600,w:96,h:62,o:{texture:'wood',wall:P.wood2,roof:'gable',roofColor:P.red,front:'garage',sign:'STORAGE',cols:2}},
      {id:'garden',kind:'garden',x:730,w:140,h:40,o:{sign:'GARDEN'}}],
    props:[['windmill',20],['haystack',262],['fence',410,24],['haystack',575],['tree',715],['bus',900],['tree',960]],
    npcs:[['rancher',350],['guest',780]],traffic:[['tractor',P.red],['pickup',P.teal],['scooter',P.gold]]},
  lang:{name:'Làng Mầm',sub:'Nông thôn',type:'rural',width:1060,left:'dong',right:'choque',
    buildings:[
      {id:'home',kind:'cottage',x:40,w:100,h:70,o:{roof:P.roof,curtain:P.pink2,flower:P.pink,lantern:true}},
      {id:'vocabulary',kind:'cottage',x:210,w:110,h:72,o:{roof:P.green,wall:P.cream,flower:P.gold2,sign:'WORDS',signBg:P.green2,signFg:P.ink,door:P.teal}},
      {id:'conversation',kind:'cottage',x:420,w:110,h:72,o:{roof:P.pink,wall:P.pink2,flower:P.white,sign:'TALK',signBg:P.cream,signFg:P.pink,door:P.roof}},
      {id:'square',kind:'stall',x:590,w:124,h:50,o:{sign:'FAIR',roof:P.gold,goods:[[P.red,P.gold2],[P.neon,P.green2],[P.pink,P.cream]]}}],
    hotspots:[{id:'orders',x:760}],
    props:[['well',160],['tree',350],['pond',334],['tree',560],['board',748],['bus',830],['tree',900],['bushes',950],['tree',1010]],
    npcs:[['grandma',92],['student',640],['bookish',270]],traffic:[['pickup',P.roof],['scooter',P.teal],['tractor',P.green]]},
  choque:{name:'Chợ quê',sub:'Nông thôn',type:'rural',width:960,left:'lang',right:'pho',
    buildings:[
      {id:'market',kind:'stall',x:40,w:200,h:58,o:{sign:'MARKET'}},
      {id:'teahouse',kind:'shop',x:280,w:100,h:66,o:{texture:'wood',wall:P.wood2,roof:'tile',roofColor:P.roof,sign:'TEA',signBg:P.red,signFg:P.gold2,front:'awning',awningA:P.cream,awningB:P.green,cols:2,curtain:P.red}},
      {id:'warehouse',kind:'shop',x:410,w:124,h:70,o:{texture:'wood',wall:P.wood,roof:'gable',roofColor:P.flat,front:'garage',sign:'STOCK',signBg:P.cream,cols:3}}],
    props:[['lamp',262],['cart',560,'BANH MI'],['cart',630,'CHE'],['tree',700],['bus',760],['tree',830],['bushes',880]],
    npcs:[['vendor',120],['fruit',200],['keeper',470],['trader',600]],traffic:[['pickup',P.gold],['scooter',P.red],['truck',P.teal]]},
  pho:{name:'Phố Mầm',sub:'Thị trấn',type:'town',width:1220,left:'choque',right:'hoc',
    buildings:[
      {id:'bakery',kind:'shop',x:20,w:110,h:86,o:{texture:'brick',wall:P.brick,roof:'tile',roofColor:P.roof,sign:'BAKERY',awningA:P.cream,awningB:P.roof,cols:3}},
      {id:'cafe',kind:'shop',x:170,w:104,h:80,o:{texture:'siding',wall:P.teal,neon:P.neon,sign:'CAFE',awningA:P.cream,awningB:P.teal2,door:P.wood2,sill:P.teal2,cols:2}},
      {id:'mart',kind:'shop',x:290,w:100,h:74,o:{wall:P.white,front:'glass',sign:'MART 24H',signBg:P.blue,signFg:'#ffffff',cols:3,winH:8}},
      {id:'books',kind:'shop',x:470,w:92,h:80,o:{texture:'wood',wall:P.wood,roof:'gable',roofColor:P.purple,sign:'BOOKS',signBg:P.gold2,awningA:P.green,awningB:P.cream,cols:2,door:P.green}},
      {id:'marketing',kind:'shop',x:590,w:116,h:100,o:{texture:'tile',wall:P.cream2,front:'glass',sign:'STUDIO',neon:P.neon2,floors:2,cols:3}}],
    props:[['bins',140],['lamp',282],['bus',410],['hydrant',570],['cart',730,'BANH MI'],['lamp',790],['tree',840],['billboard',890,'SALE'],['tree',980],['lamp',1050],['tree',1120]],
    npcs:[['baker',60],['neighbor',230],['mail',660],['bookish',520]],traffic:[['sedan',P.red],['taxi','#e0b040'],['bus',P.teal],['van',P.white],['scooter',P.pink]]},
  hoc:{name:'Khu học & khám',sub:'Thành thị',type:'city',width:1120,left:'pho',right:'trungtam',
    buildings:[
      {id:'school',kind:'shop',x:30,w:170,h:92,o:{wall:P.cream,roof:'tile',roofColor:P.green,front:'double',door:P.green,sign:'SCHOOL',signBg:P.green,signFg:P.gold2,floors:2,cols:5,tower:true}},
      {id:'accounting',kind:'shop',x:240,w:110,h:110,o:{texture:'tile',wall:P.white2,front:'glass',sign:'OFFICE',signBg:P.purple,signFg:P.gold2,floors:3,cols:3,floorH:20}},
      {id:'clinic',kind:'shop',x:380,w:170,h:98,o:{wall:P.white,front:'glass',sign:'HOSPITAL',signBg:P.teal,signFg:'#ffffff',floors:2,cols:6,cross:true}},
      {id:'pharmacy',kind:'shop',x:580,w:90,h:72,o:{wall:P.white,sign:'PHARMACY',signBg:P.green,signFg:'#ffffff',awningA:P.white,awningB:P.green,cols:2,cross:true}}],
    props:[['lamp',215],['tree',365],['lamp',565],['bus',700],['bench',760],['tree',820],['tree',900],['lamp',960],['tree',1040]],
    npcs:[['teacher',110],['student',160],['nurse',470]],traffic:[['sedan',P.blue],['ambulance',P.white],['bus',P.teal],['taxi','#e0b040'],['scooter',P.green]]},
  trungtam:{name:'Trung tâm',sub:'Thành thị',type:'city',width:1060,left:'hoc',right:'vuichoi',
    buildings:[
      {id:'bank',kind:'shop',x:30,w:140,h:96,o:{wall:P.white2,front:'columns',sign:'BANK',signBg:P.gold,signFg:P.ink,cols:4}},
      {id:'flat',kind:'shop',x:200,w:120,h:116,o:{wall:P.roof2,floors:4,cols:3,floorH:20,balcony:true,front:'double',door:P.teal,sign:'HOME',signBg:P.cream}},
      {id:'transport',kind:'shop',x:400,w:160,h:70,o:{wall:P.teal,front:'glass',sign:'BUS STATION',signBg:P.blue,signFg:'#ffffff',cols:4}}],
    props:[['billboard',340,'NEW'],['lamp',380],['fountain',600],['tree',680],['bench',730],['lamp',790],['tree',850],['tree',940],['lamp',1000]],
    npcs:[['driver',470],['mail',100],['trader',640]],traffic:[['sedan',P.purple2],['taxi','#e0b040'],['bus',P.teal],['sedan',P.green],['van',P.white]]},
  vuichoi:{name:'Khu vui chơi',sub:'Thành thị',type:'city',width:1040,left:'trungtam',right:'cang',
    buildings:[
      {id:'cinema',kind:'shop',x:30,w:140,h:100,o:{wall:P.purple,front:'columns',neon:P.gold2,sign:'CINEMA',cols:3}},
      {id:'arcade',kind:'shop',x:200,w:130,h:90,o:{texture:'siding',wall:P.purple2,front:'glass',neon:P.neon2,sign:'GAME ZONE',cols:3}},
      {id:'noodle',kind:'shop',x:360,w:100,h:74,o:{texture:'wood',wall:P.wood,roof:'tile',roofColor:P.red,sign:'NOODLE',signBg:P.red,signFg:P.gold2,awningA:P.red,awningB:P.gold,cols:2,lanterns:true}}],
    props:[['lamp',180],['lamp',345],['tree',490],['fountain',540],['bench',600],['tree',660],['palm',720],['bench',770],['tree',840],['lamp',900],['tree',980]],
    npcs:[['guest',100],['student',260],['vendor',400]],traffic:[['sedan',P.red],['taxi','#e0b040'],['scooter',P.blue],['van',P.white]]},
  cang:{name:'Bến cảng',sub:'Ven biển',type:'coast',width:900,left:'vuichoi',right:null,
    buildings:[
      {id:'seafood',kind:'shop',x:30,w:120,h:80,o:{texture:'siding',wall:P.teal2,roof:'tile',roofColor:P.teal,sign:'SEAFOOD',signBg:P.cream,signFg:P.teal,awningA:P.white,awningB:P.blue,cols:3}},
      {id:'fishmarket',kind:'stall',x:180,w:160,h:54,o:{sign:'FISH',roof:P.blue,goods:[[P.stone,P.sea2],[P.neon,P.white],[P.stone2,P.glass2]]}}],
    hotspots:[{id:'dock',x:470}],
    props:[['palm',360],['pier',390,170],['boat',600],['palm',700],['bench',760],['palm',840]],
    npcs:[['driver',90],['keeper',260]],traffic:[['truck',P.teal],['scooter',P.gold],['van',P.white]]}
};
const MAP_ORDER=['dong','lang','choque','pho','hoc','trungtam','vuichoi','cang'];

/* ---------- Nội thất: mỗi nơi một kiểu ---------- */
/* items: [tên đồ, x, y, ...tham số]; spots: điểm tương tác (topic: bàn học, view: mở bảng, activity: hội thoại, unit: bài lộ trình). */
const deskSpots=[[50,82],[120,82],[190,82]];
function studyRoom(wall,floor,deskColor,extra=[]){
  return {wall,floor,items:[['window',20,12],['board',94,10,'LEARN'],['window',192,12],['bookcase',12,ROOM.WALL],['bookcase',198,ROOM.WALL],
    ...deskSpots.map(([x,y])=>['desk',x-23,y-14,deskColor]),['plant',16,140],['plant',208,140],['rug',100,150,40,12,P.teal],...extra]};
}
const ROOMS={
  home:{wall:['wood',P.wood],floor:['planks',P.wood2,tone(P.wood2,-.08)],npc:'grandma',npcAt:[150,84],
    items:[['window',20,12],['clock',60,14],['painting',84,14,P.teal],['fireplace',100,ROOM.WALL-26],['shelf',150,22],['window',196,12],
      ['bed',16,ROOM.WALL+6,P.green2],['rug',70,110,56,22,P.red],['table',150,104],['chair',140,106],['chair',170,106],['sofa',170,ROOM.WALL+4,P.teal],['plant',200,140],['cat',86,120]],
    spots:[{x:150,y:100,label:'Trò chuyện với bà Mận',view:'home'},{x:58,y:120,label:'Ôn từ trước khi ngủ',view:'review'}]},
  vocabulary:{...studyRoom(['stripes',P.green2,P.cream],['planks',P.wood2,tone(P.wood2,-.1)],P.wood)},
  conversation:{...studyRoom(['stripes',P.pink2,P.cream],['carpet',P.pink2,P.pink],P.wood2,[['sofa',90,125,P.pink]])},
  marketing:{...studyRoom(['plaster',P.cream2],['tiles',P.white,P.white2],P.white2,[['tv',100,120]])},
  accounting:{...studyRoom(['tiles',P.white2],['carpet',P.flat2,P.flat],P.flat,[['vault',100,120]])},
  school:{wall:['plaster',P.cream],floor:['planks',P.wood2,tone(P.wood2,-.1)],npc:'teacher',npcAt:[120,56],
    items:[['window',16,12],['board',94,8,'ABC 123'],['window',196,12],['clock',170,14],['bookcase',12,ROOM.WALL],
      ...[0,1,2].flatMap(r=>[0,1,2].map(i=>['schoolDesk',44+i*56,96+r*20])),['plant',208,140],['rug',100,150,40,12,P.blue]],
    spots:[{x:120,y:76,topic:0},{x:60,y:100,topic:1},{x:180,y:100,topic:2}]},
  clinic:{wall:['tiles',P.white],floor:['tiles',P.white,P.white2],npc:'nurse',npcAt:[120,60],
    items:[['window',20,12],['painting',90,14,P.green2],['clock',130,14],['window',192,12],['counter',75,66,90,P.white2],['register',112,62],
      ['hospitalBed',16,90],['hospitalBed',188,90],['plant',20,146],['fridge',200,ROOM.WALL,P.white],['rug',100,150,40,12,P.teal]],
    spots:[{x:120,y:94,topic:0},{x:60,y:126,topic:1}]},
  teahouse:{wall:['wood',P.wood3],floor:['planks',P.wood,tone(P.wood,-.1)],items:[['window',20,12],['painting',80,14,P.red],['window',192,12],['shelf',120,22,[P.green2,P.cream,P.gold]],['counter',140,ROOM.WALL+6,84,P.wood2],
      ['table',40,90,P.wood2],['chair',30,92],['chair',60,92],['table',90,122,P.wood2],['chair',80,124],['chair',110,124],['table',40,140,P.wood2],['plant',200,140],['rug',100,152,40,10,P.green]]},
  bakery:{wall:['brick',P.brick],floor:['checker',P.cream,P.roof2],items:[['oven',16,ROOM.WALL-14],['oven',50,ROOM.WALL-14],['menu',100,8],['shelf',150,22,[P.gold,P.gold2,'#d9a060']],['counter',120,ROOM.WALL+6,100,P.wood],['display',150,ROOM.WALL+4,[P.gold,P.pink,'#d9a060',P.cream]],
      ['table',40,100],['chair',30,102],['chair',60,102],['table',70,134],['chair',60,136],['chair',90,136],['plant',208,140]]},
  cafe:{wall:['wood',P.wood],floor:['checker',P.cream,P.teal2],items:[['window',16,12],['menu',72,10],['shelf',120,22],['window',192,12],['counter',120,ROOM.WALL+6,104,P.wood],['espresso',130,ROOM.WALL-4],['display',160,ROOM.WALL-2],
      ['table',30,90],['chair',20,92],['chair',50,92],['table',76,118],['chair',66,120],['chair',96,120],['table',30,140],['chair',20,142],['chair',50,142],['table',150,130],['chair',140,132],['chair',170,132],['plant',8,56],['plant',210,96]]},
  mart:{wall:['plaster',P.white],floor:['tiles',P.white,P.white2],items:[['fridge',16,ROOM.WALL-14,P.white],['fridge',38,ROOM.WALL-14,P.white],['fridge',60,ROOM.WALL-14,P.white],['shelf',100,22,[P.red,P.gold,P.blue2,P.green2]],['shelf',160,22,[P.pink,P.gold2,P.neon2,P.red]],
      ['shelf',30,92,[P.red,P.gold,P.blue2]],['shelf',30,118,[P.green2,P.pink,P.gold2]],['shelf',100,92,[P.neon,P.white,P.gold]],['shelf',100,118,[P.blue,P.red,P.cream]],['counter',170,ROOM.WALL+30,60,P.blue],['register',190,ROOM.WALL+26]]},
  books:{wall:['wood',P.wood3],floor:['planks',P.wood2,tone(P.wood2,-.12)],items:[['bookcase',10,8],['bookcase',42,8],['bookcase',74,8],['bookcase',140,8],['bookcase',172,8],['bookcase',204,8],['lamp',110,40],
      ['table',40,100,P.wood2],['chair',30,102,P.green],['chair',60,102,P.green],['table',90,130,P.wood2],['chair',80,132,P.green],['counter',150,100,70,P.wood],['register',180,96],['rug',96,150,48,10,P.green]]},
  pharmacy:{wall:['tiles',P.white],floor:['tiles',P.white,P.green2],items:[['shelf',16,22,[P.white,P.green2,P.red]],['shelf',76,22,[P.blue2,P.white,P.gold2]],['shelf',140,22,[P.green2,P.pink,P.white]],['counter',70,ROOM.WALL+22,100,P.white2],['register',110,ROOM.WALL+18],['plant',16,140],['plant',206,140]]},
  bank:{wall:['plaster',P.cream2],floor:['checker',P.white,P.white2],items:[['clock',110,12],['painting',40,14,P.gold],['painting',180,14,P.blue],['counter',30,ROOM.WALL+10,180,P.wood],['register',60,ROOM.WALL+6],['register',160,ROOM.WALL+6],['vault',190,110],['sofa',20,120,P.red],['plant',100,140]]},
  flat:{wall:['stripes',P.cream,P.cream2],floor:['planks',P.wood2,tone(P.wood2,-.1)],items:[['window',20,12],['window',60,12],['tv',110,14],['painting',170,14,P.pink],['bed',196,ROOM.WALL+4,P.blue2],['sofa',100,80,P.teal],['rug',96,104,60,22,P.gold],
      ['fridge',16,ROOM.WALL,P.white],['counter',40,ROOM.WALL+8,40,P.white2],['plant',160,140],['bookcase',196,108]],
    spots:[{x:40,y:96,label:'Mở tủ đồ',view:'avatars'},{x:124,y:118,label:'Xem lộ trình học',view:'path'},{x:200,y:100,label:'Ôn tập trước khi ngủ',view:'review'}]},
  cinema:{wall:['dark',P.purple],floor:['carpet',P.red,tone(P.red,-.2)],items:[['screen',60,8],['seats',14,70,P.red],['seats',124,70,P.red],['counter',150,126,70,P.purple2],['display',165,120,[P.gold2,P.gold,P.white,P.gold2]],['lamp',10,110]]},
  arcade:{wall:['dark',P.purple],floor:['checker',P.purple,'#1f1a24'],items:[...[0,1,2,3,4,5].map(i=>['machine',14+i*36,ROOM.WALL-14,[P.purple2,P.red,P.blue,P.green,P.pink,P.teal][i]]),['machine',20,100,P.red],['machine',200,100,P.blue],['counter',90,110,60,P.flat],['register',112,106]]},
  noodle:{wall:['wood',P.wood],floor:['tiles',P.cream2,P.cream],items:[['menu',20,10],['painting',80,14,P.red],['shelf',130,22,[P.white,P.red,P.cream]],['counter',120,ROOM.WALL+6,100,P.wood3],
      ['table',30,96,P.red],['chair',20,98,P.white],['chair',50,98,P.white],['table',80,124,P.red],['chair',70,126,P.white],['chair',100,126,P.white],['table',30,144,P.red],['chair',20,146,P.white],['chair',50,146,P.white],['plant',208,140]]},
  seafood:{wall:['plaster',P.teal2],floor:['tiles',P.sand,tone(P.sand,-.1)],items:[['window',16,12],['net',70,10],['window',192,12],['tank',120,ROOM.WALL-12],['counter',160,ROOM.WALL+10,64,P.wood2],
      ['table',30,96,P.blue2],['chair',20,98,P.red],['chair',50,98,P.red],['table',90,120,P.blue2],['chair',80,122,P.red],['chair',110,122,P.red],['table',40,144,P.blue2],['chair',30,146,P.red],['chair',60,146,P.red],['crates',190,130]]}
};
/* Quán xá: bàn quầy để hội thoại, bảng để học bài lộ trình liên quan. */
for(const [id,venue] of Object.entries(venues)){
  const room=ROOMS[id];if(!room||room.spots)continue;
  room.npc=venue.npc;room.npcAt=room.npcAt??[170,ROOM.WALL+2];
  room.spots=[{x:room.npcAt[0],y:room.npcAt[1]+30,label:'Nói chuyện với '+venue.who,activity:id},{x:60,y:76,label:'Học bài: '+(pathUnits.find(u=>u.id===venue.unit)?.title??''),unit:venue.unit}];
}
