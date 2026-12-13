/* The starting block is a walkable lot, with a street along each edge - Concept Warm Style */
const courtyardWidth=400;
const courtyardHeight=247;
const pavementY=211;
const courtDoors=[
  {id:'home',x:111,y:118,left:56,right:163,top:17,bottom:111},
  {id:'vocabulary',x:245,y:106,left:216,right:282,top:48,bottom:103},
  {id:'conversation',x:311,y:144,left:285,right:333,top:107,bottom:140},
  {id:'square',x:204,y:205,left:187,right:221,top:171,bottom:201},
  {id:'orders',x:248,y:201,left:234,right:260,top:182,bottom:196},
  {id:'courtyard-stop',x:272,y:221,left:245,right:299,top:205,bottom:219}
];
const courtSolids=[
  [26,44,32,179],[32,42,54,47],[165,42,347,47],[346,43,351,180],
  [29,175,91,181],[121,175,181,181],[222,175,348,181],
  [56,19,163,115],[216,49,282,103],[285,107,333,140],
  [187,177,221,201],[237,184,260,196],[249,208,295,218],
  [194,130,231,151],[184,91,190,99],[310,149,334,156],[324,69,345,87],[44,194,65,208],[320,195,342,210]
];
function courtWalkable(x,y){
  return y>=44&&y<=229&&!courtSolids.some(([l,t,r,b])=>x>l-2&&x<r+2&&y>t-1&&y<b+1);
}
function courtRoute(from,goal){
  const unit=4,cols=courtyardWidth/unit+1,rows=Math.ceil(courtyardHeight/unit);
  const nearest=({x,y})=>{
    let best=-1,distance=Infinity;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const d=(i*unit-x)**2+(j*unit-y)**2;
      if(d<distance&&courtWalkable(i*unit,j*unit)){best=j*cols+i;distance=d;}
    }
    return best;
  };
  const a=nearest(from),b=nearest(goal),parents=new Int16Array(cols*rows).fill(-1);
  const queue=[a];parents[a]=a;
  for(let index=0;index<queue.length&&parents[b]===-1;index++){
    const k=queue[index],x=k%cols,y=Math.floor(k/cols);
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const nx=x+dx,ny=y+dy,next=ny*cols+nx;
      if(nx<0||nx>=cols||ny<0||ny>=rows||parents[next]!==-1||!courtWalkable(nx*unit,ny*unit))continue;
      parents[next]=k;queue.push(next);
    }
  }
  if(parents[b]===-1)return [];
  const path=[];
  for(let k=b;k!==a;k=parents[k])path.push({x:k%cols*unit,y:Math.floor(k/cols)*unit});
  path.push({x:a%cols*unit,y:Math.floor(a/cols)*unit});
  path.reverse();
  if(courtWalkable(goal.x,goal.y))path.push({x:goal.x,y:goal.y});
  return path;
}
function courtFence(c,x,y,length,vertical=false){
  const size=vertical?[3,length]:[length,3];
  R(c,x,y+5,...size,'#7d491e');
  for(let n=0;n<length;n+=3){
    const px=x+(vertical?0:n),py=y+(vertical?n:0);
    R(c,px,py-1,2,10,'#3d2616');R(c,px,py,1,7,'#e8b074');
  }
}
function courtRoof(c,x,y,w,depth,pair){
  const cx=x+Math.floor(w/2),apex=y-depth;
  surface(c,[[x,y],[cx,apex],[cx,apex-19],[x,y-21]],pair[0]);
  surface(c,[[cx,apex],[x+w,y],[x+w,y-21],[cx,apex-19]],pair[1]);
  for(let u=3;u<w;u+=4){
    const h=depth*(1-Math.abs(2*u/w-1));
    R(c,x+u,y-h-20,1,20,tone(u<w/2?pair[0]:pair[1],u%3?.19:-.22));
  }
  surface(c,[[x-2,y],[cx,apex-2],[x+w+2,y],[x+w+2,y+3],[cx,apex+2],[x-2,y+3]],N.ink);
  return cx;
}
function courtHome(c,lights){
  const x=56,y=106,w=106;
  R(c,x+8,100,w+7,13,N.shadow);
  nBox(c,x,y-54,w,54,'#fcf2dc');
  for(let row=y-51;row<y;row+=5)R(c,x+2,row,w-4,1,'#e8d5b5');
  surface(c,[[x,y-54],[108,28],[x+w,y-54]],'#fffcf5');
  courtRoof(c,x,52,w,24,['#d96448','#b0443f']);
  blob(c,109,44,5,N.ink);blob(c,109,44,4,'#f5c84c');R(c,108,41,2,6,N.wood);
  for(const px of [67,123,146]){
    nGlass(c,px,56,px===123?18:12,9);
    R(lights,px+1,57,px===123?16:10,6,'#ffe9a8');
    R(c,px,66,px===123?18:12,2,N.wood);
  }
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
    const xx=123+col*5,yy=24+col*2+row*4;
    surface(c,[[xx,yy],[xx+4,yy+1],[xx+4,yy+4],[xx,yy+3]],row%2?'#65b8d9':'#96dcf0');
  }
  nBox(c,57,83,103,25,'#e8b074');
  for(let row=86;row<107;row+=4)R(c,58,row,101,1,'#c48141');
  nBox(c,102,78,17,25,'#c48141');nGlass(c,105,80,10,11);
  nGlass(c,124,80,22,12);
  courtRoof(c,68,80,30,11,['#4a75ab','#2b4870']);
  for(const xx of [60,153]){R(c,xx,80,4,26,N.ink);R(c,xx+1,80,2,24,N.cream);}
  for(let j=0;j<4;j++){R(c,96-j,107+j*2,29+j*2,1,N.ink);R(c,96-j,108+j*2,29+j*2,1,'#e8d5b5');}
}
function courtPlant(c,x,y,flower){
  nBox(c,x-4,y-4,10,6,'#d96448');
  blob(c,x,y-5,4,'#68b856');R(c,x-2,y-7,2,2,flower);R(c,x+1,y-6,2,2,flower);
}
function buildCourtyard(){
  const [base,c]=newCanvas(courtyardWidth,STREET.H),[lights,lc]=newCanvas(courtyardWidth,STREET.H);
  R(c,0,0,courtyardWidth,STREET.H,'#595452');
  for(const y of [14,240])for(let x=1;x<courtyardWidth;x+=16)R(c,x,y,11,1,'#fffcf5');
  nPaving(c,10,27,380,202,'#e8d5b5','#c4a984');
  R(c,28,44,322,136,'#7ec45a');
  for(let n=0;n<380;n++){
    const x=30+(n*97)%315,y=46+(n*59)%130;
    R(c,x,y,1+(n%3),1,n%4?'#68b856':'#a6e079');
  }
  surface(c,[[52,90],[262,86],[296,114],[263,157],[129,162],[121,186],[90,186],[83,155],[48,147]],'#e8b074');
  for(let k=0;k<95;k++)R(c,60+(k*23)%208,112+(k*17)%44,2,1,'#c48141');
  courtFence(c,30,42,320);courtFence(c,29,44,132,true);courtFence(c,347,44,132,true);
  for(const [x,w] of [[29,62],[121,61],[221,129]])courtFence(c,x,175,w);
  for(const x of [90,120,182,220])nBox(c,x-2,173,5,12,'#c48141');
  courtHome(c,lc);
  nBox(c,216,76,65,27,'#fcf2dc');
  surface(c,[[216,77],[248,64],[281,77]],'#fcf2dc');
  courtRoof(c,214,77,69,12,['#4a75ab','#2b4870']);
  nGlass(c,222,83,11,9);nGlass(c,263,83,11,9);
  nBox(c,239,82,13,21,'#c48141');R(c,246,90,3,1,N.cream);
  R(lc,224,84,7,6,'#ffe9a8');
  nKiosk(c,286,139,46,'GIAO TIEP',roofPairs[2],['#f5c84c','#fcf2dc','#68b856']);
  nKiosk(c,187,200,34,'APPLES',roofPairs[0],kioskStock['FRESH APPLES']);
  nBox(c,238,185,18,11,'#68b856');nBox(c,237,184,20,4,'#45873e');
  R(c,241,190,11,1,N.cream);
  // Luống rau củ tươi tốt ở giữa sân Làng Mầm
  nBox(c,194,130,37,22,'#c48141');R(c,197,133,31,16,'#9e5e36');
  for(const [x,y,col] of [[201,137,'#68b856'],[215,143,'#f08232'],[223,136,'#e0645a']])R(c,x,y,4,3,col);
  R(c,186,81,2,17,N.ink);nBox(c,181,75,11,7,'#fffcf5');
  R(c,184,82,6,2,'#d96448');R(c,184,84,1,4,N.cream);R(c,189,84,1,3,N.cream);
  nBox(c,182,96,9,3,'#c48141');
  R(c,316,150,3,7,N.wood);R(c,328,149,3,7,N.wood);
  nBox(c,311,146,25,4,'#e8b074');R(c,312,147,22,1,'#fffcf5');
  for(const [x,y,r] of [[188,80,15],[332,87,14],[154,171,9],[171,173,9],[238,171,8],[53,208,15],[332,211,14]])nTree(c,x,y,r,'#68b856');
  for(const [x,y] of [[44,122],[44,139],[46,157],[143,129],[176,97],[322,61],[337,59],[282,163],[307,162],[340,167]])courtPlant(c,x,y,(x%2)?'#e0645a':'#f5c84c');
  for(const [x,y] of [[70,141],[76,148],[82,155],[276,147],[180,104]]){blob(c,x,y,2,'#a69f95');R(c,x-1,y-1,2,1,'#e6e1d8');}
  for(const x of [22,375]){
    R(c,x,192,2,31,N.ink);R(c,x,191,8,2,N.ink);
    nBox(c,x+5,193,5,6,'#f5c84c');
    blob(lc,x+7,197,9,'#ffe9a838');R(lc,x+6,195,3,3,'#fffcf5');
  }
  nBox(c,244,203,55,6,'#d96448');R(c,247,205,49,1,'#ffe9a8');
  nGlass(c,247,209,48,9);R(c,248,217,45,3,'#4a75ab');
  nBox(c,303,206,9,8,'#4a75ab');R(c,306,208,3,3,N.cream);R(c,307,214,1,7,N.ink);
  return {base,lights,doors:courtDoors};
}

/* Nhân vật Chibi tỉ lệ đầu tròn dễ thương, mắt biểu cảm và trang phục rõ nét */
function courtyardPerson(c,look,x,y,dir,frame){
  const bob=frame%2, face=look.skin, hair=look.hair, coat=look.topColor, pants=look.bottomColor;
  const side=dir==='left'||dir==='right',back=dir==='up';
  c.save();c.translate(Math.round(x),Math.round(y));
  if(dir==='left')c.scale(-1,1);
  R(c,-6,-1,12,2,N.shadow);
  nBox(c,-4,-5+bob,4,5,pants);nBox(c,1,-4-bob,4,5,pants);
  nBox(c,-6,-12-bob,12,8,coat);R(c,-4,-10-bob,8,1,tone(coat,.25));
  R(c,side?5:-6,-8-bob,2,2,face);
  const long=['long','twintail'].includes(look.hairStyle);
  R(c,-5,-20-bob,10,long?13:10,N.ink);R(c,-7,-18-bob,14,long?9:7,N.ink);
  R(c,-5,-19-bob,10,7,hair);R(c,-6,-17-bob,12,5,hair);
  R(c,-3,-19-bob,5,2,tone(hair,.28));
  if(long){R(c,-5,-13-bob,3,5,hair);R(c,3,-13-bob,2,5,hair);}
  if(look.hairStyle==='bun')nBox(c,-2,-23-bob,5,4,hair);
  if(!back){
    R(c,side?0:-4,-15-bob,side?6:8,5,face);R(c,side?3:-3,-14-bob,1,2,N.ink);
    if(!side)R(c,3,-14-bob,1,2,N.ink);
    if(look.glasses)R(c,side?2:-4,-15-bob,side?4:8,1,N.ink);
  }
  if(look.hat&&look.hat!=='none'){
    R(c,-5,-21-bob,10,2,tone(coat,.35));R(c,-7,-19-bob,14,2,coat);
  }
  c.restore();
}
function courtyardPortrait(canvas,look,direction='down'){
  const [sprite,pixels]=newCanvas(18,25);
  courtyardPerson(pixels,look,9,24,direction,0);
  const c=canvas.getContext('2d');
  const scale=Math.max(1,Math.floor(Math.min(canvas.width/18,canvas.height/25)));
  c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
  c.drawImage(sprite,Math.floor((canvas.width-18*scale)/2),Math.floor((canvas.height-25*scale)/2),18*scale,25*scale);
}
