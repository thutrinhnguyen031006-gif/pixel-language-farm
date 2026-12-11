/* Shared 24 × 30 pixel sprites for the village, portraits and co-op. */
const chibiWidth=24,chibiHeight=30;
const chibiInk='#19161b';
const chibiFrames=new WeakMap();

function chibiLook(name,skin,hair,shine,shirt,pants,details={}){
  return {name,skin,hair,shine,shirt,pants,trim:'#f7dfaa',cut:'short',...details};
}

const avatarStyles={
  mam:chibiLook('Mầm','#f2bf88','#573723','#8c5938','#80aa68','#4c7091',{hat:'straw',outfit:'bib'}),
  mi:chibiLook('Mi','#f4bd96','#783c51','#ae6570','#d79399','#62485c',{cut:'bob',outfit:'jacket',trim:'#fff0d8'}),
  binh:chibiLook('Bình','#c98555','#2e2929','#654740','#7c9fbd','#415a70',{glasses:true,outfit:'jacket',trim:'#ccebed'}),
  an:chibiLook('An','#e8ac78','#684329','#ad7646','#d6a650','#6d5674',{cut:'swept',outfit:'stripes'}),
  lan:chibiLook('Lan','#d69b74','#3e2d38','#785268','#b682b7','#4f4771',{cut:'long',hat:'bow',outfit:'skirt',trim:'#f8bacd'}),
  khoi:chibiLook('Khôi','#a66a4b','#242631','#53536b','#6c9eaa','#414763',{cut:'tuft',outfit:'hoodie',trim:'#e4eac1'})
};
const residentLooks={
  grandma:chibiLook('Bà Mận','#ebbb8f','#a6a3a1','#ede1cd','#9d7da7','#65516b',{cut:'bun',outfit:'apron',trim:'#c8d3a3'}),
  vendor:chibiLook('Chị Nhi','#d79764','#372a2a','#6d4b3c','#bb6879','#674851',{cut:'bob',hat:'scarf',outfit:'apron',trim:'#f4c889'}),
  keeper:chibiLook('Anh Tín','#dba273','#332b2d','#6b5045','#6c9690','#485d67',{hat:'cap',outfit:'bib',trim:'#e0bd79'}),
  driver:chibiLook('Chú Lâm','#c4875d','#483635','#785543','#99776d','#60556b',{hat:'cap',outfit:'jacket',trim:'#e0bb67',beard:true}),
  nurse:chibiLook('Y tá Vy','#e4a37f','#613f39','#925d4b','#a2ceae','#5f8882',{cut:'long',hat:'nurse',outfit:'jacket',trim:'#f8eed0'}),
  teacher:chibiLook('Cô Hà','#e8b18b','#2f3039','#656174','#7783ad','#5d557d',{cut:'bob',glasses:true,outfit:'skirt',trim:'#e5bc83'}),
  rancher:chibiLook('Chị Thảo','#c9865d','#8a4c33','#ba7650','#7b9d74','#526d6d',{cut:'long',hat:'straw',outfit:'bib',trim:'#f0ca81'}),
  student:chibiLook('Bé Bắp','#f3c18d','#29242b','#64504c','#e3dbaf','#566c8d',{cut:'tuft',outfit:'tie',trim:'#dc7874'}),
  fruit:chibiLook('Cô Lựu','#d99d68','#5f323f','#9a5f53','#bd735d','#635176',{cut:'bun',outfit:'apron',trim:'#efae78'}),
  baker:chibiLook('Chú Phúc','#c58c65','#695043','#a77e59','#ddd6a0','#788161',{hat:'chef',outfit:'apron',trim:'#bf9873',beard:true}),
  neighbor:chibiLook('Chị Sen','#e4ad7a','#70422d','#a4714d','#d49e61','#79586e',{cut:'long',outfit:'skirt',trim:'#d9d28f'}),
  mail:chibiLook('Bạn An','#c0825c','#393340','#67546d','#79a8be','#425c7e',{hat:'cap',outfit:'jacket',trim:'#d6bc81'}),
  trader:chibiLook('Anh Duy','#ac704f','#2d2928','#795746','#a99267','#5b6854',{cut:'swept',outfit:'stripes',trim:'#c3c99d'}),
  guest:chibiLook('Bạn Mai','#f0b994','#704354','#a06b7a','#d897a1','#674d6b',{cut:'bob',hat:'bow',outfit:'hoodie',trim:'#ece2a5'}),
  bookish:chibiLook('Bạn Yến','#e2aa79','#46374b','#79637d','#8c9eb9','#514d6d',{cut:'bun',glasses:true,outfit:'jacket',trim:'#d5c791'})
};
const characterIcons={
  player:avatarStyles.mam,grandma:residentLooks.grandma,seller:residentLooks.vendor,
  keeper:residentLooks.keeper,driver:residentLooks.driver,rancher:residentLooks.rancher
};

function makeChibiFrame(look,direction,frame){
  const stamp=document.createElement('canvas');
  stamp.width=chibiWidth;stamp.height=chibiHeight;
  const {ctx,box:r}=pixelPainter(stamp);
  const side=direction==='left'||direction==='right';
  const back=direction==='up';
  if(direction==='left'){ctx.translate(chibiWidth,0);ctx.scale(-1,1);}
  const stride=frame===1?1:frame===3?-1:0;
  const y=stride?0:1;
  const shadow=artMix(look.skin,'#7f4744',.40);
  const skinLight=artMix(look.skin,'#fff0bb',.38);
  const clothShadow=artMix(look.shirt,chibiInk,.26);
  const hairShade=artMix(look.hair,chibiInk,.55);
  const pantsLight=artMix(look.pants,'#c8b3a3',.25);
  const ink=chibiInk;
  r(6,29,12,1,'#32322938');
  if(look.cut==='long'){
    r(3,10+y,18,11,ink);
    r(4,11+y,16,10,look.hair);
    r(4,18+y,3,3,hairShade);r(17,18+y,3,3,hairShade);
  }
  for(const [x,step] of [[8,stride],[13,-stride]]){
    const toe=25+step;
    r(x,toe,4,4,ink);r(x+1,toe,2,2,look.pants);
    r(x+1,toe,1,2,pantsLight);
    r(x,toe+2,4,1,ink);r(x+1,toe+2,2,1,look.shirt);
  }
  const arm=19+y;
  r(7,17+y,10,9,ink);r(5,arm,14,5,ink);
  r(8,18+y,8,7,look.shirt);r(8,22+y,1,3,clothShadow);r(14,19+y,2,6,clothShadow);
  r(6,arm+1,2,2,clothShadow);r(16,arm+1,2,2,look.shirt);
  r(6,arm+3,2,1,look.skin);r(16,arm+3,2,1,shadow);
  r(8,25+y,8,1,look.pants);
  if(back){
    r(9,19+y,6,5,clothShadow);r(10,19+y,4,4,look.trim);r(10,23+y,4,1,look.pants);
  }else{
    paintChibiOutfit(r,look,y,clothShadow);
  }

  const cx=side?1:0;
  if(look.cut==='bun'){
    r(9+cx,0+y,6,4,ink);r(10+cx,1+y,4,3,look.hair);r(11+cx,1+y,3,1,look.shine);
  }
  if(look.cut==='tuft'||look.cut==='swept'){
    r(6+cx,1+y,8,4,ink);r(7+cx,2+y,6,3,look.hair);
  }
  r(7+cx,2+y,10,16,ink);r(5+cx,3+y,14,14,ink);
  r(4+cx,5+y,16,11,ink);r(3+cx,8+y,18,6,ink);
  r(6+cx,15+y,12,2,ink);
  r(8+cx,3+y,8,1,look.hair);r(6+cx,4+y,12,12,look.hair);
  r(5+cx,6+y,14,9,look.hair);
  r(5+cx,11+y,2,4,hairShade);r(17+cx,11+y,2,4,hairShade);
  r(7+cx,5+y,5,1,look.shine);r(8+cx,4+y,5,1,look.shine);
  r(13+cx,6+y,2,1,look.shine);r(16+cx,5+y,1,1,look.shine);
  r(6+cx,7+y,1,1,look.shine);
  if(back){
    r(7,15+y,10,2,look.hair);r(8,16+y,8,1,hairShade);
    r(7,9+y,2,4,hairShade);r(10,12+y,1,2,hairShade);r(15,8+y,3,1,look.shine);
  }else{
    r(7+cx,10+y,10,6,shadow);r(8+cx,9+y,8,8,look.skin);
    r(7+cx,11+y,10,4,look.skin);r(8+cx,11+y,8,2,skinLight);
    r(4+cx,11+y,2,2,shadow);r(18+cx,11+y,2,2,look.skin);
    r(5+cx,11+y,1,1,skinLight);r(18+cx,12+y,1,1,shadow);
    if(look.cut==='bob'){
      r(5+cx,9+y,3,7,look.hair);r(16+cx,9+y,3,7,look.hair);r(7+cx,9+y,10,1,look.hair);
    }else{
      r(7+cx,9+y,3,2,look.hair);r(11+cx,9+y,2,1,look.hair);r(16+cx,9+y,2,2,look.hair);
      if(look.cut==='swept'){r(9+cx,8+y,6,1,look.shine);r(9+cx,10+y,2,1,look.hair);}
    }
    const eyes=side?[10,16]:[9,14];
    for(const x of eyes)r(x,12+y,1,2,ink);
    if(look.glasses){
      for(const x of eyes){
        r(x-1,11+y,3,1,ink);r(x-1,14+y,3,1,ink);
        r(x-2,12+y,1,2,ink);r(x+2,12+y,1,2,ink);
      }
      r(eyes[0]+2,12+y,eyes[1]-eyes[0]-3,1,ink);
    }
    r(8+cx,14+y,1,1,shadow);r(16+cx,14+y,1,1,shadow);
    r(11+cx,15+y,2,1,'#af6454');
    if(look.beard){r(9+cx,15+y,6,1,look.hair);r(10+cx,16+y,4,1,look.hair);}
  }
  paintChibiHat(r,look,x=>x+cx,y,back);
  return stamp;
}
function paintChibiOutfit(r,look,y,shade){
  const top=18+y;
  const trim=look.trim;
  switch(look.outfit){
    case 'bib':
    case 'apron':
      r(9,top,1,5,trim);r(14,top,1,5,trim);
      r(9,top+3,6,4,trim);r(10,top+4,3,1,shade);
      r(10,top+6,4,1,look.pants);break;
    case 'jacket':
      r(10,top,4,2,trim);r(11,top+2,2,5,trim);
      r(13,top+2,1,5,shade);r(9,top+4,1,2,trim);break;
    case 'skirt':
      r(10,top,4,1,trim);r(11,top+1,2,2,trim);
      r(8,top+4,8,3,look.pants);r(9,top+5,2,1,trim);r(12,top+6,3,1,shade);break;
    case 'tie':
      r(10,top,4,1,trim);r(11,top+1,2,2,trim);r(12,top+3,1,2,trim);
      r(9,top+5,6,1,shade);break;
    case 'stripes':
      r(9,top+2,6,1,trim);r(9,top+4,6,1,shade);r(9,top+6,6,1,trim);break;
    default:
      r(10,top+1,4,1,trim);r(10,top+2,1,2,trim);r(13,top+2,1,2,trim);
      r(9,top+5,6,2,shade);
  }
}
function paintChibiHat(r,look,x,y,back){
  const ink=chibiInk;
  if(look.hat==='straw'){
    r(x(7),1+y,10,2,ink);r(x(6),2+y,12,3,ink);r(x(3),5+y,18,3,ink);
    r(x(8),2+y,8,1,'#eaca78');r(x(7),3+y,10,2,'#d3a957');
    r(x(7),4+y,10,1,'#86534d');r(x(4),5+y,16,2,'#e7bf6d');
    r(x(6),5+y,5,1,'#ffe2a1');
  }else if(look.hat==='cap'){
    r(x(7),2+y,10,1,ink);r(x(5),3+y,14,5,ink);
    r(x(6),4+y,12,3,look.shirt);r(x(8),4+y,7,1,look.trim);
    r(x(7),6+y,11,1,look.pants);
    if(!back){r(x(12),7+y,8,2,ink);r(x(13),7+y,6,1,look.shirt);}
  }else if(look.hat==='bow'){
    r(x(15),2+y,4,4,ink);r(x(19),1+y,3,5,ink);
    r(x(16),3+y,2,2,'#eb9fae');r(x(19),2+y,2,3,'#d77593');r(x(18),3+y,2,2,'#f6c2b2');
  }else if(look.hat==='nurse'||look.hat==='chef'){
    r(x(7),1+y,10,1,ink);r(x(6),2+y,12,5,ink);
    r(x(7),2+y,10,4,'#fff1d4');r(x(7),5+y,10,1,'#bcd2c3');
    if(look.hat==='nurse'&&!back){r(x(11),2+y,1,3,'#75aa8a');r(x(10),3+y,3,1,'#75aa8a');}
    if(look.hat==='chef'){r(x(8),2+y,1,2,'#d7c9ae');r(x(15),2+y,1,2,'#d7c9ae');}
  }else if(look.hat==='scarf'){
    r(x(5),5+y,14,3,ink);r(x(6),5+y,12,2,'#ce7788');
    r(x(8),5+y,2,1,'#f0a5a0');r(x(12),5+y,2,1,'#f0a5a0');
  }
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
