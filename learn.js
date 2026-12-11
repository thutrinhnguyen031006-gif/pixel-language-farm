/* Học trong vườn: cây trồng, phát âm, ôn tập lặp lại ngắt quãng và chủ đề Nông trại.
   File này nạp sau lessons.js và art.js, trước game.js. Các hàm dùng biến của game.js
   (state, quiz, panel, ...) chỉ khi người chơi bấm nút, lúc đó game.js đã nạp xong. */

/* ---------- Chủ đề từ vựng Nông trại: [Tiếng Anh, Tiếng Hàn, Tiếng Việt] ---------- */
lessons['Nông trại'] = [
  ['Seed','씨앗','Hạt giống'],
  ['Soil','흙','Đất trồng'],
  ['Water the plants','식물에 물을 주다','Tưới cây'],
  ['Sprout','새싹','Mầm cây'],
  ['Watering can','물뿌리개','Bình tưới'],
  ['Field','밭','Cánh đồng'],
  ['Fertilizer','비료','Phân bón'],
  ['Scarecrow','허수아비','Bù nhìn'],
  ['Greenhouse','온실','Nhà kính'],
  ['Barn','헛간','Nhà kho nông trại'],
  ['Tractor','트랙터','Máy kéo'],
  ['Farmer','농부','Nông dân'],
  ['Crop','농작물','Cây trồng'],
  ['Weed','잡초','Cỏ dại'],
  ['Ripe','익은','Chín'],
  ['Plant','심다','Trồng (cây)'],
  ['Dig','파다','Đào'],
  ['Rain','비','Mưa'],
  ['Sunshine','햇빛','Ánh nắng'],
  ['Carrot','당근','Cà rốt'],
  ['Cabbage','양배추','Bắp cải'],
  ['Corn','옥수수','Ngô'],
  ['Tomato','토마토','Cà chua'],
  ['Pumpkin','호박','Bí ngô'],
  ['Potato','감자','Khoai tây'],
  ['Strawberry','딸기','Dâu tây'],
  ['Egg','달걀','Trứng'],
  ['Milk','우유','Sữa'],
  ['Hen','암탉','Gà mái'],
  ['Cow','소','Con bò']
];
lessonSources['Nông trại'] = 'Bộ từ vựng nông trại biên soạn bổ sung cho game, dùng trong vườn khi gieo, tưới và thu hoạch.';

/* ---------- Cây trồng trong vườn ---------- */
const crops = {
  carrot: {name:'Cà rốt', card:['Carrot','당근','Cà rốt'], seed:3, price:7},
  cabbage:{name:'Bắp cải', card:['Cabbage','양배추','Bắp cải'], seed:4, price:9},
  corn:   {name:'Ngô', card:['Corn','옥수수','Ngô'], seed:5, price:11},
  tomato: {name:'Cà chua', card:['Tomato','토마토','Cà chua'], seed:6, price:13},
  pumpkin:{name:'Bí ngô', card:['Pumpkin','호박','Bí ngô'], seed:8, price:18}
};
/* Cà rốt dùng state.seeds và state.carrots có sẵn để không làm hỏng nhiệm vụ chương 1. */
const seedStock = id => id === 'carrot' ? state.seeds : (state.seedBag[id] || 0);
const cropStock = id => id === 'carrot' ? state.carrots : (state.crops[id] || 0);
function addSeed(id, amount) {
  if (id === 'carrot') state.seeds += amount; else state.seedBag[id] = (state.seedBag[id] || 0) + amount;
}
function addCrop(id, amount) {
  if (id === 'carrot') state.carrots += amount; else state.crops[id] = (state.crops[id] || 0) + amount;
}
const totalSeeds = () => Object.keys(crops).reduce((sum, id) => sum + seedStock(id), 0);
const totalCrops = () => Object.keys(crops).reduce((sum, id) => sum + cropStock(id), 0);

/* ---------- Icon pixel cho cây trồng, loa và micro ---------- */
const baseDrawIcon = drawIcon;
function themeInk() {
  return getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#5A4E72';
}
const extraIcons = {
  cabbage(r){r(5,6,10,10,'#4f7a36');r(4,8,12,7,'#7fae4c');r(7,7,6,7,'#a8d26c');r(9,9,2,4,'#e5f3b3');r(6,15,8,2,'#3f6430');},
  corn(r){r(8,3,4,13,'#f4c542');r(9,2,2,1,'#f4c542');r(9,4,1,11,'#ffe28a');r(11,5,1,9,'#d9a521');r(5,8,3,9,'#6aa041');r(12,8,3,9,'#6aa041');r(7,15,6,3,'#4f7a36');},
  tomato(r){r(5,7,10,10,'#d9453b');r(4,9,12,6,'#d9453b');r(6,8,3,2,'#ff8a73');r(7,15,6,2,'#b3352d');r(8,4,4,3,'#5f8d41');r(6,6,8,1,'#5f8d41');},
  pumpkin(r){r(3,8,14,9,'#e67e22');r(5,7,10,11,'#e67e22');r(8,7,4,11,'#f39c3c');r(7,8,1,9,'#c45f18');r(12,8,1,9,'#c45f18');r(9,4,2,4,'#6b8e3a');r(11,4,3,2,'#8fb65a');},
  speaker(r){const c=themeInk();r(3,7,4,6,c);r(7,5,2,10,c);r(9,3,2,14,c);r(13,6,1,8,c);r(15,4,1,12,c);},
  mic(r){const c=themeInk();r(8,2,4,9,c);r(9,3,2,7,'#FFB9D9');r(5,8,1,4,c);r(14,8,1,4,c);r(6,12,8,1,c);r(9,13,2,3,c);r(6,16,8,1,c);},
  review(r){r(3,3,14,14,'#553629');r(4,4,12,12,'#8f7ac8');r(6,6,8,2,'#e7defa');r(6,10,5,2,'#e7defa');r(12,10,3,5,'#ffc963');r(4,15,12,1,'#e8bd80');}
};
drawIcon = function (canvas, type) {
  if (!extraIcons[type]) return baseDrawIcon(canvas, type);
  const {ctx, box} = pixelPainter(canvas);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  extraIcons[type](box);
};
/* art.js đã vẽ icon trước khi file này nạp; vẽ lại các icon mới trên thanh công cụ. */
document.querySelectorAll('canvas[data-icon]').forEach(canvas => {
  if (extraIcons[canvas.dataset.icon]) drawIcon(canvas, canvas.dataset.icon);
});

/* ---------- Nghe & phát âm ---------- */
const speechLang = {en:'en-US', ko:'ko-KR'};
const languageName = lang => lang === 'ko' ? 'tiếng Hàn' : 'tiếng Anh';
const canSpeak = () => 'speechSynthesis' in window;
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const warnedVoices = {};
if (canSpeak()) {
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener?.('voiceschanged', () => speechSynthesis.getVoices());
}
function speak(text, lang = state.language) {
  if (!canSpeak() || !text) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLang[lang] || 'en-US';
  utterance.rate = lang === 'ko' ? 0.85 : 0.9;
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(item => item.lang.replace('_', '-').toLowerCase().startsWith(lang));
  if (voice) utterance.voice = voice;
  else if (voices.length && !warnedVoices[lang]) {
    warnedVoices[lang] = true;
    message('Máy chưa cài giọng đọc ' + languageName(lang) + ', có thể không nghe được tiếng.');
  }
  speechSynthesis.speak(utterance);
}
function speakButton(text, lang = state.language, label = '', hidden = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'small speak';
  button.innerHTML = icon('speaker') + (label ? '<span>' + label + '</span>' : '');
  button.setAttribute('aria-label', hidden ? 'Nghe lại' : 'Nghe: ' + text);
  button.onclick = () => speak(text, lang);
  paintIcons(button);
  if (!canSpeak()) button.hidden = true;
  return button;
}
/* Thêm nút loa cạnh mọi từ ngoại ngữ trong danh sách từ. */
function addSpeakButtons(root) {
  root.querySelectorAll('strong[lang]').forEach(term => term.after(speakButton(term.textContent, term.lang)));
}
function listenOnce(lang) {
  return new Promise((resolve, reject) => {
    const recognizer = new Recognition();
    recognizer.lang = speechLang[lang];
    recognizer.interimResults = false;
    recognizer.maxAlternatives = 5;
    recognizer.onresult = event => resolve([...event.results[0]].map(item => item.transcript));
    recognizer.onerror = event => reject(event.error);
    recognizer.onend = () => resolve([]);
    recognizer.start();
  });
}
const normalizeSpeech = text => text.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, '');
function similarity(a, b) {
  a = normalizeSpeech(a); b = normalizeSpeech(b);
  if (!a || !b) return 0;
  const row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const saved = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return 1 - row[b.length] / Math.max(a.length, b.length);
}

/* ---------- Ôn tập lặp lại ngắt quãng (hộp Leitner) ----------
   Mỗi từ có hộp 0–6. Đúng ngay lần đầu: lên một hộp, ôn lại sau khoảng thời gian dài hơn.
   Sai: về hộp 0 và hỏi lại sau một phút. */
const srsSteps = [0, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 16 * 864e5, 35 * 864e5];
const masteredBox = 3;
const srsKey = (topic, card) => topic + '|' + card[0];
const srsOf = (topic, card) => state.srs[srsKey(topic, card)];
const vnDay = (date = new Date()) => date.toLocaleDateString('en-CA', {timeZone: 'Asia/Ho_Chi_Minh'});
function markStudyDay() {
  const today = vnDay();
  if (state.study.lastDay === today) return;
  const yesterday = vnDay(new Date(Date.now() - 864e5));
  state.study.streak = state.study.lastDay === yesterday ? state.study.streak + 1 : 1;
  state.study.lastDay = today;
}
function srsRecord(topic, card, correct) {
  const key = srsKey(topic, card);
  const item = state.srs[key] ?? {box: 0, due: 0, right: 0, wrong: 0};
  if (correct) {
    item.box = Math.min(item.box + 1, srsSteps.length - 1);
    item.right++;
    item.due = Date.now() + srsSteps[item.box];
    state.study.right++;
  } else {
    item.box = 0;
    item.wrong++;
    item.due = Date.now() + 60e3;
    state.study.wrong++;
  }
  state.srs[key] = item;
  markStudyDay();
  commit();
}
/* Chọn từ cho một lượt: từ đến hạn trước, rồi từ mới, rồi từ còn lâu mới đến hạn. */
function pickCards(topic, count, indices) {
  const all = lessons[topic];
  const pool = indices ? indices.map(index => all[index]) : all;
  const now = Date.now();
  const due = [], fresh = [], later = [];
  for (const card of pool) {
    const item = srsOf(topic, card);
    if (!item) fresh.push(card);
    else if (item.due <= now) due.push(card);
    else later.push(card);
  }
  later.sort((a, b) => srsOf(topic, a).due - srsOf(topic, b).due);
  return [...shuffle(due), ...shuffle(fresh), ...later].slice(0, count);
}
function dueItems() {
  const now = Date.now(), list = [];
  for (const [topic, cards] of Object.entries(lessons)) {
    for (const card of cards) {
      const item = srsOf(topic, card);
      if (item && item.due <= now) list.push({topic, card, box: item.box});
    }
  }
  return list.sort((a, b) => a.box - b.box);
}

/* ---------- Câu hỏi theo thẻ từ ----------
   meaning: thấy từ ngoại ngữ, chọn nghĩa. listen: chỉ nghe, chọn nghĩa. reverse: thấy nghĩa, chọn từ. */
function askCard(topic, card, mode, title, onDone, extra = {}) {
  const cards = lessons[topic];
  const others = shuffle(cards.filter(item => item !== card)).slice(0, 3);
  const meanings = [card, ...others].map(item => item[2]);
  const record = {card: {topic, card}, ...extra};
  if (mode === 'listen' && !canSpeak()) mode = 'reverse';
  if (mode === 'listen') {
    quiz(title, 'Nghe và chọn nghĩa đúng.', card[2], meanings, onDone, textOf(card) + ' — ' + card[2],
      {...record, speak: textOf(card), autoplay: true, hideText: true});
  } else if (mode === 'reverse') {
    quiz(title, 'Chọn từ ' + languageName(state.language) + ' cho: ' + card[2], textOf(card),
      [card, ...others].map(textOf), onDone, '', {...record, foreign: true, sayAnswer: true});
  } else {
    quiz(title, 'Chọn nghĩa đúng: ' + textOf(card), card[2], meanings, onDone, '', {...record, speak: textOf(card)});
  }
}
function finishRound(count, xpEach, title = 'Hoàn thành lượt luyện') {
  const gained = xpEach * count;
  state.xp += gained;
  commit();
  subPanel(title, 'Bạn đã hoàn thành ' + count + ' câu và nhận ' + gained + ' XP.');
  content.append(action('Quay về', backFromGame));
}
function drillCards(topic, mode, indices, label) {
  const order = pickCards(topic, questionsPerRound, indices);
  let index = 0;
  const modes = mode === 'mixed' ? ['meaning', 'listen', 'reverse'] : [mode];
  (function next() {
    if (index >= order.length) { finishRound(order.length, 5); return; }
    askCard(topic, order[index], modes[index % modes.length], label + ' · ' + (index + 1) + '/' + order.length, () => { index++; next(); });
  })();
}

/* ---------- Luyện phát âm bằng micro ---------- */
function speakPractice(topic, indices, label = 'Phát âm') {
  if (!Recognition) { message('Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy thử Chrome hoặc Edge.'); return; }
  const order = pickCards(topic, questionsPerRound, indices);
  let index = 0, passed = 0;
  function round() {
    if (index >= order.length) { finishRound(passed, 6, 'Hoàn thành luyện phát âm'); return; }
    const card = order[index], target = textOf(card);
    subPanel(label + ' · ' + (index + 1) + '/' + order.length, 'Đọc to cụm từ dưới đây.');
    const term = document.createElement('p');
    term.className = 'say-term'; term.lang = state.language; term.textContent = target;
    const meaning = document.createElement('p');
    meaning.textContent = card[2];
    content.append(term, meaning);
    const buttons = group('study-actions');
    const result = group('feedback'); result.setAttribute('role', 'status');
    const next = action('Tiếp →', () => { index++; round(); }, 'action wide'); next.hidden = true;
    const mic = action('', async () => {
      mic.disabled = true;
      result.textContent = 'Đang nghe…';
      try {
        const heard = await listenOnce(state.language);
        const best = heard.map(text => [text, similarity(text, target)]).sort((a, b) => b[1] - a[1])[0];
        if (!best) { result.textContent = 'Chưa nghe thấy gì. Bấm micro và nói lại nhé.'; }
        else if (best[1] >= 0.75) {
          result.textContent = '✓ Rất tốt! Máy nghe được: “' + best[0] + '”';
          passed++; srsRecord(topic, card, true); next.hidden = false; next.focus();
        } else {
          result.textContent = 'Máy nghe được: “' + best[0] + '”. Nghe mẫu rồi thử lại nhé.';
        }
      } catch (error) {
        result.textContent = error === 'not-allowed' ? 'Cần cho phép dùng micro để luyện phát âm.' : 'Không nhận được giọng nói. Thử lại nhé.';
      }
      mic.disabled = false;
    }, 'action');
    mic.innerHTML = icon('mic') + '<span>Bấm để nói</span>';
    mic.classList.add('speak');
    paintIcons(mic);
    buttons.append(speakButton(target, state.language, 'Nghe mẫu'), mic,
      action('Bỏ qua', () => { index++; round(); }, 'small'));
    content.append(next);
  }
  round();
}

/* ---------- Màn Ôn tập & tiến độ ---------- */
function reviewView() {
  const due = dueItems();
  const total = state.study.right + state.study.wrong;
  const accuracy = total ? Math.round(state.study.right / total * 100) + '%' : '—';
  panel('Ôn tập & tiến độ', languageName(state.language).replace(/^t/, 'T') + ' · ' + state.xp + ' XP');
  const stats = group('stat-row');
  for (const text of ['Chuỗi ' + (state.study.streak || 0) + ' ngày', 'Đúng ' + accuracy, due.length + ' từ đến hạn']) {
    const item = document.createElement('span'); item.className = 'stat'; item.textContent = text; stats.append(item);
  }
  const buttons = group('study-actions');
  const reviewButton = action(due.length ? 'Ôn ' + Math.min(due.length, 8) + ' từ đến hạn' : 'Chưa có từ đến hạn', () => reviewRound(due.slice(0, 8)));
  reviewButton.disabled = !due.length;
  buttons.append(reviewButton,
    action('Luyện nghe 5 câu', () => drillCards(topic, 'listen', null, 'Luyện nghe · ' + topic), 'small'));
  if (Recognition) buttons.append(action('Luyện phát âm', () => speakPractice(topic, null, 'Phát âm · ' + topic), 'small'));
  const note = document.createElement('p');
  note.textContent = 'Luyện nghe và phát âm dùng chủ đề đang chọn trong Sổ học từ: ' + topic + '. Từ trả lời sai sẽ quay lại sớm hơn, từ đúng nhiều lần sẽ giãn dần sang vài ngày.';
  content.append(note);

  const heading = document.createElement('h3'); heading.textContent = 'Mức thuộc theo chủ đề';
  content.append(heading);
  const mastery = group('mastery');
  for (const [name, cards] of Object.entries(lessons)) {
    const seen = cards.filter(card => srsOf(name, card)).length;
    const known = cards.filter(card => (srsOf(name, card)?.box ?? 0) >= masteredBox).length;
    const row = document.createElement('div'); row.className = 'mastery-row';
    const label = document.createElement('span');
    label.textContent = name + ' · thuộc ' + known + ' · đã gặp ' + seen + ' / ' + cards.length;
    const bar = document.createElement('div'); bar.className = 'bar';
    bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', 'Thuộc ' + known + ' trên ' + cards.length + ' từ');
    const fill = document.createElement('span'); fill.style.width = (known / cards.length * 100) + '%';
    bar.append(fill); row.append(label, bar); mastery.append(row);
  }

  const weak = Object.entries(state.srs).filter(([, item]) => item.wrong > 0)
    .sort((a, b) => b[1].wrong - a[1].wrong || a[1].box - b[1].box).slice(0, 5);
  if (weak.length) {
    const title = document.createElement('h3'); title.textContent = 'Từ hay nhầm';
    const list = document.createElement('ul'); list.className = 'words';
    for (const [key, item] of weak) {
      const [name, english] = key.split('|');
      const card = lessons[name]?.find(entry => entry[0] === english);
      if (!card) continue;
      const li = document.createElement('li');
      const term = document.createElement('strong'); term.lang = state.language; term.textContent = textOf(card);
      li.append(term, ' — ' + card[2] + ' · sai ' + item.wrong + ' lần');
      list.append(li);
    }
    content.append(title, list);
    addSpeakButtons(list);
  }
}
function reviewRound(items) {
  const modes = ['meaning', 'listen', 'reverse'];
  let index = 0;
  (function next() {
    if (index >= items.length) { finishRound(items.length, 4, 'Ôn tập xong'); return; }
    const {topic: name, card} = items[index];
    askCard(name, card, modes[index % modes.length], 'Ôn tập · ' + (index + 1) + '/' + items.length, () => { index++; next(); });
  })();
}
