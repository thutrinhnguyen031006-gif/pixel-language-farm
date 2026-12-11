const produce=[
  ['Carrot','당근','Cà rốt'],['Apple','사과','Táo'],['Cabbage','양배추','Bắp cải'],['Potato','감자','Khoai tây']
];
const saveKey='lang-mam-v1';
let state={coins:12,seeds:2,carrots:0,plots:[0,0,0,0],harvested:0,sold:0,packed:false,checked:false,festival:false,language:'en',periodMode:'auto',avatar:'mam',xp:0};
try {const saved=JSON.parse(localStorage.getItem(saveKey));if(saved) state={...state,...saved};} catch {}
prepareTownProgress();
prepareGardenProgress();
function prepareGardenProgress(){
  // Bản lưu cũ ghi mỗi ô đất là một số (giai đoạn của cà rốt).
  state.plots=state.plots.map(plot=>typeof plot==='number'?{crop:plot?'carrot':null,stage:plot,perfect:true}:plot);
  const empty=Object.fromEntries(Object.keys(crops).filter(id=>id!=='carrot').map(id=>[id,0]));
  state.seedBag={...empty,...state.seedBag};
  state.crops={...empty,...state.crops};
  state.srs=state.srs??{};
  state.study={right:0,wrong:0,streak:0,lastDay:'',...state.study};
}
const find=id=>document.getElementById(id);
const dialog=find('dialog');
const content=find('content');
let view='', previous='', topic='Giao tiếp', cardPage=0, toastTimer, lastTrigger;
const cardsPerPage=6;
const questionsPerRound=5;
const icon=type=>'<canvas width="20" height="20" data-icon="'+type+'" aria-hidden="true"></canvas>';
const textOf=card=>card[state.language==='ko'?1:0];
const shuffle=list=>list.map(value=>({value,order:Math.random()})).sort((a,b)=>a.order-b.order).map(item=>item.value);
const action=(label,fn,className='action')=>{
  const button=document.createElement('button');
  button.type='button';button.className=className;button.textContent=label;button.onclick=fn;
  return button;
};
function message(text) {
  const status=find(dialog.open?'dialog-toast':'toast');
  find('toast').textContent='';
  find('dialog-toast').textContent='';
  status.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>status.textContent='',3200);
}
function commit() {
  try {localStorage.setItem(saveKey,JSON.stringify(state));} catch {}
  renderHud();
}
function renderHud(){
  find('chapter').textContent=state.town.story===3?'CHƯƠNG 2 · CHUYẾN XE ĐẦU TIÊN':state.festival?'HỘI CHỢ ĐÃ MỞ':'CHƯƠNG 1 · VỀ LÀNG';
  find('counters').innerHTML=[
    ['coin',state.coins,'xu'],['seed',totalSeeds(),'hạt giống'],['carrot',totalCrops(),'nông sản']
  ].map(([type,value,label])=>'<span class="counter" aria-label="'+value+' '+label+'">'+icon(type)+value+'</span>').join('');
  paintIcons(find('counters'));
}
function questsView(){
  panel(state.festival?'Quầy hàng đã mở!':'Mở lại quầy hàng',state.festival?'Hội chợ đã bắt đầu. Ghé chợ và kho để tiếp tục chơi.':'Giúp bà Mận chuẩn bị cho hội chợ mùa thu.','grandma');
  const next=state.harvested===0?'farm':state.sold===0?'market':!state.packed?'warehouse':'square';
  const steps=[
    [state.harvested>0,'Thu hoạch một lứa rau củ'],
    [state.sold>0,'Bán nông sản tại chợ'],
    [state.packed,'Hoàn thành đơn ở kho']
  ];
  const list=group('steps');
  for(const [done,label] of steps){
    const item=document.createElement('div');
    item.className=done?'done':'';
    item.textContent=(done?'✓':'□')+' '+label;
    list.append(item);
  }
  content.append(action(state.festival?'Ghé hội chợ →':'Tiếp tục →',()=>openView(next),'action wide'));
  const heading=document.createElement('h3');
  heading.textContent='Chuyến giao đầu tiên';
  content.append(heading);
  const [description,place]=townStoryStep();
  content.append(action(description+' →',()=>travelTownTo(place),'small'));
}
function panel(title,description='',character=''){
  const portrait=character?'<canvas width="'+chibiWidth+'" height="'+chibiHeight+'" data-icon="'+character+'" aria-hidden="true"></canvas>':'';
  content.innerHTML=(character?'<div class="portrait">'+portrait+'<div>':'')+
    '<h2 id="panel-title" tabindex="-1">'+title+'</h2>'+(description?'<p>'+description+'</p>':'')+(character?'</div></div>':'');
  paintIcons(content);
}
function group(className) {
  const element=document.createElement('div');element.className=className;content.append(element);
  return element;
}
function openView(place) {
  if(!dialog.open){lastTrigger=document.activeElement;dialog.showModal();}
  view=place;previous='';find('back').hidden=true;find('dialog-toast').textContent='';
  drawView();
}
function drawView(){
  const renderers={review:reviewView,home:homeView,farm:farmView,market:marketView,warehouse:warehouseView,square:squareView,study:studyView,quests:questsView,travel:travelView,avatars:avatarView,garden:gardenView,dock:dockView,houses:housesView,roomTopic:roomTopicView,friends:friendsView,ranch:ranchView,transport:transportView,townNpc:townNpcView,civicTopic:civicTopicView,townDuo:townDuoView};
  renderers[view]();
  if(!roomId&&villagePlaces[view]) addLocationScene(view);
  content.querySelector('h2').focus();
}
function backFromGame(){
  if(previous){view=previous;previous='';find('back').hidden=true;drawView();}
}
function subPanel(title,description){
  previous=view;find('back').hidden=false;
  panel(title,description);content.querySelector('h2').focus();
}
function homeView(){
  panel('Nhà bà Mận',state.festival?'“Quầy hàng sáng đèn rồi! Bà tự hào về cháu.”':'“Về đúng lúc rồi! Bà để sẵn hai gói hạt giống. Bán được mẻ cà rốt đầu tiên thì mình sẽ có thêm tiền chuẩn bị quầy.”','grandma');
  content.append(action('Ra vườn →',()=>openView('farm')),action('Trò chuyện với bà',()=>talkTownNpc('grandma'),'small'));
}
let selectedSeed='carrot';
function farmView(){
  panel('Vườn của bạn','Gieo hạt, rồi trả lời đúng câu hỏi '+languageName(state.language)+' để tưới, chăm và thu hoạch. Đúng ngay lần đầu cả ba bước thì được thu gấp đôi.');
  if(!seedStock(selectedSeed))selectedSeed=Object.keys(crops).find(id=>seedStock(id))??selectedSeed;
  const picker=group('selectrow seed-picker');
  picker.setAttribute('aria-label','Chọn hạt để gieo');
  for(const [id,crop] of Object.entries(crops)){
    if(!seedStock(id)&&id!==selectedSeed)continue;
    const button=action('',()=>{selectedSeed=id;farmView();content.querySelector('.seed-picker [aria-pressed="true"]').focus();},'small');
    button.innerHTML=icon(id==='carrot'?'carrot':id)+'<span>'+crop.name+' × '+seedStock(id)+'</span>';
    button.setAttribute('aria-pressed',String(id===selectedSeed));
    picker.append(button);
  }
  const plots=group('plots');
  const stages=[['soil','Gieo hạt'],['seed','Tưới cây'],['sprout','Chăm mầm'],[null,'Thu hoạch']];
  state.plots.forEach((plot,index)=>{
    const [sprite,label]=stages[plot.stage];
    const name=plot.crop?crops[plot.crop].name+' · ':'';
    const button=action('',()=>tend(index),'plot');
    button.innerHTML=icon(sprite??plot.crop)+'<span>'+name+label+'</span>';
    button.setAttribute('aria-label','Ô '+(index+1)+': '+name+label);
    plots.append(button);
  });
  paintIcons(content);
  content.append(action('Sang chợ',()=>openView('market'),'small'));
}
function growPlot(index,title,mode){
  const plot=state.plots[index];
  const [card]=pickCards('Nông trại',1);
  askCard('Nông trại',card,mode,title,()=>{
    plot.stage++;state.xp+=5;commit();
    message((plot.stage===3?crops[plot.crop].name+' đã chín!':'Cây lớn thêm rồi!')+' +5 XP');
    backFromGame();
  },{onResult:firstTry=>{if(!firstTry)plot.perfect=false;}});
}
function tend(index){
  const plot=state.plots[index];
  if(plot.stage===0){
    if(!seedStock(selectedSeed)){message('Hết hạt. Sang chợ để mua thêm.');return;}
    addSeed(selectedSeed,-1);
    state.plots[index]={crop:selectedSeed,stage:1,perfect:true};
    message('Đã gieo hạt '+crops[selectedSeed].name.toLowerCase()+'!');
  }else if(plot.stage===1){
    growPlot(index,'Tưới cây '+crops[plot.crop].name.toLowerCase(),'meaning');return;
  }else if(plot.stage===2){
    growPlot(index,'Chăm mầm '+crops[plot.crop].name.toLowerCase(),canSpeak()?'listen':'reverse');return;
  }else{
    const crop=crops[plot.crop];
    const answer=textOf(crop.card);
    const others=shuffle(Object.values(crops).filter(item=>item!==crop)).slice(0,3).map(item=>textOf(item.card));
    quiz('Thu hoạch '+crop.name.toLowerCase(),'Gọi tên nông sản này bằng '+languageName(state.language)+': '+crop.name,answer,[answer,...others],()=>{
      const amount=plot.perfect?2:1;
      addCrop(plot.crop,amount);state.harvested++;state.xp+=5;
      state.plots[index]={crop:null,stage:0,perfect:true};
      commit();message('Đã thu hoạch '+amount+' '+crop.name.toLowerCase()+(amount>1?' · thưởng gấp đôi!':'')+' +5 XP');
      backFromGame();
    },'',{card:{topic:'Nông trại',card:lessons['Nông trại'].find(card=>card[0]===crop.card[0])},foreign:true,sayAnswer:true,
      onResult:firstTry=>{if(!firstTry)plot.perfect=false;}});
    return;
  }
  commit();farmView();content.querySelectorAll('.plot')[index].focus();
}
function marketView(){
  panel('Chợ làng','Chị Nhi · “Đem rau củ mới hái qua đây, chị mua cho!”','seller');
  const trade=group('trade');
  for(const [id,crop] of Object.entries(crops)){
    const buy=action('Mua hạt '+crop.name.toLowerCase()+' · '+crop.seed+' xu',()=>{
      if(state.coins<crop.seed)return;
      state.coins-=crop.seed;addSeed(id,1);commit();marketView();
      content.querySelector('[data-buy="'+id+'"]').focus();message('Đã mua 1 hạt '+crop.name.toLowerCase()+'.');
    });
    const sell=action('Bán '+crop.name.toLowerCase()+' · '+crop.price+' xu',()=>{
      if(!cropStock(id))return;
      addCrop(id,-1);state.sold++;state.coins+=crop.price;commit();marketView();
      content.querySelector('[data-sell="'+id+'"]').focus();message('Đã bán 1 '+crop.name.toLowerCase()+'.');
    });
    buy.dataset.buy=id;sell.dataset.sell=id;
    buy.disabled=state.coins<crop.seed;sell.disabled=!cropStock(id);
    trade.append(buy,sell);
  }
  content.append(action('Tập hỏi giá',()=>{
    const cards=lessons['Giao tiếp'];
    quiz('Hỏi giá ở chợ','Chọn câu để hỏi “Cái này bao nhiêu tiền?”',textOf(cards[0]),cards.map(textOf),()=>{
      state.xp+=5;commit();message('+5 XP');backFromGame();
    });
  },'small'));
  const activities=group('study-actions');
  activities.append(
    action('Hội thoại ở chợ',()=>practice('Giao tiếp',true),'small'),
    action('Marketing cho quầy',()=>practice('Marketing',true),'small')
  );
  townMarketGoods();
}
function warehouseView(){
  panel('Kho hàng','Anh Tín · “Giúp anh soạn đơn hoặc kiểm phiếu trước khi giao nhé.”','keeper');
  const menu=group('choices');
  menu.append(action('Soạn đơn nông sản →',()=>startMini('pack')));
  menu.append(action('Đối chiếu phiếu hàng →',()=>startMini('audit')));
  menu.append(action('Tình huống kế toán – kiểm toán →',()=>practice('Kế toán – Kiểm toán',true),'small'));
}
function startMini(mode){
  const order=shuffle(produce).slice(0,3);
  let index=0;
  function round(){
    const card=order[index];
    if(mode==='pack'){
      quiz('Soạn đơn · '+(index+1)+'/3','Đơn đặt: '+textOf(card),card[2],produce.map(item=>item[2]),advance);
    }else{
      // The player compares a foreign-language invoice line with the physical stock.
      const expected=index+2;
      const found=index===1?expected+1:expected;
      quiz('Đối chiếu · '+(index+1)+'/3',
        'Phiếu: '+expected+' × '+textOf(card)+' ('+card[2]+'). Kho đếm được '+found+' sản phẩm. Số lượng có khớp không?',
        expected===found?'Khớp số lượng':'Lệch số lượng',['Khớp số lượng','Lệch số lượng'],advance);
    }
  }
  function advance(){
    index++;
    if(index<order.length){round();return;}
    state.coins+=mode==='pack'?5:6;state.xp+=15;
    if(mode==='pack')state.packed=true;else state.checked=true;
    commit();
    subPanel('Hoàn thành!','Đã nhận '+(mode==='pack'?5:6)+' xu và 15 XP.');
    content.append(action('Về kho',backFromGame));
    message('Đã ghi nhận kết quả.');
  }
  round();
}
function squareView(){
  const ready=state.harvested>0&&state.sold>0&&state.packed;
  if(state.festival){
    panel('Hội chợ mùa thu','Bà Mận treo biển gỗ lên quầy mới. Chị Nhi mang hoa tới chúc mừng. Bạn đã hoàn thành chương 1!','grandma');
    content.append(action('Ghé chợ →',()=>openView('market')));return;
  }
  panel('Quảng trường',ready?'Đơn hàng đã sẵn sàng. Bà Mận đang đợi bạn mở quầy!':'Hãy thu hoạch cà rốt, bán ở chợ và soạn một đơn ở kho để mở quầy.');
  if(ready)content.append(action('Mở quầy hội chợ',()=>{
    if(state.festival)return;
    state.festival=true;state.coins+=12;commit();squareView();content.querySelector('h2').focus();message('Hoàn thành chương 1 · +12 xu');
  }));
}
/* opts: card {topic,card} để ghi ôn tập; speak/autoplay/hideText cho nút loa;
   foreign khi đáp án là ngoại ngữ; sayAnswer đọc đáp án khi trả lời đúng; onResult(đúng ngay lần đầu). */
function quiz(title,prompt,answer,options,onContinue,explanation='',opts={}){
  subPanel(title,prompt);
  if(opts.speak&&canSpeak()){
    const row=group('listen-row');
    row.append(speakButton(opts.speak,state.language,opts.hideText?'Nghe lại':'Nghe',opts.hideText));
    if(opts.autoplay)setTimeout(()=>speak(opts.speak),250);
  }
  let missed=false;
  const choices=group('choices');
  const feedback=group('feedback');feedback.setAttribute('role','status');
  const advance=action('Tiếp tục →',()=>{
    advance.disabled=true;
    onContinue();
  },'action wide');advance.hidden=true;
  let solved=false;
  for(const option of shuffle(options)){
    const choice=action(option,()=>{
      if(solved)return;
      if(option!==answer){missed=true;feedback.textContent='Thử lại nhé.';choice.disabled=true;return;}
      solved=true;feedback.textContent=explanation?'✓ '+explanation:'✓ Chính xác!';
      for(const button of choices.children){button.disabled=true;if(button.textContent===answer)button.style.opacity='1';}
      if(opts.card?.card)srsRecord(opts.card.topic,opts.card.card,!missed);
      opts.onResult?.(!missed);
      if(opts.sayAnswer)speak(answer);
      advance.hidden=false;advance.focus();
    },'choice');
    if(opts.foreign)choice.lang=state.language;
    choices.append(choice);
  }
  content.append(advance);
}
function practice(name, useScenarios=false, activity=null){
  const cards=lessons[name];
  const set=useScenarios?scenarios[name]:cards;
  const indices=useScenarios?activity?.scenarios:activity?.cards;
  const pool=indices?indices.map(index=>set[index]):set;
  // Thẻ từ được chọn theo lịch ôn tập: từ đến hạn và từ mới được hỏi trước.
  const order=useScenarios?shuffle(pool).slice(0,questionsPerRound):pickCards(name,questionsPerRound,indices);
  let index=0;
  function renderRound(){
    const title=(activity?.title??name)+' · '+(index+1)+'/'+order.length;
    if(useScenarios){
      const [prompt,...cardIndices]=order[index];
      const replies=cardIndices.map(cardIndex=>textOf(cards[cardIndex]));
      quiz(title,prompt,replies[0],replies,advance,replies[0]+' — '+cards[cardIndices[0]][2],
        {card:{topic:name,card:cards[cardIndices[0]]},foreign:true,sayAnswer:true});
      return;
    }
    askCard(name,order[index],['meaning','meaning','listen','meaning','reverse'][index%5],title,advance);
  }
  function advance(){
    index++;
    if(index<order.length){renderRound();return;}
    const gained=5*order.length;
    state.xp+=gained;commit();
    subPanel('Hoàn thành lượt luyện','Bạn đã hoàn thành '+order.length+' câu và nhận '+gained+' XP.');
    content.append(action('Quay về',backFromGame));
  }
  renderRound();
}
function studyView(){
  const language=state.language==='ko'?'Tiếng Hàn':'Tiếng Anh';
  panel('Sổ học từ',language+' · '+state.xp+' XP');
  const tabs=group('selectrow');
  for(const name of Object.keys(lessons)){
    const button=action(name,()=>{
      topic=name;cardPage=0;
      studyView();
      content.querySelector('[aria-pressed="true"]').focus();
    },'small');
    button.setAttribute('aria-pressed',String(name===topic));tabs.append(button);
  }
  const controls=group('study-actions');
  controls.append(action('Luyện 5 câu',()=>practice(topic)));
  if(scenarios[topic]){
    controls.append(action(topic==='Giao tiếp'?'Luyện hội thoại':'Luyện tình huống',()=>practice(topic,true),'small'));
  }
  if(canSpeak())controls.append(action('Luyện nghe',()=>drillCards(topic,'listen',null,'Luyện nghe · '+topic),'small'));
  if(Recognition)controls.append(action('Phát âm',()=>speakPractice(topic,null,'Phát âm · '+topic),'small'));
  const cards=lessons[topic];
  const offset=cardPage*cardsPerPage;
  const pageCards=cards.slice(offset,offset+cardsPerPage);
  const list=document.createElement('ul');list.className='words';
  for(const card of pageCards){
    const item=document.createElement('li');
    const term=document.createElement('strong');
    term.lang=state.language;term.textContent=textOf(card);
    const box=srsOf(topic,card)?.box;
    item.append(term,' — '+card[2]+(box>=masteredBox?' ✓':''));list.append(item);
  }
  content.append(list);
  addSpeakButtons(list);
  const paging=group('study-pager');
  const pagerLabel=document.createElement('span');
  pagerLabel.textContent=(offset+1)+'–'+(offset+pageCards.length)+' / '+cards.length;
  pagerLabel.setAttribute('aria-live','polite');
  const previousPage=action('← Trước',()=>changeCardPage(-1),'small');
  const nextPage=action('Sau →',()=>changeCardPage(1),'small');
  previousPage.disabled=cardPage===0;
  nextPage.disabled=offset+pageCards.length===cards.length;
  paging.append(previousPage,pagerLabel,nextPage);
  const source=document.createElement('p');
  source.className='lesson-source';source.textContent=lessonSources[topic];
  content.append(source);
}
function changeCardPage(direction){
  cardPage+=direction;
  studyView();
  const [previousPage,nextPage]=content.querySelectorAll('.study-pager button');
  const preferred=direction<0?previousPage:nextPage;
  (preferred.disabled?(direction<0?nextPage:previousPage):preferred).focus();
}
function housesView(){
  panel('Khu nhà học','Chọn một ngôi nhà để vào. Trong mỗi nhà có ba bàn học theo chủ đề.');
  const choices=group('house-list');
  for(const [id,house] of Object.entries(schoolHouses)){
    const button=action(house.name,()=>enterStudyHouse(id),'choice house-link');
    button.style.setProperty('--house-swatch',house.roof);
    const topics=document.createElement('small');
    topics.textContent=house.topics.map(entry=>entry.title).join(' · ');
    button.append(topics);
    choices.append(button);
  }
}
function roomTopicView(){
  const house=schoolHouses[roomId];
  const activity=house.topics[roomTopicIndex];
  const cards=lessons[house.subject];
  panel(activity.title,house.name+' · '+(state.language==='ko'?'Tiếng Hàn':'Tiếng Anh'));
  const list=document.createElement('ul');
  list.className='words';
  for(const id of activity.cards){
    const item=document.createElement('li');
    const term=document.createElement('strong');
    term.lang=state.language;
    term.textContent=textOf(cards[id]);
    item.append(term,' — '+cards[id][2]);
    list.append(item);
  }
  content.append(list);
  addSpeakButtons(list);
  const buttons=group('study-actions');
  buttons.append(action('Luyện 5 câu',()=>practice(house.subject,false,activity)));
  if(activity.scenarios)buttons.append(action('Luyện tình huống',()=>practice(house.subject,true,activity),'small'));
  if(canSpeak())buttons.append(action('Luyện nghe',()=>drillCards(house.subject,'listen',activity.cards,'Luyện nghe · '+activity.title),'small'));
  if(Recognition)buttons.append(action('Phát âm',()=>speakPractice(house.subject,activity.cards,'Phát âm · '+activity.title),'small'));
}

document.querySelectorAll('[data-place]').forEach(button=>button.onclick=()=>{
  const place=button.dataset.place;
  if(villagePlaces[place]&&button.closest('#world-plane')) visitPlace(place);
  else openView(place);
});
find('back').onclick=backFromGame;
find('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>lastTrigger?.focus());
find('language').value=state.language;
find('language').addEventListener('change',event=>{state.language=event.target.value;commit();});
const villageClock = new Intl.DateTimeFormat('en-GB',{
  timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
const periodMode=find('period-mode');
const periodSettings=['auto','day','night'];
const daylightStarts=6;
const nightStarts=18;
let renderedPeriod;

function updateVillageTime(now=new Date()){
  const clock=villageClock.format(now);
  const hour=Number(clock.split(':')[0]);
  const automaticPeriod=hour>=daylightStarts && hour<nightStarts?'day':'night';
  const period=state.periodMode==='auto'?automaticPeriod:state.periodMode;
  const clockElement=find('village-clock');
  if(clockElement.dateTime!==clock){
    clockElement.dateTime=clock;
    clockElement.textContent=clock;
  }
  if(period!==renderedPeriod){
    renderedPeriod=period;
    document.documentElement.dataset.period=period;
    find('village-period').textContent=period==='night'?'Đêm · giờ VN':'Ngày · giờ VN';
    find('theme-color').content=period==='night'?'#1d2037':'#F8F5EE';
    renderLandscape();
    drawIcon(find('clock-mark'),period==='night'?'moon':'sun');
  }
}
function renderLandscape(){
  if(roomId)drawStudyRoom(roomId,renderedPeriod);
  else paintVillage(renderedPeriod);
}
if(!periodSettings.includes(state.periodMode))state.periodMode='auto';
periodMode.value=state.periodMode;
periodMode.addEventListener('change',()=>{
  state.periodMode=periodMode.value;
  commit();
  updateVillageTime();
});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)updateVillageTime();
});
updateVillageTime();
setInterval(()=>updateVillageTime(),5000);
setInterval(()=>{
  if(dialog.open&&view==='ranch')for(const button of content.querySelectorAll('[data-ready-at]')){
    toggleHarvestCountdown(button,Number(button.dataset.readyAt),button.dataset.product);
  }
},500);
renderHud();
