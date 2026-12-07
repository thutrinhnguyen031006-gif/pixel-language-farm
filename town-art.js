/* Pixel sprites are laid out in row-major order in two transparent WebP atlases. */
const townProps=new Image();
const townPeople=new Image();
const propTiles={school:0,clinic:1,barn:2,stop:3,taxi:4,pickup:5,ambulance:6,bus:7};
const peopleTiles={grandma:0,vendor:1,keeper:2,driver:3,nurse:4,teacher:5,rancher:6,student:7,cow:8,hen:9,sheep:10,duck:11};
let townArtRevision=0;
for(const [image,path] of [[townProps,'assets/town-props.webp'],[townPeople,'assets/town-people.webp']]){
  image.onload=()=>{townArtRevision++;if(typeof renderLandscape==='function')renderLandscape();};
  image.src=path;
}
const terrainTones=[
  {x:12,y:254,range:100,colors:['#80995D','#A6AE6D','#C0BD85','#CFCA8F']},
  {x:218,y:112,range:105,colors:['#96946E','#A8AA82','#BCB48B','#C9BB91']},
  {x:387,y:46,range:84,colors:['#82A38E','#9CB9A4','#B3C6AA','#C6D1B2']},
  {x:421,y:209,range:103,colors:['#8CA28E','#9DB19E','#B6C4A2','#C4CDA8']},
  {x:102,y:-58,range:110,colors:['#A1A574','#ADB68A','#BAC59B','#D0D2A8']}
];
function regionGrass(x,y,tone,fallback){
  let near=null,weight=0;
  for(const zone of terrainTones){
    const influence=1-Math.hypot(x-zone.x,y-zone.y)/zone.range;
    if(influence>weight){near=zone;weight=influence;}
  }
  if(!near)return fallback;
  return artMix(fallback,near.colors[tone],Math.floor(weight*5)/5);
}
function drawTownProp(ctx,key,x,y,w,h){
  return drawAtlasSprite(ctx,townProps,4,propTiles[key],x,y,w,h);
}
function paintTownFence(r,x,y,length,color='#79554F'){
  r(x,y+2,length,3,'#805E52');r(x,y+2,length,1,'#CFAD81');
  r(x,y+6,length,2,color);
  for(let dx=0;dx<=length;dx+=7){
    r(x+dx,y,3,10,'#674C48');r(x+dx+1,y,1,8,'#CDA578');r(x+dx,y-1,3,1,'#E3C098');
  }
}
function paintTownRoads(poly,r,ctx,pick){
  const streets=[
    {color:'#D9C998',width:10,points:[[-42,-56],[-32,-41],[40,-41],[73,-31],[104,-48]]},
    {color:'#DAC9A4',width:12,points:[[104,-48],[122,-30],[142,-7],[146,100]]},
    {color:'#DDC49F',width:10,points:[[203,-19],[208,0],[217,19],[194,38],[180,79],[174,123]]},
    {color:'#C7C6AD',width:14,points:[[336,151],[376,153],[413,151],[446,164],[451,189],[452,219],[433,244],[404,273]]},
    {color:'#C5C6B3',width:13,points:[[414,152],[414,133],[415,106],[414,79],[397,68],[385,68]]},
    {color:'#CCBA8A',width:12,points:[[147,229],[119,247],[71,255],[14,267],[-18,275],[-79,275]]},
    {color:'#D8C5A0',width:14,points:[[152,196],[162,218],[190,237],[223,238],[252,229],[269,196],[280,171]]}
  ];
  for(const {color,width,points} of streets){
    for(let i=1;i<points.length;i++){
      const [ax,ay]=points[i-1],[bx,by]=points[i],length=Math.hypot(bx-ax,by-ay);
      const ox=(ay-by)*width/(length*2),oy=(bx-ax)*width/(length*2);
      const edge=[[ax+ox,ay+oy],[bx+ox,by+oy],[bx-ox,by-oy],[ax-ox,ay-oy]];
      poly(edge.map(([x,y])=>[x,y+2]),'#899174');poly(edge,color);
      r(Math.round(bx-width/2),Math.round(by-width/2),width,width,color);
    }
    textureSurface(ctx,r,pick,color,artMix(color,'#866F61',.22),artMix(color,'#F6EBCF',.6),'stone',460);
  }
}
function paintTownBridge(r){
  const [left,top,right,bottom]=townBridge;
  r(left-2,top,right-left+4,bottom-top,'#68766E');
  r(left,top,right-left,bottom-top,'#8F6B57');
  for(let y=top;y<bottom;y+=4){
    r(left+1,y,right-left-2,3,y%8===3?'#D0A778':'#B58D68');r(left+3,y+1,9,1,'#E0BC86');
  }
  for(const x of [left,right-1]){
    r(x,top,2,bottom-top,'#604C4B');
    for(let y=top;y<bottom;y+=9){r(x-1,y,3,3,'#E1BA88');}
  }
}
function paintTownPlaces(r,ctx){
  const places=[
    ['school',450,171,76,79,'#6B789A'],
    ['clinic',389,57,76,77,'#83AA9E'],
    ['barn',-30,249,66,58,'#B1805F'],
    ['stop',184,225,49,43,'#B2A26B']
  ];
  for(const [key,x,y,w,h,color] of places){
    if(!drawTownProp(ctx,key,x,y,w,h)){
      r(x-w/3,y-28,w*2/3,26,'#EFE1C7');r(x-w/3-2,y-34,w*2/3+4,9,color);
      r(x-5,y-13,10,13,'#786677');r(x-16,y-21,7,6,'#A0D1CC');r(x+10,y-21,7,6,'#A0D1CC');
    }
    paintLantern(r,x+Math.round(w*.42),y-4);
  }
  for(const y of [211,250])paintTownFence(r,5,y,52,'#92734E');
  for(const x of [7,56])for(let y=214;y<250;y+=7){
    r(x,y,3,10,'#886B53');r(x+1,y,1,8,'#C7A579');
  }
  paintCrate(r,60,248,'#D5AC70');
  r(30,245,14,6,'#695F52');r(31,246,12,3,'#A4D4BE');
  for(const [x,y,color] of [[422,181,'#7A83C0'],[477,179,'#ABA4C9'],[357,65,'#DBD39F'],[427,61,'#A4CD9C'],[-56,254,'#E5B46B'],[64,239,'#CC9E65'],[161,234,'#D6B77D'],[207,238,'#BE9F92']]){
    paintFlowerClump(r,x,y,color);
  }
  for(const [x,y,size] of [[464,148,7],[443,95,6],[469,128,9],[362,91,7],[429,281,8],[373,249,9],[-71,235,7],[67,225,9],[110,-77,6]]){
    paintStone(r,x,y,size);
  }
  for(const [x,y,type] of [[186,82,'market'],[263,82,'market']]){
    drawScenerySprite(ctx,type,x,y,31,29);
    paintCrate(r,x+9,y-1,x<200?'#BC935E':'#BA8870');
  }
}
function drawTownPortrait(canvas,npc){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(npc.hue)ctx.filter='hue-rotate('+npc.hue+'deg)';
  if(!drawAtlasSprite(ctx,townPeople,4,peopleTiles[npc.sprite],canvas.width/2,canvas.height,canvas.width,canvas.height)){
    ctx.filter='none';
    const fallback=document.createElement('canvas');
    fallback.width=20;fallback.height=20;
    drawIcon(fallback,npc.portrait);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(fallback,0,0,canvas.width,canvas.height);
  }
  ctx.filter='none';
}
function drawLivestock(canvas,type,flip=false){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  if(flip){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
  if(!drawAtlasSprite(ctx,townPeople,4,peopleTiles[type],canvas.width/2,canvas.height,canvas.width,canvas.height)){
    const {box:r}=pixelPainter(canvas);
    const color=type==='cow'?'#B89572':type==='duck'?'#759370':'#F0D8B5';
    r(8,13,24,15,'#684E58');r(9,14,22,12,color);r(23,9,12,13,color);
    r(28,12,2,2,'#513D50');r(12,26,3,4,'#7F5860');r(25,26,3,4,'#7F5860');
  }
  ctx.restore();
}
const townVehicles=[
  {id:'taxi',path:[[147,220],[188,232],[221,231],[251,223],[270,178],[249,172],[204,172],[162,193]],speed:15},
  {id:'pickup',path:[[152,230],[123,246],[70,254],[14,265],[-44,268],[-68,278],[-28,281],[27,279],[74,267],[125,258],[162,245]],speed:11},
  {id:'ambulance',path:[[377,68],[401,68],[415,81],[415,134],[417,152],[392,154],[385,162],[424,162],[423,133],[422,81],[406,65],[390,65]],speed:14},
  {id:'bus',path:[[329,153],[369,157],[419,154],[449,169],[457,193],[457,219],[436,244],[418,252],[425,228],[446,211],[440,190],[439,174],[410,166],[361,165]],speed:18}
];
const townSceneActors={people:[],vehicles:[],farm:new Map(),elapsed:0,frame:-1,scene:null};
function makeTownActor(kind){
  const actor=addActor(null);
  actor.sprite.width=kind==='vehicle'?64:42;
  actor.sprite.height=kind==='person'?50:34;
  actor.sprite.classList.add('town-'+kind);
  return actor;
}
function buildTownSceneActors(){
  townSceneActors.people=Object.entries(fixedTownResidents).map(([id,npc],index)=>({
    npc,index,route:makeLoop(npc.path,18),actor:makeTownActor('person'),badge:makeTownNpcBadge(id,npc)
  }));
  townSceneActors.vehicles=townVehicles.map(vehicle=>({...vehicle,route:makeLoop(vehicle.path,6),actor:makeTownActor('vehicle')}));
}
function makeTownNpcBadge(id,npc){
  const button=document.createElement('button');
  button.type='button';button.className='npc-hit';button.textContent=npc.name;
  if(!['grandma','vendor','keeper','driver','nurse','teacher','rancher','student'].includes(id))button.classList.add('is-quiet');
  button.setAttribute('aria-label','Nói chuyện với '+npc.name);
  button.onclick=()=>talkTownNpc(id);
  find('town-markers').append(button);
  return button;
}
function makeLoop(path,wait){
  let length=0;
  const segments=path.map(([x,y],index)=>{
    const [nextX,nextY]=path[(index+1)%path.length];
    const distance=Math.hypot(nextX-x,nextY-y);
    const offset=length;
    length+=distance+wait;
    return {x,y,nextX,nextY,distance,offset};
  });
  return {segments,length};
}
function loopLocation(route,time,speed){
  const offset=(time*speed)%route.length;
  const segment=route.segments.findLast(candidate=>candidate.offset<=offset);
  const part=Math.min(1,(offset-segment.offset)/segment.distance);
  return [segment.x+(segment.nextX-segment.x)*part,segment.y+(segment.nextY-segment.y)*part,segment.nextX<segment.x,part<1];
}
function paintTownWalker(actor,npc,flip,walking){
  const pose=String(townArtRevision)+flip+walking;
  if(actor.pose===pose)return;
  const canvas=actor.sprite,ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  if(flip){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
  drawTownPortrait(canvas,npc);
  ctx.restore();
  actor.pose=pose;
}
function positionTownBadge(badge,x,y){
  const left=Math.round(x+worldOrigin.x),top=Math.round(y+worldOrigin.y)-28;
  const position=left+':'+top;
  if(badge.dataset.position===position)return;
  badge.dataset.position=position;
  badge.style.left=left+'px';badge.style.top=top+'px';
}
function drawRoadVehicle(actor,id,flip){
  const pose=String(townArtRevision)+flip;
  if(actor.pose===pose)return;
  const canvas=actor.sprite,ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  if(flip){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
  if(!drawTownProp(ctx,id,canvas.width/2,canvas.height,canvas.width,canvas.height)){
    const {box:r}=pixelPainter(canvas);
    r(4,16,56,14,id==='taxi'?'#CCA363':id==='ambulance'?'#D7C6C1':'#89ABB0');
    r(17,9,26,12,'#79A6AA');r(13,26,8,7,'#503F54');r(45,26,8,7,'#503F54');
  }
  ctx.restore();
  actor.pose=pose;
}
function updateTownScene(dt){
  const town=townSceneActors;
  if(town.scene!==roomId){
    town.scene=roomId;
    for(const {actor,badge} of town.people){actor.sprite.hidden=Boolean(roomId);badge.hidden=Boolean(roomId);}
    for(const {actor} of [...town.vehicles,...town.farm.values()])actor.sprite.hidden=Boolean(roomId);
  }
  if(roomId)return;
  town.elapsed+=dt;
  const frame=Math.floor(town.elapsed*27);
  if(frame===town.frame)return;
  town.frame=frame;
  town.people.forEach(({npc,index,actor,badge,route})=>{
    const [x,y,flip,walking]=loopLocation(route,town.elapsed+index*1.4,7);
    paintTownWalker(actor,npc,flip,walking);
    const step=walking?Math.floor(town.elapsed*8+index)%2:0;
    actor.sprite.style.setProperty('--bob',step+'px');
    setActorPosition(actor,x,y);
    positionTownBadge(badge,x,y-step);
    const speech=index===1||index===7||index===9;
    const showSpeech=speech&&Math.floor(town.elapsed/3)%3===index%3;
    const label=showSpeech?npc.line:npc.name;
    if(badge.textContent!==label)badge.textContent=label;
    badge.classList.toggle('is-speaking',showSpeech);
  });
  town.vehicles.forEach(({actor,route,id,speed},index)=>{
    const [x,y,flip]=loopLocation(route,town.elapsed+index*4,speed);
    setActorPosition(actor,x,y);drawRoadVehicle(actor,id,!flip);
  });
  const ids=new Set();
  state.town.animals.forEach((animal,index)=>{
    ids.add(animal.id);
    const x=13+(index%4)*11,y=228+Math.floor(index/4)*8;
    let entry=town.farm.get(animal.id);
    if(!entry){
      entry={actor:makeTownActor('animal'),pose:''};
      town.farm.set(animal.id,entry);
    }
    const t=town.elapsed+index*1.8;
    const flip=Math.cos(t*.9)<0,pose=String(townArtRevision)+flip+animal.type;
    if(entry.pose!==pose){drawLivestock(entry.actor.sprite,animal.type,flip);entry.pose=pose;}
    setActorPosition(entry.actor,x+Math.sin(t*.9)*3,y+Math.cos(t)*2);
  });
  for(const [id,entry] of town.farm){
    if(!ids.has(id)){entry.actor.sprite.remove();town.farm.delete(id);}
  }
}
