// Story 6: twenty white horses, one of them Noah's. His clues are true, just rarely useful.
{
  const { el, button, talker, finish, shuffle, pick, animate } = Vuon;
  const INK = '#3b2a35', L = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // Five yes/no features: every horse is a number from 0 to 31, one bit each.
  const CLUES = [
    ['Bờm nó dựng đứng, như mới ngủ dậy.', 'Bờm nó rủ xuống, hiền lắm.'],
    ['Nó có cài bông hoa. Của ai cho á.', 'Nó không cài hoa. Nó ngại.'],
    ['Nó hay nhắm mắt. Chắc đang suy nghĩ.', 'Mắt nó mở to. Nó tỉnh lắm.'],
    ['Nó lè lưỡi với anh hoài.', 'Nó không có lè lưỡi. Nó có học.'],
    ['Nó có đốm xám ở mũi.', 'Mũi nó trơn láng, không có đốm.'],
  ];
  const USELESS = ['Nó màu trắng.', 'Nó có bốn cái chân.', 'Nó đứng gần một con màu trắng khác.', 'Nó thích ăn cỏ.', 'Nó nhìn giống con ngựa lắm.', 'Nó có cái đuôi.', 'Hồi sáng nó còn ở đây.'];
  const WRONG = [['noid', 'Dạ em xin lỗi bạn ngựa, tụi em nhận nhầm.'], ['noah-nghe', 'Ủa, nhìn y chang mà?'], ['noid', 'Dạ bạn này có chủ rồi ạ.'], ['noah-khay', 'Con này cũng dễ thương. Mà không phải.']];
  const has = (n, bit) => n >> bit & 1;

  const horse = n => `<svg viewBox="0 0 100 116" aria-hidden="true">
    ${has(n, 0) ? `<path d="M30 40L24 14L38 24L42 4L52 20L62 4L64 24L78 14L70 40Z" fill="#d9cfe6" ${L(4)}/>` : ''}
    <path d="M27 42L18 18L40 28ZM73 42L82 18L60 28Z" fill="#fff" ${L(4)}/>
    <path d="M50 24C74 24 79 44 75 64C73 76 76 84 72 95C67 109 33 109 28 95C24 84 27 76 25 64C21 44 26 24 50 24Z" fill="#fff" ${L(4)}/>
    <path d="M28 82C38 75 62 75 72 82C78 105 66 110 50 110C34 110 22 105 28 82Z" fill="#fbdcd8" ${L(4)}/>
    ${has(n, 0) ? '' : `<path d="M50 20C30 20 24 38 30 58C36 50 40 44 46 48C52 54 58 48 60 34C62 24 58 20 50 20Z" fill="#d9cfe6" ${L(4)}/>`}
    ${has(n, 2) ? `<path d="M31 64Q37 70 43 64M57 64Q63 70 69 64" fill="none" ${L(4)}/>` : `<circle cx="37" cy="64" r="6" fill="${INK}"/><circle cx="63" cy="64" r="6" fill="${INK}"/><circle cx="39" cy="62" r="2" fill="#fff"/><circle cx="65" cy="62" r="2" fill="#fff"/>`}
    <circle cx="42" cy="89" r="2.6" fill="${INK}"/><circle cx="58" cy="89" r="2.6" fill="${INK}"/>
    ${has(n, 4) ? '<g fill="#8d8396"><circle cx="50" cy="83" r="4"/><circle cx="35" cy="91" r="3.4"/><circle cx="65" cy="91" r="3.4"/></g>' : ''}
    ${has(n, 3) ? `<path d="M45 99V108Q50 118 56 108V99Z" fill="#e2574c" ${L(3.5)}/>` : `<path d="M44 99Q50 104 56 99" fill="none" ${L(3.5)}/>`}
    ${has(n, 1) ? `<g transform="translate(77 34)"><g fill="#ff9db4" ${L(3)}><circle cy="-8" r="6"/><circle cx="8" cy="-2" r="6"/><circle cx="5" cy="7" r="6"/><circle cx="-5" cy="7" r="6"/><circle cx="-8" cy="-2" r="6"/></g><circle r="5" fill="#ffd45c"/></g>` : ''}</svg>`;

  Vuon.add({
    id: 'ngua', name: 'Con màu trắng', cover: 'noah-nghe', colour: '#cfe3f2',
    about: 'Hai mươi con ngựa trắng. Noah tả ngựa mình bằng cả tấm lòng.',
    rule: 'Nghe Noah tả rồi chạm vào con ngựa của Noah. Câu nào Noah nói cũng đúng, chỉ là không phải câu nào cũng giúp được gì.',
    open(root) {
      const voice = talker('noah-chao', 'Ngựa anh dễ kiếm lắm. Nó màu trắng.');
      const heard = el('ol', { className: 'loi-ta' }), field = el('div', { className: 'chuong' }), tools = el('div', { className: 'hang' });
      root.append(el('div', {}, el('div', { className: 'the' }, heard, tools), field), voice.box);
      let mine, clues, wrong, over;
      const tell = () => {
        const next = clues.shift();
        heard.append(el('li', { textContent: next }));
        voice.say('noah-khay', next);
        if (!clues.length) more.disabled = true;
      };
      const more = button('Tả thêm đi Noah', tell);
      function begin() {
        const herd = shuffle([...Array(32).keys()]).slice(0, 20);
        mine = pick(herd); wrong = 0; over = false;
        const useful = shuffle(CLUES.map((c, bit) => c[has(mine, bit) ? 0 : 1])), idle = shuffle(USELESS.slice(1));
        clues = useful.flatMap((c, i) => i < 4 ? [c, idle[i]] : [c]);
        heard.replaceChildren(el('li', { textContent: USELESS[0] }));
        more.disabled = false;
        tools.replaceChildren(more);
        field.replaceChildren(...herd.map((n, i) => {
          const b = el('button', { type: 'button', ariaLabel: `Con ngựa thứ ${i + 1}: ${CLUES.map((c, bit) => ['bờm', 'hoa', 'nhắm mắt', 'lè lưỡi', 'đốm mũi'][bit] + (has(n, bit) ? ' có' : ' không')).join(', ')}`, innerHTML: horse(n) });
          b.style.setProperty('--d', `${-Math.random() * 3}s`);
          b.onclick = () => choose(n, b);
          return b;
        }));
      }
      function choose(n, b) {
        if (over) return;
        if (n !== mine) { wrong++; b.disabled = true; animate(field, 'rung'); return voice.say(...pick(WRONG)); }
        over = true;
        b.classList.add('trung');
        finish('ngua');
        voice.say('noah-het', wrong ? `Đúng nó rồi! Nhầm có ${wrong} con thôi, giỏi hơn anh.` : 'Đúng nó rồi! Trúng ngay lần đầu, bạn là ngựa hả?');
        tools.replaceChildren(button('Gửi ngựa ở bãi khác', () => { begin(); voice.say('noah-chao', 'Lần này dễ hơn. Nó màu trắng.'); }));
      }
      begin();
    },
  });
}

// Quick games: wash the brown horse until it is white; keep the stampede off Noid and the cake.
{
  const MUD = [[-120, -60], [-128, -120], [-80, -45], [-75, -115], [-95, -165], [-30, -80], [-25, -135], [-40, -190], [25, -95], [30, -155], [60, -205], [15, -225], [75, -130], [70, -60], [110, -230], [60, -280], [130, -290], [165, -245], [100, -330], [-125, -190], [-70, -20], [80, -15]];
  const WASHED = ['Ụa, màu trắng nè!', 'Con này cũng trắng!', 'Trắng tiếp!', 'Vậy ngựa anh con nào?', 'Trắng hết trơn!'];
  Vuon.quick({
    id: 'tam-ngua', name: 'Tắm cho ngựa', cover: 'noah-chao', colour: '#bfe0ef', unit: 'con', lives: 0, scene: 'duong-rung', focus: 0.2, pics: ['do/ngua-trang', 'noah-nghe', 'noah-het', 'do/ban-chai'],
    how: 'Chà qua chà lại cho sạch bùn. Sạch một con là có thêm giờ. Tắm xong nó hay lăn lại lắm.',
    make(api) {
      const coat = Object.assign(document.createElement('canvas'), { width: 400, height: 440 }); let clock = 20, mud, x = -260, out = false, brush = null, shakes = 0, words = 'Ngựa anh màu trắng mà?', bubbles = [], beep = 0;
      const dirty = n => { mud = Vuon.shuffle(MUD).slice(0, n).map(([a, b]) => ({ a, b, r: api.rand(36, 52) })); shakes = api.score > 1 && Math.random() < 0.6 ? 1 : 0; };
      dirty(12);
      function rub(px, py, power) {
        brush = [px, py];
        if (out || x < 250) return;
        for (const m of mud) if (Math.hypot(300 + m.a - px, 700 + m.b - py) < m.r + 34) { m.r -= power; if (Math.random() < 0.3) bubbles.push({ x: px + api.rand(-30, 30), y: py + api.rand(-30, 30), r: api.rand(6, 16), age: 0 }); }
        const before = mud.length; mud = mud.filter(m => m.r > 13);
        if (mud.length < before) api.sound.blip();
        if (mud.length < 5 && shakes) { shakes = 0; dirty(7); shakes = 0; api.shake(8); api.sound.bad(); words = 'Nó lăn lại rồi!'; }
        if (!mud.length) { api.score++; clock = Math.min(24, clock + Math.max(3.2, 8.5 - api.score * 0.45)); out = true; words = api.pick(WASHED); api.burst(300, 480, '#fff', 20); api.sound.great(); }
      }
      return {
        down(px, py, key) { if (key && mud.length) rub(300 + mud[0].a, 700 + mud[0].b, 22); else rub(px, py, 5); },
        move(px, py) { if (!brush) return; const d = Math.hypot(px - brush[0], py - brush[1]); if (d > 3) rub(px, py, Math.min(9, d * 0.2)); },
        up() { brush = null; },
        tick(dt) {
          clock -= dt; bubbles.forEach(b => { b.age += dt; b.y -= 40 * dt; }); bubbles = bubbles.filter(b => b.age < 0.7);
          if (clock < 5 && Math.ceil(clock) !== beep) { beep = Math.ceil(clock); api.sound.blip(); }
          x += out ? dt * 900 : (300 - x) * Math.min(1, dt * 9);
          if (out && x > 900) { out = false; x = -260; dirty(Math.min(22, 12 + api.score)); }
          if (clock <= 0) api.end(`Noah: Tắm ${api.score} con, con nào cũng màu trắng. Ngựa anh dễ kiếm lắm.`, 'noah-khay');
        },
        draw(p) {
          p.back('duong-rung', 0.2);
          p.img(out ? 'noah-het' : 'noah-nghe', 85, 610, 270); p.say(words, 300, 235, { width: 290, tx: 130, ty: 335 });
          p.img('do/ngua-trang', x, 720, 400);
          // Mud is painted on its own layer and cut to the outline of the horse.
          const horse = Vuon.pictureOf('do/ngua-trang'), m2 = coat.getContext('2d');
          if (horse) {
            m2.globalCompositeOperation = 'source-over'; m2.clearRect(0, 0, 400, 440);
            for (const m of mud) for (const [c, r, o] of [['#7a5238', m.r, 0], ['#94684a', m.r * 0.3, m.r * 0.25]]) { m2.fillStyle = c; m2.beginPath(); m2.arc(200 + m.a - o, 400 + m.b - o, r, 0, 7); m2.fill(); }
            const w = 400 * horse.naturalWidth / horse.naturalHeight; m2.globalCompositeOperation = 'destination-in'; m2.drawImage(horse, 200 - w / 2, 20, w, 400); p.g.drawImage(coat, x - 200, 300);
          }
          for (const b of bubbles) { p.g.beginPath(); p.g.arc(b.x, b.y, b.r, 0, 7); p.g.fillStyle = '#ffffffb0'; p.g.fill(); p.g.strokeStyle = '#8fb8d8'; p.g.lineWidth = 2; p.g.stroke(); }
          if (brush) Vuon.thing(p.g, 'ban-chai', brush[0], brush[1] - 16, 104);
          p.box(150, 16, 300, 26, 13, '#fffaf2'); if (clock > 0.4) p.box(150, 16, 300 * Math.min(1, clock / 24), 26, 13, clock < 5 ? '#e2574c' : '#8fc7ef', null);
        },
      };
    },
  });

  Vuon.quick({
    id: 'ngua-chen', name: 'Ngựa chen quá', cover: 'noid', colour: '#dfe9f5', unit: 'con', scene: 'duong-rung', focus: 0.6, pics: ['do/ngua-trang', 'noah-het'],
    how: 'Noah huýt sáo một cái, ngựa ùa tới. Chạm bên trái hoặc bên phải để đẩy ra. Để dành tới lúc nó sát bên rồi hẵng đẩy.',
    make(api) {
      const SORRY = ['Dạ bạn đứng xa chút ạ!', 'Dạ em xin lỗi bạn ạ!', 'Dạ có bánh ạ!', 'Dạ từ từ ạ!'];
      let herd = [], next = 0.7, wave = 0, tired = 0, words = 'Dạ… sao đông vậy anh?', push = 0, side = 1, whistle = 1, row = 0;
      const REACH = 215, TOUCH = 96;
      function shove(s) {
        if (tired > 0) return;
        side = s; push = 0.18;
        const near = herd.filter(h => !h.gone && h.s === s && h.d < REACH).sort((a, b) => a.d - b.d)[0];
        if (!near) { tired = 0.32; row = 0; api.sound.blip(); return api.pop('hụt', 300 + s * 130, 520, '#ffe0da', 26); }
        near.gone = true; near.v = 900; row++; api.score++; api.burst(300 + s * near.d, 600, '#fff', 8);
        if (row % 10 === 0) { api.sound.great(); api.pop(`${row} con liền!`, 300, 330, '#ffd45c', 40); } else api.sound.good();
        if (api.score % 6 === 0) words = api.pick(SORRY);
      }
      return {
        down(px, py, key) { if (!key) shove(px < 300 ? -1 : 1); }, key(n, on) { if (on) shove(n === 'left' ? -1 : 1); },
        tick(dt) {
          const hard = Math.min(1, api.time / 70); tired -= dt; push -= dt; whistle -= dt; next -= dt;
          if (next <= 0) {
            if (++wave % 12 === 0) { whistle = 1; api.sound.jump(); }
            next = whistle > 0.9 && wave > 3 ? 1.2 : api.rand(0.62, 1.05) - hard * 0.38;
            herd.push({ s: Math.random() < 0.5 ? -1 : 1, d: 470, v: -(api.rand(210, 270) + hard * 250), hop: api.rand(0, 6) });
          }
          for (const h of herd) { h.d += h.v * dt; h.hop += dt * 13; if (!h.gone && h.d < TOUCH) { h.gone = true; h.v = 700; row = 0; herd.forEach(o => { if (!o.gone && o.d < 330) { o.gone = true; o.v = 700; } }); next = 0.9; words = 'Dạ bẹp bánh rồi ạ…'; Vuon.slip(api, 'Noid: Dạ hộp bánh thành bánh tráng rồi ạ.', 'noid'); } }
          herd = herd.filter(h => h.d < 560);
        },
        draw(p) {
          p.back('duong-rung', 0.6); p.img('noah-het', 85, 530, 200); if (whistle > 0) p.text('HUÝTTT!', 180, 270, 52, { fill: '#ffd45c', line: '#3b2a35', turn: -0.1 });
          for (const s of [-1, 1]) p.box(300 + s * 160 - 52, 712, 104, 12, 6, '#ffffff90', null);
          const lean = push > 0 ? side * 0.16 : 0;
          p.img('noid', 300, 725, 300, { turn: lean }); if (tired > 0) p.text('?', 300, 395, 60, { fill: '#ffd45c', line: '#3b2a35' });
          for (const h of [...herd].sort((a, b) => b.d - a.d)) p.img('do/ngua-trang', 300 + h.s * (h.d + 60), 725 - Math.abs(Math.sin(h.hop)) * 22, 270, { flip: h.gone ? h.s < 0 : h.s > 0, turn: h.gone ? h.s * 0.2 : 0 });
          p.say(words, 300, 390, { width: 260, tx: 300, ty: 418 });
        },
      };
    },
  });
}
