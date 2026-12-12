/* Engine phố đi ngang: mỗi khu là một con phố cuộn trái/phải, cửa nhà mở ra nội thất riêng.
   Toạ độ tính bằng điểm ảnh gốc (art px); khi vẽ nhân với S để phóng to, giữ ảnh sắc nét. */

/* ---------- Nhân vật và tủ đồ (giữ từ bản cũ) ---------- */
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
function placeName(id){return venues[id]?.name??allVillageRooms[id]?.name??placeInfo[id]?.name??id;}
function placeWord(id){const name=placeName(id);return venues[id]?.word??placeInfo[id]?.word??[name,name,name];}
const villagePlaces=Object.fromEntries(Object.keys(placeMap).map(id=>[id,{name:placeName(id),map:placeMap[id]}]));

const npcGreetings={
  grandma:['Welcome home, dear!','어서 와, 우리 손주!','Về rồi đấy à, cháu yêu!'],
  vendor:['Fresh vegetables here!','신선한 채소 있어요!','Rau tươi đây!'],
  keeper:['We have new orders today.','오늘 새 주문이 있어요.','Hôm nay có đơn hàng mới.'],
  driver:['The bus leaves soon.','버스가 곧 출발해요.','Xe buýt sắp chạy rồi.'],
  nurse:['How are you feeling today?','오늘 몸은 좀 어때요?','Hôm nay em thấy trong người thế nào?'],
  teacher:['Class starts at eight.','수업은 여덟 시에 시작해요.','Tám giờ vào lớp nhé.'],
  rancher:['The hens are hungry.','닭들이 배고파요.','Đàn gà đang đói bụng.'],
  student:['I want to buy an apple!','사과 사고 싶어요!','Con muốn mua táo!'],
  fruit:['Try a piece, please.','한 조각 드셔 보세요.','Mời thử một miếng nhé.'],
  baker:['The bread is fresh from the oven!','빵이 방금 나왔어요!','Bánh vừa ra lò!'],
  neighbor:['Let’s go to the market before dark.','어두워지기 전에 시장에 가요.','Đi chợ trước khi trời tối nhé.'],
  mail:['You have a letter!','편지 왔어요!','Bạn có thư nè!'],
  trader:['The truck will come soon.','트럭이 곧 와요.','Chút nữa xe hàng tới.'],
  guest:['Nice to meet you!','만나서 반가워요!','Rất vui được gặp bạn!'],
  bookish:['I am looking for a good book.','좋은 책을 찾고 있어요.','Mình đang tìm một cuốn sách hay.']
};

/* ---------- Vẽ sẵn từng khu ---------- */
const layers={};
function paintSky(c,w){
  const bands=['#2f5566','#366274','#467383','#5a8796','#6ea1ad'];
  const top=0,bottom=STREET.GROUND,step=(bottom-top)/bands.length;
  bands.forEach((col,i)=>{R(c,0,top+i*step,w,step+1,col);if(i)for(let x=(i*5)%4;x<w;x+=4)R(c,x,top+i*step,1,1,bands[i-1]);});
  for(let i=0;i<Math.ceil(w/90);i++){const cx=(i*97)%w+20,cy=14+(i*31)%30;R(c,cx,cy,26,4,'#bfdee1');R(c,cx+6,cy-3,14,3,'#bfdee1');R(c,cx+2,cy+4,22,1,'#9cc7cf');}
}
function paintBackdrop(c,map){
  const W=map.width,g=STREET.GROUND;
  paintSky(c,W);
  if(map.type==='rural'){
    for(let x=0;x<W;x+=2){const h=34+Math.round(Math.sin(x/70)*10+Math.sin(x/23)*4);R(c,x,g-h,2,h,P.hill2);}
    for(let x=0;x<W;x+=2){const h=20+Math.round(Math.sin(x/45+2)*7);R(c,x,g-h,2,h,P.hill);}
    for(let x=10;x<W;x+=26)pine(c,x+(x*7)%11,g-8-(x%3)*3,14+(x%4)*2);
  }else if(map.type==='coast'){
    R(c,0,g-34,W,34,P.sea);for(let y=g-32;y<g;y+=5)for(let x=(y*3)%17;x<W;x+=17)R(c,x,y,6,1,P.sea2);
    R(c,W*0.55,g-46,60,12,P.green);R(c,W*0.55+10,g-52,34,6,P.green);R(c,0,g-35,W,1,'#bfdee1');
  }else{
    const tall=map.type==='city'?40:20;
    for(let x=0,i=0;x<W;i++){const w=34+(i*37)%46,h=40+tall+(i*53)%40;const col=i%2?P.back:P.back2;R(c,x,g-h,w,h,col);
      for(let wy=g-h+6;wy<g-12;wy+=9)for(let wx=x+4;wx<x+w-6;wx+=8)R(c,wx,wy,3,4,(wx+wy)%3?'#00000030':'#fbd8a540');x+=w;}
  }
}
function paintGround(c,map){
  const W=map.width,{WALK_TOP:wt,WALK_BOT:wb,ROAD_TOP:rt,ROAD_BOT:rb,LANE:ln,H}=STREET;
  if(map.type==='rural'){
    R(c,0,wt,W,wb-wt,P.dirt);R(c,0,wt,W,3,P.grass);for(let x=0;x<W;x+=5)R(c,x,wt+3,2,(x%3)+1,P.grass2);
    for(let i=0;i<W/6;i++)R(c,(i*41)%W,wt+6+(i*13)%(wb-wt-8),2,1,P.dirt2);
    R(c,0,wb,W,rt-wb,P.grass3);
  }else if(map.type==='coast'){
    plankTexture(c,0,wt,W,wb-wt,P.wood2);R(c,0,wt,W,1,P.wood3);R(c,0,wb,W,rt-wb,P.curb);
  }else{
    R(c,0,wt,W,wb-wt,P.walk);for(let x=0;x<W;x+=16)R(c,x,wt,1,wb-wt,P.walkLine);
    for(let y=wt+13;y<wb;y+=13)R(c,0,y,W,1,P.walkLine);
    for(let x=4;x<W;x+=37){R(c,x,wt+20,5,1,P.walk2);R(c,x+5,wt+21,3,1,P.walk2);}
    R(c,0,wb,W,rt-wb,P.curb);R(c,0,wb,W,1,tone(P.curb,.25));
  }
  R(c,0,rt,W,rb-rt,P.road);
  for(let x=0;x<W;x+=7)for(let y=rt+3;y<rb;y+=9)if((x*7+y*3)%5===0)R(c,x,y,1,1,P.road2);
  for(let x=8;x<W;x+=40)R(c,x,ln,22,2,P.lane);
  if(map.type!=='rural')for(let zx=180;zx<W-60;zx+=420)for(let y=rt+4;y<rb-3;y+=7)if(Math.abs(y-ln)>3)R(c,zx,y,28,4,P.lane);
  R(c,0,rb,W,4,P.curb);R(c,0,rb+3,W,1,tone(P.curb,-.3));
  if(map.type==='rural'){R(c,0,rb+4,W,H-rb-4,P.grass);for(let i=0;i<W/4;i++)R(c,(i*29)%W,rb+6+(i*7)%(H-rb-8),2,2,P.grass2);}
  else if(map.type==='coast'){R(c,0,rb+4,W,30,P.sand);R(c,0,rb+34,W,H,P.sea);for(let x=0;x<W;x+=12)R(c,x,rb+34,6,1,P.sea2);}
  else{R(c,0,rb+4,W,H-rb-4,P.walk2);for(let x=0;x<W;x+=16)R(c,x,rb+4,1,H,P.walkLine);}
}
function buildingExtras(c,b){
  const o=b.o??{},g=STREET.GROUND,top=g-b.h,cx=b.x+b.w/2;
  if(o.tower){R(c,cx-12,top-34,24,24,P.ink);R(c,cx-11,top-33,22,23,P.cream);blob(c,cx,top-22,7,P.ink);blob(c,cx,top-22,6,P.white);R(c,cx,top-26,1,4,P.ink);R(c,cx,top-22,3,1,P.ink);R(c,cx-14,top-38,28,5,P.ink);R(c,cx-13,top-37,26,3,P.green);}
  if(o.cross){const x=b.x+b.w-18,y=top+4;R(c,x,y,14,14,P.ink);R(c,x+1,y+1,12,12,'#ffffff');R(c,x+5,y+3,4,8,P.red);R(c,x+3,y+5,8,4,P.red);}
  if(o.lanterns)for(let i=0;i<3;i++)lantern(c,b.x+16+i*(b.w-32)/2,g-46,P.red);
}
function drawPropAt(c,kind,x,arg){
  const g=STREET.GROUND;
  if(kind==='tree')return tree(c,x,g,13,P.leaf);
  if(kind==='lamp')return PROPS.lamp(c,x);
  return PROPS[kind]?.(c,x,arg);
}
function buildMap(id){
  if(layers[id])return layers[id];
  const map=MAPS[id],W=map.width,H=STREET.H;
  const [base,c]=newCanvas(W,H);
  windowLog=[];
  paintBackdrop(c,map);paintGround(c,map);
  const doors=[],lamps=[];
  for(const b of map.buildings){
    const door=FACADES[b.kind](c,b.x,b.w,b.h,b.o??{});
    buildingExtras(c,b);
    doors.push({id:b.id,x:door,left:b.x-4,right:b.x+b.w+4,top:STREET.GROUND-b.h-24});
  }
  for(const [kind,x,arg] of map.props){const glow=drawPropAt(c,kind,x,arg);if(glow?.glow)lamps.push(glow.glow);}
  for(const h of map.hotspots??[])doors.push({id:h.id,x:h.x+14,left:h.x-6,right:h.x+44,top:STREET.GROUND-50});
  // Biển chỉ đường ở hai mép.
  if(map.left){R(c,10,STREET.GROUND-22,2,22,P.ink);boxed(c,2,STREET.GROUND-30,22,9,P.wood);R(c,5,STREET.GROUND-26,6,1,P.gold2);R(c,5,STREET.GROUND-27,2,3,P.gold2);}
  if(map.right){R(c,W-12,STREET.GROUND-22,2,22,P.ink);boxed(c,W-24,STREET.GROUND-30,22,9,P.wood);R(c,W-11,STREET.GROUND-26,6,1,P.gold2);R(c,W-7,STREET.GROUND-27,2,3,P.gold2);}
  // Lớp đèn ban đêm.
  const [lights,lc]=newCanvas(W,H);
  windowLog.forEach(([x,y,w,h],i)=>{if((i*7)%10<7){R(lc,x,y,w,h,'#e9b960');R(lc,x+1,y+1,w-2,Math.max(1,h/3),'#fbd8a5');}});
  for(const [x,y] of lamps){for(let r=16;r>3;r-=4){lc.fillStyle='rgba(251,216,165,'+(0.07+(16-r)*0.01)+')';lc.beginPath();lc.arc(x,y,r,0,7);lc.fill();}
    lc.fillStyle='rgba(251,216,165,.12)';lc.beginPath();lc.moveTo(x-3,y);lc.lineTo(x+3,y);lc.lineTo(x+18,STREET.WALK_BOT);lc.lineTo(x-18,STREET.WALK_BOT);lc.fill();R(lc,x-3,y-1,8,3,'#fff3c4');}
  for(let i=0;i<W/14;i++)R(lc,(i*67)%W,(i*23)%70+2,1,1,'#fff3dc');
  windowLog=null;
  // Lớp cây cỏ phía trước (trôi nhanh hơn để có chiều sâu).
  const FW=Math.ceil(W*1.25)+120;const [front,fc]=newCanvas(FW,H);
  for(let x=6;x<FW;x+=34+(x*13)%40){
    const y=H-2;
    if(map.type==='rural'){for(let i=0;i<6;i++)R(fc,x+i*3,y-8-(i%3)*3,2,10,i%2?P.grass2:P.green);R(fc,x+4,y-14,2,2,P.gold2);}
    else if(map.type==='coast'){blob(fc,x+8,y-2,6,P.ink);blob(fc,x+8,y-2,5,P.stone);}
    else{R(fc,x,y-12,28,12,P.ink);R(fc,x+1,y-11,26,11,P.stone2);blob(fc,x+8,y-14,6,P.ink);blob(fc,x+8,y-14,5,P.green);blob(fc,x+19,y-13,6,P.ink);blob(fc,x+19,y-13,5,P.leaf);}
  }
  return layers[id]={base,lights,front,doors};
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
  R(c,0,0,ROOM.W,ROOM.H+6,P.ink);
  WALLS[room.wall[0]](c,room.wall[1],room.wall[2]);
  FLOORS[room.floor[0]](c,room.floor[1],room.floor[2]);
  R(c,8,ROOM.WALL,224,2,'#00000040');
  for(const [name,x,y,...args] of room.items)FURNITURE[name]?.(c,x,y,...args);
  R(c,106,ROOM.H-2,28,8,P.wood3);R(c,108,ROOM.H-1,24,6,P.gold);R(c,110,ROOM.H,20,4,P.roof);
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
const player={x:Math.max(20,Math.min(MAPS[scene.id].width-20,Number(state.where?.x)||150)),y:146,direction:'down',frame:0};
const kitten={x:player.x-14,y:player.y+3,direction:'down',frame:0};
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
  npcs=map.npcs.map(([npc,x])=>({id:npc,home:x,x,y:rnd(136,152),direction:'down',frame:0,wait:rnd(0,3),goal:null}));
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
  const chatSpace=parseFloat(getComputedStyle(chatbox).maxHeight);
  // Keep touch coordinates stable as proximity opens or hides the chat.
  const dockBottom=dockHeight ? streetTools.getBoundingClientRect().top-stageTop-4 : h-8;
  const available=Math.max(1,dockBottom-chatSpace-6-top);
  if(scene.type==='map'){
    // Fit the buildings, sidewalk and traffic lanes between the HUD and the dock.
    const S=Math.min(available/STREET.ROAD_BOT,w/200)*dpr;
    const viewW=streetCanvas.width/S,viewH=streetCanvas.height/S;
    view0={S,viewW,viewH,y0:(top+(available-STREET.ROAD_BOT*S/dpr)/2)*dpr/S,x0:0};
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
  resetPosition(x);snapCamera();playMapTransition();saveWhere();renderPlaceLabel();lastChatKey='';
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
  resetPosition(doorX,STREET.WALK_TOP+14);snapCamera();playMapTransition();saveWhere();renderPlaceLabel();lastChatKey='';
}
const enterStudyHouse=id=>{if(placeMap[id]&&scene.type==='map'&&scene.id!==placeMap[id])switchMap(placeMap[id],buildMap(placeMap[id]).doors.find(d=>d.id===id).x);enterRoom(id);};
const leaveStudyHouse=leaveRoom;
function visitPlace(place){
  target=null;
  if(ROOMS[place]){enterRoom(place);return;}
  openView(place);
}
/* Đi tới một nơi bất kỳ: sang đúng khu, đứng gần cửa rồi tự bước vào. */
function travelTownTo(place){
  if(dialog.open)dialog.close();
  if(scene.type==='room')leaveRoom();
  const mapId=placeMap[place];
  if(!mapId){openView(place);return;}
  const door=buildMap(mapId).doors.find(d=>d.id===place);
  if(scene.id!==mapId){const W=MAPS[mapId].width;switchMap(mapId,Math.max(16,Math.min(W-16,door.x+(door.x<W/2?40:-40))));}
  target={x:door.x,y:STREET.WALK_TOP+10,place};
}
const walkToPlace=travelTownTo;
function goTo(x,y,place=null){target={x,y,place};}

/* ---------- Cập nhật mỗi khung hình ---------- */
function bounds(){
  return scene.type==='map'?{left:0,right:MAPS[scene.id].width,top:STREET.WALK_TOP+10,bottom:STREET.WALK_BOT-2}
    :{left:14,right:226,top:ROOM.WALL+16,bottom:ROOM.H-4};
}
function nearestDoor(){
  if(scene.type!=='map')return null;
  return buildMap(scene.id).doors.find(d=>Math.abs(player.x-d.x)<15&&player.y<STREET.WALK_TOP+22)??null;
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
    // Ở mép trên vỉa hè mà vẫn bấm ↑ trước cửa: bước vào.
    if(dy<0&&ny<b.top&&scene.type==='map'){const door=nearestDoor();if(door&&!upLatch){upLatch=true;visitPlace(door.id);return false;}}
    if(dy>0&&ny>b.bottom&&scene.type==='room'&&Math.abs(player.x-120)<16){leaveRoom();return false;}
    player.x=nx;player.y=Math.max(b.top,Math.min(b.bottom,ny));
    return checkEdges();
  }
  if(!target)return false;
  const tx=target.x,ty=Math.max(b.top,Math.min(b.bottom,target.y));
  const ddx=tx-player.x,ddy=ty-player.y,dist=Math.hypot(ddx,ddy);
  if(dist<1.2){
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
  kitten.x+=dx*step/d;kitten.y+=dy*step/d;
  kitten.direction=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
  kitten.frame=Math.floor(performance.now()/120)%2;
}
function updateNpcs(dt){
  for(const n of npcs){
    const near=Math.abs(n.x-player.x)<22&&Math.abs(n.y-player.y)<16;
    if(near){n.direction=player.x<n.x?'left':'right';n.frame=0;continue;}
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
    const sprite=vehicleSprite(car.kind,car.color,0,false);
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
  const stroke='#473952',orange='#dc9477',cream='#F8EAC6';
  r(4,12,12,2,'#4836504d');
  if(direction==='left'||direction==='right'){
    if(direction==='left'){ctx.save();ctx.translate(20,0);ctx.scale(-1,1);}
    r(2,3,2,6,stroke);r(3,4,2,5,orange);r(4,7,9,4,stroke);
    r(5,7,8,3,orange);r(11,3,7,7,stroke);r(12,4,5,5,orange);
    r(12,2,2,3,stroke);r(16,2,2,3,stroke);
    r(15,7,3,2,cream);r(16,6,1,1,stroke);r(11,8,2,2,'#A0E6EA');
    r(5+(frame%2),10,2,2,stroke);r(12-(frame%2),10,2,2,stroke);
    if(direction==='left')ctx.restore();
  }else{
    r(6,3,8,9,stroke);r(5,5,10,5,stroke);r(6,2,2,4,stroke);
    r(12,2,2,4,stroke);r(6,5,8,4,orange);r(7,9,6,2,orange);
    r(7+(frame%2),11,2,2,stroke);r(11-(frame%2),11,2,2,stroke);
    if(direction==='down'){r(7,8,6,2,cream);r(7,7,1,1,stroke);r(12,7,1,1,stroke);r(8,10,4,1,'#A0E6EA');}
    else r(13,7,3,4,orange);
  }
}
function catImage(direction,frame){
  const key=direction+frame;
  if(!catCache.has(key)){const [k]=newCanvas(20,14);catSprite(k,direction,frame);catCache.set(key,k);}
  return catCache.get(key);
}
function drawPerson(ctx,look,x,y,direction,frame){
  R(ctx,x-7,y-2,14,3,'#00000033');
  drawChibi(ctx,look,x-12,y-30,24,30,direction,frame);
}
const labels=[];
function render(){
  const {S,y0,x0,viewW,viewH}=view0;
  const ctx=sctx;ctx.imageSmoothingEnabled=false;
  ctx.setTransform(1,0,0,1,0,0);
  labels.length=0;
  if(scene.type==='map'){
    const layer=buildMap(scene.id),map=MAPS[scene.id];
    ctx.fillStyle=night?'#162935':'#2f5566';ctx.fillRect(0,0,streetCanvas.width,Math.ceil(y0*S)+2);
    ctx.fillStyle=map.type==='rural'?P.grass:map.type==='coast'?P.sea:P.walk2;
    ctx.fillRect(0,Math.floor((y0+STREET.H)*S)-1,streetCanvas.width,streetCanvas.height);
    ctx.setTransform(S,0,0,S,Math.round(-camX*S),Math.round(y0*S));
    if(map.width<viewW){ctx.fillStyle=P.ink;ctx.fillRect(camX,0,viewW,STREET.H);}
    ctx.drawImage(layer.base,0,0);
    const door=nearestDoor();
    if(door){const bob=Math.floor(performance.now()/250)%2;R(ctx,door.x-3,STREET.GROUND-38+bob,7,2,P.gold2);R(ctx,door.x-2,STREET.GROUND-36+bob,5,2,P.gold2);R(ctx,door.x-1,STREET.GROUND-34+bob,3,2,P.gold2);}
    const actors=[];
    for(const n of npcs)actors.push({y:n.y,draw:()=>drawPerson(ctx,residentLooks[n.id],n.x,n.y,n.direction,n.frame),label:[fixedTownResidents[n.id]?.name,n.x,n.y-31,'npc']});
    for(const w of walkers)actors.push({y:w.y,draw:()=>drawPerson(ctx,w.look,w.x,w.y,w.speed<0?'left':'right',w.frame)});
    for(const car of cars){const bottom=car.lane?STREET.ROAD_BOT-2:STREET.LANE-1;
      actors.push({y:bottom,draw:()=>{const img=vehicleSprite(car.kind,car.color,Math.floor(Math.abs(car.x)/2.5)%4,car.base<0);ctx.drawImage(img,Math.round(car.x*4)/4-img.width/2,bottom-img.height+2);}});}
    pushPlayers(ctx,actors);
    actors.sort((a,b)=>a.y-b.y).forEach(a=>{a.draw();if(a.label)labels.push(a.label);});
    if(night){ctx.fillStyle='rgba(14,16,42,.52)';ctx.fillRect(camX-2,0,viewW+4,STREET.H+2);ctx.drawImage(layer.lights,0,0);}
    ctx.setTransform(S,0,0,S,Math.round(-camX*1.25*S),Math.round(y0*S));
    ctx.drawImage(layer.front,0,0);
    ctx.setTransform(1,0,0,1,0,0);
    drawLabels(ctx,(x,y)=>[(x-camX)*S,(y+y0)*S]);
    if(map.left&&camX<30)edgeLabel(ctx,'← '+MAPS[map.left].name,(8-camX)*S,(STREET.GROUND-34+y0)*S,'left');
    if(map.right&&camX+viewW>map.width-30)edgeLabel(ctx,MAPS[map.right].name+' →',(map.width-8-camX)*S,(STREET.GROUND-34+y0)*S,'right');
  }else{
    ctx.fillStyle='#17131c';ctx.fillRect(0,0,streetCanvas.width,streetCanvas.height);
    ctx.setTransform(S,0,0,S,Math.round(x0),Math.round(y0));
    ctx.drawImage(buildRoom(scene.id),0,0);
    const room=ROOMS[scene.id];
    const bob=Math.floor(performance.now()/300)%2;
    for(const s of roomSpots()){R(ctx,s.x-3,s.y-30+bob,7,2,P.gold2);R(ctx,s.x-2,s.y-28+bob,5,2,P.gold2);R(ctx,s.x-1,s.y-26+bob,3,2,P.gold2);}
    const actors=[];
    if(room.npc&&residentLooks[room.npc])actors.push({y:room.npcAt[1]+30,draw:()=>drawPerson(ctx,residentLooks[room.npc],room.npcAt[0],room.npcAt[1]+30,'down',0),label:[fixedTownResidents[room.npc]?.name,room.npcAt[0],room.npcAt[1],'npc']});
    pushPlayers(ctx,actors);
    actors.sort((a,b)=>a.y-b.y).forEach(a=>{a.draw();if(a.label)labels.push(a.label);});
    if(night){ctx.fillStyle='rgba(30,20,50,.22)';ctx.fillRect(0,0,ROOM.W,ROOM.H+6);}
    ctx.setTransform(1,0,0,1,0,0);
    drawLabels(ctx,(x,y)=>[x0+x*S,y0+y*S]);
  }
}
function pushPlayers(ctx,actors){
  actors.push({y:kitten.y,draw:()=>ctx.drawImage(catImage(kitten.direction,kitten.frame),Math.round(kitten.x)-10,Math.round(kitten.y)-13)});
  actors.push({y:player.y,draw:()=>drawPerson(ctx,playerLook(),player.x,player.y,player.direction,player.frame),label:[playerName(),player.x,player.y-31,'hero']});
  if(friendGhost&&friendGhost.scene===sceneKey()){const f=friendGhost;actors.push({y:f.y,draw:()=>drawPerson(ctx,f.look,f.x,f.y,f.direction,f.frame),label:[f.name,f.x,f.y-31,'friend']});}
}
function drawLabels(ctx,toScreen){
  const size=Math.round(Math.max(14,Math.min(22,view0.S*5)));
  ctx.font=size+'px VT323, monospace';ctx.textAlign='center';ctx.textBaseline='bottom';
  for(const [text,x,y,kind] of labels){
    if(!text)continue;
    const [sx,sy]=toScreen(x,y);const w=ctx.measureText(text).width+8;
    ctx.fillStyle=kind==='hero'?'#a03d44e6':kind==='friend'?'#0e5cafe6':'#1f1a24c0';
    ctx.fillRect(Math.round(sx-w/2),Math.round(sy-size),Math.round(w),size);
    ctx.fillStyle='#fff3dc';ctx.fillText(text,Math.round(sx),Math.round(sy));
  }
}
function edgeLabel(ctx,text,x,y,side){
  const size=Math.round(Math.max(15,Math.min(22,view0.S*5)));
  ctx.font=size+'px VT323, monospace';ctx.textBaseline='bottom';ctx.textAlign=side;
  const w=ctx.measureText(text).width+10;
  ctx.fillStyle='#5a3f2ae6';ctx.fillRect(Math.round(side==='left'?x:x-w),Math.round(y-size),Math.round(w),size);
  ctx.fillStyle='#fbd8a5';ctx.fillText(text,Math.round(side==='left'?x+5:x-5),Math.round(y));
}

/* ---------- Khung chat dưới cùng ---------- */
let lastChatKey='';
const chatFace=find('chat-face');
function setChat(key,{face,name,line,lineLang,sub,actions}){
  if(key===lastChatKey&&!chatbox.hidden)return;
  lastChatKey=key;
  chatbox.hidden=false;
  const fctx=chatFace.getContext('2d');fctx.clearRect(0,0,chatFace.width,chatFace.height);
  if(face)drawChibi(fctx,face,0,0,chatFace.width,chatFace.height,'down',0);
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
  if(portrait&&venue.npc)personSprite(portrait,residentLooks[venue.npc]);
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
  const w=Math.min(240,Math.max(150,door.right-door.left+30)),top=Math.max(0,door.top-12),h=STREET.WALK_BOT-top;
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
  R(c,0,0,320,96,P.sea);for(let y=4;y<96;y+=7)for(let x=(y*5)%13;x<320;x+=13)R(c,x,y,4,1,P.sea2);
  const colors={rural:[P.grass,P.grass2],town:[P.dirt,P.cream2],city:[P.stone2,P.stone],coast:[P.sand,P.gold2]};
  const pos=MAP_ORDER.map((id,i)=>[18+i*40,48+Math.round(Math.sin(i*1.3)*16)]);
  blob(c,160,48,0,P.ink);
  pos.forEach(([x,y],i)=>{const [a,b]=colors[MAPS[MAP_ORDER[i]].type];blob(c,x,y,17,P.ink);blob(c,x,y,16,a);blob(c,x-4,y-4,8,b);});
  for(let i=0;i<pos.length-1;i++){const [x1,y1]=pos[i],[x2,y2]=pos[i+1];for(let t=0;t<=1;t+=.04)R(c,x1+(x2-x1)*t-1,y1+(y2-y1)*t-1,3,3,(t*25|0)%2?P.cream:P.road);}
  pos.forEach(([x,y],i)=>{const here=MAP_ORDER[i]===(scene.type==='map'?scene.id:scene.from);blob(c,x,y,5,P.ink);blob(c,x,y,4,here?P.red:P.cream);text3(c,String(i+1),x-1,y-2,here?P.cream:P.ink);});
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
  panel('Bến xe buýt','Chú Lâm · “Xe buýt chạy qua cả tám khu, 2 xu một chuyến.”','driver');
  const links=group('travel-list');
  for(const id of MAP_ORDER){
    if(id===scene.from||id===scene.id)continue;
    const button=action('Đi '+MAPS[id].name+' · 2 xu',()=>{
      if(state.coins<2)return;
      state.coins-=2;commit();dialog.close();
      if(scene.type==='room')leaveRoom();
      switchMap(id,60);message('Xe buýt đã tới '+MAPS[id].name+'.');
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
/* Tủ đồ kiểu Avatar: phối từng lớp, một số món mua bằng xu. */
let wardrobeTab='hairStyle';
function avatarView(){
  panel('Tủ đồ','Phối tóc, áo, quần và mũ cho nhân vật. Món có giá mua một lần là dùng mãi.');
  const stageRow=group('wardrobe-stage');
  const preview=document.createElement('div');preview.className='wardrobe-preview';
  for(const direction of ['down','right','up']){
    const sprite=document.createElement('canvas');
    sprite.width=chibiWidth;sprite.height=chibiHeight;sprite.setAttribute('aria-hidden','true');
    personSprite(sprite,state.look,direction);preview.append(sprite);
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
      personSprite(sprite,{...state.look,...(hairOnly?{hat:'none'}:{}),[wardrobeTab]:value});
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

/* ---------- HUD ---------- */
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
  if(pose!==hudPose){hudPose=pose;personSprite(find('face'),state.look);}
}
function drawMinimap(){
  const mini=find('minimap'),c=mini.getContext('2d');
  c.clearRect(0,0,mini.width,mini.height);
  const mapId=scene.type==='map'?scene.id:scene.from,map=MAPS[mapId],k=mini.width/map.width;
  R(c,0,0,mini.width,mini.height,'#2b2433');R(c,0,mini.height-7,mini.width,4,P.road);
  for(const b of map.buildings)R(c,b.x*k,mini.height-8-Math.max(3,b.h/10),Math.max(2,b.w*k),Math.max(3,b.h/10),placeMap[b.id]&&ROOMS[b.id]?P.gold:P.cream2);
  const px=(scene.type==='map'?player.x:scene.doorX)*k;R(c,px-1,mini.height-11,3,5,P.red);
  if(scene.type==='map'){R(c,camX*k,0,view0.viewW*k,1,P.gold2);}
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
dialog.addEventListener('close',()=>{keys.clear();target=null;});
function artPoint(event){
  const rect=streetCanvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  const px=(event.clientX-rect.left)*dpr,py=(event.clientY-rect.top)*dpr,{S,x0,y0}=view0;
  return scene.type==='map'?{x:px/S+camX,y:py/S-y0}:{x:(px-x0)/S,y:(py-y0)/S};
}
let holding=false;
function aimAt(point,tap){
  if(scene.type==='map'){
    const n=tap&&npcs.find(n=>Math.abs(n.x-point.x)<9&&point.y>n.y-30&&point.y<n.y+2);
    if(n){target={x:n.x+(player.x<n.x?-12:12),y:n.y,npc:n.id};return;}
    const door=tap&&point.y<STREET.WALK_TOP&&buildMap(scene.id).doors.find(d=>point.x>=d.left&&point.x<=d.right&&point.y>=d.top);
    if(door){target={x:door.x,y:STREET.WALK_TOP+10,place:door.id};return;}
    target={x:Math.max(-2,Math.min(MAPS[scene.id].width+2,point.x)),y:point.y};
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
