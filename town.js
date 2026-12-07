/* Local map coordinates, livestock, and the town's conversation scenes. */
const townBounds={left:-92,top:-136,right:492,bottom:332};
const waterwayPolygon=[[289,-144],[322,-144],[313,-48],[292,0],[279,26],[285,44],[303,55],[334,61],
  [386,77],[442,96],[496,102],[496,130],[445,125],[384,108],[337,90],[300,82],[276,70],
  [256,51],[249,30],[263,-1],[285,-48]];
const townBridge=[403,79,426,140];
const civicRooms={
  school:{name:'Trường Suối Mầm',pin:[451,176],entry:[451,189],scene:[449,146],
    roof:'#6B789A',wall:'#EBE4CB',rug:'#99AFCC',accent:'#4B628C',
    topics:[{title:'Gặp cô Hà',npc:'teacher'},{title:'Hỏi giờ học',activity:'school'},{title:'Lời thoại với bạn',duo:true}]},
  clinic:{name:'Bệnh viện Hoa Sương',pin:[389,63],entry:[385,68],scene:[388,34],
    roof:'#72A495',wall:'#D9EBDC',rug:'#A9D1B7',accent:'#477A70',
    topics:[{title:'Gặp y tá Vy',npc:'nurse'},{title:'Hỏi đường trong viện',activity:'clinic'}]}
};
const townPlaces={
  ...civicRooms,
  ranch:{name:'Trại Đồi Cỏ',pin:[15,258],entry:[14,267],scene:[5,230]},
  transport:{name:'Bến xe',pin:[186,229],entry:[190,237],scene:[184,208]}
};
const townWalls=[
  [420,113,480,167],[360,6,421,54],[-54,216,-4,246],[165,199,204,223]
];
const livestock={
  hen:{label:'Gà mái',buy:6,sell:4,product:'egg',produce:'Trứng',price:5},
  cow:{label:'Bò sữa',buy:16,sell:11,product:'milk',produce:'Sữa',price:10},
  sheep:{label:'Cừu',buy:12,sell:8,product:'wool',produce:'Len',price:8},
  duck:{label:'Vịt',buy:8,sell:5,product:'duckEgg',produce:'Trứng vịt',price:6}
};
const feedDuration=18000;
const animalsLimit=12;
const fixedTownResidents={
  grandma:{name:'Bà Mận',sprite:'grandma',path:[[101,114],[108,116],[100,121]],line:'Hội chợ sắp tới rồi!',portrait:'grandma'},
  vendor:{name:'Chị Nhi',sprite:'vendor',path:[[206,102],[214,105],[230,104]],line:'Rau mới hái đây!',portrait:'seller'},
  keeper:{name:'Anh Tín',sprite:'keeper',path:[[275,173],[280,184],[270,179]],line:'Kho có đơn mới!',portrait:'player'},
  driver:{name:'Chú Lâm',sprite:'driver',path:[[160,223],[154,228],[155,238]],line:'Xe đi trường sắp đón!',portrait:'player'},
  nurse:{name:'Y tá Vy',sprite:'nurse',path:[[429,61],[436,68],[428,69]],line:'Quầy tiếp đón bên này.',portrait:'seller'},
  teacher:{name:'Cô Hà',sprite:'teacher',path:[[435,187],[428,190],[438,198]],line:'Các em nhớ xem giờ học nhé.',portrait:'grandma'},
  rancher:{name:'Chị Thảo',sprite:'rancher',path:[[-9,254],[-7,262],[-14,270]],line:'Đàn gà đang chờ ăn.',portrait:'seller'},
  student:{name:'Bé Bắp',sprite:'student',path:[[220,111],[226,119],[218,129],[207,117]],line:'Con muốn mua táo!',portrait:'player'},
  fruit:{name:'Cô Lựu',sprite:'vendor',path:[[247,109],[250,118],[237,125]],line:'Mời thử một miếng nhé.',hue:35,portrait:'seller'},
  baker:{name:'Chú Phúc',sprite:'keeper',path:[[169,109],[181,105],[190,99]],line:'Bánh vừa ra lò!',hue:-30,portrait:'player'},
  neighbor:{name:'Chị Sen',sprite:'rancher',path:[[189,131],[201,122],[210,134]],line:'Đi chợ trước khi trời tối.',hue:24,portrait:'seller'},
  mail:{name:'Bạn An',sprite:'student',path:[[177,148],[198,155],[220,154]],line:'Bạn nhận thư nhé!',hue:-38,portrait:'player'},
  trader:{name:'Anh Duy',sprite:'driver',path:[[261,107],[252,128],[242,137]],line:'Chút nữa xe hàng tới.',hue:16,portrait:'player'},
  guest:{name:'Bạn Mai',sprite:'nurse',path:[[119,103],[132,108],[139,120]],line:'Nhà học ở đầu ngõ.',hue:-28,portrait:'seller'},
  bookish:{name:'Bạn Yến',sprite:'teacher',path:[[98,-83],[77,-80],[76,-53]],line:'Mình tìm bàn hội thoại.',hue:19,portrait:'grandma'}
};
const townChats={
  grandma:[
    ['Bà Mận','Lúc gia đình mình còn bán hàng ở hội chợ, cô Hà thường giúp viết giấy mời.'],
    ['Bạn','Con sẽ giúp mở lại quầy cũ, rồi ghé trường gặp cô Hà.'],
    ['Bà Mận','Ừ, cứ bắt đầu bằng mẻ cà rốt đầu tiên. Sau hội chợ, cả làng sẽ nhờ con một chuyến giao hàng.']
  ],
  vendor:[
    ['Chị Nhi','Quầy trường học đặt trứng cho buổi họp chợ. Chị sẽ chừa một giỏ cho chuyến giao của em.'],
    ['Bạn','Em có thể mua thêm thức ăn cho vật nuôi ở đâu?'],
    ['Chị Nhi','Chị Thảo có bán ngay ở trại. Cho ăn xong, cứ rảnh thì quay lại thu trứng.']
  ],
  keeper:[
    ['Anh Tín','Sổ này ghi mỗi đơn một dòng. Em có thể giúp anh đối chiếu phiếu trước khi xe tới.'],
    ['Bạn','Nếu số hàng thực tế khác số trên phiếu thì sao?'],
    ['Anh Tín','Ghi nhận chênh lệch rồi báo lại. Mình kiểm kỹ trước khi xuất hàng.']
  ],
  driver:[
    ['Chú Lâm','Xe vàng của chú chạy qua trường, bệnh viện và trại mỗi ngày.'],
    ['Bạn','Chú đưa cháu tới đầu ngõ được không?'],
    ['Chú Lâm','Được. Chọn điểm xuống ở bến, chú tính 2 xu một chuyến.']
  ],
  teacher:[
    ['Cô Hà','Các bạn nhỏ sẽ dựng gian hàng ở hội chợ. Cô cần gửi danh sách gian hàng sang bệnh viện để họ biết giờ hỗ trợ.'],
    ['Bạn','Để em đem giấy mời qua cho y tá Vy.'],
    ['Cô Hà','Cảm ơn em. Bạn nhỏ ở lớp cũng muốn tập hỏi giờ học bằng ngoại ngữ.']
  ],
  nurse:[
    ['Y tá Vy','À, giấy mời từ trường! Chị sẽ chuẩn bị bàn tiếp đón cho lễ hội.'],
    ['Bạn','Còn giỏ trứng đặt ở chợ thì sao ạ?'],
    ['Y tá Vy','Em mang một quả trứng gà tới chị Nhi để xác nhận chuyến giao đầu tiên nhé.']
  ],
  rancher:[
    ['Chị Thảo','Chào mừng tới Đồi Cỏ. Gà, bò, cừu và vịt đều ăn cám ở máng bên hàng rào.'],
    ['Bạn','Cho ăn xong mình thu được gì?'],
    ['Chị Thảo','Tùy con. Gà và vịt cho trứng, bò cho sữa, cừu cho len. Các quầy ở chợ sẽ thu mua.']
  ],
  student:[
    ['Bé Bắp','Em đang làm biển cho gian hàng lớp. Chị Nhi bảo tập hỏi giá trước khi bán táo.'],
    ['Bạn','Hay mình luyện cùng nhau một lượt?'],
    ['Bé Bắp','Dạ! Anh chị hỏi bằng ngoại ngữ, em sẽ chọn câu đáp.']
  ]
};
const townActivities={
  school:{title:'Hỏi giờ ở trường',turns:[
    {speaker:'Cô Hà',line:['Good morning!','좋은 아침이에요!'],expect:['Good morning, teacher.','선생님, 안녕하세요.'],meaning:'Chào cô ạ.',wrong:[['It is over there.','저쪽에 있어요.'],['I need a receipt.','영수증이 필요해요.']]},
    {speaker:'Cô Hà',line:['Did you see the schedule?','시간표를 봤어요?'],expect:['What time does class start?','수업은 몇 시에 시작해요?'],meaning:'Mấy giờ bắt đầu học ạ?',wrong:[['How much is this?','이거 얼마예요?'],['I would like milk.','우유를 주세요.']]},
    {speaker:'Cô Hà',line:['Class starts at nine.','수업은 아홉 시에 시작해요.'],expect:['Thank you. See you at nine!','감사합니다. 아홉 시에 봬요!'],meaning:'Cảm ơn cô. Hẹn gặp lúc chín giờ!',wrong:[['It is out of stock.','품절이에요.'],['Can I pay by card?','카드로 결제할 수 있어요?']]}
  ]},
  clinic:{title:'Hỏi đường trong viện',turns:[
    {speaker:'Y tá Vy',line:['Hello. How can I help you?','안녕하세요. 무엇을 도와드릴까요?'],expect:['Where is the reception desk?','접수처는 어디에 있나요?'],meaning:'Quầy tiếp đón ở đâu ạ?',wrong:[['I want to sell eggs.','달걀을 팔고 싶어요.'],['What time is the bus?','버스는 몇 시에 와요?']]},
    {speaker:'Y tá Vy',line:['It’s next to the stairs.','계단 옆에 있어요.'],expect:['Do I go straight?','쭉 가면 되나요?'],meaning:'Tôi đi thẳng phải không ạ?',wrong:[['This costs two coins.','이건 동전 두 개예요.'],['I bought some carrots.','당근을 샀어요.']]},
    {speaker:'Y tá Vy',line:['Yes, I’ll show you.','네, 안내해 드릴게요.'],expect:['Thank you for your help.','도와주셔서 감사합니다.'],meaning:'Cảm ơn bạn đã giúp tôi.',wrong:[['No more apples.','사과가 더 없어요.'],['Class is over.','수업이 끝났어요.']]}
  ]},
  marketChat:{title:'Khách ghé quầy',turns:[
    {speaker:'Bé Bắp',line:['Do you sell apples here?','여기서 사과를 파나요?'],expect:['Yes, how many would you like?','네, 몇 개 드릴까요?'],meaning:'Có. Bạn muốn mua mấy quả?',wrong:[['Class is at nine.','수업은 아홉 시예요.'],['That is the hospital.','저기는 병원이에요.']]},
    {speaker:'Bé Bắp',line:['Two, please. How much are they?','두 개 주세요. 얼마예요?'],expect:['Two apples are four coins.','사과 두 개는 동전 네 개예요.'],meaning:'Hai quả táo giá bốn xu.',wrong:[['Go past the stairs.','계단을 지나가세요.'],['We need the invoice.','송장이 필요해요.']]},
    {speaker:'Bé Bắp',line:['Can I pay by card?','카드로 결제할 수 있어요?'],expect:['Yes, of course.','네, 물론이죠.'],meaning:'Vâng, tất nhiên rồi.',wrong:[['It is raining.','비가 와요.'],['I also live here.','저도 여기 살아요.']]}
  ]}
};
function inTownWater(x,y){
  const [left,top,right,bottom]=townBridge;
  if(x>=left&&x<=right&&y>=top&&y<=bottom)return false;
  let inside=false;
  for(let i=0,j=waterwayPolygon.length-1;i<waterwayPolygon.length;j=i++){
    const [ax,ay]=waterwayPolygon[i],[bx,by]=waterwayPolygon[j];
    if((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
function townDefaultProgress(){
  return {feed:2,animals:[{id:'hen-home',type:'hen',readyAt:0}],stock:{egg:0,milk:0,wool:0,duckEgg:0},story:0,activities:{}};
}
function prepareTownProgress(){
  const empty=townDefaultProgress();
  state.town={...empty,...state.town,stock:{...empty.stock,...state.town?.stock}};
}
function townStoryStep(){
  return [
    ['Mở quầy hội chợ của bà Mận.','square'],
    ['Gặp cô Hà để nhận giấy mời.','school'],
    ['Đưa giấy mời cho y tá Vy.','clinic'],
    ['Giao 1 trứng gà cho chị Nhi.','market'],
    ['Chuyến giao đầu tiên đã hoàn thành.','ranch']
  ][state.festival?state.town.story+1:0];
}
let activeTownNpc='grandma';
function talkTownNpc(id,bypass=false){
  activeTownNpc=id;
  if(!bypass && dialog.open && view!=='townNpc'){
    subPanel(fixedTownResidents[id].name,'');
    renderTownConversation();
    return;
  }
  openView('townNpc');
}
function townNpcView(){
  panel(fixedTownResidents[activeTownNpc].name,'');
  renderTownConversation();
}
function renderTownConversation(){
  const id=activeTownNpc,npc=fixedTownResidents[id];
  const portrait=document.createElement('canvas');
  portrait.width=68;portrait.height=74;portrait.className='story-portrait';
  portrait.setAttribute('aria-hidden','true');
  drawTownPortrait(portrait,npc);
  content.prepend(portrait);
  const script=townChats[id]??[[npc.name,npc.line]];
  const log=group('town-chat');log.setAttribute('role','log');
  let cursor=0;
  const next=action('Tiếp lời →',()=>{
    addLine();
    if(cursor===script.length)showNpcActions(next);
  });
  function addLine(){
    const [who,words]=script[cursor++];
    const bubble=document.createElement('div');
    bubble.className=who==='Bạn'?'chat-player':'chat-npc';
    const name=document.createElement('strong');
    name.textContent=who;
    const line=document.createElement('p');
    line.textContent=words;
    bubble.append(name,line);log.append(bubble);
  }
  function showNpcActions(button){
    button.hidden=true;
    if(id==='teacher')content.append(action('Trao đổi với cô Hà',takeSchoolLetter));
    if(id==='nurse')content.append(action('Trao giấy mời',deliverClinicLetter));
    if(id==='vendor')content.append(action('Giao 1 trứng gà',deliverMarketEgg));
    if(id==='student')content.append(action('Luyện hội thoại',()=>startTownActivity('marketChat')));
    if(id==='driver')content.append(action('Xem chuyến xe',()=>openView('transport')));
    if(id==='rancher')content.append(action('Vào trại chăn nuôi',()=>openView('ranch')));
  }
  content.append(next);
  addLine();
  if(script.length===1)showNpcActions(next);
}
function advanceTownStory(expected,notice,reward=0){
  if(!state.festival){message('Mở quầy hội chợ của bà Mận trước nhé.');return false;}
  if(state.town.story!==expected){message(state.town.story>expected?'Việc này đã xong rồi.':'Xem nhiệm vụ để biết bước tiếp theo.');return false;}
  state.town.story++;state.coins+=reward;commit();message(notice);
  return true;
}
function takeSchoolLetter(){
  if(advanceTownStory(0,'Đã nhận giấy mời. Mang qua cho y tá Vy nhé.'))content.append(action('Tìm bệnh viện',()=>travelTownTo('clinic'),'small'));
}
function deliverClinicLetter(){
  if(advanceTownStory(1,'Y tá Vy đã nhận giấy. Giờ giao trứng cho chị Nhi.'))content.append(action('Tìm trại chăn nuôi',()=>travelTownTo('ranch'),'small'));
}
function deliverMarketEgg(){
  if(state.festival&&state.town.story===2&&!state.town.stock.egg){message('Cần thu một quả trứng gà ở trại trước.');return;}
  if(!state.festival||state.town.story!==2){advanceTownStory(2,'');return;}
  state.town.stock.egg--;
  advanceTownStory(2,'Đã giao trứng. Hoàn thành chuyến giao đầu tiên! +18 xu',18);
}
function travelTownTo(place){
  if(dialog.open)dialog.close();
  if(roomId)leaveStudyHouse();
  goTo(...villagePlaces[place].entry,place);
}
function startTownActivity(id){
  const activity=townActivities[id];
  let index=0;
  function step(){
    const item=activity.turns[index];
    const phrase=words=>words[state.language==='ko'?1:0];
    const answer=phrase(item.expect);
    quiz(activity.title+' · '+(index+1)+'/'+activity.turns.length,
      item.speaker+': “'+phrase(item.line)+'”',answer,[answer,...item.wrong.map(phrase)],()=>{
        index++;
        if(index<activity.turns.length){step();return;}
        const first=!state.town.activities[id];
        if(first){state.town.activities[id]=true;state.xp+=15;commit();}
        subPanel('Hội thoại hoàn thành',first?'Bạn đã đáp đúng ba lượt. +15 XP.':'Bạn đã đáp đúng cả ba lượt.');
        content.append(action('Quay về',backFromGame));
      },answer+' — '+item.meaning);
  }
  step();
}
function stockText(){
  return Object.values(livestock).map(item=>item.produce+': '+state.town.stock[item.product]).join(' · ');
}
function ranchView(){
  panel('Trại Đồi Cỏ','Cám: '+state.town.feed+' · '+stockText(),'seller');
  const buttons=group('study-actions');
  buttons.append(action('Mua 3 phần cám · 3 xu',()=>{
    if(state.coins<3)return;
    state.coins-=3;state.town.feed+=3;commit();refreshRanch();
  },'small'),action('Gặp chị Thảo',()=>talkTownNpc('rancher'),'small'));
  buttons.firstElementChild.disabled=state.coins<3;
  const list=group('animal-list');
  for(const animal of state.town.animals){
    const product=livestock[animal.type];
    if(!product)continue;
    const row=document.createElement('div');row.className='animal-card';
    const sprite=document.createElement('canvas');
    sprite.width=42;sprite.height=36;sprite.setAttribute('aria-hidden','true');
    drawLivestock(sprite,animal.type);
    const body=document.createElement('div');
    const label=document.createElement('strong');
    label.textContent=product.label;body.append(label);
    const controls=document.createElement('div');
    controls.className='animal-controls';
    if(!animal.readyAt){
      const feed=action('Cho ăn',()=>{
        if(!state.town.feed||animal.readyAt)return;
        state.town.feed--;animal.readyAt=Date.now()+feedDuration;commit();refreshRanch();
      },'small');
      feed.disabled=!state.town.feed;controls.append(feed);
    }else{
      const claim=action('Thu '+product.produce.toLowerCase(),()=>{
        if(!animal.readyAt||animal.readyAt>Date.now())return;
        state.town.stock[product.product]++;animal.readyAt=0;commit();refreshRanch();
      },'small');
      claim.dataset.readyAt=animal.readyAt;
      toggleHarvestCountdown(claim,animal.readyAt,product.produce);
      controls.append(claim);
    }
    controls.append(action('Bán con · '+product.sell+' xu',()=>{
      if(!state.town.animals.some(item=>item.id===animal.id))return;
      state.town.animals=state.town.animals.filter(item=>item.id!==animal.id);
      state.coins+=product.sell;commit();refreshRanch();
    },'small'));
    body.append(controls);row.append(sprite,body);list.append(row);
  }
  if(!list.children.length){list.textContent='Chuồng đang trống. Mua con giống ở dưới.';}
  const shop=group('trade');
  for(const [type,item] of Object.entries(livestock)){
    const buy=action('Mua '+item.label.toLowerCase()+' · '+item.buy+' xu',()=>{
      if(state.coins<item.buy||state.town.animals.length>=animalsLimit)return;
      state.coins-=item.buy;
      state.town.animals.push({id:crypto.randomUUID(),type,readyAt:0});
      commit();refreshRanch();
    },'small');
    buy.disabled=state.coins<item.buy||state.town.animals.length>=animalsLimit;
    shop.append(buy);
  }
}
function toggleHarvestCountdown(button,readyAt,product){
  const seconds=Math.max(0,Math.ceil((readyAt-Date.now())/1000));
  button.disabled=seconds>0;
  button.textContent=seconds?'Đang ăn · '+seconds+' s':'Thu '+product.toLowerCase();
  button.dataset.product=product;
}
function refreshRanch(){
  ranchView();
  if(!roomId)addLocationScene('ranch');
  content.querySelector('h2').focus({preventScroll:true});
}
function townMarketGoods(){
  const list=group('trade');
  for(const good of Object.values(livestock)){
    const sell=action('Bán '+good.produce.toLowerCase()+' · '+good.price+' xu',()=>{
      if(!state.town.stock[good.product])return;
      state.town.stock[good.product]--;state.coins+=good.price;
      commit();marketView();
    },'small');
    sell.disabled=!state.town.stock[good.product];
    list.append(sell);
  }
  const buttons=group('study-actions');
  buttons.append(action('Trò chuyện với chị Nhi',()=>talkTownNpc('vendor'),'small'),
    action('Mini game: Khách ghé quầy',()=>startTownActivity('marketChat'),'small'));
}
function transportView(){
  panel('Bến xe ven suối','Chú Lâm · “Lên taxi vàng, 2 xu một chuyến.”','player');
  const links=group('travel-list');
  for(const place of ['market','school','clinic','ranch']){
    const button=action('Đến '+villagePlaces[place].name,()=>{
      if(state.coins<2)return;
      state.coins-=2;commit();dialog.close();
      resetPosition(...villagePlaces[place].entry);
      playMapTransition();
      visitPlace(place);
    },'small');
    button.disabled=state.coins<2;
    links.append(button);
  }
  content.append(action('Trò chuyện với chú Lâm',()=>talkTownNpc('driver'),'small'));
}

const duoTurns=[
  {speaker:'Khách',line:['Do you have eggs today?','오늘 달걀 있어요?'],expect:['Yes. How many would you like?','네. 몇 개 드릴까요?'],meaning:'Có. Bạn muốn mấy quả?',wrong:[['Class is over.','수업이 끝났어요.'],['Turn right here.','여기서 오른쪽으로 가세요.']]},
  {speaker:'Chủ quầy',line:['How many would you like?','몇 개 드릴까요?'],expect:['Two eggs, please.','달걀 두 개 주세요.'],meaning:'Cho tôi hai quả trứng.',wrong:[['I am on the bus.','버스를 타고 있어요.'],['The school is closed.','학교가 문을 닫았어요.']]},
  {speaker:'Khách',line:['Two eggs, please. How much?','달걀 두 개 주세요. 얼마예요?'],expect:['That is four coins.','동전 네 개예요.'],meaning:'Bốn xu nhé.',wrong:[['I have a book.','책이 있어요.'],['This is my seat.','제 자리예요.']]},
  {speaker:'Chủ quầy',line:['That is four coins.','동전 네 개예요.'],expect:['Here you are. Thank you!','여기 있습니다. 감사합니다!'],meaning:'Của bạn đây. Cảm ơn!',wrong:[['I am late for class.','수업에 늦었어요.'],['I want to read a story.','이야기를 읽고 싶어요.']]}
];
let townDuo=null;
function resetTownDuo(){townDuo=null;}
function sendTownDuo(packet){
  if(session?.channel?.readyState!=='open')return;
  session.channel.send(JSON.stringify(packet));
}
function refreshTownDuo(){
  if(!dialog.open)return;
  if(view==='townDuo'||(view==='civicTopic'&&civicRooms[roomId]?.topics[roomTopicIndex]?.duo))townDuoView();
}
function completeTownDuo(){
  if(state.town.activities.duo)return;
  state.town.activities.duo=true;
  state.xp+=20;commit();
}
function startTownDuo(){
  if(session?.role!=='host'||!session.joined)return;
  townDuo={id:crypto.randomUUID(),step:0,lang:state.language};
  sendTownDuo({type:'duo-state',...townDuo});
  refreshTownDuo();
}
function duoRole(step){return step%2===0?'guest':'host';}
function acceptDuoAnswer(value,role){
  if(session?.role!=='host'||!townDuo||duoRole(townDuo.step)!==role)return;
  const turn=duoTurns[townDuo.step];
  if(!turn)return;
  const choice=turn.expect[townDuo.lang==='ko'?1:0];
  if(value!==choice){
    if(role==='guest')sendTownDuo({type:'duo-retry',id:townDuo.id,step:townDuo.step});
    else message('Câu đó chưa hợp tình huống. Thử lại nhé.');
    return;
  }
  townDuo.step++;
  sendTownDuo({type:'duo-state',...townDuo});
  if(townDuo.step===duoTurns.length)completeTownDuo();
  refreshTownDuo();
}
function receiveTownDuo(packet){
  if(!session?.joined||typeof packet.id!=='string'||!/^[a-f0-9-]{36}$/.test(packet.id)
    ||!Number.isInteger(packet.step)||packet.step<0||packet.step>duoTurns.length)return;
  if(session.role==='guest'&&packet.type==='duo-state'&&['en','ko'].includes(packet.lang)){
    const isNew=packet.id!==townDuo?.id;
    if(isNew&&packet.step!==0)return;
    if(!isNew&&packet.step!==townDuo.step+1)return;
    townDuo={id:packet.id,step:packet.step,lang:packet.lang};
    if(isNew)message('Bạn mở lượt đối thoại. Vào Bạn bè → Chơi hội thoại hai người.');
    if(townDuo.step===duoTurns.length)completeTownDuo();
    refreshTownDuo();
  }else if(packet.id===townDuo?.id&&packet.step===townDuo.step){
    if(session.role==='host'&&packet.type==='duo-answer'&&typeof packet.answer==='string'&&packet.answer.length<=100){
      acceptDuoAnswer(packet.answer,'guest');
    }else if(session.role==='guest'&&packet.type==='duo-retry'){
      message('Câu đó chưa hợp tình huống. Thử lại nhé.');
    }
  }
}
function townDuoView(){
  if(!session?.joined){
    panel('Hội thoại hai người','Ghép phòng trong Bạn bè, rồi rủ bạn thay phiên đóng vai khách và chủ quầy.');
    content.append(action('Mở Bạn bè',()=>openView('friends')));
    return;
  }
  if(!townDuo||townDuo.step===duoTurns.length){
    panel('Hội thoại hai người',townDuo?'Hai người đã hoàn thành cuộc mua bán.':'Khách và chủ quầy thay phiên chọn câu đáp.');
    if(session.role==='host')content.append(action('Bắt đầu lượt đối thoại',startTownDuo));
    else content.append(document.createTextNode('Đang chờ người tạo phòng bắt đầu.'));
    return;
  }
  const step=townDuo.step,turn=duoTurns[step];
  const index=townDuo.lang==='ko'?1:0;
  panel('Hội thoại hai người · '+(step+1)+'/'+duoTurns.length,turn.speaker+': “'+turn.line[index]+'”');
  if(step>0){
    const previousMeaning=document.createElement('p');
    previousMeaning.textContent='Lượt trước: '+duoTurns[step-1].meaning;
    content.append(previousMeaning);
  }
  if(duoRole(step)!==session.role){
    content.append(document.createTextNode('Đang chờ bạn đáp lời.'));
    return;
  }
  const choices=group('choices');
  const options=shuffle([turn.expect,...turn.wrong]);
  for(const option of options)choices.append(action(option[index],()=>{
    if(townDuo?.step!==step)return;
    if(session.role==='host')acceptDuoAnswer(option[index],'host');
    else sendTownDuo({type:'duo-answer',id:townDuo.id,step,answer:option[index]});
  },'choice'));
}
