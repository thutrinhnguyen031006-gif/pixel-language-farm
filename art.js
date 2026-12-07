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
      brush.fillStyle=color;
      brush.beginPath();
      points.forEach(([x,y],i)=>i?brush.lineTo(x,y):brush.moveTo(x,y));
      brush.closePath(); brush.fill();
      const pixels=brush.getImageData(0,0,buffer.width,buffer.height);
      for(let i=3;i<pixels.data.length;i+=4) pixels.data[i]=pixels.data[i]>127?255:0;
      brush.putImageData(pixels,0,0); ctx.drawImage(buffer,0,0);
    }
  };
}
function drawIcon(canvas,type) {
  const {ctx,box:r}=pixelPainter(canvas);
  ctx.clearRect(0,0,20,20);
  if(type==='coin'){
    r(6,2,8,16,'#9f592e');r(3,5,14,10,'#9f592e');r(5,4,10,11,'#ffc963');r(7,3,6,13,'#ffc963');r(7,6,6,8,'#efa144');r(9,6,2,7,'#ffe9a3');
  } else if(type==='sprout'||type==='carrot'||type==='seed'||type==='soil'){
    if(type==='carrot'){
      r(9,2,2,7,'#718f3f');r(11,4,4,3,'#a3bd55');r(6,7,8,4,'#ff9a46');r(7,11,6,3,'#e97737');r(8,14,4,3,'#e97737');r(9,17,2,2,'#d46236');r(6,9,3,1,'#ffcc78');r(10,12,3,1,'#ad4c2b');
    }else{
      r(3,12,14,4,'#a26940');r(5,16,10,2,'#6c452e');r(6,13,3,1,'#dc925a');r(11,15,4,1,'#724d34');
      if(type==='seed'){r(7,7,6,5,'#75442f');r(8,7,4,2,'#f0b979');}
      if(type==='sprout'){r(9,5,2,8,'#5f8d41');r(5,5,4,3,'#acd667');r(4,4,3,2,'#acd667');r(11,4,4,3,'#95c258');r(14,3,2,2,'#95c258');}
    }
  } else if(type==='crate'||type==='book'){
    r(3,3,14,14,'#553629');r(4,4,12,12,type==='book'?'#7a9c57':'#bc8150');
    r(6,6,8,2,type==='book'?'#d4d99a':'#73492f');r(6,11,8,2,type==='book'?'#d4d99a':'#73492f');r(4,15,12,1,'#e8bd80');
  } else {
    const clothes=type==='grandma'?'#976e9d':type==='seller'?'#517f62':'#536b9c';
    r(6,2,8,3,type==='grandma'?'#ded3c1':'#8f5439');r(4,4,12,6,type==='grandma'?'#ded3c1':'#aa744d');
    r(6,6,8,7,'#edb68f');r(7,8,1,2,'#452c25');r(12,8,1,2,'#452c25');r(9,11,2,1,'#a35b50');
    r(5,13,10,5,clothes);r(7,18,2,2,'#49342c');r(11,18,2,2,'#49342c');
  }
}
function paintVillage() {
  const {box:r,poly}=pixelPainter(document.getElementById('map'));
  let seed=12417;
  function pick(n){seed=(seed*1664525+1013904223)>>>0;return seed%n;}
  r(0,0,320,224,'#89aa55');
  const grass=['#84a652','#8bac56','#90ae58','#95b25f','#80a24d'];
  for(let y=0;y<224;y+=8)for(let x=0;x<320;x+=8)r(x,y,8,8,grass[pick(5)]);
  for(let i=0;i<380;i++){
    const x=pick(319),y=pick(223);
    r(x,y,2+pick(3),1,['#79a04a','#a5bf66','#a7ba63','#75984a'][pick(4)]);
  }
  const river=[[264,0],[287,0],[278,25],[285,44],[303,55],[321,58],[321,86],[300,82],[276,70],[256,51],[249,30]];
  poly(river.map(([x,y])=>[x-4,y+3]),'#536c49');poly(river,'#548985');
  poly([[270,0],[284,0],[275,26],[280,46],[301,62],[320,66],[320,81],[301,77],[278,65],[259,48],[253,31]],'#77aaa0');
  for(const [x,y] of [[266,15],[261,34],[272,47],[284,58],[307,68],[292,67],[310,77],[273,8]]){r(x,y,7,1,'#b1d1ac');r(x+2,y+2,3,1,'#8dc2b1');}
  const paths=[
    [[138,224],[138,170],[140,142],[128,113],[76,105],[62,98],[60,84],[74,84],[80,93],[139,101],[154,128],[175,119],[196,99],[216,91],[227,93],[230,105],[206,110],[181,134],[169,154],[188,162],[241,159],[250,145],[263,147],[264,165],[250,175],[188,177],[156,169],[156,224]],
    [[140,156],[116,160],[100,176],[79,185],[74,172],[96,162],[109,148],[139,143]]
  ];
  for(const path of paths){poly(path.map(([x,y])=>[x,y+3]),'#748847');poly(path,'#c4aa6c');}
  for(let i=0;i<84;i++){
    const x=70+pick(190),y=94+pick(124);
    const ctx=document.getElementById('map').getContext('2d');
    if(ctx.getImageData(x,y,1,1).data[0]===196)r(x,y,2+pick(4),1,pick(2)?'#d5bb7a':'#ae925b');
  }
  function tree(x,y,tone){
    r(x-11,y+23,25,5,'#77924b');r(x-3,y+13,6,12,'#765235');r(x-2,y+16,2,8,'#ae7948');
    const [shadow,mid,light]=tone?['#626a3d','#af8741','#d2a14b']:['#3d633e','#648347','#87a752'];
    poly([[x-7,y],[x+5,y],[x+12,y+4],[x+14,y+12],[x+10,y+20],[x-10,y+20],[x-15,y+14],[x-13,y+6]],shadow);
    poly([[x-7,y],[x+5,y],[x+11,y+4],[x+11,y+13],[x+7,y+16],[x-9,y+16],[x-13,y+11],[x-11,y+5]],mid);
    r(x-6,y+3,10,3,light);r(x-9,y+6,10,4,light);r(x+3,y+7,4,2,light);
    r(x-8,y+12,3,2,shadow);r(x+4,y+13,5,2,shadow);
  }
  [[14,7,0],[39,0,0],[91,-4,1],[116,9,0],[144,-5,0],[177,0,1],[203,7,1],[232,0,0],[301,9,0],[311,31,1],[16,42,1],[31,70,0],[11,89,0],[119,52,1],[178,60,0],[300,94,1],[311,117,0],[292,129,0],[21,130,0],[16,166,1],[28,200,0],[57,198,0],[104,199,1],[185,190,1],[211,193,0],[284,190,1],[307,174,0],[313,201,0]].forEach(treeArgs=>tree(...treeArgs));
  function house(x,y,w,palette){
    const [roof,shade,highlight]=palette;
    r(x-3,y+47,w+9,7,'#70864a');r(x,y+20,w,29,'#6a4a33');r(x+2,y+22,w-4,25,'#ead298');r(x+3,y+44,w-6,3,'#bc9c64');
    r(x+w-13,y+3,6,12,'#815638');r(x+w-14,y+3,8,3,'#ac7650');
    poly([[x-6,y+24],[x+w/2,y],[x+w+6,y+24]],shade);
    poly([[x-3,y+21],[x+w/2,y+2],[x+w+3,y+21]],roof);
    for(let i=0;i<3;i++){const margin=13-i*5;r(x+margin,y+10+i*4,w-2*margin,1,highlight);}
    r(x-5,y+23,w+10,3,shade);r(x+w/2-5,y+32,10,15,'#754b36');r(x+w/2-3,y+34,6,13,'#a86d48');r(x+w/2+1,y+41,1,2,'#f4d58d');
    for(const xx of [x+5,x+w-13]){r(xx,y+29,8,8,'#80553b');r(xx+1,y+30,6,6,'#8eb1aa');r(xx+3,y+30,1,6,'#ead298');r(xx,y+37,8,2,'#a67047');}
    r(x+w/2-8,y+49,16,2,'#baac79');
  }
  house(48,47,46,['#b96a49','#794735','#d98959']);
  house(230,118,45,['#769194','#4b6260','#9db0a4']);
  // Market awning and produce crates.
  r(204,81,49,10,'#688244');r(209,56,38,27,'#805635');r(212,58,32,24,'#b47e4b');r(206,49,43,12,'#e2af5b');
  for(let i=0;i<7;i++){r(207+i*6,50,5,14,i%2?'#ffe3a0':'#b96348');}
  r(210,75,36,5,'#d69856');r(215,70,7,4,'#89a34d');r(225,69,6,5,'#d97747');r(235,71,6,3,'#edbb60');
  // Fence, garden rows and a small well at the square.
  r(58,133,54,2,'#d3b276');r(58,138,54,2,'#aa8250');
  for(let i=0;i<7;i++){r(57+i*9,130,3,13,'#8d653d');r(57+i*9,131,2,9,'#d7b780');}
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const x=60+col*15,y=146+row*12;r(x,y,13,10,'#765236');r(x+1,y+1,11,7,'#a57749');r(x+2,y+3,8,1,'#d29a60');r(x+4,y+3,3,2,'#547c40');r(x+5,y+1,2,3,'#a4bf58');
  }
  r(145,114,19,14,'#7c7e62');r(146,114,17,9,'#b9b38d');r(149,116,11,4,'#588f87');r(148,121,2,6,'#d4c79d');r(156,123,2,4,'#d4c79d');r(147,106,2,11,'#755439');r(161,106,2,11,'#755439');r(144,104,22,4,'#aa6942');
  for(const [x,y] of [[39,109],[46,115],[104,78],[177,99],[194,70],[270,87],[199,154],[113,182],[37,157],[57,21],[224,183],[278,177]]){
    r(x,y+2,1,3,'#5d8548');r(x-1,y,3,2,'#f5d780');r(x,y+1,1,1,'#c67c57');
  }
  for(const [x,y,type] of [[99,94,'grandma'],[197,89,'seller'],[170,168,'player']]){
    const sprite=document.createElement('canvas');sprite.width=20;sprite.height=20;drawIcon(sprite,type);
    document.getElementById('map').getContext('2d').drawImage(sprite,x,y);
  }
}
function paintIcons(root=document) {
  root.querySelectorAll('canvas[data-icon]').forEach(canvas=>drawIcon(canvas,canvas.dataset.icon));
}
paintVillage();
paintIcons();
