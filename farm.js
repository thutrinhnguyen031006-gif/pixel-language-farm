/* Nông trại kiểu Township: ruộng lớn theo thời gian thực, nhà máy chế biến, bảng đơn hàng
   và cấp độ mở khóa dần. Phần học xen vào: tưới nhanh bằng một câu hỏi, đơn hàng viết bằng ngoại ngữ.
   Nạp sau game.js; dùng các hàm chung của game.js (panel, action, quiz, …) khi người chơi bấm. */

/* ---------- Danh mục hàng hóa ---------- */
const farmItems={
  wheat:{name:'Lúa mì',card:['Wheat','밀','Lúa mì'],price:3},
  carrot:{name:'Cà rốt',card:['Carrot','당근','Cà rốt'],price:5},
  corn:{name:'Ngô',card:['Corn','옥수수','Ngô'],price:7},
  cabbage:{name:'Bắp cải',card:['Cabbage','양배추','Bắp cải'],price:8},
  tomato:{name:'Cà chua',card:['Tomato','토마토','Cà chua'],price:10},
  pumpkin:{name:'Bí ngô',card:['Pumpkin','호박','Bí ngô'],price:14},
  egg:{name:'Trứng gà',card:['Egg','달걀','Trứng gà'],price:5},
  milk:{name:'Sữa',card:['Milk','우유','Sữa'],price:10},
  wool:{name:'Len',card:['Wool','양털','Len'],price:8},
  duckEgg:{name:'Trứng vịt',card:['Duck egg','오리알','Trứng vịt'],price:6},
  bread:{name:'Bánh mì',card:['Bread','빵','Bánh mì'],price:12},
  cookie:{name:'Bánh quy',card:['Cookie','쿠키','Bánh quy'],price:16},
  butter:{name:'Bơ',card:['Butter','버터','Bơ'],price:14},
  cheese:{name:'Phô mai',card:['Cheese','치즈','Phô mai'],price:26},
  salad:{name:'Rau trộn',card:['Salad','샐러드','Rau trộn'],price:30},
  soup:{name:'Súp bí đỏ',card:['Pumpkin soup','호박죽','Súp bí đỏ'],price:34},
  sweater:{name:'Áo len',card:['Sweater','스웨터','Áo len'],price:36}
};
/* Cây trồng: giá gieo (xu), thời gian lớn (giây), cấp mở khóa. Mỗi lần thu được 2. */
const farmCrops={
  wheat:{cost:1,grow:30,level:1},
  carrot:{cost:2,grow:60,level:1},
  corn:{cost:3,grow:120,level:2},
  cabbage:{cost:4,grow:180,level:3},
  tomato:{cost:5,grow:300,level:4},
  pumpkin:{cost:7,grow:480,level:5}
};
const farmFactories={
  bakery:{name:'Lò bánh',level:1,recipes:[
    {item:'bread',amount:1,needs:{wheat:3},time:60},
    {item:'cookie',amount:1,needs:{wheat:2,egg:1},time:90}]},
  feedmill:{name:'Xưởng cám',level:2,recipes:[
    {item:'feed',amount:3,needs:{wheat:1,corn:1},time:45}]},
  dairy:{name:'Xưởng sữa',level:3,recipes:[
    {item:'butter',amount:1,needs:{milk:1},time:60},
    {item:'cheese',amount:1,needs:{milk:2},time:120}]},
  kitchen:{name:'Bếp làng',level:4,recipes:[
    {item:'salad',amount:1,needs:{cabbage:1,tomato:1,carrot:1},time:90},
    {item:'soup',amount:1,needs:{pumpkin:1,milk:1},time:150}]},
  loom:{name:'Khung dệt',level:5,recipes:[
    {item:'sweater',amount:1,needs:{wool:2},time:180}]}
};
const townStockIds=['egg','milk','wool','duckEgg'];
const fieldCost=n=>20+n*15;
const maxFields=12;
const orderSlots=3;

/* ---------- Cấp độ: XP từ học và làm nông ---------- */
const levelOf=xp=>1+Math.floor(Math.sqrt(Math.max(0,xp)/40));
const xpForLevel=level=>40*(level-1)**2;
let shownLevel=null;
function playerLevel(){return levelOf(state.xp);}
function checkLevelUp(){
  const level=playerLevel();
  if(shownLevel!==null&&level>shownLevel){
    const unlocked=[
      ...Object.entries(farmCrops).filter(([,crop])=>crop.level===level).map(([id])=>farmItems[id].name),
      ...Object.values(farmFactories).filter(factory=>factory.level===level).map(factory=>factory.name)
    ];
    message('Lên cấp '+level+'!'+(unlocked.length?' Mở khóa: '+unlocked.join(', '):''));
  }
  shownLevel=level;
}

/* ---------- Kho ---------- */
function prepareFarmProgress(){
  const barn={...Object.fromEntries(Object.keys(farmItems).filter(id=>!townStockIds.includes(id)).map(id=>[id,0])),...state.barn};
  // Chuyển hàng từ bản lưu trước (cà rốt và rau củ trồng theo kiểu cũ).
  if(!state.barn){
    barn.carrot+=state.carrots||0;
    for(const [id,count] of Object.entries(state.crops??{}))if(barn[id]!==undefined)barn[id]+=count;
    state.carrots=0;state.crops={};
  }
  state.barn=barn;
  const old=Array.isArray(state.plots)?state.plots.length:0;
  state.farm={fields:Array.from({length:Math.max(6,old)},()=>({crop:null,readyAt:0,boosted:false})),
    factories:{},orders:[],...state.farm};
  for(const id of Object.keys(farmFactories))state.farm.factories[id]=state.farm.factories[id]??null;
  while(state.farm.orders.length<orderSlots)state.farm.orders.push(null);
  shownLevel=playerLevel();
}
const itemCount=id=>townStockIds.includes(id)?(state.town.stock[id]||0):(state.barn[id]||0);
function addItem(id,amount){
  if(id==='feed'){state.town.feed+=amount;return;}
  if(townStockIds.includes(id))state.town.stock[id]=(state.town.stock[id]||0)+amount;
  else state.barn[id]=(state.barn[id]||0)+amount;
}
const barnTotal=()=>Object.keys(farmItems).reduce((sum,id)=>sum+itemCount(id),0);
const hasAll=needs=>Object.entries(needs).every(([id,count])=>itemCount(id)>=count);
const foreignName=id=>textOf(farmItems[id].card);
const itemName=id=>id==='feed'?'phần cám':farmItems[id].name.toLowerCase();
function timeLeft(readyAt){
  const seconds=Math.max(0,Math.ceil((readyAt-Date.now())/1000));
  return seconds>=60?Math.floor(seconds/60)+' ph '+String(seconds%60).padStart(2,'0')+' s':seconds+' s';
}
function timerSpan(readyAt){
  const span=document.createElement('span');span.className='timer';span.dataset.readyAt=readyAt;
  span.textContent=timeLeft(readyAt);return span;
}

/* ---------- Ruộng ---------- */
let selectedCrop='wheat';
function farmView(){
  const level=playerLevel();
  panel('Nông trại','Cấp '+level+' · Gieo hạt tốn xu, cây tự lớn theo thời gian thật, mỗi ô thu 2 nông sản. Trả lời đúng một câu để tưới nhanh, cây lớn nhanh gấp đôi.');
  const picker=group('selectrow seed-picker');
  picker.setAttribute('aria-label','Chọn cây để gieo');
  for(const [id,crop] of Object.entries(farmCrops)){
    const locked=crop.level>level;
    const button=action('',()=>{selectedCrop=id;farmView();content.querySelector('.seed-picker [aria-pressed="true"]')?.focus();},'small');
    button.innerHTML=icon(id)+'<span>'+farmItems[id].name+(locked?' · cấp '+crop.level:' · '+crop.cost+' xu')+'</span>';
    button.disabled=locked;
    button.setAttribute('aria-pressed',String(id===selectedCrop));
    picker.append(button);
  }
  const quick=group('study-actions');
  quick.append(action('Gieo hết ô trống',plantAll,'small'),action('Thu hoạch hết',harvestAll,'small'));
  const fields=group('fields');
  state.farm.fields.forEach((field,index)=>fields.append(fieldCard(field,index)));
  if(state.farm.fields.length<maxFields){
    const cost=fieldCost(state.farm.fields.length);
    const buy=action('+ Mở thêm ô ruộng · '+cost+' xu',()=>{
      if(state.coins<cost)return;
      state.coins-=cost;state.farm.fields.push({crop:null,readyAt:0,boosted:false});commit();farmView();
    },'small field-buy');
    buy.disabled=state.coins<cost;
    fields.append(buy);
  }
  paintIcons(content);
  const links=group('study-actions');
  links.append(action('Nhà máy →',()=>openView('factories'),'small'),action('Đơn hàng →',()=>openView('orders'),'small'),
    action('Kho →',()=>openView('barn'),'small'),action('Chăn nuôi →',()=>openView('ranch'),'small'));
}
function fieldCard(field,index){
  const card=document.createElement('div');card.className='field';
  const ready=field.crop&&field.readyAt<=Date.now();
  const sprite=document.createElement('canvas');sprite.width=20;sprite.height=20;sprite.setAttribute('aria-hidden','true');
  sprite.dataset.icon=!field.crop?'soil':ready?field.crop:field.readyAt-Date.now()>farmCrops[field.crop].grow*500?'seed':'sprout';
  const label=document.createElement('strong');
  label.textContent=field.crop?farmItems[field.crop].name:'Ô '+(index+1)+' · trống';
  card.append(sprite,label);
  if(!field.crop){
    card.append(action('Gieo '+farmItems[selectedCrop].name.toLowerCase(),()=>plant(index),'small'));
  }else if(ready){
    card.classList.add('is-ready');
    card.append(action('Thu hoạch',()=>harvest(index),'action'));
  }else{
    card.append(timerSpan(field.readyAt));
    if(!field.boosted)card.append(action('Tưới nhanh',()=>boost(index),'small'));
  }
  return card;
}
function plant(index,quiet=false){
  const crop=farmCrops[selectedCrop],field=state.farm.fields[index];
  if(field.crop)return false;
  if(crop.level>playerLevel()){if(!quiet)message('Cần cấp '+crop.level+' để trồng cây này.');return false;}
  if(state.coins<crop.cost){if(!quiet)message('Không đủ xu để gieo.');return false;}
  state.coins-=crop.cost;
  Object.assign(field,{crop:selectedCrop,readyAt:Date.now()+crop.grow*1000,boosted:false});
  if(!quiet){commit();farmView();}
  return true;
}
function plantAll(){
  let count=0;
  state.farm.fields.forEach((_,index)=>{if(plant(index,true))count++;});
  commit();farmView();
  message(count?'Đã gieo '+count+' ô.':'Không có ô trống hoặc không đủ xu.');
}
function harvest(index,quiet=false){
  const field=state.farm.fields[index];
  if(!field.crop||field.readyAt>Date.now())return false;
  const crop=field.crop;
  addItem(crop,2);state.harvested++;state.xp+=2;
  Object.assign(field,{crop:null,readyAt:0,boosted:false});
  if(!quiet){commit();checkLevelUp();farmView();message('+2 '+itemName(crop)+' · +2 XP');}
  return true;
}
function harvestAll(){
  let count=0;
  state.farm.fields.forEach((_,index)=>{if(harvest(index,true))count++;});
  commit();checkLevelUp();farmView();
  message(count?'Đã thu '+count+' ô · +'+count*2+' XP':'Chưa có ô nào chín.');
}
/* Tưới nhanh: một câu từ bài lộ trình đang học, đúng ngay lần đầu thì thời gian còn lại giảm một nửa. */
function boost(index){
  const field=state.farm.fields[index];
  const unit=currentPathUnit();
  const [card]=pickCards(unit.deck,1,unit.indices);
  askCard(unit.deck,card,Math.random()<.5?'meaning':'reverse','Tưới nhanh · '+unit.title,()=>backFromGame(),{
    onResult:firstTry=>{
      if(!field.crop||field.boosted)return;
      field.boosted=true;
      if(firstTry){field.readyAt=Date.now()+(field.readyAt-Date.now())/2;state.xp+=3;message('Cây lớn nhanh gấp đôi! +3 XP');}
      else message('Đã tưới, nhưng phải trả lời đúng ngay lần đầu mới lớn nhanh.');
      commit();
    }});
}

/* ---------- Nhà máy ---------- */
function factoriesView(){
  const level=playerLevel();
  panel('Nhà máy','Mỗi nhà máy làm một mẻ một lúc. Nguyên liệu lấy từ kho, thành phẩm bán ở chợ hoặc giao theo đơn.');
  for(const [id,factory] of Object.entries(farmFactories)){
    const box=group('factory');
    const title=document.createElement('h3');
    title.textContent=factory.name+(factory.level>level?' · mở ở cấp '+factory.level:'');
    box.append(title);
    if(factory.level>level){box.classList.add('is-locked');continue;}
    const job=state.farm.factories[id];
    if(job){
      const line=document.createElement('p');
      if(job.readyAt<=Date.now()){
        line.textContent='Xong '+job.amount+' '+itemName(job.item);
        box.append(line,action('Lấy hàng',()=>{
          addItem(job.item,job.amount);state.xp+=4;state.farm.factories[id]=null;commit();checkLevelUp();factoriesView();
          message('+'+job.amount+' '+itemName(job.item)+' · +4 XP');
        },'action'));
      }else{
        line.textContent='Đang làm '+itemName(job.item)+' · còn ';
        line.append(timerSpan(job.readyAt));box.append(line);
      }
      continue;
    }
    const list=document.createElement('div');list.className='recipes';
    for(const recipe of factory.recipes){
      const needs=Object.entries(recipe.needs).map(([item,count])=>count+' '+farmItems[item].name.toLowerCase()+' ('+itemCount(item)+')').join(' + ');
      const name=recipe.item==='feed'?recipe.amount+' phần cám':farmItems[recipe.item].name;
      const button=action(name+' ← '+needs+' · '+recipe.time+' s',()=>{
        if(!hasAll(recipe.needs))return;
        for(const [item,count] of Object.entries(recipe.needs))addItem(item,-count);
        state.farm.factories[id]={item:recipe.item,amount:recipe.amount,readyAt:Date.now()+recipe.time*1000};
        commit();factoriesView();
      },'choice');
      button.disabled=!hasAll(recipe.needs);
      list.append(button);
    }
    box.append(list);
  }
}

/* ---------- Kho ---------- */
function barnView(){
  panel('Kho hàng','Tổng cộng '+barnTotal()+' món · cám cho vật nuôi: '+state.town.feed+' phần.');
  const list=group('barn-list');
  for(const [id,item] of Object.entries(farmItems)){
    const count=itemCount(id);
    if(!count)continue;
    const row=document.createElement('div');row.className='barn-item';
    const sprite=document.createElement('canvas');sprite.width=20;sprite.height=20;sprite.dataset.icon=id;sprite.setAttribute('aria-hidden','true');
    const name=document.createElement('span');
    const term=document.createElement('strong');term.lang=state.language;term.textContent=foreignName(id);
    name.append(term,' — '+item.name+' × '+count);
    row.append(sprite,name);list.append(row);
  }
  if(!list.children.length)list.textContent='Kho đang trống. Ra ruộng gieo lúa mì nhé!';
  paintIcons(list);addSpeakButtons(list);
}

/* ---------- Chợ: bán nông sản và thành phẩm ---------- */
function marketView(){
  panel('Chợ làng','Chị Nhi · “Có gì ngon đem qua đây, chị mua hết!”','seller');
  const trade=group('trade');
  for(const [id,item] of Object.entries(farmItems)){
    const count=itemCount(id);
    if(!count)continue;
    const sell=action('Bán '+item.name.toLowerCase()+' · '+item.price+' xu ('+count+')',()=>{
      if(!itemCount(id))return;
      addItem(id,-1);state.sold++;state.coins+=item.price;commit();marketView();
      content.querySelector('[data-sell="'+id+'"]')?.focus();
    });
    sell.dataset.sell=id;trade.append(sell);
  }
  if(!trade.children.length)trade.textContent='Chưa có hàng để bán.';
  content.append(action('Tập hỏi giá',()=>{
    const cards=lessons['Giao tiếp'];
    quiz('Hỏi giá ở chợ','Chọn câu để hỏi “Cái này bao nhiêu tiền?”',textOf(cards[0]),cards.slice(0,4).map(textOf),()=>{
      state.xp+=5;commit();message('+5 XP');backFromGame();
    },'',{foreign:true,sayAnswer:true,card:{topic:'Giao tiếp',card:cards[0]}});
  },'small'));
  const activities=group('study-actions');
  activities.append(action('Hội thoại ở chợ',()=>practice('Giao tiếp',true),'small'),
    action('Marketing cho quầy',()=>practice('Marketing',true),'small'),
    action('Trò chuyện với chị Nhi',()=>talkTownNpc('vendor'),'small'),
    action('Mini game: Khách ghé quầy',()=>startTownActivity('marketChat'),'small'));
}

/* ---------- Bảng đơn hàng: viết bằng ngoại ngữ ---------- */
function unlockedGoods(){
  const level=playerLevel();
  const goods=Object.entries(farmCrops).filter(([,crop])=>crop.level<=level).map(([id])=>id);
  if(state.town.animals.some(animal=>animal.type==='hen'))goods.push('egg');
  if(state.town.animals.some(animal=>animal.type==='cow'))goods.push('milk');
  if(state.town.animals.some(animal=>animal.type==='sheep'))goods.push('wool');
  // Chỉ đặt món chế biến khi người chơi đã có đủ nguồn nguyên liệu.
  for(const factory of Object.values(farmFactories)){
    if(factory.level>level)continue;
    for(const recipe of factory.recipes)
      if(recipe.item!=='feed'&&Object.keys(recipe.needs).every(item=>goods.includes(item)))goods.push(recipe.item);
  }
  return [...new Set(goods)];
}
function newOrder(){
  const goods=shuffle(unlockedGoods());
  const kinds=Math.min(goods.length,1+Math.floor(Math.random()*Math.min(3,playerLevel())));
  const items={};
  let value=0;
  for(const id of goods.slice(0,kinds)){
    const count=1+Math.floor(Math.random()*(farmCrops[id]?4:2));
    items[id]=count;value+=count*farmItems[id].price;
  }
  const customers=['Bà Mận','Chị Nhi','Cô Hà','Y tá Vy','Chú Lâm','Bé Bắp','Chú Phúc'];
  return {id:Date.now()+Math.random(),from:customers[Math.floor(Math.random()*customers.length)],items,
    coins:Math.round(value*1.35),xp:Math.max(6,Math.round(value/3)),revealed:false,readyAt:0};
}
function ordersView(){
  panel('Bảng đơn hàng','Đơn viết bằng '+languageName(state.language)+'. Tự đọc hiểu rồi giao được thưởng thêm 5 XP. Bấm Dịch nếu cần, nhưng sẽ mất phần thưởng thêm.');
  const board=group('orders');
  state.farm.orders.forEach((order,slot)=>{
    if(!order||(!order.items&&order.readyAt<=Date.now())){order=state.farm.orders[slot]=newOrder();commit();}
    if(!order.items){
      const waiting=document.createElement('div');waiting.className='order is-waiting';
      waiting.append('Đơn mới sau ',timerSpan(order.readyAt));board.append(waiting);return;
    }
    const current=order;
    const card=document.createElement('div');card.className='order';
    const who=document.createElement('strong');who.textContent=current.from;
    const list=document.createElement('ul');
    for(const [id,count] of Object.entries(current.items)){
      const li=document.createElement('li');
      const term=document.createElement('span');term.lang=state.language;
      term.textContent=count+' × '+foreignName(id);
      li.append(term);
      if(current.revealed)li.append(' — '+farmItems[id].name.toLowerCase());
      li.append(' ('+itemCount(id)+'/'+count+')');
      if(itemCount(id)>=count)li.className='have';
      list.append(li);
    }
    const reward=document.createElement('p');reward.textContent='Thưởng '+current.coins+' xu · '+current.xp+' XP'+(current.revealed?'':' (+5 nếu không dịch)');
    const buttons=document.createElement('div');buttons.className='study-actions';
    const deliver=action('Giao hàng',()=>deliverOrder(slot),'action');
    deliver.disabled=!hasAll(current.items);
    buttons.append(deliver);
    if(!current.revealed)buttons.append(action('Dịch',()=>{current.revealed=true;commit();ordersView();},'small'));
    buttons.append(speakButton(Object.entries(current.items).map(([id,count])=>count+' '+foreignName(id)).join(', '),state.language,'Nghe'));
    buttons.append(action('Bỏ đơn',()=>{state.farm.orders[slot]={readyAt:Date.now()+20000};commit();ordersView();},'small'));
    card.append(who,list,reward,buttons);board.append(card);
  });
}
function deliverOrder(slot){
  const order=state.farm.orders[slot];
  if(!order?.items||!hasAll(order.items))return;
  for(const [id,count] of Object.entries(order.items))addItem(id,-count);
  const bonus=order.revealed?0:5;
  state.coins+=order.coins;state.xp+=order.xp+bonus;state.sold++;
  state.farm.delivered=(state.farm.delivered||0)+1;
  state.farm.orders[slot]={readyAt:Date.now()+15000};
  commit();checkLevelUp();ordersView();
  message('Đã giao đơn cho '+order.from+' · +'+order.coins+' xu · +'+(order.xp+bonus)+' XP');
}

/* ---------- Đồng hồ: cập nhật đếm ngược, vẽ lại khi có thứ vừa xong ---------- */
setInterval(()=>{
  if(!dialog.open||!['farm','factories','orders'].includes(view))return;
  let finished=false;
  for(const span of content.querySelectorAll('.timer')){
    const readyAt=Number(span.dataset.readyAt);
    if(readyAt<=Date.now())finished=true;
    else span.textContent=timeLeft(readyAt);
  }
  if(finished){
    const scroll=dialog.scrollTop;
    ({farm:farmView,factories:factoriesView,orders:ordersView})[view]();
    dialog.scrollTop=scroll;
  }
},1000);

/* ---------- Lộ trình học ---------- */
let activeUnit=0;
function unitPassed(unit){return Boolean(state.path?.[unit.id]);}
function unitOpen(index){return index===0||unitPassed(pathUnits[index-1]);}
function currentPathUnit(){
  const index=pathUnits.findIndex((unit,i)=>unitOpen(i)&&!unitPassed(unit));
  return pathUnits[index<0?pathUnits.length-1:index];
}
function pathView(){
  state.path=state.path??{};
  const current=currentPathUnit();
  panel('Lộ trình học',languageName(state.language).replace(/^t/,'T')+' · đang học: '+current.stage.id+' · '+current.title);
  const links=group('study-actions');
  links.append(action('Tiếp tục bài đang học',()=>{activeUnit=pathUnits.indexOf(current);openView('pathUnit');}),
    action('Sổ học từ',()=>openView('study'),'small'),action('Nhà học',()=>openView('houses'),'small'));
  for(const stage of pathStages){
    const box=group('path-stage');
    const heading=document.createElement('h3');heading.textContent=stage.title+(state.language==='ko'?' · '+stage.topik:'');
    const goal=document.createElement('p');goal.textContent=stage.goal;
    box.append(heading,goal);
    const list=document.createElement('div');list.className='path-units';
    for(const unit of stage.units){
      const index=pathUnits.findIndex(item=>item.id===unit.id);
      const open=unitOpen(index),stars=state.path[unit.id]||0;
      const button=action('',()=>{activeUnit=index;openView('pathUnit');},'choice path-unit');
      button.disabled=!open;
      button.innerHTML='<span class="unit-id">'+unit.id+'</span><span>'+unit.title+'</span><span class="stars" aria-label="'+stars+' sao">'+
        (open?'★'.repeat(stars)+'☆'.repeat(3-stars):'Khóa')+'</span>';
      list.append(button);
    }
    box.append(list);
  }
  const note=document.createElement('p');note.className='lesson-source';
  note.textContent='Bậc theo Khung tham chiếu chung châu Âu (CEFR, Hội đồng châu Âu): A1 hiểu và dùng câu quen thuộc rất cơ bản, A2 giao tiếp việc thường ngày, B1 xử lý tình huống quen thuộc và kể lại trải nghiệm, B2 trình bày quan điểm rõ ràng. Tiếng Hàn đặt tương ứng TOPIK cấp 1–4. Từ tiếng Anh chọn theo Oxford 3000 và các bộ thẻ có sẵn của game.';
  content.append(note);
}
function pathUnitView(){
  const unit=pathUnits[activeUnit];
  const stars=state.path?.[unit.id]||0;
  panel(unit.id+' · '+unit.title,'Mục tiêu: '+unit.can+(stars?' · Đã đạt '+stars+' sao':''));
  const list=document.createElement('ul');list.className='words';
  for(const index of unit.indices){
    const card=lessons[unit.deck][index];
    const li=document.createElement('li');
    const term=document.createElement('strong');term.lang=state.language;term.textContent=textOf(card);
    li.append(term,' — '+card[2]+((srsOf(unit.deck,card)?.box??0)>=masteredBox?' ✓':''));
    list.append(li);
  }
  content.append(list);addSpeakButtons(list);
  const buttons=group('study-actions');
  buttons.append(action('Luyện 5 câu',()=>drillCards(unit.deck,'mixed',unit.indices,unit.title)),
    action('Bài kiểm tra · '+testLength+' câu',()=>unitTest(activeUnit),'small'));
  if(canSpeak())buttons.append(action('Luyện nghe',()=>drillCards(unit.deck,'listen',unit.indices,'Nghe · '+unit.title),'small'));
  if(Recognition)buttons.append(action('Phát âm',()=>speakPractice(unit.deck,unit.indices,'Phát âm · '+unit.title),'small'));
  const hint=document.createElement('p');
  hint.textContent='Đúng ngay lần đầu từ '+passMark+'/'+testLength+' câu là qua bài và mở bài tiếp theo. 8/8 được 3 sao, 7/8 được 2 sao.';
  content.append(hint);
}
function unitTest(index){
  const unit=pathUnits[index];
  const order=shuffle(unit.indices).slice(0,testLength).map(i=>lessons[unit.deck][i]);
  const modes=['meaning','reverse','listen','meaning','reverse','meaning','listen','reverse'];
  let step=0,score=0;
  (function next(){
    if(step>=order.length){finishTest(unit,score,order.length);return;}
    askCard(unit.deck,order[step],modes[step%modes.length],'Kiểm tra '+unit.id+' · '+(step+1)+'/'+order.length,()=>{step++;next();},
      {onResult:firstTry=>{if(firstTry)score++;}});
  })();
}
function finishTest(unit,score,total){
  state.path=state.path??{};
  const passed=score>=passMark;
  const stars=score>=total?3:score>=total-1?2:passed?1:0;
  const first=passed&&!state.path[unit.id];
  if(passed)state.path[unit.id]=Math.max(stars,state.path[unit.id]||0);
  if(first){state.coins+=20;state.xp+=30;}
  commit();checkLevelUp();
  subPanel(passed?'Qua bài '+unit.id+'!':'Chưa qua bài','Đúng ngay lần đầu '+score+'/'+total+' câu.'+
    (passed?' '+'★'.repeat(stars)+(first?' · +20 xu · +30 XP · đã mở bài tiếp theo.':''):' Cần '+passMark+' câu. Luyện thêm rồi thử lại nhé.'));
  content.append(action('Về bài học',backFromGame));
}

/* ---------- Icon hàng hóa ---------- */
Object.assign(extraIcons,{
  wheat(r){for(const x of [5,9,13]){r(x+1,8,1,10,'#8a6a2c');r(x,3,3,6,'#f0c75a');r(x+1,2,1,1,'#ffe9a8');r(x,5,1,1,'#c99a2e');}},
  egg(r){r(7,5,6,11,'#3a2c3a');r(6,7,8,8,'#3a2c3a');r(7,6,6,9,'#fff3dc');r(7,8,6,6,'#fff3dc');r(8,7,2,2,'#ffffff');},
  duckEgg(r){r(7,5,6,11,'#3a2c3a');r(6,7,8,8,'#3a2c3a');r(7,6,6,9,'#cfe7d8');r(7,8,6,6,'#cfe7d8');r(8,7,2,2,'#f2fff6');},
  milk(r){r(6,3,8,15,'#3a2c3a');r(7,6,6,11,'#ffffff');r(7,4,6,2,'#6ea9e0');r(8,10,4,3,'#6ea9e0');},
  wool(r){for(const [x,y] of [[4,8],[8,5],[12,8],[7,11],[11,11]]){r(x-1,y-1,6,6,'#3a2c3a');}for(const [x,y] of [[4,8],[8,5],[12,8],[7,11],[11,11]])r(x,y,4,4,'#f6f1e6');},
  bread(r){r(3,8,14,8,'#3a2c3a');r(4,7,12,8,'#3a2c3a');r(4,8,12,7,'#d99a55');r(5,8,10,2,'#f0c07a');for(const x of [6,10,13])r(x,10,1,2,'#a8692f');},
  cookie(r){r(4,4,12,12,'#3a2c3a');r(5,5,10,10,'#e0a96b');for(const [x,y] of [[7,7],[11,8],[8,11],[12,12]])r(x,y,2,2,'#6b3f2a');},
  butter(r){r(3,8,14,8,'#3a2c3a');r(4,9,12,6,'#f8e08a');r(4,9,12,1,'#fff3c0');r(3,14,14,2,'#6ea9e0');},
  cheese(r){r(3,7,14,9,'#3a2c3a');r(4,8,12,7,'#f5c84c');r(4,8,12,1,'#ffe9a8');r(7,10,2,2,'#d9a22e');r(12,12,2,2,'#d9a22e');},
  salad(r){r(3,10,14,7,'#3a2c3a');r(4,11,12,5,'#f2f0ea');r(5,8,4,4,'#7cc36a');r(9,7,4,4,'#e0645a');r(12,8,3,3,'#f09a5c');},
  soup(r){r(3,9,14,8,'#3a2c3a');r(4,10,12,6,'#f2f0ea');r(5,10,10,2,'#f09a5c');r(9,4,1,4,'#e2d9c6');},
  sweater(r){r(4,4,12,13,'#3a2c3a');r(2,6,16,6,'#3a2c3a');r(5,5,10,11,'#e0645a');r(3,7,2,4,'#e0645a');r(15,7,2,4,'#e0645a');r(5,9,10,1,'#f2f0ea');r(8,5,4,1,'#b0443f');}
});
prepareFarmProgress();
renderHud();
