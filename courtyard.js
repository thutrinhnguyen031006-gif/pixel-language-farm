/* ĐẬP ĐI XÂY LẠI HOÀN TOÀN:
   - Nhân vật Chibi viền đen đậm kiểu OMORI/EarthBound (Hình 1)
   - Bản đồ mở 2.5D nối liền Nông Trại (Farm) & Quảng Trường Thị Trấn (Bakery, Cafe, Library, Fountain, Tram) (Hình 2) */

const courtyardWidth = 640;
const courtyardHeight = 360;
const pavementY = 250;

/* Các điểm tương tác trên bản đồ mới */
const courtDoors = [
  { id: 'home', x: 145, y: 152, left: 85, right: 205, top: 45, bottom: 148 },
  { id: 'farm', x: 135, y: 235, left: 75, right: 195, top: 185, bottom: 255 },
  { id: 'ranch', x: 245, y: 145, left: 215, right: 285, top: 95, bottom: 145 },
  { id: 'bakery', x: 365, y: 165, left: 330, right: 400, top: 75, bottom: 160 },
  { id: 'cafe', x: 435, y: 155, left: 402, right: 472, top: 65, bottom: 150 },
  { id: 'square', x: 410, y: 248, left: 375, right: 445, top: 215, bottom: 265 },
  { id: 'books', x: 565, y: 175, left: 530, right: 615, top: 85, bottom: 170 },
  { id: 'courtyard-stop', x: 550, y: 285, left: 500, right: 610, top: 255, bottom: 310 }
];

/* Vùng vật cản để nhân vật đi vòng qua nhà, hàng rào, đài phun nước */
const courtSolids = [
  [85, 45, 205, 138],     // Nhà gỗ nông trại lớn
  [20, 175, 68, 225],     // Giếng nước & chuồng gà bên trái
  [215, 95, 285, 135],    // Khu chuồng bò & tổ ong
  [330, 75, 400, 150],    // Tiệm Bakery
  [402, 65, 472, 142],    // Quán Cafe
  [475, 85, 530, 152],    // Quầy hoa quả mái sọc
  [532, 85, 615, 162],    // Nhà sách Library
  [445, 182, 492, 222]    // Đài phun nước trung tâm
];

function courtWalkable(x, y) {
  return x >= 0 && x <= courtyardWidth && y >= 85 && y <= 315 &&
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

/* ---------- Bút vẽ chi tiết Pixel Art sắc nét viền đen/nâu đậm ---------- */
const INK = '#241711';

function pxBox(c, x, y, w, h, fill, hi, sh) {
  R(c, x, y, w, h, INK);
  R(c, x + 1, y + 1, w - 2, h - 2, fill);
  if (hi) R(c, x + 1, y + 1, w - 2, 1, hi);
  if (sh) R(c, x + 1, y + h - 2, w - 2, 1, sh);
}

/* Cây táo & cây tán tròn rậm rạp như trong Hình 2 */
function drawAppleTree(c, x, y, hasApples = true) {
  blob(c, x + 2, y + 2, 16, '#24171128');
  R(c, x - 3, y - 16, 7, 18, INK);
  R(c, x - 2, y - 15, 5, 16, '#9c5a2b');
  R(c, x - 1, y - 15, 2, 16, '#c47b43');
  // Tán lá nhiều lớp
  for (const [dx, dy, r, col] of [
    [0, -24, 18, '#3c7a36'], [-10, -20, 13, '#3c7a36'], [10, -20, 13, '#3c7a36'],
    [0, -26, 16, '#58a646'], [-9, -22, 11, '#58a646'], [9, -22, 11, '#58a646'],
    [-3, -30, 11, '#82cc58'], [5, -28, 9, '#82cc58']
  ]) {
    if (col === '#3c7a36') blob(c, x + dx, y + dy, r + 1, INK);
    blob(c, x + dx, y + dy, r, col);
  }
  if (hasApples) {
    for (const [ax, ay] of [[-9, -21], [-2, -28], [7, -23], [2, -17], [-6, -15], [9, -16]]) {
      R(c, x + ax - 1, y + ay - 1, 5, 5, INK);
      R(c, x + ax, y + ay, 3, 3, '#e8483c');
      R(c, x + ax, y + ay, 1, 1, '#ff9e96');
    }
  }
}

/* Hàng rào gỗ nông trại */
function drawWoodFence(c, x, y, len, vertical = false) {
  if (!vertical) {
    R(c, x, y + 3, len, 3, INK); R(c, x, y + 4, len, 1, '#d99b52');
    R(c, x, y + 8, len, 3, INK); R(c, x, y + 9, len, 1, '#c48141');
    for (let dx = 0; dx < len; dx += 9) {
      pxBox(c, x + dx, y, 5, 14, '#d99b52', '#f5c482', '#9c5a2b');
    }
  } else {
    for (let dy = 0; dy < len; dy += 8) {
      pxBox(c, x, y + dy, 5, 11, '#d99b52', '#f5c482', '#9c5a2b');
    }
  }
}

/* Ngôi nhà gỗ nông trại lớn mái ngói đỏ đất nung (Góc trái trên Hình 2) */
function drawFarmhouse(c, lights) {
  const x = 88, y = 136, w = 114;
  // Bóng đổ
  R(c, x + 4, y - 4, w + 6, 12, '#24171128');
  // Thân nhà gỗ chính
  pxBox(c, x + 16, y - 54, 68, 54, '#c98749', '#e3a668', '#8f5524');
  for (let row = y - 50; row < y - 2; row += 5) R(c, x + 18, row, 64, 1, '#9e622d');
  // Tam giác hồi nhà
  surface(c, [[x + 16, y - 54], [x + 50, y - 82], [x + 84, y - 54]], '#c98749');
  // Ống khói gạch + khói trắng bay lên
  pxBox(c, x + 64, y - 88, 12, 22, '#a89f96', '#d4ccc3', '#6e6760');
  for (const [sx, sy, sr] of [[72, -93, 4], [76, -100, 5], [81, -108, 6], [86, -116, 5]]) {
    blob(c, x + sx, y + sy, sr, '#ffffffaa');
  }
  // Mái ngói đỏ đất nung có sọc ngói rõ nét
  surface(c, [[x + 12, y - 52], [x + 50, y - 85], [x + 88, y - 52], [x + 84, y - 49], [x + 50, y - 79], [x + 16, y - 49]], INK);
  surface(c, [[x + 14, y - 52], [x + 50, y - 83], [x + 86, y - 52], [x + 83, y - 50], [x + 50, y - 78], [x + 17, y - 50]], '#d95b43');
  // Nhà kho phụ bên phải mái đỏ
  pxBox(c, x + 82, y - 44, 32, 44, '#b8493b', '#d96448', '#7d2c22');
  surface(c, [[x + 80, y - 44], [x + 98, y - 62], [x + 116, y - 44]], INK);
  surface(c, [[x + 82, y - 44], [x + 98, y - 60], [x + 114, y - 44]], '#d95b43');
  // Cửa chuồng kho chữ X trắng
  pxBox(c, x + 88, y - 26, 20, 26, '#96372b', '#c44b3b');
  R(c, x + 89, y - 25, 18, 1, '#fffcf5'); R(c, x + 89, y - 2, 18, 1, '#fffcf5');
  // Hiên gỗ có mái che bên trái + cầu thang trước cửa
  pxBox(c, x, y - 34, 24, 34, '#b37239', '#d49455');
  surface(c, [[x - 2, y - 34], [x + 16, y - 48], [x + 26, y - 34]], '#d95b43');
  // Cửa chính & cửa sổ khung trắng ấm áp
  pxBox(c, x + 43, y - 28, 14, 28, '#8a4c22', '#b36b39');
  for (const [wx, wy] of [[x + 46, y - 68], [x + 26, y - 26], [x + 63, y - 26]]) {
    pxBox(c, wx, wy, 12, 12, '#65b8d9', '#e8fbff');
    R(c, wx + 5, wy + 1, 2, 10, '#fffcf5');
    R(c, wx + 1, wy + 5, 10, 2, '#fffcf5');
    R(lights, wx + 2, wy + 2, 8, 8, '#ffe699');
  }
  // Bậc thềm gỗ
  for (let s = 0; s < 3; s++) pxBox(c, x + 38 - s * 2, y + s * 3, 24 + s * 4, 4, '#d99b52', '#f5c482');
}

/* Dãy phố Thị trấn bên phải: BAKERY, CAFE, Quầy hoa quả, LIBRARY (Hình 2) */
function drawTownBuildings(c, lights) {
  // 1. Tiệm BAKERY (Tường kem gạch, mái ngói đỏ, mái hiên sọc vàng-trắng)
  const bx = 332, by = 152, bw = 66, bh = 74;
  pxBox(c, bx, by - bh, bw, bh, '#f7e6c4', '#fff8e8', '#d4bc94');
  surface(c, [[bx - 2, by - bh], [bx + bw / 2, by - bh - 20], [bx + bw + 2, by - bh]], INK);
  surface(c, [[bx, by - bh], [bx + bw / 2, by - bh - 18], [bx + bw, by - bh]], '#d95b43');
  // Cửa sổ tầng 2
  for (const wx of [bx + 10, bx + 42]) {
    pxBox(c, wx, by - 58, 14, 16, '#5c9ec4', '#d9f4ff');
    R(c, wx + 6, by - 57, 2, 14, '#fffcf5'); R(c, wx + 1, by - 50, 12, 2, '#fffcf5');
    R(lights, wx + 2, by - 56, 10, 12, '#ffe699');
  }
  // Biển hiệu BAKERY
  pxBox(c, bx + 8, by - 38, 50, 11, '#7d491e', '#a86832');
  text3(c, 'BAKERY', bx + 20, by - 35, '#fffcf5');
  // Mái hiên sọc vàng-kem
  for (let i = 0; i < 10; i++) {
    pxBox(c, bx + 3 + i * 6, by - 26, 7, 8, i % 2 ? '#f5b841' : '#fffcf5');
  }
  // Tủ kính trưng bày bánh mì vàng ruộm
  pxBox(c, bx + 6, by - 17, 34, 17, '#65b8d9', '#e8fbff');
  for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
    R(c, bx + 9 + col * 7, by - 14 + row * 6, 5, 3, '#e89b3c');
  }
  pxBox(c, bx + 44, by - 20, 15, 20, '#8f5524', '#c48141');

  // 2. Quán CAFE (Gạch đỏ ấm áp, biển hiệu xanh rêu, mái hiên sọc đỏ-trắng, bàn ghế ngoài trời)
  const cx = 402, cy = 144, cw = 68, ch = 82;
  pxBox(c, cx, cy - ch, cw, ch, '#c96f55', '#e38c72', '#944835');
  pxBox(c, cx - 2, cy - ch - 6, cw + 4, 7, '#d4ccc3', '#fffcf5', '#8c857f');
  for (const wx of [cx + 10, cx + 44]) {
    pxBox(c, wx, cy - 66, 14, 18, '#5c9ec4', '#d9f4ff');
    R(c, wx + 6, cy - 65, 2, 16, '#fffcf5');
    R(lights, wx + 2, cy - 64, 10, 14, '#ffe699');
  }
  pxBox(c, cx + 10, cy - 42, 48, 12, '#3c6e47', '#589665');
  text3(c, 'CAFE', cx + 26, cy - 39, '#fffcf5');
  for (let i = 0; i < 10; i++) {
    pxBox(c, cx + 4 + i * 6, cy - 29, 7, 8, i % 2 ? '#d95b43' : '#fffcf5');
  }
  pxBox(c, cx + 10, cy - 20, 28, 20, '#4f85a6', '#bfe8ff');
  pxBox(c, cx + 42, cy - 20, 16, 20, '#7d491e', '#b37239');
  // Bàn tròn & ghế cafe ngoài trời
  for (const tx of [cx + 14, cx + 48]) {
    pxBox(c, tx - 6, cy + 5, 5, 6, '#c48141');
    pxBox(c, tx + 9, cy + 5, 5, 6, '#c48141');
    pxBox(c, tx - 2, cy + 2, 12, 8, '#e8b074', '#fffcf5');
  }

  // 3. Tòa nhà Cửa hàng Rau Quả mái xanh xám + Mái hiên sọc đỏ-xanh-trắng
  const mx = 474, my = 152, mw = 58, mh = 76;
  pxBox(c, mx, my - mh, mw, mh, '#f5ecd8', '#fffcf5', '#cfc2a7');
  surface(c, [[mx - 2, my - mh], [mx + mw / 2, my - mh - 18], [mx + mw + 2, my - mh]], '#4b6584');
  for (const wx of [mx + 8, mx + 36]) {
    pxBox(c, wx, my - 58, 14, 16, '#65b8d9', '#e8fbff');
    R(c, wx + 6, my - 57, 2, 14, '#fffcf5');
  }
  const awningCols = ['#d95b43', '#fffcf5', '#4b8a4e', '#fffcf5'];
  for (let i = 0; i < 9; i++) {
    pxBox(c, mx + 2 + i * 6, my - 30, 7, 9, awningCols[i % 4]);
  }
  // Kệ trái cây rực rỡ
  pxBox(c, mx + 5, my - 18, 48, 18, '#b37239', '#e8b074');
  for (let k = 0; k < 6; k++) {
    R(c, mx + 8 + k * 7, my - 15, 5, 5, ['#e8483c', '#f5b841', '#68b856'][k % 3]);
    R(c, mx + 8 + k * 7, my - 8, 5, 5, ['#f08232', '#e8483c', '#a6e079'][k % 3]);
  }

  // 4. Nhà sách LIBRARY bằng gỗ ấm áp bên phải (Hình 2)
  const lx = 536, ly = 164, lw = 76, lh = 76;
  pxBox(c, lx, ly - lh, lw, lh, '#b8763e', '#d9965b', '#7d491e');
  for (let row = ly - lh + 4; row < ly - 2; row += 5) R(c, lx + 2, row, lw - 4, 1, '#8f5524');
  surface(c, [[lx - 2, ly - lh], [lx + lw / 2, ly - lh - 22], [lx + lw + 2, ly - lh]], INK);
  surface(c, [[lx, ly - lh], [lx + lw / 2, ly - lh - 20], [lx + lw, ly - lh]], '#c44b3b');
  pxBox(c, lx + 14, ly - 48, 48, 12, '#f7e6c4', '#fffcf5', '#b89f74');
  text3(c, 'LIBRARY', lx + 24, ly - 45, INK);
  pxBox(c, lx + 10, ly - 28, 22, 22, '#65b8d9', '#e8fbff');
  pxBox(c, lx + 42, ly - 28, 20, 28, '#7d491e', '#b37239');
}

/* Đài phun nước trung tâm Quảng trường (FOUNTAIN / ĐÀI PHUN NƯỚC trong Hình 2) */
function drawCentralFountain(c, x, y) {
  blob(c, x, y + 4, 24, '#24171128');
  // Thành bể đá trắng tròn viền đen
  blob(c, x, y, 22, INK);
  blob(c, x, y, 20, '#e6e1d8');
  blob(c, x, y, 16, INK);
  blob(c, x, y, 15, '#58b4db');
  // Sóng nước lấp lánh
  R(c, x - 10, y - 3, 6, 1, '#e8fbff');
  R(c, x + 5, y + 4, 7, 1, '#e8fbff');
  // Trụ đài phun & tia nước bắn lên
  pxBox(c, x - 4, y - 16, 8, 16, '#d4ccc3', '#fffcf5');
  pxBox(c, x - 9, y - 11, 18, 4, '#e6e1d8', '#fffcf5');
  R(c, x - 2, y - 22, 4, 6, '#96dcf0');
  R(c, x - 6, y - 19, 3, 5, '#e8fbff');
  R(c, x + 4, y - 19, 3, 5, '#e8fbff');
}

/* Xe tàu điện (Tram) chạy ở góc phải dưới Hình 2 */
function drawCornerTram(c, x, y) {
  R(c, x + 2, y + 22, 74, 5, '#24171138');
  pxBox(c, x, y, 76, 24, '#f7e8c8', '#fffcf5', '#c48141');
  R(c, x + 1, y + 12, 74, 9, '#c97b3e');
  R(c, x + 1, y + 11, 74, 2, '#4b8a4e');
  // Cần tiếp điện trên nóc
  R(c, x + 28, y - 5, 20, 2, INK);
  R(c, x + 37, y - 4, 2, 4, INK);
  // Các ô cửa kính bo tròn
  for (let wx = x + 6; wx < x + 66; wx += 12) {
    pxBox(c, wx, y + 3, 9, 8, '#5c9ec4', '#d9f4ff');
  }
  for (const bx of [x + 14, x + 54]) {
    blob(c, bx, y + 23, 4, INK);
    blob(c, bx, y + 23, 2, '#a69f95');
  }
}

/* ---------- Dựng toàn bộ cảnh quan Làng Mầm 2.5D ---------- */
function buildCourtyard() {
  const [base, c] = newCanvas(courtyardWidth, courtyardHeight);
  const [lights, lc] = newCanvas(courtyardWidth, courtyardHeight);

  // 1. Nền đồng cỏ xanh mướt & bầu trời xa phía trên
  R(c, 0, 0, courtyardWidth, 42, '#8ecae6');
  // Dãy đồi xanh phía chân trời
  for (let hx = -20; hx < courtyardWidth + 40; hx += 70) {
    blob(c, hx, 44, 42, '#68b856');
    blob(c, hx + 15, 42, 32, '#82cc58');
  }
  R(c, 0, 42, courtyardWidth, courtyardHeight - 42, '#7ec45a');
  // Hoa dại & cỏ lấm tấm trên đồng cỏ
  for (let i = 0; i < 450; i++) {
    const gx = (i * 73) % courtyardWidth;
    const gy = 46 + (i * 47) % (courtyardHeight - 50);
    R(c, gx, gy, 2, 1, i % 3 === 0 ? '#a6e079' : '#5fa343');
    if (i % 14 === 0) R(c, gx + 1, gy - 1, 2, 2, i % 28 === 0 ? '#fff59e' : '#ffb8d2');
  }

  // 2. Quảng trường lát đá cuội xám ấm bên phải (Town Square)
  const sqX = 310, sqY = 148, sqW = 330, sqH = 152;
  R(c, sqX, sqY, sqW, sqH, '#d6cec2');
  for (let row = sqY; row < sqY + sqH; row += 8) {
    R(c, sqX, row, sqW, 1, '#aba296');
    for (let col = sqX + ((row / 8) % 2) * 8; col < sqX + sqW; col += 16) {
      R(c, col, row, 1, 8, '#aba296');
      R(c, col + 2, row + 2, 5, 3, '#e6dfd5');
    }
  }

  // 3. Con đường đất vàng nối từ Nông Trại sang Quảng Trường
  surface(c, [[45, 290], [115, 145], [165, 145], [105, 290]], '#e0b878');
  surface(c, [[110, 235], [320, 215], [320, 250], [95, 270]], '#e0b878');
  for (let i = 0; i < 120; i++) {
    R(c, 75 + (i * 31) % 235, 160 + (i * 19) % 115, 3, 2, '#c49552');
  }

  // 4. Đường nhựa phố thị ở góc dưới bên phải (cho Tàu điện chạy)
  R(c, 360, 296, 280, 64, '#595452');
  R(c, 360, 296, 280, 3, '#8c857f');
  for (let rx = 375; rx < 635; rx += 32) R(c, rx, 326, 16, 2, '#fffcf5');

  // 5. Khu Nông Trại bên trái (Nhà gỗ, Giếng nước, Chuồng gà, Luống rau Cà rốt/Cà chua/Bắp cải)
  drawWoodFence(c, 18, 125, 65);
  drawWoodFence(c, 210, 95, 95);
  drawFarmhouse(c, lc);

  // Giếng nước đá bên trái
  pxBox(c, 28, 180, 22, 14, '#a69f95', '#e6e1d8', '#6e6760');
  R(c, 30, 168, 2, 12, INK); R(c, 46, 168, 2, 12, INK);
  surface(c, [[25, 168], [39, 158], [53, 168]], '#d95b43');

  // Chuồng gà & đàn gà con
  pxBox(c, 24, 222, 32, 26, '#c44b3b', '#e86f5c', '#7d2c22');
  surface(c, [[22, 222], [40, 208], [58, 222]], '#d99b52');
  for (const [gx, gy] of [[62, 245], [72, 252], [54, 255]]) {
    R(c, gx, gy, 5, 4, '#fffcf5'); R(c, gx + 4, gy + 1, 2, 1, '#f59e3d'); R(c, gx + 1, gy - 1, 2, 1, '#e8483c');
  }

  // 3 Luống rau củ: Cà rốt (CARROT), Cà chua (TOMATO), Bắp cải & Bình tưới
  const bedX = 95, bedY = 185;
  // Luống Cà rốt
  pxBox(c, bedX, bedY, 44, 18, '#8f5524', '#b37239');
  for (let k = 0; k < 5; k++) {
    R(c, bedX + 5 + k * 8, bedY + 3, 3, 4, '#58a646');
    R(c, bedX + 5 + k * 8, bedY + 7, 3, 6, '#f08232');
  }
  // Luống Cà chua
  pxBox(c, bedX + 52, bedY, 44, 18, '#8f5524', '#b37239');
  for (let k = 0; k < 4; k++) {
    R(c, bedX + 58 + k * 9, bedY + 2, 2, 12, '#45873e');
    R(c, bedX + 56 + k * 9, bedY + 4, 3, 3, '#e8483c');
    R(c, bedX + 59 + k * 9, bedY + 8, 3, 3, '#e8483c');
  }
  // Luống Bắp cải xanh mướt
  pxBox(c, bedX + 24, bedY + 24, 68, 20, '#8f5524', '#b37239');
  for (let k = 0; k < 5; k++) {
    blob(c, bedX + 34 + k * 12, bedY + 34, 4, '#58a646');
    blob(c, bedX + 34 + k * 12, bedY + 33, 2, '#a6e079');
  }
  // Bình tưới nước kim loại (WATERING CAN)
  pxBox(c, bedX + 98, bedY + 26, 10, 8, '#8c9ba5', '#d4e2eb');
  R(c, bedX + 108, bedY + 24, 4, 2, '#8c9ba5');

  // Bò sữa & Tổ ong ở đồng cỏ trên
  pxBox(c, 224, 125, 16, 10, '#fffcf5');
  R(c, 227, 126, 4, 4, '#3d2616'); R(c, 234, 129, 4, 4, '#3d2616');
  pxBox(c, 258, 122, 11, 13, '#f5b841', '#ffe082');

  // Hàng rào gỗ dưới & Biển chỉ đường FARM / CITY ->
  drawWoodFence(c, 85, 265, 190);
  pxBox(c, 198, 286, 26, 10, '#c48141', '#f5c482'); text3(c, 'FARM', 203, 289, '#fffcf5');
  pxBox(c, 238, 282, 28, 10, '#c48141', '#f5c482'); text3(c, 'CITY>', 242, 285, '#fffcf5');

  // 6. Dãy phố Thị trấn bên phải & Đài phun nước & Sạp táo tươi
  drawTownBuildings(c, lc);
  drawCentralFountain(c, 468, 202);

  // Sạp bán Táo Tươi (FRESH APPLES!) ở quảng trường
  pxBox(c, 378, 236, 42, 16, '#b37239', '#e8b074');
  for (let k = 0; k < 4; k++) {
    R(c, 381 + k * 9, 238, 7, 5, k < 2 ? '#68b856' : '#e8483c');
    R(c, 381 + k * 9, 244, 7, 5, k < 2 ? '#a6e079' : '#f08232');
  }

  // Cột đèn đường cổ điển & Chim bồ câu
  for (const [lx, ly] of [[342, 228], [412, 275], [534, 232]]) {
    R(c, lx, ly - 24, 2, 24, INK);
    pxBox(c, lx - 2, ly - 29, 6, 6, '#ffe699', '#fffcf5');
    blob(lc, lx + 1, ly - 26, 12, '#ffe69944');
  }

  // Cây táo & cây xanh bao quanh
  drawAppleTree(c, 62, 72, false);
  drawAppleTree(c, 228, 78, true);
  drawAppleTree(c, 306, 162, true);
  drawAppleTree(c, 290, 295, false);

  // Tàu điện góc phải dưới
  drawCornerTram(c, 558, 278);

  return { base, lights, doors: courtDoors };
}

/* ---------- NHÂN VẬT CHIBI PHONG CÁCH HÌNH 1 (Viền đen 1px sắc nét, đầu bầu bĩnh, tỉ lệ 1:1) ---------- */
function courtyardPerson(c,look,x,y,dir,frame){
  const bob=frame%2, face=look.skin, hair=look.hair, coat=look.topColor, pants=look.bottomColor;
  const side=dir==='left'||dir==='right',back=dir==='up';
  c.save();c.translate(Math.round(x),Math.round(y));
  if(dir==='left')c.scale(-1,1);
  R(c,-6,-1,12,2,N.shadow);
  nBox(c,-4,-5+bob,4,5,pants);nBox(c,1,-4-bob,4,5,pants);
  nBox(c,-6,-12-bob,12,8,coat);R(c,-4,-10-bob,8,1,tone(coat,.23));
  R(c,side?5:-6,-8-bob,2,2,face);
  const long=['long','twintail'].includes(look.hairStyle);
  R(c,-5,-20-bob,10,long?13:10,N.ink);R(c,-7,-18-bob,14,long?9:7,N.ink);
  R(c,-5,-19-bob,10,7,hair);R(c,-6,-17-bob,12,5,hair);
  R(c,-3,-19-bob,5,2,tone(hair,.24));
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
