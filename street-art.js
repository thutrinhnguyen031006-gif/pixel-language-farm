/* Native-pixel drawing primitives and shared map dimensions - Concept Warm Palette */
const P={ink:'#3d2616',sky:'#8ecae6',back:'#6ea8c9',back2:'#5c95b8',hill:'#68b856',hill2:'#539e43',
  walk:'#e8d5b5',walk2:'#d6c09c',walkLine:'#b8a07c',curb:'#8c7965',road:'#595452',road2:'#66615f',lane:'#fffcf5',
  dirt:'#c48141',dirt2:'#a86c36',grass:'#7ec45a',grass2:'#a6e079',grass3:'#5fa343',sand:'#f5d284',sea:'#65b8d9',sea2:'#96dcf0',
  brick:'#d96448',brick2:'#b0443f',mortar:'#7d491e',cream:'#fcf2dc',cream2:'#e8d5b5',teal:'#5db899',teal2:'#9ee0be',
  white:'#fffcf5',white2:'#e6e1d8',wood:'#c48141',wood2:'#e8b074',wood3:'#7d491e',roof:'#d96448',roof2:'#e89b3c',
  glass:'#65b8d9',glass2:'#e8fbff',glassDark:'#2b4870',green:'#68b856',green2:'#a6e079',green3:'#45873e',leaf:'#68b856',
  gold:'#f5c84c',gold2:'#ffe9a8',red:'#e0645a',pink:'#f5a8c6',pink2:'#ffd9e8',purple:'#8c75ab',purple2:'#b8a2d4',
  blue:'#4a75ab',blue2:'#659fd9',neon:'#f5c84c',neon2:'#68b856',flat:'#8c857f',flat2:'#a69f95',stone:'#c2bbb0',stone2:'#8f887e'};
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
