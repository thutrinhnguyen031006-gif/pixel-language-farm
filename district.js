/* House topics refer to ordered entries in lessons.js. */
const schoolHouses = {
  vocabulary: {
    name:'Nhà Từ vựng', pin:[-39,-67], entry:[-38,-56], subject:'Từ vựng thông thường',
    roof:'#79B59A', wall:'#F2EAD0', rug:'#9BCFB6', accent:'#317A67',
    topics:[
      {title:'Làng quê & nông trại', cards:[0,1,2,3,4,5,14]},
      {title:'Ẩm thực & món ăn', cards:[8,9,10,11,12,13]},
      {title:'Việc thường ngày', cards:[6,7,15,16,17,18,19]}
    ]
  },
  conversation: {
    name:'Nhà Giao tiếp', pin:[104,-61], entry:[104,-48], subject:'Giao tiếp',
    roof:'#D485AA', wall:'#FFDDEC', rug:'#F2BBD4', accent:'#A6547C',
    topics:[
      {title:'Mua sắm & thanh toán', cards:[0,1,2,11,12], scenarios:[0,1,2,7]},
      {title:'Chào hỏi & hẹn gặp', cards:[3,4,5,8,9,10,19], scenarios:[3]},
      {title:'Hỏi đường & nhờ giúp', cards:[6,7,13,14,15,16,17,18], scenarios:[4,5,6]}
    ]
  },
  marketing: {
    name:'Nhà Marketing', pin:[203,-31], entry:[203,-19], subject:'Marketing',
    roof:'#D78E72', wall:'#F8EAC6', rug:'#EAB687', accent:'#AA574F',
    topics:[
      {title:'Thị trường & khách hàng', cards:[0,4,5,7,18], scenarios:[0]},
      {title:'Thương hiệu & chiến dịch', cards:[1,2,6,8,9,10,11,12], scenarios:[2,3]},
      {title:'Chỉ số & thử nghiệm', cards:[3,13,14,15,16,17,19], scenarios:[1,2,3,4]}
    ]
  },
  accounting: {
    name:'Nhà Kế toán – Kiểm toán', pin:[405,264], entry:[404,273], subject:'Kế toán – Kiểm toán',
    roof:'#8F8CC6', wall:'#DCE0FB', rug:'#B9BFF8', accent:'#61569A',
    topics:[
      {title:'Sổ sách & giao dịch', cards:[0,1,2,4,9,10,15,16,17], scenarios:[0]},
      {title:'Báo cáo & dòng tiền', cards:[5,6,7,8,11,12,13,14,18], scenarios:[1,3]},
      {title:'Kiểm toán & kiểm soát', cards:[3,19,20,21,22,23], scenarios:[2,4]}
    ]
  }
};
const allVillageRooms={...schoolHouses,...civicRooms};
let roomId=null;
let roomTopicIndex=0;
const studySpots = [[99,101],[162,101],[226,101]];
const roomLift=38;
const roomObstacles = [[62,43,263,81],[72,83,113,97],[143,83,181,97],[212,83,251,97]];

function drawSchoolDistrict(r,house,colors) {
  for(const [id,building] of Object.entries(schoolHouses)) {
    const [x]=building.pin;
    const y=building.entry[1]-73;
    house(x-26,y,52,[building.roof,'#65516D','#F6DFC9'],building.wall,id);
    const fenceY=building.entry[1]-13;
    paintTownFence(r,x-38,fenceY,25,building.accent);
    paintTownFence(r,x+14,fenceY,25,building.accent);
    paintFlowerClump(r,x-32,fenceY-4,building.roof);
    paintFlowerClump(r,x+30,fenceY-4,building.rug);
    paintLantern(r,x+14,building.entry[1]-4);
    r(x+35,y+27,2,16,colors.ink);r(x+37,y+28,8,6,building.rug);
    r(x+37,y+28,8,1,colors.paper);
  }
}

function drawStudyRoom(id,period) {
  const canvas=document.getElementById('map');
  const {ctx,box:r,poly}=pixelPainter(canvas);
  const house=allVillageRooms[id];
  const colors=villageColors;
  const dark=period==='night';
  r(0,0,canvas.width,canvas.height,dark?'#1a1e3e':'#ece7eb');
  for(let y=8;y<canvas.height;y+=14)for(let x=0;x<canvas.width;x+=14){
    const shift=y%28===8?7:0;
    r(x+shift,y,2,2,dark?'#252949':'#dfd6e2');
    r(x+shift+2,y+2,1,1,dark?'#242645':'#e7dce7');
  }
  ctx.save();
  ctx.translate(worldOrigin.x,worldOrigin.y-roomLift);
  r(55,38,216,194,dark?'#15162a':'#c3b4c7');
  r(58,34,210,191,'#5A4E72');
  r(63,39,200,181,'#c89a81');
  for(let y=75;y<219;y+=8) {
    r(63,y,200,8,y%16===3?'#dcb198':'#e8c0a5');
    r(63,y+7,200,1,'#bd917c');
    for(let x=64+(y%24);x<250;x+=19)r(x,y+1,1,6,'#cfa48c');
  }
  r(63,40,200,38,house.wall);
  r(63,71,200,6,'#9d7580');
  r(63,76,4,143,'#9d7580');r(258,76,5,143,'#9d7580');
  const rug=house.rug;
  poly([[94,130],[231,130],[238,137],[238,198],[231,205],[94,205],[87,198],[87,137]],house.accent);
  poly([[96,132],[229,132],[236,139],[236,196],[228,203],[97,203],[89,195],[89,140]],rug);
  r(99,137,126,2,'#f4e4cc');r(99,196,126,2,'#f4e4cc');
  for(let x=108;x<228;x+=13){
    r(x,142,2,2,house.accent);r(x,191,2,2,house.accent);
  }
  poly([[162,152],[179,166],[162,180],[144,166]],'#f4e4cc');
  poly([[162,158],[172,166],[162,174],[151,166]],house.accent);
  paintInteriorWall(r,house,colors,period);
  r(143,46,37,18,'#766080');r(145,48,33,14,house.accent);
  for(let i=0;i<4;i++)r(150+i*6,50+i%2*3,4,2,'#F8EAC6');
  for(const x of [68,256])drawFurniture(ctx,'bookcase',x,82,27,42);
  if(civicRooms[id]){
    const attendant=id==='school'?'teacher':'nurse';
    drawAtlasSprite(ctx,townPeople,4,peopleTiles[attendant],124,109,24,31);
  }
  const furniture=id==='school'?'vocabulary':id==='clinic'?'accounting':id;
  house.topics.forEach((_,index)=>{
    const [x,y]=studySpots[index];
    if(!drawFurniture(ctx,furniture,x,y,52,44))paintDeskDetails(r,furniture,x,y,rug,index);
  });
  if(id==='clinic'){
    r(147,49,30,13,'#EDF0DE');r(159,51,5,9,'#6EA98F');r(155,53,13,5,'#6EA98F');
  }
  if(id==='school'){
    r(148,48,28,13,'#556B64');
    for(let j=0;j<4;j++)r(152+j*5,52+(j%2)*4,3,1,'#F8EAC6');
  }
  for(const x of [64,255]){
    r(x,47,3,10,'#694356');r(x-1,50,5,4,'#B47D70');
    r(x,50,3,3,'#F1C18D');r(x+1,49,1,3,'#FDE5B0');
  }
  for(let x=96;x<230;x+=5){
    r(x,133,2,2,'#E8D1AE');r(x,199,2,2,'#E8D1AE');
  }
  for(const [x,y] of [[74,117],[250,117],[74,201],[250,201]]){
    if(drawFurniture(ctx,'potted',x,y+7,20,26))continue;
    r(x-3,y,7,8,'#bc7d7c');r(x-4,y-2,9,3,'#e4a78d');r(x,y-9,2,8,house.accent);
    r(x-5,y-6,6,3,'#79a987');r(x+1,y-9,5,3,'#a3c990');
  }
  r(150,213,25,17,'#866373');r(154,214,17,12,'#f6ddbb');
  r(156,216,13,6,house.accent);
  ctx.restore();
  if(dark)shadeRoom(ctx,canvas,[{x:96,y:69},{x:227,y:69},{x:162,y:154}]);
}

function shadeRoom(ctx,canvas,lamps) {
  ctx.fillStyle='#14143036';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  for(const {x,y} of lamps){
    for(let ring=4;ring>0;ring--){
      ctx.fillStyle='#FFD79A10';
      ctx.fillRect(x+worldOrigin.x-ring*5,y+worldOrigin.y-roomLift-ring*4,ring*10,ring*8);
    }
    ctx.fillStyle='#ffe2ad';
    ctx.fillRect(x+worldOrigin.x-2,y+worldOrigin.y-roomLift-3,4,6);
  }
}
