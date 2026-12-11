/* Nhân vật chibi 24 × 30 điểm ảnh: đầu to, viền đậm 1 px, mặt đơn giản.
   Mỗi nhân vật là một "look" gồm nhiều lớp (tóc, áo, quần, mũ…) để phối đồ như Avatar. */
const chibiWidth=24,chibiHeight=30;
const chibiInk='#2b2230';
const chibiFrames=new WeakMap();

/* ---------- Tủ đồ: các lựa chọn và giá (xu) ---------- */
const wardrobe={
  skin:['#f6d2b0','#efbe92','#dca277','#c0855c','#8f5c3f'],
  hairColor:['#2e2430','#5b3a29','#8a5a36','#d9a74f','#e8e0d2','#c4566e','#5f7fc8','#6aa07a'],
  clothColor:['#f2f0ea','#e8b04a','#e0736a','#ef9fbd','#9c86d6','#6ea9e0','#6cc0a0','#8bb35a','#3f4c73','#4a3b3b'],
  hairStyle:{short:'Ngắn',side:'Mái lệch',spiky:'Dựng',buzz:'Húi cua',bob:'Bob',long:'Dài',bun:'Búi',twintail:'Hai bím',curly:'Xoăn'},
  top:{tee:'Áo thun',stripe:'Áo kẻ',hoodie:'Hoodie',jacket:'Áo khoác',overall:'Yếm',apron:'Tạp dề',dress:'Váy liền'},
  bottom:{pants:'Quần dài',shorts:'Quần short',skirt:'Chân váy'},
  hat:{none:'Không',cap:'Mũ lưỡi trai',straw:'Nón rơm',beanie:'Mũ len',bow:'Nơ',flower:'Hoa cài'},
  price:{curly:12,twintail:12,hoodie:15,jacket:18,dress:20,cap:10,straw:10,beanie:14,bow:8,flower:8}
};
const defaultLook={name:'Mầm',skin:'#efbe92',hair:'#5b3a29',hairStyle:'short',top:'overall',topColor:'#f2f0ea',
  bottom:'pants',bottomColor:'#6ea9e0',hat:'straw',glasses:false};

/* Mã gọn của look để gửi cho bạn chơi cùng; giải mã thì kiểm tra từng giá trị. */
const lookFields=[['skin','skin'],['hair','hairColor'],['hairStyle','hairStyle'],['top','top'],['topColor','clothColor'],
  ['bottom','bottom'],['bottomColor','clothColor'],['hat','hat']];
function encodeLook(look){
  return lookFields.map(([key,list])=>{
    const options=Array.isArray(wardrobe[list])?wardrobe[list]:Object.keys(wardrobe[list]);
    return Math.max(0,options.indexOf(look[key]));
  }).join('.')+'.'+(look.glasses?1:0);
}
function decodeLook(code){
  if(typeof code!=='string'||code.length>40)return null;
  const parts=code.split('.').map(Number);
  if(parts.length!==lookFields.length+1||parts.some(n=>!Number.isInteger(n)||n<0))return null;
  const look={name:''};
  for(const [index,[key,list]] of lookFields.entries()){
    const options=Array.isArray(wardrobe[list])?wardrobe[list]:Object.keys(wardrobe[list]);
    if(parts[index]>=options.length)return null;
    look[key]=options[parts[index]];
  }
  look.glasses=parts.at(-1)===1;
  return look;
}

/* Dân làng dùng cùng bộ vẽ. Tham số cũ (kiểu tóc, kiểu áo) được quy đổi sang lớp mới. */
function chibiLook(name,skin,hair,shine,shirt,pants,details={}){
  const hairMap={short:'short',bob:'bob',long:'long',bun:'bun',swept:'side',tuft:'spiky'};
  const topMap={bib:'overall',apron:'apron',jacket:'jacket',skirt:'tee',tie:'tie',stripes:'stripe',hoodie:'hoodie'};
  return {name,skin,hair,hairStyle:hairMap[details.cut??'short']??'short',
    top:topMap[details.outfit]??'tee',topColor:shirt,trim:details.trim??'#f7dfaa',
    bottom:details.outfit==='skirt'?'skirt':'pants',bottomColor:pants,
    hat:details.hat??'none',glasses:Boolean(details.glasses),beard:Boolean(details.beard)};
}
/* Sáu kiểu cũ chỉ dùng để chuyển bản lưu cũ sang tủ đồ. */
const legacyAvatars={
  mam:{...defaultLook},
  mi:{...defaultLook,name:'Mi',skin:'#f6d2b0',hair:'#c4566e',hairStyle:'bob',top:'jacket',topColor:'#ef9fbd',bottomColor:'#4a3b3b',hat:'none'},
  binh:{...defaultLook,name:'Bình',skin:'#c0855c',hair:'#2e2430',hairStyle:'side',top:'jacket',topColor:'#6ea9e0',bottomColor:'#3f4c73',hat:'none',glasses:true},
  an:{...defaultLook,name:'An',hair:'#5b3a29',hairStyle:'spiky',top:'stripe',topColor:'#e8b04a',bottomColor:'#3f4c73',hat:'none'},
  lan:{...defaultLook,name:'Lan',skin:'#dca277',hair:'#2e2430',hairStyle:'long',top:'tee',topColor:'#9c86d6',bottom:'skirt',bottomColor:'#3f4c73',hat:'bow'},
  khoi:{...defaultLook,name:'Khôi',skin:'#8f5c3f',hair:'#2e2430',hairStyle:'spiky',top:'hoodie',topColor:'#6cc0a0',bottomColor:'#3f4c73',hat:'none'}
};
const residentLooks={
  grandma:chibiLook('Bà Mận','#efbe92','#e8e0d2','','#9c86d6','#4a3b3b',{cut:'bun',outfit:'apron',trim:'#f2f0ea'}),
  vendor:chibiLook('Chị Nhi','#dca277','#2e2430','','#e0736a','#4a3b3b',{cut:'bob',hat:'scarf',outfit:'apron',trim:'#e8b04a'}),
  keeper:chibiLook('Anh Tín','#dca277','#2e2430','','#6cc0a0','#3f4c73',{hat:'cap',outfit:'bib',trim:'#e8b04a'}),
  driver:chibiLook('Chú Lâm','#c0855c','#4a3b3b','','#e8b04a','#3f4c73',{hat:'cap',outfit:'jacket',trim:'#f2f0ea',beard:true}),
  nurse:chibiLook('Y tá Vy','#efbe92','#5b3a29','','#f2f0ea','#6cc0a0',{cut:'long',hat:'nurse',outfit:'jacket',trim:'#6cc0a0'}),
  teacher:chibiLook('Cô Hà','#efbe92','#2e2430','','#6ea9e0','#3f4c73',{cut:'bob',glasses:true,outfit:'skirt',trim:'#f2f0ea'}),
  rancher:chibiLook('Chị Thảo','#c0855c','#8a5a36','','#8bb35a','#3f4c73',{cut:'long',hat:'straw',outfit:'bib',trim:'#e8b04a'}),
  student:chibiLook('Bé Bắp','#f6d2b0','#2e2430','','#f2f0ea','#3f4c73',{cut:'tuft',outfit:'tie',trim:'#e0736a'}),
  fruit:chibiLook('Cô Lựu','#dca277','#5b3a29','','#e0736a','#9c86d6',{cut:'bun',outfit:'apron',trim:'#f2f0ea'}),
  baker:chibiLook('Chú Phúc','#c0855c','#5b3a29','','#f2f0ea','#8a5a36',{hat:'chef',outfit:'apron',trim:'#e8b04a',beard:true}),
  neighbor:chibiLook('Chị Sen','#efbe92','#8a5a36','','#e8b04a','#9c86d6',{cut:'long',outfit:'skirt',trim:'#f2f0ea'}),
  mail:chibiLook('Bạn An','#c0855c','#2e2430','','#6ea9e0','#3f4c73',{hat:'cap',outfit:'jacket',trim:'#e8b04a'}),
  trader:chibiLook('Anh Duy','#8f5c3f','#2e2430','','#e8b04a','#4a3b3b',{cut:'swept',outfit:'stripes',trim:'#f2f0ea'}),
  guest:chibiLook('Bạn Mai','#f6d2b0','#c4566e','','#ef9fbd','#3f4c73',{cut:'bob',hat:'bow',outfit:'hoodie',trim:'#f2f0ea'}),
  bookish:chibiLook('Bạn Yến','#efbe92','#2e2430','','#9c86d6','#3f4c73',{cut:'bun',glasses:true,outfit:'jacket',trim:'#f2f0ea'})
};
const characterIcons={
  get player(){return typeof playerLook==='function'?playerLook():defaultLook;},
  grandma:residentLooks.grandma,seller:residentLooks.vendor,
  keeper:residentLooks.keeper,driver:residentLooks.driver,rancher:residentLooks.rancher
};

/* ---------- Vẽ ---------- */
function shade(color,amount=.25){return artMix(color,chibiInk,amount);}
function tint(color,amount=.3){return artMix(color,'#fff6e6',amount);}
/* Vẽ một nhóm khối có viền chung: vẽ viền mở rộng 1 px cho mọi khối trước, rồi tô màu. */
function outlined(r,parts){
  for(const [x,y,w,h] of parts)r(x-1,y-1,w+2,h+2,chibiInk);
  for(const [x,y,w,h,color] of parts)r(x,y,w,h,color);
}
function makeChibiFrame(look,direction,frame){
  const stamp=document.createElement('canvas');
  stamp.width=chibiWidth;stamp.height=chibiHeight;
  const {ctx,box:r}=pixelPainter(stamp);
  const side=direction==='left'||direction==='right';
  const back=direction==='up';
  if(direction==='left'){ctx.translate(chibiWidth,0);ctx.scale(-1,1);}
  const step=frame===1?1:frame===3?-1:0;
  const bob=step?-1:0;
  const skin=look.skin,hair=look.hair,top=look.topColor,bottom=look.bottomColor;
  const shoe='#5a4238';
  r(6,28,12,2,'#2b223033');

  const parts=[];
  // Tóc phía sau đầu (nằm sau thân).
  if(look.hairStyle==='long')parts.push([4,7+bob,16,14,hair]);
  if(look.hairStyle==='twintail'&&!side){parts.push([1,9+bob,3,9,hair],[20,9+bob,3,9,hair]);}
  if(look.hairStyle==='twintail'&&side)parts.push([4,9+bob,3,9,hair]);
  // Chân và giày.
  const legs=side?[[10+step,22],[12-step,22]]:[[8,22-Math.max(0,step)],[13,22-Math.max(0,-step)]];
  const bare=look.bottom==='shorts'||look.bottom==='skirt'||look.top==='dress';
  for(const [x,y] of legs){
    parts.push([x,y+bob,3,4,bare?skin:bottom]);
    parts.push([x,y+4+bob,3,2,shoe]);
  }
  // Thân và tay.
  const torso=side?[8,15+bob,8,8]:[7,15+bob,10,8];
  parts.push([...torso,top]);
  if(side){parts.push([11-step,16+bob,3,5,top]);}
  else{parts.push([5,16+bob,2,5,top],[17,16+bob,2,5,top]);}
  if(look.top==='dress')parts.push([6,21+bob,12,3,top]);
  else if(look.bottom==='skirt')parts.push([6,21+bob,12,3,bottom]);
  else if(look.bottom==='shorts')parts.push([7,21+bob,10,2,bottom]);
  else parts.push([7,21+bob,10,2,bottom]);
  // Đầu to bo góc.
  parts.push([5,2+bob,14,13,skin],[4,4+bob,16,9,skin],[6,1+bob,12,1,skin]);
  // Phần tóc nhô ra ngoài đầu.
  if(look.hairStyle==='bun')parts.push([9,-1+bob,6,3,hair]);
  if(look.hairStyle==='spiky')parts.push([6,0+bob,3,2,hair],[10,-1+bob,4,3,hair],[15,0+bob,3,2,hair]);
  if(look.hairStyle==='curly')parts.push([3,1+bob,18,8,hair],[4,0+bob,16,1,hair]);
  outlined(r,parts);

  // Tay da ở cuối ống tay.
  if(side)r(11-step,20+bob,3,1,skin);
  else{r(5,20+bob,2,1,skin);r(17,20+bob,2,1,skin);}
  paintTopDetails(r,look,side,back,bob);

  // Tóc trên đầu.
  const hs=look.hairStyle;
  const hairShade=shade(hair,.3),hairLight=tint(hair,.28);
  if(back){
    r(5,2+bob,14,13,hair);r(4,4+bob,16,9,hair);r(6,1+bob,12,1,hair);
    r(6,12+bob,12,1,hairShade);r(8,3+bob,5,1,hairLight);
    if(hs==='buzz'){r(6,9+bob,12,4,skin);}
  }else if(side){
    r(6,1+bob,12,1,hair);r(5,2+bob,14,4,hair);r(4,4+bob,8,8,hair);
    if(hs!=='buzz')r(4,4+bob,16,2,hair);
    if(['bob','long','twintail','curly'].includes(hs))r(4,4+bob,9,10,hair);
    r(7,2+bob,5,1,hairLight);r(5,11+bob,3,1,hairShade);
    r(15,9+bob,1,2,chibiInk);
    r(16,12+bob,2,1,'#f0928c');
    r(17,13+bob,1,1,'#a8545a');
    if(look.glasses){r(14,8+bob,4,1,chibiInk);r(14,11+bob,4,1,chibiInk);r(17,9+bob,1,2,chibiInk);r(12,9+bob,2,1,chibiInk);}
  }else{
    r(6,1+bob,12,1,hair);r(5,2+bob,14,3,hair);r(4,4+bob,16,2,hair);
    if(hs==='buzz'){r(5,2+bob,14,2,hair);}
    else if(hs==='side'){r(4,6+bob,9,2,hair);r(4,8+bob,4,1,hair);r(18,6+bob,2,3,hair);}
    else if(hs==='bob'){r(4,6+bob,3,7,hair);r(17,6+bob,3,7,hair);r(7,6+bob,10,1,hair);}
    else if(hs==='long'||hs==='twintail'){r(4,6+bob,3,8,hair);r(17,6+bob,3,8,hair);r(7,6+bob,4,1,hair);r(13,6+bob,4,1,hair);}
    else if(hs==='curly'){r(3,3+bob,18,4,hair);r(3,7+bob,3,5,hair);r(18,7+bob,3,5,hair);r(8,6+bob,3,1,hair);r(13,6+bob,3,1,hair);}
    else {r(4,6+bob,4,1,hair);r(10,6+bob,4,1,hair);r(17,6+bob,3,2,hair);r(4,7+bob,1,2,hair);}
    r(7,2+bob,6,1,hairLight);r(15,3+bob,2,1,hairLight);
    if(hs==='curly')for(const [x,y] of [[5,2],[9,1],[14,2],[18,4],[4,9]])r(x,y+bob,1,1,hairShade);
    // Mặt: mắt 1×2, má hồng, miệng.
    r(8,9+bob,1,2,chibiInk);r(15,9+bob,1,2,chibiInk);
    r(6,12+bob,2,1,'#f0928c');r(16,12+bob,2,1,'#f0928c');
    r(11,13+bob,2,1,'#a8545a');
    if(look.glasses){
      for(const x of [7,14]){r(x,8+bob,3,1,chibiInk);r(x,11+bob,3,1,chibiInk);r(x-1,9+bob,1,2,chibiInk);r(x+3,9+bob,1,2,chibiInk);}
      r(11,9+bob,2,1,chibiInk);
    }
    if(look.beard){r(9,13+bob,6,1,hair);r(10,14+bob,4,1,hair);r(11,13+bob,2,1,'#a8545a');}
  }
  paintHat(r,look,side,back,bob);
  return stamp;
}
function paintTopDetails(r,look,side,back,bob){
  const top=look.topColor,dark=shade(top,.22),light=tint(top,.35),trim=look.trim??light;
  const y=15+bob;
  if(back){r(9,y+1,6,1,dark);return;}
  const x0=side?8:7,w=side?8:10;
  r(x0,y+6,w,1,dark);
  switch(look.top){
    case 'stripe':r(x0,y+2,w,1,light);r(x0,y+4,w,1,light);break;
    case 'hoodie':r(x0+1,y,w-2,1,dark);if(!side){r(9,y+3,6,2,dark);r(10,y+1,1,2,light);r(13,y+1,1,2,light);}break;
    case 'jacket':if(!side){r(11,y,2,6,'#f2f0ea');r(10,y+2,1,1,dark);r(13,y+4,1,1,dark);}break;
    case 'overall':
      if(!side){r(9,y+2,6,5,look.bottomColor);r(8,y,1,3,look.bottomColor);r(15,y,1,3,look.bottomColor);r(11,y+3,2,1,tint(look.bottomColor,.4));}
      else r(9,y+2,6,5,look.bottomColor);
      break;
    case 'apron':if(!side){r(9,y+2,6,5,trim);r(8,y,1,2,trim);r(15,y,1,2,trim);}else r(10,y+2,5,5,trim);break;
    case 'tie':if(!side){r(11,y,2,1,'#f2f0ea');r(11,y+1,2,4,trim);}break;
    case 'dress':if(!side){r(10,y,4,1,light);}break;
    default:if(!side)r(10,y,4,1,look.skin);
  }
}
function paintHat(r,look,side,back,bob){
  const hat=look.hat;
  if(!hat||hat==='none')return;
  const y=bob;
  const parts=[];
  if(hat==='straw'){parts.push([2,5+y,20,2,'#e8c66a'],[6,0+y,12,5,'#e8c66a']);}
  else if(hat==='cap'){parts.push([5,0+y,14,5,look.topColor]);if(!back)parts.push(side?[12,4+y,9,2,shade(look.topColor,.2)]:[6,4+y,12,2,shade(look.topColor,.2)]);}
  else if(hat==='beanie'){parts.push([5,-1+y,14,6,'#e0736a'],[11,-2+y,2,1,'#f2f0ea']);}
  else if(hat==='nurse'||hat==='chef'){parts.push(hat==='chef'?[6,-3+y,12,7,'#ffffff']:[6,0+y,12,4,'#ffffff']);}
  else if(hat==='scarf'){parts.push([4,1+y,16,5,'#e0736a']);}
  else if(hat==='bow'){parts.push([14,1+y,3,3,'#ef7fa5'],[18,1+y,3,3,'#ef7fa5'],[17,2+y,1,1,'#c44f78']);}
  else if(hat==='flower'){parts.push([15,2+y,3,3,'#ffd35c']);}
  outlined(r,parts);
  if(hat==='straw'){r(6,4+y,12,1,'#c0563f');r(7,1+y,5,1,'#fbe39d');}
  if(hat==='beanie'){r(5,3+y,14,2,'#f2a49b');}
  if(hat==='nurse'&&!back){r(11,1+y,2,2,'#e0736a');r(10,2+y,4,1,'#e0736a');r(11,1+y,2,3,'#e0736a');}
  if(hat==='chef'){r(6,2+y,12,2,'#e8e6e0');}
  if(hat==='scarf'){r(5,2+y,14,1,'#f2a49b');r(8,3+y,2,1,'#f2f0ea');r(13,3+y,2,1,'#f2f0ea');}
  if(hat==='flower'){r(16,3+y,1,1,'#e07a3a');}
}
function drawChibi(ctx,look,x,y,width,height,direction='down',frame=0){
  let poses=chibiFrames.get(look);
  if(!poses){poses=new Map();chibiFrames.set(look,poses);}
  const key=direction+frame;
  if(!poses.has(key))poses.set(key,makeChibiFrame(look,direction,frame));
  const scale=Math.min(width/chibiWidth,height/chibiHeight);
  const w=Math.round(chibiWidth*scale),h=Math.round(chibiHeight*scale);
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(poses.get(key),Math.round(x+(width-w)/2),Math.round(y+height-h),w,h);
  ctx.restore();
}
function personSprite(canvas,look,direction='down',frame=0){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawChibi(ctx,look,0,0,canvas.width,canvas.height,direction,frame);
}
