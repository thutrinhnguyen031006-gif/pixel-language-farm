/* House topics refer to ordered entries in lessons.js. */
const schoolHouses = {
  vocabulary: {
    name:'Nhà Từ vựng', pin:[-28,-56], entry:[-28,-46], subject:'Từ vựng thông thường',
    roof:'#79B59A', wall:'#F2EAD0', rug:'#9BCFB6', accent:'#317A67',
    topics:[
      {title:'Làng quê & nông trại', cards:[0,1,2,3,4,5,14]},
      {title:'Ẩm thực & món ăn', cards:[8,9,10,11,12,13]},
      {title:'Việc thường ngày', cards:[6,7,15,16,17,18,19]}
    ]
  },
  conversation: {
    name:'Nhà Giao tiếp', pin:[57,-56], entry:[57,-46], subject:'Giao tiếp',
    roof:'#D485AA', wall:'#FFDDEC', rug:'#F2BBD4', accent:'#A6547C',
    topics:[
      {title:'Mua sắm & thanh toán', cards:[0,1,2,11,12], scenarios:[0,1,2,7]},
      {title:'Chào hỏi & hẹn gặp', cards:[3,4,5,8,9,10,19], scenarios:[3]},
      {title:'Hỏi đường & nhờ giúp', cards:[6,7,13,14,15,16,17,18], scenarios:[4,5,6]}
    ]
  },
  marketing: {
    name:'Nhà Marketing', pin:[142,-56], entry:[142,-46], subject:'Marketing',
    roof:'#D78E72', wall:'#F8EAC6', rug:'#EAB687', accent:'#AA574F',
    topics:[
      {title:'Thị trường & khách hàng', cards:[0,4,5,7,18], scenarios:[0]},
      {title:'Thương hiệu & chiến dịch', cards:[1,2,6,8,9,10,11,12], scenarios:[2,3]},
      {title:'Chỉ số & thử nghiệm', cards:[3,13,14,15,16,17,19], scenarios:[1,2,3,4]}
    ]
  },
  accounting: {
    name:'Nhà Kế toán – Kiểm toán', pin:[227,-56], entry:[227,-46], subject:'Kế toán – Kiểm toán',
    roof:'#8F8CC6', wall:'#DCE0FB', rug:'#B9BFF8', accent:'#61569A',
    topics:[
      {title:'Sổ sách & giao dịch', cards:[0,1,2,4,9,10,15,16,17], scenarios:[0]},
      {title:'Báo cáo & dòng tiền', cards:[5,6,7,8,11,12,13,14,18], scenarios:[1,3]},
      {title:'Kiểm toán & kiểm soát', cards:[3,19,20,21,22,23], scenarios:[2,4]}
    ]
  }
};
const colorThemes = {
  pastel:{name:'Kẹo pastel', landscape:null},
  forest:{name:'Rừng', landscape:['#A3C997','#D5E5B8','#679D58','#214B36','#EAD4B8','#8ECFC1']},
  sunset:{name:'Hoàng hôn', landscape:['#D7AD9A','#F2C799','#C67E83','#70416B','#FDD990','#9BC4DB']},
  ocean:{name:'Đại dương', landscape:['#9DD8CB','#C2F3F2','#46AEC5','#2D6794','#D1EBDD','#70CDD9']},
  twilight:{name:'Chạng vạng', landscape:['#ADAED2','#D8C5E2','#8276AB','#524776','#E7C8BD','#8DB9DC']}
};
let roomId=null;
let roomTopicIndex=0;
const studySpots = [[99,101],[162,101],[226,101]];
const roomLift=38;
const roomObstacles = [[62,43,263,81],[72,83,113,97],[143,83,181,97],[212,83,251,97]];

function drawSchoolDistrict(r,poly,house,colors) {
  poly([[-64,-50],[252,-50],[252,-37],[151,-37],[146,-13],[154,12],[153,99],[141,101],[141,15],[132,-17],
    [138,-37],[-63,-37]],artMix(colors.cream,'#AA885D',.35));
  for(let i=0;i<59;i++){
    const x=-60+i*5;
    r(x,-45+(i*7)%8,2+(i%2),1,i%3===0?'#B99E78':'#E7D4AA');
  }
  for(const [id,building] of Object.entries(schoolHouses)) {
    const [x]=building.pin;
    house(x-25,-107,50,[building.roof,'#65516D','#F6DFC9'],building.wall,id);
    r(x-27,-59,54,2,'#A8B698');
    r(x-26,-61,4,4,'#885E72');r(x-25,-63,2,4,colors.mint);
    r(x+23,-61,4,4,'#885E72');r(x+24,-63,2,4,colors.pink);
    const flag=id==='marketing'?'#FDD990':building.rug;
    r(x+27,-82,2,18,colors.ink);r(x+29,-81,10,7,flag);
    r(x+29,-81,10,1,colors.paper);
  }
  for(const x of [-56,14,99,184,265]) {
    r(x,-33,2,13,'#775B73');r(x-2,-35,6,5,colors.ink);r(x-1,-34,4,3,colors.cream);
  }
  for(const x of [-42,13,82,112,185,243,258]) {
    r(x,-26,3,2,colors.lavender);r(x+1,-24,1,3,colors.ink);r(x+5,-22,2,2,colors.pink);
  }
}

function drawStudyRoom(id,period,theme) {
  const canvas=document.getElementById('map');
  const {ctx,box:r,poly}=pixelPainter(canvas);
  const house=schoolHouses[id];
  const colors=paletteFor(theme);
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
  const rug=colors===villageColors?house.rug:colors.lavender;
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
  studySpots.forEach(([x,y],index)=>{
    if(!drawFurniture(ctx,id,x,y,52,44))paintDeskDetails(r,id,x,y,rug,index);
  });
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
