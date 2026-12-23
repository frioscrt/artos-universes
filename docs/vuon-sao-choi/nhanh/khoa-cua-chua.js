// Story 14: lock eight doors in a hurry, then answer for each of them from the top of the hill.
{
  const { el, button, talker, finish, shuffle, pick, animate } = Vuon;
  const DOORS = [['Cửa chính', '#8c2f4d'], ['Cửa bếp', '#e39b4c'], ['Cửa vườn', '#7fae5a'], ['Cửa tháp', '#7d6a9c'], ['Cửa hầm', '#59667f'], ['Kho bánh', '#e98d86'], ['Chuồng ngựa', '#b98262'], ['Phòng Leon', '#8b929c']];
  const INK = '#3b2a35', L = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
  const image = (name, x, y, w, h) => `<image href="${Vuon.picture(`do/${name}`)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  // Each door keeps its own colour on the gem at the top and, when shut, on the sign.
  const art = (colour, locked, extra = '') => `<svg viewBox="0 0 90 104" aria-hidden="true">${image(locked ? 'cua-dong' : 'cua-mo', 0, 4, 90, 98)}<circle cx="45" cy="13" r="8" fill="${colour}" ${L(3)}/>${locked ? `<rect x="25" y="38" width="40" height="17" rx="5" fill="${colour}" ${L(3)}/>${extra || image('o-khoa-nho', 30, 58, 30, 37)}` : ''}</svg>`;

  Vuon.add({
    id: 'khoa', name: 'Khoá cửa chưa ta?', cover: 'noah-chao', colour: '#f3c9a1',
    about: 'Khoá tám cánh cửa, đi dã ngoại, rồi thấp thỏm.',
    rule: 'Có mười hai giây để khoá cửa. Chạm một cái là khoá, chạm cái nữa là mở ra lại. Quỷ binh ra vào quên khoá hoài, nên nhớ cho kỹ: lên tới đồi, Noah sẽ hỏi.',
    open(root) {
      const voice = talker('noah-chao', 'Xe tới rồi! Khoá cửa lẹ rồi đi!');
      const clock = el('div', { className: 'dong-ho' }, el('i')), stage = el('div'), foot = el('div', { className: 'hang giua' });
      root.append(el('div', {}, clock, stage, foot), voice.box);
      let locked, tick, live = false, runs = 0;
      const grid = el('div', { className: 'cac-cua' });
      const tiles = DOORS.map(([name], i) => el('button', { type: 'button', onclick() { if (live) { locked[i] = !locked[i]; paint(i); } } }, el('span'), el('b', { textContent: name })));
      grid.append(...tiles);
      const paint = i => { tiles[i].firstChild.innerHTML = art(DOORS[i][1], locked[i]); tiles[i].ariaLabel = `${DOORS[i][0]}: ${locked[i] ? 'đã khoá' : 'đang mở'}`; animate(tiles[i], 'nay'); };
      function ready() {
        live = false; locked = DOORS.map(() => false); tiles.forEach((_, i) => paint(i));
        clock.firstChild.style.width = '100%';
        stage.replaceChildren(grid);
        foot.replaceChildren(button('Bắt đầu khoá', start));
      }
      function start() {
        live = true; foot.replaceChildren();
        const from = performance.now(), slips = [3600, 6200, 8300, 10200, 11300].map(t => t + Math.random() * 500);
        tick = setInterval(() => {
          const now = performance.now() - from;
          clock.firstChild.style.width = `${Math.max(0, 100 - now / 120)}%`;
          if (slips.length && now > slips[0]) {
            slips.shift();
            const shut = locked.map((l, i) => l ? i : -1).filter(i => i >= 0);
            if (shut.length) { const i = pick(shut); locked[i] = false; paint(i); animate(tiles[i], 'rung'); voice.say('noah-het', `Quỷ binh mới ra ${DOORS[i][0].toLowerCase().replace('leon', 'Leon')} kìa!`); }
          }
          if (now >= 12000) { clearInterval(tick); live = false; hill(shuffle([...DOORS.keys()]), 0, 0); }
        }, 60);
      }
      function hill(order, n, right) {
        if (n === order.length) return verdict(right);
        const i = order[n], name = DOORS[i][0];
        voice.say('noah-nghe', `Ủa. ${name} khoá chưa ta?`);
        stage.replaceChildren(el('div', { className: 'the tren-doi' }, el('small', { textContent: `Trên đồi. Câu ${n + 1} trên ${order.length}` }), el('div', { className: 'cua-hoi', innerHTML: art(DOORS[i][1], true, `<text x="45" y="92" text-anchor="middle" font-size="42" font-weight="800" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">?</text>`) }), el('h3', { textContent: name })));
        const reply = said => {
          const ok = said === locked[i];
          voice.say(ok ? 'silas' : 'luke-quat', ok ? pick(['Đúng rồi, tôi nhớ có tiếng cạch.', 'Ừ, chuẩn. Ăn bánh đi.']) : `${locked[i] ? 'Khoá rồi mà' : 'Chưa khoá mà'}! Mày nhớ cái gì vậy?`);
          foot.replaceChildren(button(n < order.length - 1 ? 'Noah hỏi tiếp' : 'Chạy về coi', () => hill(order, n + 1, right + ok)));
        };
        foot.replaceChildren(button('Khoá rồi', () => reply(true)), button('Chưa khoá', () => reply(false), 'phu'));
      }
      function verdict(right) {
        const shut = locked.filter(Boolean).length;
        runs++; finish('khoa');
        tiles.forEach((_, i) => paint(i));
        stage.replaceChildren(grid);
        voice.say('noah-khay', shut === 8 ? 'KHOÁ HẾT RỒI! …Ủa, chìa khoá đâu? Để quên trên đồi rồi!' : `Còn ${8 - shut} cánh mở toang. May là trộm cũng sợ Ma Vương.`);
        foot.replaceChildren(el('p', { className: 'ti-so', textContent: `Khoá được ${shut}/8, nhớ đúng ${right}/8. Đã chạy về ${runs} lần.` }), button('Đi lại từ đầu', () => { ready(); voice.say('noah-chao', 'Ủa. Hồi nãy mình khoá cửa chưa ta?'); }));
      }
      ready();
      return () => clearInterval(tick);
    },
  });
}

// Quick games: stop the key in the notch; find the one key that fits the lock.
{
  const DOORS = ['cổng lớn', 'cửa bếp', 'cửa sau', 'hầm rượu', 'cửa sổ phòng tắm', 'chuồng ngựa', 'cửa sân thượng', 'tủ củ cải'];
  Vuon.quick({
    id: 'van-khoa', name: 'Khoá rồi khoá nữa', cover: 'noah', colour: '#ffe08a', unit: 'ổ khoá', scene: 'hanh-lang', focus: 0.5, pics: ['noah-khay', 'noah-nghe', 'do/o-khoa'],
    how: 'Kim chạy tới khúc vàng thì chạm để vặn chìa. Khoá xong Noah sẽ hỏi lại, nên cứ khoá tiếp.',
    make(api) {
      let a = 0, way = 1, zone = 1.4, wide = 0.42, need = 2, done = 0, click = 0, words = 'Khoá cổng lớn nha.', turns = 0, late = false;
      const off = () => Math.atan2(Math.sin(a - zone), Math.cos(a - zone));
      const place = () => { zone = a + way * api.rand(1.1, 3.6); wide = Math.max(0.2, 0.44 - api.score * 0.011); late = false; };
      place();
      return {
        down() {
          if (Math.abs(off()) < wide + 0.05) {
            click = 0.2; turns += 1.57; way *= -1; done++; api.sound.blip(); api.sound.good(); api.burst(300 + Math.sin(a) * 165, 470 - Math.cos(a) * 165, '#ffd45c', 8);
            if (done >= need) { done = 0; api.score++; need = 2 + Math.floor(api.score / 4); api.sound.keng(); api.pop('CẠCH!', 300, 300, '#ffd45c', 50); words = `${api.pick(['Rồi. Mà khoá chưa ta?', 'Khoan, còn', 'Nãy khoá chưa ha?', 'Để chắc ăn:'])} ${DOORS[api.score % DOORS.length]}!`.replace('?', '? Tới'); }
            place();
          } else { words = 'Ủa, nãy vặn chưa?'; way *= -1; Vuon.slip(api, 'Noah: Khoá hết rồi! …Khoá chưa ta?', 'noah-nghe'); place(); }
        },
        tick(dt) {
          click -= dt; const before = off() * way; a += way * (1.75 + Math.min(1.9, api.score * 0.075)) * dt; const now = off() * way;
          if (before < wide + 0.1 && now >= wide + 0.1 && now < 1.5) { words = 'Ê, lố rồi!'; Vuon.slip(api, 'Noah: Khoá hết rồi! …Khoá chưa ta?', 'noah-nghe'); place(); }
        },
        draw(p) {
          const g = p.g, X = 300, Y = 470; p.back('hanh-lang', 0.5); p.say(words, 300, 175, { width: 400, tx: 300, ty: 176 });
          p.box(X - 105, Y - 262, 210, 200, [105, 105, 0, 0], '', '#3b2a35', 44); p.box(X - 105, Y - 262, 210, 200, [105, 105, 0, 0], '', '#b9b4c4', 32);
          const ringAt = (from, to, c, w) => { g.beginPath(); g.arc(X, Y, 165, from - 1.5708, to - 1.5708); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }; g.beginPath(); g.arc(X, Y, 212, 0, 7); g.fillStyle = '#d98a1c'; g.fill(); g.strokeStyle = '#3b2a35'; g.lineWidth = 6; g.stroke();
          g.lineCap = 'butt'; ringAt(0, 6.29, '#3b2a35', 62); ringAt(0, 6.29, '#5b4668', 50); ringAt(zone - wide, zone + wide, '#ffd45c', 50); g.lineCap = 'round';
          g.save(); g.translate(X, Y); g.rotate(turns); Vuon.thing(g, 'o-khoa', 0, 0, 232); g.restore();
          g.save(); g.translate(X, Y); g.rotate(a); g.lineCap = 'round'; g.strokeStyle = '#3b2a35'; g.lineWidth = 20; g.beginPath(); g.moveTo(0, -136); g.lineTo(0, -194); g.stroke(); g.strokeStyle = click > 0 ? '#ffd45c' : '#fff'; g.lineWidth = 11; g.stroke(); g.restore();
          p.img(click > 0 ? 'noah-khay' : 'noah-nghe', 66, 748, 180);
          for (let i = 0; i < need; i++) { g.beginPath(); g.arc(X + (i - (need - 1) / 2) * 34, 712, 11, 0, 7); g.fillStyle = i < done ? '#ffd45c' : '#fffaf2'; g.fill(); g.strokeStyle = '#3b2a35'; g.lineWidth = 4; g.stroke(); }
        },
      };
    },
  });

  // A key is five teeth, each 0 to 3 steps long.
  Vuon.quick({
    id: 'chia-nao', name: 'Chìa nào ta?', cover: 'noah-nghe', colour: '#f7c8a8', unit: 'cửa', scene: 'phong-khach', focus: 0.3, pics: ['noah-het', 'noah-chao', 'leon'],
    how: 'Nhìn răng trong ổ khoá rồi chạm đúng cái chìa khớp với nó. Lẹ lên, trộm bưng ngai vàng đi bây giờ.',
    make(api) {
      const TINT = ['#ffc94a', '#d8d4e4', '#e8a07a', '#9fd6c4']; let lock, keys, left, long, words = 'Cả chùm này, cái nào ta?', wrong = 0, bad = -1, turn = 0;
      const tooth = () => Math.floor(Math.random() * 4), same = (a, b) => a.every((v, i) => v === b[i]);
      function deal() {
        lock = Array.from({ length: 5 }, tooth); const list = [lock], changes = api.score < 4 ? 3 : api.score < 10 ? 2 : 1;
        while (list.length < 4) { const k = [...lock]; Vuon.shuffle([0, 1, 2, 3, 4]).slice(0, changes).forEach(i => { k[i] = (k[i] + 1 + Math.floor(Math.random() * 3)) % 4; }); if (!list.some(q => same(q, k))) list.push(k); }
        keys = Vuon.shuffle(list); long = left = Math.max(2.6, 8 - api.score * 0.3); bad = -1;
      }
      deal();
      const teeth = (g, t, x, y, u) => { t.forEach((v, i) => { g.lineTo(x + i * u, y + v * u * 0.42); g.lineTo(x + (i + 1) * u, y + v * u * 0.42); }); };
      const fail = w => { words = w; Vuon.slip(api, 'Noah: Thôi leo cửa sổ vô cho lẹ.', 'noah-chao'); };
      return {
        down(px, py, key) {
          if (wrong > 0 || turn > 0 || py < 400 || key) return; const i = (py > 570 ? 2 : 0) + (px > 300 ? 1 : 0);
          if (same(keys[i], lock)) { api.score++; turn = 0.45; api.sound.keng(); api.sound.good(); api.pop('CẠCH!', 390, 250, '#ffd45c', 46); if (api.score % 4 === 0) words = api.pick(['Cửa này khoá chưa ta?', 'Còn mấy cửa nữa?', 'Tên trộm chắc đang uống trà.']); }
          else { bad = i; wrong = 0.7; fail(api.pick(['Ủa, vô không lọt.', 'Chìa này của tủ củ cải.', 'Cái này là cái nĩa mà?'])); }
        },
        tick(dt) { if (turn > 0) { if ((turn -= dt) <= 0) deal(); return; } if (wrong > 0) { if ((wrong -= dt) <= 0) bad = -1; return; } left -= dt; if (left <= 0) { fail('Trộm vô rồi! …À không, Leon.'); deal(); } },
        draw(p) {
          const g = p.g; p.back('phong-khach', 0.3); p.img(wrong > 0 ? 'noah-nghe' : 'noah-het', 85, 385, 265); p.say(words, 170, 148, { width: 330, size: 19, tx: 105, ty: 160 });
          p.box(205, 158, 375, 200, 26, '#d98a1c'); p.box(222, 175, 341, 166, 16, '#ffc94a'); g.beginPath(); g.moveTo(262, 215); g.lineTo(262, 265); teeth(g, lock, 262, 265, 52); g.lineTo(522, 215); g.closePath(); g.fillStyle = '#2f1a3d'; g.fill(); g.strokeStyle = '#3b2a35'; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
          if (turn > 0) { g.beginPath(); g.moveTo(262, 218); g.lineTo(262, 263); teeth(g, lock, 262, 263, 52); g.lineTo(522, 218); g.closePath(); g.fillStyle = '#fffaf2'; g.fill(); g.stroke(); }
          p.box(205, 366, 375, 20, 10, '#fffaf2'); p.box(205, 366, Math.max(8, 375 * left / long), 20, 10, left / long < 0.3 ? '#e2574c' : '#b9d46a', null);
          keys.forEach((k, i) => {
            const x = 18 + i % 2 * 290, y = 405 + (i > 1 ? 168 : 0), jolt = bad === i ? Math.sin(api.time * 60) * 5 : 0; p.box(x + jolt, y, 274, 156, 22, bad === i ? '#ffb3a8' : '#fffaf2');
            g.beginPath(); g.arc(x + 52 + jolt, y + 70, 34, 0, 7); g.moveTo(x + 66 + jolt, y + 70); g.arc(x + 52 + jolt, y + 70, 14, 0, 7, true); g.fillStyle = TINT[i]; g.fill('evenodd'); g.strokeStyle = '#3b2a35'; g.lineWidth = 5; g.stroke();
            g.beginPath(); g.moveTo(x + 82 + jolt, y + 54); g.lineTo(x + 82 + jolt, y + 84); teeth(g, k, x + 92 + jolt, y + 84, 33); g.lineTo(x + 257 + jolt, y + 54); g.closePath(); g.fillStyle = TINT[i]; g.fill(); g.stroke();
          });
        },
      };
    },
  });
}
