/* ĐỒ HỌA DÙNG ẢNH PNG THẬT (High-Detail Pixel Art Assets)
   - Tự động nạp 'assets/map.png' làm nền bản đồ Isometric phân tầng
   - Tự động nạp 'assets/characters.png', tự xóa nền trắng thành trong suốt và cắt lưới 4x7 nhân vật */

const courtyardWidth = 640;
const courtyardHeight = 360;
const pavementY = 260;

/* Các điểm tương tác trên bản đồ */
const courtDoors = [
  { id: 'home', x: 145, y: 152, left: 85, right: 205, top: 45, bottom: 148 },
  { id: 'farm', x: 135, y: 235, left: 75, right: 195, top: 185, bottom: 255 },
  { id: 'bakery', x: 345, y: 215, left: 310, right: 380, top: 140, bottom: 215 },
  { id: 'cafe', x: 405, y: 190, left: 375, right: 440, top: 120, bottom: 190 },
  { id: 'square', x: 365, y: 295, left: 330, right: 405, top: 260, bottom: 315 },
  { id: 'books', x: 495, y: 210, left: 460, right: 530, top: 140, bottom: 210 },
  { id: 'courtyard-stop', x: 560, y: 285, left: 510, right: 620, top: 250, bottom: 315 }
];

/* Vùng vật cản cơ bản để nhân vật đi vòng quanh nhà và đài phun nước */
const courtSolids = [
  [85, 55, 200, 142],      // Nhà gỗ nông trại
  [310, 135, 440, 198],    // Tiệm Bakery & Cafe
  [460, 145, 580, 225],    // Bookstore & Post Office
  [405, 245, 460, 285]     // Đài phun nước trung tâm
];

function courtWalkable(x, y) {
  return x >= 18 && x <= courtyardWidth - 18 && y >= 75 && y <= 345 &&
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

/* ---------- BỘ NẠP ẢNH PNG THẬT & TỰ ĐỘNG XÓA NỀN TRẮNG ---------- */
const SpriteAssets = {
  mapImg: null,
  mapReady: false,
  charSheet: null, // Canvas đã xóa nền trắng
  charReady: false,
  cols: 7,
  rows: 4
};

// Nạp ảnh bản đồ nền (assets/map.png)
(function loadMapAsset() {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    SpriteAssets.mapImg = img;
    SpriteAssets.mapReady = true;
    // Cập nhật lại canvas nền khi ảnh tải xong
    if (cachedCourtBase) {
      const c = cachedCourtBase.getContext('2d');
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, courtyardWidth, courtyardHeight);
      c.drawImage(img, 0, 0, courtyardWidth, courtyardHeight);
    }
  };
  img.src = 'assets/map.png';
})();

// Nạp ảnh sprite nhân vật (assets/characters.png) và tự động xóa nền trắng thành trong suốt
(function loadCharSheetAsset() {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const off = document.createElement('canvas');
    off.width = img.width;
    off.height = img.height;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);

    // Xóa nền trắng / xám cực nhạt (R>238, G>238, B>238) thành alpha = 0
    try {
      const imgData = octx.getImageData(0, 0, off.width, off.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238) {
          d[i + 3] = 0;
        }
      }
      octx.putImageData(imgData, 0, 0);
    } catch (e) {
      console.warn('Chạy qua HTTP server để kích hoạt tự động xóa nền pixel:', e);
    }

    SpriteAssets.charSheet = off;
    SpriteAssets.charReady = true;
  };
  img.src = 'assets/characters.png';
})();

// Ánh xạ từng nhân vật sang vị trí (cột, hàng) trên tấm sprite sheet 7 cột x 4 hàng
const charSlotMap = {
  player: [0, 0],     // Nông dân đội mũ rơm (Hàng 1, Cột 1)
  farmer: [1, 0],     // Cô bé cầm bình tưới (Hàng 1, Cột 2)
  baker: [2, 0],      // Thợ làm bánh (Hàng 1, Cột 3)
  mail: [3, 0],       // Người đưa thư (Hàng 1, Cột 4)
  librarian: [4, 0],  // Thủ thư đeo kính (Hàng 1, Cột 5)
  barista: [5, 0],    // Chủ quán cà phê (Hàng 1, Cột 6)
  grandma: [6, 0],    // Bà ngoại tóc bạc (Hàng 1, Cột 7)
  rancher: [4, 1],    // Bác chủ trại mũ rộng vành (Hàng 2, Cột 5)
  vendor: [6, 1],     // Cô bán hoa quả (Hàng 2, Cột 7)
  neighbor: [1, 1]    // Cô bé nơ hồng (Hàng 2, Cột 2)
};

function getSlotFromLook(look) {
  if (!look) return [0, 0];
  if (look.spriteSlot) return look.spriteSlot;
  // Tự chọn nhân vật phù hợp theo kiểu tóc / kính / mũ của người chơi
  if (look.hairStyle === 'twintail') return [1, 1];
  if (look.hairStyle === 'bun') return [6, 0];
  if (look.glasses) return [4, 0];
  if (look.hat && look.hat !== 'none') return [0, 0];
  if (look.hairStyle === 'long') return [0, 3];
  return [0, 1];
}

let cachedCourtBase = null;

function buildCourtyard() {
  const [base, c] = newCanvas(courtyardWidth, courtyardHeight);
  const [lights] = newCanvas(courtyardWidth, courtyardHeight);
  cachedCourtBase = base;

  if (SpriteAssets.mapReady && SpriteAssets.mapImg) {
    c.drawImage(SpriteAssets.mapImg, 0, 0, courtyardWidth, courtyardHeight);
  } else {
    // Khung chờ trong lúc ảnh assets/map.png đang tải
    R(c, 0, 0, courtyardWidth, courtyardHeight, '#88d459');
    text3(c, 'DANG TAI ANH BAN DO (ASSETS/MAP.PNG)...', 210, 175, '#2b1a10');
  }

  return { base, lights, doors: courtDoors };
}

/* Vẽ nhân vật từ ảnh PNG thật (có hiệu ứng nhún bước đi và lật trái/phải) */
function courtyardPerson(c, look, x, y, dir, frame) {
  const bob = frame % 2;
  const [col, row] = getSlotFromLook(look);

  c.save();
  c.translate(Math.round(x), Math.round(y));

  // Bóng đổ mềm dưới chân nhân vật
  R(c, -7, -2, 14, 3, 'rgba(38, 23, 16, 0.28)');

  if (dir === 'left') c.scale(-1, 1);

  if (SpriteAssets.charReady && SpriteAssets.charSheet) {
    const sheet = SpriteAssets.charSheet;
    const cellW = sheet.width / SpriteAssets.cols;
    const cellH = sheet.height / SpriteAssets.rows;
    // Cắt gọn vùng nhân vật trong ô lưới để loại bỏ khoảng trống thừa trên/dưới
    const sx = col * cellW + cellW * 0.12;
    const sy = row * cellH + cellH * 0.14;
    const sw = cellW * 0.76;
    const sh = cellH * 0.76;

    const drawW = 24;
    const drawH = 30;
    c.drawImage(sheet, sx, sy, sw, sh, -drawW / 2, -drawH + 1 - bob, drawW, drawH);
  } else {
    // Fallback nhỏ gọn nếu chưa đặt file assets/characters.png
    R(c, -5, -18 - bob, 10, 18, '#4f86c6');
    R(c, -4, -16 - bob, 8, 6, '#fbd8ba');
  }

  c.restore();
}

function courtyardPortrait(canvas, look, direction = 'down') {
  const [sprite, pixels] = newCanvas(28, 34);
  courtyardPerson(pixels, look, 14, 32, direction, 0);
  const c = canvas.getContext('2d');
  const scale = Math.max(1, Math.floor(Math.min(canvas.width / 28, canvas.height / 34)));
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.imageSmoothingEnabled = false;
  c.drawImage(sprite, Math.floor((canvas.width - 28 * scale) / 2), Math.floor((canvas.height - 34 * scale) / 2), 28 * scale, 34 * scale);
}
