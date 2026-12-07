/* Positions use village coordinates. worldOrigin shifts them onto the larger canvas. */
const villagePlaces={
  home:{name:'Nhà bà',pin:[71,100],entry:[78,103],scene:[71,73]},
  farm:{name:'Nông trại',pin:[85,183],entry:[105,174],scene:[83,151]},
  market:{name:'Chợ làng',pin:[225,98],entry:[226,103],scene:[227,69]},
  warehouse:{name:'Kho hàng',pin:[252,175],entry:[249,174],scene:[254,144]},
  square:{name:'Quảng trường',pin:[177,126],entry:[157,145],scene:[154,119]},
  garden:{name:'Vườn hoa',pin:[-31,83],entry:[-32,88],scene:[-32,54]},
  dock:{name:'Bến suối',pin:[331,151],entry:[326,150],scene:[326,123]},
  ...schoolHouses
};
const avatarStyles={
  mam:{name:'Mầm',hair:'#795367',shine:'#ad7894',skin:'#f0bc94',shirt:'#81b59c',detail:'#F8EAC6',pants:'#54517b',hat:'#e4af77'},
  mi:{name:'Mi',hair:'#744861',shine:'#c177a3',skin:'#f3b78f',shirt:'#e79cbc',detail:'#FFDDEC',pants:'#65517c'},
  binh:{name:'Bình',hair:'#42354e',shine:'#79617f',skin:'#c98b67',shirt:'#9fabe4',detail:'#A0E6EA',pants:'#4c425f',hat:'#91bbae'},
  an:{name:'An',hair:'#724b46',shine:'#a37864',skin:'#de9d77',shirt:'#e7c781',detail:'#F8EAC6',pants:'#6f587f'},
  grandma:{name:'Bà Mận',hair:'#a8a0b7',shine:'#eeecf1',skin:'#e6b49a',shirt:'#B9BFF8',detail:'#FFB9D9',pants:'#605175'},
  vendor:{name:'Chị Nhi',hair:'#694761',shine:'#9d668c',skin:'#e5a885',shirt:'#c6759c',detail:'#F8EAC6',pants:'#554065'},
  keeper:{name:'Anh Tín',hair:'#473d57',shine:'#735f7b',skin:'#be876e',shirt:'#75a392',detail:'#A0E6EA',pants:'#494968',hat:'#97a5d7'}
};
const playerAvatarIds=['mam','mi','binh','an'];
if(!playerAvatarIds.includes(state.avatar))state.avatar='mam';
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

function personSprite(canvas, look, direction='down', frame=0){
  const {ctx,box:r}=pixelPainter(canvas);
  ctx.clearRect(0,0,20,24);
  const side=direction==='left'||direction==='right';
  const back=direction==='up';
  const shift=frame===1?-1:frame===3?1:0;
  const bob=shift?0:1;
  const x=direction==='left'?-1:direction==='right'?1:0;
  r(5,22,10,2,'#4836504d');r(4,22,12,1,'#4836504d');
  r(6,18,3,4+shift,avatarStroke);r(11,18,3,4-shift,avatarStroke);
  r(7,18,2,3+shift,look.pants);r(11,18,2,3-shift,look.pants);
  r(6,13+bob,8,6,avatarStroke);r(5+x,14+bob,10,4,avatarStroke);
  r(7,14+bob,6,4,look.shirt);r(5+x,16+bob,2,2,look.skin);r(13+x,16+bob,2,2,look.skin);
  r(8,15+bob,4,2,look.detail);
  r(5+x,3+bob,10,11,avatarStroke);r(4+x,5+bob,12,7,avatarStroke);
  r(6+x,4+bob,8,4,look.hair);r(5+x,6+bob,10,5,look.hair);
  r(6+x,5+bob,5,1,look.shine);r(11+x,6+bob,3,1,look.shine);
  if(back){
    r(6,8+bob,8,5,look.hair);r(7,12+bob,5,1,look.shine);
  }else{
    r(6+x,8+bob,8,4,look.skin);r(7+x,12+bob,6,2,look.skin);
    // Both eyes appear in the front and three-quarter walk frames.
    const farEye=side?(direction==='left'?10:8):7;
    const nearEye=side?(direction==='left'?6:13):12;
    r(farEye,9+bob,1,2,avatarStroke);r(nearEye,9+bob,1,2,avatarStroke);
    r(farEye,9+bob,1,1,'#694C63');r(nearEye,9+bob,1,1,'#694C63');
    r(9+x,12+bob,2,1,'#b46b78');
  }
  if(look.hat){
    r(6+x,2+bob,8,4,avatarStroke);r(7+x,2+bob,6,3,look.hat);
    r(4+x,5+bob,12,2,avatarStroke);r(5+x,5+bob,10,1,look.hat);
  }
}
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
  sprite.width=20;sprite.height=cat?14:24;sprite.className=cat?'actor cat':'actor';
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
  actor.sprite.style.zIndex=top;
  if(actor.label){
    actor.label.style.left=left+'px';actor.label.style.top=(top-24)+'px';actor.label.style.zIndex=top;
  }
}
const residents=[
  {id:'grandma',at:[98,116],direction:'down'},
  {id:'vendor',at:[201,107],direction:'right'},
  {id:'keeper',at:[271,174],direction:'left'}
];
const residentActors=[];
for(const resident of residents){
  const look=avatarStyles[resident.id];
  const drawing=addActor(look.name);
  personSprite(drawing.sprite,look,resident.direction);
  setActorPosition(drawing,...resident.at);
  residentActors.push(drawing);
}
const petActor=addActor(null,true);
const playerActor=addActor(avatarStyles[state.avatar].name);
playerActor.label.classList.add('hero-name');
for(const [id,house] of Object.entries(schoolHouses)){
  const button=action(house.name,()=>visitPlace(id),'marker school-marker');
  button.dataset.place=id;
  button.style.setProperty('--house-swatch',house.roof);
  find('house-markers').append(button);
}
const villageMarkers=[...plane.querySelectorAll('.marker')];
for(const marker of villageMarkers){
  const [x,y]=villagePlaces[marker.dataset.place].pin;
  positionMarker(marker,x,y);
}
function directionOf(dx,dy){
  return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
}
function drawActors(){
  const pose=state.avatar+player.direction+player.frame;
  if(pose!==lastVisiblePose){
    lastVisiblePose=pose;
    personSprite(playerActor.sprite,avatarStyles[state.avatar],player.direction,player.frame);
    playerActor.label.textContent=avatarStyles[state.avatar].name;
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
  const scale=Math.max(w/width,h/height,roomId?Math.min(w/246,h/218):Math.min(w/340,h/236));
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const x=clamp(w/2-(player.x+worldOrigin.x)*scale,w-width*scale,0);
  const y=clamp(h/2-(player.y+sceneOffsetY())*scale,h-height*scale,0);
  if(x===camera.x&&y===camera.y&&scale===camera.zoom)return;
  camera={x:Math.round(x),y:Math.round(y),zoom:scale};
  viewport.parentElement.style.setProperty('--world-zoom',scale);
  plane.style.transform='translate('+camera.x+'px,'+camera.y+'px) scale('+scale+')';
}
const walls=[
  [45,49,97,96],[200,43,255,86],[226,118,279,169],[143,102,165,129],
  [54,129,112,140],[64,144,102,170],[-58,34,-8,68],
  [282,-108,320,-48],[266,-48,305,0],[255,0,286,45],[269,42,309,70],[301,55,342,88],[340,70,384,107],
  ...Object.values(schoolHouses).map(house=>[house.pin[0]-27,-105,house.pin[0]+27,-58])
];
function walkable(x,y){
  const inside=roomId?x>=68&&x<=252&&y>=78&&y<=214:x>=-60&&x<=380&&y>=-108&&y<=292;
  return inside&&
    !(roomId?roomObstacles:walls).some(([left,top,right,bottom])=>x>left-2&&x<right+2&&y>top-2&&y<bottom+2);
}
const grid={left:-60,top:-108,step:4,cols:111,rows:101};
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
  if(schoolHouses[place])enterStudyHouse(place);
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
function updateWorld(now){
  const dt=previousFrame?Math.min(.04,(now-previousFrame)/1000):0;
  previousFrame=now;
  if(!dialog.open){
    playerMoving=walk(dt);
    followPlayer(dt);
  }else playerMoving=false;
  elapsedWalk=playerMoving?elapsedWalk+dt:0;
  player.frame=playerMoving?Math.floor(elapsedWalk*11)%4:0;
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
function avatarView(){
  panel('Chọn nhân vật','Chọn diện mạo cho nhân vật của mày.');
  const choices=group('avatar-grid');
  for(const id of playerAvatarIds){
    const look=avatarStyles[id];
    const card=action(look.name,()=>{
      state.avatar=id;commit();
      for(const button of choices.children)button.setAttribute('aria-pressed',String(button===card));
      message('Đã chọn '+look.name);
    },'choice avatar-option');
    card.setAttribute('aria-pressed',String(state.avatar===id));
    const sprite=document.createElement('canvas');
    sprite.width=20;sprite.height=24;sprite.setAttribute('aria-hidden','true');
    personSprite(sprite,look);
    card.prepend(sprite);choices.append(card);
  }
  const colors=group('palette-picker');
  const label=document.createElement('label');
  label.htmlFor='color-theme';
  label.textContent='Bảng màu';
  const select=document.createElement('select');
  select.id='color-theme';select.className='period-select';
  for(const [id,theme] of Object.entries(colorThemes))select.add(new Option(theme.name,id));
  select.value=state.colorTheme;
  select.onchange=()=>{
    state.colorTheme=select.value;
    document.documentElement.dataset.palette=state.colorTheme;
    commit();renderLandscape();
  };
  colors.append(label,select);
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
  const house=schoolHouses[roomId];
  stage.dataset.scene=roomId??'village';
  find('scene-sign').hidden=!house;
  find('room-exit').hidden=!house;
  for(const marker of villageMarkers)marker.hidden=Boolean(house);
  for(const resident of residentActors){
    resident.sprite.hidden=Boolean(house);resident.label.hidden=Boolean(house);
  }
  const marks=find('room-markers');
  marks.replaceChildren();
  if(house){
    find('scene-title').textContent=house.name;
    find('scene-caption').textContent='Chạm vào bàn để học';
    house.topics.forEach((activity,index)=>{
      const button=action(activity.title,()=>{
        roomTopicIndex=index;openView('roomTopic');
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
  viewport.getAnimations().forEach(animation=>animation.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    viewport.animate([{opacity:.2,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],
      {duration:260,easing:'ease-out'});
  }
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
  villageReturn=schoolHouses[id].entry;
  roomId=id;
  resetPosition(162,176);
  showDistrictScene();
}
function leaveStudyHouse(){
  if(!roomId)return;
  if(dialog.open)dialog.close();
  roomId=null;
  resetPosition(...villageReturn);
  showDistrictScene();
}
find('room-exit').onclick=leaveStudyHouse;
