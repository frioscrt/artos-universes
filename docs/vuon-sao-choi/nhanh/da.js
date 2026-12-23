// Story 12: work out Dragonish from what you already know, or just say "Dạ" and get carried away.
{
  const { el, button, talker, finish, shuffle, pick, animate } = Vuon;
  const INK = '#3b2a35', L = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // Each line can be solved from the words above it. teach: what goes into the dictionary afterwards.
  const TALK = [
    { say: 'Grốc na hú ba?', hint: 'Rồng cầm cái giỏ đi chợ.', right: 'Cho hỏi chợ đi đường nào?', wrong: ['Cho hỏi cháu mấy tuổi?', 'Cái giỏ này bao nhiêu?'], teach: [['grốc', 'cho hỏi'], ['na', 'chợ'], ['hú ba', 'đi đường nào']] },
    { say: 'Grốc mun hú ba?', hint: 'Rồng đứng kẹp hai chân, mặt căng thẳng.', right: 'Cho hỏi nhà vệ sinh đi đường nào?', wrong: ['Cho hỏi chợ đóng cửa chưa?', 'Cho hỏi núi lửa đi đường nào?'], teach: [['mun', 'nhà vệ sinh']] },
    { say: 'Na tút?', hint: 'Rồng nhìn đồng hồ, chỉ mặt trời lặn.', right: 'Chợ đóng cửa chưa?', wrong: ['Chợ đi đường nào?', 'Nhà vệ sinh ở chợ hả?'], teach: [['tút', 'đóng cửa']] },
    { say: 'MUN TÚT?!', hint: 'Rồng kẹp chân chặt hơn.', right: 'Nhà vệ sinh đóng cửa rồi hả?!', wrong: ['Chợ đóng cửa rồi hả?!', 'Nhà vệ sinh đi đường nào?!'], teach: [] },
    { say: 'Grốc ni-na hú ba?', hint: 'Rồng chụm hai ngón tay lại, bé xíu.', right: 'Cho hỏi chợ nhỏ đi đường nào?', wrong: ['Cho hỏi chợ đêm đóng cửa chưa?', 'Cho hỏi nhà vệ sinh nhỏ đi đường nào?'], teach: [['ni-', 'nhỏ']] },
    { say: 'Ni-grốc… mun na tút?', hint: 'Rồng ghé sát tai bạn.', right: 'Hỏi nhỏ… nhà vệ sinh ở chợ đóng cửa chưa?', wrong: ['Cho hỏi… chợ nhỏ có nhà vệ sinh không?', 'Hỏi nhỏ… chợ đi đường nào?'], teach: [] },
  ];
  const TRIPS = ['đỉnh núi lửa, coi hoàng hôn', 'đám cưới cháu gái của rồng', 'trường mẫu giáo rồng, ngồi bàn đầu', 'nhà bà nội rồng, ăn ba tô canh', 'cuộc thi hát, giải khuyến khích', 'một đám mây, để đó, lát quay lại đón', 'chợ. Đúng cái chợ rồng đang hỏi', 'vòng quanh lâu đài, sáu vòng'];
  const DRAGON = `<img src="${Vuon.picture('do/rong')}" alt="">`;

  Vuon.add({
    id: 'da', name: 'Lỡ "dạ" rồi', cover: 'noid', colour: '#a9dcc3',
    about: 'Rồng hỏi đường bằng tiếng Rồng. Không hiểu thì cứ dạ.',
    rule: 'Đoán coi rồng đang hỏi gì. Từ nào biết rồi thì Riina ghi vào từ điển, câu sau dùng lại được. Bí quá thì bấm Dạ, rồi ráng chịu.',
    open(root) {
      const voice = talker('noid', 'Dạ, bác nói lại giúp cháu với ạ.');
      const dragon = el('div', { className: 'rong', innerHTML: DRAGON }), words = el('p', { className: 'tieng-rong' }), hint = el('p', { className: 'cu' }), choices = el('div', { className: 'chon-mon' }), foot = el('div', { className: 'hang' }), book = el('div', { className: 'can-tim' });
      root.append(el('div', {}, el('div', { className: 'the hoi-rong' }, dragon, el('div', {}, words, hint)), choices, foot, el('p', { className: 'cu', textContent: 'Từ điển tiếng Rồng của Riina:', style: 'margin:18px 0 6px' }), book), voice.box);
      let i, trips, known, timer;
      function begin() { i = 0; trips = []; known = []; book.replaceChildren(el('span', { textContent: '(trang trắng)' })); ask(); }
      function ask() {
        const t = TALK[i];
        words.textContent = t.say; hint.textContent = t.hint;
        dragon.className = 'rong'; animate(words, 'nay');
        choices.replaceChildren(...shuffle([t.right, ...t.wrong]).map(text => el('button', { type: 'button', textContent: text, onclick(e) {
          if (text !== t.right) { e.currentTarget.disabled = true; e.currentTarget.classList.add('sai'); animate(dragon, 'rung'); return voice.say('noid', pick(['Dạ không phải ạ? Cháu xin lỗi bác.', 'Bác lắc đầu rồi. Cháu xin lỗi ạ.'])); }
          e.currentTarget.classList.add('dung');
          learn('riina', pick(['Đúng. Em ghi vô từ điển.', 'Chuẩn. Từ này em có ghim.', 'Hiểu được rồng là hiếm lắm đó.']));
        } })), el('button', { type: 'button', className: 'nut-da', textContent: 'Dạ!', onclick: fly }));
        foot.replaceChildren();
      }
      function learn(pose, line) {
        known.push(...TALK[i].teach);
        book.replaceChildren(...known.map(([w, m]) => el('span', {}, el('b', { textContent: w }), ` = ${m}`)));
        voice.say(pose, line);
        choices.querySelectorAll('button').forEach(b => { b.disabled = true; });
        i++;
        foot.replaceChildren(i < TALK.length ? button('Rồng hỏi tiếp', () => { voice.say('noid', 'Dạ bác hỏi đi ạ.'); ask(); }) : button('Tiễn rồng về', end));
      }
      function fly() {
        const place = pick(TRIPS.filter(t => !trips.includes(t))) || TRIPS[0];
        trips.push(place);
        choices.querySelectorAll('button').forEach(b => { b.disabled = true; });
        dragon.classList.add('bay');
        voice.say('noid', 'Dạ em lỡ "dạ" rồi! Em không biết em đi đâu hết!');
        timer = setTimeout(() => { hint.textContent = `Noid được chở tới ${place}.`; words.textContent = TALK[i].right; dragon.className = 'rong'; learn('riina-cau', `Bác ấy hỏi: "${TALK[i].right}" Còn "dạ" nghĩa là "Để con dẫn đi".`); }, 1700);
      }
      function end() {
        finish('da');
        words.textContent = 'Dạ!'; hint.textContent = 'Rồng vẫy tay. Giờ thì bạn biết "dạ" nghĩa là gì rồi đó.';
        choices.replaceChildren(el('div', { className: 'the' }, el('h3', { textContent: trips.length ? `Số lần bị chở đi: ${trips.length}` : 'Không bị chở đi lần nào!' }), ...trips.map(t => el('p', { textContent: `Tới ${t}.` }))));
        voice.say('noid', trips.length ? 'Dạ vui lắm ạ. Mà nhà mình hướng nào ạ?' : 'Dạ bạn giỏi tiếng Rồng quá! Bạn dẫn đường giùm em luôn nha?');
        foot.replaceChildren(button('Gặp con rồng khác', () => { voice.say('noid', 'Dạ, bác nói lại giúp cháu với ạ.'); begin(); }));
      }
      begin();
      return () => clearTimeout(timer);
    },
  });
}

// Quick games: circle the castle on two rings; gather the whole dragon family into one long line.
{
  Vuon.quick({
    id: 'vong-lau-dai', name: 'Vòng vòng lâu đài', cover: 'noid', colour: '#bfe6d6', unit: 'ngôi sao', scene: 'duong-rung', focus: 0.95, pics: ['noah-het', 'do/rong', 'do/lau-dai', 'do/sao', 'do/may'],
    how: 'Rồng bay vòng vòng không chịu ngừng. Chạm để đổi vòng trong, vòng ngoài. Gom sao, né mây sấm.',
    make(api) {
      const C = [300, 415], RINGS = [128, 232]; let a = -1.57, ring = 1, r = 232, clouds = [], stars = [], laps = 0, hurt = 1, words = 'Rồng: ĐI BÊN NÀY HẢ? Noid: Dạ!', talk = 3, next = 0;
      const ahead = n => a + n, point = (ang, rad) => [C[0] + Math.cos(ang) * rad, C[1] + Math.sin(ang) * rad], near = (x, y) => Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y)));
      const refill = () => { const at = ahead(api.rand(1.1, 2)), k = Math.random() < 0.5 ? 1 : 0; stars = [0, 1, 2].map(i => ({ a: at + i * 0.36, k })); };
      refill();
      return {
        down() { ring = 1 - ring; api.sound.jump(); },
        tick(dt) {
          const hard = Math.min(1, api.time / 80), step = (1.25 + hard * 1.05) * dt; a += step; laps += step; r += (RINGS[ring] - r) * Math.min(1, dt * 13); hurt -= dt; talk -= dt; next -= dt;
          if (next <= 0) { next = 1.5 - hard * 0.7; const at = ahead(api.rand(1.6, 2.5)), k = Math.random() < 0.6 ? ring : 1 - ring; if (!clouds.some(c => near(c.a, at) < 0.75 && c.k !== k)) clouds.push({ a: at, k, life: 5.5 - hard * 2, age: 0 }); }
          for (const c of clouds) { c.age += dt; if (c.age > 0.5 && hurt <= 0 && near(c.a, a) < 0.2 && Math.abs(RINGS[c.k] - r) < 45) { hurt = 1.4; c.age = 99; api.pop('XẸT!', ...point(a, r), '#ffd45c', 50); words = 'Dạ… dạ… dạ…'; talk = 1.6; Vuon.slip(api, 'Noid: Dạ em xuống ở đâu cũng được ạ.', 'noid'); } }
          clouds = clouds.filter(c => c.age < c.life);
          for (const s of stars) if (near(s.a, a) < 0.17 && Math.abs(RINGS[s.k] - r) < 45) { s.got = true; api.score++; api.sound.good(); api.burst(...point(s.a, RINGS[s.k]), '#ffd45c', 8); }
          if (stars.some(s => s.got) || stars.some(s => { const d = (a - s.a + 12.566) % 6.283; return d > 0.4 && d < 1; })) stars = stars.filter(s => { const d = (a - s.a + 62.83) % 6.283; return !s.got && !(d > 0.4 && d < 1); });
          if (!stars.length) refill();
          if (laps > 6.283) { laps -= 6.283; words = api.pick(['Noah: Quẹo trái! Á lộn, phải!', 'Rồng: SẮP TỚI CHƯA? Noid: Dạ!', 'Noah: Hai người đi đâu vậy?!', 'Rồng: THÍCH KHÔNG? Noid: Dạ…']); talk = 2.2; }
        },
        draw(p) {
          const g = p.g; p.back('duong-rung', 0.95); g.strokeStyle = '#ffffff80'; g.lineWidth = 7; g.setLineDash([3, 20]); g.lineCap = 'round'; for (const R of RINGS) { g.beginPath(); g.arc(...C, R, 0, 7); g.stroke(); } g.setLineDash([]);
          Vuon.thing(g, 'lau-dai', ...C, 172);
          for (const s of stars) Vuon.thing(g, 'sao', ...point(s.a, RINGS[s.k]), 46, { turn: Math.sin(api.time * 4) * 0.2 });
          for (const c of clouds) Vuon.thing(g, 'may', ...point(c.a, RINGS[c.k]), 78 * Math.min(1, c.age * 2), { alpha: c.age < 0.5 ? 0.6 : 1 });
          const [x, y] = point(a, r); if (hurt <= 0 || Math.floor(hurt * 12) % 2) { const flip = Math.sin(a) > 0; p.img('noid', x + (flip ? 8 : -8), y - 36, 84); Vuon.thing(g, 'rong', x, y, 124, { flip, turn: Math.sin(api.time * 6) * 0.07 }); }
          p.img('noah-het', 60, 745, 130); if (talk > 0) p.say(words, 300, 150, { width: 430, size: 22, tx: 300, ty: 151 });
        },
      };
    },
  });

  Vuon.quick({
    id: 'rong-ran', name: 'Rồng rắn lên mây', cover: 'noah-het', colour: '#c9ecd9', unit: 'bạn rồng', scene: 'duong-rung', focus: 0.4, pics: ['noid', 'noah', 'do/rong', 'do/hop-banh'],
    how: 'Kéo tay dẫn đường cho rồng đi đón bà con. Đuôi càng lúc càng dài, đừng tông trúng đuôi nhà mình.',
    make(api) {
      let x = 300, y = 500, dir = -1.57, aim = null, turn = 0, path = [], tail = 2, food = [], hurt = 1.5, words = 'Bà con đông lắm!', talk = 2.5;
      const GAP = 46, spot = () => ({ x: api.rand(70, 530), y: api.rand(150, 690), cake: Math.random() < 0.2, age: 0 }), at = n => { const q = path[Math.round(n * GAP / 4)]; return q; };
      food = [spot(), spot()];
      return {
        down(px, py, key) { if (!key) aim = [px, py]; }, move(px, py) { aim = [px, py]; }, key(n, on) { aim = null; turn = on ? (n === 'left' ? -1 : 1) : 0; },
        tick(dt) {
          const speed = 185 + Math.min(110, tail * 4.5); hurt -= dt; talk -= dt;
          if (aim && Math.hypot(aim[0] - x, aim[1] - y) > 20) { const want = Math.atan2(aim[1] - y, aim[0] - x), d = Math.atan2(Math.sin(want - dir), Math.cos(want - dir)); dir += api.clamp(d, -4.6 * dt, 4.6 * dt); } else dir += turn * 3.8 * dt;
          let go = speed * dt; while (go > 0) { const s = Math.min(4, go); go -= s; x += Math.cos(dir) * s; y += Math.sin(dir) * s; if (x < 0) x = 600; if (x > 600) x = 0; if (y < 90) y = 750; if (y > 750) y = 90; if (!path.length || Math.hypot(x - path[0].x, y - path[0].y) >= 3.99) path.unshift({ x, y, dir }); } path.length = Math.min(path.length, Math.ceil((tail + 2) * GAP / 4));
          for (const f of food) { f.age += dt; if (Math.hypot(f.x - x, f.y - y) < 58) { f.gone = true; api.burst(f.x, f.y); if (f.cake) { tail = Math.max(1, tail - 3); api.pop('Ăn bánh! Đuôi gọn lại', 300, f.y - 50, '#ffd45c', 28); api.sound.great(); } else { tail++; api.score++; api.sound.good(); if (api.score % 6 === 0) { words = api.pick(['Dạ, dạ, dạ, dạ!', 'Ủa, ông này ai ạ?', 'Dạ em không quen ai hết ạ.', 'Cả họ luôn ạ?']); talk = 2; } } } }
          food = food.filter(f => !f.gone); while (food.length < 2) food.push(spot());
          if (hurt <= 0) for (let i = 3; i <= tail; i++) { const q = at(i); if (q && Math.hypot(q.x - x, q.y - y) < 32) { hurt = 1.8; tail = Math.max(2, Math.floor(tail / 2)); api.pop('Á, bà nội!', x, y - 40, '#ffb3a8', 36); Vuon.slip(api, 'Noah: Đông vậy sao không ai chịu hỏi đường?', 'noah'); break; } }
        },
        draw(p) {
          const g = p.g; p.back('duong-rung', 0.4); g.fillStyle = '#ffffff30'; g.fillRect(-20, -20, 640, 790);
          for (const f of food) { const s = Math.min(1, f.age * 4); Vuon.thing(g, f.cake ? 'hop-banh' : 'rong', f.x, f.y + Math.sin(api.time * 5 + f.x) * 5, 70 * s); if (!f.cake && f.age > 0.3) p.text('ê!', f.x + 34, f.y - 34, 22, { fill: '#fff', line: '#3b2a35' }); }
          const blink = hurt > 0 && api.time > 1.5 && Math.floor(hurt * 12) % 2;
          for (let i = tail; i > 0; i--) { const q = at(i); if (q && !blink) { Vuon.thing(g, 'rong', q.x, q.y, 62 + (i % 3) * 7, { flip: Math.cos(q.dir) < 0, turn: Math.sin(api.time * 9 + i) * 0.12 }); } }
          if (!blink) { const flip = Math.cos(dir) < 0; p.img('noid', x + (flip ? 6 : -6), y - 32, 76); Vuon.thing(g, 'rong', x, y, 108, { flip }); }
          if (talk > 0) p.say(words, x, y - 114, { width: 230, size: 21, tx: x, ty: y - 98 });
        },
      };
    },
  });
}
