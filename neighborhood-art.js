/* Original orthographic tiles and sprites for the raised neighborhood view. */
const N={ink:'#474151',grass:'#82996d',light:'#a5ad7d',hedge:'#536952',path:'#ceb799',grout:'#ad9b87',asphalt:'#5d5967',stripe:'#d2c5b6',glass:'#587d87',shine:'#a1b8b4',wood:'#98715e',cream:'#e9d8b6',shadow:'#37314840'};
const roofPairs=[['#647f98','#4f657e'],['#ad7366','#87595b'],['#78908b','#536e73'],['#8d8198','#6c627e']];
function surface(c,points,col){
  c.fillStyle=col;
  // Scanline fill keeps roof and side edges aligned to whole pixels.
  const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
  for(let y=Math.floor(minY);y<maxY;y++){
    const edges=[];
    points.forEach(([x0,y0],i)=>{
      const [x1,y1]=points[(i+1)%points.length],sy=y+.5;
      if((y0<=sy&&sy<y1)||(y1<=sy&&sy<y0))edges.push(x0+(x1-x0)*(sy-y0)/(y1-y0));
    });
    edges.sort((a,b)=>a-b);
    for(let i=0;i+1<edges.length;i+=2)R(c,Math.round(edges[i]),y,Math.round(edges[i+1])-Math.round(edges[i]),1,col);
  }
}
function nBox(c,x,y,w,h,fill){
  R(c,x,y,w,h,N.ink);R(c,x+1,y+1,w-2,h-2,fill);
}
function nPaving(c,x,y,w,h,fill=N.path,line=N.grout){
  R(c,x,y,w,h,fill);
  for(let row=0;row<h;row+=9){
    R(c,x,y+row,w,1,line);
    for(let col=(row%2)*9;col<w;col+=18)R(c,x+col,y+row,1,Math.min(9,h-row),line);
  }
}
function nTree(c,x,y,r,tint=N.hedge){
  blob(c,x+5,y-1,r,N.shadow);
  R(c,x-2,y-15,5,17,N.wood);
  for(const [dx,dy,size] of [[0,-10,r],[-5,-15,r-3],[4,-18,r-4],[0,-23,r-5]]){
    blob(c,x+dx,y+dy,size,N.ink);
    blob(c,x+dx,y+dy-1,size-1,tint);
    blob(c,x+dx-2,y+dy-3,Math.max(2,size-4),tone(tint,.25));
  }
  R(c,x-4,y-25,3,2,'#b1b587');
}
function nGround(c,map){
  const w=map.width,{GROUND:g,ROAD_TOP:rt,ROAD_BOT:rb,LANE:ln,H}=STREET;
  const coast=map.type==='coast',rural=map.type==='rural';
  R(c,0,0,w,H,coast?'#769b9d':N.grass);
  for(let i=0;i<w*2;i++){
    const x=(i*67)%w,y=(i*41)%g;
    R(c,x,y,(i%4)+1,1,coast?'#a1b7ad':i%3?N.light:N.hedge);
  }
  if(!coast){
    R(c,0,8,w,2,N.hedge);
    for(let x=0;x<w;x+=8){R(c,x,7,2,8,'#8b796d');R(c,x,7,2,1,N.cream);}
  }
  for(const b of map.buildings){
    const x=b.x-5, width=b.w+10;
    nPaving(c,x,18,width,g-12,rural?'#b6a07b':N.path);
    R(c,x,18,1,g-12,N.hedge);R(c,x+width-1,18,1,g-12,N.hedge);
    for(let dx=2;dx<width-3;dx+=10)R(c,x+dx,g-7,4,3,'#758764');
  }
  nPaving(c,0,g,w,rt-g,rural?'#c5aa84':N.path);
  nPaving(c,0,rb,w,H-rb,coast?'#b2a186':'#c2b29d');
  R(c,0,rt,w,rb-rt,N.asphalt);
  for(const y of [rt,rt+3,rb-4,rb-1])R(c,0,y,w,1,y%2?N.ink:'#85808a');
  for(let x=7;x<w;x+=28)R(c,x,ln,14,1,N.stripe);
  for(let x=175;x+14<w;x+=321)for(let y=rt+5;y<rb-4;y+=5)R(c,x,y,14,2,N.stripe);
  for(let x=16;x<w;x+=87){
    nBox(c,x,rb+13,32,15,'#9b907f');R(c,x+2,rb+15,28,10,N.hedge);
    nTree(c,x+16,rb+23,10);
    for(let dx=3;dx<30;dx+=6)R(c,x+dx,rb+23,2,2,dx%3?'#e3bd86':'#bf8891');
  }
}
function nGlass(c,x,y,w,h){
  nBox(c,x,y,w,h,N.glass);
  if(w>5){
    surface(c,[[x+2,y+2],[x+6,y+2],[x+3,y+h-2],[x+2,y+h-2]],N.shine);
    R(c,x+Math.floor(w/2),y+1,1,h-2,'#6d8e91');
  }
  R(c,x,y+h,w,1,N.cream);
}
const kioskStock={
  'CA PHE':['#c7a081','#f1dfba','#a5b69b'], 'TRA SUA':['#cfaaa8','#c5b385','#d8ccb3'],
  'BANH MI':['#d5ad6d','#b88658','#b6a571'], 'COM HOP':['#d0bb8c','#84936d','#a36564'],
  'HOA TUOI':['#bd8995','#dcca87','#a5a981'], 'RAU CU':['#8c9b63','#cda076','#9a7792'],
  'DO AN VAT':['#c58f80','#d8bc79','#82a39f'], 'CA TUOI':['#a3b9b6','#8699ac','#caa59c'],
  'KEM':['#b9c4ad','#d6a4a1','#e5cfa4'], 'GOI HANG':['#bc976d','#c9b490','#a38269']
};
function nKiosk(c,x,y,w,sign,pair,stock=kioskStock[sign]??kioskStock['RAU CU']){
  const d=8;
  R(c,x+5,y-3,w+5,6,N.shadow);
  for(const xx of [x+2,x+w-5])R(c,xx,y-30,3,28,N.ink);
  nBox(c,x,y-12,w,12,N.wood);
  for(let i=4;i<w-4;i+=6){
    R(c,x+i,y-10,4,5,stock[Math.floor(i/6)%stock.length]);
    R(c,x+i,y-10,3,1,N.cream);
  }
  R(c,x+1,y-4,w-2,2,'#b68d6b');
  surface(c,[[x,y-30],[x+w,y-30],[x+w+d,y-40],[x+d,y-40]],N.ink);
  for(let i=1;i<w-1;i+=5){
    const k=Math.min(i+5,w-1),col=Math.floor(i/5)%2?pair[0]:N.cream;
    surface(c,[[x+i,y-31],[x+k,y-31],[x+k+d-1,y-39],[x+i+d-1,y-39]],col);
    R(c,x+i,y-30,k-i,3,tone(col,-.16));
  }
  const labelW=Math.min(w,textWidth3(sign)+6);
  nBox(c,x+(w-labelW)/2,y-28,labelW,8,pair[1]);
  text3(c,sign,Math.round(x+(w-textWidth3(sign))/2),y-26,N.cream);
}
const houseSigns={home:'NHA MAM',vocabulary:'TU VUNG',conversation:'GIAO TIEP',farm:'VUON RAU',ranch:'CHAN NUOI',garden:'VUON HOA',factories:'XUONG',square:'HOI CHO',market:'CHO QUE',teahouse:'TRA',bakery:'BANH MI',books:'NHA SACH',pharmacy:'NHA THUOC',accounting:'KE TOAN',marketing:'STUDIO',clinic:'PHONG KHAM',school:'TRUONG HOC',transport:'BEN XE',noodle:'PHO',seafood:'HAI SAN',fishmarket:'CA TUOI'};
function nBuilding(c,b,lights){
  const {x,w,kind,id}=b,y=STREET.GROUND-(id.length%3)*6-4,center=Math.round(x+w/2);
  const sign=houseSigns[id]??b.o?.sign??'LANG MAM';
  const seed=[...id].reduce((sum,ch)=>sum+ch.charCodeAt(0),0);
  const [roof,dark]=roofPairs[seed%roofPairs.length];
  if(kind==='stall'){
    for(let col=0;col<3;col++){
      const label=col===1?sign:['RAU CU','DO AN VAT','CA PHE','GOI HANG'][(seed+col)%4];
      nKiosk(c,x+col*Math.floor(w/3),y,Math.floor(w/3)-8,label.length*4>w/3-12?'CHO':label,roofPairs[(seed+col)%4]);
    }
    return center;
  }
  if(kind==='field'||kind==='garden'){
    for(let row=0;row<3;row++)for(let col=0;col<Math.floor(w/19);col++){
      const px=x+4+col*19,py=y-53+row*15;
      nBox(c,px,py,17,12,'#9b755e');
      for(let j=2;j<16;j+=5){
        R(c,px+j,py+4,3,4,'#6a885f');R(c,px+j+1,py+3,2,2,row%2?'#daa477':'#c3b479');
      }
    }
    signBoard(c,sign,center,y-14,N.wood,N.cream);return center;
  }
  const depth=19,edge=x+w-depth,front=Math.min(53,Math.round(b.h*.51)),wallY=y-front;
  const pitched=['barn','cottage','mill'].includes(kind)||b.o?.roof==='tile'||b.o?.roof==='gable';
  const roofTop=Math.max(6,wallY-(pitched?43:29));
  const wall=['#c9b698','#bc9484','#dcd0b7','#aab8ad'][seed%4];
  surface(c,[[x+8,y],[edge,y],[x+w+8,y-11],[x+w+8,wallY],[x+16,wallY]],N.shadow);
  nBox(c,x,wallY,edge-x+1,front,wall);
  surface(c,[[edge,wallY],[x+w,wallY-depth],[x+w,y-depth],[edge,y]],N.ink);
  surface(c,[[edge+1,wallY+1],[x+w-1,wallY-depth+2],[x+w-1,y-depth-1],[edge+1,y-2]],tone(wall,-.24));
  for(let row=wallY+3;row<y;row+=5)R(c,x+1,row,edge-x-1,1,tone(wall,-.11));
  const ridge=Math.round((x+edge)/2);
  if(pitched){
    const peak=roofTop+12;
    surface(c,[[x-2,wallY],[ridge,peak],[ridge+depth,roofTop],[x+depth,wallY-depth]],roof);
    surface(c,[[ridge,peak],[edge+2,wallY],[x+w+2,wallY-depth],[ridge+depth,roofTop]],dark);
    for(let j=1;j<8;j++){
      const f=j/8, lx=Math.round(x+(ridge-x)*f),ly=Math.round(wallY+(peak-wallY)*f);
      surface(c,[[lx,ly],[lx+1,ly],[lx+depth+1,ly-depth],[lx+depth,ly-depth]],tone(roof,-.15));
      const rx=Math.round(edge+(ridge-edge)*f);
      surface(c,[[rx,ly],[rx+1,ly],[rx+depth+1,ly-depth],[rx+depth,ly-depth]],tone(dark,.14));
    }
    surface(c,[[x,wallY],[ridge,peak],[edge,wallY]],wall);
    surface(c,[[x-2,wallY],[ridge,peak-2],[edge+2,wallY],[ridge,peak+2]],N.ink);
    nGlass(c,ridge-4,wallY-8,9,7);
    if(id==='home'||id==='vocabulary'){
      for(let j=0;j<3;j++){
        const xx=ridge+j*6+6, yy=peak+j*2-7;
        surface(c,[[xx,yy],[xx+5,yy+2],[xx+11,yy-5],[xx+6,yy-7]],'#9fc1c4');
        surface(c,[[xx+1,yy],[xx+5,yy+1],[xx+9,yy-5],[xx+6,yy-6]],'#587899');
      }
    }
  }else{
    surface(c,[[x-2,wallY],[edge+2,wallY],[x+w+2,roofTop],[x+depth,roofTop]],N.ink);
    surface(c,[[x+1,wallY-2],[edge+1,wallY-2],[x+w-1,roofTop+2],[x+depth+2,roofTop+2]],roof);
    for(let j=0;j<edge-x-32;j+=11)R(c,x+17+j,roofTop+5,1,10,dark);
    nBox(c,x+23,roofTop+6,13,7,'#b4a4a0');
    nBox(c,edge-17,roofTop+6,12,7,'#8a8494');
    for(let k=0;k<3;k++)R(c,x+25+k*3,roofTop+8,1,3,N.ink);
  }
  for(let wx=x+8;wx+13<edge;wx+=16){
    const paneH=Math.max(7,Math.floor(front/5));
    nGlass(c,wx,wallY+7,12,paneH);
    if((wx+seed)%3!==0){
      R(lights,wx+1,wallY+8,10,paneH-2,'#dab887');
      R(lights,wx+5,wallY+8,1,paneH-2,'#a58574');
    }
    if(!pitched&&front>40)nGlass(c,wx,wallY+22,12,8);
  }
  nBox(c,center-7,y-18,14,18,dark);nGlass(c,center-5,y-15,10,10);
  R(c,center-11,y,22,3,N.ink);R(c,center-10,y,20,1,N.cream);
  signBoard(c,sign,center,y-30,dark,N.cream);
  if(b.o?.cross){nBox(c,edge-17,wallY+3,13,13,N.cream);R(c,edge-12,wallY+5,3,9,'#b26867');R(c,edge-15,wallY+8,9,3,'#b26867');}
  for(const xx of [x+5,edge-11]){
    nBox(c,xx,y-7,7,7,N.wood);
    blob(c,xx+3,y-8,4,N.hedge);R(c,xx+3,y-10,2,2,'#d9a88d');
  }
  return center;
}
const extraStalls={
  lang:['HOA TUOI','CA PHE'],choque:['BANH MI','RAU CU','TRA SUA','GOI HANG'],
  pho:['TRA SUA','COM HOP','KEM','GOI HANG','CA PHE'],hoc:['CA PHE','COM HOP','HOA TUOI'],
  trungtam:['GOI HANG','DO AN VAT','TRA SUA','BANH MI'],vuichoi:['KEM','TRA SUA','DO AN VAT','CA PHE'],
  cang:['CA TUOI','COM HOP','KEM'],dong:['RAU CU','BANH MI']
};
function nDetails(c,map,id){
  const g=STREET.GROUND;
  const vacant=[];
  for(let x=18;x+57<map.width;x+=61){
    if(map.buildings.every(b=>x+58<b.x||x>b.x+b.w+7)&&!(map.hotspots??[]).some(h=>Math.abs(h.x-x)<45))vacant.push(x);
  }
  const labels=extraStalls[id];
  vacant.forEach((x,i)=>{
    if(i<labels.length){
      nPaving(c,x-4,g-59,64,61,'#c6b295');
      nKiosk(c,x,g-5,54,labels[i],roofPairs[i%4]);
      nBox(c,x+44,g-8,8,8,N.wood);
    }else{
      nTree(c,x+23,g-17,14);nTree(c,x+43,g-30,11,'#647d5f');
    }
  });
  for(const [kind,x] of map.props){
    if(kind==='board'||kind==='pier'){
      nBox(c,x,g-27,26,15,N.wood);R(c,x+2,g-25,22,9,N.cream);
      for(let dx=5;dx<22;dx+=5)R(c,x+dx,g-22,3,2,N.grout);
    }
  }
  for(const [kind,x] of map.props){
    if(map.buildings.some(b=>x>b.x-10&&x<b.x+b.w+8))continue;
    if(kind==='bus'){
      const y=g+20;
      nBox(c,x-13,y-17,42,5,N.wood);R(c,x-12,y-16,40,1,N.cream);
      nGlass(c,x-11,y-12,36,9);
      R(c,x-12,y-13,2,15,N.ink);R(c,x+25,y-13,2,15,N.ink);
      nBox(c,x-6,y-6,29,4,N.wood);nBox(c,x+30,y-13,7,7,N.glass);
    }else if(kind==='fountain'||kind==='pond'){
      nBox(c,x-14,g-18,33,19,'#9cb1a5');nBox(c,x-12,g-16,29,14,N.glass);
      for(let j=0;j<4;j++)R(c,x-8+j*5,g-13+(j%2)*6,4,1,N.shine);
      R(c,x+2,g-17,2,9,N.cream);
    }else if(kind==='bench'){
      nBox(c,x-10,g+6,19,6,N.wood);R(c,x-8,g+7,15,1,N.cream);
      R(c,x-7,g+12,2,3,N.ink);R(c,x+5,g+12,2,3,N.ink);
    }
  }
  for(let x=21;x<map.width;x+=126){
    R(c,x,g-10,2,12,N.ink);R(c,x-2,g-12,6,3,'#e2c48f');
    nBox(c,x+8,g-4,7,8,'#738477');R(c,x+8,g-4,7,2,N.ink);
  }
}

const furnishing={
  window:[26,19,'glass'],painting:[17,12,'picture'],clock:[10,10,'dial'],
  board:[50,23,'sign'],menu:[38,23,'sign'],screen:[118,26,'glass'],
  fireplace:[37,23,'fire'],bed:[33,43,'bed'],hospitalBed:[30,41,'bed'],
  sofa:[48,22,'seat'],chair:[9,10,'seat'],seats:[102,31,'rows'],
  counter:[60,18,'counter'],desk:[44,18,'desk'],schoolDesk:[28,17,'desk'],table:[18,12,'table'],
  shelf:[48,11,'stock'],bookcase:[29,36,'stock'],display:[29,12,'stock'],crates:[25,17,'stock'],
  register:[13,9,'screen'],espresso:[15,11,'appliance'],fridge:[19,30,'fridge'],
  oven:[29,23,'appliance'],machine:[17,29,'screen'],tv:[34,21,'screen'],
  tank:[38,20,'tank'],vault:[27,27,'dial'],lamp:[8,14,'lamp'],
  plant:[14,14,'plant'],cat:[15,9,'pet'],net:[36,19,'pattern'],rug:[40,12,'pattern']
};
function nObject(c,name,x,y,args){
  const [dw,dh,kind]=furnishing[name],variable=name==='counter'||name==='rug';
  const w=variable&&typeof args[0]==='number'?args[0]:dw;
  const h=name==='rug'&&typeof args[1]==='number'?args[1]:dh;
  const col=args.find(a=>typeof a==='string'&&/^#[0-9a-f]{6}$/i.test(a))??'#ad8a76';
  if(kind==='glass'){nGlass(c,x,y,w,h);return;}
  if(kind==='plant'){nBox(c,x+4,y+8,8,6,'#a56e61');blob(c,x+7,y+5,6,N.hedge);R(c,x+3,y+2,5,3,'#94a675');return;}
  if(kind==='pet'){blob(c,x+6,y+5,5,'#c99f73');nBox(c,x+9,y+1,6,6,'#dfac77');R(c,x+10,y,1,2,N.ink);R(c,x+13,y,1,2,N.ink);return;}
  if(kind==='rows'){
    for(let i=0;i<7;i++)for(let j=0;j<2;j++)nObject(c,'chair',x+i*14,y+j*15,[col]);
    return;
  }
  R(c,x+2,y+3,w,h,N.shadow);
  nBox(c,x,y,w,h,kind==='sign'?N.hedge:col);
  R(c,x+1,y+1,w-2,2,tone(col,.34));
  R(c,x+1,y+h-3,w-2,2,tone(col,-.25));
  if(kind==='pattern'){
    for(let i=3;i<w-2;i+=4){R(c,x+i,y+3,1,h-6,N.cream);R(c,x+2,y+Math.floor(h/2),w-4,1,tone(col,.3));}
  }else if(kind==='bed'){
    nBox(c,x+3,y+3,w-6,9,N.cream);R(c,x+3,y+14,w-6,h-18,'#8ea5a5');
    R(c,x+3,y+15,w-6,2,'#c4cac0');R(c,x+6,y+19,2,h-23,'#a7b3ac');
  }else if(kind==='seat'){
    R(c,x+2,y+3,w-4,3,tone(col,.2));R(c,x+2,y+h-5,w-4,2,tone(col,-.2));
    for(let i=13;i<w-7;i+=12)R(c,x+i,y+6,1,h-10,tone(col,-.25));
  }else if(kind==='stock'||kind==='tank'){
    R(c,x+2,y+3,w-4,h-6,kind==='tank'?N.glass:N.ink);
    const goods=Array.isArray(args[0])?args[0]:['#ba8278','#d2bc86','#849f94','#a592ae'];
    for(let dy=4;dy<h-4;dy+=8)for(let i=3;i<w-4;i+=5){
      R(c,x+i,y+dy,3,4,goods[(i+dy)%goods.length]);R(c,x+i,y+dy,2,1,N.cream);
    }
  }else if(kind==='fridge'){
    R(c,x+2,y+3,w-4,9,'#b9c1b7');R(c,x+2,y+14,w-4,h-18,'#a3b0ae');R(c,x+w-5,y+16,1,6,N.ink);
  }else if(['counter','desk','table'].includes(kind)){
    R(c,x+2,y+3,w-4,h-8,tone(col,.22));R(c,x+4,y+4,4,4,N.cream);
    if(kind==='desk'){nBox(c,x+w-13,y+2,8,6,N.glass);R(c,x+w-12,y+9,6,2,N.ink);}
    R(c,x+3,y+h-4,2,4,N.ink);R(c,x+w-5,y+h-4,2,4,N.ink);
  }else if(kind==='sign'){
    text3(c,name==='menu'?'MENU':args[0]??'ABC',x+4,y+4,N.cream);
    for(let i=11;i<h-2;i+=4)R(c,x+4,y+i,w-10,1,N.shine);
  }else if(kind==='dial'){
    blob(c,x+Math.floor(w/2),y+Math.floor(h/2),Math.floor(w/3),N.cream);R(c,x+Math.floor(w/2),y+3,1,Math.floor(h/2),N.ink);
  }else{
    R(c,x+3,y+3,w-6,h-7,kind==='fire'?'#c79662':kind==='lamp'?'#e2c48f':N.glass);
    R(c,x+4,y+4,Math.max(1,w/4),2,N.shine);
    R(c,x+w-5,y+h-5,2,1,N.cream);
  }
}
function nRoom(c,room){
  R(c,0,0,ROOM.W,ROOM.H+6,N.ink);
  const wall=room.wall[1],base=room.floor[1],seam=tone(base,-.15);
  nPaving(c,7,6,226,ROOM.WALL-6,tone(wall,.17),tone(wall,-.09));
  nPaving(c,7,ROOM.WALL,226,ROOM.H-ROOM.WALL,tone(base,.13),seam);
  R(c,7,ROOM.WALL-4,226,3,N.wood);
  R(c,7,ROOM.WALL,226,3,N.shadow);
  for(const [name,x,y,...args] of room.items)if(furnishing[name])nObject(c,name,x,y,args);
  nBox(c,105,ROOM.H-5,30,11,N.wood);
  R(c,108,ROOM.H-3,24,2,N.cream);
}
const nFleet=new Map();
function nVehicle(kind,color,flip){
  const key=kind+color+flip;
  if(nFleet.has(key))return nFleet.get(key);
  const widths={scooter:23,tractor:32,sedan:43,taxi:44,pickup:49,van:52,ambulance:52,bus:69,truck:65};
  const w=widths[kind]??44,h=24,[sprite,c]=newCanvas(w,h);
  if(flip){c.translate(w,0);c.scale(-1,1);}
  const twoWheels=kind==='scooter',long=kind==='bus'||kind==='truck';
  const deck=twoWheels?11:long?5:8,front=w-4;
  R(c,4,20,w-7,3,N.shadow);
  for(const x of [5,w-12]){nBox(c,x,17,7,6,N.ink);R(c,x+2,19,3,2,'#8c8991');}
  nBox(c,2,deck+5,w-4,13-deck,color);
  R(c,3,deck+6,w-6,2,tone(color,.3));R(c,4,17,w-8,2,tone(color,-.25));
  if(twoWheels){
    nBox(c,9,8,7,8,'#776985');nBox(c,11,3,6,6,'#b4aaa2');
    R(c,13,6,3,2,'#dfb895');R(c,14,10,5,2,N.ink);
  }else{
    nBox(c,long?4:9,deck,w-(long?9:17),9,tone(color,.2));
    nGlass(c,front-13,deck+1,10,6);R(c,front-9,deck+2,3,2,'#d3a986');R(c,front-10,deck+4,4,2,'#625b73');
    for(let x=12;x<front-18&&kind!=='truck';x+=8)nGlass(c,x,deck+1,5,5);
    if(kind==='truck')nBox(c,3,3,w-21,12,'#b5aa98');
    if(kind==='ambulance'){R(c,11,13,10,2,'#bf7372');R(c,15,10,2,7,'#bf7372');}
    if(kind==='taxi')nBox(c,Math.floor(w/2)-3,5,7,4,'#d8b37c');
  }
  R(c,front-1,14,2,2,N.cream);R(c,2,14,2,2,'#a4575e');
  nFleet.set(key,sprite);return sprite;
}
