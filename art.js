/* Pixel art drawn at native resolution. CSS enlarges the canvas without smoothing. */
function pixelPainter(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    ctx,
    box(x,y,w,h,color) { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); },
    poly(points,color) {
      // Draw the polygon then quantize its silhouette to whole pixels.
      const buffer = document.createElement('canvas');
      buffer.width=canvas.width; buffer.height=canvas.height;
      const brush=buffer.getContext('2d');
      brush.setTransform(ctx.getTransform());
      brush.fillStyle=color;
      brush.beginPath();
      points.forEach(([x,y],i)=>i?brush.lineTo(x,y):brush.moveTo(x,y));
      brush.closePath(); brush.fill();
      const pixels=brush.getImageData(0,0,buffer.width,buffer.height);
      for(let i=3;i<pixels.data.length;i+=4) pixels.data[i]=pixels.data[i]>127?255:0;
      brush.putImageData(pixels,0,0);
      ctx.save();ctx.resetTransform();ctx.drawImage(buffer,0,0);ctx.restore();
    }
  };
}
function drawIcon(canvas,type) {
  const {ctx,box:r}=pixelPainter(canvas);
  ctx.clearRect(0,0,20,20);
  if(type==='sun'){
    r(5,5,10,10,'#5A4E72');r(4,8,12,4,'#5A4E72');r(6,6,8,8,'#F8EAC6');
    r(9,1,2,2,'#5A4E72');r(9,17,2,2,'#5A4E72');r(1,9,2,2,'#5A4E72');r(17,9,2,2,'#5A4E72');
  }else if(type==='moon'){
    r(7,3,6,2,'#B9BFF8');r(5,5,5,3,'#B9BFF8');r(4,8,5,6,'#F8EAC6');
    r(6,14,9,3,'#F8EAC6');r(9,12,7,4,'#F8EAC6');r(14,5,2,2,'#A0E6EA');
  }else if(type==='coin'){
    r(6,2,8,16,'#9f592e');r(3,5,14,10,'#9f592e');r(5,4,10,11,'#ffc963');r(7,3,6,13,'#ffc963');r(7,6,6,8,'#efa144');r(9,6,2,7,'#ffe9a3');
  } else if(type==='sprout'||type==='carrot'||type==='seed'||type==='soil'){
    if(type==='carrot'){
      r(9,2,2,7,'#718f3f');r(11,4,4,3,'#a3bd55');r(6,7,8,4,'#ff9a46');r(7,11,6,3,'#e97737');r(8,14,4,3,'#e97737');r(9,17,2,2,'#d46236');r(6,9,3,1,'#ffcc78');r(10,12,3,1,'#ad4c2b');
    }else{
      r(3,12,14,4,'#a26940');r(5,16,10,2,'#6c452e');r(6,13,3,1,'#dc925a');r(11,15,4,1,'#724d34');
      if(type==='seed'){r(7,7,6,5,'#75442f');r(8,7,4,2,'#f0b979');}
      if(type==='sprout'){r(9,5,2,8,'#5f8d41');r(5,5,4,3,'#acd667');r(4,4,3,2,'#acd667');r(11,4,4,3,'#95c258');r(14,3,2,2,'#95c258');}
    }
  } else if(type==='friends'){
    r(3,4,6,6,'#5A4E72');r(11,4,6,6,'#5A4E72');r(4,5,4,4,'#F8EAC6');r(12,5,4,4,'#FFB9D9');
    r(2,11,8,5,'#5A4E72');r(10,11,8,5,'#5A4E72');r(3,12,6,3,'#B2E7BC');r(11,12,6,3,'#B9BFF8');
  } else if(type==='map'){
    r(2,4,16,12,'#5A4E72');r(3,5,14,10,'#F8EAC6');r(5,6,3,7,'#B2E7BC');
    r(11,6,4,7,'#A0E6EA');r(8,8,4,3,'#FFB9D9');r(9,9,2,2,'#94628d');
  } else if(type==='crate'||type==='book'){
    r(3,3,14,14,'#553629');r(4,4,12,12,type==='book'?'#7a9c57':'#bc8150');
    r(6,6,8,2,type==='book'?'#d4d99a':'#73492f');r(6,11,8,2,type==='book'?'#d4d99a':'#73492f');r(4,15,12,1,'#e8bd80');
  } else {
    const clothes=type==='grandma'?'#B9BFF8':type==='seller'?'#d67fa7':'#666496';
    r(6,2,8,3,type==='grandma'?'#ded3c1':'#8f5439');r(4,4,12,6,type==='grandma'?'#ded3c1':'#aa744d');
    r(6,6,8,7,'#edb68f');r(7,8,1,2,'#452c25');r(12,8,1,2,'#452c25');r(9,11,2,1,'#a35b50');
    r(5,13,10,5,clothes);r(7,18,2,2,'#49342c');r(11,18,2,2,'#49342c');
  }
}
const villageColors = {
  cream:'#F8EAC6', paper:'#F8F5EE', pink:'#FFB9D9', blush:'#FFDDEC',
  mint:'#B2E7BC', stream:'#A0E6EA', lavender:'#B9BFF8', ink:'#5A4E72'
};
const worldOrigin={x:96,y:144};
const nightLights=[
  [70,87,29],[156,108,25],[218,72,35],[244,75,28],[253,159,29],[-31,72,24],[329,152,22],
  [-25,-60,22],[118,-52,22],[217,-23,22],[418,269,23],[429,167,29],[369,54,31],
  [-2,246,26],[201,221,24],[415,137,20]
];
function paintVillage(period) {
  const canvas=document.getElementById('map');
  const {ctx,box:r,poly}=pixelPainter(canvas);
  const colors=villageColors;
  ctx.save();
  ctx.translate(worldOrigin.x,worldOrigin.y);
  let seed=12417;
  function pick(n){seed=(seed*1664525+1013904223)>>>0;return (seed>>>8)%n;}
  paintTurf(r,pick,canvas.width,canvas.height,colors);
  const river=waterwayPolygon;
  poly(river.map(([x,y])=>[x-5,y+4]),'#738569');
  poly(river.map(([x,y])=>[x-2,y+2]),'#C1AD82');
  poly(river,'#78A491');
  const pool=artMix(colors.stream,'#276B74',.39);
  poly([[295,-144],[317,-144],[309,-48],[288,0],[275,26],[280,46],[301,62],[333,66],
    [384,84],[441,102],[496,108],[496,125],[445,120],[384,103],[337,84],[301,77],
    [278,65],[259,48],[253,31],[270,0],[291,-48]],pool);
  textureSurface(ctx,r,pick,pool,artMix(pool,'#2C6A7F',.24),artMix(pool,'#E0ECD0',.53),'water',1450);
  for(const [x,y] of [[266,15],[261,34],[272,47],[284,58],[307,68],[292,67],[310,77],[273,8]]){r(x,y,7,1,'#d2f6ee');r(x+2,y+2,3,1,'#8ccfda');}
  const paths=[
    [[-64,48],[-41,51],[-27,65],[-21,85],[1,105],[54,100],[75,92],[79,105],[56,112],[0,118],[-33,91],[-39,70],[-50,61],[-64,61]],
    [[189,159],[239,153],[276,149],[324,141],[384,145],[384,157],[326,154],[277,161],[237,168],[190,174]],
    [[144,272],[146,253],[137,235],[138,170],[140,142],[128,113],[76,105],[62,98],[60,84],[74,84],[80,93],[139,101],[154,128],[175,119],[196,99],[216,91],[227,93],[230,105],[206,110],[181,134],[169,154],[188,162],[241,159],[250,145],[263,147],[264,165],[250,175],[188,177],[156,169],[154,230],[165,250],[163,272]],
    [[140,156],[116,160],[100,176],[79,185],[74,172],[96,162],[109,148],[139,143]]
  ];
  const road=artMix(colors.cream,'#AA885D',.35);
  for(const path of paths){
    poly(path.map(([x,y])=>[x,y+3]),'#8A9572');
    poly(path,road);
  }
  textureSurface(ctx,r,pick,road,artMix(road,'#9B795F',.34),artMix(road,'#FBEDBF',.52),'stone',2400);
  paintTownRoads(poly,r,ctx,pick);
  paintTownBridge(r);
  function tree(x,y,tone){
    const base=y+30;
    const sectors=[[-61,189,70,263],[365,0,447,79],[416,127,485,193],[362,193,444,279],
      [-77,-132,1,-52],[61,-128,145,-47],[161,-95,243,-19]];
    if(sectors.some(([left,top,right,bottom])=>x>=left&&x<=right&&base>=top&&base<=bottom))return;
    const variety=tone===1?'blossom':tone===2?'spruce':x>=270?'willow':'oak';
    const spread=tone===2?32:42;
    const height=tone===2?46:42;
    if(drawScenerySprite(ctx,variety,x,y+30,spread,height))return;
    r(x-10,y+24,23,4,'#8bb696');
    r(x-3,y+13,6,12,'#8c6777');r(x-2,y+16,2,8,'#c4958e');
    r(x-5,y+24,10,2,'#906d7e');
    const [shadow,mid,light,tip]=tone===1
      ? ['#9c668f','#de91b6',colors.pink,colors.blush]
      : tone===2
        ? ['#7976a6','#949bd9',colors.lavender,'#d7dcfc']
        : ['#557d73','#78ae93','#98cf9c',colors.mint];
    poly([[x-6,y],[x+5,y],[x+9,y+3],[x+12,y+4],[x+12,y+7],[x+15,y+10],
      [x+15,y+15],[x+12,y+18],[x+8,y+18],[x+6,y+21],[x-4,y+21],[x-6,y+19],
      [x-12,y+19],[x-15,y+16],[x-15,y+11],[x-12,y+9],[x-12,y+5],[x-8,y+4]],shadow);
    for(const [dx,dy,w,h] of [[-9,5,10,10],[-4,2,11,10],[2,7,10,9],[-11,11,10,6],[-4,12,10,7]]){
      r(x+dx+1,y+dy,w-2,h,mid);r(x+dx,y+dy+1,w,h-2,mid);
      r(x+dx+2,y+dy+1,4,2,light);r(x+dx+1,y+dy+3,5,2,light);
      r(x+dx+2,y+dy+1,2,1,tip);
    }
    if(tone===1){r(x-8,y+11,2,2,colors.blush);r(x+8,y+11,2,2,colors.paper);r(x,y+16,2,1,colors.blush);}
  }
  [[14,7,0],[39,0,0],[91,-4,1],[116,9,0],[144,-5,2],[177,0,1],[203,7,1],[232,0,0],[301,9,0],[311,31,1],[16,42,1],[31,70,2],[11,89,0],[119,52,1],[178,60,0],[300,94,1],[311,117,0],[292,129,2],[21,130,0],[16,166,1],[28,200,0],[57,198,0],[104,199,1],[185,190,1],[211,193,2],[284,190,1],[307,174,0],[313,201,0]].forEach(treeArgs=>tree(...treeArgs));
  [[-56,-44,2],[-26,-32,1],[3,-43,0],[39,-38,2],[75,-41,0],[110,-31,1],[152,-40,0],[185,-31,2],
    [220,-39,0],[248,-41,1],[328,-42,0],[361,-35,2],[379,-12,0],[-49,4,0],[-57,79,0],[-41,117,2],
    [-18,137,0],[-47,162,1],[-25,192,2],[-49,226,0],[-31,252,1],[8,241,2],[59,235,0],[91,247,1],
    [124,236,0],[184,244,2],[221,235,1],[250,249,0],[288,241,2],[321,232,0],[356,248,2],[377,226,1],
    [360,207,0],[334,174,1],[370,166,2],[350,105,0],[376,114,1],[331,3,2],[366,23,0]].forEach(args=>tree(...args));
  // West flower garden and east landing with original pixel props.
  poly([[-54,34],[-13,34],[-7,40],[-7,66],[-12,71],[-53,71],[-59,65],[-59,40]],'#78a98a');
  r(-53,38,40,28,'#a4d7ae');
  for(let row=0;row<3;row++)for(let col=0;col<6;col++){
    const x=-50+col*6,y=42+row*7;
    r(x,y+2,1,3,'#568969');r(x-1,y,3,2,[colors.pink,colors.cream,colors.lavender][(row+col)%3]);
  }
  r(-37,69,13,2,colors.ink);r(-36,71,11,4,'#b38c90');r(-32,75,2,3,colors.ink);
  poly([[311,118],[340,125],[346,128],[343,137],[306,130]],'#916e85');
  for(let i=0;i<8;i++)r(309+i*4,122+i,3,7,i%2?'#cea298':'#b99291');
  r(307,120,3,11,colors.ink);r(339,126,3,11,colors.ink);
  r(329,138,2,13,'#8c667b');r(327,140,6,6,colors.ink);r(328,141,4,4,colors.cream);
  function house(x,y,w,palette,wall=colors.cream,sprite){
    if(sprite&&drawScenerySprite(ctx,sprite,x+w/2,y+52,w+25,67))return;
    const [roof,shade,highlight]=palette;
    r(x-3,y+47,w+9,7,'#8caf97');r(x,y+20,w,29,colors.ink);r(x+2,y+22,w-4,25,wall);
    r(x+w-5,y+24,3,22,'#d1a694');r(x+4,y+25,1,19,'#f4dfcc');
    for(let dx=8;dx<w-5;dx+=7){r(x+dx,y+25,1,2,'#bd9291');r(x+dx-3,y+42,3,1,'#bd9291');}r(x+3,y+44,w-6,3,'#cda98d');
    r(x+w-13,y+3,6,12,colors.ink);r(x+w-14,y+3,8,3,'#ad8d9c');
    poly([[x-6,y+24],[x+w/2,y],[x+w+6,y+24]],shade);
    poly([[x-3,y+21],[x+w/2,y+2],[x+w+3,y+21]],roof);
    for(let i=0;i<3;i++){const margin=13-i*5;r(x+margin,y+10+i*4,w-2*margin,1,highlight);}
    r(x-5,y+23,w+10,3,shade);r(x+w/2-5,y+32,10,15,colors.ink);r(x+w/2-3,y+34,6,13,'#9f7497');r(x+w/2+1,y+41,1,2,colors.paper);
    for(const xx of [x+5,x+w-13]){r(xx,y+29,8,8,colors.ink);r(xx+1,y+30,6,6,colors.stream);r(xx+3,y+30,1,6,colors.cream);r(xx,y+37,8,2,'#a3839a');}
    r(x+w/2-8,y+49,16,2,'#ceb59f');
  }
  drawSchoolDistrict(r,house,colors);
  house(48,47,46,[colors.pink,'#926486',colors.blush],colors.cream,'cottage');
  house(230,118,45,[colors.lavender,colors.ink,'#dce0ff'],colors.cream,'warehouse');
  if(!drawScenerySprite(ctx,'market',226,88,72,59)){
    // Striped canvas awning with small crates of produce underneath.
    r(198,84,61,6,'#8bb696');
    r(208,49,4,37,colors.ink);r(245,49,4,37,colors.ink);
    r(209,50,2,34,'#ad8795');r(246,50,2,34,'#ad8795');
    r(209,62,39,19,'#8f6f83');r(212,64,33,16,'#b38c90');
    poly([[211,44],[246,44],[252,57],[252,61],[201,61],[201,57]],colors.ink);
    for(let stripe=0;stripe<8;stripe++){
      const x=212+stripe*4;
      const hem=202+stripe*6;
      const fabric=stripe%2?colors.pink:colors.paper;
      poly([[x,45],[x+4,45],[hem+6,57],[hem+6,62],[hem,62],[hem,57]],fabric);
      r(hem+1,61,4,2,stripe%2?'#df8fb6':'#ddc8c5');
    }
    for(const [x,y,fruit] of [[212,69,colors.mint],[222,67,'#e9a47e'],[232,70,colors.pink]]){
      r(x,y,9,8,colors.ink);r(x+1,y+1,7,4,fruit);
      r(x+2,y+1,2,1,colors.cream);r(x+5,y+3,2,1,colors.cream);
      r(x+1,y+5,7,2,'#a88688');
    }
    r(208,78,40,3,'#d4ac98');
    r(250,63,5,2,colors.ink);r(253,65,1,3,colors.ink);
    r(251,68,5,6,colors.ink);r(252,69,3,4,colors.cream);
  }
  paintCrate(r,204,86,'#9CB267');
  paintCrate(r,239,86,'#DA916B');
  paintCrate(r,273,163,'#B5A27B');
  paintLantern(r,256,76);
  paintLantern(r,147,136);
  paintLantern(r,324,152);
  paintFarmBeds(r);
  paintTownPlaces(r,ctx);
  if(!drawScenerySprite(ctx,'well',154,129,33,39)){
    r(145,114,19,14,'#7c7e62');r(146,114,17,9,'#b9b38d');r(149,116,11,4,colors.stream);r(148,121,2,6,'#d4c79d');r(156,123,2,4,'#d4c79d');r(147,106,2,11,'#755439');r(161,106,2,11,'#755439');r(144,104,22,4,colors.pink);
  }
  for(const [x,y] of [[46,126],[116,153],[181,93],[195,122],[271,92],[280,173],[188,192],
    [44,180],[112,195],[303,128],[341,145],[245,-24],[13,-24],[103,-22],[185,-20]]){
    paintFlowerClump(r,x,y,(x%2===0)?'#DCABAA':'#EDBE7A');
  }
  for(const [x,y,size] of [[284,31,9],[295,66,7],[347,91,8],[309,88,5],[177,186,5],
    [41,93,7],[111,210,8],[57,214,7],[281,188,8],[-22,29,9],[355,152,6]])paintStone(r,x,y,size);
  for(const [x,y] of [[39,109],[46,115],[104,78],[177,99],[194,70],[270,87],[199,154],[113,182],[37,157],[57,21],[224,183],[278,177]]){
    r(x,y+2,1,3,'#5d8548');r(x-1,y,3,2,'#f5d780');r(x,y+1,1,1,'#c67c57');
  }
  // Flower shrubs and rocks use small stepped silhouettes.
  for(const [x,y,flower] of [[42,119,colors.pink],[105,38,colors.cream],[188,92,colors.lavender],
    [273,95,colors.pink],[216,183,colors.blush],[42,182,colors.lavender],[121,180,colors.paper]]){
    r(x-5,y+3,12,3,'#8bb696');r(x-4,y,9,4,'#609b85');r(x-2,y-2,7,5,'#80b799');
    r(x-2,y-1,2,2,flower);r(x+2,y+1,2,2,flower);r(x+5,y+2,1,1,colors.cream);
  }
  for(const [x,y] of [[246,39],[279,84],[185,49],[25,113],[110,192]]){
    r(x,y+2,6,3,'#8d829b');r(x+1,y,4,3,'#c4b9ce');r(x+1,y,2,1,colors.paper);
  }
  for(const [x,y] of [[-54,-83],[6,-94],[83,-95],[171,-93],[262,-78],[329,-77],[365,-87],[340,-26],[-47,-12],[256,-10],[347,292],[-76,278],[-32,280],[8,287],[63,296],[108,288],[200,290],
    [244,284],[286,305],[329,308],[402,292],[455,281],[481,261],
    [-79,-119],[8,-123],[162,-122],[244,-120],[345,-112],[391,-104],[462,-106],
    [472,-23],[464,19],[473,55],[367,-35],[334,78],[485,121],[481,176],[466,225]])tree(x,y,(x+400)%3);
  ctx.restore();
  if(period==='night') shadeVillage(ctx,canvas.width,canvas.height);
}
function shadeVillage(ctx,width,height){
  const image=ctx.getImageData(0,0,width,height);
  const data=image.data;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const pixel=(y*width+x)*4;
    let light=0;
    for(const [lx,ly,radius] of nightLights){
      const distance=Math.hypot(x-lx-worldOrigin.x,y-ly-worldOrigin.y);
      light=Math.max(light,Math.max(0,1-distance/radius));
    }
    const warm=Math.floor(light*5)/5;
    data[pixel]=data[pixel]*(.50+warm*.43)+9+warm*14;
    data[pixel+1]=data[pixel+1]*(.49+warm*.36)+14+warm*9;
    data[pixel+2]=data[pixel+2]*(.57+warm*.26)+23;
  }
  ctx.putImageData(image,0,0);
  ctx.fillStyle='#F8EAC6';
  for(const [x,y] of [[146,132],[255,72],[323,148],[-56,-37],[13,-37],[98,-37],[183,-37]]){
    ctx.fillRect(x+worldOrigin.x,y+worldOrigin.y,3,3);
  }
  ctx.fillStyle='#B9BFF8';
  for(const [x,y] of [[30,119],[119,75],[189,34],[266,116],[94,191],[210,125],[273,183],[117,128]]){
    ctx.fillRect(x+worldOrigin.x,y+worldOrigin.y,1,1);
  }
}
function paintIcons(root=document) {
  root.querySelectorAll('canvas[data-icon]').forEach(canvas=>drawIcon(canvas,canvas.dataset.icon));
}
paintIcons();
