/* Engine phố đi ngang: mỗi khu là một con phố cuộn trái/phải, cửa nhà mở ra nội thất riêng.
   Nâng cấp Concept: Thẻ từ vựng song ngữ nổi trực tiếp trên màn hình, mini-map địa hình & tông màu ấm áp. */

/* ---------- Nhân vật và tủ đồ ---------- */
if(!state.look||!decodeLook(encodeLook(state.look))){
  state.look={...(legacyAvatars[state.avatar]??defaultLook)};
}
state.look={...defaultLook,...state.look};
state.owned=state.owned??[];
function playerLook(){return state.look;}
function playerName(){return (state.look.name||'Bạn').slice(0,14);}
const vectors={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};

/* ---------- Danh bạ địa điểm ---------- */
const placeMap={};
for(const [mapId,map] of Object.entries(MAPS)){
  for(const b of map.buildings)placeMap[b.id]=mapId;
  for(const h of map.hotspots??[])placeMap[h.id]=mapId;
}
function placeName(id){if(id==='courtyard-stop')return 'Trạm xe Làng Mầm';return venues[id]?.name??allVillageRooms[id]?.name??placeInfo[id]?.name??id;}
function placeWord(id){const name=placeName(id);return venues[id]?.word??placeInfo[id]?.word??[name,name,name];}
const villagePlaces=Object.fromEntries(Object.keys(placeMap).map(id=>[id,{name:placeName(id),map:placeMap[id]}]));

const npcGreetings={
  grandma:['Welcome home, dear!','어서 와, 우리 손주!','Về rồi đấy à, cháu yêu!'],
  vendor:['Fresh apples & veggies!','신선한 사과와 채소!','Táo tươi & rau sạch đây!'],
  keeper:['We have new orders today.','오늘 새 주문이 있어요.','Hôm nay có đơn hàng mới.'],
  driver:['The tram leaves soon.','전차가 곧 출발해요.','Tàu điện sắp chạy rồi.'],
  nurse:['How are you feeling today?','오늘 몸은 좀 어때요?','Hôm nay em thấy trong người thế nào?'],
  teacher:['Class starts at eight.','수업은 여덟 시에 시작해요.','Tám giờ vào lớp nhé.'],
  rancher:['The hens are hungry.','닭들이 배고파요.','Đàn gà đang đói bụng.'],
  student:['I want to buy an apple!','사과 사고 싶어요!','Con muốn mua táo!'],
  fruit:['Try a piece, please.','한 조각 드셔 보세요.','Mời thử một miếng nhé.'],
  baker:['Fresh bread from the oven!','방금 구운 빵이에요!','Bánh mì vừa ra lò!'],
  neighbor:['Let’s get a coffee!','커피 한잔 마셔요!','Làm ly cà phê nhé!'],
  mail:['You have a letter!','편지 왔어요!','Bạn có thư nè!'],
  trader:['The delivery truck is here.','배달 트럭이 왔어요.','Xe giao hàng tới rồi.'],
  guest:['Nice to meet you!','만나서 반가워요!','Rất vui được gặp bạn!'],
  bookish:['Looking for a good book?','좋은 책을 찾고 있어요?','Bạn đang tìm sách hay à?']
};

/* ---------- Vẽ sẵn từng khu ---------- */
const layers={};
function buildMap(id){
  if(layers[id])return layers[id];
  if(id==='lang')return layers[id]=buildCourtyard();
  const map=MAPS[id], W=map.width, H=STREET.H;
  const [base,c]=newCanvas(W,H), [lights,lc]=newCanvas(W,H);
  nGround(c,map);
  const doors=map.buildings.map(b=>{
    const x=nBuilding(c,b,lc);
    return {id:b.id,x,left:b.x-2,right:b.x+b.w+3,top:b.kind==='field'||b.kind==='garden'?STREET.GROUND-58:Math.max(6,STREET.GROUND-b.h-12)};
  });
  nDetails(c,map,id);
  for(const h of map.hotspots??[])doors.push({id:h.id,x:h.x+14,left:h.x-6,right:h.x+44,top:STREET.GROUND-30});
  for(let x=21;x<W;x+=126){
    blob(lc,x,STREET.GROUND-9,11,'#ffd97d38');
    R(lc,x-2,STREET.GROUND-12,6,3,'#ffe9a8');
  }
  return layers[id]={base,lights,doors};
}

/* ---------- Nội thất ---------- */
const roomLayers={};
const deskSpotsFor=id=>schoolHouses[id]?.topics.map((t,i)=>({x:deskSpots[i][0],y:deskSpots[i][1]+16,topic:i,label:t.title})) ;
for(const id of Object.keys(schoolHouses))if(ROOMS[id])ROOMS[id].spots=deskSpotsFor(id);
for(const [id,room] of Object.entries(civicRooms))if(ROOMS[id])ROOMS[id].spots.forEach(s=>{if(s.topic!==undefined)s.label=room.topics[s.topic].title;});
function roomTitle(id){return allVillageRooms[id]?.name??venues[id]?.name??placeName(id);}
function buildRoom(id){
  if(roomLayers[id])return roomLayers[id];
  const room=ROOMS[id];const [k,c]=newCanvas(ROOM.W,ROOM.H+6);
  nRoom(c,room);
  return roomLayers[id]=k;
}

/* ---------- Trạng thái thế giới ---------- */
const streetCanvas=find('street');
const sctx=streetCanvas.getContext('2d');
const stage=streetCanvas.parentElement;
const chatbox=find('chatbox');
const streetHud=stage.querySelector('.hud-top');
const streetDock=stage.querySelector('.world-dock');
const streetTools=streetDock.querySelector('.world-tools');
let scene={type:'map',id:MAPS[state.where?.map]?'lang':'lang'};
if(MAPS[state.where?.map])scene.id=state.where.map;
const onCourtyard=()=>scene.type==='map'&&scene.id==='lang';
const spawnX=Math.max(20,Math.min(MAPS[scene.id].width-20,Number(state.where?.x)||(onCourtyard()?265:150)));
const savedY=Number(state.where?.courtY);
const player={x:spawnX,y:onCourtyard()?(courtWalkable(spawnX,savedY)&&Number.isFinite(savedY)?savedY:235):146,direction:'down',frame:0};
let camX=0,view0={S:1,y0:0,viewW:200,viewH:270,x0:0};
let target=null,npcs=[],walkers=[],cars=[];
let moving=false,walkTime=0,lastTime=0,night=false;
let friendGhost=null;
const keys=new Set();
const keyDirections={ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',ArrowDown:'down',KeyS:'down',ArrowRight:'right',KeyD:'right'};
const rnd=(a,b)=>a+Math.random()*(b-a);

function sceneKey(){return scene.type+':'+scene.id;}
function validSceneKey(key){
  if(typeof key!=='string')return false;
  const [type,id]=key.split(':');
  return (type==='map'&&Object.hasOwn(MAPS,id))||(type==='room'&&Object.hasOwn(ROOMS,id));
}
function populateMap(id){
  const map=MAPS[id];
  npcs=map.npcs.map(([npc,x,y])=>({id:npc,home:x,x,y:y??rnd(136,152),direction:'down',frame:0,wait:rnd(0,3),goal:null}));
  const extras=Object.keys(residentLooks).filter(key=>!map.npcs.some(([n])=>n===key));
  walkers=map.type==='rural'?[]:[0,1].map(i=>({look:residentLooks[extras[(i*5+id.length)%extras.length]],x:rnd(0,map.width),y:i?150:140,speed:(i?1:-1)*rnd(16,22),frame:0}));
  cars=map.traffic.map(([kind,color],i)=>{const lane=i%2;return {kind,color,lane,x:rnd(0,map.width),speed:(lane?1:-1)*(kind==='tractor'?14:kind==='bus'?26:rnd(30,48)),base:0};});
  cars.forEach(car=>car.base=car.speed);
}
populateMap(scene.id);

/* ---------- Kích thước khung hình ---------- */
function measure(){
  const dpr=window.devicePixelRatio||1;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(streetCanvas.width!==Math.round(w*dpr)||streetCanvas.height!==Math.round(h*dpr)){streetCanvas.width=Math.round(w*dpr);streetCanvas.height=Math.round(h*dpr);}
  const stageTop=stage.getBoundingClientRect().top;
  const top=streetHud.getBoundingClientRect().bottom-stageTop+6;
  const dockHeight=streetDock.getBoundingClientRect().height;
  const chatSpace=parseFloat(getComputedStyle(chatbox).maxHeight)||0;
  const dockBottom=dockHeight ? streetTools.getBoundingClientRect().top-stageTop-4 : h-8;
  const available=Math.max(1,dockBottom-chatSpace-6-top);
  if(scene.type==='map'){
    const frameHeight=onCourtyard()?courtyardHeight:STREET.ROAD_BOT;
    const S=Math.min(available/frameHeight,w/240)*dpr;
    const viewW=streetCanvas.width/S,viewH=streetCanvas.height/S;
    view0={S,viewW,viewH,y0:(top+(available-frameHeight*S/dpr)/2)*dpr/S,x0:0};
  }else{
    const S=Math.min(available/(ROOM.H+6),Math.max(1,w-16)/ROOM.W)*dpr;
    view0={S,viewW:streetCanvas.width/S,viewH:streetCanvas.height/S,x0:(streetCanvas.width-ROOM.W*S)/2,y0:top*dpr+(available*dpr-(ROOM.H+6)*S)/2};
  }
}
const streetLayout=new ResizeObserver(measure);
for(const element of [stage,streetHud,streetTools])streetLayout.observe(element);
addEventListener('resize',measure);

/* ---------- Chuyển cảnh ---------- */
function playMapTransition(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const layer=find('scene-transition');
  layer.getAnimations().forEach(animation=>animation.cancel());
  layer.animate([{opacity:1},{opacity:1,offset:.25},{opacity:0}],{duration:420,easing:'steps(6,end)'});
}
function saveWhere(){
  state.where={map:scene.type==='map'?scene.id:scene.from,x:Math.round(scene.type==='map'?player.x:scene.doorX)};
  if(onCourtyard()&&courtWalkable(player.x,player.y))state.where.courtY=Math.round(player.y);
  try{localStorage.setItem(saveKey,JSON.stringify(state));}catch{}
}
function snapCamera(){measure();const W=MAPS[scene.id].width;camX=Math.max(0,Math.min(W-view0.viewW,player.x-view0.viewW/2));if(W<view0.viewW)camX=(W-view0.viewW)/2;}
function resetPosition(x,y=146){
  target=null;keys.clear();
  Object.assign(player,{x,y,direction:'down',frame:0});
  Object.assign(kitten,{x:x-14,y:y+3});
}
function switchMap(id,x){
  if(scene.type==='room')roomId=null;
  scene={type:'map',id};buildMap(id);populateMap(id);
  resetPosition(x,onCourtyard()?pavementY:146);snapCamera();playMapTransition();saveWhere();renderPlaceLabel();lastChatKey='';
}
function enterRoom(id){
  if(!ROOMS[id]){openView(id);return;}
  if(dialog.open)dialog.close();
  const from=scene.type==='map'?scene.id:placeMap[id]??scene.from;
  const doorX=buildMap(from).doors.find(d=>d.id===id)?.x??player.x;
  scene={type:'room',id,from,doorX};roomId=id;roomTopicIndex=0;
  buildRoom(id);resetPosition(120,156);player.direction='up';
  measure();playMapTransition();saveWhere();renderPlaceLabel();lastChatKey='';
}
function leaveRoom(){
  if(scene.type!=='room')return;
  if(dialog.open)dialog.close();
  const {from,doorX}=scene;roomId=null;
  scene={type:'map',id:from};buildMap(from);populateMap(from);
  const doorY=buildMap(from).doors.find(d=>d.x===doorX)?.y;
  resetPosition(doorX,doorY??STREET.WALK_TOP+14);snapCamera();playMapTransition();saveWhere();renderPlaceLabel();lastChatKey='';
}
const enterStudyHouse=id=>{if(placeMap[id]&&scene.type==='map'&&scene.id!==placeMap[id])switchMap(placeMap[id],buildMap(placeMap[id]).doors.find(d=>d.id===id).x);enterRoom(id);};
const leaveStudyHouse=leaveRoom;
function visitPlace(place){
  target=null;
  if(ROOMS[place]){enterRoom(place);return;}
  if(place==='courtyard-stop'){openView('transport');return;}
  openView(place);
}
function travelTownTo(place){
  if(dialog.open)dialog.close();
  if(scene.type==='room')leaveRoom();
  const mapId=placeMap[place];
  if(!mapId){openView(place);return;}
  const door=buildMap(mapId).doors.find(d=>d.id===place);
  if(scene.id!==mapId){const W=MAPS[mapId].width;switchMap(mapId,Math.max(16,Math.min(W-16,door.x+(door.x<W/2?40:-40))));}
  setDestination({x:door.x,y:door.y??STREET.WALK_TOP+10,place});
}
const walkToPlace=travelTownTo;
function setDestination(goal){
  if(!onCourtyard()){target=goal;return;}
  if(goal.x<4||goal.x>courtyardWidth-4)goal.y=pavementY;
  const path=courtRoute(player,goal);
  if(path.length&&goal.x<4)path.push({x:0,y:pavementY});
  if(path.length&&goal.x>courtyardWidth-4)path.push({x:courtyardWidth,y:pavementY});
  target=path.length?{...goal,path,index:0}:null;
}
function goTo(x,y,place=null){setDestination({x,y,place});}

/* ---------- Cập nhật mỗi khung hình ---------- */
function bounds(){
  return scene.type==='map'?{left:0,right:MAPS[scene.id].width,top:onCourtyard()?44:STREET.WALK_TOP+10,bottom:onCourtyard()?229:STREET.WALK_BOT-2}
    :{left:14,right:226,top:ROOM.WALL+16,bottom:ROOM.H-4};
}
function nearestDoor(){
  if(scene.type!=='map')return null;
  return buildMap(scene.id).doors.find(d=>d.y===undefined?(Math.abs(player.x-d.x)<15&&player.y<STREET.WALK_TOP+22):Math.hypot(player.x-d.x,player.y-d.y)<10)??null;
}
function nearestNpc(){
  if(scene.type!=='map')return null;
  return npcs.find(n=>Math.abs(n.x-player.x)<16&&Math.abs(n.y-player.y)<12)??null;
}
function roomSpots(){return ROOMS[scene.id]?.spots??[];}
function nearestSpot(){
  if(scene.type!=='room')return null;
  return roomSpots().find(s=>Math.hypot(s.x-player.x,s.y-player.y)<16)??null;
}
function nearRoomExit(){
  return scene.type==='room'&&Math.abs(player.x-120)<16&&player.y>=ROOM.H-9;
}
let upLatch=false;
function walk(dt){
  const speed=(scene.type==='map'?64:56)*dt;
  let dx=0,dy=0;
  for(const code of keys){const dir=keyDirections[code];if(dir){dx+=vectors[dir][0];dy+=vectors[dir][1];}}
  const b=bounds();
  if(dx||dy){
    target=null;
    const len=Math.hypot(dx,dy);
    player.direction=Math.abs(dx)>=Math.abs(dy)&&dx?(dx<0?'left':'right'):(dy<0?'up':'down');
    const nx=player.x+dx*speed/len,ny=player.y+dy*speed/len;
    if(dy<0&&ny<b.top&&scene.type==='map'){const door=nearestDoor();if(door&&!upLatch){upLatch=true;visitPlace(door.id);return false;}}
    if(dy>0&&ny>b.bottom&&scene.type==='room'&&Math.abs(player.x-120)<16){leaveRoom();return false;}
    if(onCourtyard()){
      if(courtWalkable(nx,player.y))player.x=nx;
      if(courtWalkable(player.x,ny))player.y=ny;
    }else{player.x=nx;player.y=Math.max(b.top,Math.min(b.bottom,ny));}
    return checkEdges();
  }
  if(!target)return false;
  const point=target.path?.[target.index]??target;
  const tx=point.x,ty=Math.max(b.top,Math.min(b.bottom,point.y));
  const ddx=tx-player.x,ddy=ty-player.y,dist=Math.hypot(ddx,ddy);
  if(dist<.12){
    if(target.path&&target.index<target.path.length-1){target.index++;return true;}
    const reached=target;target=null;
    if(reached.place)visitPlace(reached.place);
    else if(reached.npc)talkTownNpc(reached.npc);
    else if(reached.spot)useSpot(reached.spot);
    else if(reached.exit)leaveRoom();
    return false;
  }
  const step=Math.min(dist,speed);
  player.x+=ddx*step/dist;player.y+=ddy*step/dist;
  player.direction=Math.abs(ddx)>=Math.abs(ddy)?(ddx<0?'left':'right'):(ddy<0?'up':'down');
  return checkEdges();
}
function checkEdges(){
  if(scene.type!=='map')return true;
  const map=MAPS[scene.id];
  if(player.x<4){if(map.left){switchMap(map.left,MAPS[map.left].width-20);player.direction='left';return false;}player.x=4;}
  if(player.x>map.width-4){if(map.right){switchMap(map.right,20);player.direction='right';return false;}player.x=map.width-4;}
  return true;
}
function followPlayer(dt){
  const side=player.direction==='left'?1:-1;
  const gx=player.x+side*14,gy=player.y+3,dx=gx-kitten.x,dy=gy-kitten.y,d=Math.hypot(dx,dy);
  if(d<2){kitten.frame=0;return;}
  const step=Math.min(d,(d>40?140:70)*dt);
  if(onCourtyard()&&!courtWalkable(kitten.x+dx*step/d,kitten.y+dy*step/d)){
    const path=courtRoute(kitten,player);
    const next=path.find(p=>Math.hypot(p.x-kitten.x,p.y-kitten.y)>1);
    if(next){
      const gap=Math.hypot(next.x-kitten.x,next.y-kitten.y);
      kitten.x+=(next.x-kitten.x)*Math.min(1,step/gap);
      kitten.y+=(next.y-kitten.y)*Math.min(1,step/gap);
    }
    return;
  }
  kitten.x+=dx*step/d;kitten.y+=dy*step/d;
  kitten.direction=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
  kitten.frame=Math.floor(performance.now()/120)%2;
}
function updateNpcs(dt){
  for(const n of npcs){
    const near=Math.abs(n.x-player.x)<22&&Math.abs(n.y-player.y)<16;
    if(near){n.direction=player.x<n.x?'left':'right';n.frame=0;continue;}
    if(onCourtyard()){n.frame=0;n.direction='down';continue;}
    if(n.wait>0){n.wait-=dt;n.frame=0;continue;}
    if(n.goal===null)n.goal=n.home+rnd(-30,30);
    const d=n.goal-n.x;
    if(Math.abs(d)<1){n.goal=null;n.wait=rnd(2,5);n.direction='down';continue;}
    n.x+=Math.sign(d)*Math.min(Math.abs(d),18*dt);n.direction=d<0?'left':'right';
    n.frame=Math.floor(performance.now()/150)%4;
  }
  const W=scene.type==='map'?MAPS[scene.id].width:0;
  for(const w of walkers){w.x+=w.speed*dt;if(w.x<-30)w.x=W+30;if(w.x>W+30)w.x=-30;w.frame=Math.floor(performance.now()/160)%4;}
}
function updateCars(dt){
  const W=MAPS[scene.id]?.width??0;
  for(const car of cars){
    const sprite=nVehicle(car.kind,car.color,false);
    const ahead=cars.filter(o=>o!==car&&o.lane===car.lane&&Math.sign(o.x-car.x)===Math.sign(car.base)).sort((a,b)=>Math.abs(a.x-car.x)-Math.abs(b.x-car.x))[0];
    car.speed=car.base;
    if(ahead&&Math.abs(ahead.x-car.x)<sprite.width+14)car.speed=Math.sign(car.base)*Math.min(Math.abs(car.base),Math.abs(ahead.speed)*.9);
    car.x+=car.speed*dt;
    if(car.base<0&&car.x<-140)car.x=W+rnd(40,260);
    if(car.base>0&&car.x>W+140)car.x=-rnd(100,320);
  }
}

/* ---------- Vẽ ---------- */
const catCache=new Map();
function catSprite(canvas,direction,frame){
  const {ctx,box:r}=pixelPainter(canvas);
  ctx.clearRect(0,0,20,14);
  const stroke='#3d2616',orange='#e09556',cream='#fff8eb';
  r(4,12,12,2,'#3d261633');
  if(direction==='left'||direction==='right'){
    if(direction==='left'){ctx.save();ctx.translate(20,0);ctx.scale(-1,1);}
    r(2,3,2,6,stroke);r(3,4,2,5,orange);r(4,7,9,4,stroke);
    r(5,7,8,3,orange);r(11,3,7,7,stroke);r(12,4,5,5,orange);
    r(12,2,2,3,stroke);r(16,2,2,3,stroke);
    r(15,7,3,2,cream);r(16,6,1,1,stroke);r(11,8,2,2,'#65b8d9');
    r(5+(frame%2),10,2,2,stroke);r(12-(frame%2),10,2,2,stroke);
    if(direction==='left')ctx.restore();
  }else{
    r(6,3,8,9,stroke);r(5,5,10,5,stroke);r(6,2,2,4,stroke);
    r(12,2,2,4,stroke);r(6,5,8,4,orange);r(7,9,6,2,orange);
    r(7+(frame%2),11,2,2,stroke);r(11-(frame%2),11,2,2,stroke);
    if(direction==='down'){r(7,8,6,2,cream);r(7,7,1,1,stroke);r(12,7,1,1,stroke);r(8,10,4,1,'#65b8d9');}
    else r(13,7,3,4,orange);
  }
}
function catImage(direction,frame){
  const key=direction+frame;
  if(!catCache.has(key)){const [k]=newCanvas(20,14);catSprite(k,direction,frame);catCache.set(key,k);}
  return catCache.get(key);
}
function drawPerson(ctx,look,x,y,direction,frame){
  courtyardPerson(ctx,look,x,y,direction,frame);
}

const labels=[];
const wordBubbles=[];

function render(){
  const {S,y0,x0,viewW}=view0;
  const ctx=sctx;ctx.imageSmoothingEnabled=false;
  ctx.setTransform(1,0,0,1,0,0);
  labels.length=0;
  wordBubbles.length=0;

  if(scene.type==='map'){
    const layer=buildMap(scene.id),map=MAPS[scene.id];
    const mapH=onCourtyard()?courtyardHeight:STREET.H;
    ctx.fillStyle=night?'#1c2638':'#8ecae6';
    ctx.fillRect(0,0,streetCanvas.width,Math.ceil(y0*S)+2);
    ctx.fillStyle=night?'#17202e':map.type==='coast'?'#e8d29c':'#7ec45a';
    ctx.fillRect(0,Math.floor((y0+mapH)*S)-1,streetCanvas.width,streetCanvas.height);

    ctx.setTransform(S,0,0,S,Math.round(-camX*S),Math.round(y0*S));
    if(map.width<viewW){ctx.fillStyle=night?'#1c2638':'#7ec45a';ctx.fillRect(camX,0,viewW,mapH);}
    ctx.drawImage(layer.base,0,0);

    if(onCourtyard()){
      wordBubbles.push(['CARROT','CÀ RỐT',115,182]);
      wordBubbles.push(['TOMATO','CÀ CHUA',168,198]);
      wordBubbles.push(['WATERING CAN','BÌNH TƯỚI',202,208]);
      wordBubbles.push(['FRESH APPLES!','TÁO TƯƠI!',398,232]);
      wordBubbles.push(['FOUNTAIN','ĐÀI PHUN NƯỚC',515,195]);
    }

    const door=nearestDoor();
    if(door){
      const y=(door.y??STREET.GROUND)-26+Math.floor(performance.now()/250)%2;
      R(ctx,door.x-3,y,7,2,'#f5c84c');R(ctx,door.x-2,y+2,5,2,'#f5c84c');R(ctx,door.x-1,y+4,3,2,'#f5c84c');
      const w=placeWord(door.id);
      wordBubbles.push([foreign(w).toUpperCase(),w[2].toUpperCase(),door.x,y-4]);
    }

    const actors=[];
    for(const n of npcs){
      actors.push({y:n.y,draw:()=>drawPerson(ctx,residentLooks[n.id]??defaultLook,n.x,n.y,n.direction,n.frame),label:[fixedTownResidents[n.id]?.name,n.x,n.y-25,'npc']});
    }
    const nearN=nearestNpc();
    if(nearN){
      const info=fixedTownResidents[nearN.id]??{line:'Hello!'},greet=npcGreetings[nearN.id]??[info.line,info.line,info.line];
      wordBubbles.push([foreign(greet),greet[2],nearN.x,nearN.y-34]);
    }

    for(const w of walkers)actors.push({y:w.y,draw:()=>drawPerson(ctx,w.look,w.x,w.y,w.speed<0?'left':'right',w.frame)});
    for(const car of cars){
      const bottom=car.lane?STREET.ROAD_BOT-2:STREET.LANE-1;
      actors.push({y:bottom,draw:()=>{const img=nVehicle(car.kind,car.color,car.base<0);ctx.drawImage(img,Math.round(car.x*4)/4-img.width/2,bottom-img.height+2);}});
    }
    pushPlayers(ctx,actors);
    actors.sort((a,b)=>a.y-b.y).forEach(a=>{a.draw();if(a.label)labels.push(a.label);});

    if(night){ctx.fillStyle='rgba(20,28,48,.22)';ctx.fillRect(camX-2,0,viewW+4,mapH+2);ctx.drawImage(layer.lights,0,0);}
    ctx.setTransform(1,0,0,1,0,0);

    drawLabels(ctx,(x,y)=>[(x-camX)*S,(y+y0)*S]);
    drawWordBubbles(ctx,(x,y)=>[(x-camX)*S,(y+y0)*S]);

    if(map.left&&camX<30)edgeLabel(ctx,'← '+MAPS[map.left].name,(8-camX)*S,((onCourtyard()?pavementY:STREET.GROUND-34)+y0)*S,'left');
    if(map.right&&camX+viewW>map.width-30)edgeLabel(ctx,MAPS[map.right].name+' →',(map.width-8-camX)*S,((onCourtyard()?pavementY:STREET.GROUND-34)+y0)*S,'right');
  }else{
    ctx.fillStyle='#2b1a0e';ctx.fillRect(0,0,streetCanvas.width,streetCanvas.height);
    ctx.setTransform(S,0,0,S,Math.round(x0),Math.round(y0));
    ctx.drawImage(buildRoom(scene.id),0,0);
    const room=ROOMS[scene.id];
    const bob=Math.floor(performance.now()/300)%2;
    for(const s of roomSpots()){R(ctx,s.x-3,s.y-30+bob,7,2,'#f5c84c');R(ctx,s.x-2,s.y-28+bob,5,2,'#f5c84c');R(ctx,s.x-1,s.y-26+bob,3,2,'#f5c84c');}
    const actors=[];
    if(room.npc&&residentLooks[room.npc])actors.push({y:room.npcAt[1]+30,draw:()=>drawPerson(ctx,residentLooks[room.npc],room.npcAt[0],room.npcAt[1]+30,'down',0),label:[fixedTownResidents[room.npc]?.name,room.npcAt[0],room.npcAt[1],'npc']});
    pushPlayers(ctx,actors);
    actors.sort((a,b)=>a.y-b.y).forEach(a=>{a.draw();if(a.label)labels.push(a.label);});
    if(night){ctx.fillStyle='rgba(24,20,42,.2)';ctx.fillRect(0,0,ROOM.W,ROOM.H+6);}
    ctx.setTransform(1,0,0,1,0,0);
    drawLabels(ctx,(x,y)=>[x0+x*S,y0+y*S]);
  }
}

    // Các thẻ từ vựng song ngữ luôn hiển thị tinh tế trên bản đồ như Hình 2
    if (onCourtyard()) {
      wordBubbles.push(['CARROT', 'CÀ RỐT', 115, 182]);
      wordBubbles.push(['TOMATO', 'CÀ CHUA', 168, 198]);
      wordBubbles.push(['WATERING CAN', 'BÌNH TƯỚI', 202, 208]);
      wordBubbles.push(['FRESH APPLES!', 'TÁO TƯƠI!', 398, 232]);
      wordBubbles.push(['FOUNTAIN', 'ĐÀI PHUN NƯỚC', 515, 195]);
    }
    const door=nearestDoor();
    if(door){
      const y=(door.y??STREET.GROUND)-26+Math.floor(performance.now()/250)%2;
      R(ctx,door.x-3,y,7,2,'#f5c84c');R(ctx,door.x-2,y+2,5,2,'#f5c84c');R(ctx,door.x-1,y+4,3,2,'#f5c84c');
      const w=placeWord(door.id);
      wordBubbles.push([foreign(w).toUpperCase(),w[2].toUpperCase(),door.x,y-4]);
    }

    const actors=[];
    for(const n of npcs){
      actors.push({y:n.y,draw:()=>drawPerson(ctx,residentLooks[n.id],n.x,n.y,n.direction,n.frame),label:[fixedTownResidents[n.id]?.name,n.x,n.y-23,'npc']});
    }
    const nearN=nearestNpc();
    if(nearN){
      const info=fixedTownResidents[nearN.id],greet=npcGreetings[nearN.id]??[info.line,info.line,info.line];
      wordBubbles.push([foreign(greet),greet[2],nearN.x,nearN.y-32]);
    }

    for(const w of walkers)actors.push({y:w.y,draw:()=>drawPerson(ctx,w.look,w.x,w.y,w.speed<0?'left':'right',w.frame)});
    for(const car of cars){
      const bottom=car.lane?STREET.ROAD_BOT-2:STREET.LANE-1;
      actors.push({y:bottom,draw:()=>{const img=nVehicle(car.kind,car.color,car.base<0);ctx.drawImage(img,Math.round(car.x*4)/4-img.width/2,bottom-img.height+2);}});
    }
    pushPlayers(ctx,actors);
    actors.sort((a,b)=>a.y-b.y).forEach(a=>{a.draw();if(a.label)labels.push(a.label);});

    if(night){ctx.fillStyle='rgba(20,28,48,.38)';ctx.fillRect(camX-2,0,viewW+4,STREET.H+2);ctx.drawImage(layer.lights,0,0);}
    ctx.setTransform(1,0,0,1,0,0);

    drawLabels(ctx,(x,y)=>[(x-camX)*S,(y+y0)*S]);
    drawWordBubbles(ctx,(x,y)=>[(x-camX)*S,(y+y0)*S]);

    if(map.left&&camX<30)edgeLabel(ctx,'← '+MAPS[map.left].name,(8-camX)*S,((onCourtyard()?pavementY:STREET.GROUND-34)+y0)*S,'left');
    if(map.right&&camX+viewW>map.width-30)edgeLabel(ctx,MAPS[map.right].name+' →',(map.width-8-camX)*S,((onCourtyard()?pavementY:STREET.GROUND-34)+y0)*S,'right');
  }else{
    ctx.fillStyle='#2b1a0e';ctx.fillRect(0,0,streetCanvas.width,streetCanvas.height);
    ctx.setTransform(S,0,0,S,Math.round(x0),Math.round(y0));
    ctx.drawImage(buildRoom(scene.id),0,0);
    const room=ROOMS[scene.id];
    const bob=Math.floor(performance.now()/300)%2;
    for(const s of roomSpots()){R(ctx,s.x-3,s.y-30+bob,7,2,'#f5c84c');R(ctx,s.x-2,s.y-28+bob,5,2,'#f5c84c');R(ctx,s.x-1,s.y-26+bob,3,2,'#f5c84c');}
    const actors=[];
    if(room.npc&&residentLooks[room.npc])actors.push({y:room.npcAt[1]+30,draw:()=>drawPerson(ctx,residentLooks[room.npc],room.npcAt[0],room.npcAt[1]+30,'down',0),label:[fixedTownResidents[room.npc]?.name,room.npcAt[0],room.npcAt[1],'npc']});
    pushPlayers(ctx,actors);
    actors.sort((a,b)=>a.y-b.y).forEach(a=>{a.draw();if(a.label)labels.push(a.label);});
    if(night){ctx.fillStyle='rgba(24,20,42,.24)';ctx.fillRect(0,0,ROOM.W,ROOM.H+6);}
    ctx.setTransform(1,0,0,1,0,0);
    drawLabels(ctx,(x,y)=>[x0+x*S,y0+y*S]);
  }
}

function pushPlayers(ctx,actors){
  actors.push({y:kitten.y,draw:()=>ctx.drawImage(catImage(kitten.direction,kitten.frame),Math.round(kitten.x)-10,Math.round(kitten.y)-13)});
  actors.push({y:player.y,draw:()=>drawPerson(ctx,playerLook(),player.x,player.y,player.direction,player.frame),label:[playerName(),player.x,player.y-23,'hero']});
  if(friendGhost&&friendGhost.scene===sceneKey()){const f=friendGhost;actors.push({y:f.y,draw:()=>drawPerson(ctx,f.look,f.x,f.y,f.direction,f.frame),label:[f.name,f.x,f.y-23,'friend']});}
}

/* Thẻ từ vựng song ngữ màu trắng viền nâu như trong Concept */
function drawWordBubbles(ctx,toScreen){
  const size=Math.round(Math.max(13,Math.min(18,view0.S*4.2)));
  ctx.font='bold '+size+'px VT323, monospace';
  ctx.textAlign='center';
  for(const [en,vi,x,y] of wordBubbles){
    const [sx,sy]=toScreen(x,y);
    const w=Math.max(ctx.measureText(en).width,ctx.measureText(vi).width)+22;
    const h=size*2+10;
    const bx=Math.round(sx-w/2),by=Math.round(sy-h);
    // Viền nâu sẫm & nền kem trắng
    ctx.fillStyle='#3d2616';
    ctx.fillRect(bx-2,by-2,w+4,h+4);
    ctx.fillStyle='#fffdf7';
    ctx.fillRect(bx,by,w,h);
    // Mũi nhọn trỏ xuống vật thể
    ctx.fillStyle='#3d2616';
    ctx.fillRect(Math.round(sx-3),by+h+2,6,3);
    ctx.fillStyle='#fffdf7';
    ctx.fillRect(Math.round(sx-2),by+h,4,3);
    // Chữ tiếng Anh đậm & tiếng Việt bên dưới
    ctx.fillStyle='#2e1a0b';
    ctx.fillText(en+' 📖',Math.round(sx),by+size+2);
    ctx.fillStyle='#7d491e';
    ctx.fillText(vi,Math.round(sx),by+size*2+4);
  }
}

function drawLabels(ctx,toScreen){
  const size=Math.round(Math.max(14,Math.min(20,view0.S*4.8)));
  ctx.font=size+'px VT323, monospace';ctx.textAlign='center';ctx.textBaseline='bottom';
  for(const [text,x,y,kind] of labels){
    if(!text)continue;
    const [sx,sy]=toScreen(x,y);const w=ctx.measureText(text).width+10;
    ctx.fillStyle=kind==='hero'?'#d96448ee':kind==='friend'?'#4475abee':'#fff6e3e6';
    ctx.fillRect(Math.round(sx-w/2),Math.round(sy-size),Math.round(w),size);
    ctx.strokeStyle='#3d2616';ctx.lineWidth=1;
    ctx.strokeRect(Math.round(sx-w/2),Math.round(sy-size),Math.round(w),size);
    ctx.fillStyle=kind==='hero'||kind==='friend'?'#fffcf5':'#3d2616';
    ctx.fillText(text,Math.round(sx),Math.round(sy));
  }
}

function edgeLabel(ctx,text,x,y,side){
  const size=Math.round(Math.max(15,Math.min(22,view0.S*5)));
  ctx.font=size+'px VT323, monospace';ctx.textBaseline='bottom';ctx.textAlign=side;
  const w=ctx.measureText(text).width+12;
  const bx=Math.round(side==='left'?x:x-w),by=Math.round(y-size);
  ctx.fillStyle='#c48141f2';ctx.fillRect(bx,by,Math.round(w),size);
  ctx.strokeStyle='#3d2616';ctx.lineWidth=2;ctx.strokeRect(bx,by,Math.round(w),size);
  ctx.fillStyle='#fff9eb';ctx.fillText(text,Math.round(side==='left'?x+6:x-6),Math.round(y));
}

/* ---------- Khung chat dưới cùng ---------- */
let lastChatKey='';
const chatFace=find('chat-face');
function setChat(key,{face,name,line,lineLang,sub,actions}){
  if(key===lastChatKey&&!chatbox.hidden)return;
  lastChatKey=key;
  chatbox.hidden=false;
  const fctx=chatFace.getContext('2d');fctx.clearRect(0,0,chatFace.width,chatFace.height);
  if(face)courtyardPortrait(chatFace,face);
  find('chat-name').textContent=name;
  const lineEl=find('chat-line');lineEl.textContent=line;if(lineLang)lineEl.lang=lineLang;else lineEl.removeAttribute('lang');
  find('chat-sub').textContent=sub??'';
  const box=find('chat-actions');box.replaceChildren(...actions.map(([label,fn,cls])=>action(label,fn,cls??'small')));
}
const foreign=words=>words[state.language==='ko'?1:0];
function sayButton(text){return canSpeak()?[['🔊 Nghe',()=>speak(text)]]:[];}
function updateChat(){
  const lang=state.language;
  if(scene.type==='map'){
    const npc=nearestNpc();
    if(npc){
      const info=fixedTownResidents[npc.id],greet=npcGreetings[npc.id]??[info.line,info.line,info.line];
      setChat('npc:'+npc.id+lang,{face:residentLooks[npc.id],name:info.name,line:foreign(greet),lineLang:lang,sub:greet[2],
        actions:[['Nói chuyện',()=>talkTownNpc(npc.id),'action'],...sayButton(foreign(greet))]});
      return;
    }
    const door=nearestDoor();
    if(door){
      const word=placeWord(door.id),venue=venues[door.id];
      const face=residentLooks[venue?.npc]??residentLooks[ROOMS[door.id]?.npc]??null;
      setChat('door:'+door.id+lang,{face,name:placeName(door.id),line:foreign(word),lineLang:lang,sub:word[2],
        actions:[['Vào '+placeName(door.id),()=>visitPlace(door.id),'action'],...sayButton(foreign(word))]});
      return;
    }
    chatbox.hidden=true;
    return;
  }
  const spot=nearestSpot();
  if(spot){
    setChat('spot:'+scene.id+roomSpots().indexOf(spot),{face:residentLooks[ROOMS[scene.id].npc]??playerLook(),name:roomTitle(scene.id),line:spot.label,
      sub:'Bấm Enter hoặc nút Bắt đầu.',actions:[['Bắt đầu',()=>useSpot(spot),'action']]});
    return;
  }
  if(nearRoomExit()){
    setChat('exit:'+scene.id,{face:null,name:roomTitle(scene.id),line:'Lối ra',actions:[['Ra phố',leaveRoom,'action']]});
    return;
  }
  chatbox.hidden=true;
}
let activeVenue=null;
function useSpot(spot){
  target=null;
  if(spot.topic!==undefined){roomTopicIndex=spot.topic;openView(civicRooms[scene.id]?'civicTopic':'roomTopic');}
  else if(spot.activity){activeVenue=spot.activity;openView('venue');}
  else if(spot.unit){const index=pathUnits.findIndex(u=>u.id===spot.unit);if(index>=0){activeUnit=index;openView('pathUnit');}}
  else if(spot.view)openView(spot.view);
}

/* ---------- Bảng thông tin ---------- */
function venueView(){
  const venue=venues[activeVenue];
  panel(venue.name,(venue.who?venue.who+' · ':'')+'“'+foreign(venue.word)+'” nghĩa là '+venue.word[2].toLowerCase()+'.',venue.npc??'');
  const portrait=content.querySelector('.portrait canvas');
  if(portrait&&venue.npc)courtyardPortrait(portrait,residentLooks[venue.npc]);
  const buttons=group('study-actions');
  buttons.append(action('Bắt đầu hội thoại',()=>startTownActivity(activeVenue)));
  const unit=pathUnits.findIndex(u=>u.id===venue.unit);
  if(unit>=0)buttons.append(action('Bài liên quan: '+pathUnits[unit].title,()=>{activeUnit=unit;openView('pathUnit');},'small'));
  if(state.town.activities?.[activeVenue]){const done=document.createElement('p');done.textContent='✓ Bạn đã hoàn thành hội thoại ở đây.';content.append(done);}
}
function drawView(){
  const renderers={path:pathView,pathUnit:pathUnitView,factories:factoriesView,barn:barnView,orders:ordersView,review:reviewView,home:homeView,farm:farmView,market:marketView,warehouse:warehouseView,square:squareView,study:studyView,quests:questsView,travel:travelView,avatars:avatarView,garden:gardenView,dock:dockView,houses:housesView,roomTopic:roomTopicView,friends:friendsView,ranch:ranchView,transport:transportView,townNpc:townNpcView,civicTopic:civicTopicView,townDuo:townDuoView,venue:venueView};
  renderers[view]();
  if(scene.type==='map'&&placeMap[view])addLocationScene(view);
  content.querySelector('h2').focus();
}
function addLocationScene(place){
  const mapId=placeMap[place];if(!mapId)return;
  const layer=buildMap(mapId),door=layer.doors.find(d=>d.id===place);if(!door)return;
  const w=Math.min(240,Math.max(150,door.right-door.left+30)),top=Math.max(0,door.top-12),h=(door.y===undefined?STREET.WALK_BOT:door.y+8)-top;
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.className='location-scene';
  canvas.style.aspectRatio=w+' / '+h;canvas.setAttribute('aria-hidden','true');
  const left=Math.max(0,Math.min(layer.base.width-w,door.x-w/2));
  const ctx=canvas.getContext('2d');ctx.drawImage(layer.base,left,top,w,h,0,0,w,h);
  if(night){ctx.fillStyle='rgba(14,16,42,.5)';ctx.fillRect(0,0,w,h);ctx.drawImage(layer.lights,left,top,w,h,0,0,w,h);}
  content.prepend(canvas);
}
function regionMap(){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=96;canvas.className='region-map';canvas.setAttribute('aria-hidden','true');
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  R(c,0,0,320,96,'#65b8d9');for(let y=4;y<96;y+=7)for(let x=(y*5)%13;x<320;x+=13)R(c,x,y,4,1,'#96dcf0');
  const colors={rural:['#76bf63','#a6e079'],town:['#e0b878','#fcf2dc'],city:['#c2bbb0','#e6e1d8'],coast:['#f5d284','#ffeaa8']};
  const pos=MAP_ORDER.map((id,i)=>[18+i*40,48+Math.round(Math.sin(i*1.3)*16)]);
  pos.forEach(([x,y],i)=>{const [a,b]=colors[MAPS[MAP_ORDER[i]].type];blob(c,x,y,17,'#3d2616');blob(c,x,y,16,a);blob(c,x-4,y-4,8,b);});
  for(let i=0;i<pos.length-1;i++){const [x1,y1]=pos[i],[x2,y2]=pos[i+1];for(let t=0;t<=1;t+=.04)R(c,x1+(x2-x1)*t-1,y1+(y2-y1)*t-1,3,3,(t*25|0)%2?'#fffcf5':'#c48141');}
  pos.forEach(([x,y],i)=>{const here=MAP_ORDER[i]===(scene.type==='map'?scene.id:scene.from);blob(c,x,y,5,'#3d2616');blob(c,x,y,4,here?'#e0645a':'#fffcf5');text3(c,String(i+1),x-1,y-2,here?'#fffcf5':'#3d2616');});
  return canvas;
}
function travelView(){
  panel('Bản đồ vùng','Tám khu nối nhau từ trái sang phải. Đi tới mép trái hoặc phải để sang khu bên cạnh, hoặc chọn khu dưới đây để tới ngay.');
  content.append(regionMap());
  const here=scene.type==='map'?scene.id:scene.from;
  const list=group('travel-list region-list');
  MAP_ORDER.forEach((id,i)=>{
    const map=MAPS[id];
    const button=action('',()=>{dialog.close();if(scene.type==='room')leaveRoom();if(id!==scene.id)switchMap(id,40);},'choice');
    const title=document.createElement('strong');title.textContent=(i+1)+' · '+map.name+(id===here?' (bạn đang ở đây)':'');
    const places=document.createElement('small');places.textContent=map.sub+' · '+[...map.buildings,...(map.hotspots??[])].map(b=>placeName(b.id)).join(', ');
    button.append(title,places);button.disabled=id===here&&scene.type==='map';
    list.append(button);
  });
  const heading=document.createElement('h3');heading.textContent='Đi tới nơi trong '+MAPS[here].name;content.append(heading);
  const spots=group('travel-list');
  for(const b of [...MAPS[here].buildings,...(MAPS[here].hotspots??[])])spots.append(action(placeName(b.id),()=>travelTownTo(b.id),'small'));
}
function transportView(){
  panel('Bến xe buýt & Tàu điện','Chú Lâm · “Tàu chạy qua cả tám khu, 2 xu một chuyến.”','driver');
  const links=group('travel-list');
  for(const id of MAP_ORDER){
    if(id===scene.from||id===scene.id)continue;
    const button=action('Đi '+MAPS[id].name+' · 2 xu',()=>{
      if(state.coins<2)return;
      state.coins-=2;commit();dialog.close();
      if(scene.type==='room')leaveRoom();
      switchMap(id,60);message('Đã tới '+MAPS[id].name+'.');
    },'small');
    button.disabled=state.coins<2;links.append(button);
  }
  content.append(action('Trò chuyện với chú Lâm',()=>talkTownNpc('driver'),'small'));
}
function gardenView(){
  panel('Vườn hoa','Bà Mận thường đem hoa từ góc vườn này ra trang trí quầy hội chợ.');
  content.append(action('Ôn từ vựng thường ngày',()=>{topic='Từ vựng thông thường';cardPage=0;openView('study');}));
}
function dockView(){
  panel('Bến tàu','Tàu cá cập bến mỗi sáng. Ghé chợ cá hoặc kho hàng nếu muốn giúp mọi người.');
  content.append(action('Ghé chợ cá',()=>{activeVenue='fishmarket';openView('venue');}),action('Ghé kho hàng',()=>openView('warehouse'),'small'));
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

/* Tủ đồ kiểu Avatar */
let wardrobeTab='hairStyle';
function avatarView(){
  panel('Tủ đồ','Phối tóc, áo, quần và mũ cho nhân vật. Món có giá mua một lần là dùng mãi.');
  const stageRow=group('wardrobe-stage');
  const preview=document.createElement('div');preview.className='wardrobe-preview';
  for(const direction of ['down','right','up']){
    const sprite=document.createElement('canvas');
    sprite.width=chibiWidth;sprite.height=chibiHeight;sprite.setAttribute('aria-hidden','true');
    courtyardPortrait(sprite,state.look,direction);preview.append(sprite);
  }
  const nameField=document.createElement('label');nameField.className='wardrobe-name';nameField.textContent='Tên nhân vật';
  const input=document.createElement('input');
  input.maxLength=14;input.value=state.look.name??'';input.autocomplete='off';
  input.addEventListener('change',()=>{
    const name=input.value.trim().slice(0,14);
    state.look={...state.look,name:name||'Bạn'};commit();message('Đã đổi tên thành '+state.look.name);
  });
  nameField.append(input);stageRow.append(preview,nameField);
  const tabs=group('selectrow wardrobe-tabs');
  const tabNames={hairStyle:'Tóc',hair:'Màu tóc',skin:'Da',top:'Áo',topColor:'Màu áo',bottom:'Quần váy',bottomColor:'Màu quần',hat:'Mũ'};
  for(const [key,label] of Object.entries(tabNames)){
    const button=action(label,()=>{wardrobeTab=key;avatarView();content.querySelector('.wardrobe-tabs [aria-pressed="true"]').focus();},'small');
    button.setAttribute('aria-pressed',String(key===wardrobeTab));tabs.append(button);
  }
  const list=group('wardrobe-items');
  const colorKey={hair:'hairColor',skin:'skin',topColor:'clothColor',bottomColor:'clothColor'}[wardrobeTab];
  const options=colorKey?wardrobe[colorKey].map(color=>[color,'']):Object.entries(wardrobe[wardrobeTab]);
  for(const [value,label] of options){
    const price=wardrobe.price[value]??0;
    const owned=!price||state.owned.includes(value);
    const button=action('',()=>wearItem(wardrobeTab,value,price),'choice wardrobe-item');
    button.setAttribute('aria-pressed',String(state.look[wardrobeTab]===value));
    if(colorKey){button.classList.add('swatch');button.style.setProperty('--swatch',value);button.setAttribute('aria-label','Màu '+value);}
    else{
      const sprite=document.createElement('canvas');
      sprite.width=chibiWidth;sprite.height=chibiHeight;sprite.setAttribute('aria-hidden','true');
      const hairOnly=wardrobeTab==='hairStyle'||wardrobeTab==='hairColor';
      courtyardPortrait(sprite,{...state.look,...(hairOnly?{hat:'none'}:{}),[wardrobeTab]:value});
      const text=document.createElement('span');text.textContent=label+(owned?'':' · '+price+' xu');
      button.append(sprite,text);
    }
    list.append(button);
  }
  const extras=group('study-actions');
  extras.append(action(state.look.glasses?'Bỏ kính':'Đeo kính',()=>{state.look={...state.look,glasses:!state.look.glasses};commit();avatarView();},'small'));
}
function wearItem(key,value,price){
  if(price&&!state.owned.includes(value)){
    if(state.coins<price){message('Cần '+price+' xu để mua món này.');return;}
    state.coins-=price;state.owned.push(value);message('Đã mua và mặc thử!');
  }
  state.look={...state.look,[key]:value};commit();
  const scroll=content.parentElement.scrollTop;avatarView();content.parentElement.scrollTop=scroll;
}

/* ---------- HUD & Mini-Map Địa Hình Concept ---------- */
function renderPlaceLabel(){
  if(scene.type==='map'){find('place-name').textContent=MAPS[scene.id].name;find('place-sub').textContent=MAPS[scene.id].sub;}
  else{find('place-name').textContent=roomTitle(scene.id);find('place-sub').textContent=MAPS[scene.from].name;}
}
let hudPose='';
function updateWho(){
  const level=playerLevel(),from=xpForLevel(level),to=xpForLevel(level+1);
  find('who-name').textContent=playerName();
  find('who-level').textContent='Cấp '+level+' · '+state.xp+' XP';
  find('xp-bar').style.width=Math.round(100*(state.xp-from)/Math.max(1,to-from))+'%';
  const pose=encodeLook(state.look);
  if(pose!==hudPose){hudPose=pose;courtyardPortrait(find('face'),state.look);}
}
function drawMinimap(){
  const mini=find('minimap'),c=mini.getContext('2d');
  c.clearRect(0,0,mini.width,mini.height);
  const mapId=scene.type==='map'?scene.id:scene.from,map=MAPS[mapId],k=mini.width/map.width;
  // Nền cỏ xanh & đường lát đá màu kem giống góc phải trên tranh Concept
  R(c,0,0,mini.width,mini.height,'#7cb85c');
  R(c,0,0,mini.width,8,'#8ecae6');
  R(c,0,mini.height-11,mini.width,7,'#e8d5b5');
  R(c,0,mini.height-4,mini.width,4,'#8c857f');
  for(const b of map.buildings){
    const bw=Math.max(4,b.w*k),bh=Math.max(6,b.h/8);
    const bx=b.x*k,by=mini.height-12-bh;
    R(c,bx,by,bw,bh,'#fcf2dc');
    R(c,bx-1,by-2,bw+2,3,placeMap[b.id]&&ROOMS[b.id]?'#d96448':'#c48141');
  }
  const px=(scene.type==='map'?player.x:scene.doorX)*k;
  R(c,px-2,mini.height-14,4,6,'#e0645a');
  R(c,px-1,mini.height-15,2,2,'#f5c84c');
  if(scene.type==='map'){
    c.strokeStyle='#fff9eb';c.lineWidth=1;
    c.strokeRect(Math.max(1,camX*k),1,Math.min(mini.width-2,view0.viewW*k),mini.height-2);
  }
}
setInterval(()=>{updateWho();drawMinimap();},400);

/* ---------- Điều khiển ---------- */
window.addEventListener('keydown',event=>{
  if(dialog.open||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,select,textarea'))return;
  if(keyDirections[event.code]){event.preventDefault();keys.add(event.code);return;}
  if((event.code==='Enter'||event.code==='Space'||event.code==='KeyE')&&!event.target.closest('button')){
    event.preventDefault();
    const spot=nearestSpot(),door=nearestDoor(),npc=nearestNpc();
    if(spot)useSpot(spot);else if(npc)talkTownNpc(npc.id);else if(door)visitPlace(door.id);else if(nearRoomExit())leaveRoom();
  }
});
window.addEventListener('keyup',event=>{keys.delete(event.code);if(keyDirections[event.code]==='up')upLatch=false;});
window.addEventListener('blur',()=>keys.clear());
dialog.addEventListener('close',()=>keys.clear());
function artPoint(event){
  const rect=streetCanvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  const px=(event.clientX-rect.left)*dpr,py=(event.clientY-rect.top)*dpr,{S,x0,y0}=view0;
  return scene.type==='map'?{x:px/S+camX,y:py/S-y0}:{x:(px-x0)/S,y:(py-y0)/S};
}
let holding=false;
function aimAt(point,tap){
  if(scene.type==='map'){
    const n=tap&&npcs.find(n=>Math.abs(n.x-point.x)<9&&point.y>n.y-24&&point.y<n.y+2);
    if(n){setDestination({x:n.x+(player.x<n.x?-9:9),y:n.y,npc:n.id});return;}
    const door=tap&&buildMap(scene.id).doors.find(d=>point.x>=d.left&&point.x<=d.right&&point.y>=d.top&&point.y<=(d.bottom??STREET.WALK_TOP-1));
    if(door){setDestination({x:door.x,y:door.y??STREET.WALK_TOP+10,place:door.id});return;}
    setDestination({x:Math.max(-2,Math.min(MAPS[scene.id].width+2,point.x)),y:point.y});
  }else{
    const spot=tap&&roomSpots().find(s=>Math.hypot(s.x-point.x,s.y-14-point.y)<16);
    if(spot){target={x:spot.x,y:spot.y,spot};return;}
    if(tap&&point.y>=ROOM.H&&Math.abs(point.x-120)<18){target={x:120,y:ROOM.H-4,exit:true};return;}
    target={x:Math.max(14,Math.min(226,point.x)),y:point.y};
  }
}
streetCanvas.addEventListener('pointerdown',event=>{holding=true;streetCanvas.setPointerCapture(event.pointerId);aimAt(artPoint(event),true);});
streetCanvas.addEventListener('pointermove',event=>{if(holding&&!target?.place&&!target?.npc&&!target?.spot&&!target?.exit)aimAt(artPoint(event),false);});
for(const type of ['pointerup','pointercancel'])streetCanvas.addEventListener(type,()=>holding=false);

/* ---------- Ngày đêm ---------- */
function renderLandscape(){night=renderedPeriod==='night';lastChatKey='';}

/* ---------- Vòng lặp ---------- */
function frame(now){
  const dt=lastTime?Math.min(.05,(now-lastTime)/1000):0;lastTime=now;
  if(!dialog.open){moving=walk(dt);followPlayer(dt);}else moving=false;
  walkTime=moving?walkTime+dt:0;
  player.frame=moving?Math.floor(walkTime*10)%4:0;
  if(scene.type==='map'){
    updateNpcs(dt);updateCars(dt);
    const W=MAPS[scene.id].width,goal=W<view0.viewW?(W-view0.viewW)/2:Math.max(0,Math.min(W-view0.viewW,player.x-view0.viewW/2));
    camX+=(goal-camX)*Math.min(1,dt*6);
  }
  render();
  if(!dialog.open)updateChat();
  if(typeof syncFriendPosition==='function')syncFriendPosition(now);
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();saveWhere();}});
addEventListener('pagehide',saveWhere);
buildMap(scene.id);
night=renderedPeriod==='night';
snapCamera();renderPlaceLabel();updateWho();
requestAnimationFrame(frame);
