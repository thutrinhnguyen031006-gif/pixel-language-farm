/* ĐỒ HỌA PIXEL ART TẢI TRỰC TIẾP QUA CDN (Không cần lưu/upload ảnh thủ công)
   - Sử dụng spritesheet RPG Town & Characters chuẩn pixel art từ GitHub/jsDelivr CDN
   - Tự động cắt frame nhân vật 4 hướng, tự dựng bản đồ cỏ/đường lát đá/nhà cửa/cây cối */

const courtyardWidth = 640;
const courtyardHeight = 360;
const pavementY = 250;

/* Các điểm tương tác trên bản đồ */
const courtDoors = [
  { id: 'home', x: 145, y: 152, left: 85, right: 205, top: 45, bottom: 148 },
  { id: 'farm', x: 135, y: 235, left: 75, right: 195, top: 185, bottom: 255 },
  { id: 'bakery', x: 345, y: 180, left: 310, right: 385, top: 95, bottom: 175 },
  { id: 'cafe', x: 420, y: 180, left: 390, right: 465, top: 95, bottom: 175 },
  { id: 'square', x: 410, y: 255, left: 375, right: 445, top: 220, bottom: 275 },
  { id: 'books', x: 525, y: 185, left: 485, right: 575, top: 100, bottom: 180 },
  { id: 'courtyard-stop', x: 550, y: 290, left: 500, right: 610, top: 260, bottom: 320 }
];

const courtSolids = [
  [85, 45, 205, 138],
  [310, 95, 465, 168],
  [485, 100, 575, 172],
  [445, 195, 492, 232]
];

function courtWalkable(x, y) {
  return x >= 16 && x <= courtyardWidth - 16 && y >= 85 && y <= 325 &&
    !courtSolids.some(([l, t, r, b]) => x > l - 4 && x < r + 4 && y > t - 2 && y < b + 2);
}

function courtRoute(from, goal) {
  const unit = 6, cols = Math.floor(courtyardWidth / unit) + 1, rows = Math.ceil(courtyardHeight / unit);
  const nearest = ({ x, y }) => {
    let best = -1, distance = Infinity;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const d = (i * unit - x) ** 2 + (j * unit - y) ** 2;
      if (d < distance && courtWalkable(i * unit, j * unit)) { best = j * cols + i; distance = d; }
    }
    return best;
  };
  const a = nearest(from), b = nearest(goal), parents = new Int16Array(cols * rows).fill(-1);
  if (a === -1 || b === -1) return [];
  const queue = [a]; parents[a] = a;
  for (let index = 0; index < queue.length && parents[b] === -1; index++) {
    const k = queue[index], x = k % cols, y = Math.floor(k / cols);
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, next = ny * cols + nx;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows || parents[next] !== -1 || !courtWalkable(nx * unit, ny * unit)) continue;
      parents[next] = k; queue.push(next);
    }
  }
  if (parents[b] === -1) return [];
  const path = [];
  for (let k = b; k !== a; k = parents[k]) path.push({ x: k % cols * unit, y: Math.floor(k / cols) * unit });
  path.push({ x: a % cols * unit, y: Math.floor(a / cols) * unit });
  path.reverse();
  if (courtWalkable(goal.x, goal.y)) path.push({ x: goal.x, y: goal.y });
  return path;
}

/* ==================== NẠP BỘ TÀI NGUYÊN PIXEL ART TỪ CDN ==================== */
const CDN_ASSETS = {
  // Bộ spritesheet pixel art mã nguồn mở (CC0 / MIT) trên jsDelivr CDN
  townTiles: {
    url: 'https://cdn.jsdelivr.net/gh/silveira/openpixels@master/open_tileset.png',
    img: null,
    ready: false
  },
  characters: {
    url: 'https://cdn.jsdelivr.net/gh/silveira/openpixels@master/characters.png',
    img: null,
    ready: false
  }
};

let cachedCourtyard = null;

function initCdnSprites() {
  Object.values(CDN_ASSETS).forEach(asset => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      asset.img = img;
      asset.ready = true;
      // Tự động vẽ lại bản đồ ngay khi tileset từ CDN tải xong
      if (cachedCourtyard) renderCourtyardLayers(cachedCourtyard.base, cachedCourtyard.lights);
    };
    img.src = asset.url;
  });
}
initCdnSprites();

/* ==================== VẼ BẢN ĐỒ TỪ TILESET CDN ==================== */
function renderCourtyardLayers(baseCanvas, lightCanvas) {
  const c = baseCanvas.getContext('2d');
  const lc = lightCanvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  lc.imageSmoothingEnabled = false;

  const tilesReady = CDN_ASSETS.townTiles.ready && CDN_ASSETS.townTiles.img;
  const sheet = CDN_ASSETS.townTiles.img;

  // Hàm trích xuất ô tile 16x16 từ spritesheet CDN
  const drawTile = (sx, sy, dx, dy, w = 16, h = 16) => {
    if (tilesReady) {
      c.drawImage(sheet, sx * 16, sy * 16, w, h, dx, dy, w, h);
    }
  };

  // 1. Bầu trời & Đồi xa phía trên
  R(c, 0, 0, courtyardWidth, 40, '#8ecae6');
  for (let hx = -16; hx < courtyardWidth + 32; hx += 64) {
    blob(c, hx, 42, 36, '#68b856');
    blob(c, hx + 18, 40, 28, '#88d459');
  }

  // 2. Lát nền cỏ pixel art toàn sân (dùng tile cỏ từ CDN hoặc màu chuẩn)
  R(c, 0, 40, courtyardWidth, courtyardHeight - 40, '#7ec45a');
  if (tilesReady) {
    for (let y = 40; y < courtyardHeight; y += 16) {
      for (let x = 0; x < courtyardWidth; x += 16) {
        // Ô (0,0) và (1,0) là các biến thể cỏ sáng tự nhiên trong open_tileset
        const variant = ((x / 16 + y / 16) % 3 === 0) ? 1 : 0;
        drawTile(variant, 0, x, y);
      }
    }
  }

  // 3. Quảng trường lát đá cuội bên phải (x: 300 -> 640)
  R(c, 300, 145, 340, 165, '#dcd4c8');
  if (tilesReady) {
    for (let y = 144; y < 304; y += 16) {
      for (let x = 304; x < courtyardWidth; x += 16) {
        drawTile(2, 1, x, y); // Tile đá lát quảng trường
      }
    }
  } else {
    for (let r = 145; r < 310; r += 8) {
      R(c, 300, r, 340, 1, '#b5aca0');
      for (let col = 300 + ((r / 8) % 2) * 8; col < 640; col += 16) R(c, col, r, 1, 8, '#b5aca0');
    }
  }

  // 4. Con đường đất vàng nối Nông Trại với Quảng Trường
  surface(c, [[60, 295], [120, 145], [168, 145], [112, 295]], '#e8c384');
  surface(c, [[115, 232], [308, 215], [308, 248], [105, 265]], '#e8c384');

  // 5. Đường nhựa góc phải dưới
  R(c, 350, 304, 290, 56, '#5c5754');
  for (let rx = 365; rx < 635; rx += 32) R(c, rx, 330, 16, 2, '#fffdf9');

  // 6. Các cụm công trình, cây cối và vật thể từ Tileset CDN
  if (tilesReady) {
    // Dãy cây xanh & bụi hoa viền quanh
    for (const [tx, ty] of [[44, 52], [220, 58], [285, 135], [275, 265], [600, 56]]) {
      drawTile(0, 6, tx, ty, 32, 48); // Cây tán rộng 32x48px từ spritesheet
    }
    // Ngôi nhà gỗ nông trại bên trái
    drawTile(4, 4, 96, 68, 64, 64);
    // Dãy cửa hàng Bakery, Cafe, Library bên phải
    drawTile(8, 4, 320, 88, 64, 64);
    drawTile(8, 4, 396, 88, 64, 64);
    drawTile(4, 4, 495, 92, 64, 64);
    // Giếng nước & Hàng rào gỗ
    drawTile(2, 6, 32, 172, 32, 32);
    for (let fx = 80; fx < 256; fx += 16) drawTile(3, 3, fx, 264, 16, 16);
  } else {
    // Dự phòng nhẹ nếu CDN chưa phản hồi
    R(c, 96, 72, 96, 64, '#d48d46'); R(c, 92, 56, 104, 18, '#e06348');
    R(c, 320, 96, 140, 68, '#fff5de'); R(c, 316, 80, 148, 18, '#e06348');
    R(c, 495, 100, 80, 68, '#c48141'); R(c, 491, 84, 88, 18, '#4f86c6');
  }

  // Luống rau củ (Cà rốt, Cà chua, Bắp cải) & Đài phun nước
  R(c, 95, 185, 44, 18, '#8f5222');
  for (let k = 0; k < 5; k++) { R(c, 100 + k * 8, 187, 3, 4, '#58a646'); R(c, 100 + k * 8, 191, 3, 6, '#f28530'); }
  R(c, 148, 185, 44, 18, '#8f5222');
  for (let k = 0; k < 4; k++) { R(c, 154 + k * 9, 187, 2, 12, '#45873e'); R(c, 152 + k * 9, 189, 3, 3, '#e8483c'); }

  // Đài phun nước tròn trung tâm quảng trường
  blob(c, 468, 212, 20, '#2b1a10');
  blob(c, 468, 212, 18, '#e6dfd3');
  blob(c, 468, 212, 14, '#63c5ea');
  R(c, 466, 196, 4, 16, '#fffdf9');

  // Biển hiệu trên các cửa hàng
  R(c, 330, 124, 44, 10, '#8f5222'); text3(c, 'BAKERY', 339, 126, '#fffdf9');
  R(c, 408, 124, 40, 10, '#3c6e47'); text3(c, 'CAFE', 420, 126, '#fffdf9');
  R(c, 512, 128, 46, 10, '#fff5de'); text3(c, 'LIBRARY', 520, 130, '#2b1a10');

  // Ánh sáng đèn đường ban đêm
  for (const [lx, ly] of [[342, 228], [412, 275], [534, 232]]) {
    R(c, lx, ly - 22, 2, 22, '#2b1a10');
    R(c, lx - 2, ly - 27, 6, 6, '#ffe68f');
    blob(lc, lx + 1, ly - 24, 12, '#ffe68f44');
  }
}

function buildCourtyard() {
  const [base, ] = newCanvas(courtyardWidth, courtyardHeight);
  const [lights, ] = newCanvas(courtyardWidth, courtyardHeight);
  cachedCourtyard = { base, lights };
  renderCourtyardLayers(base, lights);
  return { base, lights, doors: courtDoors };
}

/* ==================== VẼ NHÂN VẬT TỪ SPRITESHEET CDN ==================== */
const DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };

function getCharIndex(look) {
  if (!look) return 0;
  if (typeof look.spriteIndex === 'number') return look.spriteIndex % 8;
  if (look.hairStyle === 'twintail') return 1;
  if (look.hairStyle === 'bun') return 2;
  if (look.glasses) return 3;
  if (look.hat && look.hat !== 'none') return 4;
  return 0;
}

function courtyardPerson(c, look, x, y, dir, frame) {
  const px = Math.round(x);
  const py = Math.round(y);
  const bob = frame % 2;

  c.save();
  // Bóng đổ mềm dưới chân
  R(c, px - 6, py - 2, 12, 3, 'rgba(38, 23, 16, 0.28)');

  if (CDN_ASSETS.characters.ready && CDN_ASSETS.characters.img) {
    const sheet = CDN_ASSETS.characters.img;
    // Spritesheet openpixels/characters.png có khung mỗi nhân vật 16x16 (3 frame đi bộ x 4 hướng)
    const charIdx = getCharIndex(look);
    const blockCol = charIdx % 4;
    const blockRow = Math.floor(charIdx / 4);

    const animCol = frame === 0 ? 1 : (frame % 2 === 1 ? 0 : 2);
    const dirRow = DIR_ROW[dir] ?? 0;

    const sx = (blockCol * 3 + animCol) * 16;
    const sy = (blockRow * 4 + dirRow) * 16;

    // Phóng tỉ lệ 1.5x (24x24px) sắc nét không làm mờ pixel
    c.drawImage(sheet, sx, sy, 16, 16, px - 12, py - 23, 24, 24);
  } else {
    // Fallback chibi viền đen gọn gàng trong lúc CDN đang tải
    const skin = look?.skin || '#fbd8ba';
    const hair = look?.hair || '#4a3121';
    const shirt = look?.shirt || '#4f86c6';
    R(c, px - 5, py - 11 - bob, 10, 7, '#2b1a10');
    R(c, px - 4, py - 10 - bob, 8, 5, shirt);
    R(c, px - 6, py - 22 - bob, 12, 11, '#2b1a10');
    R(c, px - 5, py - 18 - bob, 10, 6, skin);
    R(c, px - 5, py - 21 - bob, 10, 4, hair);
    if (dir !== 'up') {
      R(c, px - 3, py - 16 - bob, 1, 2, '#2b1a10');
      R(c, px + 2, py - 16 - bob, 1, 2, '#2b1a10');
    }
  }

  c.restore();
}

function courtyardPortrait(canvas, look, direction = 'down') {
  const [sprite, pixels] = newCanvas(26, 28);
  courtyardPerson(pixels, look, 13, 26, direction, 0);
  const c = canvas.getContext('2d');
  const scale = Math.max(1, Math.floor(Math.min(canvas.width / 26, canvas.height / 28)));
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.imageSmoothingEnabled = false;
  c.drawImage(sprite, Math.floor((canvas.width - 26 * scale) / 2), Math.floor((canvas.height - 28 * scale) / 2), 26 * scale, 28 * scale);
}
