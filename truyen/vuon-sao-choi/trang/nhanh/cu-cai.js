// Story 11: the cupboard. The radish only does things while the door is shut; open during a noise to catch it.
{
  const { el, button, talker, finish, pick, memory } = Vuon;
  const INK = '#3b2a35', L = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const image = (name, x, y, w, h) => `<image href="${Vuon.picture(`do/${name}`)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const body = (eyes = `<circle cx="-14" cy="6" r="4.5" fill="${INK}"/><circle cx="14" cy="6" r="4.5" fill="${INK}"/>`) => `${image('cu-cai', -46, -72, 92, 138)}${eyes}<path d="M-6 18Q0 23 6 18" fill="none" ${L(4)}/><g fill="#ffb9b0"><circle cx="-25" cy="15" r="5"/><circle cx="25" cy="15" r="5"/></g>`;
  const POSES = [
    ['Đội vương miện', 'Nó lên ngôi hồi nào vậy?', `${body()}${image('vuong-mien', -44, -62, 88, 55)}`],
    ['Đọc sách', 'Nó biết chữ hả?!', `${body()}${image('to-bao', -52, 26, 104, 63)}`],
    ['Đeo kính mát', 'Nó ngầu hơn mình.', `${body('')}<path d="M-36-4H-4V8Q-20 24-36 8ZM4-4H36V8Q20 24 4 8ZM-4 0H4" fill="${INK}" ${L()}/>`],
    ['Uống trà', 'Trà của anh mà!', `${body(`<path d="M-20 6Q-14 0-8 6M8 6Q14 0 20 6" fill="none" ${L(4)}/>`)}${image('tra-gung', 26, 18, 54, 48)}`],
    ['Nằm ngủ', 'Suỵt. Thôi đóng nhẹ.', `<g transform="rotate(82) translate(6 -6)">${body(`<path d="M-20 6Q-14 12-8 6M8 6Q14 12 20 6" fill="none" ${L(4)}/>`)}</g><text x="40" y="-44" font-size="38" font-weight="800" fill="#fff">z z</text>`],
    ['Tiếp khách', 'Nó rủ bạn tới kìa!', `<g transform="translate(-46 8) scale(.8)">${body()}</g><g transform="translate(46 8) scale(.8)">${body()}<path d="M-8-58L-26-70V-46ZM-8-58L10-70V-46Z" fill="#ff9db4" ${L()}/></g>`],
    ['Tập tạ', 'Hèn chi nó cứng.', `${body()}<path d="M-64-66H64" ${L(9)}/><rect x="-78" y="-88" width="18" height="44" rx="6" fill="#a883b4" ${L()}/><rect x="60" y="-88" width="18" height="44" rx="6" fill="#a883b4" ${L()}/><path d="M-44 6L-54-60M44 6L54-60" ${L()}/>`],
    ['Trốn', 'Ủa, ĐÂU RỒI?!', `<g transform="translate(66 34) scale(.6)">${body()}</g>${image('hop-banh', 20, -12, 78, 78)}`],
  ];
  const NOTHING = ['Không có gì ăn.', 'Vẫn không có gì.', 'Củ cải.', 'Để lát mở lại coi.', 'Lỡ nó đổi ý.', 'Ủa, hồi nãy nó đứng bên trái mà?', 'Mình mong cái gì vậy trời.'];
  const NOISE = ['lịch kịch', 'cộp cộp', 'soạt', 'hí hí', 'suỵt!', 'leng keng'];

  Vuon.add({
    id: 'cu-cai', name: 'Mở tủ coi lại', cover: 'noah', colour: '#d7e6a8',
    about: 'Trong tủ có đúng một củ cải. Mở lại coi, lỡ nó đổi ý.',
    rule: 'Chạm vào tủ để mở, chạm nữa để đóng. Lúc đóng cửa mà nghe có tiếng động thì mở ra thật lẹ, coi củ cải đang làm gì. Bắt quả tang đủ tám lần là có quà.',
    open(root) {
      const voice = talker('noah', 'Đói quá. Coi trong tủ có gì ăn không.');
      const box = el('button', { type: 'button', className: 'tu', ariaLabel: 'Tủ bếp' }), caught = el('div', { className: 'can-tim' }), tools = el('div', { className: 'hang' });
      root.append(el('div', {}, box, caught, tools), voice.box);
      let seen = new Set(memory.read('cu-cai', [])), open = false, noisy = false, opened = 0, timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const stop = () => { timers.forEach(clearTimeout); timers = []; noisy = false; };
      function draw(art) {
        box.innerHTML = `<svg viewBox="0 0 400 300">
          ${open ? `${image('tu-mo', 4, 24, 392, 256)}<g transform="translate(200 172) scale(.82)">${art}</g>`
          : `<g class="${noisy ? 'lac' : ''}">${image('tu-dong', 55, 24, 290, 253)}</g>${noisy ? `<text x="200" y="130" text-anchor="middle" font-size="44" font-weight="800" fill="#fff" stroke="${INK}" stroke-width="9" paint-order="stroke" transform="rotate(-7 200 130)">${noisy}</text>` : ''}`}</svg>`;
        box.setAttribute('aria-expanded', open);
      }
      function wait() {
        later(() => {
          noisy = pick(NOISE); draw();
          later(() => { noisy = false; draw(); wait(); }, Math.max(620, 1150 - seen.size * 70));
        }, 700 + Math.random() * 2100);
      }
      const list = () => caught.replaceChildren(...POSES.map(([name], i) => el('span', { className: seen.has(i) ? 'roi co' : '', textContent: seen.has(i) ? name : '???' })));
      box.onclick = () => {
        const heard = noisy;
        stop();
        open = !open;
        if (!open) { draw(); return wait(); }
        opened++;
        if (seen.size === POSES.length) return gift();
        if (!heard) { draw(body()); return voice.say(opened % 4 ? 'noah' : 'noah-khay', NOTHING[(opened - 1) % NOTHING.length]); }
        const fresh = POSES.map((_, i) => i).filter(i => !seen.has(i)), i = pick(fresh);
        seen.add(i); memory.write('cu-cai', [...seen]);
        draw(POSES[i][2]); list();
        voice.say('noah-het', POSES[i][1]);
        if (seen.size === POSES.length) later(() => voice.say('noah-nghe', 'Khoan. Đóng lại, mở thêm lần nữa coi!'), 1800);
      };
      function gift() {
        finish('cu-cai');
        draw(`${image('com-hop', -98, -18, 104, 84)}<g transform="translate(62 14) scale(.8)">${body()}</g>`);
        voice.say('noah-het', `CÓ CƠM! Mở ${opened} lần! Thấy chưa, nó có đổi ý mà!`);
        tools.replaceChildren(button('Ăn xong, đói lại', () => { seen = new Set(); memory.write('cu-cai', []); opened = 0; open = false; stop(); draw(); list(); wait(); tools.replaceChildren(); voice.say('noah', 'Coi trong tủ có gì ăn không.'); }));
      }
      draw(); list(); wait();
      return stop;
    },
  });
}

// Quick games: three cupboards that swap places; radish cutting without touching Clevia's lunch.
{
  Vuon.quick({
    id: 'ba-tu', name: 'Ba cái tủ', cover: 'noah-nghe', colour: '#f3d6a8', unit: 'hộp cơm', scene: 'quay-tra', focus: 0.3, pics: ['noah-het', 'noah-khay', 'noah-chao', 'do/tu-dong', 'do/tu-mo', 'do/com-hop', 'do/cu-cai'],
    how: 'Một tủ có hộp cơm của Clevia, hai tủ kia có củ cải. Nhìn theo cái tủ có cơm rồi chạm vô nó.',
    make(api) {
      const X = [110, 300, 490]; let tu, mode, left, swaps, move = null, words = 'Lần này chắc chắn có đồ ăn!', chosen = -1;
      function deal() { const at = Math.floor(Math.random() * 3); tu = X.map((x, i) => ({ x, slot: i, food: i === at, open: 1 })); mode = 'khoe'; left = 1.25; swaps = 3 + Math.min(9, api.score); chosen = -1; }
      deal();
      function choose(c) {
        if (mode !== 'chon' || !c) return; mode = 'mo'; left = 1.5; chosen = c.slot; tu.forEach(t => { t.show = t === c; });
        if (c.food) { api.score++; api.sound.great(); api.burst(c.x, 520); words = api.pick(['CÓ ĐỒ ĂN!', 'Thấy chưa, phải tin chứ!', 'Cảm ơn Clevia nha!']); }
        else { words = api.pick(['…củ cải.', 'Lại là mày.', 'Để đóng lại rồi mở ra coi.']); Vuon.slip(api, 'Noah: Thôi, ăn củ cải cũng được.', 'noah-chao'); }
      }
      return {
        down(px, py, key) { if (key) return choose(tu[1]); choose(tu.find(t => Math.abs(t.x - px) < 88 && py > 380)); },
        key(n, on) { if (on) choose(tu.find(t => t.slot === (n === 'left' ? 0 : 2))); },
        tick(dt) {
          for (const t of tu) { const want = mode === 'khoe' && left > 0.25 || t.show || mode === 'mo' && left < 0.9 ? 1 : 0; t.open += (want - t.open) * Math.min(1, dt * 14); }
          if (mode === 'chon') return;
          if (mode === 'doi') {
            if (!move) { if (!swaps--) { mode = 'chon'; words = 'Tủ nào ta?'; return; } const [a, b] = Vuon.shuffle(tu); move = { a, b, t: 0, long: Math.max(0.17, 0.5 - api.score * 0.032) }; api.sound.blip(); }
            move.t += dt / move.long; const { a, b } = move, k = Math.min(1, move.t), e = k * k * (3 - 2 * k); a.x = X[a.slot] + (X[b.slot] - X[a.slot]) * e; b.x = X[b.slot] + (X[a.slot] - X[b.slot]) * e; a.up = Math.sin(k * Math.PI); b.up = -a.up;
            if (k === 1) { [a.slot, b.slot] = [b.slot, a.slot]; a.up = b.up = 0; move = null; }
            return;
          }
          left -= dt; if (left <= 0) { if (mode === 'khoe') { mode = 'doi'; words = 'Ê, ê, ai dời tủ vậy?!'; } else { deal(); } }
        },
        draw(p) {
          p.back('quay-tra', 0.3); p.img(mode === 'mo' ? (tu[0] && words.includes('củ') || words.includes('mày') ? 'noah-nghe' : 'noah-het') : mode === 'chon' ? 'noah-khay' : 'noah-nghe', 120, 580, 290); p.say(words, 390, 270, { width: 280, tx: 205, ty: 330 });
          p.box(-10, 640, 620, 130, 0, '#8a5a48');
          for (const t of [...tu].sort((a, b) => (a.up || 0) - (b.up || 0))) {
            // The open cupboard is drawn wider, so that its body keeps the size of the closed one.
            const s = 1 + (t.up || 0) * 0.09, open = t.open > 0.5, art = Vuon.pictureOf(`do/${open ? 'tu-mo' : 'tu-dong'}`), w = 178 * s * (open ? 640 / 475 : 1), y = 668 + (t.up || 0) * 26;
            if (!art) continue;
            const h = w * art.naturalHeight / art.naturalWidth; p.g.drawImage(art, t.x - w / 2, y - h, w, h);
            if (open) Vuon.thing(p.g, t.food ? 'com-hop' : 'cu-cai', t.x, y - h * 0.5, 82 * s);
          }
          if (mode === 'chon') p.text('Chạm vô một cái tủ', 300, 712, 28, { fill: '#fff', line: '#3b2a35' });
        },
      };
    },
  });

  Vuon.quick({
    id: 'xat-cu-cai', name: 'Chém củ cải', cover: 'noah-het', colour: '#cfe6b5', unit: 'củ', scene: 'quay-tra', focus: 0.75, pics: ['clevia', 'noah', 'do/com-hop', 'do/cu-cai'],
    how: 'Quẹt ngang để chém củ cải, chém một lúc nhiều củ thì thêm điểm. Đụng trúng hộp cơm của Clevia là xong đời.',
    make(api) {
      let items = [], halves = [], next = 0.6, trail = [], touch = false, last = null, combo = 0, comboAt = 0, glare = 0, safe = 0;
      function cut(a, b) {
        for (const q of items) {
          const dx = b[0] - a[0], dy = b[1] - a[1], k = api.clamp(((q.x - a[0]) * dx + (q.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          if (q.cut || Math.hypot(a[0] + dx * k - q.x, a[1] + dy * k - q.y) > 48) continue; q.cut = true;
          if (q.food) { glare = 1.4; combo = 0; api.pop('CƠM CỦA EM.', 300, 330, '#ff9c8f', 46); Vuon.slip(api, 'Clevia: Bạn vừa chém hộp cơm của em hả?', 'clevia'); items.forEach(o => { o.cut = true; }); return; }
          combo++; comboAt = 0.32; api.score++; api.sound.good(); api.burst(q.x, q.y, '#fffaf2', 8); for (const s of [-1, 1]) halves.push({ x: q.x, y: q.y, s, vx: q.vx + s * 130, vy: q.vy - 90, turn: q.turn, spin: s * 5 });
        }
      }
      return {
        down(px, py, key) { if (key) { const q = items.find(o => !o.food && !o.cut && o.y < 640); if (q) cut([q.x - 5, q.y], [q.x + 5, q.y]); return; } touch = true; last = [px, py]; trail = [{ x: px, y: py, age: 0 }]; },
        move(px, py) { if (!touch) return; if (Math.hypot(px - last[0], py - last[1]) > 6) { cut(last, [px, py]); last = [px, py]; trail.push({ x: px, y: py, age: 0 }); } }, up() { touch = false; },
        tick(dt) {
          const hard = Math.min(1, api.time / 70); next -= dt; glare -= dt; safe -= dt; trail.forEach(t => { t.age += dt; }); trail = trail.filter(t => t.age < 0.16);
          if (combo && (comboAt -= dt) <= 0) { if (combo > 2) { api.score += combo; api.pop(`${combo} củ một nhát! +${combo}`, 300, 260, '#ffd45c', 36); api.sound.great(); } combo = 0; }
          if (next <= 0 && glare < 0.5) { next = api.rand(1.25, 1.9) - hard * 0.65; const n = 1 + Math.floor(api.rand(0, 2.3 + hard * 2)); for (let i = 0; i < n; i++) { const x = api.rand(90, 510); items.push({ x, y: 800, vx: (300 - x) * api.rand(0.1, 0.7), vy: -api.rand(820, 1010), turn: api.rand(0, 6), spin: api.rand(-4, 4), food: api.time > 6 && i > 0 && Math.random() < 0.3 }); } }
          for (const q of [...items, ...halves]) { q.vy += 800 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.turn += q.spin * dt; }
          for (const q of items) if (!q.cut && q.y > 830 && q.vy > 0) { q.cut = true; if (!q.food && safe <= 0) { safe = 0.9; api.pop('rớt', api.clamp(q.x, 60, 540), 690, '#ffb3a8', 32); Vuon.slip(api, 'Noah: Rớt hết rồi. Mà nó vẫn là củ cải.', 'noah'); } }
          items = items.filter(q => !q.cut); halves = halves.filter(q => q.y < 860);
        },
        draw(p) {
          const g = p.g; p.back('quay-tra', 0.75); g.fillStyle = '#3a215055'; g.fillRect(-20, -20, 640, 790); p.img('clevia', 520, 760 + (glare > 0 ? 0 : 120), 260);
          for (const h of halves) { g.save(); g.translate(h.x, h.y); g.rotate(h.turn); g.beginPath(); g.rect(h.s < 0 ? -70 : 0, -70, 70, 140); g.clip(); Vuon.thing(g, 'cu-cai', 0, 0, 104); g.restore(); }
          for (const q of items) Vuon.thing(g, q.food ? 'com-hop' : 'cu-cai', q.x, q.y, q.food ? 92 : 104, { turn: q.turn });
          g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.strokeStyle = '#fff'; g.lineWidth = 14 * (1 - b.age / 0.16); g.stroke(); }
        },
      };
    },
  });
}
