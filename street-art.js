/* Native-pixel drawing primitives and shared map dimensions. */
const P={ink:'#1f1a24',sky:'#2b3440',back:'#36404d',back2:'#2f3844',hill:'#466338',hill2:'#3a5530',
  walk:'#b9b2a6',walk2:'#a9a296',walkLine:'#968f83',curb:'#7d776d',road:'#3d4048',road2:'#44474f',lane:'#e8d4bc',
  dirt:'#b38c6c',dirt2:'#a07a5c',grass:'#5b7a3f',grass2:'#6c8a4a',grass3:'#4f6c36',sand:'#d9c296',sea:'#366274',sea2:'#6ea1ad',
  brick:'#8c4744',brick2:'#764036',mortar:'#5e302c',cream:'#e8d4bc',cream2:'#d1bfa5',teal:'#366274',teal2:'#6ea1ad',
  white:'#e8e6df',white2:'#c9c6bd',wood:'#764d36',wood2:'#b38c6c',wood3:'#5a3a28',roof:'#a03d44',roof2:'#c77f6c',
  glass:'#6ea1ad',glass2:'#bfdee1',glassDark:'#162935',green:'#466338',green2:'#899b68',green3:'#172c1a',leaf:'#5b7a3f',
  gold:'#d58c38',gold2:'#fbd8a5',red:'#a12f2f',pink:'#c45a7a',pink2:'#edc4af',purple:'#3b2f55',purple2:'#7241a0',
  blue:'#0e5caf',blue2:'#86acff',neon:'#f48e74',neon2:'#62c689',flat:'#5b5f68',flat2:'#6c707a',stone:'#9b9ea5',stone2:'#7a7d85'};
const STREET={H:270,GROUND:122,WALK_TOP:122,WALK_BOT:160,ROAD_TOP:164,ROAD_BOT:216,LANE:189};

/* ---------- Bút vẽ cơ bản ---------- */
function newCanvas(w,h){const k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');c.imageSmoothingEnabled=false;return [k,c];}
function R(c,x,y,w,h,col){if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function boxed(c,x,y,w,h,col){R(c,x,y,w,h,P.ink);R(c,x+1,y+1,w-2,h-2,col);}
function tone(hex,amt){const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt)));return '#'+((f(n>>16)<<16)|(f((n>>8)&255)<<8)|f(n&255)).toString(16).padStart(6,'0');}
function blob(c,cx,cy,r,col){for(let dy=-r;dy<=r;dy++){const half=Math.round(Math.sqrt(r*r-dy*dy));R(c,cx-half,cy+dy,half*2,1,col);}}

/* Chữ 3x5 cho biển hiệu (chỉ chữ in hoa không dấu và số). */
const F3={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',' ':'000000000000000','-':'000000111000000','!':'010010010000010','+':'000010111010000','.':'000000000000010','&':'010101010101011'};
const textWidth3=s=>s.length*4-1;
function text3(c,s,x,y,color){c.fillStyle=color;[...s.toUpperCase()].forEach((ch,i)=>{const g=F3[ch]||F3[' '];for(let k=0;k<15;k++)if(g[k]==='1')c.fillRect(x+i*4+k%3,y+Math.floor(k/3),1,1);});}
function signBoard(c,txt,cx,y,bg,fg){const w=textWidth3(txt)+8;const x=Math.round(cx-w/2);boxed(c,x,y,w,11,bg);R(c,x+1,y+1,w-2,1,tone(bg,.18));text3(c,txt,x+4,y+3,fg);return w;}
const ROOM={W:240,H:170,WALL:44};
