/* Positions use village coordinates. worldOrigin shifts them onto the larger canvas. */
const villagePlaces={
  home:{name:'Nhà bà',pin:[71,100],entry:[78,103],scene:[71,73]},
  farm:{name:'Nông trại',pin:[85,183],entry:[105,174],scene:[83,151]},
  market:{name:'Chợ làng',pin:[225,98],entry:[226,103],scene:[227,69]},
  warehouse:{name:'Kho hàng',pin:[252,175],entry:[249,174],scene:[254,144]},
  square:{name:'Quảng trường',pin:[177,126],entry:[157,145],scene:[154,119]},
  garden:{name:'Vườn hoa',pin:[-31,83],entry:[-32,88],scene:[-32,54]},
  dock:{name:'Bến suối',pin:[331,151],entry:[326,150],scene:[326,123]},
  ...schoolHouses,
  ...townPlaces
};
/* Bản lưu cũ chọn một trong sáu nhân vật; chuyển sang tủ đồ phối lớp. */
if(!state.look||!decodeLook(encodeLook(state.look))){
  state.look={...(legacyAvatars[state.avatar]??defaultLook)};
}
state.look={...defaultLook,...state.look};
state.owned=state.owned??[];
function playerLook(){return state.look;}
function playerName(){return (state.look.name||'Bạn').slice(0,14);}
const worldCanvas=find('map');
const viewport=find('world-viewport');
const plane=find('world-plane');
const actorLayer=find('actors');
const destination=find('destination');
const avatarStroke='#473952';
const player={x:150,y:157,direction:'down',frame:0};
const kitten={x:143,y:162,direction:'down'};
const trail=[{x:kitten.x,y:kitten.y}];
let camera={x:0,y:0,zoom:1};
let path=[];
let travelTarget=null;
let playerMoving=false;
let elapsedWalk=0;
let previousFrame=0;
let lastVisiblePose='';
let lastCatPose='';
const keys=new Set();
const heldButtons=new Map();
const vectors={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};
const keyDirections={ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',ArrowDown:'down',KeyS:'down',ArrowRight:'right',KeyD:'right'};

function catSprite(canvas,direction,frame){
  const {ctx,box:r}=pixelPainter(canvas);
  ctx.clearRect(0,0,20,14);
  const side=direction==='left'||direction==='right';
  const orange='#dc9477', cream='#F8EAC6';
  r(4,12,12,2,'#4836504d');
  if(side){
    if(direction==='left'){ctx.save();ctx.translate(20,0);ctx.scale(-1,1);}
    r(2,3,2,6,avatarStroke);r(3,4,2,5,orange);r(4,7,9,4,avatarStroke);
    r(5,7,8,3,orange);r(11,3,7,7,avatarStroke);r(12,4,5,5,orange);
    r(12,2,2,3,avatarStroke);r(16,2,2,3,avatarStroke);
    r(15,7,3,2,cream);r(16,6,1,1,avatarStroke);r(11,8,2,2,'#A0E6EA');
    r(5+(frame%2),10,2,2,avatarStroke);r(12-(frame%2),10,2,2,avatarStroke);
    if(direction==='left')ctx.restore();
  }else{
    r(6,3,8,9,avatarStroke);r(5,5,10,5,avatarStroke);r(6,2,2,4,avatarStroke);
    r(12,2,2,4,avatarStroke);r(6,5,8,4,orange);r(7,9,6,2,orange);
    r(7+(frame%2),11,2,2,avatarStroke);r(11-(frame%2),11,2,2,avatarStroke);
    if(direction==='down'){r(7,8,6,2,cream);r(7,7,1,1,avatarStroke);r(12,7,1,1,avatarStroke);r(8,10,4,1,'#A0E6EA');}
    else{r(13,7,3,4,orange);}
  }
}
function addActor(name,cat=false){
  const sprite=document.createElement('canvas');
  sprite.width=cat?20:chibiWidth;sprite.height=cat?14:chibiHeight;sprite.className=cat?'actor cat':'actor';
  actorLayer.append(sprite);
  const label=name?document.createElement('span'):null;
  if(label){label.className='actor-name';label.textContent=name;actorLayer.append(label);}
  return {sprite,label,left:null,top:null};
}
function sceneOffsetY(){return worldOrigin.y-(roomId?roomLift:0);}
function setActorPosition(actor,x,y){
  const left=Math.round(x+worldOrigin.x),top=Math.round(y+sceneOffsetY());
  if(actor.left===left&&actor.top===top)return;
  actor.left=left;actor.top=top;
  actor.sprite.style.left=left+'px';actor.sprite.style.top=top+'px';
  // Nhân vật luôn nằm trên nhãn địa điểm (nhãn ở lớp 1–3).
  actor.sprite.style.zIndex=1000+top;
  if(actor.label){
    actor.label.style.left=left+'px';actor.label.style.top=(top-chibiHeight)+'px';actor.label.style.zIndex=1000+top;
  }
}
const petActor=addActor(null,true);
const playerActor=addActor(playerName());
playerActor.label.classList.add('hero-name');
/* Chạm biển tên: nhân vật tự đi tới cửa rồi tự vào. */
function walkToPlace(id){
  if(dialog.open)dialog.close();
  if(roomId)leaveStudyHouse();
  goTo(...villagePlaces[id].entry,id);
}
for(const [id,house] of Object.entries({...schoolHouses,...townPlaces})){
  const button=action(house.name,()=>walkToPlace(id),'marker school-marker');
  button.dataset.place=id;
  button.style.setProperty('--house-swatch',house.roof??'#B58F69');
  find('house-markers').append(button);
}
buildTownSceneActors();
const villageMarkers=[...plane.querySelectorAll('.marker')];
for(const marker of villageMarkers){
  const [x,y]=villagePlaces[marker.dataset.place].pin;
  positionMarker(marker,x,y);
}
function directionOf(dx,dy){
  return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
}
function drawActors(){
  const pose=encodeLook(state.look)+player.direction+player.frame;
  if(pose!==lastVisiblePose){
    lastVisiblePose=pose;
    personSprite(playerActor.sprite,playerLook(),player.direction,player.frame);
    playerActor.label.textContent=playerName();
  }
  const petPose=kitten.direction+player.frame;
  if(petPose!==lastCatPose){lastCatPose=petPose;catSprite(petActor.sprite,kitten.direction,player.frame);}
  setActorPosition(playerActor,player.x,player.y);
  setActorPosition(petActor,kitten.x,kitten.y);
}
function cameraFrame(){
  const {clientWidth:w,clientHeight:h}=viewport;
  if(!w||!h)return;
  const width=worldCanvas.width,height=worldCanvas.height;
  const scale=Math.max(w/width,h/height,roomId?Math.min(w/246,h/218):Math.min(w/342,h/260));
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const x=clamp(w/2-(player.x+worldOrigin.x)*scale,w-width*scale,0);
  const y=clamp(h/2-(player.y+sceneOffsetY())*scale,h-height*scale,0);
  if(Math.round(x)===camera.x&&Math.round(y)===camera.y&&scale===camera.zoom)return;
  camera={x:Math.round(x),y:Math.round(y),zoom:scale};
  viewport.parentElement.style.setProperty('--world-zoom',scale);
  plane.style.transform='translate('+camera.x+'px,'+camera.y+'px) scale('+scale+')';
}
const walls=[
  [45,49,97,96],[200,43,255,86],[226,118,279,169],[143,102,165,129],
  [54,129,112,140],[64,144,102,170],[-58,34,-8,68],
  ...townWalls,
  ...Object.values(schoolHouses).map(house=>[house.pin[0]-29,house.entry[1]-72,house.pin[0]+29,house.entry[1]-18])
];
function walkable(x,y){
  const inside=roomId?x>=68&&x<=252&&y>=78&&y<=214:
    x>=townBounds.left&&x<=townBounds.right&&y>=townBounds.top&&y<=townBounds.bottom;
  return inside&&(roomId||!inTownWater(x,y))&&
    !(roomId?roomObstacles:walls).some(([left,top,right,bottom])=>x>left-2&&x<right+2&&y>top-2&&y<bottom+2);
}
const grid={left:townBounds.left,top:townBounds.top,step:4,
  cols:(townBounds.right-townBounds.left)/4+1,rows:(townBounds.bottom-townBounds.top)/4+1};
function navPoint(id){
  return {x:grid.left+(id%grid.cols)*grid.step,y:grid.top+Math.floor(id/grid.cols)*grid.step};
}
function nearestTile(x,y){
  const col=Math.max(0,Math.min(grid.cols-1,Math.round((x-grid.left)/grid.step)));
  const row=Math.max(0,Math.min(grid.rows-1,Math.round((y-grid.top)/grid.step)));
  for(let ring=0;ring<=9;ring++){
    let closest=-1,best=Infinity;
    for(let r=Math.max(0,row-ring);r<=Math.min(grid.rows-1,row+ring);r++){
      for(let c=Math.max(0,col-ring);c<=Math.min(grid.cols-1,col+ring);c++){
        if(Math.max(Math.abs(r-row),Math.abs(c-col))!==ring)continue;
        const id=r*grid.cols+c;
        const point=navPoint(id);
        const distance=(point.x-x)**2+(point.y-y)**2;
        if(distance<best&&walkable(point.x,point.y)){closest=id;best=distance;}
      }
    }
    if(closest!==-1)return closest;
  }
  return -1;
}
function findRoute(x,y){
  const start=nearestTile(player.x,player.y),end=nearestTile(x,y);
  if(start<0||end<0)return [];
  const history=new Int32Array(grid.cols*grid.rows).fill(-1);
  history[start]=start;
  const queue=[start];
  for(let index=0;index<queue.length&&history[end]===-1;index++){
    const id=queue[index],col=id%grid.cols,row=Math.floor(id/grid.cols);
    for(const [dx,dy] of Object.values(vectors)){
      const c=col+dx,r=row+dy;
      if(c<0||c>=grid.cols||r<0||r>=grid.rows)continue;
      const next=r*grid.cols+c;
      if(history[next]!==-1)continue;
      const tile=navPoint(next);
      if(!walkable(tile.x,tile.y))continue;
      history[next]=id;queue.push(next);
    }
  }
  if(history[end]===-1)return [];
  const points=[];
  for(let id=end;id!==start;id=history[id])points.push(navPoint(id));
  points.push(navPoint(start));
  return points.reverse();
}
function stopRoute(){
  path=[];travelTarget=null;destination.hidden=true;
}
function goTo(x,y,place=null){
  const route=findRoute(x,y);
  if(!route.length){message('Lối này hơi khó đi. Thử chạm gần đường nhé.');return;}
  path=route;travelTarget=place;
  const target=route.at(-1);
  destination.style.left=(target.x+worldOrigin.x)+'px';
  destination.style.top=(target.y+sceneOffsetY())+'px';
  destination.hidden=false;
}
function visitPlace(place){
  stopRoute();
  doorLatch=place;
  if(allVillageRooms[place])enterStudyHouse(place);
  else openView(place);
}
function finishRoute(){
  const reached=travelTarget;
  stopRoute();
  if(reached)visitPlace(reached);
}
function manualVector(){
  const directions=new Set([...Array.from(keys,code=>keyDirections[code]),...Array.from(heldButtons.values(),input=>input.direction)]);
  let x=0,y=0;
  for(const direction of directions){const [dx,dy]=vectors[direction];x+=dx;y+=dy;}
  return [x,y];
}
function walk(dt){
  const speed=54*dt;
  const [x,y]=manualVector();
  if(x||y){
    stopRoute();
    const length=Math.hypot(x,y);
    const dx=x*speed/length,dy=y*speed/length;
    player.direction=directionOf(x,y);
    let moved=false;
    if(dx&&walkable(player.x+dx,player.y)){player.x+=dx;moved=true;}
    if(dy&&walkable(player.x,player.y+dy)){player.y+=dy;moved=true;}
    return moved;
  }
  let remaining=speed;
  let moved=false;
  while(remaining>0&&path.length){
    const step=path[0],dx=step.x-player.x,dy=step.y-player.y;
    const distance=Math.hypot(dx,dy);
    if(distance<.001){path.shift();continue;}
    player.direction=directionOf(dx,dy);
    const amount=Math.min(remaining,distance);
    player.x+=dx*amount/distance;player.y+=dy*amount/distance;remaining-=amount;
    moved=true;
    if(amount===distance)path.shift();
  }
  if(!path.length&&!destination.hidden)finishRoute();
  return moved;
}
function followPlayer(dt){
  const last=trail.at(-1);
  if(Math.hypot(player.x-last.x,player.y-last.y)>3)trail.push({x:player.x,y:player.y});
  if(trail.length<4)return;
  const goal=trail[0],dx=goal.x-kitten.x,dy=goal.y-kitten.y;
  const distance=Math.hypot(dx,dy),step=Math.min(distance,60*dt);
  if(distance<.5){trail.shift();return;}
  kitten.direction=directionOf(dx,dy);
  kitten.x+=dx*step/distance;kitten.y+=dy*step/distance;
}
/* Tự vào địa điểm khi nhân vật bước tới cửa (đi bằng phím hoặc nút mũi tên).
   Phải rời khỏi cửa một đoạn thì mới tự vào lại, để vừa ra khỏi nhà không bị kéo vào ngay. */
const doorRadius=9;
let doorLatch=null;
function nearestDoor(){
  let best=null,distance=Infinity;
  for(const [id,place] of Object.entries(villagePlaces)){
    const d=Math.hypot(player.x-place.entry[0],player.y-place.entry[1]);
    if(d<distance){best=id;distance=d;}
  }
  return [best,distance];
}
function checkDoors(){
  if(dialog.open)return;
  if(roomId){
    // Trong nhà: bước tới bàn thì mở bài, bước xuống cửa thì ra làng.
    const house=allVillageRooms[roomId];
    const spots=house.topics.map((_,index)=>['desk'+index,studySpots[index][0],studySpots[index][1]+2]);
    spots.push(['exit',162,213]);
    let hit=null;
    for(const [id,x,y] of spots)if(Math.hypot(player.x-x,player.y-y)<=8)hit=id;
    if(doorLatch&&doorLatch!==hit)doorLatch=null;
    if(hit&&!doorLatch&&playerMoving&&!path.length){
      doorLatch=hit;clearDirections();
      if(hit==='exit')leaveStudyHouse();
      else{roomTopicIndex=Number(hit.slice(4));openView(civicRooms[roomId]?'civicTopic':'roomTopic');}
    }
    return;
  }
  const [id,distance]=nearestDoor();
  if(doorLatch&&(doorLatch!==id||distance>doorRadius+10))doorLatch=null;
  if(!doorLatch&&distance<=doorRadius&&playerMoving&&!path.length){
    doorLatch=id;
    clearDirections();
    visitPlace(id);
  }
}
function updateWorld(now){
  const dt=previousFrame?Math.min(.04,(now-previousFrame)/1000):0;
  previousFrame=now;
  if(!dialog.open){
    playerMoving=walk(dt);
    followPlayer(dt);
    checkDoors();
  }else playerMoving=false;
  elapsedWalk=playerMoving?elapsedWalk+dt:0;
  player.frame=playerMoving?Math.floor(elapsedWalk*11)%4:0;
  updateTownScene(dt);
  drawActors();
  cameraFrame();
  if(typeof syncFriendPosition==='function')syncFriendPosition(now);
  requestAnimationFrame(updateWorld);
}
function clearDirections(){
  keys.clear();heldButtons.clear();
  document.querySelectorAll('.dpad .is-held').forEach(button=>button.classList.remove('is-held'));
}
window.addEventListener('keydown',event=>{
  const direction=keyDirections[event.code];
  if(!direction||dialog.open||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,select,textarea'))return;
  event.preventDefault();keys.add(event.code);
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',clearDirections);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearDirections();});
for(const button of document.querySelectorAll('[data-move]')){
  const direction=button.dataset.move;
  button.addEventListener('pointerdown',event=>{
    button.setPointerCapture(event.pointerId);
    heldButtons.set(event.pointerId,{direction,at:performance.now()});
    button.classList.add('is-held');
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    button.addEventListener(type,event=>{
      const press=heldButtons.get(event.pointerId);
      heldButtons.delete(event.pointerId);
      if(!Array.from(heldButtons.values()).some(input=>input.direction===direction))button.classList.remove('is-held');
      if(type==='pointerup'&&press&&performance.now()-press.at<105){
        const [x,y]=vectors[direction];
        goTo(player.x+x*8,player.y+y*8);
      }
    });
  }
  button.addEventListener('click',event=>{
    if(event.detail)return;
    const [x,y]=vectors[direction];
    goTo(player.x+x*12,player.y+y*12);
  });
}
viewport.addEventListener('click',event=>{
  if(event.target.closest('button'))return;
  const bounds=viewport.getBoundingClientRect();
  const x=(event.clientX-bounds.left-camera.x)/camera.zoom-worldOrigin.x;
  const y=(event.clientY-bounds.top-camera.y)/camera.zoom-sceneOffsetY();
  goTo(x,y);
});
dialog.addEventListener('close',clearDirections);
requestAnimationFrame(updateWorld);

function addLocationScene(place){
  const [x,y]=villagePlaces[place].scene;
  const canvas=document.createElement('canvas');
  canvas.width=150;canvas.height=76;canvas.className='location-scene';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  const map=find('map');
  const left=Math.min(map.width-canvas.width,Math.max(0,x+worldOrigin.x-canvas.width/2));
  const top=Math.min(map.height-canvas.height,Math.max(0,y+worldOrigin.y-46));
  ctx.drawImage(map,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
  content.prepend(canvas);
}
function travelView(){
  panel('Bản đồ làng','Chọn nơi muốn đến. Nhân vật sẽ tự đi theo đường quanh công trình.');
  const links=group('travel-list');
  for(const [id,place] of Object.entries(villagePlaces)){
    links.append(action(place.name,()=>{
      dialog.close();
      if(roomId)leaveStudyHouse();
      goTo(...place.entry,id);
    },'small'));
  }
}
/* Tủ đồ kiểu Avatar: phối từng lớp, một số món mua bằng xu. */
let wardrobeTab='hairStyle';
function avatarView(){
  panel('Tủ đồ','Phối tóc, áo, quần và mũ cho nhân vật. Món có giá mua một lần là dùng mãi.');
  const stageRow=group('wardrobe-stage');
  const preview=document.createElement('div');preview.className='wardrobe-preview';
  for(const direction of ['down','right','up']){
    const sprite=document.createElement('canvas');
    sprite.width=chibiWidth;sprite.height=chibiHeight;sprite.setAttribute('aria-hidden','true');
    personSprite(sprite,state.look,direction);
    preview.append(sprite);
  }
  const nameField=document.createElement('label');nameField.className='wardrobe-name';
  nameField.textContent='Tên nhân vật';
  const input=document.createElement('input');
  input.maxLength=14;input.value=state.look.name??'';input.autocomplete='off';
  input.addEventListener('change',()=>{
    const name=input.value.trim().slice(0,14);
    state.look={...state.look,name:name||'Bạn'};commit();message('Đã đổi tên thành '+state.look.name);
  });
  nameField.append(input);
  stageRow.append(preview,nameField);

  const tabs=group('selectrow wardrobe-tabs');
  const tabNames={hairStyle:'Tóc',hair:'Màu tóc',skin:'Da',top:'Áo',topColor:'Màu áo',bottom:'Quần váy',bottomColor:'Màu quần',hat:'Mũ'};
  for(const [key,label] of Object.entries(tabNames)){
    const button=action(label,()=>{wardrobeTab=key;avatarView();content.querySelector('.wardrobe-tabs [aria-pressed="true"]').focus();},'small');
    button.setAttribute('aria-pressed',String(key===wardrobeTab));
    tabs.append(button);
  }
  const list=group('wardrobe-items');
  const colorKey={hair:'hairColor',skin:'skin',topColor:'clothColor',bottomColor:'clothColor'}[wardrobeTab];
  const options=colorKey?wardrobe[colorKey].map(color=>[color,'']):Object.entries(wardrobe[wardrobeTab]);
  for(const [value,label] of options){
    const price=wardrobe.price[value]??0;
    const owned=!price||state.owned.includes(value);
    const button=action('',()=>wearItem(wardrobeTab,value,price),'choice wardrobe-item');
    button.setAttribute('aria-pressed',String(state.look[wardrobeTab]===value));
    if(colorKey){
      button.classList.add('swatch');button.style.setProperty('--swatch',value);
      button.setAttribute('aria-label','Màu '+value);
    }else{
      const sprite=document.createElement('canvas');
      sprite.width=chibiWidth;sprite.height=chibiHeight;sprite.setAttribute('aria-hidden','true');
      // Xem kiểu tóc thì bỏ mũ ra để thấy rõ tóc.
      const hairOnly=wardrobeTab==='hairStyle'||wardrobeTab==='hairColor';
      personSprite(sprite,{...state.look,...(hairOnly?{hat:'none'}:{}),[wardrobeTab]:value});
      const text=document.createElement('span');
      text.textContent=label+(owned?'':' · '+price+' xu');
      button.append(sprite,text);
    }
    list.append(button);
  }
  const extras=group('study-actions');
  const glasses=action(state.look.glasses?'Bỏ kính':'Đeo kính',()=>{state.look={...state.look,glasses:!state.look.glasses};commit();avatarView();},'small');
  extras.append(glasses);
}
function wearItem(key,value,price){
  if(price&&!state.owned.includes(value)){
    if(state.coins<price){message('Cần '+price+' xu để mua món này.');return;}
    state.coins-=price;state.owned.push(value);message('Đã mua và mặc thử!');
  }
  state.look={...state.look,[key]:value};
  commit();
  const scroll=content.parentElement.scrollTop;
  avatarView();
  content.parentElement.scrollTop=scroll;
}
function gardenView(){
  panel('Vườn hoa','Bà Mận thường đem hoa từ góc vườn này ra trang trí quầy hội chợ.');
  content.append(action('Ôn từ vựng thường ngày',()=>{
    topic='Từ vựng thông thường';cardPage=0;openView('study');
  }));
}
function dockView(){
  panel('Bến suối','Một chỗ nghỉ bên dòng nước. Ghé kho nếu mày muốn giúp anh Tín kiểm đơn.');
  content.append(action('Ghé kho hàng',()=>openView('warehouse')));
}

function positionMarker(marker,x,y){
  marker.style.setProperty('--marker-x',(x+worldOrigin.x)+'px');
  marker.style.setProperty('--marker-y',(y+sceneOffsetY())+'px');
}
function showDistrictScene(){
  const house=allVillageRooms[roomId];
  stage.dataset.scene=roomId??'village';
  find('scene-sign').hidden=!house;
  find('room-exit').hidden=!house;
  for(const marker of villageMarkers)marker.hidden=Boolean(house);
  const marks=find('room-markers');
  marks.replaceChildren();
  if(house){
    find('scene-title').textContent=house.name;
    find('scene-caption').textContent='Chạm vào bàn để học';
    house.topics.forEach((activity,index)=>{
      const button=action(activity.title,()=>{
        roomTopicIndex=index;openView(civicRooms[roomId]?'civicTopic':'roomTopic');
      },'marker room-marker');
      positionMarker(button,studySpots[index][0],studySpots[index][1]+11+(index%2)*15);
      marks.append(button);
    });
    const exit=action('Ra làng',leaveStudyHouse,'marker room-door');
    positionMarker(exit,162,217);marks.append(exit);
  }
  renderLandscape();
  drawActors();
  cameraFrame();
  playMapTransition();
}
function playMapTransition(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const layer=find('scene-transition');
  layer.getAnimations().forEach(animation=>animation.cancel());
  layer.animate([
    {opacity:1,clipPath:'inset(0 round 0px)'},
    {opacity:1,clipPath:'inset(0 round 0px)',offset:.18},
    {opacity:0,clipPath:'inset(0 round 40%)'}
  ],{duration:410,easing:'steps(8,end)'});
}
function civicTopicView(){
  const room=civicRooms[roomId];
  const activity=room?.topics[roomTopicIndex];
  if(!activity){panel('Khu công cộng','Chọn một bàn để bắt đầu.');return;}
  if(activity.npc){activeTownNpc=activity.npc;townNpcView();return;}
  if(activity.duo){townDuoView();return;}
  panel(activity.title,room.name+' · Chọn câu nói phù hợp để đáp lại.');
  content.append(action('Bắt đầu hội thoại',()=>startTownActivity(activity.activity)));
}
const stage=viewport.parentElement;
let villageReturn=null;
function resetPosition(x,y){
  stopRoute();clearDirections();
  Object.assign(player,{x,y,direction:'down',frame:0});
  Object.assign(kitten,{x:x-6,y:y+5,direction:'down'});
  trail.splice(0,trail.length,{x:kitten.x,y:kitten.y});
}
function enterStudyHouse(id){
  if(dialog.open)dialog.close();
  villageReturn=allVillageRooms[id].entry;
  roomId=id;
  resetPosition(162,176);
  showDistrictScene();
}
function leaveStudyHouse(){
  if(!roomId)return;
  if(dialog.open)dialog.close();
  doorLatch=Object.keys(villagePlaces).find(key=>villagePlaces[key].entry===villageReturn)??null;
  roomId=null;
  resetPosition(...villageReturn);
  showDistrictScene();
}
find('room-exit').onclick=leaveStudyHouse;
