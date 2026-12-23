// Story 13: a note at every hiding place, exactly one of them true. Every puzzle is checked to have one answer.
{
  const { el, button, talker, finish, shuffle, pick, animate } = Vuon;
  const SPOTS = ['Gầm giường', 'Bức tranh', 'Bộ giáp', 'Bình hoa', 'Tủ sách', 'Tủ vớ'];
  const JUNK = ['Mười hai chùm chìa khoá.', 'Một cái vương miện, tìm từ năm ngoái.', 'Một quỷ binh đi lạc. Nó xin ở lại.', 'Một tờ giấy khác: "Hụt rồi nha."', 'Chiếc vớ của Noah. Đóng lại lẹ.', 'Củ cải.'];
  const lower = s => s[0].toLowerCase() + s.slice(1);
  // A statement knows its text and whether it holds when the cake is at place c.
  const at = (p, i) => p === i ? 'Bánh ở ngay đây nè.' : `Em cất ở chỗ ${lower(SPOTS[p])} rồi.`;
  const notAt = (p, i) => p === i ? 'Không có ở đây đâu.' : `Không có ở chỗ ${lower(SPOTS[p])} đâu.`;
  const make = (n, i) => {
    const p = Math.floor(Math.random() * n), q = (p + 1 + Math.floor(Math.random() * (n - 1))) % n, kind = Math.random();
    if (kind < .38) return { text: at(p, i), holds: c => c === p };
    if (kind < .8) return { text: notAt(p, i), holds: c => c !== p };
    return { text: `Hoặc ${lower(SPOTS[p])}, hoặc ${lower(SPOTS[q])}. Em nhớ vậy.`, holds: c => c === p || c === q };
  };
  function puzzle(n) {
    for (;;) {
      const notes = Array.from({ length: n }, (_, i) => make(n, i));
      if (new Set(notes.map(s => s.text)).size < n) continue;
      const fits = [...Array(n).keys()].filter(c => notes.filter(s => s.holds(c)).length === 1);
      if (fits.length === 1) return { notes, cake: fits[0], truth: notes.findIndex(s => s.holds(fits[0])) };
    }
  }

  Vuon.add({
    id: 'cat-ky', name: 'Em cất kỹ lắm', cover: 'clevia', colour: '#e9b8c9', puzzle,
    about: 'Clevia giấu bánh, rồi để giấy nhắn. Giấy nào cũng xạo, trừ một tờ.',
    rule: 'Chỗ nào cũng có một tờ giấy của Clevia. Chỉ đúng một tờ nói thật, mấy tờ còn lại đều xạo. Hộp bánh ở đâu?',
    open(root) {
      const voice = talker('clevia', 'Nếu em là em thì em cất ở đâu ta?');
      const title = el('p', { className: 'ti-so' }), board = el('div', { className: 'cho-cat' }), foot = el('div', { className: 'hang' });
      root.append(el('div', {}, title, board, foot), voice.box);
      let level = 0, wrong = 0;
      function begin() {
        const n = [3, 4, 5, 6][Math.min(level, 3)], { notes, cake, truth } = puzzle(n), junk = shuffle(JUNK);
        title.textContent = `Hộp bánh thứ ${level + 1}`;
        foot.replaceChildren();
        const cards = notes.map((note, i) => {
          const b = button('Lục chỗ này', () => {
            if (i !== cake) {
              wrong++; b.replaceWith(el('p', { className: 'cu', textContent: junk[i] })); animate(card, 'rung');
              return voice.say('clevia', pick(['Ủa, không có hả? Em kỹ thiệt.', 'Em xạo hay ghê.', 'Chỗ đó dễ đoán quá, chắc em đổi rồi.']));
            }
            card.classList.add('trung');
            cards.forEach((c, j) => { c.querySelector('button')?.remove(); c.append(el('small', { textContent: j === truth ? 'Tờ này nói thật.' : 'Xạo.' })); });
            card.append(el('p', { className: 'rut', textContent: 'Có bánh!' }));
            level++; finish('cat-ky');
            voice.say('clevia', wrong ? `Thấy rồi! Lục nhầm ${wrong} chỗ thôi.` : 'Bạn hiểu em hơn em luôn.');
            foot.replaceChildren(button('Lần này em cất kỹ hơn', () => { wrong = 0; begin(); voice.say('clevia', 'Rồi. Em cất xong rồi. …Cất ở đâu ta?'); }));
          }, 'phu');
          const card = el('div', { className: 'the' }, el('h3', { textContent: SPOTS[i] }), el('p', { className: 'giay', textContent: note.text }), b);
          return card;
        });
        board.replaceChildren(...cards);
      }
      begin();
    },
  });
}

// Quick games: sort the things the search party dug up; knock on the wall to find the hollow spot.
{
  const MINE = [['vuong-mien', 'Vương miện'], ['huy-hieu', 'Huy hiệu đầu lâu'], ['ao-choang', 'Áo choàng đỏ'], ['com-hop', 'Hộp cơm'], ['hop-banh', 'Hộp bánh']];
  const THEIRS = [['hao-quang', 'Hào quang', 'Luke'], ['giay', 'Giày lính dính bùn', 'Luke'], ['vo', 'Vớ khác màu', 'Noah'], ['chuong', 'Cái chuông', 'Leon'], ['qua-cau', 'Quả cầu có vớ', 'Riina'], ['kiem', 'Kiếm thánh', 'Noid'], ['cu-cai', 'Củ cải', 'không ai nhận']];
  Vuon.quick({
    id: 'cua-ai', name: 'Đồ này của ai?', cover: 'clevia', colour: '#e9b8c9', unit: 'món', scene: 'phong-co', focus: 0.5, pics: ['luke-khong-tin', ...[...MINE, ...THEIRS].map(t => `do/${t[0]}`)],
    how: 'Quỷ binh lục ra cả đống đồ. Của Clevia thì chạm bên thùng ĐỎ, của người khác thì chạm bên thùng XANH. Coi chừng hai cái thùng đổi chỗ.',
    make(api) {
      let item, mine, left, long, fly = null, swap = false, shift = 0, words = 'Nhiều đồ dữ. Em có mấy món này hả?', until = 6;
      function deal() { const old = item; do { mine = Math.random() < 0.5; item = api.pick(mine ? MINE : THEIRS); } while (item === old); long = left = Math.max(0.85, 2.6 - api.score * 0.035); }
      deal();
      function toss(s) {
        const red = (s < 0) !== swap, ok = red === mine; fly = { item, s, t: 0 };
        if (ok) { api.score++; api.sound.good(); if (item[0] === 'hop-banh') { api.pop('Bánh nè!', 300, 330, '#ffd45c'); words = 'Bánh! …Mà hộp này rỗng.'; } }
        else { words = mine ? 'Cái đó của em mà.' : `Đồ của ${item[2]}. Ngại quá.`.replace('Đồ của không ai nhận', 'Củ cải không ai nhận'); Vuon.slip(api, 'Clevia: Thôi cất lại hết đi. Cất chỗ cũ á.', 'clevia'); }
        if (--until <= 0) { until = Math.floor(api.rand(4, 9)); swap = !swap; shift = 0.8; words = 'Em đổi chỗ hai cái thùng cho dễ nhớ nha.'; api.sound.jump(); }
        deal(); if (shift > 0) left = long += 0.7;
      }
      return {
        down(px, py, key) { if (!key) toss(px < 300 ? -1 : 1); }, key(n, on) { if (on) toss(n === 'left' ? -1 : 1); },
        tick(dt) { shift -= dt; if (fly && (fly.t += dt * 3.6) > 1) fly = null; left -= dt; if (left <= 0) { words = 'Chậm quá, em cất lại rồi.'; Vuon.slip(api, 'Clevia: Thôi cất lại hết đi. Cất chỗ cũ á.', 'clevia'); deal(); } },
        draw(p) {
          const g = p.g; p.back('phong-co', 0.5); p.img('clevia', 95, 600, 280); p.say(words, 350, 225, { width: 340, size: 22, tx: 140, ty: 325 });
          const k = shift > 0 ? 1 - shift / 0.8 : 1, e = k * k * (3 - 2 * k), slide = swap ? e : 1 - e;
          for (const red of [true, false]) { const x = 145 + (red ? slide : 1 - slide) * 310; p.box(x - 120, 588, 240, 150, 16, red ? '#c9405a' : '#5d8fd0'); p.box(x - 130, 574, 260, 30, 12, red ? '#e2677c' : '#84aee4'); p.text(red ? 'CỦA CLEVIA' : 'NGƯỜI KHÁC', x, 662, 31, { fill: '#fff', line: '#3b2a35' }); }
          p.box(200, 300, 200, 200, 26, '#fffaf2'); Vuon.thing(g, item[0], 300, 390, 145, { turn: Math.sin(api.time * 5) * 0.06 }); p.box(300 - 128, 484, 256, 44, 16, '#fffaf2'); p.text(item[1], 300, 507, 24);
          p.box(200, 540, 200, 18, 9, '#fffaf2'); p.box(200, 540, Math.max(6, 200 * left / long), 18, 9, left / long < 0.35 ? '#e2574c' : '#b9d46a', null);
          if (fly) Vuon.thing(g, fly.item[0], 300 + fly.s * 155 * fly.t, 388 + 230 * fly.t * fly.t - 120 * Math.sin(fly.t * 3.1) * 0.6, 110 * (1 - fly.t * 0.5), { turn: fly.s * fly.t * 3 });
        },
      };
    },
  });

  Vuon.quick({
    id: 'go-tuong', name: 'Gõ tường', cover: 'luke', colour: '#d9c4ee', unit: 'hộp', lives: 0, scene: '', pics: ['clevia', 'luke-khong-tin', 'luke-quat', 'do/hop-banh'],
    how: 'Trong tường có ngăn bí mật. Chạm để gõ: vòng tròn càng nóng là càng gần. Tìm ra trước khi hết lượt gõ.',
    make(api) {
      const BRICK = [100, 50]; let hole, taps, knocks = [], found = 0, words = 'Em gõ tường, biết liền.', wrongAt = null, lost = 0;
      const NOTE = [[60, 'Ngay đây!!!', '#ff5a3c'], [120, 'Nóng quá!', '#ff8a3c'], [200, 'Nóng.', '#ffc04a'], [310, 'Âm ấm.', '#ffe9a3'], [430, 'Lạnh.', '#a9d5f2'], [9999, 'Lạnh ngắt.', '#6fa8e8']];
      function hide() { hole = [api.rand(70, 530), api.rand(330, 690)]; knocks = []; found = 0; taps = Math.min(12, taps + Math.max(4, 7 - Math.floor(api.score / 3))); }
      taps = 1; hide();
      return {
        down(px, py, key) {
          if (found > 0 || lost > 0 || key || py < 290) return;
          const d = Math.hypot(px - hole[0], py - hole[1]); taps--;
          if (d < 46) { found = 1.3; api.score++; api.sound.great(); api.burst(...hole, '#ffd45c', 24); words = api.pick(['Có bánh! Em giấu hồi nào ta?', 'Đây nè. Em giỏi ghê.', 'Ủa, bánh của năm ngoái.']); return; }
          const [, t, c] = NOTE.find(n => d < n[0]); knocks.push({ x: px, y: py, t, c, r: api.clamp(110 - d * 0.18, 26, 96) });
          if (d < 120) api.sound.good(); else api.sound.blip();
          if (d < 120) words = 'Nghe rỗng rỗng.'; else if (knocks.length % 3 === 0) words = api.pick(['Hay là em cất chỗ khác?', 'Tường này đặc lắm.', 'Gõ nhẹ thôi, đau tường.']);
          if (taps <= 0) { lost = 1.3; words = 'Thôi, chắc ở chỗ an toàn hơn.'; api.sound.bad(); }
        },
        tick(dt) { if (found > 0 && (found -= dt) <= 0) hide(); if (lost > 0 && (lost -= dt) <= 0) api.end('Luke: Nó cất kỹ tới mức tường cũng không biết.', 'luke-khong-tin'); },
        draw(p) {
          const g = p.g; g.fillStyle = '#b7a2cf'; g.fillRect(-20, -20, 640, 790); g.strokeStyle = '#8f7bab'; g.lineWidth = 4;
          for (let r = 0; r * BRICK[1] < 760; r++) for (let x = r % 2 ? -50 : 0; x < 600; x += BRICK[0]) { g.beginPath(); g.roundRect(x + 3, r * BRICK[1] + 3, BRICK[0] - 6, BRICK[1] - 6, 8); g.fillStyle = (r * 7 + x) % 3 ? '#c3b0da' : '#cbbae0'; g.fill(); g.stroke(); }
          for (const k of knocks) { g.globalAlpha = 0.55; g.fillStyle = k.c; g.beginPath(); g.arc(k.x, k.y, k.r, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#3b2a35'; g.lineWidth = 3; g.stroke(); }
          for (const k of knocks) p.text(k.t, api.clamp(k.x, 60, 540), k.y, 24, { fill: '#fff', line: '#3b2a35' });
          if (found > 0 || lost > 0) { p.box(hole[0] - 56, hole[1] - 50, 112, 104, 12, '#3a2150'); Vuon.thing(g, 'hop-banh', hole[0], hole[1] + 4, 78); }
          p.box(-10, 268, 620, 18, 0, '#7a4b3a'); p.box(-10, 64, 620, 204, 0, '#8f6aa3', null); p.img('clevia', 95, 275, 205); p.img(lost > 0 ? 'luke-quat' : 'luke', 515, 275, 200); p.say(words, 300, 170, { width: 240, size: 22, tx: 175, ty: 180 });
          p.box(195, 200, 210, 48, 20, '#fffaf2'); p.text(`Còn ${Math.max(0, taps)} lần gõ`, 300, 226, 25, { fill: taps < 3 ? '#c9302c' : '#3b2a35' });
        },
      };
    },
  });
}
