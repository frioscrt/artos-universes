// Story 9: twenty pigeons in order of arrival; one letter says where to meet. Each letter hints earlier or later.
{
  const { el, button, talker, finish } = Vuon;
  const LETTERS = ['Mai đi ăn không? Luke.', 'Mày đọc thư trên chưa?', 'Chắc mày bận. Rảnh thì trả lời nha.', 'Rảnh chưa?', 'Con bồ câu hồi nãy tới chưa?', 'Con này là con thứ sáu. Tao đang đếm.', 'Mày nuôi tụi nó luôn hả?', 'Clevia hỏi sao tao mua nhiều bồ câu vậy.', 'Trả lời một chữ thôi cũng được.', 'Một chữ cái cũng được.', 'Leon.', 'LEON.', 'Tao hết giấy. Đây là hoá đơn mua bồ câu.', 'Hào quang tao rớt ba lần vì mày.', 'Riina nói mày để ẩn. Ẩn là sao?', 'Bồ câu tăng giá rồi. Tại tao.', 'Tao chép bài hát vô đây cho dài: la la la.', 'Mày mà đang ngủ là tao qua đó liền.', 'Thôi tao không giận đâu. Tao GIẬN LẮM.', 'Con cuối cùng. Tiệm hết bồ câu.'];
  const PLACES = ['Quán Nồi Nghiêng, sáu giờ', 'Tiệm mì Ông Rồng, bảy giờ', 'Quán Ba Cái Ghế, năm giờ rưỡi', 'Sạp bánh ngã tư, sáu giờ rưỡi'];
  const image = (name, x, y, w, h) => `<image href="${Vuon.picture(`do/${name}`)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const bird = (i, read) => `<svg viewBox="0 0 90 84" aria-hidden="true">${image('bo-cau', 7, read ? 16 : 0, 76, 70)}${read ? '' : image('thu', 40, 58, 34, 25)}</svg>`;

  Vuon.add({
    id: 'bo-cau', name: 'Thư nào có chỗ hẹn?', cover: 'leon', colour: '#c8cfe8',
    about: 'Hai mươi con bồ câu, hai mươi lá thư, một chỗ hẹn.',
    rule: 'Bồ câu đậu theo đúng thứ tự tới nhà Leon, từ con số 1 tới con số 20. Chạm vào một con để đọc thư. Đọc mỗi lá mất năm phút, mà Luke chỉ chịu đợi ba mươi phút.',
    open(root) {
      const voice = talker('leon', 'Tụi nó tới chơi.');
      const flock = el('div', { className: 'dan-chim' }), letter = el('div', { className: 'the thu' }), wait = el('p', { className: 'ti-so' });
      root.append(el('div', {}, wait, letter, flock), voice.box);
      let target, minutes, place, over;
      const count = () => { wait.replaceChildren('Luke đã đợi ', el('b', { textContent: minutes }), ' phút'); };
      function begin() {
        target = Math.floor(Math.random() * 20); place = Vuon.pick(PLACES); minutes = 0; over = false;
        count();
        letter.replaceChildren(el('p', { textContent: 'Chưa mở lá nào. Con nào cũng cột thư ở chân.' }));
        flock.replaceChildren(...LETTERS.map((text, i) => {
          const b = el('button', { type: 'button', ariaLabel: `Bồ câu số ${i + 1}`, innerHTML: `${bird(i)}<b>${i + 1}</b>` });
          b.style.setProperty('--d', `${-Math.random() * 2}s`);
          b.onclick = () => { if (!over) open(i, text, b); };
          return b;
        }));
      }
      function open(i, text, b) {
        minutes += 5; count();
        b.disabled = true;
        b.innerHTML = `${bird(i, true)}<b>${i + 1}</b>`;
        const found = i === target;
        letter.replaceChildren(el('h3', { textContent: `Thư số ${i + 1}` }), el('p', { className: 'rut', textContent: found ? `${place}. Tao đợi.` : text }),
          ...(found ? [] : [el('p', { className: 'cu', textContent: i < target ? 'Tái bút: chỗ hẹn tao ghi ở thư SAU nha.' : 'Tái bút: chỗ hẹn tao ghi ở thư TRƯỚC rồi đó.' })]));
        Vuon.animate(letter, 'nay');
        if (!found) return voice.say(minutes >= 30 ? 'leon-nhun-vai' : 'leon', minutes >= 30 ? 'Chắc nó ăn rồi.' : ['Chữ xấu.', 'Con này nằm ngoan.', 'Ừ.', 'Còn mấy con nữa.', 'Để tụi nó ngủ.'][minutes / 5 - 1] || 'Ừ.');
        over = true;
        finish('bo-cau');
        minutes <= 30 ? voice.say('luke-khong-tin', `Mới ${minutes} phút? Mày tới THIỆT hả?!`) : voice.say('luke-quat', `${minutes} PHÚT! Tao ăn hết phần mày rồi!`);
        letter.append(el('div', { className: 'hang' }, button('Hôm sau Luke gửi tiếp', () => { begin(); voice.say('leon', 'Lại tới chơi hả. Vô đi.'); })));
      }
      begin();
    },
  });
}

// Quick games: fly the pigeon through the towers; throw it at a window that will not keep still.
{
  Vuon.quick({
    id: 'thu-bay', name: 'Bồ câu bay lẹ', cover: 'leon', colour: '#b9c9ee', unit: 'tháp', scene: 'duong-rung', focus: 0, pics: ['leon-nhun-vai', 'do/bo-cau', 'do/canh', 'do/thu'],
    how: 'Chạm để vỗ cánh, lách qua mấy cái tháp. Nhặt được thư rơi thì thêm điểm. Bay tới đâu cũng là phòng Leon thôi.',
    make(api) {
      let y = 340, v = 0, towers = [], next = 0.4, safe = 1.2, beat = 0, words = 'Luke: Đưa cho Clevia, nhớ chưa?', talk = 3, gone = 0;
      const GAPS = ['Luke: Sai hướng rồi!', 'Leon: Phòng tôi bên này.', 'Luke: Mày bay đi đâu đó?!', 'Leon: Có bánh mì.'];
      return {
        down() { v = -390; beat = 0; api.sound.blip(); },
        tick(dt) {
          const hard = Math.min(1, api.time / 80), speed = 190 + hard * 120; gone += speed * dt;
          v += 1150 * dt; y += v * dt; beat += dt * (v < 0 ? 30 : 9); safe -= dt; next -= dt; talk -= dt;
          if (y < 80) { y = 80; v = 0; }
          if (next <= 0) { next = (330 - hard * 40) / speed; const gap = 245 - hard * 65; towers.push({ x: 690, mid: api.rand(215, 545), gap, letter: Math.random() < 0.45, past: false }); }
          const crash = () => { if (safe > 0) return; safe = 1.5; v = -330; api.pop('BỘP!', 180, y - 40, '#ffb3a8', 44); Vuon.slip(api, 'Leon: Con này bay mệt rồi. Cho nó ngủ ké.', 'leon-nhun-vai'); };
          for (const t of towers) {
            t.x -= speed * dt;
            if (Math.abs(t.x - 170) < 74 && (y < t.mid - t.gap / 2 + 24 || y > t.mid + t.gap / 2 - 24)) crash();
            if (t.letter && Math.abs(t.x - 170) < 46 && Math.abs(y - t.mid) < 62) { t.letter = false; api.score += 2; api.burst(170, y, '#fff'); api.pop('+2 thư', 210, y - 40, '#ffd45c', 28); api.sound.good(); }
            if (!t.past && t.x < 100) { t.past = true; api.score++; if (api.score % 7 === 0) { words = api.pick(GAPS); talk = 2.4; } }
          }
          towers = towers.filter(t => t.x > -90); if (y > 735) { y = 700; crash(); v = -430; }
        },
        draw(p) {
          p.back('duong-rung', (1 - Math.cos(gone / 2600)) / 2);
          for (const t of towers) {
            const top = t.mid - t.gap / 2, low = t.mid + t.gap / 2;
            p.box(t.x - 40, -20, 80, top + 6, 4, '#b7a2cf'); p.box(t.x - 50, top - 32, 100, 32, 6, '#8f6aa3');
            p.box(t.x - 40, low, 80, 800 - low, 4, '#b7a2cf'); p.g.beginPath(); p.g.moveTo(t.x - 54, low + 40); p.g.lineTo(t.x, low); p.g.lineTo(t.x + 54, low + 40); p.g.closePath(); p.g.fillStyle = '#a3263f'; p.g.fill(); p.g.strokeStyle = '#3b2a35'; p.g.lineWidth = 4; p.g.stroke(); p.box(t.x - 14, low + 64, 28, 42, 14, '#ffe9a3');
            if (t.letter) Vuon.thing(p.g, 'thu', t.x, t.mid + Math.sin(api.time * 5) * 6, 54);
          }
          if (safe <= 0 || Math.floor(api.time * 14) % 2) Vuon.pigeon(p.g, 170, y, 88, beat, { turn: api.clamp(v / 900, -0.4, 0.5) });
          if (talk > 0) p.say(words, 320, 170, { width: 340, size: 22, tx: 320, ty: 171 });
        },
      };
    },
  });

  Vuon.quick({
    id: 'nem-bo-cau', name: 'Ném bồ câu', cover: 'luke-khong-tin', colour: '#cfe3f2', unit: 'lá', scene: 'duong-rung', focus: 1, pics: ['luke-quat', 'luke', 'leon', 'leon-uong', 'clevia', 'do/bo-cau', 'do/canh', 'do/thu'],
    how: 'Kéo con bồ câu về phía sau như bắn ná rồi thả tay, sao cho nó bay lọt cửa sổ của Clevia. Đừng gửi nhầm qua Leon.',
    make(api) {
      const HOME = [205, 590], G = 620; let pull = null, bird = null, wait = 0, words = 'Lần này phải trúng!', row = 0, flap = 0, power = 0, charge = false;
      const wins = [{ who: 'clevia', y: 260, base: 260, x: 505 }, { who: 'leon', y: 530, base: 530, x: 505 }];
      const place = () => { const swap = api.score > 3 && Math.random() < 0.5; wins[0].base = swap ? 540 : 270; wins[1].base = swap ? 270 : 540; };
      const speed = ([x, y]) => { const dx = HOME[0] - x, dy = HOME[1] - y, d = Math.hypot(dx, dy) || 1, k = Math.min(d, 150) * 6.2 / d; return [dx * k, dy * k]; };
      const shoot = v => { bird = { x: HOME[0], y: HOME[1], vx: v[0], vy: v[1] }; pull = null; api.sound.jump(); };
      function lost(line) { bird = null; wait = 0.5; row = 0; words = line; Vuon.slip(api, 'Luke: Tao đi bộ qua nói cho rồi.', 'luke-khong-tin'); }
      return {
        down(px, py, key) { if (bird || wait > 0) return; if (key) { charge = true; power = 0; } else pull = [px, py]; },
        move(px, py) { if (pull) pull = [px, py]; },
        up() { if (charge) { charge = false; return shoot([500 * power + 250, -520 * power - 180]); } if (pull) { const v = speed(pull); if (v[0] > 90) shoot(v); else pull = null; } },
        tick(dt) {
          flap += dt * 22; wait -= dt; if (charge) power = Math.abs(Math.sin(api.time * 2));
          const sway = Math.min(70, api.score * 7); wins.forEach((w, i) => { w.y = w.base + Math.sin(api.time * (1 + api.score * 0.03) + i * 2) * sway; });
          if (!bird) return; bird.vy += G * dt; bird.x += bird.vx * dt; bird.y += bird.vy * dt;
          for (const w of wins) if (bird && Math.abs(bird.x - w.x) < 45 && Math.abs(bird.y - w.y) < 68) {
            if (w.who === 'clevia') { row++; api.score++; api.burst(bird.x, bird.y); api.sound.great(); api.pop(row > 1 ? `${row} lá liền!` : 'Tới rồi!', 440, w.y - 90, '#ffd45c'); words = api.pick(['Thấy chưa!', 'Đúng cửa sổ rồi!', 'Bồ câu này xài được.']); bird = null; wait = 0.35; place(); }
            else { api.pop('Lại đây ngủ.', 440, w.y - 90, '#ffe0da', 28); lost('LEON! Trả con bồ câu đây!'); }
          }
          if (bird && (bird.x > 650 || bird.y > 790 || bird.x < -40)) lost(api.pick(['Nó bay đi đâu vậy?!', 'Nó đi ăn luôn rồi!', 'Trời đất ơi!']));
        },
        draw(p) {
          p.back('duong-rung', 1); p.box(405, 90, 215, 700, 6, '#b7a2cf'); for (let y = 130; y < 740; y += 56) for (let x = 420 + (y / 2 % 40); x < 600; x += 74) p.box(x, y, 36, 9, 4, '#a08bb9', null);
          for (const w of wins) { p.g.save(); p.g.beginPath(); p.g.roundRect(w.x - 58, w.y - 72, 116, 144, [58, 58, 6, 6]); p.g.fillStyle = '#ffe9a3'; p.g.fill(); p.g.clip(); p.img(w.who === 'leon' && wait > 0 ? 'leon-uong' : w.who, w.x, w.y + 190, 250); p.g.restore(); p.g.strokeStyle = '#3b2a35'; p.g.lineWidth = 6; p.g.beginPath(); p.g.roundRect(w.x - 58, w.y - 72, 116, 144, [58, 58, 6, 6]); p.g.stroke(); p.box(w.x - 68, w.y + 66, 136, 16, 6, '#8f6aa3'); p.box(w.x - 52, w.y + 84, 104, 30, 8, '#fffaf2', '#3b2a35', 3); p.text(w.who === 'leon' ? 'Leon' : 'Clevia', w.x, w.y + 100, 21); }
          p.img(wait > 0 && row === 0 ? 'luke-quat' : 'luke', 95, 742, 220, { flip: true });
          p.say(words, 200, 455, { width: 280, size: 22, tx: 110, ty: 505 });
          let [x, y] = HOME;
          if (pull || charge) {
            const v = charge ? [500 * power + 250, -520 * power - 180] : speed(pull);
            if (pull) { const d = Math.hypot(pull[0] - x, pull[1] - y) || 1, k = Math.min(d, 90) / d; x += (pull[0] - x) * k; y += (pull[1] - y) * k; }
            if (v[0] > 90) for (let t = 0.07; t < 0.62; t += 0.07) { p.g.fillStyle = '#fff'; p.g.beginPath(); p.g.arc(HOME[0] + v[0] * t, HOME[1] + v[1] * t + G * t * t / 2, 8 - t * 6, 0, 7); p.g.fill(); p.g.strokeStyle = '#3b2a35'; p.g.lineWidth = 2; p.g.stroke(); }
          }
          if (bird) Vuon.pigeon(p.g, bird.x, bird.y, 74, flap, { turn: api.clamp(bird.vy / 1200, -0.6, 0.6) }); else if (wait <= 0) Vuon.pigeon(p.g, x, y, 80, 0.5);
        },
      };
    },
  });
}
